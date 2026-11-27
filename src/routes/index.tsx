import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, MapPin, Store, Tractor } from "lucide-react";
import hero from "@/assets/hero-farm.jpg";
import { FarmCoachWidget } from "@/components/fc/AppShell";
import { PhoenixMark } from "@/components/fc/PhoenixMark";
import { Button } from "@/components/ui/button";
import { enterpriseImages, useFallbackImage } from "@/lib/enterprise-images";
import { ENTERPRISES } from "@/lib/data";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "FarmCoach — Practical guidance for your farming journey" },
      {
        name: "description",
        content:
          "Explore what you can grow or raise, how to start with the resources you have, and what to consider before investing in farming in Uganda.",
      },
      { property: "og:title", content: "FarmCoach — Practical guidance for your farming journey" },
      {
        property: "og:description",
        content: "Practical farming guidance for aspiring and small-scale farmers in Uganda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t } = useLang();
  const services = [
    {
      title: "Explore Farming Opportunities",
      body: "Compare enterprises with your location, land, budget and available resources.",
      icon: Compass,
      to: "/opportunities" as const,
    },
    {
      title: "Learn About Farming",
      body: "Read practical crop and livestock guides for getting started in Uganda.",
      icon: BookOpen,
      to: "/explore" as const,
    },
    {
      title: "Create My First Farm",
      body: "Save a farm, record what you have and prepare a seasonal plan.",
      icon: Tractor,
      to: "/planner" as const,
    },
    {
      title: "Explore Farm Markets",
      body: "Review sourced prices and market information where available.",
      icon: Store,
      to: "/markets" as const,
    },
  ];
  const questions = [t("q1"), t("q2"), t("q3"), t("q4"), t("q5")];
  const enterprises = ["coffee", "matooke", "passion", "broilers", "layers", "tilapia"];
  const heroTiles = [
    {
      id: "coffee",
      label: "Coffee & crops",
      className: "landing-orbit-tile landing-orbit-tile-coffee",
    },
    {
      id: "dairy",
      label: "Livestock",
      className: "landing-orbit-tile landing-orbit-tile-livestock",
    },
    { id: "tilapia", label: "Fisheries", className: "landing-orbit-tile landing-orbit-tile-fish" },
  ];

  return (
    <div className="public-landing">
      <section className="landing-hero">
        <div className="landing-hero-inner mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[0.98fr_1.02fr] lg:gap-12 lg:py-14">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">
              <MapPin className="h-4 w-4" /> Uganda · Farming guidance
            </p>
            <h1 className="landing-display mt-5 max-w-2xl">{t("hero_title")}</h1>
            <p className="mt-5 max-w-xl text-base leading-7 sm:text-lg">{t("hero_body")}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                asChild
                className="public-cta landing-hero-cta h-13 rounded-[10px] px-6 text-base sm:text-lg"
              >
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
            <div className="landing-assistant-card mt-6">
              <FarmCoachWidget />
            </div>
          </div>
          <div className="landing-hero-visual" aria-hidden="true">
            <div className="landing-orbit-landscape">
              <img src={hero} alt="" width={1600} height={1008} fetchPriority="high" />
            </div>
            {heroTiles.map((tile) => (
              <div className={tile.className} key={tile.id}>
                <img src={enterpriseImages[tile.id]} alt="" />
                <span>{tile.label}</span>
              </div>
            ))}
            <div className="landing-orbit-core">
              <PhoenixMark className="h-12 w-12" />
              <span>FarmCoach</span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="guidance"
        className="landing-section mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="max-w-md">
            <p className="landing-kicker">A good place to begin</p>
            <h2 className="landing-heading mt-3">{t("five_title")}</h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
              Start with the questions on your mind. FarmCoach can help you think through your goal,
              resources and next steps.
            </p>
            <Link to="/discover" className="landing-text-link mt-5 inline-flex items-center gap-2">
              {t("find_my_fit")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {questions.map((question, index) => (
              <li key={question} className="h-full">
                <Link to="/ask" search={{ q: question }} className="landing-question-card">
                  <span className="landing-question-number">{index + 1}</span>
                  <span className="font-semibold leading-6">{question}</span>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-primary/60" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="enterprises" className="landing-enterprises">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="landing-kicker">Explore by enterprise</p>
              <h2 className="landing-heading mt-3">Farming options to learn about</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Browse practical introductions to crops, livestock and aquaculture in Uganda.
              </p>
            </div>
            <Link to="/auth" className="landing-text-link inline-flex items-center gap-2">
              Sign in to explore <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enterprises.map((id) => {
              const enterprise = ENTERPRISES.find((item) => item.id === id);
              if (!enterprise) return null;
              return (
                <Link
                  key={enterprise.id}
                  to="/explore/$id"
                  params={{ id: enterprise.id }}
                  className="landing-enterprise-card group"
                >
                  <div className="overflow-hidden bg-secondary">
                    <img
                      src={enterpriseImages[enterprise.id]}
                      onError={useFallbackImage}
                      alt={enterprise.name}
                      width={1024}
                      height={768}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <h3 className="font-bold text-primary">{enterprise.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">Explore production guide</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-primary transition group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="services"
        className="landing-section mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="max-w-2xl">
          <p className="landing-kicker">Your next step</p>
          <h2 className="landing-heading mt-3">Useful tools for your farming journey</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Sign in to use FarmCoach’s planning, learning and market tools.
          </p>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <Link key={service.title} to={service.to} className="landing-service-card group">
              <span className="landing-service-icon">
                <service.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-bold text-primary">{service.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{service.body}</p>
              <span className="landing-card-link mt-5">
                Sign in to continue{" "}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
