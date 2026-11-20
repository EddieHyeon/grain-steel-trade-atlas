import { API_BASE, DATASET, PARTNERS, PRODUCTS, REPORTERS, START_PERIOD } from "./constants";
import type { GoesDataset, Obs } from "./types";

interface JsonStat {
  id: string[];
  size: number[];
  value: Record<string, number>;
  updated?: string;
  dimension: Record<string, { category: { index: Record<string, number> } }>;
  error?: unknown;
}

export function buildUrl(): string {
  const q = new URLSearchParams({ format: "JSON", lang: "en", freq: "M", flow: "1", sinceTimePeriod: START_PERIOD });
  REPORTERS.forEach((r) => q.append("reporter", r));
  PARTNERS.forEach((p) => q.append("partner", p));
  q.append("partner", "EXT_EU"); // EU-27 aggregate publishes its extra-EU total under EXT_EU
  PRODUCTS.forEach((p) => q.append("product", p));
  q.append("indicators", "QUANTITY_IN_100KG");
  q.append("indicators", "VALUE_IN_EUROS");
  return `${API_BASE}/${DATASET}?${q.toString()}`;
}

export function parseJsonStat(d: JsonStat): { obs: Obs[]; periods: string[] } {
  const keys = d.id.map((id) => {
    const idx = d.dimension[id]!.category.index;
    const arr: string[] = [];
    for (const [k, i] of Object.entries(idx)) arr[i] = k;
    return arr;
  });
  const strides: number[] = [];
  let acc = 1;
  for (let i = d.size.length - 1; i >= 0; i--) {
    strides[i] = acc;
    acc *= d.size[i]!;
  }
  const pos = (name: string) => d.id.indexOf(name);
  const [pR, pP, pPr, pI, pT] = ["reporter", "partner", "product", "indicators", "time"].map(pos) as number[];
  const map = new Map<string, Obs>();
  for (const [flat, v] of Object.entries(d.value)) {
    let n = Number(flat);
    const coord: number[] = [];
    for (let i = 0; i < d.size.length; i++) {
      coord[i] = Math.floor(n / strides[i]!);
      n %= strides[i]!;
    }
    const reporter = keys[pR!]![coord[pR!]!]!;
    let partner = keys[pP!]![coord[pP!]!]!;
    if (partner === "EXT_EU") {
      if (reporter !== "EU") continue;
      partner = "EXT_EU27_2020";
    } else if (partner === "EXT_EU27_2020" && reporter === "EU") continue;
    const product = keys[pPr!]![coord[pPr!]!]!;
    const ind = keys[pI!]![coord[pI!]!]!;
    const period = keys[pT!]![coord[pT!]!]!;
    const k = `${reporter}|${partner}|${product}|${period}`;
    let o = map.get(k);
    if (!o) {
      o = { reporter, partner, product, period, kg: null, eur: null };
      map.set(k, o);
    }
    if (ind === "QUANTITY_IN_100KG") o.kg = v * 100;
    else if (ind === "VALUE_IN_EUROS") o.eur = v;
  }
  return { obs: [...map.values()], periods: keys[pT!]! };
}

export async function fetchEurostat(): Promise<GoesDataset> {
  const url = buildUrl();
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Eurostat API returned ${res.status}`);
  const json = (await res.json()) as JsonStat;
  if (json.error) throw new Error(`Eurostat API error: ${JSON.stringify(json.error).slice(0, 300)}`);
  const { obs, periods } = parseJsonStat(json);
  const euPeriods = new Set(obs.filter((o) => o.reporter === "EU" && o.partner === "EXT_EU27_2020" && (o.kg ?? 0) > 0).map((o) => o.period));
  const latestPeriod = [...euPeriods].sort().at(-1) ?? periods.at(-1)!;
  return {
    obs,
    periods: periods.filter((p) => p <= latestPeriod),
    latestPeriod,
    eurostatUpdated: json.updated ?? null,
    extractedAt: new Date().toISOString(),
    sourceUrl: url,
  };
}
