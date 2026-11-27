import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";
import { capacitorServerFunctionTransport } from "@/lib/capacitor-runtime";

// Capacitor's default iOS WebView origin. This is intentionally the sole
// cross-origin origin; web clients continue to use normal same-origin rules.
const CAPACITOR_ORIGIN = "capacitor://localhost";
const CORS_PATH = /^\/(?:_serverFn\/|api\/)/;

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
  // The native shell is cross-origin by design. Permit only the fixed local
  // Capacitor origin, while retaining same-origin protection for web clients.
  secFetchSite: (site, ctx) =>
    site === "same-origin" ||
    ((site === "cross-site" || site === "none") &&
      ctx.request.headers.get("Origin") === CAPACITOR_ORIGIN),
  origin: (origin, ctx) => origin === CAPACITOR_ORIGIN || origin === new URL(ctx.request.url).origin,
});

const capacitorCorsMiddleware = createMiddleware().server(async ({ request, next }) => {
  const origin = request.headers.get("Origin");
  const url = new URL(request.url);
  const isCapacitorApiRequest =
    origin === CAPACITOR_ORIGIN && CORS_PATH.test(url.pathname);

  if (!isCapacitorApiRequest) return next();

  const headers = new Headers({
    "Access-Control-Allow-Origin": CAPACITOR_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers") ?? "authorization, content-type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin, Access-Control-Request-Headers",
  });

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

  const downstream = await next();
  const response = downstream instanceof Response ? downstream : downstream.response;
  const responseHeaders = new Headers(response.headers);
  for (const [key, value] of headers) {
    if (key.toLowerCase() !== "vary") responseHeaders.set(key, value);
  }
  const vary = new Set(
    [...(responseHeaders.get("Vary")?.split(",") ?? []), "Origin", "Access-Control-Request-Headers"].map((value) => value.trim()),
  );
  responseHeaders.set("Vary", [...vary].join(", "));
  const corsResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
  return downstream instanceof Response ? corsResponse : { ...downstream, response: corsResponse };
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
// Enabling Lovable Cloud adds functionMiddleware: [attachSupabaseAuth], the bearer token that
// requireSupabaseAuth server functions need. Add it by hand only if Lovable Cloud or a
// user-managed Supabase project is connected, no middleware here sets Authorization, and the
// project did not intentionally replace it.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth, capacitorServerFunctionTransport],
  requestMiddleware: [capacitorCorsMiddleware, errorMiddleware, csrfMiddleware],
}));
