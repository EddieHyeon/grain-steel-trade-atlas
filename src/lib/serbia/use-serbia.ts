import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Engine } from "@/lib/goes/engine";
import { useFilters } from "@/lib/goes/use-goes";
import { SERBIA_ORIGINS } from "./constants";
import { getSerbiaGoesData, syncSerbiaGoesData } from "./serbia.functions";

export const serbiaGoesQuery = queryOptions({
  queryKey: ["serbia-goes-data"],
  queryFn: () => getSerbiaGoesData(),
  staleTime: 60 * 60 * 1000,
});

export function useSerbiaGoes(enabled = true) {
  const q = useQuery({ ...serbiaGoesQuery, enabled });
  const f = useFilters();
  const engine = useMemo(() => (q.data ? new Engine(q.data, f.cn, SERBIA_ORIGINS) : null), [q.data, f.cn]);
  const end = f.month && q.data && f.month <= q.data.latestPeriod ? f.month : q.data?.latestPeriod ?? null;
  return { ...q, engine, end, filters: f };
}

export function useSyncSerbia() {
  const qc = useQueryClient();
  const runSync = useServerFn(syncSerbiaGoesData);
  const [busy, setBusy] = useState(false);
  const sync = async () => {
    setBusy(true);
    try {
      const result = await runSync({ data: {} });
      qc.setQueryData(serbiaGoesQuery.queryKey, result.dataset);
      return result;
    } finally {
      setBusy(false);
    }
  };
  return { sync, busy };
}