import { describe, expect, it } from "vitest";
import { buildMonthlySummaryRows, buildPeriodRange, classifyDataStatus, detectRevisions, toCleanedRow } from "@/lib/goes/db-transform";
import type { Obs } from "@/lib/goes/types";

describe("GOES database transforms", () => {
  it("classifies missing mass, zero mass with value, missing value, zero, and reported rows", () => {
    expect(classifyDataStatus(null, 5000)).toBe("missing_mass");
    expect(classifyDataStatus(0, 5000)).toBe("zero_mass_with_value");
    expect(classifyDataStatus(2500, null)).toBe("missing_value");
    expect(classifyDataStatus(0, 0)).toBe("zero");
    expect(classifyDataStatus(12000, 30000)).toBe("reported");
  });

  it("computes tonnes and weighted unit value on cleaned rows, and omits unit value without positive mass", () => {
    const normal = toCleanedRow(
      { reporter: "EU", partner: "JP", product: "72251100", period: "2025-05", kg: 200_000, eur: 700_000 },
      { extractedAt: "2026-11-21T00:00:00Z", refreshId: "ref-1" },
    );
    expect(normal.tonnes).toBe(200);
    expect(normal.unit_value_eur_per_t).toBe(3500);
    expect(normal.data_status).toBe("reported");

    const zeroMass = toCleanedRow(
      { reporter: "EU", partner: "CN", product: "72261100", period: "2025-05", kg: 0, eur: 12_000 },
      { extractedAt: "2026-11-21T00:00:00Z", refreshId: "ref-1" },
    );
    expect(zeroMass.tonnes).toBe(0);
    expect(zeroMass.unit_value_eur_per_t).toBeNull();
    expect(zeroMass.data_status).toBe("zero_mass_with_value");
  });

  it("aggregates both CN codes into monthly summary with weighted average unit value", () => {
    const obs: Obs[] = [
      { reporter: "EU", partner: "JP", product: "72251100", period: "2025-06", kg: 300_000, eur: 900_000 }, // 3000 EUR/t
      { reporter: "EU", partner: "JP", product: "72261100", period: "2025-06", kg: 100_000, eur: 500_000 }, // 5000 EUR/t
    ];
    const summary = buildMonthlySummaryRows(obs, "2026-11-21T00:00:00Z");
    expect(summary).toHaveLength(1);
    expect(summary[0]!.total_tonnes).toBe(400);
    expect(summary[0]!.total_value_eur).toBe(1_400_000);
    expect(summary[0]!.weighted_unit_value_eur_per_t).toBe(3500); // not simple avg 4000
    expect(summary[0]!.cn_codes_reported).toBe(2);
  });

  it("detects historical kg and eur revisions while ignoring unchanged observations", () => {
    const prev: Obs[] = [
      { reporter: "EU", partner: "CN", product: "72251100", period: "2025-04", kg: 100_000, eur: 250_000 },
      { reporter: "EU", partner: "KR", product: "72251100", period: "2025-04", kg: 50_000, eur: 140_000 },
    ];
    const next: Obs[] = [
      { reporter: "EU", partner: "CN", product: "72251100", period: "2025-04", kg: 105_000, eur: 250_000 },
      { reporter: "EU", partner: "KR", product: "72251100", period: "2025-04", kg: 50_000, eur: 140_000 },
    ];
    const revs = detectRevisions(prev, next, "ref-2", "2026-11-21T10:00:00Z");
    expect(revs).toHaveLength(1);
    expect(revs[0]).toMatchObject({
      reporter_code: "EU",
      partner_code: "CN",
      product_code: "72251100",
      period: "2025-04",
      field: "kg",
      before_value: 100_000,
      after_value: 105_000,
    });
  });

  it("builds consecutive YYYY-MM period ranges inclusively", () => {
    expect(buildPeriodRange("2025-11", "2026-02")).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"]);
  });
});