import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Engine } from "@/lib/goes/engine";
import { useFilters } from "@/lib/goes/use-goes";
import { TURKEY_ORIGINS } from "./constants";
import { getTurkeyGoesData, syncTurkeyGoesData } from "./turkey.functions";

export const turkeyGoesQuery = queryOptions({
  queryKey: ["turkey-goes-data"],
  queryFn: () => getTurkeyGoesData(),
  staleTime: 60 * 60 * 1000,
});

export function useTurkeyGoes(enabled = true) {
  const q = useQuery({ ...turkeyGoesQuery, enabled });
  const f = useFilters();
  const engine = useMemo(() => (q.data ? new Engine(q.data, f.cn, TURKEY_ORIGINS) : null), [q.data, f.cn]);
  const end = f.month && q.data && f.month <= q.data.latestPeriod ? f.month : q.data?.latestPeriod ?? null;
  return { ...q, engine, end, filters: f };
}

export function useSyncTurkey() {
  const qc = useQueryClient();
  const runSync = useServerFn(syncTurkeyGoesData);
  const [busy, setBusy] = useState(false);
  const sync = async () => {
    setBusy(true);
    try {
      const result = await runSync({ data: {} });
      qc.setQueryData(turkeyGoesQuery.queryKey, result.dataset);
      return result;
    } finally {
      setBusy(false);
    }
  };
  return { sync, busy };
}
