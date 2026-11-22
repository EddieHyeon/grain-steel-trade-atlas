import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Download } from "lucide-react";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { runValidation, type Check } from "@/lib/goes/validation";
import { COUNTRY_NAMES } from "@/lib/goes/constants";
import { fmtDate, fmtNum } from "@/lib/goes/format";
import { monthLong } from "@/lib/goes/engine";
import { useDatabaseHistory } from "@/lib/goes/use-goes";
import { pageHead } from "@/lib/goes/meta";
import type { DatabaseHistory } from "@/lib/goes/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/validation")({
  head: () => pageHead("Data Validation", "Row-by-row inspector for missing, duplicate, confidential and inconsistent Eurostat GOES import observations."),
  component: ValidationPage,
});

const PAGE = 50;

function ValidationPage() {
  const { data: history } = useDatabaseHistory();
  return (
    <>
      <PageHeader title="Data Validation" description="Figures are shown exactly as published; nothing is adjusted to force reconciliation. Open a check to inspect the flagged rows." />
      <WithData>
        {(e, end) => (
          <div className="space-y-8">
            <Inspector checks={runValidation(e, end, history?.revisions ?? [])} />
            {history && <ExtractionLogSection history={history} />}
          </div>
        )}
      </WithData>
    </>
  );
}

function ExtractionLogSection({ history }: { history: DatabaseHistory }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-headline">Stored Database & Extraction Log</h2>
          <p className="text-sm text-muted-foreground">Persistent Eurostat snapshots and extraction history shared across your team.</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span>Raw rows: <strong className="text-foreground tabular-nums">{fmtNum(history.counts.raw)}</strong></span>
          <span>Cleaned rows: <strong className="text-foreground tabular-nums">{fmtNum(history.counts.cleaned)}</strong></span>
          <span>Monthly summaries: <strong className="text-foreground tabular-nums">{fmtNum(history.counts.summary)}</strong></span>
        </div>
      </div>
      <div className="overflow-x-auto rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Extracted at</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Latest month</TableHead>
              <TableHead>Eurostat update</TableHead>
              <TableHead className="text-right">Rows saved</TableHead>
              <TableHead className="text-right">Revisions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.refreshes.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-nowrap tabular-nums">{fmtDate(r.completedAt ?? r.startedAt)}</TableCell>
                <TableCell className="capitalize">{r.triggerSource}</TableCell>
                <TableCell><Badge variant={r.status === "error" ? "destructive" : r.status === "success" ? "secondary" : "outline"}>{r.status}</Badge></TableCell>
                <TableCell>{r.latestPeriod ? monthLong(r.latestPeriod) : "—"}</TableCell>
                <TableCell className="whitespace-nowrap">{fmtDate(r.eurostatUpdated)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtNum(r.cleanedRowsCount)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtNum(r.revisionsCount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function Inspector({ checks }: { checks: Check[] }) {
  const [status, setStatus] = useState<"all" | "warn" | "info" | "ok">("all");
  const visible = checks.filter((c) => status === "all" || c.status === status);
  const count = (s: string) => checks.filter((c) => c.status === s).length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "warn", "info", "ok"] as const).map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)}>
            {s === "all" ? `All (${checks.length})` : s === "warn" ? `Warnings (${count("warn")})` : s === "info" ? `Info (${count("info")})` : `Passed (${count("ok")})`}
          </Button>
        ))}
      </div>
      {visible.map((c) => <CheckPanel key={c.name} c={c} />)}
    </div>
  );
}

const display = (col: string, v: string) =>
  /Origin|Partner|Reporter/.test(col) && COUNTRY_NAMES[v] ? `${COUNTRY_NAMES[v]} (${v})` : v === "null" ? "missing" : v;

function CheckPanel({ c }: { c: Check }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ i: number; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const rows = useMemo(() => {
    const ql = q.trim().toLowerCase();
    let r = ql ? c.rows.filter((row) => row.some((v, i) => display(c.columns[i] ?? "", v).toLowerCase().includes(ql))) : c.rows;
    if (sort) {
      r = [...r].sort((a, b) => {
        const x = a[sort.i] ?? "", y = b[sort.i] ?? "";
        const nx = parseFloat(x), ny = parseFloat(y);
        return (!isNaN(nx) && !isNaN(ny) ? nx - ny : x.localeCompare(y)) * sort.dir;
      });
    }
    return r;
  }, [c, q, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const shown = rows.slice(page * PAGE, page * PAGE + PAGE);
  const csv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const text = [c.columns, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    a.download = `validation_${c.name.replace(/[^a-z0-9]+/gi, "_")}.csv`;
    a.click();
  };
  const badge = c.status === "warn" ? "destructive" : c.status === "ok" ? "secondary" : "outline";
  return (
    <div className="rounded-md border bg-card">
      <button className="flex w-full items-start gap-3 p-4 text-left" onClick={() => setOpen(!open)} disabled={!c.rows.length}>
        {c.rows.length ? (open ? <ChevronDown className="mt-0.5 h-4 w-4" /> : <ChevronRight className="mt-0.5 h-4 w-4" />) : <span className="w-4" />}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 font-semibold">
            {c.name}
            <Badge variant={badge}>{c.status === "warn" ? "Warning" : c.status === "ok" ? "Passed" : "Info"}</Badge>
            <span className="text-xs font-normal text-muted-foreground">{c.rows.length} flagged row{c.rows.length === 1 ? "" : "s"}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{c.detail}</p>
        </div>
      </button>
      {open && c.rows.length > 0 && (
        <div className="space-y-3 border-t p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Input className="max-w-xs" placeholder="Filter rows (country, month, code…)" value={q} onChange={(ev) => { setQ(ev.target.value); setPage(0); }} />
            <span className="text-sm text-muted-foreground">{rows.length} of {c.rows.length}</span>
            <Button size="sm" variant="outline" className="ml-auto" onClick={csv}><Download className="mr-1 h-4 w-4" />CSV</Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {c.columns.map((col, i) => (
                    <TableHead key={col} className="cursor-pointer select-none whitespace-nowrap" onClick={() => setSort(sort?.i === i ? { i, dir: sort.dir === 1 ? -1 : 1 } : { i, dir: 1 })}>
                      {col}{sort?.i === i ? (sort.dir === 1 ? " ▲" : " ▼") : ""}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((r, ri) => (
                  <TableRow key={ri}>
                    {r.map((v, i) => <TableCell key={i} className={v === "null" ? "text-destructive" : "tabular-nums"}>{display(c.columns[i] ?? "", v)}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {pages > 1 && (
            <div className="flex items-center gap-2 text-sm">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
              <span>Page {page + 1} / {pages}</span>
              <Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
