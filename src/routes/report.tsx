import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { SlideView } from "@/components/goes/SlideView";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { monthLong, SLIDES } from "@/lib/goes/engine";
import { fmtDate } from "@/lib/goes/format";
import { useDatabaseHistory, useFilters, useRecordReport } from "@/lib/goes/use-goes";
import { pageHead } from "@/lib/goes/meta";

export const Route = createFileRoute("/report")({
  head: () => pageHead("Monthly Report Generator", "Generate the 13-slide EU GOES import report as PowerPoint, PDF and Excel."),
  component: Report,
});

function Report() {
  const [busy, setBusy] = useState(false);
  const { data: history } = useDatabaseHistory();
  const recordReport = useRecordReport();
  const filters = useFilters();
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
                  await recordReport({
                    reportingMonth: end,
                    cnFilter: filters.cn,
                    files: [`${base}.pptx`, `${base}.pdf`],
                    eurostatUpdated: e.ds.eurostatUpdated,
                    dataExtractedAt: e.ds.extractedAt,
                  });
                  toast.success(`Generated and logged ${monthLong(end)} report`);
                } catch (err) {
                  toast.error(`Export failed: ${(err as Error).message}`);
                } finally { setBusy(false); }
              }}>GENERATE MONTHLY GOES IMPORT REPORT</Button>
              <Button size="lg" variant="outline" onClick={async () => {
                try {
                  const x = await import("@/lib/goes/exports");
                  const file = `${x.fileBase(end)}.xlsx`;
                  x.download(await x.buildXlsx(e, end, history?.revisions ?? []), file);
                  await recordReport({
                    reportingMonth: end,
                    cnFilter: filters.cn,
                    files: [file],
                    eurostatUpdated: e.ds.eurostatUpdated,
                    dataExtractedAt: e.ds.extractedAt,
                  });
                  toast.success(`Exported and logged ${file}`);
                } catch (err) {
                  toast.error(`Excel export failed: ${(err as Error).message}`);
                }
              }}>Excel data export</Button>
            </div>
            {history && history.reports.length > 0 && (
              <div className="rounded-md border bg-card p-4">
                <h2 className="mb-3 text-sm font-semibold">Saved Report History</h2>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Generated</TableHead>
                        <TableHead>Reporting month</TableHead>
                        <TableHead>CN scope</TableHead>
                        <TableHead>Files</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.reports.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="whitespace-nowrap tabular-nums">{fmtDate(r.generatedAt)}</TableCell>
                          <TableCell>{monthLong(r.reportingMonth)}</TableCell>
                          <TableCell>{r.cnFilter === "ALL" ? "Both CN codes" : r.cnFilter}</TableCell>
                          <TableCell className="font-mono text-xs">{r.files.join(", ")}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="outline" onClick={() => filters.setMonth(r.reportingMonth)}>Load month</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
            {SLIDES.map((s) => <SlideView key={s.n} engine={e} slide={s} end={end} />)}
          </div>
        )}
      </WithData>
    </>
  );
}
