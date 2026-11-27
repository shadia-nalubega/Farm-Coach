import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/fc/AuthPage";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [{ title: "Log in — Farm Coach" }, { name: "robots", content: "noindex" }],
  }),
  component: () => <AuthPage />,
});
