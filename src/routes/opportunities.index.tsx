import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/fc/AppShell";
import { Button } from "@/components/ui/button";
import { OpportunityCard } from "@/components/fc/OpportunityCard";
import { intelligenceQuery } from "@/lib/intelligence-query";
import {
  assessOpportunity,
  matchesOpportunity,
  opportunityCategories,
  type OpportunityFilters,
} from "@/lib/opportunities";
import { DISTRICTS, ENTERPRISES } from "@/lib/data";
import { enterpriseImages, useFallbackImage } from "@/lib/enterprise-images";
import { useLocalState } from "@/lib/storage";
export const Route = createFileRoute("/opportunities/")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(intelligenceQuery),
  head: () => ({
    meta: [
      { title: "Farm Opportunities — Farm Coach" },
      {
        name: "description",
        content: "Explore evidence-backed agricultural market signals and opportunities in Uganda.",
      },
      { property: "og:title", content: "Farm Opportunities — Farm Coach" },
      {
        property: "og:description",
        content: "Sourced observations, explainable assessments and local farming opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Opportunities,
});
function Opportunities() {
  const { data } = useSuspenseQuery(intelligenceQuery);
  const [district] = useLocalState("fc.district", "");
  const [category, setCategory] = useState("All");
  const [filters, setFilters] = useState<OpportunityFilters>({
    district: "",
    region: "",
    enterprise: "",
    capital: "",
    land: "",
    experience: "",
    months: "",
    market: "",
  });
  const list = data.observations
    .filter((o) =>
      matchesOpportunity(o, {
        ...filters,
        district: category === "Opportunities Near You" ? district : filters.district,
      }),
    )
    .filter(
      (o) =>
        category === "All" ||
        category === "Opportunities Near You" ||
        (!assessOpportunity(o, data.observations).stale &&
          assessOpportunity(o, data.observations).category === category),
    )
    .sort(
      (a, b) =>
        assessOpportunity(b, data.observations).score -
        assessOpportunity(a, data.observations).score,
    );
  const latest = Array.from(
    new Map([...list].reverse().map((o) => [`${o.commodity}-${o.market}`, o])).values(),
  );
  const change = (k: keyof OpportunityFilters, v: string) => setFilters((p) => ({ ...p, [k]: v }));
  return (
    <>
      <PageHeader
        eyebrow="Agricultural intelligence"
        title="Farm Opportunities"
        body="Discover what the market needs today, where opportunities are emerging, and what you could produce or supply next."
      />
      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-5 w-5 text-forest" />
            Evidence first. Independent advice. No guaranteed returns.
          </p>
          <Button asChild variant="secondary">
            <Link to="/brief">
              Your Weekly Farm Brief
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {opportunityCategories.map((c) => (
            <Button
              key={c}
              variant={category === c ? "default" : "outline"}
              onClick={() => setCategory(c)}
              className="shrink-0 rounded-full"
            >
              {c}
            </Button>
          ))}
        </div>
        <details className="mt-4 border-y border-border py-4">
          <summary className="cursor-pointer text-sm font-bold text-primary">
            <SlidersHorizontal className="mr-2 inline h-4 w-4" />
            Match my resources · budget optional
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Opportunity district"
              className="input-fc"
              value={filters.district}
              onChange={(e) => change("district", e.target.value)}
            >
              <option value="">All districts</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Opportunity region"
              className="input-fc"
              value={filters.region}
              onChange={(e) => change("region", e.target.value)}
            >
              <option value="">All regions</option>
              {[...new Set(data.observations.map((o) => o.region))].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <select
              aria-label="Enterprise"
              className="input-fc"
              value={filters.enterprise}
              onChange={(e) => change("enterprise", e.target.value)}
            >
              <option value="">All enterprises</option>
              {ENTERPRISES.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Preferred market"
              className="input-fc"
              value={filters.market}
              onChange={(e) => change("market", e.target.value)}
            >
              <option value="">All markets</option>
              {[...new Set(data.observations.map((o) => o.market))].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            {(["capital", "land", "months"] as const).map((k) => (
              <label key={k} className="text-xs text-muted-foreground">
                {k === "capital"
                  ? "Available capital (UGX, optional)"
                  : k === "land"
                    ? "Land available (acres)"
                    : "Income within (months)"}
                <input
                  type="number"
                  min="0"
                  className="input-fc mt-1"
                  value={filters[k]}
                  onChange={(e) => change(k, e.target.value)}
                />
              </label>
            ))}
            <label className="text-xs text-muted-foreground">
              Farming experience
              <select
                className="input-fc mt-1"
                value={filters.experience}
                onChange={(e) => change("experience", e.target.value)}
              >
                <option value="">Any experience</option>
                <option value="none">Beginner</option>
                <option value="some">Some experience</option>
                <option value="experienced">Commercial farmer</option>
              </select>
            </label>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Resource filters exclude opportunities whose entry requirements have not been verified.
          </p>
        </details>
        {data.error && (
          <p role="alert" className="mt-4 text-coral">
            {data.error}
          </p>
        )}
        {latest[0] ? (
          <div className="mt-6">
            <OpportunityCard observation={latest[0]} history={data.observations} featured />
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latest.slice(1).map((o) => (
                <OpportunityCard key={o.id} observation={o} history={data.observations} />
              ))}
            </div>
          </div>
        ) : (
          <div className="py-12">
            <h2 className="text-xl font-extrabold text-primary">
              No verified opportunities match yet
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Current demand and buyer activity have not been verified for these filters. Historical
              prices are not proof of demand. Explore an enterprise while new evidence is collected.
            </p>
          </div>
        )}
        <div className="mt-10">
          <h2 className="text-xl font-extrabold text-primary">Enterprises to investigate</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Not a trending ranking. Learn the requirements before investing.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {ENTERPRISES.filter((e) =>
              ["coffee", "maize", "matooke", "broilers"].includes(e.id),
            ).map((e) => (
              <Link
                key={e.id}
                to="/explore/$id"
                params={{ id: e.id }}
                className="group overflow-hidden rounded-2xl border border-border bg-card"
              >
                <img
                  src={enterpriseImages[e.id]}
                  onError={useFallbackImage}
                  alt={e.name}
                  width={1024}
                  height={768}
                  className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <p className="p-4 text-sm font-bold text-primary">{e.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
