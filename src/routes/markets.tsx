import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/fc/AppShell";
import { MARKETS, PRICES, PRICES_AS_OF, formatUGX, type MarketName } from "@/lib/data";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/markets")({staticData:{sitemap:false},
  head: () => ({
    meta: [
      { title: "Uganda market prices in UGX — Farm Coach" },
      { name: "description", content: "Wholesale and retail prices for matooke, maize, beans, coffee, eggs and more at Owino, Nakasero, Kalerwe, Mbarara, Gulu and Mbale." },
      { property: "og:title", content: "Uganda market prices — Farm Coach" },
      { property: "og:description", content: "Compare farm produce prices across Ugandan markets." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Markets,
});

function Markets() {
  const { t } = useLang();
  const [market, setMarket] = useState<MarketName>("Owino (St. Balikuddembe)");
  return (
    <>
      <PageHeader eyebrow={t("nav_markets")} title="What your produce sells for" body={`Illustrative planning estimates only — not observed current market prices. Always confirm with buyers before you sell.`} />
      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        <p className="mb-5 text-sm text-muted-foreground">These legacy figures and trend arrows are demonstration estimates, not verified observations. <Link to="/opportunities" className="font-bold text-royal">View sourced market evidence</Link>.</p>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {MARKETS.map((m) => <button key={m} onClick={() => setMarket(m)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${market === m ? "bg-primary text-primary-foreground" : "bg-card text-primary"}`}>{m}</button>)}
        </div>
        <div className="mt-5 overflow-hidden rounded-3xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-4 py-3 sm:px-6">Commodity</th><th className="px-4 py-3 text-right">Wholesale</th><th className="hidden px-4 py-3 text-right sm:table-cell">Retail (Kampala)</th><th className="hidden px-4 py-3 text-right md:table-cell">Cheapest market</th><th className="px-4 py-3 text-right sm:px-6">Illustration</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PRICES.map((p) => {
                const best = (Object.entries(p.wholesale) as [MarketName, number][]).sort((a, b) => b[1] - a[1])[0];
                const T = p.trend === "up" ? TrendingUp : p.trend === "down" ? TrendingDown : Minus;
                return (
                  <tr key={p.commodity}>
                    <td className="px-4 py-3 sm:px-6"><p className="font-bold text-primary">{p.commodity}</p><p className="text-xs text-muted-foreground">per {p.unit}</p></td>
                    <td className="px-4 py-3 text-right font-bold">{formatUGX(p.wholesale[market])}</td>
                    <td className="hidden px-4 py-3 text-right sm:table-cell">{formatUGX(p.retail)}</td>
                    <td className="hidden px-4 py-3 text-right text-xs md:table-cell"><span className="font-semibold text-forest">Best: {best?.[0].split(" (")[0]}</span></td>
                    <td className="px-4 py-3 text-right sm:px-6"><T className={`ml-auto h-4 w-4 ${p.trend === "up" ? "text-forest" : p.trend === "down" ? "text-coral" : "text-muted-foreground"}`} aria-label={p.trend} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Need a buyer or better price? <Link to="/ask" search={{ q: `Where can I get the best price for my produce near ${market}?` }} className="font-bold text-royal">Ask Farm Coach</Link></p>
      </section>
    </>
  );
}
