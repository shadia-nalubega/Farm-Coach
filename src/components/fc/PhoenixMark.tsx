import { cn } from "@/lib/utils";

/** Phoenix emblem: rising wings shaped like leaves, a seed-drop body and a growth sprout crest. */
export function PhoenixMark({ className, title = "Farm Coach" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-9 w-9", className)} role="img" aria-label={title}>
      <defs>
        <linearGradient id="fc-wing" x1="0" y1="1" x2="0.6" y2="0">
          <stop offset="0" stopColor="var(--royal)" />
          <stop offset="1" stopColor="var(--plum)" />
        </linearGradient>
        <linearGradient id="fc-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--coral)" />
          <stop offset="1" stopColor="color-mix(in oklab, var(--coral) 70%, white)" />
        </linearGradient>
      </defs>
      {/* left wing */}
      <path d="M31 40 C 22 38, 10 30, 6 14 C 14 20, 20 22, 26 22 C 22 26, 24 32, 31 36 Z" fill="url(#fc-wing)" />
      <path d="M30 34 C 22 31, 15 25, 12 18 C 18 22, 23 23, 27 23" fill="none" stroke="var(--lavender)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      {/* right wing */}
      <path d="M33 40 C 42 38, 54 30, 58 14 C 50 20, 44 22, 38 22 C 42 26, 40 32, 33 36 Z" fill="url(#fc-wing)" />
      <path d="M34 34 C 42 31, 49 25, 52 18 C 46 22, 41 23, 37 23" fill="none" stroke="var(--lavender)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      {/* body / seed */}
      <path d="M32 18 C 37 24, 38 32, 32 44 C 26 32, 27 24, 32 18 Z" fill="url(#fc-flame)" />
      {/* head + sprout crest */}
      <circle cx="32" cy="14" r="3.2" fill="var(--coral)" />
      <path d="M32 11 C 32 7, 35 5, 38 5 C 38 8, 35 10, 32 11 Z" fill="var(--forest)" />
      {/* tail roots / ground */}
      <path d="M32 44 C 30 50, 26 54, 22 57 M32 44 L32 58 M32 44 C 34 50, 38 54, 42 57" stroke="var(--plum)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function PhoenixLockup({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <PhoenixMark className="h-9 w-9" />
      <span className={cn("text-lg font-extrabold tracking-tight", light ? "text-primary-foreground" : "text-primary")}>
        Farm<span className="text-coral"> Coach</span>
      </span>
    </span>
  );
}
