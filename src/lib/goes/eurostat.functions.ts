import { createServerFn } from "@tanstack/react-start";
import type { GoesDataset } from "./types";

type Cache = { at: number; data: GoesDataset };
let cache: Cache | undefined;
const TTL = 6 * 60 * 60 * 1000;

export const getGoesData = createServerFn({ method: "GET" })
  .inputValidator((input: { force?: boolean } | undefined) => ({ force: Boolean(input?.force) }))
  .handler(async ({ data }): Promise<GoesDataset> => {
    if (!data.force && cache && Date.now() - cache.at < TTL) return cache.data;
    const { fetchEurostat } = await import("./eurostat.server");
    const result = await fetchEurostat();
    cache = { at: Date.now(), data: result };
    return result;
  });
