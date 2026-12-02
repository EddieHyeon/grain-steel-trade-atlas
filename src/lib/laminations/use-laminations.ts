import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Engine } from "@/lib/goes/engine";
import { useFilters } from "@/lib/goes/use-goes";
import { LAMINATION_ORIGINS } from "./constants";
import { getLaminationsData } from "./laminations.functions";

export const laminationsQuery = queryOptions({
  queryKey: ["laminations-data", "85049013-85049017", "all-eu"],
  queryFn: () => getLaminationsData(),
  staleTime: 60 * 60 * 1000,
});

export function useLaminations(enabled = true) {
  const q = useQuery({ ...laminationsQuery, enabled });
  const f = useFilters();
  const engine = useMemo(() => (q.data ? new Engine(q.data, f.lamCn, LAMINATION_ORIGINS) : null), [q.data, f.lamCn]);
  const end = f.month && q.data && f.month <= q.data.latestPeriod ? f.month : q.data?.latestPeriod ?? null;
  return { ...q, engine, end, filters: f };
}

export function useRefreshLaminations() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  return {
    busy,
    refresh: async () => {
      setBusy(true);
      try {
        const dataset = await getLaminationsData();
        qc.setQueryData(laminationsQuery.queryKey, dataset);
        return dataset;
      } finally {
        setBusy(false);
      }
    },
  };
}