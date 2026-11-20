import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { SlideView } from "@/components/goes/SlideView";
import { OriginTable } from "@/components/goes/OriginTable";
import { SLIDES } from "@/lib/goes/engine";
import { pageHead } from "@/lib/goes/meta";

export const Route = createFileRoute("/italy")({
  head: () => pageHead("Italy Import Analysis", "Italian GOES imports in total and from Japan, China, South Korea, Russia and Brazil."),
  component: Italy,
});

function Italy() {
  return (
    <>
      <PageHeader title="Italy Import Analysis" description="Slides 8–13: GOES imports reported by Italy, total and by origin." />
      <WithData>
        {(e, end) => (
          <div className="space-y-6">
            <OriginTable engine={e} end={end} reporter="IT" />
            {SLIDES.filter((s) => s.reporter === "IT").map((s) => <SlideView key={s.n} engine={e} slide={s} end={end} />)}
          </div>
        )}
      </WithData>
    </>
  );
}
