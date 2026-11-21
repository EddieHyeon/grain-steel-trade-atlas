import { DATASET } from "./constants";
import { shiftMonth, toTonnes, unitValue } from "./engine";
import type { Obs } from "./types";

export type DataStatus = "reported" | "missing_mass" | "zero_mass_with_value" | "missing_value" | "zero";

export function classifyDataStatus(kg: number | null, eur: number | null): DataStatus {
  if (kg == null && eur != null) return "missing_mass";
  if (kg === 0 && (eur ?? 0) > 0) return "zero_mass_with_value";
  if (eur == null && kg != null) return "missing_value";
  if (kg === 0 && (eur == null || eur === 0)) return "zero";
  return "reported";
}

export function toRawRow(obs: Obs, meta: { eurostatUpdated: string | null; extractedAt: string; refreshId: string }) {
  return {
    reporter_code: obs.reporter,
    partner_code: obs.partner,
    product_code: obs.product,
    period: obs.period,
    dataset: DATASET,
    freq: "M",
    flow: "1",
    quantity_in_100kg: obs.kg == null ? null : obs.kg / 100,
    value_in_euros: obs.eur,
    eurostat_updated: meta.eurostatUpdated,
    extracted_at: meta.extractedAt,
    refresh_id: meta.refreshId,
  };
}

export function toCleanedRow(obs: Obs, meta: { extractedAt: string; refreshId: string }) {
  return {
    reporter_code: obs.reporter,
    partner_code: obs.partner,
    product_code: obs.product,
    period: obs.period,
    net_mass_kg: obs.kg,
    tonnes: toTonnes(obs.kg),
    statistical_value_eur: obs.eur,
    unit_value_eur_per_t: unitValue(obs.eur, obs.kg),
    data_status: classifyDataStatus(obs.kg, obs.eur),
    extracted_at: meta.extractedAt,
    refresh_id: meta.refreshId,
  };
}

export function buildMonthlySummaryRows(obs: Obs[], updatedAt: string) {
  const acc = new Map<string, { reporter: string; partner: string; period: string; kg: number | null; eur: number | null; cn: number }>();
  for (const o of obs) {
    const k = `${o.reporter}|${o.partner}|${o.period}`;
    let cur = acc.get(k);
    if (!cur) {
      cur = { reporter: o.reporter, partner: o.partner, period: o.period, kg: null, eur: null, cn: 0 };
      acc.set(k, cur);
    }
    if (o.kg != null) cur.kg = (cur.kg ?? 0) + o.kg;
    if (o.eur != null) cur.eur = (cur.eur ?? 0) + o.eur;
    cur.cn += 1;
  }
  return [...acc.values()].map((r) => ({
    reporter_code: r.reporter,
    partner_code: r.partner,
    period: r.period,
    total_net_mass_kg: r.kg,
    total_tonnes: toTonnes(r.kg),
    total_value_eur: r.eur,
    weighted_unit_value_eur_per_t: unitValue(r.eur, r.kg),
    cn_codes_reported: r.cn,
    updated_at: updatedAt,
  }));
}

function valueChanged(a: number | null, b: number | null): boolean {
  if (a == null && b == null) return false;
  if (a == null || b == null) return true;
  return Math.abs(a - b) > 1e-6;
}

export function detectRevisions(prevObs: Obs[], nextObs: Obs[], refreshId: string, detectedAt: string) {
  const prevMap = new Map(prevObs.map((o) => [`${o.reporter}|${o.partner}|${o.product}|${o.period}`, o]));
  const out: Array<{
    refresh_id: string;
    detected_at: string;
    reporter_code: string;
    partner_code: string;
    product_code: string;
    period: string;
    field: "kg" | "eur";
    before_value: number | null;
    after_value: number | null;
  }> = [];
  for (const next of nextObs) {
    const prev = prevMap.get(`${next.reporter}|${next.partner}|${next.product}|${next.period}`);
    if (!prev) continue;
    if (valueChanged(prev.kg, next.kg)) {
      out.push({
        refresh_id: refreshId,
        detected_at: detectedAt,
        reporter_code: next.reporter,
        partner_code: next.partner,
        product_code: next.product,
        period: next.period,
        field: "kg",
        before_value: prev.kg,
        after_value: next.kg,
      });
    }
    if (valueChanged(prev.eur, next.eur)) {
      out.push({
        refresh_id: refreshId,
        detected_at: detectedAt,
        reporter_code: next.reporter,
        partner_code: next.partner,
        product_code: next.product,
        period: next.period,
        field: "eur",
        before_value: prev.eur,
        after_value: next.eur,
      });
    }
  }
  return out;
}

export function buildPeriodRange(start: string, end: string): string[] {
  const periods: string[] = [];
  let cur = start;
  while (cur <= end && periods.length < 600) {
    periods.push(cur);
    cur = shiftMonth(cur, 1);
  }
  return periods;
}