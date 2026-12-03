import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/goes/PageState";
import { ComboChart } from "@/components/goes/ComboChart";
import { Kpi } from "@/components/goes/Kpi";
import { CountryFlag } from "@/components/goes/CountryFlag";
import { EXTRA_EU, OTHER } from "@/lib/goes/constants";
import { headline, monthLong, type Point } from "@/lib/goes/engine";
import { fmtDate, fmtNum, fmtPct } from "@/lib/goes/format";
import { pageHead } from "@/lib/goes/meta";
import { SWISS_DASHBOARD_URL, SWISS_ORIGINS, SWISS_REPORTER, swissOriginLabel } from "@/lib/swiss/constants";
import { useSwissGoes } from "@/lib/swiss/use-swiss";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/swiss-country")({
  head: () =>
    pageHead(
      "CH GOES Imports by Origin",
      "Official Swiss-Impex (BAZG) GOES import quantity, statistical value and weighted unit value into Switzerland by origin.",
    ),
  component: SwissCountry,
});

function SwissCountry() {
  const [origin, setOrigin] = useState<string>(EXTRA_EU);
  const [view, setView] = useState<"series" | "monthly" | "annual">("series");
  const { data, engine, end, isLoading, error, refetch, filters } = useSwissGoes();
  const cnLabel = filters.cn === "ALL" ? "HS 7225.11 + 7226.11" : `HS ${filters.cn.slice(0, 4)}.${filters.cn.slice(4)}`;

  return (
    <>
      <PageHeader
        title="CH GOES Imports by Origin"
        description={`Official Swiss-Impex (BAZG) imports into Switzerland (${cnLabel}): net mass (t), statistical value (EUR) and weighted unit value (EUR/t).`}
      />
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">Origin
          <Select value={origin} onValueChange={setOrigin}>
            <SelectTrigger className="h-8 w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[EXTRA_EU, ...SWISS_ORIGINS, OTHER].map((p) => (
                <SelectItem key={p} value={p}>
                  <span className="inline-flex items-center gap-2">
                    <CountryFlag code={p} size="sm" />
                    <span>{swissOriginLabel(p)}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <div className="flex items-center gap-2">
          <span>Destination</span>
          <span className="inline-flex h-8 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium">
            <CountryFlag code={SWISS_REPORTER} size="sm" />
            <span>Switzerland</span>
          </span>
        </div>
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "series" | "monthly" | "annual")} variant="outline" size="sm">
          <ToggleGroupItem value="series">Yearly monthly average + Monthly</ToggleGroupItem>
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
          <ToggleGroupItem value="annual">Annual</ToggleGroupItem>
        </ToggleGroup>
      </div>
      {error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-6 text-sm">
          <p className="font-medium text-destructive">Swiss-Impex GOES data could not be loaded.</p>
          <p className="mt-1 text-muted-foreground">{String((error as Error).message)}</p>
          <button className="mt-3 text-primary underline" onClick={() => refetch()}>Try again</button>
        </div>
      ) : isLoading || !engine || !end ? (
        <div className="flex items-center gap-3 rounded-md border bg-card p-10 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading official Swiss-Impex (BAZG) GOES import statistics…
        </div>
      ) : (() => {
        const s = engine.stats(SWISS_REPORTER, origin, end);
        const subject = origin === EXTRA_EU ? "total GOES" : origin === OTHER ? "other-origin" : swissOriginLabel(origin);
        const h = headline(subject, "into Switzerland", s);
        const yearly = engine.annual(SWISS_REPORTER, origin, end);
        const yearAvg = new Map(yearly.map((y) => [y.period, y.tonnes]));
        const pts: Point[] = view === "series" ? engine.series(SWISS_REPORTER, origin, end) : view === "monthly" ? engine.monthly(SWISS_REPORTER, origin, end, 25) : yearly;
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
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Quantity (t)</TableHead>
                    <TableHead className="text-right">Yearly monthly average (t/mo)</TableHead>
                    <TableHead className="text-right">Statistical value (EUR)</TableHead>
                    <TableHead className="text-right">Unit value (EUR/t)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="tabular">
                  {[...pts].reverse().map((p) => (
                    <TableRow key={p.period}>
                      <TableCell>{p.kind === "month" ? monthLong(p.period) : p.label}</TableCell>
                      <TableCell className="text-right">{fmtNum(p.kind === "year" ? (p.annualTonnes ?? null) : p.tonnes, 1)}</TableCell>
                      <TableCell className="text-right">{fmtNum(p.kind === "year" ? p.tonnes : (yearAvg.get(p.period.slice(0, 4)) ?? null), 1)}</TableCell>
                      <TableCell className="text-right">{fmtNum(p.eur)}</TableCell>
                      <TableCell className="text-right">{p.uv == null ? "unavailable" : fmtNum(p.uv)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Source: Federal Office for Customs and Border Security (BAZG / Swiss-Impex) · Open Data TN8_IMP_en · {cnLabel} (pre-2024 Tares sub-codes consolidated) · Updated {fmtDate(data?.eurostatUpdated ?? null)} · Current year provisional.
              </span>
              <a href={SWISS_DASHBOARD_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                Swiss-Impex <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>
        );
      })()}
    </>
  );
}