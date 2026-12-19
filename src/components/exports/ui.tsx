import type { ReactNode } from "react";
import { Database } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-semibold text-primary">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function Kpi({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "kr" | "jp" }) {
  return (
    <Card className="gap-1 rounded-md px-4 py-3 shadow-xs">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {tone && <span className={cn("size-2 rounded-full", tone === "kr" ? "bg-kr" : "bg-jp")} />}
        {label}
      </div>
      <div className="text-xl font-semibold tabular-nums text-primary">{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </Card>
  );
}

export function ChartCard({ title, subtitle, children, className, loading, empty, actions }: { title: string; subtitle?: string; children: ReactNode; className?: string; loading?: boolean; empty?: boolean; actions?: ReactNode }) {
  return (
    <Card className={cn("gap-3 rounded-md p-4 shadow-xs", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-primary">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {loading ? <Skeleton className="h-64 w-full" /> : empty ? <EmptyState compact /> : children}
    </Card>
  );
}

export function EmptyState({ compact, message }: { compact?: boolean; message?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-md border border-dashed bg-muted/40 text-center", compact ? "h-64 p-4" : "p-10")}>
      <Database className="mb-2 size-5 text-muted-foreground" />
      <p className="text-sm font-medium text-primary">No official data stored yet</p>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        {message ?? "Figures appear here once the official monthly export statistics have been retrieved. Export the figures from Go Steel Export Compass as CSV and upload them in this project’s chat."}
      </p>
    </div>
  );
}

export const KR_COLOR = "var(--primary)";
export const JP_COLOR = "var(--primary)";
export const AXIS = { fontSize: 11, fill: "var(--muted-foreground)" };
