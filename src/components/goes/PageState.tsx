import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useGoes } from "@/lib/goes/use-goes";
import type { Engine } from "@/lib/goes/engine";

export function WithData({ children }: { children: (engine: Engine, end: string) => ReactNode }) {
  const { engine, end, isLoading, error, refetch } = useGoes();
  if (error) return (
    <div className="rounded-md border border-destructive/40 bg-destructive/5 p-6 text-sm">
      <p className="font-medium text-destructive">Eurostat data could not be retrieved.</p>
      <p className="mt-1 text-muted-foreground">{String((error as Error).message)}</p>
      <button className="mt-3 text-primary underline" onClick={() => refetch()}>Try again</button>
    </div>
  );
  if (isLoading || !engine || !end) return (
    <div className="flex items-center gap-3 rounded-md border bg-card p-10 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" /> Retrieving live import statistics from Eurostat Comext (DS-045409)…
    </div>
  );
  return <>{children(engine, end)}</>;
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-headline">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
