export const fmtNum = (v: number | null | undefined, d = 0) =>
  v == null || Number.isNaN(v) ? "n.r." : v.toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: d });
export const fmtPct = (v: number | null | undefined) => (v == null ? "–" : `${v > 0 ? "+" : ""}${v.toFixed(1)}%`);
export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "–";
