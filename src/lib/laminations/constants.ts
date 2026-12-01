import { ADJ, COUNTRY_NAMES, OTHER } from "@/lib/goes/constants";
import type { SlideDef } from "@/lib/goes/engine";

export const LAMINATION_CN = "85049013" as const;
export const LAMINATION_ORIGINS = ["TR", "CN", "AE", "JP", "CH", "IN", "SA", "KR"] as const;
export const LAMINATION_SECONDARY_ORIGINS = ["SA", "KR", OTHER] as const;

const euSlide = (n: number, p: string): SlideDef => ({
  n,
  kind: "combo",
  reporter: "EU",
  partner: p,
  title: `${COUNTRY_NAMES[p]}: EU Laminations & Cores imports`,
  subtitle: `Laminations & Cores import – CN ${LAMINATION_CN}, ${COUNTRY_NAMES[p]}`,
  subject: `${ADJ[p]} EU`,
});

export const LAMINATION_SLIDES: SlideDef[] = [
  euSlide(1, "TR"),
  euSlide(2, "CN"),
  euSlide(3, "AE"),
  euSlide(4, "JP"),
  euSlide(5, "CH"),
  euSlide(6, "IN"),
];