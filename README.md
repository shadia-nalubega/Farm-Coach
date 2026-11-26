# Farm Coach

Farm Coach is a guest-first farming companion for people planning or growing a farm in Uganda. It combines a locally stored farm planner and recommendations with dated agricultural news, verified opportunity evidence, district forecasts, and an English/Luganda AI and voice assistant.

## Features

- Agricultural guidance across crop, livestock, poultry, and fisheries enterprises.
- Farm assessments and recommendations based on district, land, capital, experience, and goals.
- A private planner that stores farms, assessments, chat history, district, and language in the current browser.
- English and Luganda interface and chat modes.
- Sourced agricultural news and opportunity observations with source and retrieval dates.
- Validated seven-day district forecasts from Open-Meteo.
- Optional owner-only commercial tools protected by Supabase Auth and server-side role checks.
- Optional Sunbird speech recognition and generated voice responses.

Planning figures in the knowledge base are indicative estimates. Opportunity evidence and weather are shown only with their source and date; AI output must not be treated as a verified market quote or forecast.

## Stack

- React 19, TypeScript, TanStack Start/Router, Vite, and Tailwind CSS 4.
- TanStack Query and Vitest.
- Supabase Auth and Postgres through `@supabase/supabase-js`.
- Nitro for Vercel server output.
- Lovable AI Gateway and the Lovable Sunbird connector for the current AI and voice integrations.

## Project structure

```text
src/
  components/fc/       Farm Coach UI components
  integrations/        Supabase clients and auth middleware
  lib/data.ts          Shared districts, enterprises, and planning data
  lib/recommend.ts     Pure farm recommendation scoring
  lib/*.functions.ts   TanStack server functions
  routes/              Pages and API route handlers
  server/ai/           Server-side AI streaming helpers
drizzle/               Database schema and migrations (managed separately)
public/                Static public assets
```

## Requirements

- Node.js 22.12 or newer (required by the installed TanStack Start release).
- npm 10 or newer.

Use npm as the documented package manager. `bun.lock` and `bunfig.toml` remain in the repository for existing Bun users.

## Local development

```sh
git clone <repository-url>
cd phoenix-farm-companion
npm ci
cp .env.example .env
# Fill in the required values in .env using your own Supabase and service settings.
npm run dev
```

The app starts on Vite's local development URL. Without the Supabase settings, guest-only screens that do not call Supabase can still be developed, but authentication and cloud-backed data will be unavailable.

## Environment variables

Set secrets in your local `.env` or hosting provider's environment settings. Never commit `.env` or place server secrets in a `VITE_` variable.

| Variable                        | Use                                                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SUPABASE_URL`                  | Supabase project URL used by server functions.                                                                                                         |
| `SUPABASE_PUBLISHABLE_KEY`      | Supabase publishable/anon key used by server functions.                                                                                                |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server-only key for trusted admin data operations; never expose to browser code.                                                                       |
| `VITE_SUPABASE_URL`             | Supabase URL embedded in the browser client.                                                                                                           |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public Supabase key embedded in the browser client.                                                                                                    |
| `LOVABLE_API_KEY`               | Server-only credential for the current Lovable AI Gateway and Sunbird connector gateway. Required for AI chat and voice.                               |
| `UDC_SUNBIRD_AI_3_API_KEY`      | Server-only Sunbird connector credential. Required for Sunbird voice and transcription.                                                                |
| `LOVABLE_CRON_SECRET`           | Optional bearer secret protecting scheduled news and intelligence imports. The current generated auth helper reads this name; use a long random value. |
| `LOVABLE_CRON_SECRET_PREVIOUS`  | Optional previous cron secret during secret rotation; read by the current generated helper.                                                            |
| `SITE_URL`                      | Optional canonical public origin used in sitemap links, for example the production domain.                                                             |

`SUPABASE_PROJECT_ID` and the `VITE_` project ID are not used by the application and are omitted. The cron variable names remain Lovable-branded because their consumer is generated and protected from manual edits; add the same names in Vercel's server environment settings.

## Supabase setup

1. Create or select a Supabase project and add the URL and publishable key to the environment.
2. Add the project URL and deployed `/auth` callback URL to Supabase Auth's allowed redirect URLs.
3. Enable Google OAuth in Supabase if Google sign-in is needed, and configure the provider credentials in the Supabase dashboard.
4. Provision the existing application schema and row-level-security policies through the project's approved database workflow. Database files under `drizzle/` are maintained outside this application cleanup; this repository does not automatically migrate a production database.
5. Set `SUPABASE_SERVICE_ROLE_KEY` only in the server environment for admin imports and reporting.

Guest planning information remains on the user's device. It is not uploaded as a registered farmer profile.

## AI and voice services

The chat route calls the Lovable AI Gateway and reads only verified Supabase market observations when available. The Sunbird route uses the Lovable connector gateway and a server-only connector key. These credentials are not browser variables. The application can be built and hosted independently, while those two runtime features continue to depend on the configured gateway services under the current project architecture.

Voice input also depends on browser speech-recognition support and microphone permission. Sunbird connectivity does not certify the quality of generated or recognized Luganda; native-speaker evaluation remains an explicit release task.

## Vercel deployment

1. Import the Git repository into Vercel and select the **TanStack Start** framework preset.
2. Use Node.js 22.12 or newer for the project runtime/build.
3. Add the required Supabase and gateway variables from the table above in Vercel Project Settings. Keep service-role, AI gateway, Sunbird, and cron secrets server-only.
4. Set `SITE_URL` to the production site's origin and add the Vercel production and preview callback URLs to Supabase Auth as appropriate.
5. Deploy a preview first. Check server logs and manually verify login, cloud-backed news/opportunities, AI, and voice after configuring the relevant credentials.
6. Configure a scheduler to call `/api/public/jobs/news` and `/api/public/jobs/intelligence` with `Authorization: Bearer <LOVABLE_CRON_SECRET>` if automated imports are required. No production scheduler or database migration is created by this repository.

The build uses TanStack Start with Nitro's Vercel adapter. `vercel.json` makes framework detection explicit. See [TanStack Start hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting) and [Vercel's TanStack Start deployment guide](https://vercel.com/kb/guide/deploy-a-tanstack-start-app-to-vercel).

## Checks

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Automated tests cover routing, recommendation logic, weather validation, news import parsing, and voice helper behavior. Authentication, live AI, external feeds, and Sunbird require configured services and should be verified in a preview environment. The repository's current ESLint command also enforces Prettier across all source files; format files changed in a task with `npx prettier --write <file...>`.

## Mobile release assessment

The current responsive web app is a reasonable Capacitor candidate, but it is not yet a store-ready native app. See [docs/mobile-release-plan.md](docs/mobile-release-plan.md) for the staged assessment, permissions, device testing, and remaining release gates. No app-store release has been started.
