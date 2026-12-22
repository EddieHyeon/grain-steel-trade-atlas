import { CountryFlag } from "@/components/goes/CountryFlag";
import type { ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { useFilters, useMeta } from "./data";

import { LAM_CODES } from "@/lib/exports/products";

export function LamFilterBar({ latest, ports }: { latest: string; ports: Array<{ name: string }> }) {
  const f = useFilters();
  const meta = useMeta();
  const navigate = useNavigate();
  const set = (patch: Record<string, string>) =>
    navigate({ to: ".", search: ((prev: Record<string, unknown>) => ({ ...prev, ...patch })) as never, replace: true });


  return (
    <div className="top-0 z-20 mb-5 flex flex-wrap items-end gap-3 border-b bg-background/95 py-3 backdrop-blur md:sticky">
      <Field label="From">
        <Input type="month" className="h-8 w-36 text-xs" value={f.from} min="2020-01" onChange={(e) => set({ from: e.target.value || "2020-01" })} />
      </Field>
      <Field label="To">
        <Input type="month" className="h-8 w-36 text-xs" value={f.to} placeholder={latest ?? ""} onChange={(e) => set({ to: e.target.value })} />
      </Field>
      {(
        <Field label="Exporter location (China)">
          <Select value={f.port ?? "all"} onValueChange={(v) => set({ port: v })}>
            <SelectTrigger className="h-8 w-52 text-xs" aria-label="Exporter location (China)"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-80">
              <SelectItem value="all">All exporter locations</SelectItem>
              {ports.map((p) => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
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
      <Field label="Commodity code">
        <Select value={f.hs} onValueChange={(v) => set({ hs: v })}>
          <SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All laminations & cores</SelectItem>
            {Object.keys(LAM_CODES).map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
      <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => set({ from: "2020-01", to: "", exp: "CN", dest: "all", hs: "all", port: "all" })}>
        <RotateCcw className="size-3.5" /> Reset
      </Button>
      <div className="ml-auto text-right text-[11px] text-muted-foreground">
        Latest month · China {latest || "—"}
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
