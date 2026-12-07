import { describe, expect, it } from "vitest";
import { buildTuikCnDataset } from "@/lib/turkey-laminations/tuik-cn";
import { Engine } from "@/lib/goes/engine";
import { EXTRA_EU } from "@/lib/goes/constants";
describe("official TÜİK exact-code imports", () => {
  it("covers 58 monthly periods through October 2026 with no broader HS rows", () => {
    const ds = buildTuikCnDataset();
    expect(ds.periods).toHaveLength(58);
    expect(ds.periods[0]).toBe("2022-01");
    expect(ds.latestPeriod).toBe("2026-10");
    expect(new Set(ds.obs.map(r => r.product))).toEqual(new Set(["85049013", "85049017"]));
  });
  it("keeps direct official EUR and per-code totals separate", () => {
    const ds = buildTuikCnDataset();
    const cores = new Engine(ds, "85049013").annual("TR", EXTRA_EU, "2025-12").find(p => p.period === "2025");
    expect(cores?.annualTonnes).toBe(19339.269);
    expect(cores?.eur).toBe(51120667);
    const both = new Engine(ds).annual("TR", EXTRA_EU, "2025-12").find(p => p.period === "2025");
    expect(both?.annualTonnes).toBe(22142.77);
    expect(both?.eur).toBe(65344493);
  });
  it("uses ten reporting months for CY26 and 12 for completed years", () => {
    const years = new Engine(buildTuikCnDataset()).annual("TR", EXTRA_EU, "2026-10");
    expect(years.find(p => p.period === "2026")?.averageMonths).toBe(10);
    expect(years.find(p => p.period === "2025")?.averageMonths).toBe(12);
  });
});
