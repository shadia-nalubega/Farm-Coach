# Farm Coach mobile release plan

Assessment date: 2026-11-26

## Recommendation

Capacitor is a reasonable option for packaging the existing responsive TanStack Start application, provided the deployed web application is made available as a stable HTTPS service and the native wrapper is tested against it. This is an assessment only; no Capacitor packages, native projects, store accounts, or release submissions have been created.

The app currently depends on server routes for chat, Supabase operations, scheduled imports, and Sunbird voice. A mobile package therefore needs network access for most cloud features. Browser-local farms, assessments, district, chat, and language data remain on-device; uninstalling or clearing app storage can remove them.

## Work before building native projects

1. Choose the final public domain and application identifiers, for example a reverse-DNS Android package ID and matching iOS bundle ID owned by the publisher.
2. Confirm the production HTTPS origin, Supabase Auth redirect/deep-link handling, and preview/production environment separation.
3. Add a web app manifest, installable icon set, splash artwork, safe-area spacing, and offline/network error states where useful.
4. Decide whether the native wrapper loads the hosted web app or packages a static client. Because TanStack Start features need server endpoints, a hosted origin is the simpler fit unless a separate native/server design is approved.
5. Confirm minimum supported iOS and Android versions and the intended Capacitor plugin set.

## Permissions and platform behavior

- **Microphone:** Voice capture uses browser media APIs and a server transcription endpoint. Request permission only when the user starts recording. Provide denied-permission recovery and clear recording indicators. Add Android `RECORD_AUDIO` and iOS `NSMicrophoneUsageDescription` only after verifying the exact capture path in the chosen wrapper.
- **Camera:** No camera capture path was found in the current application. Do not request camera access unless a future feature introduces it.
- **Network:** AI, Supabase, news/opportunities, weather, and Sunbird depend on network services. Test loss of connectivity, slow requests, resume after backgrounding, and retry without losing locally saved plans or chat.
- **Navigation:** Validate the mobile menu, back behavior, deep links, safe areas, and dialogs on small devices. Keep app links on the same origin and prevent external sign-in or source links from trapping users in a web view.
- **Keyboard:** Check chat composer and forms with the software keyboard open, including viewport resize, scroll-to-input, submit controls, and dismiss behavior.
- **Voice support:** iOS and Android WebView speech-recognition support may differ from desktop browsers. Test native microphone capture and Sunbird playback on real devices; retain text chat as a complete fallback.

## Release gates

- Android: signed release build, app ID, icon/splash assets, permission review, physical-device testing, accessibility and offline testing, and Play Console metadata/policy review.
- iOS: Apple Developer account, bundle ID/provisioning, microphone usage string, icon/splash assets, physical-device testing, accessibility and offline testing, and App Store metadata/privacy disclosures.
- Both: privacy policy and data-retention description covering local storage, Supabase, AI prompts, voice recordings/transcripts, news/weather providers, and analytics (if later added); production callback URLs; crash/error monitoring; and a tested upgrade path.
- Luganda voice certification remains separate: obtain consented native-speaker recordings and evaluate transcription accuracy, pronunciation, naturalness, interruptions, and noisy environments before making quality claims.

## Suggested sequence

1. Finish Vercel preview and the responsive browser journey first.
2. Prototype Capacitor with the chosen domain and verify authentication redirects, Supabase sessions, streaming chat, recording upload, generated audio, keyboard behavior, and deep links on one Android and one iOS device.
3. Resolve platform-specific issues, then add icons/splash and only the permissions the tested features need.
4. Complete privacy, accessibility, store account, signing, and review requirements before creating release candidates.

Additional decisions needed for implementation are the publisher's domain/reverse-DNS ID, minimum OS versions, store accounts, and privacy-policy URL. None are assumed by this plan.
