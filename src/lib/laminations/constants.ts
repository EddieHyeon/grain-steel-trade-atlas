import { ADJ, COUNTRY_NAMES, OTHER } from "@/lib/goes/constants";
import type { SlideDef } from "@/lib/goes/engine";

export const LAMINATION_CN = "85049013" as const;
export const LAMINATION_PRODUCTS = ["85049013", "85049017"] as const;
export type LaminationCnFilter = "ALL" | (typeof LAMINATION_PRODUCTS)[number];
export const LAMINATION_ORIGINS = ["TR", "CN", "AE", "JP", "CH", "IN", "SA", "KR"] as const;
export const LAMINATION_SECONDARY_ORIGINS = ["SA", "KR", OTHER] as const;

export function laminationCnLabel(cn: LaminationCnFilter): string {
  return cn === "ALL" ? "CN 85049013 + 85049017" : `CN ${cn}`;
}

export function laminationProductTitle(cn: LaminationCnFilter): string {
  if (cn === "85049017") return "Transformer Parts";
  if (cn === "ALL") return "Laminations, Cores & Parts";
  return "Laminations & Cores";
}

export function laminationSlides(cn: LaminationCnFilter): SlideDef[] {
  const prod = laminationProductTitle(cn);
  const cnLabel = laminationCnLabel(cn);
  const euSlide = (n: number, p: string): SlideDef => ({
    n,
    kind: "combo",
    reporter: "EU",
    partner: p,
    title: `${COUNTRY_NAMES[p]}: EU ${prod} imports`,
    subtitle: `${prod} import – ${cnLabel}, ${COUNTRY_NAMES[p]}`,
    subject: `${ADJ[p]} EU`,
  });
  return [
    euSlide(1, "TR"),
    euSlide(2, "CN"),
    euSlide(3, "AE"),
    euSlide(4, "JP"),
    euSlide(5, "CH"),
    euSlide(6, "IN"),
  ];
}