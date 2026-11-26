import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Owner sign in — Farm Coach" },
      {
        name: "description",
        content:
          "Secure sign-in for Farm Coach business owners. Farming advice stays free without an account.",
      },
      { property: "og:title", content: "Owner sign in — Farm Coach" },
      { property: "og:description", content: "Secure business management access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Auth,
});

function Auth() {
  const navigate = Route.useNavigate();
  const query = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRecovery(window.location.hash.includes("type=recovery"));
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  async function login() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMessage(error.message);
    else navigate({ to: "/business" });
  }

  async function signInWithGoogle() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth` },
    });
    setBusy(false);
    if (error) setMessage(error.message);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <ShieldCheck className="h-8 w-8 text-royal" />
      <h1 className="mt-4 text-3xl font-extrabold text-primary">Owner sign in</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Business access requires an assigned owner role. Farmers do not need an account for basic
        advice.
      </p>
      {recovery ? (
        <form
          className="mt-6 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const { error } = await supabase.auth.updateUser({ password });
            setMessage(error?.message ?? "Password updated.");
            if (!error) setRecovery(false);
          }}
        >
          <label className="text-sm">
            New password
            <input
              type="password"
              minLength={8}
              required
              className="input-fc mt-2"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <Button type="submit">Update password</Button>
        </form>
      ) : signedIn ? (
        <div className="mt-6 space-y-3">
          <Button asChild>
            <Link to="/business">Open business management</Link>
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await query.cancelQueries();
              query.clear();
              await supabase.auth.signOut();
              setSignedIn(false);
              navigate({ to: "/auth", replace: true });
            }}
          >
            Sign out
          </Button>
        </div>
      ) : (
        <>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void login();
            }}
            className="mt-6 space-y-4"
          >
            <label className="block text-sm">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                className="input-fc mt-2"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="block text-sm">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                className="input-fc mt-2"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <div className="mt-4 space-y-3">
            <Button variant="outline" onClick={signInWithGoogle} className="w-full" disabled={busy}>
              Continue with Google
            </Button>
          </div>
          <Button
            variant="link"
            onClick={async () => {
              if (!email) {
                setMessage("Enter your email first.");
                return;
              }
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth`,
              });
              setMessage(error?.message ?? "Check your email for a password reset link.");
            }}
          >
            Reset password
          </Button>
        </>
      )}
      {message && (
        <p role="status" className="mt-4 text-sm text-coral">
          {message}
        </p>
      )}
    </div>
  );
}
