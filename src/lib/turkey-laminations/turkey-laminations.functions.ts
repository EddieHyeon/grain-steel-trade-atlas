import { createServerFn } from "@tanstack/react-start";
export const getTurkeyLaminations = createServerFn({method: "GET"}).handler(async () => {
  const mod = await import("./turkey-laminations.server");
  return mod.readTurkeyLaminations();
});
export const syncTurkeyLaminations = createServerFn({method: "POST"}).handler(async () => {
  const mod = await import("./turkey-laminations.server");
  return mod.refreshTurkeyLaminations();
});
