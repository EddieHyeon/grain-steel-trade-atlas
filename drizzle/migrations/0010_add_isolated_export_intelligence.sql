CREATE TABLE public.export_observations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), exporter_country text NOT NULL CHECK (exporter_country IN ('JP','CN')), family text NOT NULL CHECK (family IN ('goes','laminations')), period date NOT NULL, destination_iso text NOT NULL, destination_name text NOT NULL, eu_member boolean NOT NULL DEFAULT false, national_code text NOT NULL, port_code text NOT NULL DEFAULT 'all', port_name text NOT NULL DEFAULT '', quantity_tonnes numeric CHECK(quantity_tonnes >= 0), export_value_usd numeric CHECK(export_value_usd >= 0), export_value_local numeric, currency text NOT NULL DEFAULT 'USD', data_source text NOT NULL, is_public boolean NOT NULL DEFAULT false,
 UNIQUE(exporter_country,family,period,destination_iso,national_code,port_code)
);
GRANT SELECT ON public.export_observations TO anon,authenticated;
GRANT ALL ON public.export_observations TO service_role;
ALTER TABLE public.export_observations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read explicitly published export observations" ON public.export_observations FOR SELECT TO anon,authenticated USING(is_public = true);
CREATE INDEX export_observations_scope ON public.export_observations(family,exporter_country,period,port_code,destination_iso);
CREATE FUNCTION public.export_intelligence_agg(p_family text,p_exporter text,p_from date,p_to date,p_dest text,p_hs text,p_port text,p_group text) RETURNS TABLE(grp text,exporter text,tonnes numeric,value_usd numeric,value_local numeric,currency text,uv_usd numeric,uv_local numeric,n bigint,data_source text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT CASE p_group WHEN 'month' THEN to_char(o.period,'YYYY-MM') WHEN 'year' THEN to_char(o.period,'YYYY') WHEN 'destination' THEN o.destination_iso WHEN 'hs' THEN o.national_code ELSE 'total' END,
 o.exporter_country,sum(o.quantity_tonnes),sum(o.export_value_usd),sum(o.export_value_local),min(o.currency),
 sum(o.export_value_usd) FILTER(WHERE o.quantity_tonnes > 0) / nullif(sum(o.quantity_tonnes) FILTER(WHERE o.quantity_tonnes > 0 AND o.export_value_usd IS NOT NULL),0),
 sum(o.export_value_local) FILTER(WHERE o.quantity_tonnes > 0) / nullif(sum(o.quantity_tonnes) FILTER(WHERE o.quantity_tonnes > 0 AND o.export_value_local IS NOT NULL),0), count(*), string_agg(DISTINCT o.data_source,' + ' ORDER BY o.data_source)
 FROM public.export_observations o WHERE o.family=p_family AND o.exporter_country=p_exporter AND o.period BETWEEN p_from AND p_to AND (p_dest='all' OR (p_dest='EU27' AND o.eu_member) OR o.destination_iso=p_dest) AND (p_hs='all' OR (p_family='goes' AND substring(o.national_code,1,6)=p_hs) OR (p_family='laminations' AND o.national_code=p_hs)) AND ((p_port='all' AND (p_family='laminations' OR o.port_code='all')) OR (p_port<>'all' AND o.port_code=p_port)) GROUP BY 1,2 ORDER BY 1,2
$$;
REVOKE ALL ON FUNCTION public.export_intelligence_agg(text,text,date,date,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.export_intelligence_agg(text,text,date,date,text,text,text,text) TO anon,authenticated,service_role;
CREATE FUNCTION public.export_intelligence_meta() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT jsonb_build_object(
 'latest',coalesce((SELECT jsonb_object_agg(exporter_country,last_month) FROM (SELECT exporter_country,to_char(max(period),'YYYY-MM') last_month FROM public.export_observations WHERE family='goes' AND port_code='all' GROUP BY exporter_country) x),'{}'::jsonb),
 'countries',coalesce((SELECT jsonb_agg(x) FROM (SELECT destination_iso iso2,min(destination_name) country_name FROM public.export_observations GROUP BY destination_iso ORDER BY min(destination_name)) x),'[]'::jsonb),
 'jpPorts',coalesce((SELECT jsonb_agg(x) FROM (SELECT port_code code,min(port_name) name FROM public.export_observations WHERE exporter_country='JP' AND family='goes' AND port_code<>'all' GROUP BY port_code ORDER BY port_code) x),'[]'::jsonb),
 'lamPorts',coalesce((SELECT jsonb_agg(x) FROM (SELECT DISTINCT port_code name FROM public.export_observations WHERE family='laminations' ORDER BY port_code) x),'[]'::jsonb),
 'lamLatest',(SELECT to_char(max(period),'YYYY-MM') FROM public.export_observations WHERE family='laminations')) $$;
REVOKE ALL ON FUNCTION public.export_intelligence_meta() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.export_intelligence_meta() TO anon,authenticated,service_role;