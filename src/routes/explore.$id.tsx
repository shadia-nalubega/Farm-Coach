import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Bug, Calculator, CalendarDays, Leaf, MessageSquareText, Ruler, Store } from "lucide-react";
import { useState } from "react";
import { ZONES, enterpriseById, formatUGX } from "@/lib/data";

export const Route = createFileRoute("/explore/$id")({staticData:{sitemap:false},
  loader: ({ params }) => {
    const e = enterpriseById(params.id);
    if (!e) throw notFound();
    return { id: e.id, name: e.name, summary: e.summary };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} farming in Uganda — Farm Coach` },
          { name: "description", content: loaderData.summary },
          { property: "og:title", content: `${loaderData.name} farming in Uganda` },
          { property: "og:description", content: loaderData.summary },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: "Unavailable — Farm Coach" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-2xl font-extrabold text-primary">We don't have that enterprise yet</h1>
      <Link to="/explore" className="mt-4 inline-block font-bold text-royal">Back to Explore Farming</Link>
    </div>
  ),
  component: Detail,
});

function Detail() {
  const { id } = Route.useLoaderData();
  const e = enterpriseById(id)!;
  const [units, setUnits] = useState(1);
  const cost = e.costPerUnit * units, rev = e.revenuePerUnit * units, gm = rev - cost;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/explore" className="inline-flex items-center gap-1 text-sm font-bold text-royal"><ArrowLeft className="h-4 w-4" /> All enterprises</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-coral">{e.category} · {e.nameLg}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">{e.name}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{e.summary}</p>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Block icon={Leaf} title="Recommended varieties"><ul className="list-disc space-y-1 pl-5">{e.varieties.map((v) => <li key={v}>{v}</li>)}</ul></Block>
          <Block icon={Ruler} title="Spacing & stocking">{e.spacing}</Block>
          <Block icon={Leaf} title="Fertilizer & feeding">{e.fertilizer}</Block>
          <Block icon={Bug} title="Main pests & diseases"><div className="flex flex-wrap gap-1.5">{e.pests.map((p) => <span key={p} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{p}</span>)}</div></Block>
          <Block icon={Store} title="Where you'll sell">{e.markets}</Block>
          <Block icon={CalendarDays} title="How to start"><ol className="list-decimal space-y-1.5 pl-5">{e.steps.map((s) => <li key={s}>{s}</li>)}</ol></Block>
          <Block icon={Leaf} title="Best zones">{e.zones.map((z) => ZONES[z].name).join(" · ")}</Block>
        </div>
        <aside className="h-fit rounded-3xl bg-gradient-plum p-6 text-primary-foreground lg:sticky lg:top-20">
          <p className="flex items-center gap-2 font-bold"><Calculator className="h-5 w-5" /> Gross margin calculator</p>
          <label className="mt-4 block text-sm text-primary-foreground/80">Units ({e.unit})</label>
          <div className="mt-2 flex items-center gap-2">
            <button onClick={() => setUnits((u) => Math.max(0.5, u - 0.5))} className="h-10 w-10 rounded-full bg-card/15 text-lg font-bold">−</button>
            <span className="flex-1 text-center text-2xl font-extrabold">{units}</span>
            <button onClick={() => setUnits((u) => Math.min(50, u + 0.5))} className="h-10 w-10 rounded-full bg-card/15 text-lg font-bold">+</button>
          </div>
          <dl className="mt-5 space-y-2 text-sm">
            <Row k="Total costs" v={formatUGX(cost)} />
            <Row k="Expected revenue" v={formatUGX(rev)} />
            <div className="border-t border-primary-foreground/20 pt-2"><Row k="Gross margin" v={formatUGX(gm)} big /></div>
          </dl>
          <p className="mt-3 text-xs text-primary-foreground/70">Per cycle: {e.cycle}. Estimates; actual results depend on management, weather and prices.</p>
          <Link to="/ask" search={{ q: `Help me plan ${units} × ${e.unit} of ${e.name}. What will I need and in what order?` }}
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary font-bold text-primary-foreground"><MessageSquareText className="h-4 w-4" /> Plan this with Farm Coach</Link>
        </aside>
      </div>
    </div>
  );
}
function Block({ icon: Icon, title, children }: { icon: typeof Leaf; title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-border bg-card p-5"><h2 className="mb-2 flex items-center gap-2 font-bold text-primary"><Icon className="h-4 w-4 text-forest" />{title}</h2><div className="text-sm leading-relaxed">{children}</div></section>;
}
function Row({ k, v, big }: { k: string; v: string; big?: boolean }) {
  return <div className="flex justify-between gap-3"><dt className="text-primary-foreground/80">{k}</dt><dd className={big ? "text-lg font-extrabold" : "font-bold"}>{v}</dd></div>;
}
