import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Compass,
  MapPin,
  MessageSquareText,
  Mic,
  Sprout,
  Tractor,
} from "lucide-react";
import hero from "@/assets/hero-farm.jpg";
import coach from "@/assets/coach-portrait.jpg";
import passion from "@/assets/passion-fruit.jpg";
import dairy from "@/assets/dairy.jpg";
import { useLang } from "@/lib/i18n";
import { ENTERPRISES, compactUGX, grossMargin } from "@/lib/data";
import { enterpriseImages, useFallbackImage } from "@/lib/enterprise-images";
import { Button } from "@/components/ui/button";
import { HomeIntelligence } from "@/components/fc/HomeIntelligence";
import { HomeNews } from "@/components/fc/HomeNews";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Farm Coach — Your farming journey starts here" },
      {
        name: "description",
        content:
          "Talk or chat with Farm Coach to find what you can farm in Uganda, what it costs and where to sell.",
      },
      { property: "og:title", content: "Farm Coach — Your farming journey starts here" },
      {
        property: "og:description",
        content: "An intelligent farming partner for Uganda, in English and Luganda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t } = useLang();
  const quick = [
    { label: t("qa_opps"), icon: Compass, to: "/opportunities" as const },
    { label: t("qa_learn"), icon: BookOpen, to: "/explore" as const },
    { label: t("qa_farm"), icon: Tractor, to: "/planner" as const },
  ];
  const questions = [t("q1"), t("q2"), t("q3"), t("q4"), t("q5")];
  return (
    <>
      <section className="relative overflow-hidden">
        <img
          src={hero}
          alt="Matooke, maize and a greenhouse on a farm in central Uganda"
          width={1600}
          height={1008}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-scrim" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-20 sm:px-6 md:pt-28 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:pb-20">
          <div className="text-primary-foreground">
            <p className="inline-flex items-center gap-2 rounded-full bg-card/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] backdrop-blur">
              <MapPin className="h-3.5 w-3.5" /> Uganda
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {t("hero_title")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-primary-foreground/85">
              {t("hero_body")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/ask"
                search={{ mode: "voice" }}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-coral px-7 text-base font-bold text-coral-foreground shadow-soft transition hover:brightness-110"
              >
                <Mic className="h-5 w-5" /> {t("talk")}
              </Link>
              <Link
                to="/ask"
                search={{ mode: undefined }}
                className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-card px-7 text-base font-bold text-primary transition hover:bg-secondary"
              >
                <MessageSquareText className="h-5 w-5" /> {t("chat")}
              </Link>
            </div>
            <p className="mt-4 text-sm text-primary-foreground/75">{t("guest")}</p>
          </div>
          <div className="hidden rounded-3xl bg-card/95 p-5 shadow-soft backdrop-blur lg:block">
            <div className="flex items-center gap-3">
              <img
                src={coach}
                alt="Farm Coach advisor"
                width={56}
                height={56}
                className="h-14 w-14 rounded-full object-cover object-top"
              />
              <div>
                <p className="font-bold text-primary">Farm Coach</p>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                  <span className="h-2 w-2 rounded-full bg-forest" /> Ready to help
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-2xl rounded-tl-sm bg-secondary p-4 text-sm leading-relaxed text-foreground">
              "Wasuze otya! Tell me about your land and your budget, and I'll show you what can
              realistically work, what it will cost, and who will buy from you."
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {quick.map((q) => (
            <Link
              key={q.label}
              to={q.to}
              className="group flex min-h-28 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft transition hover:-translate-y-0.5 sm:p-5"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-royal">
                <q.icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-bold leading-snug text-primary sm:text-base">
                {q.label}
              </span>
              <ArrowRight className="mt-auto h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-coral" />
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 rounded-3xl bg-gradient-plum p-6 text-primary-foreground sm:p-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("five_title")}
            </h2>
            <p className="mt-3 text-primary-foreground/80">
              Answer five short questions about your goal, land, district, experience and money.
              Farm Coach ranks the enterprises that fit you, with real costs in UGX.
            </p>
            <Link
              to="/discover"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-coral px-6 font-bold text-coral-foreground"
            >
              {t("find_my_fit")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ol className="space-y-2.5">
            {questions.map((q, i) => (
              <li key={q}>
                <Button
                  asChild
                  variant="ghost"
                  className="question-glass h-auto w-full justify-start whitespace-normal rounded-2xl bg-card/10 px-4 py-3 text-left text-primary-foreground"
                >
                  <Link to="/ask" search={{ q }}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card text-sm font-extrabold text-primary">
                      {i + 1}
                    </span>
                    <span className="font-semibold">{q}</span>
                  </Link>
                </Button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">
              Productive Uganda
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
              Enterprises farmers are growing today
            </h2>
          </div>
          <Link
            to="/explore"
            className="hidden items-center gap-1 text-sm font-bold text-royal sm:inline-flex"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Feature img={passion} title="Passion fruit" sub="Fruits from month 7" id="passion" />
          <Feature img={dairy} title="Dairy cattle" sub="Daily milk income" id="dairy" />
          <div className="grid grid-cols-2 gap-3">
            {ENTERPRISES.filter((e) =>
              ["matooke", "maize", "broilers", "coffee"].includes(e.id),
            ).map((e) => (
              <Link
                key={e.id}
                to="/explore/$id"
                params={{ id: e.id }}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 hover:border-royal"
              >
                <img
                  src={enterpriseImages[e.id]}
                  onError={useFallbackImage}
                  alt={e.name}
                  width={1024}
                  height={768}
                  loading="lazy"
                  className="h-20 w-full rounded-lg object-cover transition duration-500 hover:scale-105"
                />
                <div className="mt-6">
                  <p className="font-bold text-primary">{e.name}</p>
                  <p className="text-xs font-semibold text-forest">
                    {compactUGX(grossMargin(e))} margin
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <HomeIntelligence />
      <HomeNews />
    </>
  );
}

function Feature({ img, title, sub, id }: { img: string; title: string; sub: string; id: string }) {
  return (
    <Link
      to="/explore/$id"
      params={{ id }}
      className="group relative block aspect-[4/3] overflow-hidden rounded-2xl md:aspect-auto md:min-h-72"
    >
      <img
        src={img}
        alt={title}
        loading="lazy"
        width={816}
        height={816}
        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-hero-scrim" />
      <div className="absolute bottom-0 p-5 text-primary-foreground">
        <p className="text-lg font-extrabold">{title}</p>
        <p className="text-sm text-primary-foreground/80">{sub}</p>
      </div>
    </Link>
  );
}
