CREATE TABLE public.quota_benchmark_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id),
 period_start date NOT NULL DEFAULT '2026-09-25',
 period_end date NOT NULL DEFAULT '2027-02-26',
 reference_period_days integer NOT NULL DEFAULT 155 CHECK (reference_period_days > 0)
);
GRANT SELECT ON public.quota_benchmark_settings TO anon, authenticated;
GRANT ALL ON public.quota_benchmark_settings TO service_role;
ALTER TABLE public.quota_benchmark_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public quota benchmark read" ON public.quota_benchmark_settings FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.quota_benchmark_settings (id) VALUES (true);