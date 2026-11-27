import { createMiddleware } from "@tanstack/react-start";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

const MOBILE_AUTH_CALLBACK = "farmcoach://auth/callback";
const capacitorApiOrigin = import.meta.env["VITE_CAPACITOR_API_ORIGIN"]?.replace(/\/+$/, "");
let nativeSupabase: ReturnType<typeof createClient<Database>> | undefined;
const handledNativeAuthCodes = new Set<string>();

function getApiOrigin(): URL {
  if (!capacitorApiOrigin) {
    throw new Error("VITE_CAPACITOR_API_ORIGIN is required in the native app build.");
  }
  const url = new URL(capacitorApiOrigin);
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error("VITE_CAPACITOR_API_ORIGIN must be an HTTPS origin without a path or credentials.");
  }
  return url;
}

function isCapacitorApp() {
  return Capacitor.isNativePlatform();
}

export function apiUrl(path: string): string {
  if (!path.startsWith("/")) throw new Error("API paths must be absolute paths.");
  if (isCapacitorApp()) {
    return `${getApiOrigin().origin}${path}`;
  }
  return path;
}

export function authRedirectUrl(options: { recovery?: boolean } = {}): string {
  return isCapacitorApp()
    ? `${MOBILE_AUTH_CALLBACK}${options.recovery ? "?type=recovery" : ""}`
    : `${window.location.origin}/auth`;
}

/** Use PKCE on native without changing the generated web Supabase client. */
export function authClient() {
  if (!isCapacitorApp()) return supabase;
  if (!nativeSupabase) {
    const url = import.meta.env["VITE_SUPABASE_URL"];
    const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Supabase public configuration is required in the native build.");
    nativeSupabase = createClient<Database>(url, key, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: false },
    });
  }
  return nativeSupabase;
}

export async function syncNativeSessionToWebClient(): Promise<void> {
  if (!isCapacitorApp()) return;
  const { data, error } = await authClient().auth.getSession();
  if (error) throw error;
  if (!data.session) return;
  const { error: syncError } = await supabase.auth.setSession({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
  if (syncError) throw syncError;
}

export async function signInWithGoogleInSystemBrowser(url: string): Promise<void> {
  await Browser.open({ url, presentationStyle: "popover" });
}

export async function openExternalUrl(url: string): Promise<void> {
  if (isCapacitorApp()) await Browser.open({ url });
  else window.open(url, "_blank", "noopener,noreferrer");
}

export async function consumeNativeAuthUrl(url: string): Promise<boolean> {
  if (!isCapacitorApp() || !url.startsWith(`${MOBILE_AUTH_CALLBACK}?`)) return false;
  await Browser.close();
  const callback = new URL(url);
  const code = callback.searchParams.get("code") ?? "";
  if (!code || handledNativeAuthCodes.has(code)) return false;
  handledNativeAuthCodes.add(code);
  const { error } = await authClient().auth.exchangeCodeForSession(code);
  if (error) throw error;
  if (callback.searchParams.get("type") === "recovery") window.location.hash = "type=recovery";
  await syncNativeSessionToWebClient();
  return true;
}

/**
 * Start's RPC fetcher defaults to a same-origin /_serverFn URL. A local
 * Capacitor shell must route that request to the existing Vercel server.
 */
export const capacitorServerFunctionTransport = createMiddleware({ type: "function" }).client(
    async ({ next, fetch }) => {
    if (!isCapacitorApp()) return next();
    const base = getApiOrigin();
    const fetcher = fetch ?? globalThis.fetch;
    return next({
      fetch: (input, init) => {
        const requestUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        const absoluteUrl = new URL(requestUrl, window.location.origin);
        if (absoluteUrl.origin !== window.location.origin || !absoluteUrl.pathname.startsWith("/_serverFn/")) {
          return fetcher(input, init);
        }
        return fetcher(new URL(`${absoluteUrl.pathname}${absoluteUrl.search}`, base.origin), init);
      },
    });
  },
);

export async function installNativeAuthUrlListener(
  onAuthUrl: (url: string) => Promise<void>,
): Promise<() => void> {
  if (!isCapacitorApp()) return () => undefined;
  let active = true;
  const listener = await App.addListener("appUrlOpen", ({ url }) => {
    if (active) void onAuthUrl(url);
  });
  const launch = await App.getLaunchUrl();
  if (launch?.url && active) await onAuthUrl(launch.url);
  return () => {
    active = false;
    void listener.remove();
  };
}

export function isNativeApp(): boolean {
  return isCapacitorApp();
}
