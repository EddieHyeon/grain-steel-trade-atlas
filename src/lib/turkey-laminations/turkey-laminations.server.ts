import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import { START_PERIOD, EXTRA_EU } from "@/lib/goes/constants";
import { TR_LAM_API, buildTurkeyLaminationsDataset, usdToEur, type TurkeyLaminationRow } from "./constants";

function publicClient() {
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Data connection unavailable.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}
export async function readTurkeyLaminations() {
  const client = publicClient();
  const { count, error } = await client.from("turkey_comtrade_laminations_imports").select("period", { count: "exact", head: true });
  if (error) throw new Error("Türkiye import data could not be read.");
  const rows: TurkeyLaminationRow[] = [];
  for (let offset = 0; offset < (count ?? 0); offset += 1000) {
    const result = await client.from("turkey_comtrade_laminations_imports")
      .select("partner_code,product_code,period,net_mass_kg,statistical_value_eur,source_updated_at")
      .order("period").order("partner_code").order("product_code").range(offset, offset + 999);
    if (result.error) throw new Error("Türkiye import data could not be read.");
    rows.push(...result.data);
  }
  return buildTurkeyLaminationsDataset(rows);
}
async function officialFetch(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(`Official source unavailable (${response.status}).`);
  return response;
}
export async function refreshTurkeyLaminations() {
  const existing = await readTurkeyLaminations();
  const present = new Set(existing.obs.filter(r => r.partner === EXTRA_EU).map(r => r.period));
  const now = new Date(); now.setUTCDate(1); now.setUTCMonth(now.getUTCMonth()-1);
  const last = `${now.getUTCFullYear()}-${String(now.getUTCMonth()+1).padStart(2,"0")}`;
  const missing = buildPeriodRange(START_PERIOD, last).filter(p => !present.has(p));
  const targets = (missing.length ? missing : existing.periods.slice(-4)).slice(0,4);
  if (!missing.length && existing.eurostatUpdated && Date.now()-Date.parse(existing.eurostatUpdated)<60000) return { dataset: existing, synced: [], rateLimited: false, unavailable: [] };
  const [fxRes, refRes] = await Promise.all([
    officialFetch("https://data-api.ecb.europa.eu/service/data/EXR/M.USD.EUR.SP00.A?startPeriod=2022-01&format=csvdata"),
    officialFetch("https://comtradeapi.un.org/files/v1/app/reference/partnerAreas.json"),
  ]);
  const lines = (await fxRes.text()).trim().split(/\r?\n/);
  const headers = lines[0]?.split(",") ?? [];
  const rates = new Map<string,number>();
  for (const line of lines.slice(1)) {
    const c=line.split(","), p=c[headers.indexOf("TIME_PERIOD")], v=Number(c[headers.indexOf("OBS_VALUE")]);
    if (p && v>0 && Number.isFinite(v)) rates.set(p,v);
  }
  const ref = await refRes.json() as {results: Array<{id: string; PartnerCodeIsoAlpha2?: string}>};
  const partners = new Map(ref.results.map(r => [Number(r.id), r.PartnerCodeIsoAlpha2]));
  const synced: string[]=[], unavailable: string[]=[];
  let rateLimited=false;
  // Fixed official sources, product, reporter and at most four periods; callers cannot submit arbitrary writes.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  for (const period of targets) {
    const rate=rates.get(period);
    if (!rate) { unavailable.push(period); continue; }
    const res=await fetch(`${TR_LAM_API}?reporterCode=792&period=${period.replace("-", "")}&cmdCode=850490&flowCode=M&partner2Code=0&customsCode=C00&motCode=0&maxRecords=500`, {signal: AbortSignal.timeout(25000)});
    if (res.status===429 || res.status===403) { rateLimited=true; break; }
    if (!res.ok) { unavailable.push(period); continue; }
    const payload=await res.json() as { data?: Array<{reporterCode: number; flowCode: string; period: number; partnerCode: number; cmdCode: string; netWgt: number|null; primaryValue: number|null; cifvalue: number|null}> };
    const rows: Database["public"]["Tables"]["turkey_comtrade_laminations_imports"]["Insert"][]=[];
    for (const r of payload.data ?? []) {
      if (r.reporterCode!==792 || r.flowCode!=="M" || r.cmdCode!=="850490" || String(r.period)!==period.replace("-", "")) continue;
      const iso=r.partnerCode===0 ? EXTRA_EU : partners.get(r.partnerCode);
      const kg=r.netWgt, usd=r.cifvalue ?? r.primaryValue;
      if (!iso || (kg!=null && (!Number.isFinite(kg)||kg<0)) || (usd!=null && (!Number.isFinite(usd)||usd<0))) continue;
      rows.push({partner_code: iso, product_code: "850490", period, net_mass_kg: kg, statistical_value_usd: usd, statistical_value_eur: usdToEur(usd,rate), is_public: true, source_updated_at: new Date().toISOString()});
    }
    if (!rows.some(r => r.partner_code===EXTRA_EU)) { unavailable.push(period); continue; }
    const {error}=await supabaseAdmin.from("turkey_comtrade_laminations_imports").upsert(rows, {onConflict: "partner_code,product_code,period"});
    if (error) throw new Error("Türkiye import update could not be saved.");
    synced.push(period);
    await new Promise(resolve => setTimeout(resolve,1500));
  }
  return {dataset: synced.length ? await readTurkeyLaminations() : existing, synced, rateLimited, unavailable};
}
