import { describe, expect, it } from "vitest";
import { EXTRA_EU, OTHER } from "@/lib/goes/constants";
import { Engine } from "@/lib/goes/engine";
import type { GoesDataset } from "@/lib/goes/types";
import { LAMINATION_CN, LAMINATION_ORIGINS } from "@/lib/laminations/constants";
import { buildLaminationsUrl } from "@/lib/laminations/laminations.server";

describe("Laminations & Cores (CN 85049013)", () => {
  it("queries Eurostat Comext DS-045409 strictly for EU-27 imports of CN 85049013", () => {
    const url = new URL(buildLaminationsUrl());
    expect(url.pathname).toContain("/DS-045409");
    expect(url.searchParams.get("flow")).toBe("1");
    expect(url.searchParams.getAll("reporter")).toEqual(["EU"]);
    expect(url.searchParams.getAll("product")).toEqual([LAMINATION_CN]);
    expect(url.searchParams.getAll("partner")).toEqual([...LAMINATION_ORIGINS, "EXT_EU"]);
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
});