import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';

export const Route = createFileRoute('/api/public/jobs/news')({staticData:{sitemap:false}, server: { handlers: { POST: async ({ request }) => {
  const failure = await authenticateCronRequest(request);
  if (failure) return failure;
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { importAgriculturalNews } = await import('@/lib/news-import.server');
    const result = await importAgriculturalNews(supabaseAdmin);
    return Response.json(result);
  } catch {
    return Response.json({ error: 'News sources could not be refreshed. The last verified stories have been retained.' }, { status: 502 });
  }
} } } });
