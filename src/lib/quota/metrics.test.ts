import { describe, expect, it } from 'vitest';
import { benchmark, computeMetrics, parseQuotaDetail, historyBucket } from './metrics';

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