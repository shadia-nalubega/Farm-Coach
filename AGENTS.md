<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Farm Coach architecture
- Knowledge base (enterprises, districts, zones, prices) lives in `src/lib/data.ts`; UI and AI prompt both read it so advice and screens stay consistent.
- Recommendation scoring is a pure function in `src/lib/recommend.ts` with tests beside it, so ranking rules stay verifiable.
- Guest-first: user data (chat, district, farms, assessments, language) is stored in localStorage via `useLocalState`, read after hydration to avoid SSR mismatch.
- AI chat streams from the server route `src/routes/api/chat.ts` through Lovable AI Gateway Responses helpers in `src/server/ai/`; keys never reach the browser.
- Chat UI is hand-built (not AI Elements) to match the Phoenix brand with a single persisted conversation.
- Opportunity observations and weekly briefs are Cloud-backed with explicit source dates; pure assessment logic never infers demand from prices, so evidence remains auditable.
- Owner access uses a separate user_roles table and authenticated server checks on every commercial action; guest device data remains private and is not counted as registered farmer activity.
- Sunbird voice runs through the linked server-only connector with explicit Luganda/English codes, editable transcripts, selectable catalogued voices and same-origin audio bytes; native certification is a separate release gate.
- Agricultural news is Cloud-backed from verified official feeds with original URLs, separate publication/retrieval dates, deduplication and source status; articles never automatically become opportunity recommendations.
- Weather charts use validated provider forecasts only; historical illustrative rainfall arrays are not plotted as measured or current weather.
## Agent rules
- Do not create new git branches. Work on the currently checked-out branch.
- Do not commit or push. I will do that myself.
- Never force push or rewrite pushed history.