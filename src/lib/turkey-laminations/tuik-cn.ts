import snapshot from "./tuik-cn-snapshot.json";
import { buildPeriodRange } from "@/lib/goes/db-transform";
import type { GoesDataset } from "@/lib/goes/types";
export const TUIK_CN_SOURCE = "https://bi.tuik.gov.tr/extensions/tuik-mashup/index.html?lang=en";
export function buildTuikCnDataset(): GoesDataset {
  const obs = snapshot.rows.map((r) => {
    const [period, product, partner, eur, kg] = r;
    if (typeof period !== "string" || typeof product !== "string" || typeof partner !== "string" || typeof eur !== "number" || typeof kg !== "number") throw new Error("Invalid verified TÜİK observation.");
    return { reporter: "TR", period, product, partner, eur, kg };
  });
  const periods = obs.map(r => r.period).sort();
  const first = periods[0], last = periods.at(-1);
  if (!first || !last) throw new Error("TÜİK snapshot unavailable.");
  return { obs, periods: buildPeriodRange(first, last), latestPeriod: last, eurostatUpdated: `${snapshot.sourceUpdated}T00:00:00Z`, extractedAt: `${snapshot.sourceUpdated}T00:00:00Z`, sourceUrl: TUIK_CN_SOURCE };
}
export function tuikOriginLabel(code: string) {
  return snapshot.countries[code as keyof typeof snapshot.countries] ?? code;
}
