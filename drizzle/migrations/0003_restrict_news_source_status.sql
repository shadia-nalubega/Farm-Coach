DROP POLICY IF EXISTS "Anyone can read agricultural source status" ON public.news_source_status;
REVOKE ALL ON public.news_source_status FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.news_source_status FROM authenticated;
GRANT SELECT ON public.news_source_status TO authenticated;
GRANT ALL ON public.news_source_status TO service_role;
CREATE POLICY "Admins can read agricultural source status" ON public.news_source_status FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));