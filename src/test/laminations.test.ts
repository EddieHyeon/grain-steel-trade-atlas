import { describe, expect, it } from "vitest";
import { EXTRA_EU, OTHER, REPORTERS } from "@/lib/goes/constants";
import { Engine } from "@/lib/goes/engine";
import type { GoesDataset } from "@/lib/goes/types";
import { LAMINATION_CN, LAMINATION_ORIGINS, LAMINATION_PRODUCTS } from "@/lib/laminations/constants";
import { buildLaminationsUrl } from "@/lib/laminations/laminations.server";

describe("Laminations & Cores (CN 85049013 / 85049017)", () => {
  it("queries Eurostat Comext DS-045409 strictly for EU and member-state imports of CN 85049013 and 85049017", () => {
    const url = new URL(buildLaminationsUrl());
    expect(url.pathname).toContain("/DS-045409");
    expect(url.searchParams.get("flow")).toBe("1");
    expect(url.searchParams.getAll("reporter")).toEqual([...REPORTERS]);
    expect(url.searchParams.getAll("product")).toEqual([...LAMINATION_PRODUCTS]);
    expect(url.searchParams.getAll("partner")).toEqual([...LAMINATION_ORIGINS, EXTRA_EU, "EXT_EU"]);
  });

  it("computes Other origins by subtracting lamination origins rather than GOES origins", () => {
    const ds: GoesDataset = {
      periods: ["2026-01", "2026-09"],
      latestPeriod: "2026-09",
      eurostatUpdated: null,
      extractedAt: "",
      sourceUrl: "",
      obs: [
        { reporter: "EU", partner: EXTRA_EU, product: LAMINATION_CN, period: "2026-09", kg: 10_000_000, eur: 40_000_000 },
        { reporter: "EU", partner: "TR", product: LAMINATION_CN, period: "2026-09", kg: 5_000_000, eur: 18_000_000 },
        { reporter: "EU", partner: "AE", product: LAMINATION_CN, period: "2026-09", kg: 2_000_000, eur: 8_000_000 },
        { reporter: "EU", partner: "CH", product: LAMINATION_CN, period: "2026-09", kg: 1_000_000, eur: 5_000_000 },
        { reporter: "EU", partner: "SA", product: LAMINATION_CN, period: "2026-09", kg: 500_000, eur: 2_000_000 },
      ],
    };
    const engine = new Engine(ds, "ALL", LAMINATION_ORIGINS);
    const other = engine.cell("EU", OTHER, "2026-09");
    expect(other?.kg).toBe(1_500_000);
    expect(other?.eur).toBe(7_000_000);

    const cy26 = engine.annual("EU", "TR", "2026-09").find((p) => p.period === "2026");
    expect(cy26?.annualTonnes).toBe(5000);
    expect(cy26?.averageMonths).toBe(9);
    expect(cy26?.tonnes).toBeCloseTo(5000 / 9);
  });

  it("filters separately by CN 85049013, CN 85049017, or both combined", () => {
    const ds: GoesDataset = {
      periods: ["2026-09"],
      latestPeriod: "2026-09",
      eurostatUpdated: null,
      extractedAt: "",
      sourceUrl: "",
      obs: [
        { reporter: "EU", partner: "CN", product: "85049013", period: "2026-09", kg: 2_000_000, eur: 6_000_000 },
        { reporter: "EU", partner: "CN", product: "85049017", period: "2026-09", kg: 3_000_000, eur: 15_000_000 },
      ],
    };
    const only13 = new Engine(ds, "85049013", LAMINATION_ORIGINS).stats("EU", "CN", "2026-09");
    expect(only13.tonnes).toBe(2000);
    expect(only13.uv).toBe(3000);

    const only17 = new Engine(ds, "85049017", LAMINATION_ORIGINS).stats("EU", "CN", "2026-09");
    expect(only17.tonnes).toBe(3000);
    expect(only17.uv).toBe(5000);

    const combined = new Engine(ds, "ALL", LAMINATION_ORIGINS).stats("EU", "CN", "2026-09");
    expect(combined.tonnes).toBe(5000);
    expect(combined.uv).toBe(4200);
  });
});