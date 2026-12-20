import { describe, expect, it } from "vitest";
import type { AggRow } from "@/lib/exports/filters";
import { CHINA_OVERVIEW_SCOPE, chinaSeries, chinaStats, chinaTotal } from "@/components/exports/china-overview";

const row = (grp: string, tonnes: number | null, usd: number | null, exporter = "CN"): AggRow => ({ grp, exporter, tonnes, value_usd: usd, uv_usd: tonnes != null && tonnes > 0 && usd != null ? usd / tonnes : null, value_local: null, currency: "USD", uv_local: null, n: 1 });

describe("China export overview", () => {
  it("always requests China and excludes Korea and Japan from totals", () => {
    expect(CHINA_OVERVIEW_SCOPE).toEqual({ exp: "CN", forceExp: "CN" });
    expect(chinaTotal([row("2020-01", 10, 20000), row("2020-01", 90, 90000, "KR"), row("2020-01", 50, 50000, "JP")])).toEqual({ tonnes: 10, usd: 20000, uv: 2000 });
  });
  it("uses mass-weighted USD per tonne rather than a simple average", () => {
    expect(chinaTotal([row("2020-01", 10, 10000), row("2020-02", 30, 90000)]).uv).toBe(2500);
  });
  it("reaggregates only the tonnes matched to USD while retaining total volume", () => {
    const january = {...row("2026-01", 100, 10000), uv_usd:1000, matched_usd:10000, matched_tonnes:10};
    const february = {...row("2026-02", 10, 30000), matched_usd:30000, matched_tonnes:10};
    expect(chinaTotal([january, february])).toEqual({tonnes:110,usd:40000,uv:2000});
    expect(chinaTotal([{...january, matched_usd:null, matched_tonnes:null}]).uv).toBeNull();
  });
  it("compares the same YTD months and exact prior month/year", () => {
    const stats = chinaStats([row("2020-01", 10, 10000), row("2020-02", 20, 20000), row("2020-03", 100, 100000), row("2021-01", 20, 20000), row("2021-02", 40, 40000)], "2021-02");
    expect(stats.ytd).toBe(60);
    expect(stats.ytdChange).toBe(100);
    expect(stats.mom).toBe(100);
    expect(stats.yoy).toBe(100);
  });
  it("keeps absent observations null instead of zero", () => {
    expect(chinaStats([row("2020-01", 10, 10000)], "2020-02").tonnes).toBeNull();
    expect(chinaTotal([]).uv).toBeNull();
  });
  it("starts at January 2020, shows annual monthly averages and monthly observations separately", () => {
    const series = chinaSeries([row("2020-01", 10, 10000), row("2020-02", 30, 90000)], "2020-01", "2020-02");
    expect(series.map((p) => p.tonnes)).toEqual([20, 10, 30]);
    expect(series[0]).toMatchObject({ kind: "year", total: 40, months: 2, uv: 2500 });
  });
  it("does not average incomplete years as though absent months were zero", () => {
    const series = chinaSeries([row("2020-01", 10, 10000)], "2020-01", "2020-02");
    expect(series[0]?.tonnes).toBeNull();
    expect(series.at(-1)?.tonnes).toBeNull();
  });
});