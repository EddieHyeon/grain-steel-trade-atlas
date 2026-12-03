import { createServerFn } from "@tanstack/react-start";
import type { GoesDataset } from "@/lib/goes/types";
import type { SerbiaSyncResult } from "./serbia.server";

export const getSerbiaGoesData = createServerFn({ method: "GET" }).handler(async (): Promise<GoesDataset> => {
  const mod = await import("./serbia.server");
  return mod.readSerbiaGoesDataset();
});

export const syncSerbiaGoesData = createServerFn({ method: "POST" })
  .inputValidator((data?: { periods?: string[] }) => data ?? {})
  .handler(async ({ data }): Promise<SerbiaSyncResult> => {
    const mod = await import("./serbia.server");
    return mod.syncSerbiaComtradeBatch(data.periods);
  });