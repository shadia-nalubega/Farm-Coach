import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const getNews = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url)
    return { articles: [], sources: [], error: "The agricultural news service is not configured." };
  const client = publicClient(url, key);
  const [articles, sources] = await Promise.all([
    client
      .from("news_articles")
      .select("*")
      .order("publication_date", { ascending: false })
      .limit(400),
    // Source status is server-only; expose only public-safe columns, never raw error text.
    import("@/integrations/supabase/client.server")
      .then(({ supabaseAdmin }) =>
        supabaseAdmin
          .from("news_source_status")
          .select("source_organization,feed_url,last_attempt_at,last_success_at,status")
          .order("source_organization"),
      )
      .catch(() => null),
  ]);
  return {
    articles: articles.data ?? [],
    sources: sources?.data ?? [],
    error: articles.error
      ? "Verified agricultural news could not be loaded. Please try again later."
      : null,
  };
});

export const getNewsArticle = createServerFn({ method: "GET" })
  .inputValidator((id: string) => z.string().uuid().parse(id))
  .handler(async ({ data: id }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) return null;
    const result = await publicClient(url, key)
      .from("news_articles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return result.data;
  });
