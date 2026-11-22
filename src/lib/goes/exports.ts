import { BLUE, CHINA_DESTS, COUNTRY_NAMES, DEST_COLORS, EXTRA_EU, NAVY, ORIGINS, OTHER, RED, EU_MEMBERS } from "./constants";
import { type Engine, SLIDES, type SlideDef, slideHeadline, monthLong, toTonnes, unitValue } from "./engine";
import { runValidation } from "./validation";
import type { RevisionRecord } from "./types";

const SOURCE = "Source: Eurostat Comext DS-045409 · CN 72251100 + 72261100 · Imports only";
export const fileBase = (end: string) => `EU_GOES_Import_Report_${end.slice(0, 4)}_${end.slice(5, 7)}`;

function slideData(e: Engine, s: SlideDef, end: string) {
  if (s.kind === "china-dest") return { kind: "dest" as const, rows: e.chinaDestinations(end) };
  return { kind: "combo" as const, pts: e.series(s.reporter, s.partner, end) };
}

// ---------------- PowerPoint (editable native charts) ----------------
export async function buildPptx(e: Engine, end: string): Promise<Blob> {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.title = `EU GOES Import Report ${monthLong(end)}`;
  for (const s of SLIDES) {
    const sl = pptx.addSlide();
    const h = slideHeadline(e, s, end);
    sl.background = { color: "FFFFFF" };
    sl.addText(h.headline, { x: 0.4, y: 0.25, w: 12.5, h: 0.8, fontSize: 20, bold: true, color: BLUE, fontFace: "Arial" });
    sl.addText(s.subtitle, { x: 0.4, y: 1.0, w: 9, h: 0.35, fontSize: 13, color: "333333", fontFace: "Arial" });
    sl.addText(`Reporting period to ${monthLong(end)}`, { x: 9.4, y: 1.0, w: 3.5, h: 0.35, fontSize: 11, color: "666666", align: "right" });
    const d = slideData(e, s, end);
    const chartPos = { x: 0.4, y: 1.45, w: 12.5, h: 4.6 };
    if (d.kind === "combo") {
      const labels = d.pts.map((p) => p.label);
      sl.addChart(
        [
          { type: pptx.ChartType.bar, data: [{ name: "Import volume (t/month)", labels, values: d.pts.map((p) => (p.tonnes == null ? null : Math.round(p.tonnes))) as number[] }], options: { barDir: "col", chartColors: [NAVY], barGapWidthPct: 60 } },
          { type: pptx.ChartType.line, data: [{ name: "Import unit value (EUR/t)", labels, values: d.pts.map((p) => (p.uv == null ? null : Math.round(p.uv))) as number[] }], options: { chartColors: [RED], lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 6, secondaryValAxis: true, secondaryCatAxis: true } },
        ],
        {
          ...chartPos, showLegend: true, legendPos: "b", legendFontSize: 10, displayBlanksAs: "gap",
          showValue: true, dataLabelFontSize: 8, dataLabelFormatCode: "#,##0", dataLabelPosition: "outEnd",
          valAxes: [
            { showValAxisTitle: true, valAxisTitle: "Import volume (t/month)", valAxisLabelFormatCode: "#,##0", valGridLine: { color: "E5E7EB", size: 0.5 } },
            { showValAxisTitle: true, valAxisTitle: "Unit value (EUR/t)", valAxisLabelFormatCode: "#,##0", valGridLine: { style: "none" } },
          ],
          catAxes: [{ catAxisLabelFontSize: 9 }, { catAxisHidden: true }],
          catAxisLabelFontSize: 9,
        } as never,
      );
    } else {
      const labels = d.rows.map((r) => String(r["label"]));
      const keys = [...CHINA_DESTS, OTHER];
      sl.addChart(
        [
          { type: pptx.ChartType.bar, data: keys.map((k) => ({ name: k === OTHER ? "Other EU" : COUNTRY_NAMES[k]!, labels, values: d.rows.map((r) => Math.round((r[k] as number | null) ?? 0)) })), options: { barDir: "col", barGrouping: "stacked", chartColors: keys.map((k) => DEST_COLORS[k]!), barGapWidthPct: 60 } },
          { type: pptx.ChartType.line, data: [{ name: "Italy share (%)", labels, values: d.rows.map((r) => (r["italyShare"] == null ? null : Number((r["italyShare"] as number).toFixed(1)))) as number[] }], options: { chartColors: [RED], lineSize: 2, lineDataSymbol: "circle", secondaryValAxis: true, secondaryCatAxis: true } },
        ],
        {
          ...chartPos, showLegend: true, legendPos: "b", legendFontSize: 9, displayBlanksAs: "gap",
          valAxes: [
            { showValAxisTitle: true, valAxisTitle: "Import volume (t/month)", valAxisLabelFormatCode: "#,##0", valGridLine: { color: "E5E7EB", size: 0.5 } },
            { showValAxisTitle: true, valAxisTitle: "Italy share (%)", valAxisMinVal: 0, valAxisMaxVal: 100, valGridLine: { style: "none" } },
          ],
          catAxes: [{ catAxisLabelFontSize: 9 }, { catAxisHidden: true }],
        } as never,
      );
    }
    sl.addText(h.facts.map((f) => ({ text: f, options: { bullet: true } })), { x: 0.4, y: 6.1, w: 12.5, h: 0.9, fontSize: 10, color: "333333", valign: "top" });
    sl.addText(`${SOURCE} · Extracted ${new Date(e.ds.extractedAt).toISOString().slice(0, 10)}`, { x: 0.4, y: 7.05, w: 11, h: 0.3, fontSize: 8, color: "888888" });
    sl.addText(String(s.n), { x: 12.4, y: 7.05, w: 0.5, h: 0.3, fontSize: 8, color: "888888", align: "right" });
  }
  return (await pptx.write({ outputType: "blob" })) as Blob;
}

// ---------------- PDF (vector drawing of the same slides) ----------------
export async function buildPdf(e: Engine, end: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const W = 338.7, H = 190.5; // 16:9 mm
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [W, H] });
  SLIDES.forEach((s, i) => {
    if (i) doc.addPage([W, H], "landscape");
    const h = slideHeadline(e, s, end);
    doc.setTextColor(47, 93, 168); doc.setFont("helvetica", "bold"); doc.setFontSize(16);
    doc.text(doc.splitTextToSize(h.headline, W - 20), 10, 14);
    doc.setTextColor(51); doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    doc.text(s.subtitle, 10, 30);
    doc.setFontSize(9); doc.setTextColor(102);
    doc.text(`Reporting period to ${monthLong(end)}`, W - 10, 30, { align: "right" });
    const box = { x: 28, y: 36, w: W - 56, h: 108 };
    const d = slideData(e, s, end);
    if (d.kind === "combo") drawCombo(doc, box, d.pts.map((p) => ({ label: p.label, bars: [p.tonnes ?? 0], barNull: p.tonnes == null, line: p.uv })), [NAVY], "Import volume (t/month)", "Unit value (EUR/t)", true);
    else drawCombo(doc, box, d.rows.map((r) => ({ label: String(r["label"]), bars: [...CHINA_DESTS, OTHER].map((k) => (r[k] as number | null) ?? 0), barNull: false, line: r["italyShare"] as number | null })), [...CHINA_DESTS, OTHER].map((k) => DEST_COLORS[k]!), "Import volume (t/month)", "Italy share (%)", false, 100);
    doc.setFontSize(9); doc.setTextColor(51);
    h.facts.forEach((f, j) => doc.text(`• ${f}`, 10 + (j % 2) * ((W - 20) / 2), 160 + Math.floor(j / 2) * 6));
    doc.setFontSize(7); doc.setTextColor(136);
    doc.text(`${SOURCE} · Extracted ${new Date(e.ds.extractedAt).toISOString().slice(0, 10)}`, 10, H - 5);
    doc.text(String(s.n), W - 10, H - 5, { align: "right" });
  });
  return doc.output("blob");
}

type Col = { label: string; bars: number[]; barNull: boolean; line: number | null };
const hex = (h: string): [number, number, number] => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
function nice(max: number) { if (max <= 0) return 1; const p = 10 ** Math.floor(Math.log10(max)); const n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
function drawCombo(doc: import("jspdf").jsPDF, b: { x: number; y: number; w: number; h: number }, cols: Col[], colors: string[], lt: string, rt: string, labels: boolean, rightMax?: number) {
  const lMax = nice(Math.max(...cols.map((c) => c.bars.reduce((a, v) => a + v, 0))) * 1.1);
  const rMax = rightMax ?? nice(Math.max(0, ...cols.map((c) => c.line ?? 0)) * 1.1);
  doc.setFontSize(7);
  for (let i = 0; i <= 5; i++) {
    const y = b.y + b.h - (b.h * i) / 5;
    doc.setDrawColor(229, 231, 235); doc.setLineWidth(0.2); doc.line(b.x, y, b.x + b.w, y);
    doc.setTextColor(100);
    doc.text(Math.round((lMax * i) / 5).toLocaleString("en-GB"), b.x - 2, y + 1, { align: "right" });
    doc.text(Math.round((rMax * i) / 5).toLocaleString("en-GB"), b.x + b.w + 2, y + 1);
  }
  doc.text(lt, b.x - 16, b.y + b.h / 2, { angle: 90 });
  doc.text(rt, b.x + b.w + 16, b.y + b.h / 2, { angle: -90 });
  const slot = b.w / cols.length, bw = slot * 0.6;
  const pts: ([number, number] | null)[] = [];
  cols.forEach((c, i) => {
    const cx = b.x + slot * i + slot / 2;
    let yb = b.y + b.h;
    c.bars.forEach((v, k) => {
      const hh = (v / lMax) * b.h; if (hh <= 0) return;
      doc.setFillColor(...hex(colors[k % colors.length]!)); doc.rect(cx - bw / 2, yb - hh, bw, hh, "F"); yb -= hh;
    });
    if (labels && !c.barNull) { doc.setTextColor(40); doc.setFontSize(6); doc.text(Math.round(c.bars[0]!).toLocaleString("en-GB"), cx, yb - 1.5, { align: "center" }); }
    doc.setFontSize(7); doc.setTextColor(60); doc.text(c.label, cx, b.y + b.h + 5, { align: "center" });
    pts.push(c.line == null ? null : [cx, b.y + b.h - (c.line / rMax) * b.h]);
  });
  doc.setDrawColor(...hex(RED)); doc.setFillColor(...hex(RED)); doc.setLineWidth(0.6);
  pts.forEach((p, i) => { const q = pts[i - 1]; if (p && q) doc.line(q[0], q[1], p[0], p[1]); if (p) doc.circle(p[0], p[1], 0.8, "F"); });
}

// ---------------- Excel ----------------
export async function buildXlsx(e: Engine, end: string, revisions: RevisionRecord[] = []): Promise<Blob> {
  const XLSX = await import("xlsx");
  const ts = e.ds.extractedAt;
  const wb = XLSX.utils.book_new();
  const add = (name: string, rows: Record<string, unknown>[]) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [{ note: "No rows" }]), name);
  add("Raw_Eurostat_Import_Data", e.ds.obs.map((o) => ({ dataset: "DS-045409", freq: "M", flow: "1 (IMPORT)", reporter: o.reporter, partner: o.partner, product: o.product, time: o.period, QUANTITY_IN_100KG: o.kg == null ? null : o.kg / 100, VALUE_IN_EUROS: o.eur, extracted_at: ts })));
  add("Cleaned_Import_Data", e.ds.obs.map((o) => ({ reporter: o.reporter, partner: o.partner, product: o.product, period: o.period, net_mass_kg: o.kg, tonnes: toTonnes(o.kg), value_eur: o.eur, unit_value_eur_t: unitValue(o.eur, o.kg), extracted_at: ts })));
  const origins = [...ORIGINS, OTHER, EXTRA_EU];
  const pRows = (rep: string) => origins.flatMap((p) => e.series(rep, p, end).map((pt) => ({ reporter: rep, origin: COUNTRY_NAMES[p], origin_code: p, period: pt.label, tonnes: pt.kind === "year" ? pt.annualTonnes : pt.tonnes, tonnes_per_month: pt.tonnes, value_eur: pt.eur, unit_value_eur_t: pt.uv, share_pct: pt.kind === "month" ? e.share(rep, p, pt.period) : null })));
  add("EU_Imports_By_Origin", pRows("EU"));
  add("China_EU_Destinations", e.chinaDestinations(end).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k === "label" ? "period" : k === "italyShare" ? "italy_share_pct" : COUNTRY_NAMES[k] ?? (k === OTHER ? "Other EU" : k), v]))));
  add("Italy_Total_Imports", e.series("IT", EXTRA_EU, end).map((p) => ({ period: p.label, tonnes: p.kind === "year" ? p.annualTonnes : p.tonnes, tonnes_per_month: p.tonnes, value_eur: p.eur, unit_value_eur_t: p.uv })));
  add("Italy_Imports_By_Origin", pRows("IT").filter((r) => r.origin_code !== EXTRA_EU));
  add("Monthly_Unit_Values", e.ds.periods.filter((p) => p <= end).map((per) => Object.fromEntries([["period", per], ...origins.map((p) => { const c = e.cell("EU", p, per); return [COUNTRY_NAMES[p]!, unitValue(c?.eur ?? null, c?.kg ?? null)]; })])));
  add("Data_Validation", runValidation(e, end, revisions).map((c) => ({ check: c.name, status: c.status, detail: c.detail, rows_flagged: c.rows.length })));
  add("Historical_Revisions", revisions.map((r) => ({ detected_at: r.detectedAt, reporter: r.reporter, partner: r.partner, product: r.product, period: r.period, field: r.field, before: r.before, after: r.after })));
  void EU_MEMBERS;
  const out = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  return new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
