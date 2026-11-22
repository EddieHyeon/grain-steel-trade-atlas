CREATE TABLE public.quota_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_type text NOT NULL,
  hs_cn_code text NOT NULL,
  origin_country text NOT NULL,
  order_number text NOT NULL UNIQUE,
  initial_quota_tonnes numeric NOT NULL,
  quota_start_date date NOT NULL DEFAULT '2026-09-25',
  quota_end_date date NOT NULL DEFAULT '2027-02-26',
  source_url text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.quota_allocations TO anon, authenticated;
GRANT ALL ON public.quota_allocations TO service_role;
ALTER TABLE public.quota_allocations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read quota allocations" ON public.quota_allocations FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.quota_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  allocation_id uuid NOT NULL REFERENCES public.quota_allocations(id) ON DELETE CASCADE,
  snapshot_date date NOT NULL,
  initial_official_tonnes numeric,
  utilized_tonnes numeric NOT NULL,
  remaining_tonnes numeric NOT NULL,
  utilization_percentage numeric NOT NULL,
  awaiting_allocation_tonnes numeric,
  official_update_date date,
  last_allocation_date date,
  exhaustion_date date,
  critical boolean,
  retrieval_timestamp timestamptz NOT NULL DEFAULT now(),
  source_status text NOT NULL,
  validation_notes text[] NOT NULL DEFAULT '{}',
  raw_source_data jsonb,
  UNIQUE (allocation_id, snapshot_date)
);
GRANT SELECT ON public.quota_snapshots TO anon, authenticated;
GRANT ALL ON public.quota_snapshots TO service_role;
ALTER TABLE public.quota_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read quota snapshots" ON public.quota_snapshots FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.quota_retrieval_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL DEFAULT now(),
  trigger text NOT NULL,
  success_count int NOT NULL DEFAULT 0,
  failure_count int NOT NULL DEFAULT 0,
  errors jsonb NOT NULL DEFAULT '[]'
);
GRANT SELECT ON public.quota_retrieval_logs TO anon, authenticated;
GRANT ALL ON public.quota_retrieval_logs TO service_role;
ALTER TABLE public.quota_retrieval_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read quota logs" ON public.quota_retrieval_logs FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.quota_allocations (product_type, hs_cn_code, origin_country, order_number, initial_quota_tonnes, source_url, sort_order) VALUES
('GOES','7225 11, 7226 11','China','09.0535',30693.68,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090535',1),
('GOES','7225 11, 7226 11','Japan','09.0536',23103.61,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090536',2),
('GOES','7225 11, 7226 11','South Korea','09.0537',4789.93,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090537',3),
('GOES','7225 11, 7226 11','Other countries','09.0538',5360.39,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090538',4),
('LAMINATIONS','8504 90 13','Türkiye','09.0539',14161.55,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090539',5),
('LAMINATIONS','8504 90 13','China','09.0540',4241.07,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090540',6),
('LAMINATIONS','8504 90 13','UAE','09.0541',2704.99,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090541',7),
('LAMINATIONS','8504 90 13','Other countries','09.0542',2694.36,'https://ec.europa.eu/taxation_customs/dds2/taric/quota_tariff_details.jsp?Lang=en&StartDate=2026-09-25&Code=090542',8);