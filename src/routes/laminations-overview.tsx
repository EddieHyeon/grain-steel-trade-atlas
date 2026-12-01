import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/goes/PageState";
import { Kpi } from "@/components/goes/Kpi";
import { OriginTable } from "@/components/goes/OriginTable";
import { ComboChart } from "@/components/goes/ComboChart";
import { EXTRA_EU } from "@/lib/goes/constants";
import { headline, monthLong } from "@/lib/goes/engine";
import { fmtDate, fmtNum, fmtPct } from "@/lib/goes/format";
import { pageHead } from "@/lib/goes/meta";
import { LAMINATION_ORIGINS, laminationCnLabel, laminationProductTitle } from "@/lib/laminations/constants";
import { useLaminations } from "@/lib/laminations/use-laminations";

export const Route = createFileRoute("/laminations-overview")({
  head: () =>
    pageHead(
      "Laminations & Cores Overview",
      "Latest EU-27 transformer laminations and cores (CN 85049013) import volumes, YTD totals and weighted unit values from Eurostat Comext.",
    ),
  component: LaminationsOverview,
});

function LaminationsOverview() {
  const { engine, end, isLoading, error, refetch, filters } = useLaminations();
  const cnLabel = laminationCnLabel(filters.lamCn);
  const prodTitle = laminationProductTitle(filters.lamCn);

  return (
    <>
      <PageHeader
        title="Laminations & Cores Overview"
        description={`EU-27 imports of ${prodTitle.toLowerCase()} (${cnLabel}) from all extra-EU origins, live from Eurostat Comext DS-045409.`}
      />
      {error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-6 text-sm">
          <p className="font-medium text-destructive">Eurostat data for {cnLabel} could not be retrieved.</p>
          <p className="mt-1 text-muted-foreground">{String((error as Error).message)}</p>
          <button className="mt-3 text-primary underline" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : isLoading || !engine || !end ? (
        <div className="flex items-center gap-3 rounded-md border bg-card p-10 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Retrieving live {cnLabel} import statistics from Eurostat Comext (DS-045409)…
        </div>
      ) : (() => {
        const s = engine.stats("EU", EXTRA_EU, end);
        const h = headline(`total ${prodTitle.toLowerCase()}`, "into the EU", s);
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Kpi label="Latest reporting month" value={monthLong(end)} sub={`Latest available: ${monthLong(engine.ds.latestPeriod)}`} />
              <Kpi label="Last Eurostat update" value={fmtDate(engine.ds.eurostatUpdated).split(",")[0]!} sub={`Extracted ${fmtDate(engine.ds.extractedAt)}`} />
              <Kpi label={`EU-27 imports ${monthLong(end)}`} value={`${fmtNum(s.tonnes)} t`} sub={`m/m ${fmtPct(s.mom)} · y/y ${fmtPct(s.yoy)}`} />
              <Kpi label={`YTD ${end.slice(0, 4)}`} value={`${fmtNum(s.ytd)} t`} sub={`vs same period last year ${fmtPct(s.ytdChange)}`} />
              <Kpi label="Weighted unit value" value={`${fmtNum(s.uv)} EUR/t`} sub={`YTD ${fmtNum(s.ytdUv)} EUR/t`} />
            </div>
            <div className="rounded-md border bg-card p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{prodTitle} import – {cnLabel}, all extra-EU origins → EU-27</div>
              <h2 className="mt-1 text-lg font-semibold text-headline">{h.headline}</h2>
              <ComboChart data={engine.series("EU", EXTRA_EU, end)} />
            </div>
            <div>
              <h2 className="mb-3 text-base font-semibold">Major import origins</h2>
              <OriginTable engine={engine} end={end} origins={LAMINATION_ORIGINS} />
            </div>
          </div>
        );
      })()}
    </>
  );
}