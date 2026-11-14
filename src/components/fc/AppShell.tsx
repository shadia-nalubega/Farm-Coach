import { Link } from "@tanstack/react-router";
import { CalendarDays, CloudSun, Home, Menu, MessageCircle, Newspaper, Sprout } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLang, type DictKey } from "@/lib/i18n";
import { PhoenixLockup } from "./PhoenixMark";
import { LocationPicker } from './LocationPicker';

const NAV: { to: "/" | "/ask" | "/explore" | "/planner" | "/news" | "/weather"; key: DictKey; icon: typeof Home }[] = [
  { to: "/", key: "nav_home", icon: Home },
  { to: "/ask", key: "nav_ask", icon: MessageCircle },
  { to: "/explore", key: "nav_explore", icon: Sprout },
  { to: "/planner", key: "nav_planner", icon: CalendarDays },
  { to: "/news", key: "nav_news", icon: Newspaper },
  { to: "/weather", key: "nav_weather", icon: CloudSun },
];

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="inline-flex rounded-full bg-secondary p-1 text-xs font-bold" role="group" aria-label="Language">
      {(["en", "lg"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`rounded-full px-3 py-1.5 transition-colors ${lang === l ? "bg-primary text-primary-foreground" : "text-secondary-foreground hover:bg-card"}`}>
          {l === "en" ? "EN" : "LG"}
        </button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Farm Coach home"><PhoenixLockup /></Link>
          <nav className="ml-6 hidden items-center gap-1 xl:flex">
            {NAV.slice(1).map((n) => (
              <Link key={n.to} to={n.to} className="rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
                activeProps={{ className: "bg-secondary text-primary" }}>
                {t(n.key)}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LangToggle />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-card text-primary shadow-soft xl:hidden" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-card">
                <SheetHeader><SheetTitle className="text-left"><PhoenixLockup /></SheetTitle></SheetHeader>
                <nav className="mt-4 flex flex-col gap-1 px-2">
                  {NAV.map((n) => (
                    <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
                      activeProps={{ className: "bg-secondary text-primary" }} activeOptions={{ exact: n.to === "/" }}>
                      <n.icon className="h-5 w-5 text-royal" />{t(n.key)}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <LocationPicker />
      <main>{children}</main>
      <footer className="mt-16 border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <PhoenixLockup />
          <p>{t("tagline")}</p>
          <Link to="/opportunities" className="text-primary">Farm Opportunities</Link>
          <Link to="/brief" className="text-primary">Weekly Farm Brief</Link>
          <Link to="/news" className="text-primary">Agricultural News</Link>
        </div>
      </footer>
    </div>
  );
}

export function PageHeader({ eyebrow, title, body, children }: { eyebrow: string; title: string; body?: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">{title}</h1>
      {body && <p className="mt-3 max-w-2xl text-base text-muted-foreground">{body}</p>}
      {children}
    </section>
  );
}
