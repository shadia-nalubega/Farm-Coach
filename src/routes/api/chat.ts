import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, type UIMessage } from "ai";
import { createResponsesCall } from "@/server/ai/responses";
import { ENTERPRISES, ZONES, districtById, PRICES } from "@/lib/data";

function systemPrompt(lang: string, district?: string) {
  const d = districtById(district);
  const kb = ENTERPRISES.map((e) =>
    `- ${e.name}: per ${e.unit}, cost UGX ${e.costPerUnit.toLocaleString()}, revenue UGX ${e.revenuePerUnit.toLocaleString()}, cycle ${e.cycle}. Varieties: ${e.varieties.join("; ")}. Spacing: ${e.spacing}. Fertilizer: ${e.fertilizer}. Pests: ${e.pests.join(", ")}.`,
  ).join("\n");
  const prices = PRICES.map((p) => `${p.commodity} (${p.unit}): illustrative planning estimate only, not a verified current quote: ~UGX ${p.wholesale["Owino (St. Balikuddembe)"].toLocaleString()}`).join("; ");
  return `You are Farm Coach, a warm, confident Ugandan agricultural advisor in your thirties. You help ordinary people, many with little formal education, decide what to farm, how to start, what it costs, where to sell, and what to do next.
Rules:
- Use plain, everyday words. Explain any technical term in one short phrase.
- Be practical and specific to Uganda: districts, Season A (Mar–Jun) and Season B (Sep–Dec), NARO varieties, UGX costs.
- Ask one short clarifying question when you lack land, budget, district or goal.
- Keep answers short (under 180 words) unless asked for detail. Use short lists for steps.
- End with one clear next step.
- Be honest about risk; never promise profits. Say figures are estimates.
- Keep agricultural advice free and independent. Sponsorship must never change recommendations. Never invent buyers, demand, shortages or current prices. Preserve the user's original Luganda or mixed-language message; do not translate it into English first.
- ${lang === "lg" ? "Reply in Luganda (use simple Luganda; keep crop variety names and numbers as-is)." : "Reply in English unless the user writes in Luganda, then reply in Luganda."}
${d ? `- The user's district is ${d.name} (${ZONES[d.zone].name}: ${ZONES[d.zone].note}).` : ""}
Reference knowledge (indicative):
${kb}
Indicative market prices: ${prices}`;
}

export const Route = createFileRoute("/api/chat")({staticData:{sitemap:false},
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return new Response(JSON.stringify({ error: "Farm Coach is not configured yet." }), { status: 500 });
        const body = (await request.json()) as { messages: UIMessage[]; lang?: string; district?: string };
        if(!Array.isArray(body.messages) || body.messages.length>200)return Response.json({error:'Please send a valid conversation.'},{status:400});
        const messages = await convertToModelMessages(body.messages.slice(-30));
        const { createClient } = await import('@supabase/supabase-js');
        const publicKey=process.env['SUPABASE_PUBLISHABLE_KEY'];const url=process.env['SUPABASE_URL'];
        let evidence='No verified live market observations are available. Ask the farmer to confirm current quotes.';
        if(publicKey&&url){const client=createClient(url,publicKey,{auth:{persistSession:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(publicKey.startsWith('sb_'))headers.delete('Authorization');headers.set('apikey',publicKey);return fetch(input,{...init,headers});}}});const {data}=await client.from('market_observations').select('commodity,market,price,unit,observation_date,source_name,source_url,kind,detail').eq('verified',true).order('observation_date',{ascending:false}).limit(12);if(data?.length)evidence=JSON.stringify(data);}
        const call = createResponsesCall(
          request,
          { baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, model: "openai/gpt-6-astra" },
          messages,
          systemPrompt(body.lang ?? "en", body.district)+`\nRetrieved verified observations (dates matter; historical prices are not current demand): ${evidence}`,
        );
        return call.response();
      },
    },
  },
});
