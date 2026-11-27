import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { CheckCircle2, Newspaper, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/fc/AppShell';
import { NewsCard } from '@/components/fc/NewsCard';
import { newsCategories, newsQuery, newsUpdated } from '@/lib/news-query';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/news/')({staticData:{sitemap:false},
  loader: ({ context }) => context.queryClient.ensureQueryData(newsQuery),
  head: () => ({ meta: [
    { title: 'East African Agricultural News — Farm Coach' },
    { name: 'description', content: 'Verified agricultural research, innovations, markets, programmes and opportunities from recognised organisations across East Africa.' },
    { property: 'og:title', content: 'East African Agricultural News — Farm Coach' },
    { property: 'og:description', content: 'Agricultural developments, research, innovations and opportunities shaping East Africa.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: AgriculturalNews,
});

function AgriculturalNews() {
  const { data } = useSuspenseQuery(newsQuery);
  const [category, setCategory] = useState('All');
  const [country, setCountry] = useState('All');
  const countries = [...new Set(data.articles.map((article) => article.country))].sort();
  const articles = data.articles.filter((article) => (category === 'All' || article.category === category) && (country === 'All' || article.country === country)).sort((a, b) => country === 'All' ? Number(a.country === 'International research') - Number(b.country === 'International research') : 0);
  const successes = data.sources.map((source) => source.last_success_at).filter((value): value is string => !!value).sort().reverse();
  return <>
    <PageHeader eyebrow="Verified organisations · Original reporting linked" title="East African Agricultural News" body="Agricultural developments, research, innovations and opportunities shaping East Africa.">
      <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Newspaper className="h-4 w-4 text-royal" />{successes[0] ? `Last updated ${newsUpdated(successes[0])}` : 'Publisher feeds have not yet supplied verified stories.'}</p>
    </PageHeader>
    <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 border-y border-border py-4"><label className="text-xs font-bold text-primary" htmlFor="news-category">Category</label><select id="news-category" className="input-fc max-w-xs" value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{newsCategories.map((item) => <option key={item}>{item}</option>)}</select><label className="ml-0 text-xs font-bold text-primary sm:ml-3" htmlFor="news-country">Country or relevance</label><select id="news-country" className="input-fc max-w-xs" value={country} onChange={(event) => setCountry(event.target.value)}><option>All</option>{countries.map((item) => <option key={item}>{item}</option>)}</select>{(category !== 'All' || country !== 'All') && <Button variant="ghost" size="sm" onClick={() => { setCategory('All'); setCountry('All'); }}>Clear filters</Button>}</div>
      {data.error && <p role="alert" className="mt-5 rounded-xl bg-secondary p-4 text-sm text-coral">{data.error}</p>}
      {articles[0] ? <div className="mt-7"><NewsCard article={articles[0]} featured /><div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{articles.slice(1).map((article) => <NewsCard key={article.id} article={article} />)}</div></div> : <div className="mt-8 rounded-3xl border border-border bg-card p-8"><h2 className="text-xl font-extrabold text-primary">No verified stories match</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Try another category or country. Farm Coach does not invent updates when a publisher is unavailable.</p></div>}
      <details className="mt-10 rounded-2xl border border-border bg-card p-5"><summary className="cursor-pointer text-sm font-bold text-primary">Official source status and verification</summary><p className="mt-3 text-xs leading-relaxed text-muted-foreground">Farm Coach stores short summaries and links, not complete articles. Publication and retrieval dates are kept separately. Images are shown only when supplied by an official feed; publisher rights remain with the publisher.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{data.sources.map((source) => <div key={source.source_organization} className="flex gap-3 rounded-xl bg-background p-3 text-xs"><span className="mt-0.5 shrink-0">{source.status === 'available' ? <CheckCircle2 className="h-4 w-4 text-forest" /> : <XCircle className="h-4 w-4 text-coral" />}</span><div><p className="font-bold text-primary">{source.source_organization}</p><p className="mt-1 text-muted-foreground">{source.status === 'available' ? `Verified ${source.last_success_at ? newsUpdated(source.last_success_at) : ''}` : 'Source unavailable; previous stories retained.'}</p><a href={source.feed_url} target="_blank" rel="noreferrer" className="mt-1 inline-block font-semibold text-royal">Official feed</a></div></div>)}</div>{!data.sources.length && <p className="mt-4 text-sm text-muted-foreground">No source checks have completed yet.</p>}</details>
    </section>
  </>;
}
