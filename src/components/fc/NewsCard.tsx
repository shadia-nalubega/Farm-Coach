import { Link } from '@tanstack/react-router';
import { ArrowUpRight, CalendarDays, Newspaper } from 'lucide-react';
import { useState } from 'react';
import type { Database } from '@/integrations/supabase/types';
import { newsDate } from '@/lib/news-query';

type Article = Database['public']['Tables']['news_articles']['Row'];

export function NewsCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  return <article className={`group overflow-hidden rounded-3xl border border-border bg-card shadow-soft ${featured ? 'grid md:grid-cols-2' : ''}`}>
    {article.image_url && !imageFailed ? <img src={article.image_url} alt="" width={800} height={520} loading="lazy" onError={() => setImageFailed(true)} className={`w-full object-cover ${featured ? 'h-full min-h-64' : 'aspect-[16/10]'}`} /> : <div className={`flex items-center justify-center gap-2 bg-secondary px-5 text-center text-xs font-semibold text-muted-foreground ${featured ? 'min-h-64' : 'aspect-[16/10]'}`}><Newspaper className="h-5 w-5 text-royal" />Publisher image {article.image_url ? 'unavailable' : 'not supplied'}</div>}
    <div className="flex flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground"><span className="rounded-full bg-secondary px-2.5 py-1 text-royal">{article.category}</span><span>{article.country}</span></div>
      <h2 className={`mt-3 font-extrabold leading-snug text-primary ${featured ? 'text-2xl' : 'text-lg'}`}><Link to="/news/$id" params={{ id: article.id }} className="hover:text-royal">{article.title}</Link></h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{article.summary}</p>
      <div className="mt-auto pt-5"><p className="text-xs font-bold text-primary">{article.source_organization}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />{newsDate(article.publication_date)}</p><Link to="/news/$id" params={{ id: article.id }} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-royal">Read story and farmer explanation<ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></Link></div>
    </div>
  </article>;
}
