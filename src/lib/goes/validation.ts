import { EU_MEMBERS, EXTRA_EU, ORIGINS, OTHER } from "./constants";
import { type Engine, shiftMonth } from "./engine";
import type { RevisionRecord } from "./types";

export interface Check { name: string; status: "ok" | "warn" | "info"; detail: string; columns: string[]; rows: string[][] }

export function runValidation(e: Engine, end: string, revisions: RevisionRecord[] = []): Check[] {
  const ds = e.ds;
  const periods = ds.periods.filter((p) => p <= end);
  const checks: Check[] = [];

  // Duplicates
  const seen = new Map<string, number>();
  for (const o of ds.obs) { const k = `${o.reporter}|${o.partner}|${o.product}|${o.period}`; seen.set(k, (seen.get(k) ?? 0) + 1); }
  const dups = [...seen].filter(([, n]) => n > 1);
  checks.push({ name: "Duplicate observations", columns: ["Key (reporter|partner|CN|month)","Count"], status: dups.length ? "warn" : "ok", detail: dups.length ? `${dups.length} duplicate keys` : "No duplicate reporter/partner/product/month keys.", rows: dups.map(([k, n]) => [k, String(n)]) });

  // Missing net mass / value
  const noKg = ds.obs.filter((o) => o.kg == null && o.eur != null);
  const noEur = ds.obs.filter((o) => o.eur == null && o.kg != null);
  const zeroKg = ds.obs.filter((o) => o.kg === 0 && (o.eur ?? 0) > 0);
  checks.push({ name: "Missing net mass", columns: ["Reporter","Partner","CN code","Month","Net mass (kg)","Value (EUR)"], status: noKg.length + zeroKg.length ? "warn" : "ok", detail: `${noKg.length} observations with value but no net mass; ${zeroKg.length} with value and zero net mass. Unit value is not calculated for these.`, rows: [...noKg, ...zeroKg].map((o) => [o.reporter, o.partner, o.product, o.period, String(o.kg), String(o.eur)]) });
  checks.push({ name: "Missing statistical value", columns: ["Reporter","Partner","CN code","Month","Net mass (kg)","Value (EUR)"], status: noEur.length ? "warn" : "ok", detail: `${noEur.length} observations with net mass but no statistical value.`, rows: noEur.map((o) => [o.reporter, o.partner, o.product, o.period, String(o.kg), String(o.eur)]) });

  // Missing observations (EU-27 per origin & month)
  const missing: string[][] = [];
  for (const p of [...ORIGINS, EXTRA_EU]) for (const per of periods) if (!e.cell("EU", p, per)) missing.push(["EU", p, per]);
  checks.push({ name: "Missing observations (EU-27 by origin)", columns: ["Reporter","Origin","Month"], status: "info", detail: `${missing.length} origin-months with no reported observation. Eurostat does not publish zero trade; these are shown as "n.r." and never plotted as zero.`, rows: missing });

  // Confidential
  const otherNeg: string[][] = [];
  for (const per of periods) {
    const tot = e.cell("EU", EXTRA_EU, per)?.kg; if (tot == null) continue;
    let s = 0; for (const o of ORIGINS) s += e.cell("EU", o, per)?.kg ?? 0;
    if (s > tot * 1.0001) otherNeg.push([per, (tot / 1000).toFixed(1), (s / 1000).toFixed(1)]);
  }
  checks.push({ name: "Confidential data", columns: ["Month","Extra-EU total (t)","Listed origins sum (t)"], status: otherNeg.length ? "warn" : "info", detail: `Confidential trade is published by Eurostat under aggregate/secret codes and is not allocated to any origin. It remains inside "${OTHER === "OTHER" ? "Other origins" : ""}" via the extra-EU total. ${otherNeg.length} months where listed origins exceed the extra-EU total.`, rows: otherNeg });

  // Aggregate vs member states
  const diffs: string[][] = [];
  for (const p of [...ORIGINS, EXTRA_EU]) for (const per of periods) {
    const a = e.cell("EU", p, per)?.kg ?? null; const b = e.cell("MEMBERS_SUM", p, per)?.kg ?? null;
    if (a == null && b == null) continue;
    const d = (b ?? 0) - (a ?? 0);
    if (Math.abs(d) > Math.max(1000, 0.005 * (a ?? 0))) diffs.push([p, per, ((a ?? 0) / 1000).toFixed(1), ((b ?? 0) / 1000).toFixed(1), (d / 1000).toFixed(1)]);
  }
  checks.push({ name: "EU-27 aggregate vs sum of member states", columns: ["Origin","Month","EU-27 aggregate (t)","Member-state sum (t)","Difference (t)"], status: diffs.length ? "warn" : "ok", detail: `${diffs.length} origin-months differ by more than 0.5% / 1 t. Figures are reported as published; no adjustment is applied. Charts use the EU-27 aggregate for EU totals and member-state figures for destination breakdowns only.`, rows: diffs });

  // Unusual changes
  const unusual: string[][] = [];
  for (const p of [...ORIGINS, EXTRA_EU]) {
    const t = e.cell("EU", p, end)?.kg ?? null; const pr = e.cell("EU", p, shiftMonth(end, -1))?.kg ?? null;
    if (t != null && pr != null && pr > 50_000) { const ch = (t / pr - 1) * 100; if (Math.abs(ch) > 100) unusual.push([p, end, (pr / 1000).toFixed(0), (t / 1000).toFixed(0), ch.toFixed(0) + "%"]); }
  }
  checks.push({ name: "Unusual monthly changes (EU-27, > ±100%)", columns: ["Origin","Month","Previous month (t)","Reporting month (t)","Change"], status: unusual.length ? "warn" : "ok", detail: `${unusual.length} origins with month-on-month change above ±100% in the reporting month.`, rows: unusual });

  // Historical revisions persisted across Eurostat refreshes
  checks.push({
    name: "Historical revisions",
    columns: ["Detected at", "Reporter", "Partner", "CN code", "Month", "Field", "Before", "After"],
    status: revisions.length ? "info" : "ok",
    detail: revisions.length
      ? `${revisions.length} historical quantity or value changes detected across saved Eurostat refreshes.`
      : "No historical Eurostat revisions recorded yet. Future refreshes will log any changes to previously published months.",
    rows: revisions.map((r) => [
      r.detectedAt.slice(0, 16).replace("T", " "),
      r.reporter,
      r.partner,
      r.product,
      r.period,
      r.field === "kg" ? "Net mass (kg)" : "Value (EUR)",
      String(r.before),
      String(r.after),
    ]),
  });
  void EU_MEMBERS;
  return checks;
}
