/**
 * Central calculation engine. Every chart, headline, PPTX/PDF slide and Excel sheet
 * goes through these functions so figures are identical everywhere.
 */
import { ADJ, CHINA_DESTS, COUNTRY_NAMES, EU_MEMBERS, EXTRA_EU, ORIGINS, OTHER } from "./constants";
import type { GoesDataset, Obs } from "./types";

export type CnFilter = "ALL" | "72251100" | "72261100";
export interface Cell { kg: number | null; eur: number | null }
export interface Point {
  label: string;
  kind: "year" | "month";
  /** Year points only: full annual (or YTD) total; `tonnes` holds the monthly average. */
  annualTonnes?: number | null;
  averageMonths?: number;
  period: string; // "2024" or "2025-03"
  tonnes: number | null; // null = no reported observation
  eur: number | null;
  uv: number | null; // weighted EUR/t
}

export const toTonnes = (kg: number | null) => (kg == null ? null : kg / 1000);
/** Weighted unit value: statistical value / net mass tonnes. Undefined when quantity is missing or zero. */
export function unitValue(eur: number | null, kg: number | null): number | null {
  if (eur == null || kg == null || kg <= 0) return null;
  return eur / (kg / 1000);
}
export const pctChange = (cur: number | null, prev: number | null) =>
  cur == null || prev == null || prev === 0 ? null : (cur / prev - 1) * 100;

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
export const monthLabel = (p: string) => `${MONTHS[Number(p.slice(5, 7)) - 1]} ${p.slice(2, 4)}`;
export const monthLong = (p: string) => `${MONTHS[Number(p.slice(5, 7)) - 1]} ${p.slice(0, 4)}`;
export function shiftMonth(p: string, n: number): string {
  const y = Number(p.slice(0, 4)), m = Number(p.slice(5, 7)) - 1 + n;
  const d = new Date(Date.UTC(y, m, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function add(a: Cell, b: Obs | Cell): Cell {
  return {
    kg: b.kg == null ? a.kg : (a.kg ?? 0) + b.kg,
    eur: b.eur == null ? a.eur : (a.eur ?? 0) + b.eur,
  };
}

/** Index: reporter|partner|period -> summed cell over selected CN codes. */
export class Engine {
  private idx = new Map<string, Cell>();
  constructor(public ds: GoesDataset, public cn: CnFilter = "ALL", public origins: readonly string[] = ORIGINS) {
    for (const o of ds.obs) {
      if (cn !== "ALL" && o.product !== cn) continue;
      const k = `${o.reporter}|${o.partner}|${o.period}`;
      this.idx.set(k, add(this.idx.get(k) ?? { kg: null, eur: null }, o));
    }
  }
  cell(reporter: string, partner: string, period: string): Cell | null {
    if (partner === OTHER) {
      const tot = this.idx.get(`${reporter}|${EXTRA_EU}|${period}`);
      if (!tot || tot.kg == null) return null;
      let kg = tot.kg, eur = tot.eur ?? 0;
      for (const o of this.origins) {
        const c = this.idx.get(`${reporter}|${o}|${period}`);
        if (c) { kg -= c.kg ?? 0; eur -= c.eur ?? 0; }
      }
      return { kg: Math.max(kg, 0), eur: Math.max(eur, 0) };
    }
    if (reporter === "MEMBERS_SUM") {
      let r: Cell | null = null;
      for (const m of EU_MEMBERS) {
        const c = this.idx.get(`${m}|${partner}|${period}`);
        if (c) r = add(r ?? { kg: null, eur: null }, c);
      }
      return r;
    }
    return this.idx.get(`${reporter}|${partner}|${period}`) ?? null;
  }
  sumCells(reporter: string, partner: string, periods: string[]): Cell | null {
    let r: Cell | null = null;
    for (const p of periods) {
      const c = this.cell(reporter, partner, p);
      if (c) r = add(r ?? { kg: null, eur: null }, c);
    }
    return r;
  }
  periodsUpTo(end: string) { return this.ds.periods.filter((p) => p <= end); }
  years(end: string): number[] {
    const first = Number(this.ds.periods[0]!.slice(0, 4));
    const last = Number(end.slice(0, 4));
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  }
  yearLabel(y: number, end: string) {
    const ytd = y === Number(end.slice(0, 4)) && end.slice(5) !== "12";
    return `CY${String(y).slice(2)}${ytd ? " YTD" : ""}`;
  }
  yearMonths(y: number, end: string) {
    return y === Number(end.slice(0, 4)) ? Number(end.slice(5, 7)) : 12;
  }
  point(label: string, kind: Point["kind"], period: string, c: Cell | null): Point {
    return { label, kind, period, tonnes: toTonnes(c?.kg ?? null), eur: c?.eur ?? null, uv: unitValue(c?.eur ?? null, c?.kg ?? null) };
  }
  annual(reporter: string, partner: string, end: string): Point[] {
    return this.years(end).map((y) => {
      const ps = this.periodsUpTo(end).filter((p) => p.startsWith(String(y)));
      const pt = this.point(this.yearLabel(y, end), "year", String(y), this.sumCells(reporter, partner, ps));
      const averageMonths = this.yearMonths(y, end);
      return { ...pt, annualTonnes: pt.tonnes, averageMonths, tonnes: pt.tonnes == null ? null : pt.tonnes / averageMonths };
    });
  }
  monthly(reporter: string, partner: string, end: string, n = 13): Point[] {
    return Array.from({ length: n }, (_, i) => shiftMonth(end, i - n + 1)).map((p) =>
      this.point(monthLabel(p), "month", p, this.cell(reporter, partner, p)));
  }
  /** Calendar years followed by the latest 13 months – the slide x-axis. */
  series(reporter: string, partner: string, end: string): Point[] {
    return [...this.annual(reporter, partner, end), ...this.monthly(reporter, partner, end)];
  }
  stats(reporter: string, partner: string, end: string) {
    const cur = this.cell(reporter, partner, end);
    const prev = this.cell(reporter, partner, shiftMonth(end, -1));
    const yoy = this.cell(reporter, partner, shiftMonth(end, -12));
    const y = end.slice(0, 4), py = String(Number(y) - 1);
    const ytdP = this.periodsUpTo(end).filter((p) => p.startsWith(y));
    const pytdP = ytdP.map((p) => py + p.slice(4));
    const ytd = this.sumCells(reporter, partner, ytdP);
    const pytd = this.sumCells(reporter, partner, pytdP);
    const pyFull = this.sumCells(reporter, partner, this.ds.periods.filter((p) => p.startsWith(py)));
    const t = (c: Cell | null) => toTonnes(c?.kg ?? null);
    const uv = (c: Cell | null) => unitValue(c?.eur ?? null, c?.kg ?? null);
    return {
      period: end,
      tonnes: t(cur), prevTonnes: t(prev), yoyTonnes: t(yoy),
      mom: pctChange(t(cur), t(prev)), yoy: pctChange(t(cur), t(yoy)),
      ytd: t(ytd), prevYtd: t(pytd), ytdChange: pctChange(t(ytd), t(pytd)), prevYear: t(pyFull),
      uv: uv(cur), prevUv: uv(prev), uvChange: pctChange(uv(cur), uv(prev)),
      ytdUv: uv(ytd),
    };
  }
  share(reporter: string, partner: string, period: string, totalPartner = EXTRA_EU) {
    const a = this.cell(reporter, partner, period)?.kg ?? null;
    const b = this.cell(reporter, totalPartner, period)?.kg ?? null;
    return a == null || !b ? null : (a / b) * 100;
  }
  /** Chinese imports split by EU destination (member states only, no aggregate double count). */
  chinaDestinations(end: string) {
    const listed = CHINA_DESTS as readonly string[];
    const others = EU_MEMBERS.filter((m) => !listed.includes(m));
    const cols = [...this.years(end).map((y) => ({ label: this.yearLabel(y, end), ps: this.periodsUpTo(end).filter((p) => p.startsWith(String(y))), div: this.yearMonths(y, end) })),
      ...Array.from({ length: 13 }, (_, i) => shiftMonth(end, i - 12)).map((p) => ({ label: monthLabel(p), ps: [p], div: 1 }))];
    return cols.map(({ label, ps, div }) => {
      const toTonnesD = (kg: number | null) => { const t = toTonnes(kg); return t == null ? null : t / div; };
      const row: Record<string, number | null | string> = { label };
      let total = 0;
      for (const d of listed) {
        const t = toTonnesD(this.sumCells(d, "CN", ps)?.kg ?? null);
        row[d] = t; total += t ?? 0;
      }
      let o = 0;
      for (const m of others) o += toTonnesD(this.sumCells(m, "CN", ps)?.kg ?? null) ?? 0;
      row[OTHER] = o; total += o;
      const eu = toTonnesD(this.sumCells("EU", "CN", ps)?.kg ?? null);
      const it = (row["IT"] as number | null) ?? 0;
      row["total"] = total;
      row["italyShare"] = eu ? (it / eu) * 100 : null;
      return row;
    });
  }
}

// ---------- Headlines (rule-based, facts only) ----------
const fmtT = (v: number) => `${Math.round(v).toLocaleString("en-GB")} t`;
const fmtUv = (v: number) => `${Math.round(v).toLocaleString("en-GB")} EUR/t`;
const fmtPct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(0)}%`;

export function headline(adj: string, scope: string, s: ReturnType<Engine["stats"]>): { headline: string; facts: string[] } {
  const m = monthLong(s.period);
  let h: string;
  if (s.tonnes == null) {
    h = s.prevTonnes == null
      ? `No ${adj} imports ${scope} were reported in ${m} or the previous month`
      : `No ${adj} imports ${scope} were reported in ${m}, after ${fmtT(s.prevTonnes)} in the previous month`;
  } else if (s.mom == null) {
    h = `${cap(adj)} imports ${scope} reached ${fmtT(s.tonnes)} in ${m}, with no reported volume in the previous month`;
  } else {
    const dir = Math.abs(s.mom) < 5 ? "remained broadly stable" : s.mom > 0 ? (s.mom > 50 ? "increased significantly" : "increased") : (s.mom < -50 ? "declined sharply" : "declined");
    h = `${cap(adj)} import volumes ${scope} ${dir} month on month (${fmtPct(s.mom)}) ${Math.abs(s.mom) < 5 ? "at" : "to"} ${fmtT(s.tonnes)} in ${m}`;
    if (s.uvChange != null) {
      const u = Math.abs(s.uvChange) < 3 ? "while unit values remained relatively stable" : s.uvChange > 0 ? "with higher unit values" : "with lower unit values";
      h += `, ${u}`;
    }
  }
  const facts: string[] = [];
  if (s.yoy != null && s.tonnes != null) facts.push(`Year on year: ${fmtPct(s.yoy)} vs ${fmtT(s.yoyTonnes!)} in ${monthLong(shiftMonth(s.period, -12))}.`);
  if (s.ytd != null) facts.push(`YTD ${s.period.slice(0, 4)}: ${fmtT(s.ytd)}${s.ytdChange != null ? ` (${fmtPct(s.ytdChange)} vs same period last year)` : ""}.`);
  if (s.uv != null) facts.push(`Weighted unit value ${monthLong(s.period)}: ${fmtUv(s.uv)}${s.uvChange != null ? ` (${fmtPct(s.uvChange)} m/m)` : ""}.`);
  if (s.ytdUv != null) facts.push(`YTD weighted unit value: ${fmtUv(s.ytdUv)}.`);
  return { headline: h + ".", facts };
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Slide definitions ----------
export interface SlideDef {
  n: number;
  kind: "combo" | "china-dest";
  reporter: string; // EU or IT
  partner: string;
  title: string;
  subtitle: string;
  subject: string;
}
const eu = (n: number, p: string): SlideDef => ({
  n, kind: "combo", reporter: "EU", partner: p,
  title: `${COUNTRY_NAMES[p]}: EU GOES imports`, subtitle: `GOES import – All grades, ${COUNTRY_NAMES[p]}`,
  subject: `${ADJ[p]} EU`,
});
const it = (n: number, p: string): SlideDef => ({
  n, kind: "combo", reporter: "IT", partner: p,
  title: `${COUNTRY_NAMES[p]}: GOES imports into Italy`, subtitle: `GOES import in Italy – All grades, ${COUNTRY_NAMES[p]}`,
  subject: `Italian imports from ${COUNTRY_NAMES[p]} –`,
});
export const SLIDES: SlideDef[] = [
  eu(1, "JP"), eu(2, "CN"),
  { n: 3, kind: "china-dest", reporter: "EU", partner: "CN", title: "China: EU destination country breakdown", subtitle: "GOES import – All grades, China", subject: "Chinese EU" },
  eu(4, "KR"), eu(5, "US"), eu(6, "RU"), eu(7, "BR"),
  { n: 8, kind: "combo", reporter: "IT", partner: EXTRA_EU, title: "Italy: total GOES imports", subtitle: "GOES import in Italy – All grades", subject: "Italian total" },
  it(9, "JP"), it(10, "CN"), it(11, "KR"), it(12, "RU"), it(13, "BR"),
];
export function slideHeadline(e: Engine, s: SlideDef, end: string) {
  const adj = s.partner === EXTRA_EU ? "total GOES" : ADJ[s.partner]!;
  const res = headline(adj, s.reporter === "IT" ? "into Italy" : "into the EU", e.stats(s.reporter, s.partner, end));
  const fixed = res.headline;
  if (s.kind === "china-dest") {
    const itaShare = (() => { const a = e.cell("IT","CN",end)?.kg; const b = e.cell("EU","CN",end)?.kg; return a != null && b ? (a/b)*100 : null; })();
    if (itaShare != null) res.facts.unshift(`Italy accounted for ${itaShare.toFixed(1)}% of EU-27 imports from China in ${monthLong(end)}.`);
  }
  return { headline: fixed, facts: res.facts };
}
