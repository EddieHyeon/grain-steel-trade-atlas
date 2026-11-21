CREATE TABLE public.country_reference (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  adjective TEXT,
  role TEXT NOT NULL,
  is_china_destination BOOLEAN NOT NULL DEFAULT FALSE
);

GRANT SELECT ON public.country_reference TO anon, authenticated;
GRANT ALL ON public.country_reference TO service_role;
ALTER TABLE public.country_reference ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on country_reference"
  ON public.country_reference FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.product_reference (
  cn_code TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT NOT NULL,
  width_category TEXT NOT NULL
);

GRANT SELECT ON public.product_reference TO anon, authenticated;
GRANT ALL ON public.product_reference TO service_role;
ALTER TABLE public.product_reference ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on product_reference"
  ON public.product_reference FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.data_refresh_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  trigger_source TEXT NOT NULL DEFAULT 'manual',
  status TEXT NOT NULL DEFAULT 'running',
  latest_period TEXT,
  eurostat_updated TEXT,
  source_url TEXT,
  raw_rows_count INTEGER NOT NULL DEFAULT 0,
  cleaned_rows_count INTEGER NOT NULL DEFAULT 0,
  revisions_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

GRANT SELECT ON public.data_refresh_log TO anon, authenticated;
GRANT ALL ON public.data_refresh_log TO service_role;
ALTER TABLE public.data_refresh_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on data_refresh_log"
  ON public.data_refresh_log FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX idx_data_refresh_log_started_at ON public.data_refresh_log (started_at DESC);

CREATE TABLE public.eurostat_import_raw (
  reporter_code TEXT NOT NULL REFERENCES public.country_reference(code),
  partner_code TEXT NOT NULL REFERENCES public.country_reference(code),
  product_code TEXT NOT NULL REFERENCES public.product_reference(cn_code),
  period TEXT NOT NULL,
  dataset TEXT NOT NULL DEFAULT 'DS-045409',
  freq TEXT NOT NULL DEFAULT 'M',
  flow TEXT NOT NULL DEFAULT '1',
  quantity_in_100kg DOUBLE PRECISION,
  value_in_euros DOUBLE PRECISION,
  eurostat_updated TEXT,
  extracted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  refresh_id UUID REFERENCES public.data_refresh_log(id) ON DELETE SET NULL,
  PRIMARY KEY (reporter_code, partner_code, product_code, period)
);

GRANT SELECT ON public.eurostat_import_raw TO anon, authenticated;
GRANT ALL ON public.eurostat_import_raw TO service_role;
ALTER TABLE public.eurostat_import_raw ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on eurostat_import_raw"
  ON public.eurostat_import_raw FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX idx_eurostat_import_raw_period ON public.eurostat_import_raw (period);

CREATE TABLE public.eurostat_import_cleaned (
  reporter_code TEXT NOT NULL REFERENCES public.country_reference(code),
  partner_code TEXT NOT NULL REFERENCES public.country_reference(code),
  product_code TEXT NOT NULL REFERENCES public.product_reference(cn_code),
  period TEXT NOT NULL,
  net_mass_kg DOUBLE PRECISION,
  tonnes DOUBLE PRECISION,
  statistical_value_eur DOUBLE PRECISION,
  unit_value_eur_per_t DOUBLE PRECISION,
  data_status TEXT NOT NULL DEFAULT 'reported',
  extracted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  refresh_id UUID REFERENCES public.data_refresh_log(id) ON DELETE SET NULL,
  PRIMARY KEY (reporter_code, partner_code, product_code, period)
);

GRANT SELECT ON public.eurostat_import_cleaned TO anon, authenticated;
GRANT ALL ON public.eurostat_import_cleaned TO service_role;
ALTER TABLE public.eurostat_import_cleaned ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on eurostat_import_cleaned"
  ON public.eurostat_import_cleaned FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX idx_eurostat_import_cleaned_period ON public.eurostat_import_cleaned (period);

CREATE TABLE public.monthly_import_summary (
  reporter_code TEXT NOT NULL REFERENCES public.country_reference(code),
  partner_code TEXT NOT NULL REFERENCES public.country_reference(code),
  period TEXT NOT NULL,
  total_net_mass_kg DOUBLE PRECISION,
  total_tonnes DOUBLE PRECISION,
  total_value_eur DOUBLE PRECISION,
  weighted_unit_value_eur_per_t DOUBLE PRECISION,
  cn_codes_reported INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (reporter_code, partner_code, period)
);

GRANT SELECT ON public.monthly_import_summary TO anon, authenticated;
GRANT ALL ON public.monthly_import_summary TO service_role;
ALTER TABLE public.monthly_import_summary ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on monthly_import_summary"
  ON public.monthly_import_summary FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX idx_monthly_import_summary_period ON public.monthly_import_summary (period);

CREATE TABLE public.data_revision_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refresh_id UUID REFERENCES public.data_refresh_log(id) ON DELETE SET NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reporter_code TEXT NOT NULL,
  partner_code TEXT NOT NULL,
  product_code TEXT NOT NULL,
  period TEXT NOT NULL,
  field TEXT NOT NULL,
  before_value DOUBLE PRECISION,
  after_value DOUBLE PRECISION
);

GRANT SELECT ON public.data_revision_log TO anon, authenticated;
GRANT ALL ON public.data_revision_log TO service_role;
ALTER TABLE public.data_revision_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on data_revision_log"
  ON public.data_revision_log FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX idx_data_revision_log_detected_at ON public.data_revision_log (detected_at DESC);
CREATE INDEX idx_data_revision_log_period ON public.data_revision_log (period, reporter_code, partner_code);

CREATE TABLE public.report_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reporting_month TEXT NOT NULL,
  cn_filter TEXT NOT NULL DEFAULT 'ALL',
  files TEXT[] NOT NULL,
  eurostat_updated TEXT,
  data_extracted_at TIMESTAMPTZ
);

GRANT SELECT ON public.report_history TO anon, authenticated;
GRANT ALL ON public.report_history TO service_role;
ALTER TABLE public.report_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access on report_history"
  ON public.report_history FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX idx_report_history_generated_at ON public.report_history (generated_at DESC);

INSERT INTO public.product_reference (cn_code, label, description, width_category) VALUES
  ('72251100', 'GOES, width >= 600 mm', 'Flat-rolled products of silicon-electrical steel, grain-oriented, of a width of 600 mm or more', '>= 600 mm'),
  ('72261100', 'GOES, width < 600 mm', 'Flat-rolled products of silicon-electrical steel, grain-oriented, of a width of less than 600 mm', '< 600 mm')
ON CONFLICT (cn_code) DO NOTHING;

INSERT INTO public.country_reference (code, name, adjective, role, is_china_destination) VALUES
  ('EU', 'EU-27', NULL, 'eu_aggregate', FALSE),
  ('EXT_EU27_2020', 'All origins (extra-EU)', 'Total', 'aggregate_partner', FALSE),
  ('OTHER', 'Other origins', 'Other', 'aggregate_partner', FALSE),
  ('JP', 'Japan', 'Japanese', 'origin', FALSE),
  ('CN', 'China', 'Chinese', 'origin', FALSE),
  ('KR', 'South Korea', 'South Korean', 'origin', FALSE),
  ('US', 'USA', 'US', 'origin', FALSE),
  ('RU', 'Russia', 'Russian', 'origin', FALSE),
  ('BR', 'Brazil', 'Brazilian', 'origin', FALSE),
  ('TR', 'Türkiye', 'Turkish', 'origin', FALSE),
  ('IN', 'India', 'Indian', 'origin', FALSE),
  ('AT', 'Austria', NULL, 'eu_member', TRUE),
  ('BE', 'Belgium', NULL, 'eu_member', TRUE),
  ('BG', 'Bulgaria', NULL, 'eu_member', FALSE),
  ('CY', 'Cyprus', NULL, 'eu_member', FALSE),
  ('CZ', 'Czech Republic', NULL, 'eu_member', TRUE),
  ('DE', 'Germany', NULL, 'eu_member', TRUE),
  ('DK', 'Denmark', NULL, 'eu_member', FALSE),
  ('EE', 'Estonia', NULL, 'eu_member', FALSE),
  ('ES', 'Spain', NULL, 'eu_member', TRUE),
  ('FI', 'Finland', NULL, 'eu_member', FALSE),
  ('FR', 'France', NULL, 'eu_member', FALSE),
  ('GR', 'Greece', NULL, 'eu_member', FALSE),
  ('HR', 'Croatia', NULL, 'eu_member', TRUE),
  ('HU', 'Hungary', NULL, 'eu_member', FALSE),
  ('IE', 'Ireland', NULL, 'eu_member', FALSE),
  ('IT', 'Italy', NULL, 'eu_member', TRUE),
  ('LT', 'Lithuania', NULL, 'eu_member', FALSE),
  ('LU', 'Luxembourg', NULL, 'eu_member', FALSE),
  ('LV', 'Latvia', NULL, 'eu_member', FALSE),
  ('MT', 'Malta', NULL, 'eu_member', FALSE),
  ('NL', 'Netherlands', NULL, 'eu_member', FALSE),
  ('PL', 'Poland', NULL, 'eu_member', FALSE),
  ('PT', 'Portugal', NULL, 'eu_member', FALSE),
  ('RO', 'Romania', NULL, 'eu_member', FALSE),
  ('SE', 'Sweden', NULL, 'eu_member', FALSE),
  ('SI', 'Slovenia', NULL, 'eu_member', TRUE),
  ('SK', 'Slovakia', NULL, 'eu_member', TRUE)
ON CONFLICT (code) DO NOTHING;