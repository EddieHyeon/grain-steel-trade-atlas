import {describe,it,expect} from 'vitest';
import {parseEcbCrossRates,parseJapanCustomsCsv} from '@/lib/exports/japan-customs';
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fixture=(kg=1000,value=200)=>{
 const h=['Exp or Imp','Year','HS','Country','Unit2','Quantity2-Year','Value-Year',...months.flatMap(m=>[`Quantity2-${m}`,`Value-${m}`])];
 return h.join(',')+'\n'+['1','2026',"'722511000'",'123','KG',kg,value,...months.flatMap((_,i)=>i===0?[kg,value]:[0,0])].join(',');
};
describe('Official Japan Customs exports',()=>{
 it('converts kilograms to tonnes and thousand JPY to USD using matched monthly cross rates',()=>{
 const rates=parseEcbCrossRates('CURRENCY,TIME_PERIOD,OBS_VALUE\nJPY,2026-01,160\nUSD,2026-01,1.25');
 expect(rates.get('2026-01')).toBe(128);
 expect(parseJapanCustomsCsv(fixture(),2026,rates)[0]).toMatchObject({destination_iso:'IN',quantity_tonnes:1,export_value_local:200000,export_value_usd:1562.5,port_code:'all',is_public:true});
 });
 it('rejects missing exchange rates instead of inventing a rate',()=>expect(()=>parseJapanCustomsCsv(fixture(),2026,new Map())).toThrow('No official exchange rate'));
 it('withholds zero quantity while retaining reported value',()=>expect(parseJapanCustomsCsv(fixture(0),2026,new Map([['2026-01',100]]))[0]?.quantity_tonnes).toBeNull());
});
