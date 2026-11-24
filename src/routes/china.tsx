import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { SlideView } from "@/components/goes/SlideView";
import { CountryFlag } from "@/components/goes/CountryFlag";
import { SLIDES } from "@/lib/goes/engine";
import { CHINA_DESTS, COUNTRY_NAMES, OTHER } from "@/lib/goes/constants";
import { fmtNum } from "@/lib/goes/format";
import { pageHead } from "@/lib/goes/meta";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/china")({
  head: () => pageHead("China Destination Analysis", "Chinese GOES imports by EU destination country and Italy's share of EU imports from China."),
  component: China,
});

function China() {
  return (
    <>
      <PageHeader title="China Destination Analysis" description="Slide 3: Chinese GOES imports reported by each EU member state. Italy share = Italy's imports from China ÷ EU-27 imports from China." />
      <WithData>
        {(e, end) => {
          const rows = e.chinaDestinations(end);
          const keys = [...CHINA_DESTS, OTHER];
          return (
            <div className="space-y-6">
              <SlideView engine={e} slide={SLIDES[2]!} end={end} />
              <div className="overflow-x-auto rounded-md border bg-card">
                <Table>
                  <TableHeader><TableRow><TableHead>Destination</TableHead>{rows.map((r) => <TableHead key={String(r["label"])} className="text-right whitespace-nowrap">{String(r["label"])}</TableHead>)}</TableRow></TableHeader>
                  <TableBody className="tabular text-xs">
                    {keys.map((k) => (
                      <TableRow key={k}>
                        <TableCell className="whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            {k !== OTHER && <CountryFlag code={k} size="sm" />}
                            <span>{k === OTHER ? "Other EU" : COUNTRY_NAMES[k]}</span>
                          </span>
                        </TableCell>
                        {rows.map((r) => <TableCell key={String(r["label"])} className="text-right">{fmtNum(r[k] as number | null)}</TableCell>)}</TableRow>
                    ))}
                    <TableRow className="font-semibold"><TableCell>Total member states</TableCell>{rows.map((r) => <TableCell key={String(r["label"])} className="text-right">{fmtNum(r["total"] as number)}</TableCell>)}</TableRow>
                    <TableRow className="text-unit-value"><TableCell>Italy share</TableCell>{rows.map((r) => <TableCell key={String(r["label"])} className="text-right">{r["italyShare"] == null ? "–" : `${(r["italyShare"] as number).toFixed(1)}%`}</TableCell>)}</TableRow>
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
