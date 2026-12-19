import { CountryFlag } from "@/components/goes/CountryFlag";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bar, CartesianGrid, ComposedChart, LabelList, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgg, useFilters, useJpPorts, useMeta } from "./data";
import { portLabel } from "@/lib/exports/jp-customs-ports";
import { FilterBar } from "./FilterBar";
import { compact, fmtNum, fmtPct, fmtShare, fmtT, fmtUsd, fmtUv } from "./format";
import { AXIS, EmptyState, Kpi, KR_COLOR, PageHeader } from "./ui";
import { JAPAN_OVERVIEW_SCOPE, japanSeries, japanStats, japanTotal, monthLabel, shiftMonth } from "./japan-overview";
import { yoyGrowth } from "@/lib/exports/calculations";

export function JapanOverview() {
  const filters = useFilters();
  const meta = useMeta();
  const navigate = useNavigate();
  const ports = useJpPorts();
  const SCOPE = { ...JAPAN_OVERVIEW_SCOPE, port: filters.port ?? "all" };
  const latest = meta.data?.latest["JP"] ?? "";
  const end = filters.to || latest;
  const comparisonStart = end ? `${shiftMonth(end, -12).slice(0, 4)}-01` : "2020-01";
  const month = useAgg("month", { ...SCOPE, from: filters.from < comparisonStart ? filters.from : comparisonStart, to: end });
  const current = useAgg("destination", { ...SCOPE, from: end, to: end });
  const previous = useAgg("destination", { ...SCOPE, from: end ? shiftMonth(end, -1) : "", to: end ? shiftMonth(end, -1) : "" });
  const priorYear = useAgg("destination", { ...SCOPE, from: end ? shiftMonth(end, -12) : "", to: end ? shiftMonth(end, -12) : "" });
  const ytd = useAgg("destination", { ...SCOPE, from: `${end.slice(0, 4)}-01`, to: end });
  const [page, setPage] = useState(0);
  const [pageScope, setPageScope] = useState("");
  const scopeKey = `${filters.from}-${end}-${filters.dest}-${filters.hs}-${filters.port}`;
  const portInfo = (ports.data ?? []).find((p) => p.code === filters.port);
  const portText = filters.port && filters.port !== "all" ? ` via ${portLabel(filters.port, portInfo?.name)}` : "";
  const names = Object.fromEntries((meta.data?.countries ?? []).map((c) => [c.iso2, c.country_name]));
  const scope = filters.dest === "all" ? "All worldwide destinations" : filters.dest === "EU27" ? "EU-27" : names[filters.dest] ?? filters.dest;
  const product = filters.hs === "all" ? "HS 722511 + 722611" : `HS ${filters.hs}`;
  const stats = japanStats(month.data, end);
  const series = end ? japanSeries(month.data, filters.from, end) : [];
  const lastAnnual = series.filter((point) => point.kind === "year").at(-1);
  const allRows = [...new Set([...(current.data ?? []), ...(ytd.data ?? [])].filter((r) => r.exporter === "JP").map((r) => r.grp))].map((iso) => {
    const now = japanTotal(current.data?.filter((r) => r.grp === iso));
    const prev = japanTotal(previous.data?.filter((r) => r.grp === iso));
    const prior = japanTotal(priorYear.data?.filter((r) => r.grp === iso));
    const annual = japanTotal(ytd.data?.filter((r) => r.grp === iso));
    return { iso, ...now, mom: yoyGrowth(now.tonnes, prev.tonnes), yoy: yoyGrowth(now.tonnes, prior.tonnes), share: now.tonnes != null && stats.tonnes != null && stats.tonnes > 0 ? now.tonnes / stats.tonnes * 100 : null, ytd: annual.tonnes, ytdUv: annual.uv };
  }).sort((a, b) => (b.ytd ?? -1) - (a.ytd ?? -1));
  const pages = Math.max(1, Math.ceil(allRows.length / 10));
  const activePage = Math.min(pageScope === scopeKey ? page : 0, pages - 1);
  const changePage = (next: number) => { setPageScope(scopeKey); setPage(next); };
  const loading = meta.isLoading || month.isLoading || current.isLoading || previous.isLoading || priorYear.isLoading || ytd.isLoading;
  const error = meta.isError || month.isError || current.isError || previous.isError || priorYear.isError || ytd.isError;
  const totalYtd = japanTotal(ytd.data);
  const selectDestination = (iso: string) => navigate({ to: "/japan-export-overview", search: { ...filters, port: filters.port ?? "all", exp: "JP", dest: iso }, replace: true });

  return (
    <div className="min-w-0 overflow-x-clip">
      <PageHeader title="Japan Export Overview" subtitle="Japan’s exports of grain-oriented electrical steel (HS 722511 + 722611) to worldwide destinations · Japan Customs trade statistics (customs.go.jp, via e-Stat), converted from JPY to USD." />
      <FilterBar hideExporter forceExporter="JP" showPort />
      {!latest && <p role="note" className="mb-4 rounded-md border bg-muted/40 p-3 text-sm">Copied from Go Steel Export Compass. Stored export figures have not been transferred. To populate this page, export its records as CSV from that project and upload them here. Export values remain in USD, as in the original.</p>}
      {error ? <div role="alert" className="border-y py-6 text-sm text-destructive">Unable to load Japan’s export statistics. Please reload to retry.</div> : loading ? <Skeleton className="h-96 w-full" /> : !end || !month.data?.some((r) => r.exporter === "JP") ? <EmptyState message="No stored Japanese export observations match this selection." /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Kpi label="Latest reporting month" value={monthLabel(end)} sub={`Latest available: ${monthLabel(latest)}`} />
            <Kpi label={`Japan exports · ${monthLabel(end)}`} value={fmtT(stats.tonnes)} sub={`m/m ${fmtPct(stats.mom)} · y/y ${fmtPct(stats.yoy)}`} />
            <Kpi label={`YTD ${end.slice(0, 4)}`} value={fmtT(stats.ytd)} sub={`vs same period last year ${fmtPct(stats.ytdChange)}`} />
            <Kpi label="Weighted unit value" value={fmtUv(stats.uv)} sub={`YTD ${fmtUv(stats.ytdUv)}`} />
            <Kpi label={`Export value · ${monthLabel(end)}`} value={fmtUsd(stats.usd)} sub="USD · converted from Japan Customs JPY" />
          </div>
          <section className="min-w-0 border-y bg-card px-3 py-6 sm:px-6" aria-labelledby="japan-overview-chart">
            <p className="text-xs uppercase text-muted-foreground">GOES export · {product} · Japan{portText} → {scope}</p>
            <h2 id="japan-overview-chart" className="mt-1 text-lg font-semibold text-primary">Japan exported {fmtT(stats.tonnes)} in {monthLabel(end)} · y/y {fmtPct(stats.yoy)}</h2>
            <div className="overflow-x-auto"><div className="min-w-[1100px]">
            <ResponsiveContainer width="100%" height={340}>
              <ComposedChart data={series} margin={{ top: 36, right: 8, left: 8, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="key" tick={AXIS} interval={0} angle={-35} textAnchor="end" height={65} />
                <YAxis yAxisId="t" tick={AXIS} tickFormatter={compact} width={65} domain={[0, "auto"]} label={{ value: "Quantity (t/month)", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "var(--muted-foreground)" } }} />
                <YAxis yAxisId="uv" orientation="right" tick={AXIS} tickFormatter={compact} width={65} />
                <Tooltip contentStyle={{ background: "var(--card)", color: "var(--foreground)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 }} formatter={(value, name, item) => {
                  if (name === "Unit value (USD/t)") return [typeof value === "number" ? fmtUv(value) : "—", name];
                  const point = item.payload as (typeof series)[number] | undefined;
                  return [point?.kind === "year" ? `${fmtNum(typeof value === "number" ? value : null)} t/month · ${fmtT(point.total)} ÷ ${point.months} months` : fmtT(typeof value === "number" ? value : null), name];
                }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {lastAnnual && <ReferenceLine yAxisId="t" x={lastAnnual.key} stroke="var(--muted-foreground)" strokeDasharray="3 3" />}
                <Bar yAxisId="t" dataKey="tonnes" name="Export volume (t/month; CY monthly average)" fill={KR_COLOR} maxBarSize={38} isAnimationActive={false}>
                  <LabelList dataKey="tonnes" position="top" offset={8} formatter={(value) => typeof value === "number" ? fmtNum(value) : ""} fill="var(--foreground)" fontSize={10} />
                </Bar>
                <Line yAxisId="uv" dataKey="uv" name="Unit value (USD/t)" stroke="var(--unit-value)" strokeWidth={2.5} dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
            </div></div>
            <p className="mt-3 text-[11px] text-muted-foreground">Source: Japan Customs, Trade Statistics of Japan (9-digit codes 7225.11-000 + 7226.11-000) · Exports only · JPY converted at Federal Reserve monthly average JPY/USD · CY / CY YTD bar heights and labels show monthly-average quantity (period total ÷ months); individual months show reported quantity. Calendar-year monthly averages followed by the latest 13 months. Incomplete-period averages are withheld. Customs unit values are not sales prices.</p>
          </section>
          <section aria-labelledby="japan-major-destinations" className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="japan-major-destinations" className="text-base font-semibold text-primary">Major export destinations</h2>{filters.dest !== "all" && <Button variant="outline" size="sm" onClick={() => selectDestination("all")}>All destinations</Button>}</div>
            <div className="overflow-hidden rounded-md border bg-card">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Destination</TableHead><TableHead className="text-right">{monthLabel(end)} (t)</TableHead><TableHead className="text-right">m/m</TableHead><TableHead className="text-right">y/y</TableHead><TableHead className="text-right">Share</TableHead><TableHead className="text-right">USD/t</TableHead><TableHead className="text-right">YTD (t)</TableHead><TableHead className="text-right">YTD USD/t</TableHead>
                </TableRow></TableHeader>
                <TableBody className="tabular-nums">
                  {allRows.slice(activePage * 10, activePage * 10 + 10).map((row) => <TableRow key={row.iso}>
                    <TableCell><Button variant="link" className="h-auto p-0 text-xs" onClick={() => selectDestination(row.iso)}><CountryFlag code={row.iso} />{names[row.iso] ?? row.iso}</Button></TableCell>
                    <TableCell className="text-right">{fmtNum(row.tonnes)}</TableCell><TableCell className="text-right">{fmtPct(row.mom)}</TableCell><TableCell className="text-right">{fmtPct(row.yoy)}</TableCell><TableCell className="text-right">{fmtShare(row.share)}</TableCell><TableCell className="text-right">{fmtNum(row.uv)}</TableCell><TableCell className="text-right">{fmtNum(row.ytd)}</TableCell><TableCell className="text-right">{fmtNum(row.ytdUv)}</TableCell>
                  </TableRow>)}
                  <TableRow className="font-semibold"><TableCell>Total · {scope}{portText}</TableCell><TableCell className="text-right">{fmtNum(stats.tonnes)}</TableCell><TableCell className="text-right">{fmtPct(stats.mom)}</TableCell><TableCell className="text-right">{fmtPct(stats.yoy)}</TableCell><TableCell className="text-right">{stats.tonnes != null && stats.tonnes > 0 ? "100.0%" : "—"}</TableCell><TableCell className="text-right">{fmtNum(stats.uv)}</TableCell><TableCell className="text-right">{fmtNum(totalYtd.tonnes)}</TableCell><TableCell className="text-right">{fmtNum(totalYtd.uv)}</TableCell></TableRow>
                </TableBody>
              </Table>
              <div className="flex items-center justify-between gap-2 border-t px-4 py-2 text-xs text-muted-foreground"><span>{allRows.length} destinations · page {activePage + 1} / {pages}</span><div className="flex gap-1"><Button variant="ghost" size="icon" aria-label="Previous destinations" disabled={activePage === 0} onClick={() => changePage(activePage - 1)}><ChevronLeft className="size-4" /></Button><Button variant="ghost" size="icon" aria-label="Next destinations" disabled={activePage >= pages - 1} onClick={() => changePage(activePage + 1)}><ChevronRight className="size-4" /></Button></div></div>
              <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">— = no observation reported; not treated as zero. Destinations ranked by YTD volume. Share is based on the selected reporting month and destination scope. Port = Japan Customs office of export declaration.</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}