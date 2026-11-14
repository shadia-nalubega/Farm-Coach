import { describe, expect, it } from 'vitest';
import { voiceFailure, voiceResponse } from './voice-result';

describe('public voice results', () => {
  it('contains a provider timeout as a recoverable in-panel result', async () => {
    const result = await voiceResponse(Response.json({ error: 'Sunbird took too long. Your conversation is preserved.' }, { status: 504 }));
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ ok: false, recoverable: true, provider_status: 504, error: 'Sunbird took too long. Your conversation is preserved.' });
  });

  it('keeps successful audio responses unchanged', async () => {
    const audio = new Response(new Uint8Array([1, 2, 3]), { status: 200, headers: { 'Content-Type': 'audio/wav' } });
    expect(await voiceResponse(audio)).toBe(audio);
  });

  it('keeps invalid recordings recoverable', async () => {
    const result = voiceFailure('Please record again.');
    expect(result.status).toBe(200);
    expect((await result.json()).error).toBe('Please record again.');
  });
});
