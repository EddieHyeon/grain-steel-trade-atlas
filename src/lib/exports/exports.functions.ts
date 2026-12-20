import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { AggRow } from './filters';

export type ExportMeta = {latest:Record<string,string>;countries:Array<{iso2:string;country_name:string}>;jpPorts:Array<{code:string;name:string}>;lamPorts:Array<{name:string}>;lamLatest:string|null};
function publicClient() {
  const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
  if(!url || !key) throw new Error('Export figures are unavailable');
  return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{
    const headers=new Headers(init?.headers);
    if(key.startsWith('sb_') && headers.get('Authorization')===`Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey',key); return fetch(input,{...init,headers});
  }}});
}
export const getExportMeta=createServerFn({method:'GET'}).handler(async ():Promise<ExportMeta>=>{
  const {data,error}=await publicClient().rpc('export_intelligence_meta');
  if(error) throw new Error('Unable to load export metadata');
  return data as unknown as ExportMeta;
});
const inputSchema=z.object({family:z.enum(['goes','laminations']),exp:z.enum(['JP','CN']),from:z.string(),to:z.string(),dest:z.string().max(20),hs:z.string().max(20),port:z.string().max(200),group:z.enum(['month','year','destination','hs','total'])});
export const getExportAgg=createServerFn({method:'GET'}).inputValidator((d)=>inputSchema.parse(d)).handler(async ({data}):Promise<AggRow[]>=>{
  const date=(s:string,end:boolean)=> /^\d{4}-(0[1-9]|1[0-2])$/.test(s)?`${s}-01`:end?'2100-12-01':'2020-01-01';
  const {data:rows,error}=await publicClient().rpc('export_intelligence_agg_v2',{p_family:data.family,p_exporter:data.exp,p_from:date(data.from,false),p_to:date(data.to,true),p_dest:data.dest,p_hs:data.hs,p_port:data.port,p_group:data.group});
  if(error) throw new Error('Unable to load export statistics');
  const number=(v:unknown)=>v==null?null:Number(v);
  return (rows??[]).map(r=>({grp:r.grp,exporter:r.exporter,tonnes:number(r.tonnes),value_usd:number(r.value_usd),value_local:number(r.value_local),currency:r.currency,uv_usd:number(r.uv_usd),uv_local:number(r.uv_local),n:Number(r.n),matched_usd:number(r.matched_usd),matched_tonnes:number(r.matched_tonnes),data_source:r.data_source}));
});

// Bounded official refresh: the caller selects only a verified release year, never URLs, rows or values.
export const refreshJapanCustomsYear=createServerFn({method:'POST'})
 .inputValidator((d)=>z.object({year:z.number().int().min(2020).max(2026)}).parse(d))
 .handler(async ({data})=>{const {refreshJapanCustoms}=await import('./japan-customs.server');return refreshJapanCustoms(data.year);});
