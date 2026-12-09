import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/goes/PageState";
import { ComboChart } from "@/components/goes/ComboChart";
import { Kpi } from "@/components/goes/Kpi";
import { CountryFlag } from "@/components/goes/CountryFlag";
import { EXTRA_EU } from "@/lib/goes/constants";
import { headline, monthLong, type Point } from "@/lib/goes/engine";
import { fmtNum, fmtPct } from "@/lib/goes/format";
import { pageHead } from "@/lib/goes/meta";
import { SWISS_LAM_DASHBOARD_URL, SWISS_LAM_SOURCE_URL, SWISS_LAM_TARIFF_LABEL, swissLaminationsOriginLabel } from "@/lib/swiss-laminations/bazg";
import { useSwissLaminations, swissLaminationsQuery } from "@/lib/swiss-laminations/use-swiss-laminations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/swiss-laminations-country")({
  head: () =>
    pageHead(
      "Swiss Laminations & Cores Country Detail",
      "Official Swiss-Impex (BAZG) imports into Switzerland of transformer laminations, cores and parts (tariff 8504.9000) by origin, with tonnes, EUR values and weighted EUR/t.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(swissLaminationsQuery),
  component: SwissLaminationsCountry,
});

function SwissLaminationsCountry() {
  useSuspenseQuery(swissLaminationsQuery);
  const [origin, setOrigin] = useState<string>(EXTRA_EU);
  const dest = "CH";
  const [view, setView] = useState<"series" | "monthly" | "annual">("series");
  const { data, engine, end, isLoading, error, refetch, origins } = useSwissLaminations();
  const cnLabel = SWISS_LAM_TARIFF_LABEL;
  const prodTitle = "Laminations, cores and transformer parts";

  return (
    <>
      <PageHeader
        title="Swiss Laminations & Cores Country Detail"
        description={`Official Swiss-Impex (BAZG) imports into Switzerland (${cnLabel}): net mass (t), statistical value (official EUR) and weighted unit value (EUR/t).`}
      />
      <p className="mb-4 rounded-md border bg-card p-3 text-xs text-muted-foreground">Switzerland does not split CN 85049013 (steel laminations and cores) and CN 85049017 (other transformer parts). Swiss customs reports them together under tariff 8504.9000, “Parts of electrical transformers and inductors”, so the figures below cover that combined line and cannot be separated by CN code. Official Swiss-Impex snapshot: January 2022–October 2026; updated 11 November 2026; 2026 months are provisional. New releases require a new Swiss-Impex extract.</p>
      {data && new Set(data.obs.filter(r => r.partner === EXTRA_EU).map(r => r.period)).size < data.periods.length && (
        <p className="mb-4 text-sm text-destructive">Historical coverage is incomplete. Annual and YTD figures include loaded months only; comparisons remain provisional until the missing months are retrieved.</p>
      )}
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">Origin
          <Select value={origin} onValueChange={setOrigin}><SelectTrigger className="h-8 w-48"><SelectValue /></SelectTrigger>
            <SelectContent>{[EXTRA_EU, ...origins].map((p) => <SelectItem key={p} value={p}><span className="inline-flex items-center gap-2"><CountryFlag code={p} size="sm" /><span>{p === EXTRA_EU ? "All origins" : swissLaminationsOriginLabel(p)}</span></span></SelectItem>)}</SelectContent></Select>
        </label>
        <div className="flex items-center gap-2"><span>Destination</span><CountryFlag code="CH" size="sm" /><span>Switzerland</span></div>
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "series" | "monthly" | "annual")} variant="outline" size="sm">
          <ToggleGroupItem value="series">Yearly monthly average + Monthly</ToggleGroupItem>
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
          <ToggleGroupItem value="annual">Annual</ToggleGroupItem>
        </ToggleGroup>
      </div>
      {error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-6 text-sm">
          <p className="font-medium text-destructive">Swiss-Impex data for {cnLabel} could not be retrieved.</p>
          <p className="mt-1 text-muted-foreground">{String((error as Error).message)}</p>
          <Button variant="outline" className="mt-3" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : isLoading || !engine || !end ? (
        <div className="flex items-center gap-3 rounded-md border bg-card p-10 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Retrieving official {cnLabel} import statistics from Swiss-Impex…
        </div>
      ) : (() => {
        const s = engine.stats(dest, origin, end);
        const scope = "into Switzerland";
        const h = headline(origin === EXTRA_EU ? `total ${prodTitle.toLowerCase()}` : swissLaminationsOriginLabel(origin), scope, s);
        const yearly = engine.annual(dest, origin, end);
        const yearAvg = new Map(yearly.map((y) => [y.period, y.tonnes]));
        const pts: Point[] = view === "series" ? engine.series(dest, origin, end) : view === "monthly" ? engine.monthly(dest, origin, end, 25) : yearly;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi label={`Quantity ${monthLong(end)}`} value={`${fmtNum(s.tonnes)} t`} sub={`m/m ${fmtPct(s.mom)} · y/y ${fmtPct(s.yoy)}`} />
              <Kpi label={`Unit value ${monthLong(end)}`} value={`${fmtNum(s.uv)} EUR/t`} sub={`m/m ${fmtPct(s.uvChange)}`} />
              <Kpi label={`YTD quantity ${end.slice(0, 4)}`} value={`${fmtNum(s.ytd)} t`} sub={`vs prior YTD ${fmtPct(s.ytdChange)}`} />
              <Kpi label="YTD weighted unit value" value={`${fmtNum(s.ytdUv)} EUR/t`} />
            </div>
            <div className="rounded-md border bg-card p-6">
              <h2 className="text-lg font-semibold text-headline">{h.headline}</h2>
              <ComboChart data={pts} labels={view !== "monthly"} />
            </div>
            <div className="rounded-md border bg-card">
              <Table>
                <TableHeader><TableRow><TableHead>Period</TableHead><TableHead className="text-right">Quantity (t)</TableHead><TableHead className="text-right">Yearly monthly average (t/mo)</TableHead><TableHead className="text-right">Statistical value (EUR)</TableHead><TableHead className="text-right">Unit value (EUR/t)</TableHead></TableRow></TableHeader>
                <TableBody className="tabular">
                  {[...pts].reverse().map((p) => (
                    <TableRow key={p.period}><TableCell>{p.kind === "month" ? monthLong(p.period) : p.label}</TableCell>
                      <TableCell className="text-right">{fmtNum(p.kind === "year" ? (p.annualTonnes ?? null) : p.tonnes, 1)}</TableCell><TableCell className="text-right">{fmtNum(p.kind === "year" ? p.tonnes : (yearAvg.get(p.period.slice(0, 4)) ?? null), 1)}</TableCell><TableCell className="text-right">{fmtNum(p.eur)}</TableCell><TableCell className="text-right">{p.uv == null ? "unavailable" : fmtNum(p.uv)}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        );
      })()}
      <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <a href={SWISS_LAM_SOURCE_URL} target="_blank" rel="noreferrer" className="underline">Swiss Customs (BAZG) · Foreign trade by tariff number / country · Imports · 8504.9000 · Official EUR and kilograms</a>
        <a href={SWISS_LAM_DASHBOARD_URL} target="_blank" rel="noreferrer" className="underline">Swiss-Impex</a>
      </div>
    </>
  );
}