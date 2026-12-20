import type { AggRow } from "@/lib/exports/filters";
import { yoyGrowth } from "@/lib/exports/calculations";

export const JAPAN_OVERVIEW_SCOPE = { exp: "JP", forceExp: "JP" } as const;

export function shiftMonth(period: string, offset: number) {
  const date = new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)) - 1 + offset, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(period: string) {
  if (!/^\d{4}-\d{2}$/.test(period)) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${period}-01T00:00:00Z`));
}

export function japanTotal(rows: AggRow[] | undefined) {
  let tonnes: number | null = null;
  let usd: number | null = null;
  let weightedValue = 0;
  let weightedTonnes = 0;
  for (const row of rows ?? []) {
    if (row.exporter !== "JP") continue;
    if (row.tonnes != null) tonnes = (tonnes ?? 0) + row.tonnes;
    if (row.value_usd != null) usd = (usd ?? 0) + row.value_usd;
    if (row.matched_tonnes !== undefined) {
      if (row.matched_tonnes != null && row.matched_tonnes > 0 && row.matched_usd != null) {
        weightedValue += row.matched_usd;
        weightedTonnes += row.matched_tonnes;
      }
    } else if (row.uv_usd != null && row.tonnes != null && row.tonnes > 0) {
      weightedValue += row.uv_usd * row.tonnes;
      weightedTonnes += row.tonnes;
    }
  }
  return { tonnes, usd, uv: weightedTonnes > 0 ? weightedValue / weightedTonnes : null };
}

export function japanStats(rows: AggRow[] | undefined, end: string) {
  const current = japanTotal(rows?.filter((r) => r.grp === end));
  const previous = japanTotal(rows?.filter((r) => r.grp === shiftMonth(end, -1)));
  const previousYear = japanTotal(rows?.filter((r) => r.grp === shiftMonth(end, -12)));
  const ytd = japanTotal(rows?.filter((r) => r.grp >= `${end.slice(0, 4)}-01` && r.grp <= end));
  const priorEnd = shiftMonth(end, -12);
  const priorYtd = japanTotal(rows?.filter((r) => r.grp >= `${priorEnd.slice(0, 4)}-01` && r.grp <= priorEnd));
  return { ...current, mom: yoyGrowth(current.tonnes, previous.tonnes), yoy: yoyGrowth(current.tonnes, previousYear.tonnes), ytd: ytd.tonnes, ytdUv: ytd.uv, ytdChange: yoyGrowth(ytd.tonnes, priorYtd.tonnes) };
}

export function japanSeries(rows: AggRow[] | undefined, from: string, end: string) {
  const result: Array<{ key: string; tonnes: number | null; uv: number | null; kind: "year" | "month"; total: number | null; months: number }> = [];
  for (let year = Number(from.slice(0, 4)); year <= Number(end.slice(0, 4)); year++) {
    const start = from > `${year}-01` ? from : `${year}-01`;
    const finish = end < `${year}-12` ? end : `${year}-12`;
    const months = Number(finish.slice(5, 7)) - Number(start.slice(5, 7)) + 1;
    const observed = rows?.filter((r) => r.exporter === "JP" && r.grp >= start && r.grp <= finish);
    const total = japanTotal(observed);
    const complete = new Set(observed?.filter((r) => r.tonnes != null).map((r) => r.grp)).size === months;
    result.push({ key: `CY${String(year).slice(2)}${finish.endsWith("-12") ? "" : " YTD"}`, tonnes: complete && total.tonnes != null ? total.tonnes / months : null, uv: total.uv, kind: "year", total: total.tonnes, months });
  }
  for (let i = 12; i >= 0; i--) {
    const period = shiftMonth(end, -i);
    if (period < from) continue;
    const total = japanTotal(rows?.filter((r) => r.grp === period));
    result.push({ key: monthLabel(period), tonnes: total.tonnes, uv: total.uv, kind: "month", total: total.tonnes, months: 1 });
  }
  return result;
}