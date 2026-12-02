import { API_BASE, DATASET, EXTRA_EU, REPORTERS, START_PERIOD } from "@/lib/goes/constants";
import { parseJsonStat } from "@/lib/goes/eurostat.server";
import type { GoesDataset } from "@/lib/goes/types";
import { LAMINATION_ORIGINS, LAMINATION_PRODUCTS } from "./constants";

export function buildLaminationsUrl(): string {
  const q = new URLSearchParams({
    format: "JSON",
    lang: "en",
    freq: "M",
    flow: "1",
    sinceTimePeriod: START_PERIOD,
  });
  REPORTERS.forEach((r) => q.append("reporter", r));
  LAMINATION_ORIGINS.forEach((p) => q.append("partner", p));
  q.append("partner", EXTRA_EU);
  q.append("partner", "EXT_EU");
  LAMINATION_PRODUCTS.forEach((p) => q.append("product", p));
  q.append("indicators", "QUANTITY_IN_100KG");
  q.append("indicators", "VALUE_IN_EUROS");
  return `${API_BASE}/${DATASET}?${q.toString()}`;
}

export async function fetchLaminationsEurostat(): Promise<GoesDataset> {
  const url = buildLaminationsUrl();
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`Eurostat API returned ${res.status}`);
      const json = (await res.json()) as Parameters<typeof parseJsonStat>[0] & { updated?: string; error?: unknown };
      if (json.error) throw new Error(`Eurostat API error: ${JSON.stringify(json.error).slice(0, 300)}`);
      const { obs, periods } = parseJsonStat(json);
      const euPeriods = new Set(
        obs
          .filter((o) => o.reporter === "EU" && o.partner === EXTRA_EU && (o.kg ?? 0) > 0)
          .map((o) => o.period),
      );
      const latestPeriod = [...euPeriods].sort().at(-1) ?? periods.at(-1)!;
      return {
        obs,
        periods: periods.filter((p) => p <= latestPeriod),
        latestPeriod,
        eurostatUpdated: json.updated ?? null,
        extractedAt: new Date().toISOString(),
        sourceUrl: url,
      };
    } catch (err) {
      lastErr = err;
      if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}