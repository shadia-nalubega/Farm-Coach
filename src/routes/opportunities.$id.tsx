import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MessageSquareText, ArrowLeft } from "lucide-react";
import { intelligenceQuery } from "@/lib/intelligence-query";
import { assessOpportunity } from "@/lib/opportunities";
import { enterpriseImages, useFallbackImage } from "@/lib/enterprise-images";
import { ENTERPRISES } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { newsQuery } from "@/lib/news-query";
import { Newspaper } from "lucide-react";
export const Route = createFileRoute("/opportunities/$id")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(intelligenceQuery),
  head: () => ({
    meta: [
      { title: "Opportunity evidence report — Farm Coach" },
      {
        name: "description",
        content:
          "Review sources, prices, dates, entry requirements and risks behind a farming opportunity.",
      },
      { property: "og:title", content: "Opportunity evidence report — Farm Coach" },
      {
        property: "og:description",
        content: "Independent farming opportunity evidence and risks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Report,
});
function Report() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(intelligenceQuery);
  const news = useQuery(newsQuery);
  const o = data.observations.find((o) => o.id === id);
  if (!o) throw notFound();
  const a = assessOpportunity(o, data.observations);
  const e = ENTERPRISES.find((e) => e.id === o.enterprise_id);
  const context = `Please help me investigate this opportunity using the following observed evidence, not assumed demand: ${JSON.stringify(o)}. Assessment: ${a.reasons.join(" ")}. Do not treat retail prices as farm-gate revenue. What should I verify before investing?`;
  return (
    <article className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
      <Button asChild variant="ghost">
        <Link to="/opportunities">
          <ArrowLeft />
          Farm Opportunities
        </Link>
      </Button>
      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <img
          src={enterpriseImages[o.enterprise_id]}
          onError={useFallbackImage}
          alt={o.commodity}
          width={1024}
          height={768}
          className="aspect-[4/3] w-full rounded-2xl object-cover"
        />
        <div>
          <p className="text-xs font-bold uppercase text-coral">{a.confidence}</p>
          <h1 className="mt-3 text-3xl font-extrabold text-primary">
            {o.commodity} · {o.market}
          </h1>
          <p className="mt-4 text-muted-foreground">{o.detail}</p>
          <p className="mt-4 font-bold text-primary">
            {o.price === null ? "No verified price" : `UGX ${o.price.toLocaleString()} / ${o.unit}`}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Observed {o.observation_date} · retrieved{" "}
            {new Date(o.retrieved_at).toLocaleDateString()}
          </p>
          {a.stale && (
            <p className="mt-3 text-sm font-bold text-coral">
              Potentially outdated. Confirm a current quote before acting.
            </p>
          )}
          <Button asChild className="mt-6 h-auto whitespace-normal py-3">
            <Link to="/ask" search={{ q: context }}>
              <MessageSquareText />
              Ask Farm Coach about this opportunity
            </Link>
          </Button>
        </div>
      </div>
      <section className="mt-8 border-y border-border py-6">
        <h2 className="text-xl font-bold text-primary">Evidence behind the assessment</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {a.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm">
          Evidence completeness: {a.score}/100. This is not a profitability score.
        </p>
      </section>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {[
          [
            "Where demand exists",
            a.demand
              ? `${o.buyer} has supporting interest in ${o.market}. Confirm grade, volume, payment terms and transport before supplying.`
              : "Demand and buyers have not been verified. Ask nearby traders and processors for written specifications.",
          ],
          ["Supply situation", "No supply shortage is established by this price observation."],
          [
            "Production requirements",
            e
              ? `${e.spacing} ${e.fertilizer} Production cycle: ${e.cycle}. This is indicative guidance, not current input quotes.`
              : "Requirements are not verified.",
          ],
          [
            "Startup costs",
            o.startup_cost === null
              ? "Reliable entry costs are not available. Obtain local quotations for inputs, labour, land and transport."
              : `Estimated UGX ${o.startup_cost.toLocaleString()}; verify scope and local quotations.`,
          ],
          [
            "Risks",
            `${e?.pests.join(", ") ?? "Production risk"}, changing prices, perishability, transport, input costs and buyer payment risk. No guaranteed returns.`,
          ],
          [
            "How to enter",
            "Confirm buyer specifications and a current price, check land and water suitability, prepare a costed plan, and begin at an affordable scale.",
          ],
        ].map(([title, text]) => (
          <section key={title}>
            <h2 className="font-bold text-primary">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
      <section className="mt-8 border-t border-border py-6">
        <div className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-royal" />
          <h2 className="font-bold text-primary">Related agricultural news</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Publisher reports can help you research this crop. They do not establish buyer demand or
          guarantee returns.
        </p>
        <div className="mt-4 space-y-3">
          {(news.data?.articles ?? [])
            .filter((article) =>
              `${article.title} ${article.summary}`
                .toLowerCase()
                .includes(o.commodity.toLowerCase()),
            )
            .slice(0, 3)
            .map((article) => (
              <div key={article.id} className="rounded-xl bg-card p-4">
                <p className="text-xs font-semibold text-muted-foreground">
                  {article.source_organization} · {article.publication_date}
                </p>
                <Link
                  to="/news/$id"
                  params={{ id: article.id }}
                  className="mt-1 block font-bold text-royal"
                >
                  {article.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">{article.summary}</p>
              </div>
            ))}
          {!(news.data?.articles ?? []).some((article) =>
            `${article.title} ${article.summary}`.toLowerCase().includes(o.commodity.toLowerCase()),
          ) && (
            <p className="text-sm text-muted-foreground">
              No verified news stories currently mention {o.commodity}. Check the latest publisher
              updates.
            </p>
          )}
        </div>
        <Link to="/news" className="mt-4 inline-block text-sm font-bold text-royal">
          Browse agricultural news
        </Link>
      </section>
      <section className="mt-8 border-t border-border py-6">
        <h2 className="font-bold text-primary">Supporting sources and research</h2>
        <a
          href={o.source_url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 block text-sm text-royal underline"
        >
          {o.source_name} · {o.observation_date}
        </a>
        <a
          href="https://naro.go.ug/"
          target="_blank"
          rel="noreferrer"
          className="mt-3 block text-sm text-royal underline"
        >
          NARO research — investigate appropriate varieties and local production guidance
        </a>
      </section>
    </article>
  );
}
