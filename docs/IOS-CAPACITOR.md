# iOS packaging with Capacitor

FarmCoach remains one TanStack Start application. The normal `npm run build` is
still the Vercel SSR deployment. `npm run build:capacitor` builds the same route
tree and UI into a local SPA shell under `.vercel/output/static`; the native app loads
those packaged files. It does not use `server.url` or serve its UI from Vercel.
The local app calls the existing Vercel server for TanStack server functions,
chat, and Sunbird voice over HTTPS.

The display name `FarmCoach` is provisional until Maxwell confirms the official
name. The bundle ID fallback `com.example.farmcoach` is only a reserved local
placeholder. Do not sign or distribute a build with it. Replace it with an
identifier from the organisation's own registered domain before signing.

## Build locally

Prerequisites: Node.js 22.12 or newer and npm.

1. Set these build-time values in the shell or a local `.env` file (never commit
   `.env`):

   ```text
   VITE_CAPACITOR_API_ORIGIN=https://<the-existing-vercel-origin>
   VITE_SUPABASE_URL=<the-existing-supabase-url>
   VITE_SUPABASE_PUBLISHABLE_KEY=<the-existing-public-client-key>
   CAPACITOR_APP_ID=<organisation-owned-reverse-domain-bundle-id>
   ```

   `VITE_CAPACITOR_API_ORIGIN` must be the HTTPS origin only, with no path or
   trailing endpoint. These Vite-prefixed settings are public app configuration,
   never private credentials.

2. Run `npm ci`.
3. Run `npm run build:capacitor` to create the local SPA assets.
4. Run `npx cap sync ios` to copy assets and native plugin code into iOS.
5. Open `ios/App/App.xcworkspace` in Xcode on a Mac to build/run locally.

The normal Vercel deployment continues to use `npm run build`; no Vercel
configuration or backend deployment target is changed by the Capacitor build.

## API origin, CORS, CSRF, and sessions

In the native shell, TanStack's `/_serverFn/*` fetches and the `/api/*` chat and
voice requests are sent to `VITE_CAPACITOR_API_ORIGIN`. The existing Vercel
server functions and route handlers remain the only backend. The Vercel Start
request middleware returns CORS headers only for the default iOS Capacitor
origin `capacitor://localhost` and the server-function/API paths. The CSRF
middleware allows that exact cross-site origin while keeping same-origin checks
for web requests. It does not enable credentialed cross-origin requests.

Supabase sessions continue to use the existing persistent client-side storage
on the app's local WebView origin. Server-function middleware sends the current
Supabase access token as a Bearer header; server-side protected actions keep
their current authentication checks. No Vercel session cookie is assumed or
shared across the website and native app. HTTPS is required for the Vercel API.

## Google and email authentication

On iOS, Google OAuth opens through Capacitor Browser outside the app's WKWebView.
Supabase's PKCE flow redirects the short-lived authorization code to
`farmcoach://auth/callback`; Capacitor App receives the URL and exchanges that
code in the app using the PKCE verifier already held in app storage. The URL
scheme is registered in `ios/App/App/Info.plist`. The app also uses this
callback for email confirmation and password recovery. `farmcoach` is a
provisional scheme; choose and register an organisation-approved unique scheme
before distribution if the organisation requires one.

Manual provider setup is required:

1. In Supabase Authentication URL Configuration, add
   `farmcoach://auth/callback` to the redirect URL allow-list. Keep the current
   website redirect URLs for Vercel/web users.
2. Confirm Google is enabled as a Supabase provider and that its OAuth client
   redirects back to the Supabase Auth callback URL. The Google provider should
   not be configured to redirect directly to the app scheme.
3. Test email confirmation, password recovery, Google cancellation, and a full
   sign-in/sign-out cycle on a real iPhone. This repository cannot verify the
   organisation's Supabase or Google console settings.

The PKCE verifier stays in local app storage, so intercepting the custom-scheme
authorization code alone is not sufficient to complete the exchange. A
custom-scheme handler is not exclusive on iOS; a universal link on a domain
owned by the organisation can be considered later if the organisation wants a
verified domain callback.

## Codemagic setup

`codemagic.yaml` provides a macOS/Xcode workflow that installs npm dependencies,
builds the SPA assets, syncs Capacitor, applies the configured bundle ID, signs
the IPA using Codemagic's code-signing setup, then supports TestFlight upload.
It does not submit to the public App Store. The workflow's integration name and
variable group are placeholders to connect to the organisation's existing
Codemagic account; no credentials are stored here.

In the existing Codemagic app, create the `farmcoach_ios` variable group:

- `BUNDLE_ID`: the final App ID / bundle identifier registered to the
  organisation's Apple Developer team. It must match `CAPACITOR_APP_ID` used by
  the Capacitor config during sync.
- `VITE_CAPACITOR_API_ORIGIN`: the production Vercel origin.
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`: the public client
  configuration for the same Supabase project used by Vercel.

Then:

1. Connect the organisation's existing App Store Connect integration in
   Codemagic and change `REPLACE_WITH_EXISTING_INTEGRATION_NAME` in
   `codemagic.yaml` to its exact integration name.
2. Add or fetch an App Store distribution certificate and provisioning profile
   for the confirmed bundle ID in Codemagic. The Apple Developer team must be
   enrolled and the identifier registered.
3. Create the app record in App Store Connect and set the app name after
   confirmation with Maxwell. Configure privacy, category, age rating, support
   URL, and screenshots there.
4. Select `farmcoach-ios-testflight` in Codemagic. The workflow uploads to
   TestFlight after a successful signed build; it never submits to public App
   Store review.

The Codemagic account owner must confirm its integration name, variable-group
permissions, Apple team, bundle ID, certificate/profile, and App Store Connect
app record. Those account-specific values cannot be inferred from this local
repository.

## Mobile checks and current limits

- Geolocation, microphone capture, audio playback, and local browser storage
  use browser APIs; no extra native plugin was added for them. The generated
  iOS app needs microphone/speech permission descriptions and must be tested
  against iOS WebKit behavior.
- External links that request a new tab open through Capacitor Browser.
- Luganda recordings are sent as in-memory `FormData` to the existing HTTPS
  Sunbird endpoint; no local file system plugin was added.
- English Web Speech recognition, background/resume behavior, keyboard layout,
  safe areas, auth redirects, and streaming playback still need real-device
  validation.
- This Windows environment cannot run Xcode, sign an IPA, or test on an iPhone.
  Do not consider the app distribution-ready until Codemagic produces a signed
  build and the organisation tests it on real devices.

## References

- [Capacitor configuration](https://capacitorjs.com/docs/config)
- [Capacitor iOS setup](https://capacitorjs.com/docs/ios)
- [TanStack Start SPA mode and server endpoints](https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode)
- [Codemagic iOS signing](https://docs.codemagic.io/yaml-code-signing/signing-ios/)
- [Codemagic App Store Connect publishing](https://docs.codemagic.io/yaml-publishing/app-store-connect/)
