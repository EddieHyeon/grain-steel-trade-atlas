import { ArrowRight } from "lucide-react";
import { COUNTRY_NAMES, EXTRA_EU } from "@/lib/goes/constants";
import { type Engine, type SlideDef, slideHeadline, monthLong } from "@/lib/goes/engine";
import { fmtDate } from "@/lib/goes/format";
import { ComboChart } from "./ComboChart";
import { ChinaDestChart } from "./ChinaDestChart";
import { CountryFlag } from "./CountryFlag";

export function SlideView({
  engine,
  slide,
  end,
  cnLabel = "CN 72251100 + 72261100",
}: {
  engine: Engine;
  slide: SlideDef;
  end: string;
  cnLabel?: string;
}) {
  const h = slideHeadline(engine, slide, end);
  const origin = slide.partner === EXTRA_EU ? "All origins" : COUNTRY_NAMES[slide.partner];
  const dest = slide.reporter === "EU" ? "EU-27" : COUNTRY_NAMES[slide.reporter];
  return (
    <article className="rounded-md border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Slide {slide.n} · {slide.subtitle}</div>
          <h3 className="mt-1 text-lg font-semibold leading-snug text-headline">{h.headline}</h3>
        </div>
        <div className="shrink-0 text-right text-xs text-muted-foreground">
          <div className="inline-flex items-center justify-end gap-2">
            <CountryFlag code={slide.partner} size="lg" />
            <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <CountryFlag code={slide.reporter} size="lg" />
          </div>
          <div className="mt-1.5">{origin} → {dest}</div>
        </div>
      </div>
      <div className="mt-4">
        {slide.kind === "china-dest" ? <ChinaDestChart data={engine.chinaDestinations(end)} /> : <ComboChart data={engine.series(slide.reporter, slide.partner, end)} />}
      </div>
      {h.facts.length > 0 && (
        <ul className="mt-3 grid gap-1 text-sm text-foreground sm:grid-cols-2">
          {h.facts.map((f) => <li key={f} className="before:mr-2 before:text-primary before:content-['▪']">{f}</li>)}
        </ul>
      )}
      <footer className="mt-4 flex flex-wrap justify-between gap-2 border-t pt-2 text-[11px] text-muted-foreground">
        <span>Source: Eurostat Comext DS-045409 · {cnLabel} · Imports only · Reporting period to {monthLong(end)}</span>
        <span>Extracted {fmtDate(engine.ds.extractedAt)}</span>
      </footer>
    </article>
  );
}
