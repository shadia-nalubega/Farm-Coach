import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Newspaper } from 'lucide-react';
import { newsDate, newsQuery } from '@/lib/news-query';
import { Button } from '@/components/ui/button';

export function HomeNews() {
  const { data } = useQuery(newsQuery);
  const articles = data?.articles.filter((article) => article.country !== 'International research').slice(0, 3) ?? [];
  return <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-10"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-coral"><Newspaper className="h-4 w-4" />East African Agricultural News</p><h2 className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">From the Agricultural Community</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">The latest research, news and developments from agricultural organisations across East Africa.</p></div><Button asChild variant="secondary"><Link to="/news">View all agricultural news<ArrowRight /></Link></Button></div>
    {articles.length ? <div className="mt-6 grid gap-5 md:grid-cols-3">{articles.map((article) => <Link key={article.id} to="/news/$id" params={{ id: article.id }} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft"><div className="flex aspect-[16/8] items-center justify-center bg-secondary text-xs text-muted-foreground">{article.image_url ? <img src={article.image_url} alt="" width={600} height={300} loading="lazy" className="h-full w-full object-cover" /> : <span className="inline-flex items-center gap-2"><Newspaper className="h-4 w-4" />Publisher image not supplied</span>}</div><div className="p-5"><p className="text-xs font-semibold text-coral">{article.source_organization} · {newsDate(article.publication_date)}</p><h3 className="mt-3 font-extrabold leading-snug text-primary group-hover:text-royal">{article.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{article.summary}</p></div></Link>)}</div> : <p className="mt-6 border-y border-border py-6 text-sm text-muted-foreground">Verified stories will appear after official publisher feeds respond. No articles have been invented to fill this space.</p>}
  </section>;
}
