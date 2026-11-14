CREATE TABLE public.news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_organization text NOT NULL,
  original_url text NOT NULL UNIQUE,
  feed_url text NOT NULL,
  publication_date timestamptz NOT NULL,
  retrieved_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  summary text NOT NULL,
  category text NOT NULL CHECK (category IN ('Agricultural Research and Innovation','Crop Farming','Livestock and Poultry','Agricultural Markets and Trade','Climate-Smart Agriculture','Government Policies and Programmes','Agribusiness and Investment','Farmer Success Stories','Training, Grants and Opportunities')),
  country text NOT NULL DEFAULT 'East Africa',
  image_url text,
  image_attribution text,
  dedupe_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.news_articles TO anon, authenticated;
GRANT ALL ON public.news_articles TO service_role;
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read published agricultural news" ON public.news_articles FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.news_source_status (
  source_organization text PRIMARY KEY,
  feed_url text NOT NULL,
  last_attempt_at timestamptz NOT NULL DEFAULT now(),
  last_success_at timestamptz,
  status text NOT NULL,
  error text
);
GRANT SELECT ON public.news_source_status TO anon, authenticated;
GRANT ALL ON public.news_source_status TO service_role;
ALTER TABLE public.news_source_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read agricultural source status" ON public.news_source_status FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX news_articles_publication_idx ON public.news_articles (publication_date DESC);
CREATE INDEX news_articles_category_idx ON public.news_articles (category);
CREATE INDEX news_articles_country_idx ON public.news_articles (country);