const nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
export const fmtT = (v: number | null | undefined) => (v == null ? "—" : `${nf0.format(v)} t`);
export const fmtNum = (v: number | null | undefined) => (v == null ? "—" : nf0.format(v));
export const fmtUsd = (v: number | null | undefined) => {
  if (v == null) return "—";
  if (Math.abs(v) >= 1e9) return `$${nf1.format(v / 1e9)}B`;
  if (Math.abs(v) >= 1e6) return `$${nf1.format(v / 1e6)}M`;
  if (Math.abs(v) >= 1e3) return `$${nf1.format(v / 1e3)}K`;
  return `$${nf0.format(v)}`;
};
export const fmtJpy = (v: number | null | undefined) => {
  if (v == null) return "—";
  if (Math.abs(v) >= 1e9) return `¥${nf1.format(v / 1e9)}B`;
  if (Math.abs(v) >= 1e6) return `¥${nf1.format(v / 1e6)}M`;
  return `¥${nf0.format(v)}`;
};
export const fmtUv = (v: number | null | undefined, cur = "USD") => (v == null ? "—" : `${cur === "JPY" ? "¥" : "$"}${nf0.format(v)}/t`);
export const fmtPct = (v: number | null | undefined) => (v == null ? "—" : `${v > 0 ? "+" : ""}${nf1.format(v)}%`);
export const fmtShare = (v: number | null | undefined) => (v == null ? "—" : `${nf1.format(v)}%`);
export const compact = (v: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);
