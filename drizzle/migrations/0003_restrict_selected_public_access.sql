ALTER TABLE public.quota_allocations ADD COLUMN is_public boolean NOT NULL DEFAULT false;
UPDATE public.quota_allocations SET is_public = true WHERE source_url LIKE 'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?%' AND order_number IN ('09.0535','09.0536','09.0537','09.0538','09.0539','09.0540','09.0541','09.0542');
DROP POLICY "public read quota allocations" ON public.quota_allocations;
CREATE POLICY "Read explicitly published quota allocations" ON public.quota_allocations FOR SELECT TO anon, authenticated USING (is_public = true);
ALTER TABLE public.quota_benchmark_settings ADD COLUMN is_public boolean NOT NULL DEFAULT false;
UPDATE public.quota_benchmark_settings SET is_public = true WHERE id = true;
DROP POLICY "Public quota benchmark read" ON public.quota_benchmark_settings;
CREATE POLICY "Read explicitly published quota benchmark" ON public.quota_benchmark_settings FOR SELECT TO anon, authenticated USING (is_public = true);
DROP POLICY "public read quota logs" ON public.quota_retrieval_logs;
DROP POLICY "Public read access on data_refresh_log" ON public.data_refresh_log;
DROP POLICY "Public read access on data_revision_log" ON public.data_revision_log;
DROP POLICY "Public read access on report_history" ON public.report_history;
REVOKE ALL ON public.quota_retrieval_logs, public.data_refresh_log, public.data_revision_log, public.report_history FROM anon, authenticated;
GRANT ALL ON public.quota_retrieval_logs, public.data_refresh_log, public.data_revision_log, public.report_history TO service_role;
CREATE VIEW public.public_refresh_history WITH (security_barrier = true) AS
SELECT id, started_at, completed_at, trigger_source, status, latest_period, eurostat_updated, source_url, raw_rows_count, cleaned_rows_count, revisions_count, CASE WHEN status = 'error' THEN 'Refresh failed; previous verified figures retained.'::text ELSE NULL::text END AS error_message
FROM public.data_refresh_log ORDER BY started_at DESC, id DESC LIMIT 30;
CREATE VIEW public.public_revision_history WITH (security_barrier = true) AS
SELECT id, detected_at, reporter_code, partner_code, product_code, period, field, before_value, after_value
FROM public.data_revision_log ORDER BY detected_at DESC, id DESC LIMIT 200;
CREATE VIEW public.public_report_history WITH (security_barrier = true) AS
SELECT id, generated_at, reporting_month, cn_filter, files, eurostat_updated, data_extracted_at
FROM public.report_history ORDER BY generated_at DESC, id DESC LIMIT 50;
CREATE VIEW public.public_quota_retrieval_status WITH (security_barrier = true) AS
SELECT started_at, success_count, failure_count FROM public.quota_retrieval_logs ORDER BY started_at DESC, id DESC LIMIT 1;
REVOKE ALL ON public.public_refresh_history, public.public_revision_history, public.public_report_history, public.public_quota_retrieval_status FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_refresh_history, public.public_revision_history, public.public_report_history, public.public_quota_retrieval_status TO anon, authenticated;
GRANT ALL ON public.public_refresh_history, public.public_revision_history, public.public_report_history, public.public_quota_retrieval_status TO service_role;
COMMENT ON VIEW public.public_refresh_history IS 'Intentional owner-executed public projection: at most 30 entries; raw error_message never exposed. Base log remains service-only.';
COMMENT ON VIEW public.public_revision_history IS 'Intentional owner-executed public projection: at most 200 statistical corrections, excluding internal refresh linkage. Base log remains service-only.';
COMMENT ON VIEW public.public_report_history IS 'Intentional owner-executed public projection: at most 50 report metadata entries. Base log remains service-only.';
COMMENT ON VIEW public.public_quota_retrieval_status IS 'Intentional owner-executed public projection: latest aggregate counts only, no trigger, errors or identifiers. Base log remains service-only.';