import { useState } from 'react';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { refreshJapanCustomsYear } from '@/lib/exports/exports.functions';
import { JAPAN_RELEASES } from '@/lib/exports/japan-customs';
import { Button } from '@/components/ui/button';
import { Select,SelectContent,SelectItem,SelectTrigger,SelectValue } from '@/components/ui/select';
export function JapanCustomsRefresh(){
 const [year,setYear]=useState('2026');const client=useQueryClient();const fn=useServerFn(refreshJapanCustomsYear);
 const mutation=useMutation({mutationFn:fn,onSuccess:()=>client.invalidateQueries({queryKey:['export-intelligence']})});
 return <div className="mb-4 rounded-md border bg-card p-3">
  <div className="flex flex-wrap items-center gap-3"><span className="text-sm font-medium">Official Japan Customs release</span>
  <Select value={year} onValueChange={setYear}><SelectTrigger aria-label="Customs release year" className="w-28"><SelectValue/></SelectTrigger><SelectContent>{Object.keys(JAPAN_RELEASES).reverse().map(y=><SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent></Select>
  <Button variant="outline" disabled={mutation.isPending} onClick={()=>mutation.mutate({data:{year:Number(year)}})}>{mutation.isPending?'Loading official figures…':'Load Japan Customs year'}</Button></div>
  <p className="mt-2 text-xs text-muted-foreground">Verified official national exports: January 2020–October 2026. Kilograms ÷ 1,000 = tonnes; values reported in 1,000 JPY are converted to USD using monthly ECB JPY/EUR and USD/EUR rates. Current verified 2026 release: 27 November 2026. Port-specific data is not included. Loading uses stored, reconciled official extracts, avoiding external download timeouts. New releases require a new verified extract.</p>
  {mutation.isError&&<p role="alert" className="mt-2 text-sm text-destructive">{mutation.error.message}</p>}
  {mutation.isSuccess&&<p role="status" className="mt-2 text-sm">Loaded {mutation.data.year}: {mutation.data.rows} observations, {mutation.data.months} months.</p>}
 </div>;
}
