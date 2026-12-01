import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { Kpi } from "@/components/goes/Kpi";
import { OriginTable } from "@/components/goes/OriginTable";
import { ComboChart } from "@/components/goes/ComboChart";
import { EXTRA_EU } from "@/lib/goes/constants";
import { headline, monthLong } from "@/lib/goes/engine";
import { fmtDate, fmtNum, fmtPct } from "@/lib/goes/format";
import { pageHead } from "@/lib/goes/meta";

export const Route = createFileRoute("/")({
  head: () => pageHead("GOES Overview", "Latest EU-27 GOES import volumes, YTD totals and weighted unit values from Eurostat Comext."),
  component: Overview,
});

function Overview() {
  return (
    <>
      <PageHeader title="GOES Overview" description="EU-27 imports of grain-oriented electrical steel (CN 72251100 + 72261100) from all extra-EU origins, live from Eurostat Comext DS-045409." />
      <WithData>
        {(e, end) => {
          const s = e.stats("EU", EXTRA_EU, end);
          const h = headline("total GOES", "into the EU", s);
          return (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <Kpi label="Latest reporting month" value={monthLong(end)} sub={`Latest available: ${monthLong(e.ds.latestPeriod)}`} />
                <Kpi label="Last Eurostat update" value={fmtDate(e.ds.eurostatUpdated).split(",")[0]!} sub={`Extracted ${fmtDate(e.ds.extractedAt)}`} />
                <Kpi label={`EU-27 imports ${monthLong(end)}`} value={`${fmtNum(s.tonnes)} t`} sub={`m/m ${fmtPct(s.mom)} · y/y ${fmtPct(s.yoy)}`} />
                <Kpi label={`YTD ${end.slice(0, 4)}`} value={`${fmtNum(s.ytd)} t`} sub={`vs same period last year ${fmtPct(s.ytdChange)}`} />
                <Kpi label="Weighted unit value" value={`${fmtNum(s.uv)} EUR/t`} sub={`YTD ${fmtNum(s.ytdUv)} EUR/t`} />
              </div>
              <div className="rounded-md border bg-card p-6">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">GOES import – All grades, all extra-EU origins → EU-27</div>
                <h2 className="mt-1 text-lg font-semibold text-headline">{h.headline}</h2>
                <ComboChart data={e.series("EU", EXTRA_EU, end)} />
              </div>
              <div>
                <h2 className="mb-3 text-base font-semibold">Major import origins</h2>
                <OriginTable engine={e} end={end} />
              </div>
            </div>
          );
        }}
      </WithData>
    </>
  );
}
