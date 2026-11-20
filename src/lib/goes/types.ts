export interface Obs {
  reporter: string;
  partner: string;
  product: string;
  period: string; // YYYY-MM
  kg: number | null; // net mass (kg)
  eur: number | null; // statistical value (EUR)
}
export interface GoesDataset {
  obs: Obs[];
  periods: string[]; // all queried periods
  latestPeriod: string; // latest complete month with EU-27 data
  eurostatUpdated: string | null;
  extractedAt: string;
  sourceUrl: string;
}
