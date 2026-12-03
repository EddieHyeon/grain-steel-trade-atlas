import { COUNTRY_NAMES, EXTRA_EU, START_PERIOD } from "@/lib/goes/constants";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import type { GoesDataset, Obs } from "@/lib/goes/types";

export const SWISS_REPORTER = "CH" as const;
/** Top extra-CH supplier origins by 2022–2026 GOES import tonnage (official Swiss-Impex / BAZG). */
export const SWISS_ORIGINS = ["JP", "CZ", "DE", "CN", "IT", "FR", "BR", "TR", "PL", "KR"] as const;
export const SWISS_SOURCE_URL = "https://ocean.nivel.bazg.admin.ch/open-data-reports/TN8_IMP_en/TN8_IMP_en.zip";
export const SWISS_DASHBOARD_URL = "https://www.swissimpex.admin.ch/";

export interface SwissImportRow {
  partner_code: string;
  product_code: string;
  period: string;
  net_mass_kg: number | null;
  statistical_value_eur: number | null;
  source_updated_at: string;
}

export function swissOriginLabel(code: string): string {
  if (code === EXTRA_EU) return "All origins";
  return COUNTRY_NAMES[code] ?? code;
}

/**
 * Transforms official Swiss-Impex (BAZG) partner rows into a GoesDataset compatible
 * with the shared Engine, synthesizing "CH|EXT_EU27_2020" total rows per product & month
 * so "All origins" and "Other origins" residuals match GOES Country Detail math.
 */
export function buildSwissDataset(rows: SwissImportRow[]): GoesDataset {
  const obs: Obs[] = [];
  const totals = new Map<string, { product: string; period: string; kg: number; eur: number }>();
  let latestPeriod = START_PERIOD;
  let latestUpdated: string | null = null;

  for (const r of rows) {
    obs.push({
      reporter: SWISS_REPORTER,
      partner: r.partner_code,
      product: r.product_code,
      period: r.period,
      kg: r.net_mass_kg,
      eur: r.statistical_value_eur,
    });
    if (r.period > latestPeriod) latestPeriod = r.period;
    if (!latestUpdated || r.source_updated_at > latestUpdated) latestUpdated = r.source_updated_at;

    const tk = `${r.product_code}|${r.period}`;
    const cur = totals.get(tk) ?? { product: r.product_code, period: r.period, kg: 0, eur: 0 };
    cur.kg += r.net_mass_kg ?? 0;
    cur.eur += r.statistical_value_eur ?? 0;
    totals.set(tk, cur);
  }

  for (const t of totals.values()) {
    obs.push({
      reporter: SWISS_REPORTER,
      partner: EXTRA_EU,
      product: t.product,
      period: t.period,
      kg: t.kg,
      eur: t.eur,
    });
  }

  return {
    obs,
    periods: buildPeriodRange(START_PERIOD, latestPeriod),
    latestPeriod,
    eurostatUpdated: latestUpdated,
    extractedAt: latestUpdated ?? new Date().toISOString(),
    sourceUrl: SWISS_SOURCE_URL,
  };
}