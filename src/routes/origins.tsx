import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { SlideView } from "@/components/goes/SlideView";
import { OriginTable } from "@/components/goes/OriginTable";
import { ComboChart } from "@/components/goes/ComboChart";
import { CountryFlag } from "@/components/goes/CountryFlag";
import { SLIDES, slideHeadline } from "@/lib/goes/engine";
import { COUNTRY_NAMES } from "@/lib/goes/constants";
import { pageHead } from "@/lib/goes/meta";

export const Route = createFileRoute("/origins")({
  head: () => pageHead("EU Imports by Origin", "EU-27 GOES import volumes and unit values from Japan, China, South Korea, USA, Russia, Brazil and other origins."),
  component: Origins,
});

function Origins() {
  return (
    <>
      <PageHeader title="EU Imports by Origin" description="Slides 1, 2 and 4–7: EU-27 GOES imports by country of origin, volume (t) and weighted unit value (EUR/t)." />
      <WithData>
        {(e, end) => (
          <div className="space-y-6">
            <OriginTable engine={e} end={end} />
            {SLIDES.filter((s) => s.reporter === "EU" && s.kind === "combo").map((s) => <SlideView key={s.n} engine={e} slide={s} end={end} />)}
            <h2 className="pt-4 text-base font-semibold">Other origins with import activity</h2>
            <div className="grid gap-6 lg:grid-cols-3">
              {(["TR", "IN", "OTHER"] as const).map((p) => {
                const h = slideHeadline(e, { n: 0, kind: "combo", reporter: "EU", partner: p, title: "", subtitle: "", subject: "" }, end);
                return (
                  <div key={p} className="rounded-md border bg-card p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <CountryFlag code={p} size="md" />
                      <span>{COUNTRY_NAMES[p]}</span>
                    </div>
                    <p className="mt-1 text-xs text-headline">{h.headline}</p>
                    <ComboChart data={e.series("EU", p, end)} height={240} labels={false} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </WithData>
    </>
  );
}
