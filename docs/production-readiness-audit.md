# Farm Coach production readiness audit

Audit date: 2026-11-26

The architecture and feature tables below capture the pre-change audit. The implementation and QA section records the follow-up work and final verification.

## Architecture

- React 19, TypeScript, TanStack Start/Router, Vite, Tailwind CSS 4, and TanStack Query.
- npm (`package-lock.json`) and Bun (`bun.lock`, `bunfig.toml`) are both present. The repo does not declare a Node version or a dedicated typecheck script.
- SSR and route handling use TanStack Start. `src/start.ts` installs CSRF and error middleware plus Supabase auth attachment; `src/server.ts` wraps the Start server entry with error handling.
- UI routes live in `src/routes`; server handlers live in file routes and `src/lib/*functions.ts`; shared agricultural data and recommendation logic live in `src/lib/data.ts` and `src/lib/recommend.ts`.
- Vite currently imports `@lovable.dev/vite-tanstack-config`, which adds framework/build plugins and targets Cloudflare through Nitro. Vercel deployment is not yet configured.

## Integrations and environment

- Supabase JS backs authentication, owner role checks, opportunity/news/evidence queries, and server-side imports. A service-role client exists only in server code. Schema/migration files are managed under `drizzle/` and are outside this cleanup's permitted scope.
- AI chat calls the Lovable AI Gateway from `src/routes/api/chat.ts` using server-side `LOVABLE_API_KEY`; verified observations may be retrieved from Supabase and supplied to the prompt.
- Sunbird speech and transcription call the Lovable connector gateway from `src/lib/sunbird.server.ts`, with credentials kept server-side.
- Open-Meteo supplies validated district forecasts directly to the weather UI. Agricultural news and opportunity observations are Cloud-backed; scheduled import endpoints use cron authentication.
- `.env.example` documents Supabase public/server keys, gateway keys, Sunbird key, service-role key, and cron secrets by name. The local `.env` was not inspected or copied.
- Browser-visible `VITE_*` variables are limited to Supabase public configuration. Secrets use server-only names.

## Lovable coupling

| Area                           | Finding                                                                                                                                                          | Audit decision                                                                                                                                                           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Vite/build config              | Lovable package provides Vite plugins, environment injection, and Cloudflare/Nitro defaults.                                                                     | Replaced with TanStack Start + Nitro's Vercel preset. The Lovable Vite config dependency was removed.                                                                    |
| OAuth wrapper                  | `src/integrations/lovable/index.ts` wraps Supabase OAuth and adds a Lovable identity provider. Its header marks it generated.                                    | The sign-in screen now calls Supabase Google OAuth directly; preserve the generated wrapper and its package dependency.                                                  |
| Error reporting                | `src/lib/lovable-error-reporting.ts` forwards boundary errors to editor-only telemetry.                                                                          | Not needed for runtime or deployment; local console logging remains.                                                                                                     |
| Supabase preview storage       | Generated `previewAuthStorage.ts` brokers sessions only inside Lovable editor previews.                                                                          | Generated file is protected by project instructions; retain it unless regenerated/changed through its owning workflow. Outside a preview it falls back to local storage. |
| AI and Sunbird gateways        | Active server routes rely on Lovable gateway URLs and server-only credentials.                                                                                   | Must remain under current project architecture rules; Vercel requires these integrations/secrets for AI and voice parity.                                                |
| `.lovable` metadata            | `project.json` identifies the starter template; `north-star/north-star.md` is product context. The north-star file itself says to ask before deleting/reverting. | Removed the unused `project.json`; preserve the north-star file and keep its containing folder.                                                                          |
| Database and generated clients | Drizzle migrations/schema and generated Supabase clients carry explicit ownership rules.                                                                         | Do not hand-edit or delete.                                                                                                                                              |

## Feature inventory from code inspection

These are code-level findings only; service journeys have not yet been exercised in this audit.

| Feature                        | Current implementation                                                                                                                                                           | Status / remaining proof                                                                                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration and sign-in       | Guest-first product; owner sign-in supports Supabase email/password, password reset, Google via Lovable OAuth wrapper, and Lovable identity. No public farmer registration flow. | Owner role is separately checked server-side. A valid owner account and OAuth dashboard settings are needed for end-to-end verification.                              |
| Profiles and saved information | Farms, assessments, district, language, and chat history persist in browser local storage after hydration.                                                                       | No cloud profile sync; data remains device-local.                                                                                                                     |
| AI assistant                   | Streaming chat API, Uganda-focused system prompt, local knowledge base, and optional verified market evidence.                                                                   | Requires Lovable gateway key and live Supabase config. No AI-provider call has been verified in this audit.                                                           |
| Farm plans and recommendations | Local planner plus deterministic scoring by zone, land, capital, experience, and objective; unit tests exist beside recommendation logic.                                        | Estimates depend on the curated data in `src/lib/data.ts`; not a guaranteed return or buyer quote.                                                                    |
| Crop and livestock guidance    | Enterprise catalog includes crop and livestock entries, requirements, cycles, costs, revenue estimates, and risks.                                                               | Catalog evidence/refresh process is a content maintenance task; no extension-service expert review was performed here.                                                |
| News                           | Official-feed import, deduplication, source status, dated articles, and Supabase-backed browsing.                                                                                | Needs Supabase and configured job scheduling/cron secret for fresh imports.                                                                                           |
| English and Luganda            | UI language provider and AI language prompt support both languages.                                                                                                              | Existing `LUGANDA_EVALUATION.md` says native quality certification is still pending; string-by-string parity and native speaker evaluation remain open.               |
| Voice                          | Browser speech recognition for input plus Sunbird transcription and generated audio, with editable transcript and voice selection.                                               | Requires microphone permission, browser recognition support, Sunbird connector and gateway. Native device/browser and native-speaker quality checks are not complete. |
| Resource-based opportunities   | Opportunity filters support district, region, enterprise, capital, land, timing, and experience. Recommendation ranking is pure/local.                                           | Current evidence depends on Cloud imports; insufficient verified evidence correctly yields no opportunities.                                                          |
| Market information             | The legacy static illustration table has been removed. `/markets` redirects to sourced opportunities; chat uses dated observations.                                              | Shared indicative enterprise planning figures remain clearly identified for planning and are not presented as live market quotes.                                     |
| Weather                        | Open-Meteo forecast is schema-validated and displays an explicit forecast/source/retrieval label; no sample data is shown on errors.                                             | Requires network/provider availability and location selection; actual forecast fetch not verified in this audit.                                                      |
| Mobile layout                  | Responsive Tailwind layouts, compact navigation sheet, and narrow-grid/table treatments are present.                                                                             | No device matrix/browser journey has yet been run. Native mobile packaging has not been implemented.                                                                  |

## Risks and deployment blockers

1. Vite's Lovable config is coupled to Cloudflare defaults and does not establish a Vercel output/runtime.
2. The README still describes the Lovable starter, and the sitemap canonical origin is `phoenix-farm-companion.lovable.app`.
3. Vercel environment values and Supabase Auth redirect URLs have not been configured or verified.
4. AI and Sunbird need Lovable gateway credentials under the current architecture constraints; removing these would remove product features.
5. Database-backed functions need an existing compatible Supabase project and schema. Do not run migrations or write to production as part of readiness work.
6. Both npm and Bun lockfiles exist; choose npm for documented setup unless Bun is intentionally selected.
7. Scheduled news/evidence imports require an external scheduler or Vercel Cron configuration and a shared secret.
8. A Vercel preview deployment cannot be certified until project access, environment variables, Supabase callbacks, and a deployment are available.

## Recommended implementation sequence

1. Keep the existing application architecture and make a dedicated feature branch.
2. Replace the starter README with Farm Coach setup, service configuration, deployment, testing, and mobile-readiness docs.
3. Replace the Lovable build wrapper with supported TanStack Start + Nitro/Vercel configuration, then validate local build and routes.
4. Remove only unused Lovable-specific auth/editor tooling, preserving generated files, the north-star context, Supabase, and the required AI/connector gateways.
5. Correct production origin and environment variable documentation; configure external callbacks/cron in dashboards only when authorized and credentials are available.
6. Run clean dependency installation, lint, type checking, automated tests, and production build; record any service journeys that cannot be tested without credentials.
7. Assess Capacitor separately; do not begin app-store release work.

## External deployment guidance

Current TanStack and Vercel documentation describes Vercel deployment of TanStack Start through the Nitro Vite plugin, with explicit Vercel framework configuration available when auto-detection is insufficient. The repository needs to be migrated and built locally before any preview can be treated as verified. See [TanStack Start hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting) and [Vercel's TanStack Start guide](https://vercel.com/kb/guide/deploy-a-tanstack-start-app-to-vercel).

## Implementation and QA update

- The Vite build uses TanStack Start and Nitro's explicit Vercel preset. `vercel.json` identifies the TanStack Start framework, and `package.json` declares Node.js `>=22.12.0`.
- The owner sign-in screen now uses Supabase Google OAuth directly. The generated Lovable OAuth wrapper remains unused by the screen and is retained because its source file is marked auto-generated.
- Lovable editor error forwarding and the unused `.lovable/project.json` template metadata were removed. `.lovable/north-star/north-star.md` remains.
- The old `/markets` illustration table and home quick action were removed; `/markets` redirects to sourced opportunities. Shared indicative planning data remains available to the planner and AI prompt.
- A clean `npm ci` completed. The production build emitted Vercel output under `.vercel/output` with a Node.js 24 runtime. Vercel account/project access is unavailable, so no remote preview was created.
- Automated suite: 9 files and 26 tests passed. TypeScript and changed-file Prettier checks passed.
- Repository-wide `npm run lint` still fails on the pre-existing whole-repository Prettier backlog (about 1,500 formatting errors in the initial baseline). With the formatting rule disabled, ESLint reported warnings but no code errors after the RSS parser's explicit `any` was replaced by a typed record.
- The Vercel build reports existing warnings for the large weather client chunk and deprecated `createServerFn().inputValidator()` calls in the news and business functions. Neither warning prevents a production build.
- Local HTTP smoke check: `/`, `/auth`, `/ask`, `/planner`, `/explore`, `/weather`, `/opportunities`, and `/sitemap.xml` returned 200; `/markets` returned 307 to opportunities. `/news` returned 500 because `SUPABASE_SERVICE_ROLE_KEY` was absent in the local runtime. The `.env` file contents were not inspected.
- Desktop/mobile browser journeys were not completed because the Computer Use session was stopped. Responsive layouts were reviewed in code, but device, microphone, Google OAuth, AI, and Sunbird behavior remain unverified.
