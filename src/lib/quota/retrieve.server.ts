import { computeMetrics, parseQuotaDetail } from './metrics';

export async function retrieveQuotas() {
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const { data: last, error: lastError } = await db.from('quota_retrieval_logs').select('started_at').order('started_at', { ascending: false }).limit(1).maybeSingle();
  if (lastError) throw new Error('Could not check retrieval history');
  if (last && Date.now() - Date.parse(last.started_at) < 600000) return { skipped: true, ok: 0, errors: [] as { order: string; message: string }[] };
  const { data: allocations, error } = await db.from('quota_allocations').select('*').order('sort_order');
  if (error) throw new Error('Could not load quota references');
  const { data: log, error: logError } = await db.from('quota_retrieval_logs').insert({ trigger: 'manual' }).select('id').single();
  if (logError || !log) throw new Error('Could not start quota retrieval');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
  const results = await Promise.all((allocations ?? []).map(async (a) => {
    try {
      const url = new URL(a.source_url);
      if (url.origin !== 'https://ec.europa.eu' || url.pathname !== '/taxation_customs/dds2/taric/quota_tariff_details.jsp') throw new Error('Invalid official source');
      const response = await fetch(url, { signal: AbortSignal.timeout(25000), redirect: 'manual' });
      if (!response.ok) throw new Error('Official source unavailable');
      const p = parseQuotaDetail(await response.text());
      const initial = Number(a.initial_quota_tonnes);
      const keyword = a.origin_country === 'South Korea' ? 'Korea' : a.origin_country === 'UAE' ? 'United Arab Emirates' : a.origin_country === 'Other countries' ? 'Countries subject to safeguard' : a.origin_country;
      if (p.orderNumber !== a.order_number.replace('.', '') || !p.origin?.includes(keyword) || p.start !== a.quota_start_date || p.end !== a.quota_end_date || p.unit !== 'Kilogram' || p.balanceKg === null || p.initialKg === null || Math.abs(p.initialKg / 1000 - initial) > 0.01 || p.balanceKg < 0 || p.balanceKg > p.initialKg) throw new Error('Official figures failed quota validation');
      const metrics = computeMetrics(p.initialKg / 1000, p.balanceKg / 1000);
      const { data: prev } = await db.from('quota_snapshots').select('remaining_tonnes').eq('allocation_id', a.id).lt('snapshot_date', today).order('snapshot_date', { ascending: false }).limit(1).maybeSingle();
      const { error: saveError } = await db.from('quota_snapshots').upsert({
        allocation_id: a.id, snapshot_date: today, initial_official_tonnes: p.initialKg / 1000,
        utilized_tonnes: metrics.utilized, remaining_tonnes: metrics.remaining,
        utilization_percentage: metrics.utilizationPct ?? 0,
        awaiting_allocation_tonnes: p.awaitingKg === null ? null : p.awaitingKg / 1000,
        official_update_date: p.officialUpdate, last_allocation_date: p.lastAllocation,
        exhaustion_date: p.exhaustion, critical: p.critical, retrieval_timestamp: new Date().toISOString(),
        source_status: prev && Number(prev.remaining_tonnes) === metrics.remaining ? 'official_unchanged' : 'official',
        validation_notes: [], raw_source_data: p,
      }, { onConflict: 'allocation_id,snapshot_date' });
      if (saveError) throw new Error('Could not store official figures');
      return null;
    } catch (e) {
      console.error(`Quota retrieval failed for ${a.order_number}`, e);
      return { order: a.order_number, message: 'Official retrieval or validation failed; previous verified figures retained.' };
    }
  }));
  const errors = results.filter((r): r is { order: string; message: string } => r !== null);
  const ok = results.length - errors.length;
  const { error: finishError } = await db.from('quota_retrieval_logs').update({ success_count: ok, failure_count: errors.length, errors }).eq('id', log.id);
  if (finishError) throw new Error('Could not complete retrieval log');
  return { skipped: false, ok, errors };
}