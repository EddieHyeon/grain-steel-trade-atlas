import snapshot from "./bazg-snapshot.json";
import { EXTRA_EU } from "@/lib/goes/constants";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import type { GoesDataset } from "@/lib/goes/types";

export const SWISS_LAM_REPORTER = "CH" as const;
/** Swiss tariff line covering transformer and inductor parts; Switzerland does not split it into CN 85049013 / 85049017. */
export const SWISS_LAM_PRODUCT = "85049000";
export const SWISS_LAM_TARIFF_LABEL = "Swiss tariff 8504.9000";
export const SWISS_LAM_SOURCE_URL = "https://ocean.nivel.bazg.admin.ch/open-data-reports/TN8_IMP_en/TN8_IMP_en.zip";
export const SWISS_LAM_DASHBOARD_URL = "https://www.swissimpex.admin.ch/";
export const SWISS_LAM_UPDATED = snapshot.sourceUpdated;

/** Builds the shared-engine dataset from the verified official Swiss-Impex (BAZG) snapshot. */
export function buildSwissLaminationsDataset(): GoesDataset {
  const obs = snapshot.rows.map((r) => {
    const [period, product, partner, eur, kg] = r;
    if (
      typeof period !== "string" || typeof product !== "string" || typeof partner !== "string" ||
      typeof eur !== "number" || typeof kg !== "number" || product !== SWISS_LAM_PRODUCT
    ) {
      throw new Error("Invalid verified Swiss-Impex observation.");
    }
    return { reporter: SWISS_LAM_REPORTER, period, product, partner, eur, kg };
  });
  const periods = obs.map((r) => r.period).sort();
  const first = periods[0];
  const last = periods.at(-1);
  if (!first || !last) throw new Error("Swiss-Impex snapshot unavailable.");
  const updated = `${snapshot.sourceUpdated}T00:00:00Z`;
  return {
    obs,
    periods: buildPeriodRange(first, last),
    latestPeriod: last,
    eurostatUpdated: updated,
    extractedAt: updated,
    sourceUrl: SWISS_LAM_SOURCE_URL,
  };
}

export function swissLaminationsOriginLabel(code: string): string {
  if (code === EXTRA_EU) return "All origins";
  return snapshot.countries[code as keyof typeof snapshot.countries] ?? code;
}

/** Supplier origins ranked by total tonnage, excluding the all-origins total. */
export function swissLaminationsOrigins(ds: GoesDataset): string[] {
  const totals = new Map<string, number>();
  for (const r of ds.obs) {
    if (r.partner !== EXTRA_EU) totals.set(r.partner, (totals.get(r.partner) ?? 0) + (r.kg ?? 0));
  }
  return [...totals].sort((a, b) => b[1] - a[1]).map(([code]) => code);
}
