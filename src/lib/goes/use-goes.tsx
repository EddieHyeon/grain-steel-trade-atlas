import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { getGoesData } from "./eurostat.functions";
import { Engine, type CnFilter } from "./engine";
import type { GoesDataset } from "./types";

export const goesQuery = queryOptions({
  queryKey: ["goes-data"],
  queryFn: () => getGoesData({ data: {} }),
  staleTime: 60 * 60 * 1000,
});

interface Filters { month: string | null; setMonth: (m: string | null) => void; cn: CnFilter; setCn: (c: CnFilter) => void }
const Ctx = createContext<Filters | null>(null);
export function FiltersProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState<string | null>(null);
  const [cn, setCn] = useState<CnFilter>("ALL");
  return <Ctx.Provider value={{ month, setMonth, cn, setCn }}>{children}</Ctx.Provider>;
}
export function useFilters() {
  const c = useContext(Ctx);
  if (!c) throw new Error("FiltersProvider missing");
  return c;
}

export function useGoes() {
  const q = useQuery(goesQuery);
  const f = useFilters();
  const engine = useMemo(() => (q.data ? new Engine(q.data, f.cn) : null), [q.data, f.cn]);
  const end = f.month && q.data && f.month <= q.data.latestPeriod ? f.month : q.data?.latestPeriod ?? null;
  return { ...q, engine, end, filters: f };
}

export function useRefresh() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  return {
    busy,
    refresh: async () => {
      setBusy(true);
      try {
        const prev = qc.getQueryData<GoesDataset>(goesQuery.queryKey);
        const data = await getGoesData({ data: { force: true } });
        if (prev) recordRevisions(prev, data);
        qc.setQueryData(goesQuery.queryKey, data);
        logRefresh(data);
        return data;
      } finally {
        setBusy(false);
      }
    },
  };
}

// ---- local logs (refresh log, revisions, report history) ----
export interface Revision { at: string; key: string; field: "kg" | "eur"; before: number | null; after: number | null }
export interface RefreshLog { at: string; latestPeriod: string; obs: number; eurostatUpdated: string | null }
export interface ReportRecord { at: string; month: string; files: string[] }
const read = <T,>(k: string): T[] => { try { return JSON.parse(localStorage.getItem(k) ?? "[]") as T[]; } catch { return []; } };
const write = (k: string, v: unknown[]) => localStorage.setItem(k, JSON.stringify(v.slice(-500)));
export const getRevisions = () => read<Revision>("goes.revisions");
export const getRefreshLog = () => read<RefreshLog>("goes.refreshlog");
export const getReports = () => read<ReportRecord>("goes.reports");
export const addReport = (r: ReportRecord) => write("goes.reports", [...getReports(), r]);
function logRefresh(d: GoesDataset) {
  write("goes.refreshlog", [...getRefreshLog(), { at: d.extractedAt, latestPeriod: d.latestPeriod, obs: d.obs.length, eurostatUpdated: d.eurostatUpdated }]);
}
function recordRevisions(a: GoesDataset, b: GoesDataset) {
  const m = new Map(a.obs.map((o) => [`${o.reporter}|${o.partner}|${o.product}|${o.period}`, o]));
  const out: Revision[] = [];
  for (const o of b.obs) {
    const k = `${o.reporter}|${o.partner}|${o.product}|${o.period}`;
    const p = m.get(k);
    if (!p) continue;
    if (p.kg !== o.kg) out.push({ at: b.extractedAt, key: k, field: "kg", before: p.kg, after: o.kg });
    if (p.eur !== o.eur) out.push({ at: b.extractedAt, key: k, field: "eur", before: p.eur, after: o.eur });
  }
  if (out.length) write("goes.revisions", [...getRevisions(), ...out]);
}
