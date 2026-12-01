import { createServerFn } from "@tanstack/react-start";
import type { GoesDataset } from "@/lib/goes/types";

export const getLaminationsData = createServerFn({ method: "GET" }).handler(async (): Promise<GoesDataset> => {
  const mod = await import("./laminations.server");
  return mod.fetchLaminationsEurostat();
});