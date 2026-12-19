// Pure, client-safe GOES business rules. Unit tests: src/test/goes.test.ts

export const HS_CODES = ["722511", "722611"] as const;
export type HsCode = (typeof HS_CODES)[number];
export const HS_LABELS: Record<string, string> = {
  "722511": "HS 722511 · GO flat-rolled, width ≥ 600 mm",
  "722611": "HS 722611 · GO flat-rolled, width < 600 mm",
};
export const EXPORTERS = { KR: "South Korea", JP: "Japan" } as const;
export type Exporter = keyof typeof EXPORTERS;

/** Map a national code to its common 6-digit GOES HS code, or null if not GOES. */
export function commonHsCode(nationalCode: string): HsCode | null {
  const digits = nationalCode.replace(/\D/g, "");
  if (digits.startsWith("722511")) return "722511";
  if (digits.startsWith("722611")) return "722611";
  return null;
}

/** Converts a source quantity to kg. Returns null when the unit is not a verified mass unit. */
export function toKg(quantity: number | null, unit: string | null): number | null {
  if (quantity == null || !Number.isFinite(quantity) || quantity < 0 || !unit) return null;
  const u = unit.trim().toUpperCase();
  if (u === "KG" || u === "KGM" || u === "キログラム") return quantity;
  if (u === "MT" || u === "TNE" || u === "TON" || u === "T" || u === "トン") return quantity * 1000;
  return null;
}

/** Unit value is computed only when quantity is valid (> 0) and value present. */
export function unitValue(value: number | null, tonnes: number | null): number | null {
  if (value == null || tonnes == null || !(tonnes > 0)) return null;
  return value / tonnes;
}

/** YoY growth in %, null when either side is missing or the base is zero. */
export function yoyGrowth(current: number | null | undefined, previous: number | null | undefined): number | null {
  if (current == null || previous == null || previous === 0) return null;
  return (current / previous - 1) * 100;
}

export function share(part: number | null | undefined, total: number | null | undefined): number | null {
  if (part == null || total == null || total === 0) return null;
  return (part / total) * 100;
}

/** Converts a local-currency value to USD with a rate quoted as local units per 1 USD. */
export function toUsd(value: number | null, currency: string, ratePerUsd: number | null): number | null {
  if (value == null) return null;
  if (currency === "USD") return value;
  if (ratePerUsd == null || !(ratePerUsd > 0)) return null;
  return value / ratePerUsd;
}

/** Monthly average of daily FX observations. */
export function monthlyAverages(daily: Record<string, number>): Record<string, { avg: number; n: number }> {
  const acc: Record<string, { sum: number; n: number }> = {};
  for (const [date, v] of Object.entries(daily)) {
    const m = date.slice(0, 7);
    const a = (acc[m] ??= { sum: 0, n: 0 });
    a.sum += v;
    a.n += 1;
  }
  const out: Record<string, { avg: number; n: number }> = {};
  for (const [m, a] of Object.entries(acc)) out[m] = { avg: a.sum / a.n, n: a.n };
  return out;
}

