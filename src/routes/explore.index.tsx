import { createFileRoute, Link } from "@tanstack/react-router";
import { Bird, Fish, PawPrint, Search, Sprout } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/fc/AppShell";
import { ENTERPRISES, compactUGX, grossMargin, type Enterprise } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { enterpriseImages, useFallbackImage } from "@/lib/enterprise-images";
import { Button } from '@/components/ui/button';

export const Route = createFileRoute("/explore/")({staticData:{sitemap:false},
  head: () => ({
    meta: [
      { title: "Explore farming in Uganda — Farm Coach" },
      { name: "description", content: "Crops, livestock, poultry and fish enterprises with costs, margins, varieties and how to start." },
      { property: "og:title", content: "Explore farming in Uganda" },
      { property: "og:description", content: "Compare enterprises by cost, margin and time to first income." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Explore,
});

export const catIcon = { Crop: Sprout, Livestock: PawPrint, Poultry: Bird, Fisheries: Fish } as const;
const CATS = ["All", "Crop", "Livestock", "Poultry", "Fisheries"] as const;

function Explore() {
  const { t, lang } = useLang();
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");
  const list = ENTERPRISES.filter((e) => (cat === "All" || e.category === cat) && (e.name + e.nameLg + e.summary).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader eyebrow={t("nav_explore")} title="Find an enterprise that fits you" body="Every figure is an estimate in UGX for one unit and one production cycle. Open any enterprise to see varieties, spacing, inputs, pests and steps to start." />
      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-5"><div><h2 className="text-xl font-extrabold text-primary">Farm Opportunities</h2><p className="mt-2 text-sm text-muted-foreground">Discover dated market evidence and what to investigate next.</p></div><Button asChild><Link to="/opportunities">Explore opportunities</Link></Button></div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex gap-1.5 overflow-x-auto">
            {CATS.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${cat === c ? "bg-primary text-primary-foreground" : "bg-card text-primary"}`}>{c}</button>
            ))}
          </div>
          <label className="relative sm:ml-auto sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search crops or animals" className="h-11 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm outline-none focus:border-royal" />
          </label>
        </div>
        {list.length === 0 ? (
          <p className="mt-10 rounded-2xl bg-card p-8 text-center text-muted-foreground">Nothing matches "{q}". Try another word, or <Link to="/ask" search={{ q: `Tell me about farming ${q} in Uganda` }} className="font-bold text-royal">ask Farm Coach</Link>.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((e) => <EnterpriseCard key={e.id} e={e} lg={lang === "lg"} />)}
          </div>
        )}
      </section>
    </>
  );
}

function EnterpriseCard({ e, lg }: { e: Enterprise; lg: boolean }) {
  const Icon = catIcon[e.category];
  const gm = grossMargin(e);
  return (
    <Link to="/explore/$id" params={{ id: e.id }} className="flex flex-col rounded-3xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
      {enterpriseImages[e.id] && <img src={enterpriseImages[e.id]} onError={useFallbackImage} alt={e.name} width={1024} height={768} loading="lazy" className="mb-4 aspect-[16/9] w-full rounded-xl object-cover" />}
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-royal"><Icon className="h-5 w-5" /></span>
        <div>
          <h2 className="font-extrabold text-primary">{e.name}</h2>
          <p className="text-xs text-muted-foreground">{lg ? e.nameLg : e.category} · {"●".repeat(e.difficulty)}{"○".repeat(3 - e.difficulty)} effort</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{e.summary}</p>
      <div className="mt-auto grid grid-cols-3 gap-2 pt-5 text-center text-xs">
        <div className="rounded-xl bg-muted p-2"><p className="text-muted-foreground">Cost</p><p className="font-bold text-primary">{compactUGX(e.costPerUnit)}</p></div>
        <div className="rounded-xl bg-muted p-2"><p className="text-muted-foreground">Margin</p><p className="font-bold text-forest">{compactUGX(gm)}</p></div>
        <div className="rounded-xl bg-muted p-2"><p className="text-muted-foreground">Income in</p><p className="font-bold text-primary">{e.firstIncomeMonths} mo</p></div>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">per {e.unit}</p>
    </Link>
  );
}
