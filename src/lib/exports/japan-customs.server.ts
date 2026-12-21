import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { JAPAN_RELEASES,JAPAN_CUSTOMS_SOURCE } from './japan-customs';
export async function refreshJapanCustoms(year:number){
 const release=JAPAN_RELEASES[year];if(!release)throw new Error('Unsupported Japan Customs release');
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 if(!url||!key)throw new Error('Official Japan figures are unavailable');
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{
  const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});
 }}});
 const {data,error:readError}=await client.from('japan_customs_releases').select('observations,source_url,source_updated,months').eq('year',year).single();
 if(readError||!data||!Array.isArray(data.observations))throw new Error('Verified official release is unavailable');
 const rows=data.observations.map(item=>{
  if(!Array.isArray(item))throw new Error('Invalid verified release');
  const [period,iso,name,eu,code,tonnes,usd,jpy]=item;
  if(typeof period!=='string'||!period.startsWith(`${year}-`)||typeof iso!=='string'||typeof name!=='string'||typeof eu!=='boolean'||(code!=='722511000'&&code!=='722611000')||(tonnes!==null&&(typeof tonnes!=='number'||tonnes<0))||typeof usd!=='number'||usd<0||typeof jpy!=='number'||jpy<0)throw new Error('Invalid verified official observation');
  return {exporter_country:'JP',family:'goes',period,destination_iso:iso,destination_name:name,eu_member:eu,national_code:code,port_code:'all',port_name:'All ports',quantity_tonnes:tonnes,export_value_usd:usd,export_value_local:jpy,currency:'JPY',data_source:`${JAPAN_CUSTOMS_SOURCE} · release ${data.source_updated}`,is_public:true};
 });
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 for(let offset=0;offset<rows.length;offset+=250){
  const {error}=await supabaseAdmin.from('export_observations').upsert(rows.slice(offset,offset+250),{onConflict:'exporter_country,family,period,destination_iso,national_code,port_code'});
  if(error)throw new Error('Unable to save official Japan Customs observations; retry this year');
 }
 return {year,rows:rows.length,months:data.months,updated:data.source_updated,source:data.source_url};
}
