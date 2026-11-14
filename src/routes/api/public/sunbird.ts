import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { voiceFailure, voiceResponse } from '@/lib/voice-result';

export const Route = createFileRoute('/api/public/sunbird')({staticData:{sitemap:false}, server: { handlers: {
  GET: async ({ request }) => {
    const parsed = z.enum(['lug', 'eng']).safeParse(new URL(request.url).searchParams.get('language') ?? 'lug');
    if (!parsed.success) return voiceFailure('Unsupported speech language.');
    const { sunbirdCall } = await import('@/lib/sunbird.server');
    return voiceResponse(await sunbirdCall(`/tasks/voice/speakers?language=${parsed.data}`));
  },
  POST: async ({ request }) => {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return Response.json({ error: 'Request origin is not allowed.' }, { status: 403 });
    const { sunbirdCall } = await import('@/lib/sunbird.server');
    try {
      if (request.headers.get('content-type')?.includes('multipart/form-data')) {
        const form = await request.formData();
        const audio = form.get('audio');
        if (!(audio instanceof File) || audio.size > 8 * 1024 * 1024 || audio.size === 0) return voiceFailure('Record a short audio message (maximum 8 MB).');
        const body = new FormData(); body.set('audio', audio); body.set('language', 'lug');
        return voiceResponse(await sunbirdCall('/tasks/audio/transcriptions', { method: 'POST', body, signal: request.signal }));
      }
      const body = z.object({ action: z.enum(['speech', 'language_id']), text: z.string().min(1).max(6000), voice: z.string().max(100).optional(), language: z.enum(['lug', 'eng']).default('lug') }).parse(await request.json());
      if (body.action === 'language_id') return voiceResponse(await sunbirdCall('/tasks/language_id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: body.text }), signal: request.signal }));
      if (!body.voice) return voiceFailure(`Choose ${body.language === 'lug' ? 'a Luganda male' : 'an English'} voice before playback.`);
      const speakers = await sunbirdCall(`/tasks/voice/speakers?language=${body.language}`);
      if (!speakers.ok) return voiceResponse(speakers);
      const catalogue = await speakers.json() as { voices?: { name: string; gender: string }[] };
      if (!catalogue.voices?.some((item) => item.name === body.voice && (body.language === 'eng' || item.gender === 'male'))) return voiceFailure('This voice is not available for the selected language.');
      const speech = await sunbirdCall('/tasks/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: body.text, voice: body.voice, language: body.language, response_mode: 'url' }), signal: request.signal });
      if (!speech.ok) return voiceResponse(speech);
      const generated = await speech.json() as { audio_url?: unknown };
      if (typeof generated.audio_url !== 'string' || !generated.audio_url.startsWith('https://')) return voiceFailure('Sunbird returned no playable audio address. Please retry.', 502);
      try {
        const audioResponse = await fetch(generated.audio_url, { signal: AbortSignal.any([request.signal, AbortSignal.timeout(30000)]) });
        if (!audioResponse.ok) return voiceFailure(`The spoken audio could not be retrieved (${audioResponse.status}). Please retry.`, audioResponse.status);
        const declaredLength = Number(audioResponse.headers.get('content-length') ?? 0);
        if (declaredLength > 20 * 1024 * 1024) return voiceFailure('The spoken answer is too large to play. Ask for a shorter answer.');
        const bytes = await audioResponse.arrayBuffer();
        if (!bytes.byteLength || bytes.byteLength > 20 * 1024 * 1024) return voiceFailure('Sunbird returned empty or oversized audio. Please retry.', 502);
        const contentType = audioResponse.headers.get('content-type')?.split(';')[0] ?? '';
        if (!contentType.startsWith('audio/') && contentType !== 'application/octet-stream') return voiceFailure('Sunbird returned an unsupported audio format.', 502);
        return new Response(bytes, { headers: { 'Content-Type': contentType === 'application/octet-stream' ? 'audio/mpeg' : contentType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
      } catch { return voiceFailure('The spoken audio took too long to download. Your written answer is available; please retry.', 504); }
    } catch (error) {
      if (error instanceof z.ZodError || error instanceof SyntaxError) return voiceFailure('The audio or speech request was invalid.');
      return voiceFailure('Voice is temporarily unavailable. Your conversation is preserved; you can continue typing.', 503);
    }
  },
} } });
