import { queryOptions, useQuery, useSuspenseQuery, type QueryClient } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { getExportAgg, getExportMeta } from '@/lib/exports/exports.functions';
import type { AggGroup, Filters } from '@/lib/exports/filters';
import { shiftMonth } from './japan-overview';
export const exportMetaQuery=queryOptions({queryKey:['export-intelligence','meta'],queryFn:()=>getExportMeta(),staleTime:60000});
export function useMeta(){return useSuspenseQuery(exportMetaQuery);}
export function useFilters():Filters {
 const s=useSearch({strict:false}) as Record<string,string|undefined>;
 return {from:s['from']??'2020-01',to:s['to']??'',exp:s['exp']??'all',dest:s['dest']??'all',hs:s['hs']??'all',port:s['port']??'all'};
}
function aggQuery(f:Filters,group:AggGroup,family:'goes'|'laminations') {
 const data={...f,exp:f.exp==='JP'?'JP' as const:'CN' as const,port:f.port??'all',group,family};
 return queryOptions({queryKey:['export-intelligence','agg',data],queryFn:()=>getExportAgg({data}),staleTime:60000});
}
export function useAgg(group:AggGroup,overrides:Partial<Filters>&{forceExp?:string}={}) {
 const f=useFilters(); const {forceExp,...patch}=overrides;
 return useQuery(aggQuery({...f,port:patch.port??'all',...patch,exp:forceExp??patch.exp??f.exp},group,'goes'));
}
export function useLamAgg(group:AggGroup,overrides:Partial<Filters>&{forceExp?:string}={}) {
 const f=useFilters(); const {forceExp,...patch}=overrides;
 return useQuery(aggQuery({...f,...patch,exp:forceExp??patch.exp??'CN'},group,'laminations'));
}
export function useJpPorts(){const meta=useMeta();return {...meta,data:meta.data.jpPorts};}
export function useLamPorts(){const meta=useMeta();return {...meta,data:{ports:meta.data.lamPorts,latest:meta.data.lamLatest??''}};}
export async function preloadExportPage(client:QueryClient,f:Filters,exp:'JP'|'CN',family:'goes'|'laminations') {
 const meta=await client.ensureQueryData(exportMetaQuery);
 const end=f.to || (family==='laminations'?meta.lamLatest:meta.latest[exp]) || '';
 const scope={...f,exp,port:family==='laminations'||exp==='JP'?f.port??'all':'all'};
 const start=end?`${shiftMonth(end,-12).slice(0,4)}-01`:'2020-01';
 await Promise.all([
 client.ensureQueryData(aggQuery({...scope,from:f.from<start?f.from:start,to:end},'month',family)),
 ...[[end,end],[end?shiftMonth(end,-1):'',end?shiftMonth(end,-1):''],[end?shiftMonth(end,-12):'',end?shiftMonth(end,-12):''],[`${end.slice(0,4)}-01`,end]].map(([from,to])=>client.ensureQueryData(aggQuery({...scope,from:from??'',to:to??''},'destination',family)))
 ]);
}
