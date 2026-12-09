import { describe, expect, it } from "vitest";
import { Engine } from "@/lib/goes/engine";
import { EXTRA_EU } from "@/lib/goes/constants";
import { buildSwissLaminationsDataset, swissLaminationsOrigins, SWISS_LAM_PRODUCT } from "@/lib/swiss-laminations/bazg";

describe("official Swiss-Impex laminations and cores imports", () => {
  const ds = buildSwissLaminationsDataset();
  const engine = new Engine(ds, "ALL", swissLaminationsOrigins(ds));

  it("covers 58 monthly periods through October 2026 under the single Swiss tariff line", () => {
    expect(ds.periods).toHaveLength(58);
    expect(ds.periods[0]).toBe("2022-01");
    expect(ds.latestPeriod).toBe("2026-10");
    expect(new Set(ds.obs.map((r) => r.product))).toEqual(new Set([SWISS_LAM_PRODUCT]));
    expect(new Set(ds.obs.map((r) => r.reporter))).toEqual(new Set(["CH"]));
  });

  it("reports official tonnes and EUR without double counting the all-origins total", () => {
    const total = engine.annual("CH", EXTRA_EU, "2025-12").find((p) => p.period === "2025");
    expect(total?.annualTonnes).toBeCloseTo(10057.84, 2);
    expect(total?.eur).toBeCloseTo(157588739.87, 0);
    const italy = engine.annual("CH", "IT", "2025-12").find((p) => p.period === "2025");
    expect(italy?.annualTonnes).toBeCloseTo(5004.086, 2);
    const oct = engine.stats("CH", EXTRA_EU, "2026-10");
    expect(oct.tonnes).toBeCloseTo(1084.19, 2);
    expect(oct.uv).toBeCloseTo(17726063.04 / 1084.19, 0);
  });

  it("ranks Italy as the largest supplier", () => {
    expect(swissLaminationsOrigins(ds)[0]).toBe("IT");
  });

  it("uses ten reporting months for CY26 and 12 for completed years", () => {
    const years = engine.annual("CH", EXTRA_EU, "2026-10");
    expect(years.find((p) => p.period === "2026")?.averageMonths).toBe(10);
    expect(years.find((p) => p.period === "2025")?.averageMonths).toBe(12);
  });
});
