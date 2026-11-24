import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { START_PERIOD } from "./constants";
import { buildUrl, fetchEurostat } from "./eurostat.server";
import { buildMonthlySummaryRows, buildPeriodRange, detectRevisions, toCleanedRow, toRawRow } from "./db-transform";
import type { DatabaseHistory, GoesDataset, Obs, ReportHistoryRecord } from "./types";
import { requiredHistoryValue } from "./history";

const PAGE_SIZE = 1000;
const BATCH_SIZE = 500;

function createServerPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Database configuration is missing.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function readAllCleanedObs(client: ReturnType<typeof createServerPublicClient>): Promise<Obs[]> {
  const { count, error: countErr } = await client
    .from("eurostat_import_cleaned")
    .select("period", { count: "exact", head: true });
  if (countErr) throw new Error(`Failed to count stored observations: ${countErr.message}`);
  if (!count) return [];

  const pages = Math.ceil(count / PAGE_SIZE);
  const obs: Obs[] = [];
  for (let start = 0; start < pages; start += 6) {
    const chunk = Array.from({ length: Math.min(6, pages - start) }, (_, i) => start + i);
    const results = await Promise.all(
      chunk.map((p) =>
        client
          .from("eurostat_import_cleaned")
          .select("reporter_code, partner_code, product_code, period, net_mass_kg, statistical_value_eur")
          .order("reporter_code")
          .order("partner_code")
          .order("product_code")
          .order("period")
          .range(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE - 1),
      ),
    );
    for (const r of results) {
      if (r.error) throw new Error(`Failed to read stored observations: ${r.error.message}`);
      for (const row of r.data) {
        obs.push({
          reporter: row.reporter_code,
          partner: row.partner_code,
          product: row.product_code,
          period: row.period,
          kg: row.net_mass_kg,
          eur: row.statistical_value_eur,
        });
      }
    }
  }
  return obs;
}

export async function readDatasetFromDb(): Promise<GoesDataset | null> {
  const client = createServerPublicClient();
  const { data: latest, error } = await client
    .from("public_refresh_history")
    .select("completed_at, latest_period, eurostat_updated, source_url, cleaned_rows_count")
    .eq("status", "success")
    .order("completed_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Failed to read refresh status: ${error.message}`);
  if (!latest || !latest.latest_period || (latest.cleaned_rows_count ?? 0) <= 0) return null;

  const obs = await readAllCleanedObs(client);
  if (!obs.length) return null;

  return {
    obs,
    periods: buildPeriodRange(START_PERIOD, latest.latest_period),
    latestPeriod: latest.latest_period,
    eurostatUpdated: latest.eurostat_updated,
    extractedAt: latest.completed_at ?? new Date().toISOString(),
    sourceUrl: latest.source_url ?? buildUrl(),
  };
}

async function upsertInBatches<T>(items: T[], fn: (batch: T[]) => Promise<{ error: { message: string } | null }>) {
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const { error } = await fn(items.slice(i, i + BATCH_SIZE));
    if (error) throw new Error(error.message);
  }
}

export async function syncEurostatToDb(triggerSource: "initial" | "manual") {
  const { data: logRow, error: logErr } = await supabaseAdmin
    .from("data_refresh_log")
    .insert({ trigger_source: triggerSource, status: "running" })
    .select("id")
    .single();
  if (logErr || !logRow) throw new Error(`Failed to start refresh log: ${logErr?.message ?? "unknown error"}`);
  const refreshId = logRow.id;

  try {
    const [dataset, prevObs] = await Promise.all([fetchEurostat(), readAllCleanedObs(supabaseAdmin)]);
    const extractedAt = dataset.extractedAt;
    const rawRows = dataset.obs.map((o) => toRawRow(o, { eurostatUpdated: dataset.eurostatUpdated, extractedAt, refreshId }));
    const cleanedRows = dataset.obs.map((o) => toCleanedRow(o, { extractedAt, refreshId }));
    const summaryRows = buildMonthlySummaryRows(dataset.obs, extractedAt);
    const revisions = prevObs.length ? detectRevisions(prevObs, dataset.obs, refreshId, extractedAt) : [];

    await upsertInBatches(rawRows, async (b) =>
      supabaseAdmin.from("eurostat_import_raw").upsert(b, { onConflict: "reporter_code,partner_code,product_code,period" }),
    );
    await upsertInBatches(cleanedRows, async (b) =>
      supabaseAdmin.from("eurostat_import_cleaned").upsert(b, { onConflict: "reporter_code,partner_code,product_code,period" }),
    );
    await upsertInBatches(summaryRows, async (b) =>
      supabaseAdmin.from("monthly_import_summary").upsert(b, { onConflict: "reporter_code,partner_code,period" }),
    );
    if (revisions.length) {
      await upsertInBatches(revisions, async (b) => supabaseAdmin.from("data_revision_log").insert(b));
    }

    const { error: doneErr } = await supabaseAdmin
      .from("data_refresh_log")
      .update({
        status: "success",
        completed_at: extractedAt,
        latest_period: dataset.latestPeriod,
        eurostat_updated: dataset.eurostatUpdated,
        source_url: dataset.sourceUrl,
        raw_rows_count: rawRows.length,
        cleaned_rows_count: cleanedRows.length,
        revisions_count: revisions.length,
      })
      .eq("id", refreshId);
    if (doneErr) throw new Error(`Failed to finalize refresh log: ${doneErr.message}`);

    return { dataset, revisionsCount: revisions.length, refreshId };
  } catch (err) {
    await supabaseAdmin
      .from("data_refresh_log")
      .update({
        status: "error",
        completed_at: new Date().toISOString(),
        error_message: err instanceof Error ? err.message.slice(0, 500) : String(err).slice(0, 500),
      })
      .eq("id", refreshId);
    throw err;
  }
}

export async function readDatabaseHistory(): Promise<DatabaseHistory> {
  const client = createServerPublicClient();
  const [refreshesRes, revisionsRes, reportsRes, rawCnt, cleanedCnt, summaryCnt] = await Promise.all([
    client.from("public_refresh_history").select("*").order("started_at", { ascending: false }).limit(30),
    client.from("public_revision_history").select("*").order("detected_at", { ascending: false }).limit(200),
    client.from("public_report_history").select("*").order("generated_at", { ascending: false }).limit(50),
    client.from("eurostat_import_raw").select("period", { count: "exact", head: true }),
    client.from("eurostat_import_cleaned").select("period", { count: "exact", head: true }),
    client.from("monthly_import_summary").select("period", { count: "exact", head: true }),
  ]);
  if (refreshesRes.error) throw new Error(refreshesRes.error.message);
  if (revisionsRes.error) throw new Error(revisionsRes.error.message);
  if (reportsRes.error) throw new Error(reportsRes.error.message);

  return {
    refreshes: refreshesRes.data.map((r) => ({
      id: requiredHistoryValue(r.id),
      startedAt: requiredHistoryValue(r.started_at),
      completedAt: r.completed_at,
      triggerSource: requiredHistoryValue(r.trigger_source),
      status: requiredHistoryValue(r.status),
      latestPeriod: r.latest_period,
      eurostatUpdated: r.eurostat_updated,
      rawRowsCount: requiredHistoryValue(r.raw_rows_count),
      cleanedRowsCount: requiredHistoryValue(r.cleaned_rows_count),
      revisionsCount: requiredHistoryValue(r.revisions_count),
      errorMessage: r.error_message,
    })),
    revisions: revisionsRes.data.map((r) => ({
      id: requiredHistoryValue(r.id),
      detectedAt: requiredHistoryValue(r.detected_at),
      reporter: requiredHistoryValue(r.reporter_code),
      partner: requiredHistoryValue(r.partner_code),
      product: requiredHistoryValue(r.product_code),
      period: requiredHistoryValue(r.period),
      field: r.field === "eur" ? "eur" : "kg",
      before: r.before_value,
      after: r.after_value,
    })),
    reports: reportsRes.data.map((r) => ({
      id: requiredHistoryValue(r.id),
      generatedAt: requiredHistoryValue(r.generated_at),
      reportingMonth: requiredHistoryValue(r.reporting_month),
      cnFilter: requiredHistoryValue(r.cn_filter),
      files: requiredHistoryValue(r.files),
      eurostatUpdated: r.eurostat_updated,
      dataExtractedAt: r.data_extracted_at,
    })),
    counts: {
      raw: rawCnt.count ?? 0,
      cleaned: cleanedCnt.count ?? 0,
      summary: summaryCnt.count ?? 0,
    },
  };
}

export async function insertReportHistory(input: {
  reportingMonth: string;
  cnFilter: string;
  files: string[];
  eurostatUpdated: string | null;
  dataExtractedAt: string | null;
}): Promise<ReportHistoryRecord> {
  if (!/^\d{4}-\d{2}$/.test(input.reportingMonth)) throw new Error("Invalid reporting month.");
  if (!["ALL", "72251100", "72261100"].includes(input.cnFilter)) throw new Error("Invalid CN filter.");
  const files = input.files.filter((f) => /^EU_GOES_Import_Report_\d{4}_\d{2}\.(pptx|pdf|xlsx)$/.test(f));
  if (!files.length) throw new Error("At least one valid report filename is required.");

  const { data, error } = await supabaseAdmin
    .from("report_history")
    .insert({
      reporting_month: input.reportingMonth,
      cn_filter: input.cnFilter,
      files,
      eurostat_updated: input.eurostatUpdated,
      data_extracted_at: input.dataExtractedAt,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(`Failed to record report history: ${error?.message ?? "unknown error"}`);

  return {
    id: data.id,
    generatedAt: data.generated_at,
    reportingMonth: data.reporting_month,
    cnFilter: data.cn_filter,
    files: data.files,
    eurostatUpdated: data.eurostat_updated,
    dataExtractedAt: data.data_extracted_at,
  };
}