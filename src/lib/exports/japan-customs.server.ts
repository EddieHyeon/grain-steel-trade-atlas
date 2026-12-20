import { JAPAN_RELEASES,JAPAN_ECB_URL,parseEcbCrossRates,parseJapanCustomsCsv } from './japan-customs';
export async function refreshJapanCustoms(year:number){
 const release=JAPAN_RELEASES[year];if(!release)throw new Error('Unsupported Japan Customs release');
 const url=`https://www.e-stat.go.jp/en/stat-search/file-download?statInfId=${release.id}&fileKind=1`;
 const [customs,ecb]=await Promise.all([fetch(url,{signal:AbortSignal.timeout(45000)}),fetch(JAPAN_ECB_URL,{signal:AbortSignal.timeout(45000)})]);
 if(!customs.ok||!ecb.ok)throw new Error('Official Japan Customs or ECB download is temporarily unavailable');
 if(Number(customs.headers.get('content-length'))>8000000)throw new Error('Official export download exceeds the supported size');
 const text=await customs.text();if(text.length>8000000)throw new Error('Official export download exceeds the supported size');
 const rows=parseJapanCustomsCsv(text,year,parseEcbCrossRates(await ecb.text()));
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 for(let offset=0;offset<rows.length;offset+=250){
  const {error}=await supabaseAdmin.from('export_observations').upsert(rows.slice(offset,offset+250),{onConflict:'exporter_country,family,period,destination_iso,national_code,port_code'});
  if(error)throw new Error('Unable to save official Japan Customs observations; retry this year');
 }
 return {year,rows:rows.length,months:release.months,updated:release.updated,source:url};
}
