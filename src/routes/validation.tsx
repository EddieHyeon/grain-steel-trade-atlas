import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WithData } from "@/components/goes/PageState";
import { runValidation } from "@/lib/goes/validation";
import { pageHead } from "@/lib/goes/meta";

export const Route = createFileRoute("/validation")({
  head: () => pageHead("Data Validation", "Checks for missing, duplicate and confidential Eurostat GOES import observations."),
  component: () => (
    <>
      <PageHeader title="Data Validation" description="Figures are shown exactly as published; nothing is adjusted to force reconciliation." />
      <WithData>
        {(e, end) => (
          <div className="space-y-3">
            {runValidation(e, end).map((c) => (
              <div key={c.name} className="rounded-md border bg-card p-4">
                <div className="font-semibold">{c.status === "ok" ? "✓" : c.status === "warn" ? "⚠" : "ℹ"} {c.name}</div>
                <p className="mt-1 text-sm text-muted-foreground">{c.detail}</p>
              </div>
            ))}
          </div>
        )}
      </WithData>
    </>
  ),
});
