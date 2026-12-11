import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Sprout } from "lucide-react";
import farmImage from "@/assets/hero-farm.jpg";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  authClient,
  authRedirectUrl,
  isNativeApp,
  signInWithGoogleInSystemBrowser,
  syncNativeSessionToWebClient,
} from "@/lib/capacitor-runtime";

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
    authClient()
      .auth.getSession()
      .then(({ data }) => {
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
          setMessage(
            openError instanceof Error ? openError.message : "Could not open Google sign-in.",
          );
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
    <main className="auth-page">
      <section className="auth-card" aria-label="Farm Coach account access">
        <header className="auth-header">
          <Link to="/" className="auth-header-brand" aria-label="Farm Coach home">
            <span className="auth-brand-icon">
              <Sprout aria-hidden="true" />
            </span>
            <strong>Farm Coach</strong>
          </Link>
          <Link to="/" className="auth-home">
            <ArrowLeft aria-hidden="true" />
            Back to home
          </Link>
        </header>
        <div className="auth-stage">
          <img src={farmImage} alt="Green farmland in Uganda" className="auth-landscape" />
          <div className="auth-panel">
            <div className="auth-content">
              {!recovery && !signedIn && (
                <nav className="auth-tabs" aria-label="Account access">
                  <Link
                    to="/signup"
                    aria-current={signup ? "page" : undefined}
                    className={`auth-tab${signup ? " auth-tab-active" : ""}`}
                  >
                    Sign up
                  </Link>
                  <Link
                    to="/auth"
                    aria-current={!signup ? "page" : undefined}
                    className={`auth-tab${!signup ? " auth-tab-active" : ""}`}
                  >
                    Log in
                  </Link>
                </nav>
              )}
              <h1 className="auth-title">
                {recovery
                  ? "Reset your password"
                  : signedIn
                    ? "Welcome to Farm Coach"
                    : signup
                      ? "Create an account"
                      : "Welcome back"}
              </h1>
              <p className="auth-description">
                {recovery
                  ? "Choose a new password for your account."
                  : signup
                    ? "Start farming with a clearer plan."
                    : "Log in to your farming workspace and continue where you left off."}
              </p>
              {signedIn && !recovery ? (
                <div className="auth-form-stack">
                  <Button className="auth-submit" onClick={() => void continueAfterAuth()}>
                    Open my dashboard <ArrowRight aria-hidden="true" />
                  </Button>
                  <p className="auth-note">Your account is signed in.</p>
                </div>
              ) : recovery ? (
                <form
                  className="auth-form-stack"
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
                    minLength={8}
                  />
                  <Button className="auth-submit" type="submit">
                    Update password <ArrowRight aria-hidden="true" />
                  </Button>
                </form>
              ) : (
                <>
                  <form className="auth-form-stack" onSubmit={submit}>
                    {signup && (
                      <label className="auth-field">
                        Full name
                        <input
                          required
                          autoComplete="name"
                          className="auth-input"
                          placeholder="Your full name"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                        />
                      </label>
                    )}
                    <label className="auth-field">
                      Email address
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        className="auth-input"
                        placeholder="name@example.com"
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
                      <label className="auth-field">
                        Confirm password
                        <input
                          type="password"
                          required
                          autoComplete="new-password"
                          minLength={8}
                          className="auth-input"
                          placeholder="Enter your password again"
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                        />
                      </label>
                    )}
                    {!signup && (
                      <div className="auth-forgot">
                        <button type="button" onClick={() => void resetPassword()}>
                          Forgot password?
                        </button>
                      </div>
                    )}
                    <Button className="auth-submit" type="submit" disabled={busy}>
                      {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
                      {!busy && <ArrowRight aria-hidden="true" />}
                    </Button>
                  </form>
                  <div className="auth-divider">
                    <span />
                    or continue with
                    <span />
                  </div>
                  <Button
                    variant="outline"
                    className="auth-google"
                    disabled={busy}
                    onClick={() => void google()}
                  >
                    <GoogleMark />
                    Continue with Google
                  </Button>
                </>
              )}
              {message && (
                <p role="status" className="auth-message">
                  {message}
                </p>
              )}
              {!signedIn && !recovery && (
                <p className="auth-switch">
                  {signup ? "Already have an account?" : "New to Farm Coach?"}{" "}
                  <Link to={signup ? "/auth" : "/signup"}>
                    {signup ? "Log in" : "Create an account"}
                  </Link>
                </p>
              )}
            </div>
          </div>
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
    <label className="auth-field">
      {label}
      <span className="auth-password-wrap">
        <input
          type={visible ? "text" : "password"}
          required
          autoComplete={label === "New password" ? "new-password" : "current-password"}
          minLength={minLength}
          className="auth-input auth-password-input"
          placeholder={label === "New password" ? "Enter a new password" : "Enter your password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="auth-password-toggle"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0a11 11 0 0 0-9.85 7.05l3.69 2.84c.87-2.6 3.3-5.53 6.16-5.53Z"
      />
    </svg>
  );
}
