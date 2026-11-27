import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/fc/AppShell";

export const Route = createFileRoute("/community")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [{ title: "Farmer community — Farm Coach" }, { name: "robots", content: "noindex" }],
  }),
  component: Community,
});

function Community() {
  return (
    <>
      <PageHeader
        eyebrow="Farmer community"
        title="Learn from other farmers"
        body="Find practical guidance from people who know your enterprise and region."
      />
      <section className="mx-auto mt-8 max-w-3xl px-4 sm:px-6">
        <div className="rounded-3xl border border-dashed border-border bg-card p-8 text-center sm:p-12">
          <Users className="mx-auto h-10 w-10 text-royal" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            Experienced farmer profiles are not available yet
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Farm Coach has no farmer directory, discussion or messaging service connected yet, so
            there are no profiles to browse or contact. A useful community needs opt-in farmer
            profiles, enterprise and location filters, consent-based contact, reporting and
            moderation, plus a clear distinction between verified credentials and self-reported
            experience. Profiles will appear when those services are available.
          </p>
        </div>
      </section>
    </>
  );
}
