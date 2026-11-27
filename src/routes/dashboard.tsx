import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  CloudSun,
  Compass,
  MessageCircle,
  Newspaper,
  Users,
} from "lucide-react";
import { HomeIntelligence } from "@/components/fc/HomeIntelligence";
import { HomeNews } from "@/components/fc/HomeNews";
import { PageHeader } from "@/components/fc/AppShell";
import { useLocalState, type SavedFarm } from "@/lib/storage";

export const Route = createFileRoute("/dashboard")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [{ title: "Farm dashboard — Farm Coach" }, { name: "robots", content: "noindex" }],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [farms] = useLocalState<SavedFarm[]>("fc.farms", []);
  return (
    <>
      <PageHeader
        eyebrow="Your farm workspace"
        title="Welcome to Farm Coach"
        body="Your farming assistant, plans and verified agricultural information in one place."
      >
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/ask"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 font-bold text-primary-foreground"
          >
            <MessageCircle className="h-4 w-4" />
            Ask Farm Coach
          </Link>
          <Link
            to="/planner"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-secondary px-5 font-bold text-primary"
          >
            <CalendarDays className="h-4 w-4" />
            Plan a farm
          </Link>
        </div>
      </PageHeader>
      <section className="mx-auto mt-7 grid max-w-7xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <DashboardCard
          to="/opportunities"
          icon={Compass}
          title="Farming opportunities"
          detail="Explore current sourced market observations."
        />
        <DashboardCard
          to="/planner"
          icon={CalendarDays}
          title="My farms"
          detail={`${farms.length} ${farms.length === 1 ? "farm" : "farms"} saved on this device.`}
        />
        <DashboardCard
          to="/weather"
          icon={CloudSun}
          title="Weather & climate"
          detail="View validated forecasts for your district."
        />
        <DashboardCard
          to="/news"
          icon={Newspaper}
          title="Agriculture news"
          detail="Updates from recognized agricultural publishers."
        />
      </section>
      <HomeIntelligence />
      <HomeNews />
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
          <Users className="h-6 w-6 shrink-0 text-royal" />
          <div className="flex-1">
            <h2 className="font-bold text-primary">Farmer community</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Community posts and comments aren’t connected to a backend yet, so discussions aren’t
              available in this version.
            </p>
          </div>
          <Link to="/community" className="text-sm font-bold text-royal">
            Community status <ArrowRight className="ml-1 inline h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

function DashboardCard({
  to,
  icon: Icon,
  title,
  detail,
}: {
  to: "/opportunities" | "/planner" | "/weather" | "/news";
  icon: typeof Compass;
  title: string;
  detail: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-border bg-card p-4 transition hover:border-royal"
    >
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-royal" />
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-royal" />
      </div>
      <h2 className="mt-4 font-bold text-primary">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </Link>
  );
}
