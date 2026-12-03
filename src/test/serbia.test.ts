import { describe, expect, it } from "vitest";
import { EXTRA_EU, OTHER } from "@/lib/goes/constants";
import { Engine } from "@/lib/goes/engine";
import { buildSerbiaDataset, SERBIA_ORIGINS, SERBIA_REPORTER } from "@/lib/serbia/constants";

const SAMPLE_ROWS = [
  { partner_code: "CN", product_code: "72251100", period: "2024-05", net_mass_kg: 104952, statistical_value_eur: 185531.62, source_updated_at: "2026-12-03T10:00:00Z" },
  { partner_code: "CN", product_code: "72251100", period: "2026-02", net_mass_kg: 21424, statistical_value_eur: 30743.53, source_updated_at: "2026-12-03T10:00:00Z" },
  { partner_code: "TR", product_code: "72261100", period: "2026-02", net_mass_kg: 3134, statistical_value_eur: 7099.15, source_updated_at: "2026-12-03T10:00:00Z" },
  { partner_code: "AT", product_code: "72261100", period: "2026-02", net_mass_kg: 5000, statistical_value_eur: 15000, source_updated_at: "2026-12-03T10:00:00Z" },
];

describe("Serbia UN Comtrade GOES dataset & engine integration", () => {
  it("synthesizes All origins totals and computes Other origins residual outside SERBIA_ORIGINS", () => {
    const ds = buildSerbiaDataset(SAMPLE_ROWS);
    expect(ds.latestPeriod).toBe("2026-02");
    const e = new Engine(ds, "ALL", SERBIA_ORIGINS);

    const allFeb = e.cell(SERBIA_REPORTER, EXTRA_EU, "2026-02");
    expect(allFeb?.kg).toBeCloseTo(21424 + 3134 + 5000, 1);

    // AT is not in SERBIA_ORIGINS, so it must appear cleanly under OTHER
    const otherFeb = e.cell(SERBIA_REPORTER, OTHER, "2026-02");
    expect(otherFeb?.kg).toBeCloseTo(5000, 1);
    expect(otherFeb?.eur).toBeCloseTo(15000, 1);
  });

  it("filters separately by 72251100 and 72261100 and applies YTD month denominator for 2026", () => {
    const ds = buildSerbiaDataset(SAMPLE_ROWS);
    const e7225 = new Engine(ds, "72251100", SERBIA_ORIGINS);
    expect(e7225.cell(SERBIA_REPORTER, EXTRA_EU, "2026-02")?.kg).toBeCloseTo(21424, 1);

    const eAll = new Engine(ds, "ALL", SERBIA_ORIGINS);
    const annual = eAll.annual(SERBIA_REPORTER, EXTRA_EU, "2026-02");
    const cy24 = annual.find((p) => p.period === "2024");
    const cy26 = annual.find((p) => p.period === "2026");
    // Completed year 2024 divides by 12; YTD Feb 2026 divides by 2
    expect(cy24?.averageMonths).toBe(12);
    expect(cy24?.tonnes).toBeCloseTo(104.952 / 12, 4);
    expect(cy26?.averageMonths).toBe(2);
    expect(cy26?.tonnes).toBeCloseTo((21.424 + 3.134 + 5) / 2, 4);
  });
});