import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapPathForLocation, isSitemapRouteIncluded, sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";
import { ENTERPRISES } from "@/lib/data";

const BASE_URL = "https://phoenix-farm-companion.lovable.app";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        const routeId = "/explore/$id";
        if (isSitemapRouteIncluded(router.routesById[routeId])) {
          for (const e of ENTERPRISES) {
            const location = router.buildLocation({ to: "/explore/$id", params: { id: e.id }, search: () => ({}), hash: "" });
            const path = sitemapPathForLocation(router, location, routeId);
            if (path) entries.push({ path });
          }
        }
        if (entries.length === 0) return new Response("No pages are included in this sitemap.", { status: 404, headers: { "Cache-Control": "no-store" } });
        return new Response(sitemapXML(BASE_URL, entries), { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});
