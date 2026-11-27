import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, MapPin, Plus, Trash2, Tractor } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fc/AppShell";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DISTRICTS, ENTERPRISES, compactUGX, districtById, enterpriseById, formatUGX, grossMargin } from "@/lib/data";
import { useLocalState, type SavedAssessment, type SavedFarm } from "@/lib/storage";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/planner")({staticData:{sitemap:false},
  head: () => ({
    meta: [
      { title: "Farm Planner — My farms & Uganda season calendar" },
      { name: "description", content: "Plan your farm with Season A and Season B calendars for Ugandan crops and livestock." },
      { property: "og:title", content: "Farm Planner — Farm Coach" },
      { property: "og:description", content: "Your farms, saved assessments and a seasonal calendar for Uganda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Planner,
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Planner() {
  const { t } = useLang();
  const [farms, setFarms] = useLocalState<SavedFarm[]>("fc.farms", []);
  const [assessments, setAssessments] = useLocalState<SavedAssessment[]>("fc.assessments", []);
  const [district] = useLocalState<string>("fc.district", "");
  const [open, setOpen] = useState(false);
  const [calId, setCalId] = useState("maize");

  return (
    <>
      <PageHeader eyebrow={t("nav_planner")} title="Plan your farm, season by season" body="Your farms and assessments are saved on this device. Uganda has two main rainy seasons: Season A (March–June) and Season B (September–December).">
        <button onClick={() => setOpen(true)} className="mt-5 inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 font-bold text-primary-foreground"><Plus className="h-4 w-4" /> {t("qa_farm")}</button>
      </PageHeader>

      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
        <h2 className="text-lg font-extrabold text-primary">My farms</h2>
        {farms.length === 0 ? (
          <div className="mt-3 flex flex-col items-center rounded-3xl border border-dashed border-input bg-card p-10 text-center">
            <Tractor className="h-8 w-8 text-royal" />
            <p className="mt-3 font-bold text-primary">No farms yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Add your first farm to get a month-by-month plan and cost estimate. Not sure what to farm? <Link to="/discover" className="font-bold text-royal">Take the 5-question check</Link>.</p>
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {farms.map((f) => {
              const e = enterpriseById(f.enterprise)!;
              const units = f.size / Math.max(e.unitAcres, 0.0001);
              const u = e.unitAcres < 0.5 ? f.size : units;
              return (
                <article key={f.id} className="rounded-3xl border border-border bg-card p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-extrabold text-primary">{f.name}</h3>
                      <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{districtById(f.district)?.name} · {e.name}</p>
                    </div>
                    <button onClick={() => { setFarms((p) => p.filter((x) => x.id !== f.id)); toast("Farm removed"); }} aria-label={`Remove ${f.name}`} className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-coral"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">Est. cost</dt><dd className="font-bold text-primary">{compactUGX(e.costPerUnit * u)}</dd></div>
                    <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">Est. margin</dt><dd className="font-bold text-forest">{compactUGX(grossMargin(e, u))}</dd></div>
                  </dl>
                  <p className="mt-3 text-xs text-muted-foreground">Starts {MONTHS[f.startMonth]} · first income around {MONTHS[(f.startMonth + e.firstIncomeMonths) % 12]}</p>
                  <button onClick={() => setCalId(e.id)} className="mt-3 text-sm font-bold text-royal">Show in calendar</button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-primary">Seasonal calendar</h2>
          <select value={calId} onChange={(e) => setCalId(e.target.value)} className="h-10 rounded-full border border-input bg-card px-4 text-sm font-semibold text-primary">
            {ENTERPRISES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <Calendar id={calId} />
      </section>

      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <h2 className="text-lg font-extrabold text-primary">Saved assessments</h2>
        {assessments.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-card p-6 text-sm text-muted-foreground">None saved yet. <Link to="/discover" className="font-bold text-royal">Find what you can farm</Link> and tap "Save assessment".</p>
        ) : (
          <div className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
            {assessments.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <ClipboardList className="h-5 w-5 text-royal" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-primary">{a.top.map((id) => enterpriseById(id)?.name).join(", ")}</p>
                  <p className="text-xs text-muted-foreground">{districtById(a.input.district)?.name} · {a.input.land === "backyard" ? "Backyard" : `${a.input.land} acres`} · {formatUGX(a.input.capital)} · {new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
                <button onClick={() => setAssessments((p) => p.filter((x) => x.id !== a.id))} className="rounded-full p-2 text-muted-foreground hover:text-coral" aria-label="Delete assessment"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}
      </section>

      <NewFarmDialog open={open} onOpenChange={setOpen} defaultDistrict={district} onSave={(f) => { setFarms((p) => [f, ...p]); setCalId(f.enterprise); toast.success(`${f.name} added`); }} />
    </>
  );
}

function Calendar({ id }: { id: string }) {
  const e = enterpriseById(id)!;
  const isA = (m: number) => m >= 2 && m <= 5;
  const isB = (m: number) => m >= 8 && m <= 11;
  return (
    <div className="mt-4 rounded-3xl border border-border bg-card p-5">
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {MONTHS.map((m, i) => (
          <div key={m} className={`rounded-xl py-3 text-center text-xs font-bold ${isA(i) ? "bg-forest text-forest-foreground" : isB(i) ? "bg-royal text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
            {m}<span className="block text-[10px] font-semibold opacity-80">{isA(i) ? "Season A" : isB(i) ? "Season B" : "Dry"}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div><p className="text-sm font-extrabold text-forest">Season A · Mar–Jun</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{e.seasonA.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div><p className="text-sm font-extrabold text-royal">Season B · Sep–Dec</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{e.seasonB.map((s) => <li key={s}>{s}</li>)}</ul></div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Northern Uganda has one longer season (April–October); shift Season A tasks later there.</p>
    </div>
  );
}

function NewFarmDialog({ open, onOpenChange, onSave, defaultDistrict }: { open: boolean; onOpenChange: (o: boolean) => void; onSave: (f: SavedFarm) => void; defaultDistrict: string }) {
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [enterprise, setEnterprise] = useState("maize");
  const [size, setSize] = useState("1");
  const [startMonth, setStartMonth] = useState(2);
  const e = enterpriseById(enterprise)!;
  const small = e.unitAcres < 0.5;
  const d = district || defaultDistrict;
  const valid = name.trim() && d && Number(size) > 0;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl bg-card">
        <DialogHeader><DialogTitle className="text-primary">Create a farm</DialogTitle><DialogDescription>Saved on this device. You can add more later.</DialogDescription></DialogHeader>
        <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); if (!valid) return; onSave({ id: String(Date.now()), name: name.trim(), district: d, enterprise, size: Number(size), startMonth, createdAt: Date.now() }); setName(""); onOpenChange(false); }}>
          <Field label="Farm name"><input value={name} onChange={(x) => setName(x.target.value)} placeholder="e.g. Nakawa home garden" className="input-fc" /></Field>
          <Field label="District"><select value={d} onChange={(x) => setDistrict(x.target.value)} className="input-fc"><option value="">Choose district</option>{DISTRICTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
          <Field label="What will you farm?"><select value={enterprise} onChange={(x) => setEnterprise(x.target.value)} className="input-fc">{ENTERPRISES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={small ? `Units (${e.unit})` : "Size (acres)"}><input type="number" min="0.25" step="0.25" value={size} onChange={(x) => setSize(x.target.value)} className="input-fc" /></Field>
            <Field label="Start month"><select value={startMonth} onChange={(x) => setStartMonth(Number(x.target.value))} className="input-fc">{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}</select></Field>
          </div>
          <button disabled={!valid} className="h-12 w-full rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-40">Save farm</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-semibold text-foreground">{label}</span>{children}</label>;
}
