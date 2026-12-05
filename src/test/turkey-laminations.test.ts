import { describe, expect, it } from "vitest";
import { EXTRA_EU } from "@/lib/goes/constants";
import { Engine } from "@/lib/goes/engine";
import { buildTurkeyLaminationsDataset, availableOrigins, usdToEur, TR_LAM_PRODUCT } from "@/lib/turkey-laminations/constants";
const row=(partner: string, period: string, kg: number|null, eur: number|null, product="850490") => ({partner_code: partner, period, net_mass_kg: kg, statistical_value_eur: eur, product_code: product, source_updated_at: null});
describe("Türkiye transformer-parts imports", () => {
  it("keeps HS 850490 separate from GOES and EU CN codes", () => {
    const ds=buildTurkeyLaminationsDataset([row("CN","2026-02",1000,2000),row("CN","2026-02",9000,9000,"72251100"),row("CN","2026-02",8000,8000,"85049013")]);
    expect(TR_LAM_PRODUCT).toBe("850490"); expect(ds.obs).toHaveLength(1); expect(ds.obs[0]?.kg).toBe(1000);
  });
  it("uses World totals without double counting partner rows", () => {
    const ds=buildTurkeyLaminationsDataset([row(EXTRA_EU,"2026-02",10000,30000),row("CN","2026-02",5000,10000)]);
    const e=new Engine(ds,"850490",availableOrigins(ds));
    expect(e.stats("TR",EXTRA_EU,"2026-02").tonnes).toBe(10);
    expect(e.stats("TR",EXTRA_EU,"2026-02").uv).toBe(3000);
  });
  it("preserves missing weight rather than inventing zero", () => {
    const e=new Engine(buildTurkeyLaminationsDataset([row("CN","2026-02",null,10000)]),"850490");
    expect(e.stats("TR","CN","2026-02").tonnes).toBeNull(); expect(e.stats("TR","CN","2026-02").uv).toBeNull();
  });
  it("divides CY26 YTD by reporting months and completed years by 12", () => {
    const e=new Engine(buildTurkeyLaminationsDataset([row(EXTRA_EU,"2025-02",12000,24000),row(EXTRA_EU,"2026-02",8000,16000)]),"850490");
    const years=e.annual("TR",EXTRA_EU,"2026-02");
    expect(years.find(p=>p.period==="2025")?.tonnes).toBe(1);
    expect(years.find(p=>p.period==="2026")?.tonnes).toBe(4);
    expect(years.find(p=>p.period==="2026")?.uv).toBe(2000);
  });
  it("converts USD to EUR with the exact monthly ECB rate", () => {
    expect(usdToEur(1100,1.1)).toBe(1000); expect(usdToEur(null,1.1)).toBeNull(); expect(()=>usdToEur(1100,0)).toThrow();
  });
});
