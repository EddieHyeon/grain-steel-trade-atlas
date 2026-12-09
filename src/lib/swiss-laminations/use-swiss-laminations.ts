import { queryOptions, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Engine } from "@/lib/goes/engine";
import { useFilters } from "@/lib/goes/use-goes";
import { swissLaminationsOrigins } from "./bazg";
import { getSwissLaminations } from "./swiss-laminations.functions";

export const swissLaminationsQuery = queryOptions({
  queryKey: ["swiss-laminations", "bazg-8504-9000"],
  queryFn: () => getSwissLaminations(),
  staleTime: 60 * 60 * 1000,
});

export function useSwissLaminations(enabled = true) {
  const q = useQuery({ ...swissLaminationsQuery, enabled });
  const filters = useFilters();
  const origins = useMemo(() => (q.data ? swissLaminationsOrigins(q.data) : []), [q.data]);
  const engine = useMemo(() => (q.data?.obs.length ? new Engine(q.data, "ALL", origins) : null), [q.data, origins]);
  const end = filters.month && q.data && filters.month <= q.data.latestPeriod ? filters.month : q.data?.latestPeriod ?? null;
  return { ...q, origins, engine, end, filters };
}
