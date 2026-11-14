import { afterEach, expect, it, vi } from 'vitest';
import { sunbirdCall } from './sunbird.server';

vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }), insert: async () => ({}), upsert: async () => ({}) }) } }));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
function configure() { vi.stubEnv('UDC_SUNBIRD_AI_3_API_KEY', 'test'); vi.stubEnv('LOVABLE_API_KEY', 'test'); }
it('contains failures while reading the provider response body', async () => {
 configure(); vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 200, headers: new Headers(), arrayBuffer: async () => { throw new Error('stream interrupted'); } }));
 const response = await sunbirdCall('/tasks/audio/speech');
 expect(response.status).toBe(504); expect((await response.json()).error).toContain('conversation is preserved');
});
it('treats Sunbird undecodable audio as a recoverable recording error', async () => {
 configure(); vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ detail: 'Could not decode audio' }, { status: 502 })));
 const response = await sunbirdCall('/tasks/audio/transcriptions');
 expect(response.status).toBe(422); expect((await response.json()).provider_status).toBe(502);
});
it('does not conceal genuine provider outages as recording errors', async () => {
 configure(); vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ detail: 'Service unavailable' }, { status: 502 })));
 const response = await sunbirdCall('/tasks/audio/transcriptions');
 expect(response.status).toBe(502); expect((await response.json()).error).toBe('Service unavailable');
});