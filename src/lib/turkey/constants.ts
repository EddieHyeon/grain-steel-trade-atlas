import { COUNTRY_NAMES, EXTRA_EU, START_PERIOD } from "@/lib/goes/constants";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import type { GoesDataset, Obs } from "@/lib/goes/types";

export const TURKEY_REPORTER = "TR" as const;
/** Top supplier origins into Türkiye by 2022–2026 GOES import tonnage (TÜİK via UN Comtrade). */
export const TURKEY_ORIGINS = ["CN", "JP", "RU", "KR", "DE", "FR", "CZ", "PL", "BR", "IN"] as const;
export const TURKEY_SOURCE_URL = "https://data.tuik.gov.tr/";
export const TURKEY_COMTRADE_API = "https://comtradeapi.un.org/public/v1/preview/C/M/HS";

export interface TurkeyImportRow {
  partner_code: string;
  product_code: string;
  period: string;
  net_mass_kg: number | null;
  statistical_value_eur: number | null;
  source_updated_at: string | null;
}

export function turkeyOriginLabel(code: string): string {
  if (code === EXTRA_EU) return "All origins";
  return COUNTRY_NAMES[code] ?? code;
}

/**
 * Transforms official TÜİK (Turkish Statistical Institute) partner rows published through
 * UN Comtrade into a GoesDataset compatible with the shared Engine, synthesizing
 * "TR|EXT_EU27_2020" total rows per product & month so "All origins" and "Other origins"
 * residuals match GOES Country Detail math.
 */
export function buildTurkeyDataset(rows: TurkeyImportRow[]): GoesDataset {
  const obs: Obs[] = [];
  const totals = new Map<string, { product: string; period: string; kg: number; eur: number }>();
  let latestPeriod = START_PERIOD;
  let latestUpdated: string | null = null;

  for (const r of rows) {
    obs.push({
      reporter: TURKEY_REPORTER,
      partner: r.partner_code,
      product: r.product_code,
      period: r.period,
      kg: r.net_mass_kg,
      eur: r.statistical_value_eur,
    });
    if (r.period > latestPeriod) latestPeriod = r.period;
    if (r.source_updated_at && (!latestUpdated || r.source_updated_at > latestUpdated)) latestUpdated = r.source_updated_at;

    const tk = `${r.product_code}|${r.period}`;
    const cur = totals.get(tk) ?? { product: r.product_code, period: r.period, kg: 0, eur: 0 };
    cur.kg += r.net_mass_kg ?? 0;
    cur.eur += r.statistical_value_eur ?? 0;
    totals.set(tk, cur);
  }

  for (const t of totals.values()) {
    obs.push({
      reporter: TURKEY_REPORTER,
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
    sourceUrl: TURKEY_SOURCE_URL,
  };
}
