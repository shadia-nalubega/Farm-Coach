export function voiceFailure(error: string, providerStatus?: number) {
  return Response.json({ ok: false, error, recoverable: true, ...(providerStatus ? { provider_status: providerStatus } : {}) }, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}

/** Expected voice-provider failures are data for the voice panel, not route crashes. */
export async function voiceResponse(response: Response) {
  if (response.ok) return response;
  const body = await response.clone().json().catch(() => null) as { error?: string } | null;
  return voiceFailure(body?.error ?? 'Voice is temporarily unavailable. Your conversation is preserved.', response.status);
}
