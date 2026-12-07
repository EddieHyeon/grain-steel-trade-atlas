import { createServerFn } from "@tanstack/react-start";
export const getTurkeyLaminations = createServerFn({method: "GET"}).handler(async () => {
  const mod = await import("./tuik-cn");
  return mod.buildTuikCnDataset();
});
export const syncTurkeyLaminations = createServerFn({method: "POST"}).handler(async () => {
  const mod = await import("./tuik-cn");
  return { dataset: mod.buildTuikCnDataset(), synced: [], rateLimited: false, unavailable: [] };
});
