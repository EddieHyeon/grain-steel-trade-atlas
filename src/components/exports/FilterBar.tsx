import { CountryFlag } from "@/components/goes/CountryFlag";
import type { ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { useFilters, useJpPorts, useMeta } from "./data";
import { portLabel } from "@/lib/exports/jp-customs-ports";
import { HS_CODES } from "@/lib/exports/calculations";

export function FilterBar({ hideExporter, forceExporter, showPort }: { hideExporter?: boolean; forceExporter?: "KR" | "JP" | "CN"; showPort?: boolean }) {
  const f = useFilters();
  const ports = useJpPorts();
  const meta = useMeta();
  const navigate = useNavigate();
  const set = (patch: Record<string, string>) =>
    navigate({ to: ".", search: ((prev: Record<string, unknown>) => ({ ...prev, ...patch })) as never, replace: true });
  const latest = forceExporter ? meta.data?.latest[forceExporter] : [meta.data?.latest["KR"], meta.data?.latest["JP"], meta.data?.latest["CN"]].filter(Boolean).sort().at(-1);

  return (
    <div className="top-0 z-20 mb-5 flex flex-wrap items-end gap-3 border-b bg-background/95 py-3 backdrop-blur md:sticky">
      <Field label="From">
        <Input type="month" className="h-8 w-36 text-xs" value={f.from} min="2020-01" onChange={(e) => set({ from: e.target.value || "2020-01" })} />
      </Field>
      <Field label="To">
        <Input type="month" className="h-8 w-36 text-xs" value={f.to} placeholder={latest ?? ""} onChange={(e) => set({ to: e.target.value })} />
      </Field>
      {!hideExporter && (
        <Field label="Exporter">
          <Select value={f.exp} onValueChange={(v) => set({ exp: v })}>
            <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All exporters</SelectItem>
              <SelectItem value="KR">South Korea</SelectItem>
              <SelectItem value="JP">Japan</SelectItem>
              <SelectItem value="CN">China</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      )}
      {showPort && (
        <Field label="Port (Japan)">
          <Select value={f.port ?? "all"} onValueChange={(v) => set({ port: v })}>
            <SelectTrigger className="h-8 w-52 text-xs" aria-label="Port (Japan)"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-80">
              <SelectItem value="all">All ports</SelectItem>
              {(ports.data ?? []).map((p) => <SelectItem key={p.code} value={p.code}>{portLabel(p.code, p.name)}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      )}
      <Field label="Destination">
        <Select value={f.dest} onValueChange={(v) => set({ dest: v })}>
          <SelectTrigger className="h-8 w-48 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-80">
            <SelectItem value="all">All destinations</SelectItem>
            <SelectItem value="EU27">EU-27 aggregate</SelectItem>
            {(meta.data?.countries ?? []).map((c) => (
              <SelectItem key={c.iso2} value={c.iso2}><CountryFlag code={c.iso2} />{c.country_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Product">
        <Select value={f.hs} onValueChange={(v) => set({ hs: v })}>
          <SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All GOES</SelectItem>
            {HS_CODES.map((h) => <SelectItem key={h} value={h}>HS {h}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
      <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => set({ from: "2020-01", to: "", exp: forceExporter ?? "all", dest: "all", hs: "all", ...(showPort ? { port: "all" } : {}) })}>
        <RotateCcw className="size-3.5" /> Reset
      </Button>
      <div className="ml-auto text-right text-[11px] text-muted-foreground">
        {forceExporter ? `Latest month · ${forceExporter === "JP" ? "Japan" : forceExporter === "CN" ? "China" : "South Korea"} ${latest ?? "—"}` : <>Latest month · KR {meta.data?.latest["KR"] ?? "—"} · JP {meta.data?.latest["JP"] ?? "—"} · CN {meta.data?.latest["CN"] ?? "—"}</>}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
