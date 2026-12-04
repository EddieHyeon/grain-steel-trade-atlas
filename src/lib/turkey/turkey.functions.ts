import { createServerFn } from "@tanstack/react-start";
import type { GoesDataset } from "@/lib/goes/types";
import type { TurkeySyncResult } from "./turkey.server";

export const getTurkeyGoesData = createServerFn({ method: "GET" }).handler(async (): Promise<GoesDataset> => {
  const mod = await import("./turkey.server");
  return mod.readTurkeyGoesDataset();
});

export const syncTurkeyGoesData = createServerFn({ method: "POST" })
  .inputValidator((data?: { periods?: string[] }) => data ?? {})
  .handler(async ({ data }): Promise<TurkeySyncResult> => {
    const mod = await import("./turkey.server");
    return mod.syncTurkeyComtradeBatch(data.periods);
  });
