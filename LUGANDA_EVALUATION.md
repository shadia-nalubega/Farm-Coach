# Luganda launch gate

Status: not certified. Automated contract checks are not native-language validation.

App endpoint synthetic check on 2026-11-14: Kato generated 4.011 seconds of Luganda speech (HTTP 200); Sunbird transcription returned language lug and “Njagala okutandika kulima kasooli ndandika ntya?” (HTTP 200). Reference was “Njagala okutandika okulima kasooli. Ntandika ntya?” This establishes transport and usable audio, not native accuracy. Native microphone, fast speech, code-switched speech and background-noise testing remain unverified.

Playback update on 2026-11-14: the app now retrieves Sunbird's signed audio server-side and returns validated same-origin audio bytes. Wasswa returned a decodable 3.840-second, 24 kHz mono PCM WAV through this path. Browser checks reached the speaking state for Daniel English and Wasswa Luganda, including pause/resume, stop, language switching, a visible recoverable simulated failure and mobile-sized playback. These are transport and control checks, not evidence that a listener reviewed naturalness, warmth, pronunciation or accent. The English catalogue returned Grace, Olivia and Daniel; no African accent has been claimed or certified.

Use the scenarios in the voice-quality module. Native Luganda speakers must supply consented recordings for maize, poultry feed, yellow tomato leaves, land size, costs, mixed English/Luganda, fast speech and background noise. Compare original reference transcripts against Sunbird transcripts using word-error rate, separately from answer review. Preserve originals and corrections separately.

For each answer, have two native reviewers check language fidelity, comprehensibility, agricultural correctness, preserved numbers and next step. Separately audition Kato, Wasswa, Kizza and Ssemanda on the same sentences; score naturalness, intelligibility and friendliness. Do not select a production default from list order. The app requires explicit voice selection until reviewed.

Exercise interruption while speech is playing and while a transcription is in progress. Switch LG to EN mid-conversation and confirm English uses its existing speech and reasoning path with unchanged history.

Sunbird's retrieved OpenAPI on 2026-11-14 lists sunflower-9b, not requested sunflower-14b. No alternate model has been substituted. Specialised conversational-layer evaluation waits on confirmation of 14b availability. Language-ID returned “language not detected” for the first maize test: retain explicitly selected language, never convert uncertain classification into English routing.

Production quotas, account billing, data retention, audio-processing terms and native review remain launch prerequisites. Do not claim all Luganda tests passed without recordings, reviewed transcripts and reviewer scores.