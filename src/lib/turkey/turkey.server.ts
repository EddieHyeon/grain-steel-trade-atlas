import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { START_PERIOD } from "@/lib/goes/constants";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import type { GoesDataset } from "@/lib/goes/types";
import { buildTurkeyDataset, TURKEY_COMTRADE_API, type TurkeyImportRow } from "./constants";

const PAGE_SIZE = 1000;
const BATCH_LIMIT = 4;
const ECB_FX_URL = "https://data-api.ecb.europa.eu/service/data/EXR/M.USD.EUR.SP00.A?startPeriod=2022-01&format=csvdata";
const PARTNER_REF_URL = "https://comtradeapi.un.org/files/v1/app/reference/partnerAreas.json";
const KNOWN_ZERO_PERIODS = new Set<string>([]);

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

export async function readTurkeyGoesDataset(): Promise<GoesDataset> {
  const client = createServerPublicClient();
  const { count, error: countErr } = await client
    .from("turkey_comtrade_imports")
    .select("period", { count: "exact", head: true });
  if (countErr) throw new Error(`Failed to count Türkiye Comtrade observations: ${countErr.message}`);
  if (!count) throw new Error("No Türkiye GOES import observations found.");

  const rows: TurkeyImportRow[] = [];
  const pages = Math.ceil(count / PAGE_SIZE);
  for (let p = 0; p < pages; p++) {
    const { data, error } = await client
      .from("turkey_comtrade_imports")
      .select("partner_code, product_code, period, net_mass_kg, statistical_value_eur, source_updated_at")
      .order("period")
      .order("partner_code")
      .order("product_code")
      .range(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE - 1);
    if (error) throw new Error(`Failed to read Türkiye Comtrade observations: ${error.message}`);
    rows.push(...data);
  }
  return buildTurkeyDataset(rows);
}

async function fetchEcbMonthlyRates(): Promise<Map<string, number>> {
  const res = await fetch(ECB_FX_URL, { headers: { "User-Agent": "GrainSteelTradeAtlas/1.0" } });
  if (!res.ok) throw new Error(`ECB exchange rate request failed (${res.status}).`);
  const text = await res.text();
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0]?.split(",") ?? [];
  const pIdx = header.indexOf("TIME_PERIOD");
  const vIdx = header.indexOf("OBS_VALUE");
  const map = new Map<string, number>();
  if (pIdx < 0 || vIdx < 0) return map;
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    const p = cols[pIdx];
    const v = Number(cols[vIdx]);
    if (p && Number.isFinite(v) && v > 0) map.set(p, v);
  }
  return map;
}

async function fetchPartnerIsoMap(): Promise<Map<number, string>> {
  const res = await fetch(PARTNER_REF_URL, { headers: { "User-Agent": "GrainSteelTradeAtlas/1.0" } });
  if (!res.ok) throw new Error(`UN Comtrade partner lookup failed (${res.status}).`);
  const json = (await res.json()) as { results?: Array<{ id?: string | number; PartnerCodeIsoAlpha2?: string | null }> };
  const map = new Map<number, string>();
  for (const item of json.results ?? []) {
    const id = Number(item.id);
    if (Number.isFinite(id) && item.PartnerCodeIsoAlpha2) map.set(id, item.PartnerCodeIsoAlpha2);
  }
  return map;
}

function previousCalendarMonth(): string {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export interface TurkeySyncResult {
  syncedPeriods: string[];
  rowsUpserted: number;
  rateLimited: boolean;
  remainingMissing: number;
  dataset: GoesDataset;
}

export async function syncTurkeyComtradeBatch(requested?: string[]): Promise<TurkeySyncResult> {
  const existing = await readTurkeyGoesDataset();
  const presentPeriods = new Set(existing.obs.map((o) => o.period));
  const allExpected = buildPeriodRange(START_PERIOD, previousCalendarMonth());
  const missing = allExpected.filter((p) => !presentPeriods.has(p) && !KNOWN_ZERO_PERIODS.has(p));
  const targets = (requested?.length ? requested : missing).slice(0, BATCH_LIMIT);

  if (targets.length === 0) {
    return { syncedPeriods: [], rowsUpserted: 0, rateLimited: false, remainingMissing: 0, dataset: existing };
  }

  const [fxMap, partnerMap] = await Promise.all([fetchEcbMonthlyRates(), fetchPartnerIsoMap()]);
  const fallbackRate = [...fxMap.values()].at(-1) ?? 1.08;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const nowIso = new Date().toISOString();
  const currentYear = String(new Date().getUTCFullYear());
  const syncedPeriods: string[] = [];
  let rowsUpserted = 0;
  let rateLimited = false;

  for (const period of targets) {
    const ym = period.replace("-", "");
    const url = `${TURKEY_COMTRADE_API}?reporterCode=792&period=${ym}&cmdCode=722511,722611&flowCode=M&partner2Code=0&customsCode=C00&motCode=0`;
    const res = await fetch(url, { headers: { "User-Agent": "GrainSteelTradeAtlas/1.0" } });
    if (res.status === 403 || res.status === 429) {
      rateLimited = true;
      break;
    }
    if (!res.ok) continue;
    const payload = (await res.json()) as {
      data?: Array<{ partnerCode?: number; cmdCode?: string; netWgt?: number | null; primaryValue?: number | null }>;
    };
    const rate = fxMap.get(period) ?? fallbackRate;
    const upsertRows: Database["public"]["Tables"]["turkey_comtrade_imports"]["Insert"][] = [];
    for (const row of payload.data ?? []) {
      const pid = Number(row.partnerCode ?? 0);
      if (!pid) continue;
      const iso2 = partnerMap.get(pid);
      if (!iso2) continue;
      const prod = row.cmdCode === "722511" ? "72251100" : row.cmdCode === "722611" ? "72261100" : null;
      if (!prod) continue;
      const kg = Number(row.netWgt ?? 0);
      const usd = Number(row.primaryValue ?? 0);
      upsertRows.push({
        partner_code: iso2,
        product_code: prod,
        period,
        net_mass_kg: Math.round(kg * 1000) / 1000,
        statistical_value_usd: Math.round(usd * 100) / 100,
        statistical_value_eur: Math.round((usd / rate) * 100) / 100,
        status: period.startsWith(currentYear) ? "prov" : "final",
        source_updated_at: nowIso,
        source_dataset: "UN_COMTRADE_TR_TUIK",
        is_public: true,
      });
    }
    if (upsertRows.length > 0) {
      const { error } = await supabaseAdmin
        .from("turkey_comtrade_imports")
        .upsert(upsertRows, { onConflict: "partner_code,product_code,period" });
      if (error) throw new Error(`Failed saving Türkiye Comtrade rows: ${error.message}`);
      rowsUpserted += upsertRows.length;
    }
    syncedPeriods.push(period);
  }

  const dataset = rowsUpserted > 0 ? await readTurkeyGoesDataset() : existing;
  const remainingMissing = Math.max(0, missing.length - syncedPeriods.length);
  return { syncedPeriods, rowsUpserted, rateLimited, remainingMissing, dataset };
}
