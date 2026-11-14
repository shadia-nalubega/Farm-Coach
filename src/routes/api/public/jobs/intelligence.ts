import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';
export const Route=createFileRoute('/api/public/jobs/intelligence')({staticData:{sitemap:false},server:{handlers:{POST:async({request})=>{
 const failure=await authenticateCronRequest(request);if(failure)return failure;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {importWfp,generateBrief}=await import('@/lib/market-import.server');
 try{const imported=await importWfp(supabaseAdmin);const brief=await generateBrief(supabaseAdmin);return Response.json({imported,brief});}catch(e){return Response.json({error:e instanceof Error?e.message:'Evidence update unavailable. Last observations retained.'},{status:502});}
}}}});