import { queryOptions, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Engine } from "@/lib/goes/engine";
import { useFilters } from "@/lib/goes/use-goes";
import { SWISS_ORIGINS } from "./constants";
import { getSwissGoesData } from "./swiss.functions";

export const swissGoesQuery = queryOptions({
  queryKey: ["swiss-goes-data"],
  queryFn: () => getSwissGoesData(),
  staleTime: 60 * 60 * 1000,
});

export function useSwissGoes(enabled = true) {
  const q = useQuery({ ...swissGoesQuery, enabled });
  const f = useFilters();
  const engine = useMemo(() => (q.data ? new Engine(q.data, f.cn, SWISS_ORIGINS) : null), [q.data, f.cn]);
  const end = f.month && q.data && f.month <= q.data.latestPeriod ? f.month : q.data?.latestPeriod ?? null;
  return { ...q, engine, end, filters: f };
}