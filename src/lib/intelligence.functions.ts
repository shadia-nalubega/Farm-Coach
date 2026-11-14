import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export const getIntelligence = createServerFn({method:'GET'}).handler(async()=>{
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']; const url=process.env['SUPABASE_URL'];
 if(!key || !url) return { observations: [], briefs: [], error:'Market evidence service is not configured.' };
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers); if(key.startsWith('sb_') && headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization'); headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const [observations,briefs]=await Promise.all([client.from('market_observations').select('*').eq('verified',true).order('observation_date',{ascending:false}).limit(500),client.from('weekly_briefs').select('*').order('week_start',{ascending:false}).limit(52)]);
 return {observations:observations.data??[],briefs:briefs.data??[],error: observations.error || briefs.error ? 'Could not load verified evidence. Please try again later.' : null};
});