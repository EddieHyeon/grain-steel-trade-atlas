import { z } from "zod";
export const filterSchema = z.object({ from:z.string().default("2020-01"), to:z.string().default(""), exp:z.string().default("all"), dest:z.string().default("all"), hs:z.string().default("all"), port:z.string().default("all") });
export type Filters = { from:string; to:string; exp:string; dest:string; hs:string; port?:string };
export type AggGroup = "month" | "year" | "destination" | "hs" | "total";
export type AggRow = {grp:string;exporter:string;tonnes:number|null;value_usd:number|null;value_local:number|null;currency:string|null;uv_usd:number|null;uv_local:number|null;n:number;matched_usd?:number|null;matched_tonnes?:number|null;data_source?:string};
