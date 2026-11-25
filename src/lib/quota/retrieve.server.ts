import { computeMetrics, parseQuotaDetail } from './metrics';

export const SUCCESS_COOLDOWN_MS = 600_000;
export const IN_PROGRESS_COOLDOWN_MS = 60_000;
const REQUEST_PACING_MS = 150;
const RETRY_DELAYS_MS = [500, 1500] as const;
const FETCH_TIMEOUT_MS = 12_000;

export interface LastRetrievalSummary {
  started_at: string;
  success_count: number;
  failure_count: number;
}

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export function getRetrievalSkipReason(
  last: LastRetrievalSummary | null,
  nowMs = Date.now(),
): 'cooldown' | 'in_progress' | null {
  if (!last || last.failure_count > 0) return null;
  const elapsed = nowMs - Date.parse(last.started_at);
  if (last.success_count === 0) return elapsed < IN_PROGRESS_COOLDOWN_MS ? 'in_progress' : null;
  return elapsed < SUCCESS_COOLDOWN_MS ? 'cooldown' : null;
}

export async function withRetry<T>(
  task: () => Promise<T>,
  delaysMs: readonly number[] = RETRY_DELAYS_MS,
  sleep: (ms: number) => Promise<void> = delay,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      if (attempt < delaysMs.length) await sleep(delaysMs[attempt] ?? 1500);
    }
  }
  throw lastError;
}

export async function retrieveQuotas() {
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const { data: last, error: lastError } = await db
    .from('quota_retrieval_logs')
    .select('started_at,success_count,failure_count')
    .order('started_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastError) throw new Error('Could not check retrieval history');
  const skipReason = getRetrievalSkipReason(last);
  if (skipReason) return { skipped: true, reason: skipReason, ok: 0, errors: [] as { order: string; message: string }[] };
  const { data: allocations, error } = await db.from('quota_allocations').select('*').order('sort_order');
  if (error) throw new Error('Could not load quota references');
  const { data: log, error: logError } = await db.from('quota_retrieval_logs').insert({ trigger: 'manual' }).select('id').single();
  if (logError || !log) throw new Error('Could not start quota retrieval');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
  const list = allocations ?? [];
  const errors: { order: string; message: string }[] = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a) continue;
    if (i > 0) await delay(REQUEST_PACING_MS);
    try {
      const url = new URL(a.source_url);
      if (url.origin !== 'https://ec.europa.eu' || url.pathname !== '/taxation_customs/dds2/taric/quota_tariff_details.jsp') throw new Error('Invalid official source');
      const initial = Number(a.initial_quota_tonnes);
      const keyword = a.origin_country === 'South Korea' ? 'Korea' : a.origin_country === 'UAE' ? 'United Arab Emirates' : a.origin_country === 'Other countries' ? 'Countries subject to safeguard' : a.origin_country;
      const p = await withRetry(async () => {
        const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), redirect: 'manual' });
        if (!response.ok) throw new Error(`Official source unavailable (${response.status})`);
        const parsed = parseQuotaDetail(await response.text());
        if (
          parsed.orderNumber !== a.order_number.replace('.', '') ||
          !parsed.origin?.includes(keyword) ||
          parsed.start !== a.quota_start_date ||
          parsed.end !== a.quota_end_date ||
          parsed.unit !== 'Kilogram' ||
          parsed.balanceKg === null ||
          parsed.initialKg === null ||
          Math.abs(parsed.initialKg / 1000 - initial) > 0.01 ||
          parsed.balanceKg < 0 ||
          parsed.balanceKg > parsed.initialKg
        ) {
          throw new Error('Official figures failed quota validation');
        }
        return { ...parsed, initialKg: parsed.initialKg, balanceKg: parsed.balanceKg };
      });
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
    } catch (e) {
      console.error(`Quota retrieval failed for ${a.order_number}`, e);
      errors.push({ order: a.order_number, message: 'Official retrieval or validation failed; previous verified figures retained.' });
    }
  }
  const ok = list.length - errors.length;
  const { error: finishError } = await db.from('quota_retrieval_logs').update({ success_count: ok, failure_count: errors.length, errors }).eq('id', log.id);
  if (finishError) throw new Error('Could not complete retrieval log');
  return { skipped: false, ok, errors };
}