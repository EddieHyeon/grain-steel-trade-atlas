import { COUNTRY_NAMES, EXTRA_EU, START_PERIOD } from "@/lib/goes/constants";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import type { GoesDataset } from "@/lib/goes/types";

export const TR_LAM_PRODUCT = "850490";
export const TR_LAM_SOURCE = "https://data.tuik.gov.tr/";
export const TR_LAM_API = "https://comtradeapi.un.org/public/v1/preview/C/M/HS";
export interface TurkeyLaminationRow {
  partner_code: string;
  product_code: string;
  period: string;
  net_mass_kg: number | null;
  statistical_value_eur: number | null;
  source_updated_at: string | null;
}
export function originLabel(code: string) {
  return code === EXTRA_EU ? "All origins" : COUNTRY_NAMES[code] ?? code;
}
export function buildTurkeyLaminationsDataset(rows: TurkeyLaminationRow[]): GoesDataset {
  const clean = rows.filter(r => r.product_code === TR_LAM_PRODUCT);
  const latestPeriod = clean.reduce((p, r) => r.period > p ? r.period : p, START_PERIOD);
  const updated = clean.map(r => r.source_updated_at).filter((s): s is string => s !== null).sort().at(-1) ?? null;
  // Use the official World observation, never sum it again with its partner breakdown.
  return {
    obs: clean.map(r => ({ reporter: "TR", partner: r.partner_code, product: r.product_code, period: r.period, kg: r.net_mass_kg, eur: r.statistical_value_eur })),
    periods: clean.length ? buildPeriodRange(START_PERIOD, latestPeriod) : [],
    latestPeriod, eurostatUpdated: updated, extractedAt: updated ?? "", sourceUrl: TR_LAM_SOURCE,
  };
}
export function availableOrigins(ds: GoesDataset): string[] {
  const totals = new Map<string, number>();
  for (const r of ds.obs) if (r.partner !== EXTRA_EU) totals.set(r.partner, (totals.get(r.partner) ?? 0) + (r.kg ?? 0));
  return [...totals].sort((a,b) => b[1] - a[1]).map(([code]) => code);
}
export function usdToEur(value: number | null, rate: number): number | null {
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("Monthly ECB rate unavailable.");
  return value == null ? null : Math.round(value / rate * 100) / 100;
}
