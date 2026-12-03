export const DATASET = "DS-045409";
export const API_BASE = "https://ec.europa.eu/eurostat/api/comext/dissemination/statistics/1.0/data";
export const PRODUCTS = ["72251100", "72261100"] as const;
export type ProductCode = (typeof PRODUCTS)[number];
export const PRODUCT_LABELS: Record<ProductCode, string> = {
  "72251100": "GOES, width ≥ 600 mm",
  "72261100": "GOES, width < 600 mm",
};
export const START_PERIOD = "2022-01";

export const EU_MEMBERS = [
  "AT","BE","BG","CY","CZ","DE","DK","EE","ES","FI","FR","GR","HR","HU",
  "IE","IT","LT","LU","LV","MT","NL","PL","PT","RO","SE","SI","SK",
] as const;
export const REPORTERS = ["EU", ...EU_MEMBERS] as const;

export const ORIGINS = ["JP","CN","KR","US","RU","BR","TR","IN"] as const;
export const EXTRA_EU = "EXT_EU27_2020";
export const OTHER = "OTHER";
export const PARTNERS = [...ORIGINS, EXTRA_EU] as const;

export const COUNTRY_NAMES: Record<string, string> = {
  EU: "EU-27", JP: "Japan", CN: "China", KR: "South Korea", US: "USA", RU: "Russia",
  BR: "Brazil", TR: "Türkiye", IN: "India", [EXTRA_EU]: "All origins (extra-EU)", OTHER: "Other origins",
  AE: "United Arab Emirates", CH: "Switzerland", SA: "Saudi Arabia",
  RS: "Serbia",
  AT: "Austria", BE: "Belgium", BG: "Bulgaria", CY: "Cyprus", CZ: "Czech Republic", DE: "Germany",
  DK: "Denmark", EE: "Estonia", ES: "Spain", FI: "Finland", FR: "France", GR: "Greece", HR: "Croatia",
  HU: "Hungary", IE: "Ireland", IT: "Italy", LT: "Lithuania", LU: "Luxembourg", LV: "Latvia",
  MT: "Malta", NL: "Netherlands", PL: "Poland", PT: "Portugal", RO: "Romania", SE: "Sweden",
  SI: "Slovenia", SK: "Slovakia",
};
export const ADJ: Record<string, string> = {
  JP: "Japanese", CN: "Chinese", KR: "South Korean", US: "US", RU: "Russian", BR: "Brazilian",
  TR: "Turkish", IN: "Indian", AE: "UAE", CH: "Swiss", SA: "Saudi Arabian", RS: "Serbian", OTHER: "Other", [EXTRA_EU]: "Total",
};
export function flag(code: string): string {
  if (code === "EU") return "🇪🇺";
  if (code.length !== 2) return "🌐";
  const c = code === "GR" ? "GR" : code;
  return String.fromCodePoint(...[...c].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}
/** Slide 3 destination breakdown. */
export const CHINA_DESTS = ["IT","ES","DE","BE","CZ","SK","SI","AT","HR"] as const;
export const DEST_COLORS: Record<string, string> = {
  IT: "1F2A5A", ES: "3E64B3", DE: "7C9BD6", BE: "9AA5B1", CZ: "4E5D6C",
  SK: "B7C7E6", SI: "2E7D8C", AT: "8FB9A8", HR: "C9A227", OTHER: "D3D7DD",
};
export const ORIGIN_COLORS: Record<string, string> = {
  JP: "1F2A5A", CN: "D7262B", KR: "3E64B3", US: "6B7A8F", RU: "8C5A3C", BR: "2E8B57",
  TR: "C9A227", IN: "E07B39", OTHER: "B5BCC6",
};
export const NAVY = "1F2A5A";
export const RED = "D7262B";
export const BLUE = "2F5DA8";
