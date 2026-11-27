import { Link, useRouter } from "@tanstack/react-router";
import { ChevronDown, LogOut, Menu, MessageCircle, Mic } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLang, type DictKey } from "@/lib/i18n";
import { PhoenixLockup } from "./PhoenixMark";
import { LocationPicker } from "./LocationPicker";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import coach from "@/assets/coach-portrait.jpg";

type AppNavItem = { to: string; key: DictKey };
const APP_NAV: AppNavItem[] = [
  { to: "/dashboard", key: "nav_dashboard" },
  { to: "/ask", key: "nav_ask" },
  { to: "/opportunities", key: "nav_opportunities" },
  { to: "/planner", key: "nav_planner" },
  { to: "/explore", key: "nav_explore" },
  { to: "/markets", key: "nav_markets" },
  { to: "/news", key: "nav_news" },
  { to: "/weather", key: "nav_weather" },
  { to: "/brief", key: "nav_brief" },
  { to: "/community", key: "nav_community" },
];
const PRIMARY_APP_NAV = [APP_NAV[1]!, APP_NAV[4]!, APP_NAV[3]!, APP_NAV[6]!, APP_NAV[7]!];
const MORE_APP_NAV = [APP_NAV[0]!, APP_NAV[2]!, APP_NAV[5]!, APP_NAV[8]!, APP_NAV[9]!];

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div
      className="inline-flex rounded-full bg-secondary p-1 text-xs font-bold"
      role="group"
      aria-label="Language"
    >
      {(["en", "lg"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-3 py-1.5 ${lang === l ? "bg-primary text-primary-foreground" : "text-secondary-foreground hover:bg-card"}`}
        >
          {l === "en" ? "EN" : "LG"}
        </button>
      ))}
    </div>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const publicLinks = [
    { href: "#guidance", label: "How FarmCoach helps" },
    { href: "#enterprises", label: "Farming options" },
    { href: "#services", label: "Services" },
  ];
  return (
    <div className="public-site min-h-screen bg-background text-foreground">
      <header className="public-header sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="FarmCoach home" className="shrink-0">
            <PhoenixLockup />
          </Link>
          <nav aria-label="Public navigation" className="ml-8 hidden items-center gap-1 lg:flex">
            {publicLinks.map((item) => (
              <a key={item.href} href={item.href} className="public-nav-link">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LangToggle />
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden px-2 sm:inline-flex sm:px-3"
            >
              <Link to="/auth">Login</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="public-cta hidden h-10 w-auto justify-center rounded-full px-4 text-sm sm:inline-flex sm:h-11 sm:px-5"
            >
              <Link to="/signup">Sign Up</Link>
            </Button>
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary lg:hidden"
                  aria-label="Open landing page menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(20rem,calc(100vw-1rem))] bg-background">
                <SheetHeader>
                  <SheetTitle className="text-left">
                    <PhoenixLockup />
                  </SheetTitle>
                </SheetHeader>
                <nav aria-label="Public navigation" className="mt-6 grid gap-1">
                  {publicLinks.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="public-nav-link rounded-xl px-3 py-3"
                    >
                      {item.label}
                    </a>
                  ))}
                  <Link
                    to="/auth"
                    onClick={() => setMenuOpen(false)}
                    className="public-nav-link rounded-xl px-3 py-3"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="public-nav-link rounded-xl px-3 py-3"
                  >
                    Sign Up
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="public-footer mt-16 border-t border-border bg-card px-4 py-7 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <PhoenixLockup />
          <span>Practical farming guidance for Uganda and East Africa.</span>
          <Link to="/auth" className="font-semibold text-primary">
            Log in
          </Link>
        </div>
      </footer>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/auth" });
  }
  const navLink = (item: AppNavItem, mobile = false) => (
    <Link
      key={item.to}
      to={item.to as never}
      onClick={() => setOpen(false)}
      className={`${mobile ? "flex w-full items-center rounded-md px-3 py-3 text-sm" : "app-main-link inline-flex items-center whitespace-nowrap"} font-semibold text-muted-foreground transition hover:bg-secondary hover:text-primary`}
      activeProps={{ className: "app-main-link-active" }}
    >
      {t(item.key)}
    </Link>
  );
  return (
    <div className="app-shell min-h-screen bg-background">
      <div className="app-nav-theme">
        <div className="app-utility-bar">
          <div className="mx-auto flex min-h-8 max-w-[1440px] items-center px-4 sm:px-6">
            <span>Farm Coach · Agricultural Information System</span>
            <span className="ml-auto hidden sm:inline">Uganda</span>
          </div>
        </div>
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
            <Link to="/dashboard" aria-label="Farm Coach dashboard" className="shrink-0">
              <PhoenixLockup />
            </Link>
            <nav
              aria-label="Main navigation"
              className="ml-auto hidden min-w-0 items-center gap-1 xl:flex"
            >
              {PRIMARY_APP_NAV.map((item) => navLink(item))}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1 rounded-md text-muted-foreground"
                  >
                    More <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="app-nav-theme">
                  {MORE_APP_NAV.map((item) => (
                    <DropdownMenuItem key={item.to} asChild>
                      {navLink(item)}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
            <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-3">
              <LangToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden gap-2 rounded-md xl:inline-flex"
                  >
                    Account <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="app-nav-theme">
                  <DropdownMenuItem asChild>
                    <Link to="/planner">Profile & farms</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <button
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary xl:hidden"
                    aria-label="Open navigation menu"
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="app-nav-theme w-[min(20rem,calc(100vw-1rem))] overflow-y-auto bg-card"
                >
                  <SheetHeader>
                    <SheetTitle className="text-left">
                      <PhoenixLockup />
                    </SheetTitle>
                  </SheetHeader>
                  <nav aria-label="Main navigation" className="mt-6 space-y-1">
                    {APP_NAV.map((item) => navLink(item, true))}
                    <Link
                      to="/planner"
                      onClick={() => setOpen(false)}
                      className="flex w-full items-center rounded-md px-3 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-primary"
                    >
                      Profile & farms
                    </Link>
                  </nav>
                  <Button variant="outline" className="mt-5 w-full" onClick={signOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Button>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>
        <LocationPicker />
      </div>
      <div className="mx-auto max-w-[1440px]">
        <main className="pb-8">{children}</main>
      </div>
    </div>
  );
}

export function FarmCoachWidget({ inApp = false }: { inApp?: boolean }) {
  return (
    <div
      className={`${inApp ? "w-full max-w-xl" : "w-full"} flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-primary shadow-soft sm:gap-4 sm:p-4`}
    >
      <img
        src={coach}
        alt=""
        width={48}
        height={48}
        className="h-11 w-11 shrink-0 rounded-full object-cover object-top sm:h-12 sm:w-12"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-extrabold text-primary">Farm Coach</p>
        <p className="truncate text-xs text-muted-foreground">
          Ask a farming question in English or Luganda.
        </p>
      </div>
      <Link
        to="/ask"
        search={{ mode: "voice" }}
        aria-label="Talk to Farm Coach"
        title="Talk to Farm Coach"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition hover:brightness-110"
      >
        <Mic className="h-5 w-5" />
      </Link>
      <Link to="/ask" className="sr-only">
        Ask a farming question
      </Link>
      <Link
        to="/ask"
        search={{ mode: undefined }}
        aria-label="Chat with Farm Coach"
        title="Chat with Farm Coach"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-royal"
      >
        <MessageCircle className="h-5 w-5" />
      </Link>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  body,
  children,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
        {title}
      </h1>
      {body && <p className="mt-3 max-w-2xl text-base text-muted-foreground">{body}</p>}
      {children}
    </section>
  );
}
