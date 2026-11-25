import { describe, expect, it } from 'vitest';
import { benchmark, computeMetrics, parseQuotaDetail, historyBucket } from './metrics';
import {
  getRetrievalSkipReason,
  IN_PROGRESS_COOLDOWN_MS,
  SUCCESS_COOLDOWN_MS,
  withRetry,
} from './retrieve.server';

describe('Official quota figures', () => {
  it('converts kg to tonnes and derives utilization from official balance', () => {
    const parsed = parseQuotaDetail('Order number 090535 Validity period 25-09-2026 - 26-02-2027 Origin China Initial amount 30693680 Kilogram Balance 24493532 Kilogram Last TARIC update: 20-11-2026 Total awaiting allocation ( indicative ) 224438');
    expect(parsed.balanceKg).toBe(24493532);
    expect(parsed.officialUpdate).toBe('2026-11-20');
    const metrics = computeMetrics(30693.68, 24493.532);
    expect(metrics.utilized).toBeCloseTo(6200.148, 3);
    expect(metrics.utilizationPct).toBeCloseTo(20.20008, 4);
  });
  it('leaves missing official balances null', () => {
    expect(parseQuotaDetail('Order number 090535').balanceKg).toBeNull();
  });
  it('matches the reference project 155-day inclusive normal pace', () => {
    const pace = benchmark(30693.68, 6200.148, '2026-09-25', 155, '2026-11-22');
    expect(pace.elapsed).toBe(59);
    expect(pace.expected).toBeCloseTo(11683.400774, 5);
    expect(pace.status).toBe('Below normal pace');
  });
  it('does not present missing utilization as zero', () => {
    expect(benchmark(1000, null, '2026-09-25', 155, null).difference).toBeNull();
  });
  it('groups weekly history by Monday and monthly history by calendar month', () => {
    expect(historyBucket('2026-11-22', 'weekly')).toBe('2026-11-16');
    expect(historyBucket('2026-11-22', 'monthly')).toBe('2026-11');
  });
});

describe('Quota retrieval resilience', () => {
  it('bypasses the 10-minute cooldown when the previous run had failures', () => {
    const now = Date.parse('2026-11-25T07:20:00Z');
    expect(
      getRetrievalSkipReason(
        { started_at: '2026-11-25T07:19:50Z', success_count: 6, failure_count: 2 },
        now,
      ),
    ).toBeNull();
  });

  it('enforces the 10-minute cooldown after a full successful retrieval', () => {
    const start = Date.parse('2026-11-25T07:15:00Z');
    const last = { started_at: new Date(start).toISOString(), success_count: 8, failure_count: 0 };
    expect(getRetrievalSkipReason(last, start + SUCCESS_COOLDOWN_MS - 1000)).toBe('cooldown');
    expect(getRetrievalSkipReason(last, start + SUCCESS_COOLDOWN_MS + 1000)).toBeNull();
  });

  it('guards against overlapping in-progress runs for 60 seconds only', () => {
    const start = Date.parse('2026-11-25T07:15:00Z');
    const last = { started_at: new Date(start).toISOString(), success_count: 0, failure_count: 0 };
    expect(getRetrievalSkipReason(last, start + IN_PROGRESS_COOLDOWN_MS - 1000)).toBe('in_progress');
    expect(getRetrievalSkipReason(last, start + IN_PROGRESS_COOLDOWN_MS + 1000)).toBeNull();
  });

  it('retries failed attempts with backoff before succeeding', async () => {
    let attempts = 0;
    const delays: number[] = [];
    const result = await withRetry(
      async () => {
        attempts += 1;
        if (attempts < 3) throw new Error('temporary hiccup');
        return 'ok';
      },
      [500, 1500],
      async (ms) => {
        delays.push(ms);
      },
    );
    expect(result).toBe('ok');
    expect(attempts).toBe(3);
    expect(delays).toEqual([500, 1500]);
  });
});