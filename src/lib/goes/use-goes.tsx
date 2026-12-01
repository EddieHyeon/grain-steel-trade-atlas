import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { getDatabaseHistory, getGoesData, recordReportHistory, refreshGoesData } from "./eurostat.functions";
import { Engine, type CnFilter } from "./engine";
import type { LaminationCnFilter } from "@/lib/laminations/constants";

export const goesQuery = queryOptions({
  queryKey: ["goes-data"],
  queryFn: () => getGoesData({ data: {} }),
  staleTime: 60 * 60 * 1000,
});

export const historyQuery = queryOptions({
  queryKey: ["goes-history"],
  queryFn: () => getDatabaseHistory(),
  staleTime: 60 * 1000,
});

interface Filters {
  month: string | null;
  setMonth: (m: string | null) => void;
  cn: CnFilter;
  setCn: (c: CnFilter) => void;
  lamCn: LaminationCnFilter;
  setLamCn: (c: LaminationCnFilter) => void;
}
const Ctx = createContext<Filters | null>(null);
export function FiltersProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState<string | null>(null);
  const [cn, setCn] = useState<CnFilter>("ALL");
  const [lamCn, setLamCn] = useState<LaminationCnFilter>("85049013");
  return <Ctx.Provider value={{ month, setMonth, cn, setCn, lamCn, setLamCn }}>{children}</Ctx.Provider>;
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

export function useDatabaseHistory() {
  return useQuery(historyQuery);
}

export function useRefresh() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  return {
    busy,
    refresh: async () => {
      setBusy(true);
      try {
        const res = await refreshGoesData();
        qc.setQueryData(goesQuery.queryKey, res.dataset);
        void qc.invalidateQueries({ queryKey: historyQuery.queryKey });
        return res;
      } finally {
        setBusy(false);
      }
    },
  };
}

export function useRecordReport() {
  const qc = useQueryClient();
  return async (input: {
    reportingMonth: string;
    cnFilter: string;
    files: string[];
    eurostatUpdated: string | null;
    dataExtractedAt: string | null;
  }) => {
    const row = await recordReportHistory({ data: input });
    void qc.invalidateQueries({ queryKey: historyQuery.queryKey });
    return row;
  };
}
