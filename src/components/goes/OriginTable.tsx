import { ORIGINS, OTHER, EXTRA_EU, COUNTRY_NAMES } from "@/lib/goes/constants";
import { type Engine, monthLong } from "@/lib/goes/engine";
import { fmtNum, fmtPct } from "@/lib/goes/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CountryFlag } from "./CountryFlag";

export function OriginTable({
  engine,
  end,
  reporter = "EU",
  origins = ORIGINS,
}: {
  engine: Engine;
  end: string;
  reporter?: string;
  origins?: readonly string[];
}) {
  const rows = [...origins, OTHER, EXTRA_EU].map((p) => {
    const s = engine.stats(reporter, p, end);
    return { p, s, share: p === EXTRA_EU ? 100 : engine.share(reporter, p, end) };
  });
  const sorted = [...rows.filter((r) => r.p !== EXTRA_EU).sort((a, b) => (b.s.ytd ?? 0) - (a.s.ytd ?? 0)), rows.find((r) => r.p === EXTRA_EU)!];
  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Origin</TableHead>
            <TableHead className="text-right">{monthLong(end)} (t)</TableHead>
            <TableHead className="text-right">m/m</TableHead>
            <TableHead className="text-right">y/y</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">EUR/t</TableHead>
            <TableHead className="text-right">YTD (t)</TableHead>
            <TableHead className="text-right">YTD EUR/t</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="tabular">
          {sorted.map(({ p, s, share }) => (
            <TableRow key={p} className={p === EXTRA_EU ? "font-semibold" : ""}>
              <TableCell>
                <span className="inline-flex items-center gap-2">
                  {p !== EXTRA_EU && p !== OTHER && <CountryFlag code={p} size="sm" />}
                  <span>{p === EXTRA_EU ? "Total extra-EU" : COUNTRY_NAMES[p]}</span>
                </span>
              </TableCell>
              <TableCell className="text-right">{fmtNum(s.tonnes)}</TableCell>
              <TableCell className="text-right">{fmtPct(s.mom)}</TableCell>
              <TableCell className="text-right">{fmtPct(s.yoy)}</TableCell>
              <TableCell className="text-right">{share == null ? "–" : `${share.toFixed(1)}%`}</TableCell>
              <TableCell className="text-right">{fmtNum(s.uv)}</TableCell>
              <TableCell className="text-right">{fmtNum(s.ytd)}</TableCell>
              <TableCell className="text-right">{fmtNum(s.ytdUv)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">n.r. = no observation reported by Eurostat (not treated as zero). "Other origins" = extra-EU total minus listed origins; confidential trade is not allocated to any country.</p>
    </div>
  );
}
