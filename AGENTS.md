<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture Decisions

- **Annual comparison boundary:** Use the shared engine's year-month denominator for annual series and China destination quantities, carrying it on year points for tooltips so charts, tables, and exports stay consistent.

- **Quota monitoring boundary:** Keep TARIC quotas in a separate module and tables from Eurostat imports; public reads use RLS and a publishable server client, while a bounded server refresh validates fixed official sources before writing snapshots and audit logs. Quota utilization is not customs import volume.

- **Eurostat database persistence & write boundary:** Keep official observations and summaries public read-only; keep extraction, revision, report and quota retrieval base logs service-only, exposing bounded, explicitly projected public history views without raw error details so analytical history remains usable without exposing full operational records. Perform all writes exclusively inside TanStack Start `createServerFn` handlers via `supabaseAdmin` so browser clients cannot alter official statistics or audit logs.
- **Quota reference publication:** Require an explicit `is_public` flag for public quota allocation and benchmark reads; default new references to private so inserting future configuration does not automatically publish it. Snapshot SELECT policies must require a linked published allocation so private configuration cannot leak through its history.
- **Laminations & Cores product isolation:** Keep CN 85049013 / 85049017 trade retrieval and origin lists in a separate module (`src/lib/laminations/`) passing its origin list into the shared `Engine` so GOES tables, summaries, and "Other origins" residuals remain unpolluted.
- **Swiss-Impex GOES isolation:** Store official Swiss Customs (BAZG / Swiss-Impex) HS 7225.11 / 7226.11 import observations in `public.swiss_impex_imports` (server write-only; public reads gated on `is_public = true` with `DEFAULT false`) and transform them in `src/lib/swiss/` for the shared `Engine` so Eurostat EU-27 GOES tables and totals remain separate.
- **Serbia Comtrade GOES isolation:** Store official Serbian customs (UN Comtrade / RZS) HS 7225.11 / 7226.11 import observations in `public.serbia_comtrade_imports` (server write-only via `supabaseAdmin`; public reads gated on `is_public = true` with `DEFAULT false`; CIF USD converted to EUR with monthly ECB USD/EUR rates) and transform them in `src/lib/serbia/` for the shared `Engine`, keeping sync batches capped at 4 months per server invocation to stay within outbound concurrency and UN Comtrade rate limits.
- **Türkiye Comtrade GOES isolation:** Store official Turkish customs (TÜİK via UN Comtrade) HS 7225.11 / 7226.11 import observations in `public.turkey_comtrade_imports` (server write-only via `supabaseAdmin`; public reads gated on `is_public = true` with `DEFAULT false`; CIF USD converted to EUR with monthly ECB USD/EUR rates) and transform them in `src/lib/turkey/` for the shared `Engine`, keeping sync batches capped at 4 months per server invocation to stay within outbound concurrency and UN Comtrade rate limits.

- **Türkiye laminations isolation:** Serve verified official TÜİK CN exports from a versioned snapshot with direct EUR and kilogram measures and official per-code country totals; keep legacy six-digit Comtrade storage separate and never use it to refresh or infer eight-digit figures. New releases require a verified official export because no stable HTTP tariff-line API is available.
- **Swiss laminations isolation:** Serve official Swiss-Impex (BAZG) transformer-parts imports from a versioned snapshot in `src/lib/swiss-laminations/`, kept under the single Swiss tariff line and never split or relabelled as individual CN codes, because the Swiss tariff has no such subdivision and the archive is too large to parse per request.
- **Query SSR hydration:** Dehydrate and hydrate each request's QueryClient through the router so loader-prefetched observations match the first browser render.

- **Export intelligence isolation:** Keep copied Japan/China export UI and calculations in `src/components/exports/` and `src/lib/exports/`; use published-only `export_observations` and security-invoker aggregates, preserving USD and customs source scope without mixing exports into Eurostat imports. Source-project private records require a user-provided export, never cross-project credentials.

- **Japan Customs release boundary:** Keep reconciled official Japan export releases in published-only Cloud storage tables, loading one verified year per invocation; preserve native JPY and matched monthly ECB cross-rate USD values so slow external downloads do not block dashboard loading.
