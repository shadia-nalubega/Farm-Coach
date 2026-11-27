import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/fc/AuthPage";

export const Route = createFileRoute("/signup")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [{ title: "Create an account — Farm Coach" }, { name: "robots", content: "noindex" }],
  }),
  component: () => <AuthPage initialSignup />,
});
