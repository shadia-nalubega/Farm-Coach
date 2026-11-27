import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import farmImage from "@/assets/hero-farm.jpg";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { authClient, authRedirectUrl, isNativeApp, signInWithGoogleInSystemBrowser, syncNativeSessionToWebClient } from "@/lib/capacitor-runtime";

export function AuthPage({ initialSignup = false }: { initialSignup?: boolean }) {
  const navigate = useNavigate();
  const [signup, setSignup] = useState(initialSignup);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);

  const continueAfterAuth = useCallback(async () => {
    const saved = window.sessionStorage.getItem("fc.returnTo");
    window.sessionStorage.removeItem("fc.returnTo");
    if (saved) {
      try {
        const destination = new URL(saved, window.location.origin);
        if (
          destination.origin === window.location.origin &&
          !["/auth", "/signup"].includes(destination.pathname)
        ) {
          window.location.assign(`${destination.pathname}${destination.search}${destination.hash}`);
          return;
        }
      } catch {
        /* Use the dashboard if a saved destination is invalid. */
      }
    }
    await navigate({ to: "/dashboard" });
  }, [navigate]);

  useEffect(() => {
    const updateRecoveryState = () => setRecovery(window.location.hash.includes("type=recovery"));
    updateRecoveryState();
    authClient().auth.getSession().then(({ data }) => {
      if (data.session && !window.location.hash.includes("type=recovery")) {
        setSignedIn(true);
        void continueAfterAuth();
      }
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session && !window.location.hash.includes("type=recovery")) {
        setSignedIn(true);
        void continueAfterAuth();
      }
    });
    window.addEventListener("hashchange", updateRecoveryState);
    return () => {
      authListener.subscription.unsubscribe();
      window.removeEventListener("hashchange", updateRecoveryState);
    };
  }, [continueAfterAuth]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (signup && password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
    setBusy(true);
    const result = signup
      ? await authClient().auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: authRedirectUrl() },
        })
      : await authClient().auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (result.data.session) await syncNativeSessionToWebClient();
    if (signup && !result.data.session) {
      setMessage("Check your email to confirm your account, then log in.");
      return;
    }
    await continueAfterAuth();
  }

  async function google() {
    setBusy(true);
    const { data, error } = await authClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: authRedirectUrl(),
        ...(isNativeApp() ? { skipBrowserRedirect: true } : {}),
      },
    });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    // Native Google sign-in runs in the system browser, never inside the
    // WKWebView. Supabase returns via a PKCE code to the registered app link.
    if (isNativeApp()) {
      if (data.url) {
        try {
          await signInWithGoogleInSystemBrowser(data.url);
        } catch (openError) {
          setMessage(openError instanceof Error ? openError.message : "Could not open Google sign-in.");
        }
      }
    }
  }

  async function resetPassword() {
    if (!email) {
      setMessage("Enter your email address first.");
      return;
    }
    const { error } = await authClient().auth.resetPasswordForEmail(email, {
      redirectTo: authRedirectUrl({ recovery: true }),
    });
    setMessage(error?.message ?? "Check your email for a password reset link.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-6 sm:px-6 sm:py-10">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-soft lg:grid-cols-2">
        <aside className="relative hidden min-h-[680px] overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10">
          <img
            src={farmImage}
            alt="Green farmland in Uganda"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/45 to-primary/20" />
          <div className="relative z-10 flex items-center gap-3 rounded-2xl bg-black/15 p-3 text-white backdrop-blur-sm">
            <span className="text-xl font-extrabold tracking-tight text-white">Farm Coach</span>
          </div>
          <div className="relative z-10 max-w-md text-white">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">
              Agricultural information and services
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight">
              Your farm workspace, in one place.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">
              Access location-based guidance, farm plans and trusted agricultural resources.
            </p>
          </div>
        </aside>
        <div className="mx-auto w-full max-w-md p-6 sm:p-10 lg:py-12">
          <Link
            to="/"
            aria-label="Farm Coach home"
            className="inline-flex items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-royal"
          >
            <span className="text-xl font-extrabold tracking-tight text-primary">
              Farm<span className="text-coral"> Coach</span>
            </span>
          </Link>
          <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-primary">
            {recovery
              ? "Reset your password"
              : signedIn
                ? "Welcome to Farm Coach"
                : signup
                  ? "Create your account"
                  : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {recovery
              ? "Choose a new password for your account."
              : signup
                ? "Start planning your farming journey with practical, evidence-based guidance."
                : "Log in to your farming workspace and continue where you left off."}
          </p>
          {signedIn && !recovery ? (
            <div className="mt-7 space-y-3">
              <Button className="w-full" onClick={() => void continueAfterAuth()}>
                Open my dashboard
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Your account is signed in.
              </p>
            </div>
          ) : recovery ? (
            <form
              className="mt-7 space-y-4"
              onSubmit={async (event) => {
                event.preventDefault();
                const { error } = await authClient().auth.updateUser({ password });
                setMessage(error?.message ?? "Password updated. You can now log in.");
                if (!error) setRecovery(false);
              }}
            >
              <PasswordInput
                label="New password"
                value={password}
                onChange={setPassword}
                visible={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
              <Button className="w-full" type="submit">
                Update password
              </Button>
            </form>
          ) : (
            <>
              <form className="mt-7 space-y-4" onSubmit={submit}>
                {signup && (
                  <label className="block text-sm font-semibold text-primary">
                    Full name
                    <input
                      required
                      autoComplete="name"
                      className="input-fc mt-2 bg-white"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </label>
                )}
                <label className="block text-sm font-semibold text-primary">
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    className="input-fc mt-2 bg-white"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <PasswordInput
                  label="Password"
                  value={password}
                  onChange={setPassword}
                  visible={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                  minLength={signup ? 8 : undefined}
                />
                {signup && (
                  <label className="block text-sm font-semibold text-primary">
                    Confirm password
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      minLength={8}
                      className="input-fc mt-2 bg-white"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                  </label>
                )}
                {!signup && (
                  <div className="-mt-1 text-right">
                    <button
                      type="button"
                      className="text-sm font-semibold text-royal hover:underline"
                      onClick={() => void resetPassword()}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
                <Button
                  className="h-11 w-full rounded-[0.675rem] px-6 text-base"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? "Please wait…" : signup ? "Create Account" : "Login"}
                </Button>
              </form>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                or continue with
                <span className="h-px flex-1 bg-border" />
              </div>
              <Button
                variant="outline"
                className="h-11 w-full rounded-[0.675rem] bg-white px-6 text-base"
                disabled={busy}
                onClick={() => void google()}
              >
                Continue with Google
              </Button>
              {!signup && (
                <div className="mt-4 text-center text-sm text-muted-foreground">
                  New to Farm Coach?{" "}
                  <Link to="/signup" className="font-bold text-royal hover:underline">
                    Create an account
                  </Link>
                </div>
              )}
              {signup && (
                <div className="mt-4 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link to="/auth" className="font-bold text-royal hover:underline">
                    Log in
                  </Link>
                </div>
              )}
            </>
          )}
          {message && (
            <p role="status" className="mt-4 rounded-xl bg-secondary p-3 text-sm text-primary">
              {message}
            </p>
          )}
          <Link
            to="/"
            className="mt-6 block text-center text-xs font-semibold text-muted-foreground hover:text-primary"
          >
            Back to Farm Coach
          </Link>
        </div>
      </section>
    </main>
  );
}

function PasswordInput({
  label,
  value,
  onChange,
  visible,
  onToggle,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  minLength?: number | undefined;
}) {
  return (
    <label className="block text-sm font-semibold text-primary">
      {label}
      <span className="relative mt-2 block">
        <input
          type={visible ? "text" : "password"}
          required
          autoComplete={label === "New password" ? "new-password" : "current-password"}
          minLength={minLength}
          className="input-fc bg-white pr-12"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-2 inline-flex w-10 items-center justify-center text-muted-foreground"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}
