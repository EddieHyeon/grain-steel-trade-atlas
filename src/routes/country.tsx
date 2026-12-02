import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { ComboChart } from "@/components/goes/ComboChart";
import { Kpi } from "@/components/goes/Kpi";
import { CountryFlag } from "@/components/goes/CountryFlag";
import { COUNTRY_NAMES, EU_MEMBERS, EXTRA_EU, ORIGINS, OTHER } from "@/lib/goes/constants";
import { headline, monthLong, type Point } from "@/lib/goes/engine";
import { fmtNum, fmtPct } from "@/lib/goes/format";
import { pageHead } from "@/lib/goes/meta";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/country")({
  head: () => pageHead("GOES Country Detail", "GOES import quantity, statistical value and unit value for any origin and EU destination."),
  component: Country,
});

function Country() {
  const [origin, setOrigin] = useState<string>("CN");
  const [dest, setDest] = useState<string>("EU");
  const [view, setView] = useState<"series" | "monthly" | "annual">("series");
  return (
    <>
      <PageHeader title="GOES Country Detail" description="Quantity and price for one origin into one destination: net mass (t), statistical value (EUR) and weighted unit value (EUR/t)." />
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">Origin
          <Select value={origin} onValueChange={setOrigin}><SelectTrigger className="h-8 w-48"><SelectValue /></SelectTrigger>
            <SelectContent>{[...ORIGINS, OTHER, EXTRA_EU].map((p) => <SelectItem key={p} value={p}><span className="inline-flex items-center gap-2"><CountryFlag code={p} size="sm" /><span>{COUNTRY_NAMES[p]}</span></span></SelectItem>)}</SelectContent></Select>
        </label>
        <label className="flex items-center gap-2">EU destination
          <Select value={dest} onValueChange={setDest}><SelectTrigger className="h-8 w-44"><SelectValue /></SelectTrigger>
            <SelectContent>{["EU", ...EU_MEMBERS].map((p) => <SelectItem key={p} value={p}><span className="inline-flex items-center gap-2"><CountryFlag code={p} size="sm" /><span>{COUNTRY_NAMES[p]}</span></span></SelectItem>)}</SelectContent></Select>
        </label>
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as "series" | "monthly" | "annual")} variant="outline" size="sm">
          <ToggleGroupItem value="series">Yearly monthly average + Monthly</ToggleGroupItem>
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
          <ToggleGroupItem value="annual">Annual</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <WithData>
        {(e, end) => {
          const s = e.stats(dest, origin, end);
          const scope = dest === "EU" ? "into the EU" : `into ${COUNTRY_NAMES[dest]}`;
          const h = headline(origin === EXTRA_EU ? "total GOES" : origin === OTHER ? "other-origin" : (COUNTRY_NAMES[origin] ?? origin), scope, s);
          const yearly = e.annual(dest, origin, end);
          const yearAvg = new Map(yearly.map((y) => [y.period, y.tonnes]));
          const pts: Point[] = view === "series" ? e.series(dest, origin, end) : view === "monthly" ? e.monthly(dest, origin, end, 25) : yearly;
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
        }}
      </WithData>
    </>
  );
}
