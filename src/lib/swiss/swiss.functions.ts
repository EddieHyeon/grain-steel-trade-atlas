import { createServerFn } from "@tanstack/react-start";
import type { GoesDataset } from "@/lib/goes/types";

export const getSwissGoesData = createServerFn({ method: "GET" }).handler(async (): Promise<GoesDataset> => {
  const mod = await import("./swiss.server");
  return mod.readSwissGoesDataset();
});