import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Engine } from "@/lib/goes/engine";
import { useFilters } from "@/lib/goes/use-goes";
import { availableOrigins } from "./constants";
import { getTurkeyLaminations, syncTurkeyLaminations } from "./turkey-laminations.functions";
export const turkeyLaminationsQuery = queryOptions({queryKey: ["turkey-laminations", "tuik-cn"], queryFn: () => getTurkeyLaminations(), staleTime: 3600000});
export function useTurkeyLaminations(enabled = true) {
  const q=useQuery({...turkeyLaminationsQuery, enabled});
  const filters=useFilters();
  const origins=useMemo(() => q.data ? availableOrigins(q.data) : [], [q.data]);
  const engine=useMemo(() => q.data?.obs.length ? new Engine(q.data, filters.lamCn, origins) : null, [q.data, origins, filters.lamCn]);
  const end=filters.month && q.data && filters.month<=q.data.latestPeriod ? filters.month : q.data?.latestPeriod ?? null;
  return {...q, origins, engine, end, filters};
}
export function useSyncTurkeyLaminations() {
  const qc=useQueryClient(), run=useServerFn(syncTurkeyLaminations);
  const [busy,setBusy]=useState(false);
  return {busy, sync: async () => {
    setBusy(true);
    try { const res=await run(); qc.setQueryData(turkeyLaminationsQuery.queryKey,res.dataset); return res; }
    finally {setBusy(false);}
  }};
}
