import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { GoesDataset } from "@/lib/goes/types";
import { buildSwissDataset, type SwissImportRow } from "./constants";

const PAGE_SIZE = 1000;

function createServerPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Database configuration is missing.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function readSwissGoesDataset(): Promise<GoesDataset> {
  const client = createServerPublicClient();
  const { count, error: countErr } = await client
    .from("swiss_impex_imports")
    .select("period", { count: "exact", head: true });
  if (countErr) throw new Error(`Failed to count Swiss-Impex observations: ${countErr.message}`);
  if (!count) throw new Error("No Swiss-Impex GOES observations found.");

  const rows: SwissImportRow[] = [];
  const pages = Math.ceil(count / PAGE_SIZE);
  for (let p = 0; p < pages; p++) {
    const { data, error } = await client
      .from("swiss_impex_imports")
      .select("partner_code, product_code, period, net_mass_kg, statistical_value_eur, source_updated_at")
      .order("period")
      .order("partner_code")
      .order("product_code")
      .range(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE - 1);
    if (error) throw new Error(`Failed to read Swiss-Impex observations: ${error.message}`);
    rows.push(...data);
  }
  return buildSwissDataset(rows);
}