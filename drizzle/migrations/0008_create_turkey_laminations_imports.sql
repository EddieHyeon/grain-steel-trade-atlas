CREATE TABLE public.turkey_comtrade_laminations_imports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 partner_code text NOT NULL,
 product_code text NOT NULL DEFAULT '850490' CHECK (product_code = '850490'),
 period text NOT NULL CHECK (period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
 net_mass_kg numeric CHECK (net_mass_kg >= 0),
 statistical_value_usd numeric CHECK (statistical_value_usd >= 0),
 statistical_value_eur numeric CHECK (statistical_value_eur >= 0),
 source_dataset text NOT NULL DEFAULT 'UN_COMTRADE_TR_TUIK_HS850490',
 source_updated_at timestamptz,
 is_public boolean NOT NULL DEFAULT false,
 UNIQUE(partner_code,product_code,period)
);
GRANT SELECT ON public.turkey_comtrade_laminations_imports TO anon, authenticated;
GRANT ALL ON public.turkey_comtrade_laminations_imports TO service_role;
ALTER TABLE public.turkey_comtrade_laminations_imports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published official Türkiye transformer-parts imports" ON public.turkey_comtrade_laminations_imports FOR SELECT TO anon, authenticated USING (is_public = true);
CREATE INDEX turkey_laminations_period_idx ON public.turkey_comtrade_laminations_imports(period);
COMMENT ON TABLE public.turkey_comtrade_laminations_imports IS 'Official TÜİK via UN Comtrade imports into Türkiye under broader HS 850490. Not equivalent to isolated EU CN 85049013/85049017.';