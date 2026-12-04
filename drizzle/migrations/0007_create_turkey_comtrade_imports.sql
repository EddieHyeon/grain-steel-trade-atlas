CREATE TABLE public.turkey_comtrade_imports (
  partner_code TEXT NOT NULL,
  product_code TEXT NOT NULL,
  period TEXT NOT NULL,
  net_mass_kg NUMERIC(14,3),
  statistical_value_usd NUMERIC(14,2),
  statistical_value_eur NUMERIC(14,2),
  status TEXT,
  source_updated_at TEXT,
  source_dataset TEXT,
  is_public BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT turkey_comtrade_imports_pkey PRIMARY KEY (partner_code, product_code, period)
);

CREATE INDEX turkey_comtrade_imports_period_idx ON public.turkey_comtrade_imports (period);
CREATE INDEX turkey_comtrade_imports_public_period_idx ON public.turkey_comtrade_imports (is_public, period);

GRANT SELECT ON public.turkey_comtrade_imports TO anon, authenticated;
GRANT ALL ON public.turkey_comtrade_imports TO service_role;

ALTER TABLE public.turkey_comtrade_imports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published Turkey Comtrade imports"
ON public.turkey_comtrade_imports
FOR SELECT
TO anon, authenticated
USING (is_public = true);