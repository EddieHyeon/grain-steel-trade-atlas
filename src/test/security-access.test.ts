// Non-mutating live access regression checks. Run with bun --env-file=.env run test.
import { describe, expect, it } from "vitest";
import { requiredHistoryValue } from "@/lib/goes/history";
import { readFileSync } from "node:fs";

async function readPublic(relation: string, select = "*") {
  const url = process.env["VITE_SUPABASE_URL"];
  const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Public database test configuration is required.");
  return fetch(`${url}/rest/v1/${relation}?select=${encodeURIComponent(select)}`, {
    headers: { apikey: key },
  });
}

describe("selected database access boundaries", () => {
  for (const table of ["quota_retrieval_logs", "data_refresh_log", "data_revision_log", "report_history"]) {
    it(`denies anonymous access to full ${table}`, async () => {
      const response = await readPublic(table);
      expect([401, 403]).toContain(response.status);
    });
  }

  for (const [view, limit] of [
    ["public_refresh_history", 30],
    ["public_revision_history", 200],
    ["public_report_history", 50],
    ["public_quota_retrieval_status", 1],
  ] as const) {
    it(`limits ${view} to ${limit} safe entries`, async () => {
      const response = await readPublic(view);
      expect(response.status).toBe(200);
      const rows: Record<string, unknown>[] = await response.json();
      expect(rows.length).toBeLessThanOrEqual(limit);
      for (const row of rows) {
        expect(row).not.toHaveProperty("errors");
        expect(row).not.toHaveProperty("refresh_id");
        if (view === "public_refresh_history") {
          expect([null, "Refresh failed; previous verified figures retained."]).toContain(row["error_message"]);
        }
      }
    });
  }

  for (const table of ["quota_allocations", "quota_benchmark_settings", "swiss_impex_imports", "serbia_comtrade_imports", "turkey_comtrade_imports", "turkey_comtrade_laminations_imports"]) {
    it(`returns only explicitly published ${table}`, async () => {
      const response = await readPublic(table, "is_public");
      expect(response.status).toBe(200);
      const rows: { is_public: boolean }[] = await response.json();
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every((row) => row.is_public === true)).toBe(true);
      const url = process.env["VITE_SUPABASE_URL"];
      const key = process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
      if (!url || !key) throw new Error("Public database test configuration is required.");
      const hidden = await fetch(`${url}/rest/v1/${table}?select=is_public&is_public=eq.false`, { headers: { apikey: key } });
      expect(hidden.status).toBe(200);
      expect(await hidden.json()).toEqual([]);
    });
  }

  it("requires linked allocation publication in the snapshot access policy", () => {
    const migration = readFileSync("drizzle/migrations/0009_restrict_quota_snapshot_public_reads.sql", "utf8");
    expect(migration).toContain('DROP POLICY "public read quota snapshots"');
    expect(migration).toMatch(/FOR SELECT\s+TO anon, authenticated\s+USING\s*\(\s*EXISTS/);
    expect(migration).toContain("allocation.id = quota_snapshots.allocation_id");
    expect(migration).toContain("allocation.is_public = true");
  });

  it("returns quota snapshots only for published allocations", async () => {
    const allocationsResponse = await readPublic("quota_allocations", "id,is_public");
    expect(allocationsResponse.status).toBe(200);
    const allocations: { id: string; is_public: boolean }[] = await allocationsResponse.json();
    const publishedIds = new Set(allocations.filter((row) => row.is_public).map((row) => row.id));
    const snapshotsResponse = await readPublic("quota_snapshots", "allocation_id");
    expect(snapshotsResponse.status).toBe(200);
    const snapshots: { allocation_id: string }[] = await snapshotsResponse.json();
    expect(snapshots.length).toBeGreaterThan(0);
    for (const snapshot of snapshots) expect(publishedIds.has(snapshot.allocation_id)).toBe(true);
  });

  it("rejects missing required history fields instead of fabricating records", () => {
    expect(() => requiredHistoryValue(null)).toThrow("Stored history is unavailable.");
    expect(requiredHistoryValue(0)).toBe(0);
  });
});