import { describe, expect, it } from "vitest";
import { Engine, unitValue, headline } from "@/lib/goes/engine";
import type { GoesDataset } from "@/lib/goes/types";

const ds: GoesDataset = {
  periods: ["2025-01", "2025-02"], latestPeriod: "2025-02", eurostatUpdated: null, extractedAt: "", sourceUrl: "",
  obs: [
    { reporter: "EU", partner: "JP", product: "72251100", period: "2025-01", kg: 1_000_000, eur: 3_000_000 },
    { reporter: "EU", partner: "JP", product: "72261100", period: "2025-01", kg: 1_000_000, eur: 1_000_000 },
    { reporter: "EU", partner: "JP", product: "72251100", period: "2025-02", kg: 500_000, eur: 1_500_000 },
  ],
};

describe("GOES engine", () => {
  it("converts kg to tonnes and combines both CN codes", () => {
    expect(new Engine(ds).cell("EU", "JP", "2025-01")!.kg! / 1000).toBe(2000);
  });
  it("uses a weighted unit value, not an average of unit values", () => {
    // 4,000,000 EUR / 2,000 t = 2,000 EUR/t (simple avg of 3000 and 1000 would also be 2000; use annual)
    const year = new Engine(ds).annual("EU", "JP", "2025-02")[0]!;
    expect(year.annualTonnes).toBe(2500);
    expect(year.uv).toBe(5_500_000 / 2500);
  });
  it("divides YTD quantity by the reporting cutoff month", () => {
    const year = new Engine(ds).annual("EU", "JP", "2025-02")[0];
    expect(year?.tonnes).toBe(1250);
    expect(year?.averageMonths).toBe(2);
  });
  it("divides CY26 January–September quantity by 9, not 12", () => {
    const e = new Engine({ ...ds, periods: ["2025-01", "2026-01", "2026-09"], latestPeriod: "2026-09", obs: [
      { reporter: "EU", partner: "CN", product: "72251100", period: "2026-01", kg: 9_000_000, eur: 18_000_000 },
      { reporter: "IT", partner: "CN", product: "72251100", period: "2026-01", kg: 4_500_000, eur: 9_000_000 },
    ] });
    const year = e.series("EU", "CN", "2026-09").find((p) => p.period === "2026");
    expect(year?.tonnes).toBe(1000);
    expect(year?.annualTonnes).toBe(9000);
    expect(year?.averageMonths).toBe(9);
    expect(year?.uv).toBe(2000);
    expect(e.chinaDestinations("2026-09").find((r) => r["label"] === "CY26 YTD")?.["IT"]).toBe(500);
    expect(e.annual("EU", "CN", "2026-10").find((p) => p.period === "2026")?.tonnes).toBe(900);
  });
  it("keeps completed years divided by 12", () => {
    const e = new Engine(ds);
    expect(e.annual("EU", "JP", "2026-09").find((p) => p.period === "2025")?.tonnes).toBeCloseTo(2500 / 12);
    expect(e.annual("EU", "JP", "2025-12")[0]?.tonnes).toBeCloseTo(2500 / 12);
  });
  it("does not compute unit value without quantity", () => {
    expect(unitValue(100, 0)).toBeNull();
    expect(unitValue(100, null)).toBeNull();
  });
  it("keeps missing months as null, not zero", () => {
    expect(new Engine(ds).cell("EU", "CN", "2025-01")).toBeNull();
  });
  it("filters by single CN code", () => {
    expect(new Engine(ds, "72261100").cell("EU", "JP", "2025-01")!.kg).toBe(1_000_000);
  });
  it("labels incomplete current year as YTD", () => {
    expect(new Engine(ds).annual("EU", "JP", "2025-02")[0]!.label).toBe("CY25 YTD");
  });
  it("computes month-on-month change", () => {
    const s = new Engine(ds).stats("EU", "JP", "2025-02");
    expect(s.mom).toBe(-75);
    expect(headline("Japanese", "into the EU", s).headline).toContain("declined sharply");
  });
});
