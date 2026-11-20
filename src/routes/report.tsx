import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { SlideView } from "@/components/goes/SlideView";
import { Button } from "@/components/ui/button";
import { SLIDES } from "@/lib/goes/engine";
import { addReport } from "@/lib/goes/use-goes";
import { pageHead } from "@/lib/goes/meta";

export const Route = createFileRoute("/report")({
  head: () => pageHead("Monthly Report Generator", "Generate the 13-slide EU GOES import report as PowerPoint, PDF and Excel."),
  component: Report,
});

function Report() {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <PageHeader title="Monthly Report Generator" description="Preview the 13 slides below, then export. Choose the reporting month in the top bar." />
      <WithData>
        {(e, end) => (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <Button size="lg" disabled={busy} onClick={async () => {
                setBusy(true);
                try {
                  const x = await import("@/lib/goes/exports");
                  const base = x.fileBase(end);
                  x.download(await x.buildPptx(e, end), `${base}.pptx`);
                  x.download(await x.buildPdf(e, end), `${base}.pdf`);
                  addReport({ at: new Date().toISOString(), month: end, files: [`${base}.pptx`, `${base}.pdf`] });
                } finally { setBusy(false); }
              }}>GENERATE MONTHLY GOES IMPORT REPORT</Button>
              <Button size="lg" variant="outline" onClick={async () => {
                const x = await import("@/lib/goes/exports");
                x.download(await x.buildXlsx(e, end), `${x.fileBase(end)}.xlsx`);
              }}>Excel data export</Button>
            </div>
            {SLIDES.map((s) => <SlideView key={s.n} engine={e} slide={s} end={end} />)}
          </div>
        )}
      </WithData>
    </>
  );
}
