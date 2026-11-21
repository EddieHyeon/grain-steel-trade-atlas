import { createServerFn } from "@tanstack/react-start";
import type { DatabaseHistory, GoesDataset, ReportHistoryRecord } from "./types";

export const getGoesData = createServerFn({ method: "GET" })
  .inputValidator((input: { force?: boolean } | undefined) => ({ force: Boolean(input?.force) }))
  .handler(async ({ data }): Promise<GoesDataset> => {
    const db = await import("./eurostat-db.server");
    if (!data.force) {
      const stored = await db.readDatasetFromDb();
      if (stored) return stored;
      return (await db.syncEurostatToDb("initial")).dataset;
    }
    return (await db.syncEurostatToDb("manual")).dataset;
  });

export const refreshGoesData = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ dataset: GoesDataset; revisionsCount: number; refreshId: string }> => {
    const db = await import("./eurostat-db.server");
    return db.syncEurostatToDb("manual");
  },
);

export const getDatabaseHistory = createServerFn({ method: "GET" }).handler(async (): Promise<DatabaseHistory> => {
  const db = await import("./eurostat-db.server");
  return db.readDatabaseHistory();
});

export const recordReportHistory = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      reportingMonth: string;
      cnFilter: string;
      files: string[];
      eurostatUpdated: string | null;
      dataExtractedAt: string | null;
    }) => input,
  )
  .handler(async ({ data }): Promise<ReportHistoryRecord> => {
    const db = await import("./eurostat-db.server");
    return db.insertReportHistory(data);
  });
