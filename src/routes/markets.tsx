import { createFileRoute, redirect } from "@tanstack/react-router";

// Retire the legacy illustrative price table and send saved links to dated evidence.
export const Route = createFileRoute("/markets")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/opportunities" });
  },
});
