import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/goes/PageState";
import { SlideView } from "@/components/goes/SlideView";
import { OriginTable } from "@/components/goes/OriginTable";
import { ComboChart } from "@/components/goes/ComboChart";
import { CountryFlag } from "@/components/goes/CountryFlag";
import { slideHeadline } from "@/lib/goes/engine";
import { COUNTRY_NAMES } from "@/lib/goes/constants";
import { pageHead } from "@/lib/goes/meta";
import {
  LAMINATION_CN,
  LAMINATION_ORIGINS,
  LAMINATION_SECONDARY_ORIGINS,
  LAMINATION_SLIDES,
} from "@/lib/laminations/constants";
import { useLaminations } from "@/lib/laminations/use-laminations";

export const Route = createFileRoute("/laminations")({
  head: () =>
    pageHead(
      "EU Imports by Origin – Laminations & Cores (CN 85049013)",
      "EU-27 transformer laminations and cores (CN 85049013) import volumes and weighted unit values by origin country from Eurostat Comext DS-045409.",
    ),
  component: LaminationsOrigins,
});

function LaminationsOrigins() {
  const { engine, end, isLoading, error, refetch } = useLaminations();
  return (
    <>
      <PageHeader
        title="EU Imports by Origin – Laminations & Cores"
        description={`CN ${LAMINATION_CN}: EU-27 transformer laminations and cores imports by country of origin, volume (t) and weighted unit value (EUR/t).`}
      />
      {error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-6 text-sm">
          <p className="font-medium text-destructive">Eurostat data for CN {LAMINATION_CN} could not be retrieved.</p>
          <p className="mt-1 text-muted-foreground">{String((error as Error).message)}</p>
          <button className="mt-3 text-primary underline" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      ) : isLoading || !engine || !end ? (
        <div className="flex items-center gap-3 rounded-md border bg-card p-10 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Retrieving live CN {LAMINATION_CN} import statistics from Eurostat Comext (DS-045409)…
        </div>
      ) : (
        <div className="space-y-6">
          <OriginTable engine={engine} end={end} origins={LAMINATION_ORIGINS} />
          {LAMINATION_SLIDES.map((s) => (
            <SlideView key={s.n} engine={engine} slide={s} end={end} cnLabel={`CN ${LAMINATION_CN}`} />
          ))}
          <h2 className="pt-4 text-base font-semibold">Other origins with import activity</h2>
          <div className="grid gap-6 lg:grid-cols-3">
            {LAMINATION_SECONDARY_ORIGINS.map((p) => {
              const h = slideHeadline(
                engine,
                { n: 0, kind: "combo", reporter: "EU", partner: p, title: "", subtitle: "", subject: "" },
                end,
              );
              return (
                <div key={p} className="rounded-md border bg-card p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <CountryFlag code={p} size="md" />
                    <span>{COUNTRY_NAMES[p]}</span>
                  </div>
                  <p className="mt-1 text-xs text-headline">{h.headline}</p>
                  <ComboChart data={engine.series("EU", p, end)} height={240} labels={false} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}