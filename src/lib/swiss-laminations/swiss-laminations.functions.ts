import { createServerFn } from "@tanstack/react-start";

export const getSwissLaminations = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./bazg");
  return mod.buildSwissLaminationsDataset();
});
