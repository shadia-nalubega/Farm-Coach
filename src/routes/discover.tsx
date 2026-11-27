import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleAlert, MessageSquareText, Save, Sprout } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fc/AppShell";
import { DISTRICTS, ZONES, compactUGX, districtById, formatUGX, type Experience, type Objective } from "@/lib/data";
import { recommend, type Assessment } from "@/lib/recommend";
import { useLocalState, type SavedAssessment } from "@/lib/storage";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/discover")({staticData:{sitemap:false},
  head: () => ({
    meta: [
      { title: "What can I farm? — Farm Coach discovery" },
      { name: "description", content: "Five quick questions to find farming enterprises that fit your land, district and budget in Uganda." },
      { property: "og:title", content: "What can I realistically farm?" },
      { property: "og:description", content: "Get ranked farming options with costs and margins in UGX." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Discover,
});

const OBJECTIVES: { v: Objective; label: string; sub: string }[] = [
  { v: "income", label: "Earn regular income", sub: "Farming as a business" },
  { v: "food", label: "Feed my family", sub: "Food first, sell the extra" },
  { v: "invest", label: "Invest for the long term", sub: "Grow wealth over years" },
  { v: "improve", label: "Improve my existing farm", sub: "I already farm" },
];
const LAND: { v: Assessment["land"]; label: string }[] = [
  { v: "backyard", label: "Backyard / small plot" }, { v: 0.5, label: "Half an acre" }, { v: 1, label: "1 acre" },
  { v: 3, label: "2–4 acres" }, { v: 7, label: "5–10 acres" }, { v: 20, label: "More than 10 acres" },
];
const EXP: { v: Experience; label: string; sub: string }[] = [
  { v: "none", label: "I have never farmed", sub: "Complete beginner" },
  { v: "some", label: "A little", sub: "Home garden or helped family" },
  { v: "experienced", label: "Experienced", sub: "I've run a farm before" },
];
const CAPITAL = [500_000, 1_000_000, 3_000_000, 5_000_000, 10_000_000, 20_000_000, 50_000_000];

function Discover() {
  const { t } = useLang();
  const [savedDistrict, setSavedDistrict] = useLocalState<string>("fc.district", "");
  const [, setAssessments] = useLocalState<SavedAssessment[]>("fc.assessments", []);
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Partial<Assessment>>({});
  const district = a.district ?? savedDistrict;
  const steps = ["Your goal", "Land", t("district"), "Experience", "Capital"];
  const canNext = [a.objective, a.land, district, a.experience, a.capital][step] != null && [a.objective, a.land, district, a.experience, a.capital][step] !== "";

  if (step === 5) {
    const input = { ...a, district } as Assessment;
    const recs = recommend(input);
    const top = recs.slice(0, 3);
    const zone = ZONES[districtById(input.district)!.zone];
    const save = () => {
      setAssessments((p) => [{ id: String(Date.now()), createdAt: Date.now(), input, top: top.map((r) => r.enterprise.id) }, ...p].slice(0, 20));
      toast.success("Assessment saved to your Farm Planner");
    };
    return (
      <>
        <PageHeader eyebrow="Your results" title="Here's what you can realistically farm"
          body={`For ${districtById(input.district)!.name} (${zone.name}), ${input.land === "backyard" ? "a backyard" : `${input.land} acre(s)`} and ${formatUGX(input.capital)}. Figures are estimates per cycle.`}>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={save} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"><Save className="h-4 w-4" /> Save assessment</button>
            <button onClick={() => setStep(0)} className="inline-flex h-11 items-center gap-2 rounded-full bg-secondary px-5 text-sm font-bold text-primary">Change answers</button>
          </div>
        </PageHeader>
        <section className="mx-auto mt-8 grid max-w-7xl gap-4 px-4 sm:px-6 lg:grid-cols-3">
          {top.map((r, i) => (
            <article key={r.enterprise.id} className={`flex flex-col rounded-3xl border bg-card p-6 shadow-soft ${i === 0 ? "border-royal" : "border-border"}`}>
              <div className="flex items-start justify-between">
                <div>
                  {i === 0 && <span className="mb-2 inline-block rounded-md bg-secondary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-secondary-foreground">Best fit</span>}
                  <h2 className="text-xl font-extrabold text-primary">{r.enterprise.name}</h2>
                  <p className="text-sm text-muted-foreground">{r.enterprise.category} · {r.enterprise.cycle}</p>
                </div>
                <Score value={r.score} />
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <Stat label="Start with" value={`${r.units}× ${r.enterprise.unit}`} />
                <Stat label="Cost to start" value={compactUGX(r.startCost)} />
                <Stat label="Gross margin / cycle" value={compactUGX(r.margin)} good={r.margin > 0} />
                <Stat label="First income" value={`~${r.enterprise.firstIncomeMonths} months`} />
              </dl>
              <ul className="mt-5 space-y-1.5 text-sm">
                {r.reasons.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" />{x}</li>)}
                {r.cautions.map((x) => <li key={x} className="flex gap-2 text-muted-foreground"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-coral" />{x}</li>)}
              </ul>
              <div className="mt-6 flex gap-2 pt-2 mt-auto">
                <Link to="/explore/$id" params={{ id: r.enterprise.id }} className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full bg-secondary text-sm font-bold text-primary">How to start</Link>
                <Link to="/ask" search={{ q: `I'm thinking of starting ${r.enterprise.name} in ${districtById(input.district)!.name} with ${formatUGX(input.capital)}. What should I do first?` }}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full bg-primary text-sm font-bold text-primary-foreground"><MessageSquareText className="h-4 w-4" /> Ask coach</Link>
              </div>
            </article>
          ))}
        </section>
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
          <h3 className="font-bold text-primary">Other options</h3>
          <div className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
            {recs.slice(3).map((r) => (
              <Link key={r.enterprise.id} to="/explore/$id" params={{ id: r.enterprise.id }} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-muted">
                <span className="font-semibold">{r.enterprise.name}</span>
                <span className="text-sm text-muted-foreground">{r.score}/100 · {r.cautions[0] ?? "Good fit"}</span>
              </Link>
            ))}
          </div>
        </section>
      </>
    );
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">Step {step + 1} of 5 · {steps[step]}</p>
      <div className="mt-3 flex gap-1.5">{steps.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-border"}`} />)}</div>
      <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
        {["What do you want farming to do for you?", "How much land do you have?", "Where is your land?", "How much farming experience do you have?", "How much money can you put in to start?"][step]}
      </h1>
      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {step === 0 && OBJECTIVES.map((o) => <Choice key={o.v} on={a.objective === o.v} onClick={() => setA({ ...a, objective: o.v })} label={o.label} sub={o.sub} />)}
        {step === 1 && LAND.map((o) => <Choice key={String(o.v)} on={a.land === o.v} onClick={() => setA({ ...a, land: o.v })} label={o.label} />)}
        {step === 2 && DISTRICTS.map((d) => <Choice key={d.id} on={district === d.id} onClick={() => { setA({ ...a, district: d.id }); setSavedDistrict(d.id); }} label={d.name} sub={ZONES[d.zone].name} />)}
        {step === 3 && EXP.map((o) => <Choice key={o.v} on={a.experience === o.v} onClick={() => setA({ ...a, experience: o.v })} label={o.label} sub={o.sub} />)}
        {step === 4 && CAPITAL.map((c) => <Choice key={c} on={a.capital === c} onClick={() => setA({ ...a, capital: c })} label={c >= 50_000_000 ? "UGX 50M or more" : formatUGX(c)} />)}
      </div>
      <div className="mt-8 flex justify-between">
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex h-12 items-center gap-2 rounded-full px-5 font-bold text-primary disabled:opacity-30"><ArrowLeft className="h-4 w-4" /> Back</button>
        <button onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 font-bold text-primary-foreground disabled:opacity-40">
          {step === 4 ? <>See my options <Sprout className="h-4 w-4" /></> : <>Next <ArrowRight className="h-4 w-4" /></>}
        </button>
      </div>
    </section>
  );
}

function Choice({ on, onClick, label, sub }: { on: boolean; onClick: () => void; label: string; sub?: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`flex items-center justify-between gap-3 rounded-2xl border-2 bg-card p-4 text-left transition ${on ? "border-primary" : "border-transparent shadow-soft hover:border-border"}`}>
      <span><span className="block font-bold text-primary">{label}</span>{sub && <span className="block text-sm text-muted-foreground">{sub}</span>}</span>
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${on ? "bg-primary text-primary-foreground" : "border border-input"}`}>{on && <Check className="h-4 w-4" />}</span>
    </button>
  );
}
function Score({ value }: { value: number }) {
  return (
    <div className="relative flex h-14 w-14 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--forest) ${value * 3.6}deg, var(--lavender) 0)` }}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-sm font-extrabold text-primary">{value}</span>
    </div>
  );
}
function Stat({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className={`mt-0.5 font-bold ${good ? "text-forest" : "text-primary"}`}>{value}</dd></div>;
}
