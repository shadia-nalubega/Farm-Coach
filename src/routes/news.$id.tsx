import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, Languages, ShieldCheck } from 'lucide-react';
import { getNewsArticle } from '@/lib/news.functions';
import { newsDate, newsUpdated } from '@/lib/news-query';
import { Button } from '@/components/ui/button';
import { useLang } from '@/lib/i18n';

export const Route = createFileRoute('/news/$id')({staticData:{sitemap:false},
  loader: async ({ params }) => { const article = await getNewsArticle({ data: params.id }); if (!article) throw notFound(); return article; },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.title ?? 'Agricultural story'} — Farm Coach` },
    { name: 'description', content: loaderData?.summary ?? 'Verified East African agricultural news and a farmer-friendly explanation.' },
    { property: 'og:title', content: loaderData?.title ?? 'Agricultural story — Farm Coach' },
    { property: 'og:description', content: loaderData?.summary ?? 'Verified agricultural news from Farm Coach.' },
    { property: 'og:type', content: 'article' }, { name: 'twitter:card', content: loaderData?.image_url ? 'summary_large_image' : 'summary' },
    ...(loaderData?.image_url ? [{ property: 'og:image', content: loaderData.image_url }, { name: 'twitter:image', content: loaderData.image_url }] : []),
  ] }),
  component: NewsStory,
});

function NewsStory() {
  const article = Route.useLoaderData();
  const { setLang } = useLang();
  const context = `Original headline: ${article.title}\nPublisher: ${article.source_organization}\nPublished: ${article.publication_date}\nOriginal source: ${article.original_url}\nVerified publisher summary: ${article.summary}`;
  const englishPrompt = `What Does This Mean for Farmers? Explain this agricultural development in simple English using only the publisher summary below. Clearly separate confirmed facts from matters farmers should investigate. Do not infer access, eligibility, demand, benefits, results or profits that are not stated. Keep the original headline and publisher identifiable.\n${context}`;
  const lugandaPrompt = `What Does This Mean for Farmers? Nnyonnyola enkyukakyuka eno mu by'obulimi mu Luganda olwangu, nga okozesa bye wansi byokka. Awulire ebyakakasiddwa ku ebyo abalimi bye balina okunoonyerezaako. Toteebereza kufuna nsimbi, okukkirizibwa, obutale, emigaso oba amagoba by'utateezeddwa mu summary. Tereka erinya ly'omwandiisi n'omutwe gw'amawulire.\n${context}`;
  return <article className="mx-auto max-w-5xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
    <Link to="/news" className="inline-flex items-center gap-2 text-sm font-bold text-royal"><ArrowLeft className="h-4 w-4" />All agricultural news</Link>
    <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      {article.image_url && <img src={article.image_url} alt="" width={1200} height={675} className="aspect-[16/8] w-full object-cover" />}
      <div className="p-6 sm:p-9">
        <div className="flex flex-wrap gap-2 text-xs font-bold"><span className="rounded-full bg-secondary px-3 py-1 text-royal">{article.category}</span><span className="rounded-full bg-secondary px-3 py-1 text-royal">{article.country}</span></div>
        <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-primary sm:text-4xl">{article.title}</h1>
        <p className="mt-4 text-sm font-bold text-primary">{article.source_organization}</p>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />Published {newsDate(article.publication_date)}</span><span>Retrieved {newsUpdated(article.retrieved_at)}</span></div>
        {article.image_attribution && <p className="mt-3 text-xs text-muted-foreground">{article.image_attribution}</p>}
        <section className="mt-7 border-l-4 border-royal pl-5"><h2 className="flex items-center gap-2 text-lg font-extrabold text-primary"><BookOpen className="h-5 w-5" />Publisher summary</h2><p className="mt-3 leading-relaxed text-foreground">{article.summary}</p><p className="mt-3 text-xs text-muted-foreground">This short summary comes from the publisher's feed. It is not the complete article.</p><Button asChild className="mt-5"><a href={article.original_url} target="_blank" rel="noreferrer">Read full story at original source<ArrowUpRight /></a></Button></section>
      </div>
    </div>
    <section className="mt-7 rounded-3xl bg-secondary p-6 sm:p-8"><div className="flex items-start gap-3"><Languages className="mt-1 h-6 w-6 shrink-0 text-royal" /><div><h2 className="text-2xl font-extrabold text-primary">What Does This Mean for Farmers?</h2><p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">Ask Farm Coach for a separate AI-generated explanation in English or Luganda. It will use this publisher summary, distinguish evidence from unknowns, and keep the written answer available for voice playback.</p></div></div><div className="mt-5 flex flex-col gap-3 sm:flex-row"><Button asChild><Link to="/ask" search={{ q: englishPrompt }} onClick={() => setLang('en')}>Explain in English</Link></Button><Button asChild variant="outline"><Link to="/ask" search={{ q: lugandaPrompt }} onClick={() => setLang('lg')}>Nnyonnyola mu Luganda</Link></Button></div><p className="mt-4 text-xs text-muted-foreground">Farm Coach's explanation is generated on request and is not the publisher's reporting.</p></section>
    <section className="mt-7 border-y border-border py-6"><h2 className="flex items-center gap-2 text-lg font-extrabold text-primary"><ShieldCheck className="h-5 w-5 text-forest" />Related agricultural topics</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Explore production requirements and supporting research. A news article alone is not a recommendation to invest; additional local evidence is required.</p><div className="mt-4 flex flex-wrap gap-3"><Button asChild variant="secondary"><Link to="/explore">Explore Farming</Link></Button><Button asChild variant="ghost"><Link to="/opportunities">Evidence-backed opportunities</Link></Button></div></section>
  </article>;
}
