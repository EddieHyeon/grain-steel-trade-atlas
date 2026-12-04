import { describe, expect, it } from "vitest";
import { EXTRA_EU, OTHER } from "@/lib/goes/constants";
import { Engine } from "@/lib/goes/engine";
import { buildTurkeyDataset, TURKEY_ORIGINS, TURKEY_REPORTER } from "@/lib/turkey/constants";

const SAMPLE_ROWS = [
  { partner_code: "CN", product_code: "72251100", period: "2024-05", net_mass_kg: 592160, statistical_value_eur: 1472900.5, source_updated_at: "2026-12-04T10:00:00Z" },
  { partner_code: "CN", product_code: "72251100", period: "2026-02", net_mass_kg: 3856313, statistical_value_eur: 8210400.0, source_updated_at: "2026-12-04T10:00:00Z" },
  { partner_code: "JP", product_code: "72261100", period: "2026-02", net_mass_kg: 22286, statistical_value_eur: 31200.0, source_updated_at: "2026-12-04T10:00:00Z" },
  { partner_code: "AT", product_code: "72261100", period: "2026-02", net_mass_kg: 5000, statistical_value_eur: 15000, source_updated_at: "2026-12-04T10:00:00Z" },
];

describe("Türkiye TÜİK / UN Comtrade GOES dataset & engine integration", () => {
  it("synthesizes All origins totals and computes Other origins residual outside TURKEY_ORIGINS", () => {
    const ds = buildTurkeyDataset(SAMPLE_ROWS);
    expect(ds.latestPeriod).toBe("2026-02");
    const e = new Engine(ds, "ALL", TURKEY_ORIGINS);

    const allFeb = e.cell(TURKEY_REPORTER, EXTRA_EU, "2026-02");
    expect(allFeb?.kg).toBeCloseTo(3856313 + 22286 + 5000, 1);

    // AT is not in TURKEY_ORIGINS, so it must appear cleanly under OTHER
    const otherFeb = e.cell(TURKEY_REPORTER, OTHER, "2026-02");
    expect(otherFeb?.kg).toBeCloseTo(5000, 1);
    expect(otherFeb?.eur).toBeCloseTo(15000, 1);
  });

  it("filters separately by 72251100 and 72261100 and applies YTD month denominator for 2026", () => {
    const ds = buildTurkeyDataset(SAMPLE_ROWS);
    const e7225 = new Engine(ds, "72251100", TURKEY_ORIGINS);
    expect(e7225.cell(TURKEY_REPORTER, EXTRA_EU, "2026-02")?.kg).toBeCloseTo(3856313, 1);

    const eAll = new Engine(ds, "ALL", TURKEY_ORIGINS);
    const annual = eAll.annual(TURKEY_REPORTER, EXTRA_EU, "2026-02");
    const cy24 = annual.find((p) => p.period === "2024");
    const cy26 = annual.find((p) => p.period === "2026");
    // Completed year 2024 divides by 12; YTD Feb 2026 divides by 2
    expect(cy24?.averageMonths).toBe(12);
    expect(cy24?.tonnes).toBeCloseTo(592.16 / 12, 4);
    expect(cy26?.averageMonths).toBe(2);
    expect(cy26?.tonnes).toBeCloseTo((3856.313 + 22.286 + 5) / 2, 4);
  });
});
