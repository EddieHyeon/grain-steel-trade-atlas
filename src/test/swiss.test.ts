import { describe, expect, it } from "vitest";
import { EXTRA_EU, OTHER } from "@/lib/goes/constants";
import { Engine } from "@/lib/goes/engine";
import { buildSwissDataset, SWISS_ORIGINS, SWISS_REPORTER } from "@/lib/swiss/constants";

const SAMPLE_ROWS = [
  { partner_code: "JP", product_code: "72261100", period: "2025-01", net_mass_kg: 120000, statistical_value_eur: 480000, source_updated_at: "2026-11-11T00:00:00+01:00" },
  { partner_code: "CN", product_code: "72261100", period: "2026-10", net_mass_kg: 416404, statistical_value_eur: 410939.2, source_updated_at: "2026-11-11T00:00:00+01:00" },
  { partner_code: "FR", product_code: "72251100", period: "2026-10", net_mass_kg: 19406, statistical_value_eur: 14803.6, source_updated_at: "2026-11-11T00:00:00+01:00" },
  { partner_code: "FI", product_code: "72261100", period: "2026-10", net_mass_kg: 20000, statistical_value_eur: 50000, source_updated_at: "2026-11-11T00:00:00+01:00" },
];

describe("Swiss-Impex GOES dataset & engine integration", () => {
  it("synthesizes All origins totals and computes Other origins residual outside SWISS_ORIGINS", () => {
    const ds = buildSwissDataset(SAMPLE_ROWS);
    expect(ds.latestPeriod).toBe("2026-10");
    const e = new Engine(ds, "ALL", SWISS_ORIGINS);

    const allOct = e.cell(SWISS_REPORTER, EXTRA_EU, "2026-10");
    expect(allOct?.kg).toBeCloseTo(416404 + 19406 + 20000, 1);

    // FI is not in SWISS_ORIGINS, so it must appear cleanly under OTHER
    const otherOct = e.cell(SWISS_REPORTER, OTHER, "2026-10");
    expect(otherOct?.kg).toBeCloseTo(20000, 1);
    expect(otherOct?.eur).toBeCloseTo(50000, 1);
  });

  it("filters separately by 72251100 and 72261100 and applies YTD month denominator for 2026", () => {
    const ds = buildSwissDataset(SAMPLE_ROWS);
    const e7225 = new Engine(ds, "72251100", SWISS_ORIGINS);
    expect(e7225.cell(SWISS_REPORTER, EXTRA_EU, "2026-10")?.kg).toBeCloseTo(19406, 1);

    const eAll = new Engine(ds, "ALL", SWISS_ORIGINS);
    const annual = eAll.annual(SWISS_REPORTER, EXTRA_EU, "2026-10");
    const cy25 = annual.find((p) => p.period === "2025");
    const cy26 = annual.find((p) => p.period === "2026");
    // Completed year 2025 divides by 12; YTD Oct 2026 divides by 10
    expect(cy25?.averageMonths).toBe(12);
    expect(cy25?.tonnes).toBeCloseTo(120 / 12, 4);
    expect(cy26?.averageMonths).toBe(10);
    expect(cy26?.tonnes).toBeCloseTo((416.404 + 19.406 + 20) / 10, 4);
  });
});