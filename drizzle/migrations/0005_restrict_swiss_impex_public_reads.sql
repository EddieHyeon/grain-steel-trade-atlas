ALTER TABLE public.swiss_impex_imports
  ADD COLUMN is_public BOOLEAN NOT NULL DEFAULT false;

UPDATE public.swiss_impex_imports
  SET is_public = true;

DROP POLICY "Public read access on swiss_impex_imports"
  ON public.swiss_impex_imports;

CREATE POLICY "Read explicitly published Swiss-Impex imports"
  ON public.swiss_impex_imports
  FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE INDEX swiss_impex_imports_public_period_idx
  ON public.swiss_impex_imports (is_public, period);