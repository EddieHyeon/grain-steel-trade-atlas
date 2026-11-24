import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export const loadQuotaData = createServerFn({ method: 'GET' }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Quota service is unavailable');
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [allocations, snapshots, logs, settings] = await Promise.all([
    client.from('quota_allocations').select('id,product_type,hs_cn_code,origin_country,order_number,initial_quota_tonnes,source_url,quota_start_date,quota_end_date').order('sort_order'),
    client.from('quota_snapshots').select('allocation_id,snapshot_date,utilized_tonnes,remaining_tonnes,utilization_percentage,official_update_date,retrieval_timestamp,source_status,validation_notes,critical,awaiting_allocation_tonnes').order('snapshot_date').limit(10000),
    client.from('public_quota_retrieval_status').select('started_at,success_count,failure_count').order('started_at', { ascending: false }).limit(1),
    client.from('quota_benchmark_settings').select('period_start,period_end,reference_period_days').single(),
  ]);
  if (allocations.error || snapshots.error || logs.error || settings.error) throw new Error('Could not load quota figures');
  return { allocations: allocations.data ?? [], snapshots: snapshots.data ?? [], lastLog: logs.data?.[0] ?? null, settings: settings.data };
});

// Public, bounded official-data refresh: no caller-supplied URLs, rows, or values.
// All retrieved observations are checked against the configured quota before storage.
export const refreshQuotaData = createServerFn({ method: 'POST' }).handler(async () => {
  const { retrieveQuotas } = await import('./retrieve.server');
  return retrieveQuotas();
});