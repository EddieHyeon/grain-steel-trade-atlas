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

export interface RevisionRecord {
  id: string;
  detectedAt: string;
  reporter: string;
  partner: string;
  product: string;
  period: string;
  field: "kg" | "eur";
  before: number | null;
  after: number | null;
}

export interface RefreshLogRecord {
  id: string;
  startedAt: string;
  completedAt: string | null;
  triggerSource: string;
  status: string;
  latestPeriod: string | null;
  eurostatUpdated: string | null;
  rawRowsCount: number;
  cleanedRowsCount: number;
  revisionsCount: number;
  errorMessage: string | null;
}

export interface ReportHistoryRecord {
  id: string;
  generatedAt: string;
  reportingMonth: string;
  cnFilter: string;
  files: string[];
  eurostatUpdated: string | null;
  dataExtractedAt: string | null;
}

export interface DatabaseHistory {
  refreshes: RefreshLogRecord[];
  revisions: RevisionRecord[];
  reports: ReportHistoryRecord[];
  counts: { raw: number; cleaned: number; summary: number };
}
