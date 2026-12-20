import { JP_CUSTOMS_AREA } from './jp-customs-areas';
export const JAPAN_RELEASES:Record<number,{id:string;months:number;updated:string}>={
 2020:{id:'000032046050',months:12,updated:'2021-11-12'},2021:{id:'000032254728',months:12,updated:'2022-11-11'},
 2022:{id:'000040117435',months:12,updated:'2023-11-14'},2023:{id:'000040223223',months:12,updated:'2024-11-13'},
 2024:{id:'000040368847',months:12,updated:'2025-11-13'},2025:{id:'000040524632',months:12,updated:'2026-11-12'},
 2026:{id:'000040532704',months:10,updated:'2026-11-27'},
};
export const JAPAN_CUSTOMS_SOURCE='Japan Customs · e-Stat Commodity by Country exports · JPY to USD using monthly ECB cross rates';
export const JAPAN_ECB_URL='https://data-api.ecb.europa.eu/service/data/EXR/M.USD+JPY.EUR.SP00.A?startPeriod=2020-01&format=csvdata';
const EU=new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '));
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Both official files have simple unquoted identifier/numeric leading columns. Quoted descriptive columns occur only after those used here.
export function parseEcbCrossRates(csv:string){
 const lines=csv.trim().split(/\r?\n/); const h=lines[0]?.split(',')??[];
 const period=h.indexOf('TIME_PERIOD'),value=h.indexOf('OBS_VALUE'),currency=h.indexOf('CURRENCY');
 if(period<0||value<0||currency<0) throw new Error('Unexpected ECB columns');
 const pairs=new Map<string,{USD?:number;JPY?:number}>();
 for(const line of lines.slice(1)){const c=line.split(',');const p=c[period];const v=Number(c[value]);const cur=c[currency];if(!p||!Number.isFinite(v)||v<=0||(cur!=='USD'&&cur!=='JPY'))continue;const pair=pairs.get(p)??{};pair[cur]=v;pairs.set(p,pair);}
 const rates=new Map<string,number>(); for(const [period,pair] of pairs) if(pair.JPY&&pair.USD) rates.set(period,pair.JPY/pair.USD);
 return rates;
}
export function parseJapanCustomsCsv(csv:string,year:number,rates:Map<string,number>){
 const release=JAPAN_RELEASES[year];if(!release)throw new Error('Unsupported Japan Customs release');
 const lines=csv.trim().split(/\r?\n/);const header=lines[0]?.replace(/^\uFEFF/,'').split(',')??[];
 const idx=(name:string)=>{const i=header.indexOf(name);if(i<0)throw new Error('Unexpected Japan Customs columns');return i;};
 const expIdx=idx('Exp or Imp'),yearIdx=idx('Year'),hsIdx=idx('HS'),countryIdx=idx('Country'),unitIdx=idx('Unit2');
 const monthIdx=MONTHS.map(m=>({kg:idx(`Quantity2-${m}`),value:idx(`Value-${m}`)}));
 const names=new Intl.DisplayNames(['en'],{type:'region'});
 const rows:Array<{exporter_country:string;family:string;period:string;destination_iso:string;destination_name:string;eu_member:boolean;national_code:string;port_code:string;port_name:string;quantity_tonnes:number|null;export_value_usd:number;export_value_local:number;currency:string;data_source:string;is_public:boolean}>=[];
 const keys=new Set<string>();
 for(const line of lines.slice(1)){
  const c=line.split(',');const hs=c[hsIdx]?.replace(/["']/g,'');
  if(c[expIdx]!=='1'||Number(c[yearIdx])!==year||(hs!=='722511000'&&hs!=='722611000'))continue;
  if(c[unitIdx]?.trim()!=='KG')throw new Error('Japan Customs mass unit is not kilograms');
  const area=c[countryIdx];if(!area||!/^[0-9]{3}$/.test(area))throw new Error('Unexpected customs country');
  const iso=JP_CUSTOMS_AREA[area]??`JC:${area}`;const label=iso.startsWith('JC:')?`Japan Customs area ${area}`:names.of(iso)??iso;
  let massSum=0,valueSum=0;
  for(let i=0;i<release.months;i++){
   const indexes=monthIdx[i];if(!indexes)throw new Error('Missing month columns');
   const kg=Number(c[indexes.kg]),value=Number(c[indexes.value]);
   if(!Number.isFinite(kg)||!Number.isFinite(value)||kg<0||value<0)throw new Error('Invalid official export observation');
   massSum+=kg;valueSum+=value;if(kg===0&&value===0)continue;
   const period=`${year}-${String(i+1).padStart(2,'0')}`;const fx=rates.get(period);if(!fx)throw new Error(`No official exchange rate for ${period}`);
   const key=`${period}|${iso}|${hs}`;if(keys.has(key))throw new Error('Duplicate official export observation');keys.add(key);
   rows.push({exporter_country:'JP',family:'goes',period:`${period}-01`,destination_iso:iso,destination_name:label,eu_member:EU.has(iso),national_code:hs,port_code:'all',port_name:'All ports',quantity_tonnes:kg>0?kg/1000:null,export_value_usd:value*1000/fx,export_value_local:value*1000,currency:'JPY',data_source:`${JAPAN_CUSTOMS_SOURCE} · release ${release.updated}`,is_public:true});
  }
  if(massSum!==Number(c[idx('Quantity2-Year')])||valueSum!==Number(c[idx('Value-Year')]))throw new Error('Monthly exports do not reconcile with the official year total');
 }
 if(rows.length===0)throw new Error('No GOES export observations in official release');
 return rows;
}
