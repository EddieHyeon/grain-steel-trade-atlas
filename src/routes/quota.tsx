import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ExternalLink, RefreshCw, AlertTriangle } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { pageHead } from '@/lib/goes/meta';
import { loadQuotaData, refreshQuotaData } from '@/lib/quota/quota.functions';
import { benchmark, historyBucket } from '@/lib/quota/metrics';

const options = queryOptions({ queryKey: ['quota-utilization'], queryFn: () => loadQuotaData(), staleTime: 60000 });
export const Route = createFileRoute('/quota')({
  head: () => pageHead('Quota Utilization', 'Official EU TARIC quota utilization for GOES and transformer laminations & cores, with remaining tonnes and normal-pace comparisons.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  component: QuotaPage,
});

const fmt = (value: number | null | undefined, digits = 1) => value == null ? '—' : value.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: digits });
const time = (value: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(new Date(value));
type Product = 'GOES' | 'LAMINATIONS';
type Period = 'daily' | 'weekly' | 'monthly';

function QuotaPage() {
  const { data } = useSuspenseQuery(options);
  const qc = useQueryClient();
  const refresh = useServerFn(refreshQuotaData);
  const [busy, setBusy] = useState(false);
  const [product, setProduct] = useState<Product>('GOES');
  const [period, setPeriod] = useState<Period>('daily');
  const settings = data.settings;
  const rows = data.allocations.filter((a) => a.product_type === product).map((a) => {
    const hist = data.snapshots.filter((s) => s.allocation_id === a.id);
    const current = hist.at(-1) ?? null;
    const prev = hist.at(-2) ?? null;
    const pace = benchmark(Number(a.initial_quota_tonnes), current ? Number(current.utilized_tonnes) : null, settings?.period_start ?? a.quota_start_date, settings?.reference_period_days ?? 155, current?.snapshot_date ?? null);
    return { a, current, pace, change: current && prev ? Number(current.utilized_tonnes) - Number(prev.utilized_tonnes) : null };
  });
  const complete = rows.length > 0 && rows.every((r) => r.current);
  const initial = rows.reduce((s, r) => s + Number(r.a.initial_quota_tonnes), 0);
  const utilized = complete ? rows.reduce((s, r) => s + Number(r.current?.utilized_tonnes ?? 0), 0) : null;
  const remaining = complete ? rows.reduce((s, r) => s + Number(r.current?.remaining_tonnes ?? 0), 0) : null;
  const latest = data.snapshots.reduce<string | null>((s, r) => !s || r.retrieval_timestamp > s ? r.retrieval_timestamp : s, null);
  const dates = new Map<string, Record<string, number | string>>();
  for (const s of data.snapshots) {
    const row = rows.find((r) => r.a.id === s.allocation_id);
    if (!row) continue;
    const date = historyBucket(s.snapshot_date, period);
    const point = dates.get(date) ?? { date };
    point[row.a.origin_country] = Number(s.utilization_percentage);
    dates.set(date, point);
  }
  const chart = [...dates.values()].sort((a, b) => String(a['date']).localeCompare(String(b['date'])));
  async function retrieve() {
    setBusy(true);
    try {
      const result = await refresh();
      if (result.skipped) {
        toast.info(
          result.reason === 'in_progress'
            ? 'An official retrieval is already in progress. Please wait a moment.'
            : 'Official balances were already retrieved within the last 10 minutes. Showing saved figures.',
        );
      }
      else if (result.errors.length) toast.error(`${result.ok} quotas retrieved; ${result.errors.length} failed (${result.errors.map((e) => e.order).join(', ')}).`);
      else toast.success(`All ${result.ok} official quota balances saved.`);
      await qc.invalidateQueries({ queryKey: options.queryKey });
    } catch { toast.error('Could not retrieve official quotas. Saved figures remain available.'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-2xl font-semibold">Quota Utilization</h1>
        <p className="mt-1 text-sm text-muted-foreground">European Commission TARIC · {settings?.period_start} – {settings?.period_end} · Net tonnes</p>
        <p className="mt-1 text-xs text-muted-foreground">{latest ? `Last retrieval ${time(latest)} Berlin time` : 'No official balances retrieved yet'}</p>
      </div>
      <Button variant="outline" size="sm" disabled={busy} onClick={retrieve}><RefreshCw className={`mr-2 size-4 ${busy ? 'animate-spin' : ''}`} />{busy ? 'Retrieving…' : 'Retrieve Official Data'}</Button>
    </div>
    <Tabs value={product} onValueChange={(v) => { if (v === 'GOES' || v === 'LAMINATIONS') setProduct(v); }}>
      <TabsList className="h-auto max-w-full flex-wrap"><TabsTrigger value="GOES">GOES</TabsTrigger><TabsTrigger value="LAMINATIONS">Laminations & Cores</TabsTrigger></TabsList>
    </Tabs>
    {(!latest || (data.lastLog?.failure_count ?? 0) > 0) && <div role="status" className="flex gap-3 border-l-4 border-destructive bg-destructive/5 p-4 text-sm"><AlertTriangle className="size-4 shrink-0 text-destructive" /><span>{!latest ? 'Official balances have not yet been retrieved.' : `${data.lastLog?.failure_count} quotas failed the last retrieval. Previous verified figures are retained.`}</span></div>}
    <section className="grid grid-cols-2 gap-x-6 gap-y-4 border-y py-5 lg:grid-cols-4">
      {[['Initial quota', `${fmt(initial)} t`], ['Utilized', utilized == null ? '—' : `${fmt(utilized)} t`], ['Remaining', remaining == null ? '—' : `${fmt(remaining)} t`], ['Utilization', utilized == null ? '—' : `${fmt(utilized / initial * 100)}%`]].map(([label, value]) => <div key={label}><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold tabular">{value}</p></div>)}
    </section>
    <section className="space-y-4"><div><h2 className="text-lg font-semibold">{product === 'GOES' ? 'GOES quotas' : 'Transformer laminations & cores quotas'}</h2><p className="text-xs text-muted-foreground">{product === 'GOES' ? 'CN 72251100 + 72261100' : 'CN 85049013'}</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{rows.map(({ a, current, pace, change }) => <article key={a.id} className="rounded-md border bg-card p-4">
        <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{a.origin_country}</h3><a className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:text-primary" href={a.source_url} target="_blank" rel="noreferrer">{a.order_number}<ExternalLink className="size-3" /></a></div>
        <p className={`mt-3 text-3xl font-semibold tabular ${current?.critical ? 'text-destructive' : 'text-primary'}`}>{current ? `${fmt(Number(current.utilization_percentage))}%` : '—'}</p>
        <svg viewBox="0 0 100 8" className="mt-3 h-5 w-full" role="img" aria-label={`${a.origin_country} utilization ${current ? fmt(Number(current.utilization_percentage)) : 'not reported'} percent; normal pace ${fmt(pace.percentage)} percent`}>
          <rect width="100" height="3" y="2.5" rx="1" fill="var(--muted)" />
          <rect width={Math.max(0, Math.min(100, Number(current?.utilization_percentage ?? 0)))} height="3" y="2.5" rx="1" fill="var(--volume)" />
          {current && <line x1={pace.percentage} x2={pace.percentage} y1="0" y2="8" stroke="var(--unit-value)" strokeWidth="0.8" />}
        </svg>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground"><span>Actual utilization</span><span className="text-unit-value">Normal pace {current ? `${fmt(pace.percentage)}%` : '—'}</span></div>
        <dl className="mt-4 space-y-2 text-xs tabular">{[
          ['Initial', `${fmt(Number(a.initial_quota_tonnes))} t`],
          ['Utilized', current ? `${fmt(Number(current.utilized_tonnes))} t` : '—'],
          ['Remaining', current ? `${fmt(Number(current.remaining_tonnes))} t` : '—'],
          ['Normal expected', current ? `${fmt(pace.expected)} t` : '—'],
          ['Difference', pace.difference == null ? '—' : `${pace.difference > 0 ? '+' : ''}${fmt(pace.difference)} t`],
          ['Daily change', change == null ? '—' : `${change > 0 ? '+' : ''}${fmt(change)} t`],
          ['Awaiting allocation', current?.awaiting_allocation_tonnes == null ? '—' : `${fmt(Number(current.awaiting_allocation_tonnes))} t`],
          ['Official update', current?.official_update_date ?? '—'],
        ].map(([label, value]) => <div key={label} className="flex justify-between gap-2"><dt className="text-muted-foreground">{label}</dt><dd className="text-right">{value}</dd></div>)}</dl>
        <p className={`mt-4 border-t pt-3 text-xs font-medium ${current?.critical ? 'text-destructive' : 'text-muted-foreground'}`}>{current?.critical ? 'Critical · ' : ''}{pace.status}</p>
      </article>)}</div>
      <div className="overflow-x-auto border-y"><table className="w-full min-w-[640px] text-sm tabular"><thead className="bg-muted text-left text-xs text-muted-foreground"><tr>{['Origin', 'Order no.', 'Initial (t)', 'Utilized (t)', 'Remaining (t)', 'Utilization', 'Daily change (t)'].map((h) => <th key={h} className="px-3 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{rows.map(({ a, current, change }) => <tr key={a.id} className="border-t"><td className="px-3 py-3 font-medium">{a.origin_country}</td><td className="px-3 py-3">{a.order_number}</td><td className="px-3 py-3">{fmt(Number(a.initial_quota_tonnes))}</td><td className="px-3 py-3">{fmt(current?.utilized_tonnes)}</td><td className="px-3 py-3">{fmt(current?.remaining_tonnes)}</td><td className="px-3 py-3">{current ? `${fmt(Number(current.utilization_percentage))}%` : '—'}</td><td className="px-3 py-3">{fmt(change)}</td></tr>)}</tbody></table></div>
    </section>
    <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Utilization history</h2><Tabs value={period} onValueChange={(v) => { if (v === 'daily' || v === 'weekly' || v === 'monthly') setPeriod(v); }}><TabsList><TabsTrigger value="daily">Daily</TabsTrigger><TabsTrigger value="weekly">Weekly</TabsTrigger><TabsTrigger value="monthly">Monthly</TabsTrigger></TabsList></Tabs></div>
      <div className="h-80 w-full">{chart.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={chart} margin={{ left: 5, right: 20, top: 10, bottom: 10 }}><CartesianGrid stroke="var(--border)" strokeDasharray="3 3" /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} /><Tooltip /><Legend />{rows.map(({ a }, i) => <Line key={a.id} dataKey={a.origin_country} stroke={`var(--chart-${i + 1})`} strokeWidth={2} dot connectNulls={false} />)}</LineChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center border-y text-sm text-muted-foreground">No recorded quota snapshots</div>}</div>
    </section>
    <footer className="border-t pt-4 text-xs text-muted-foreground">Official TARIC quota utilization, separate from Eurostat import statistics. Normal pace is a time-based reference, not a forecast. Daily changes require a previous recorded snapshot.</footer>
  </div>;
}