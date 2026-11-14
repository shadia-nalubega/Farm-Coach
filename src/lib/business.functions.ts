import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
export const getBusiness=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(!admin) return {allowed:false,records:[],registered:0};
 const {data:metrics,error}=await context.supabase.rpc('business_metrics');if(error)throw new Error(error.message);
 const {data:records}=await context.supabase.from('business_records').select('*').order('created_at',{ascending:false});
 const registered=metrics && typeof metrics==='object' && !Array.isArray(metrics) && typeof metrics['registered']==='number'?metrics['registered']:0;
 return {allowed:true,records:records??[],registered};
});
export const saveBusiness=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input)=>z.object({id:z.string().uuid().optional(),kind:z.enum(['supplier','buyer','processor','finance','sponsored','agreement','referral','commission','enquiry','lead','transaction','conversion']),name:z.string().min(1).max(200),status:z.enum(['pending','active','completed','archived']),amount:z.number().min(0),notes:z.string().max(5000),url:z.string().max(2000)}).parse(input)).handler(async({data,context})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('Owner permission required.');
 if(data.url && !/^https:\/\//.test(data.url))throw new Error('Use a secure https referral link.');
 const row={kind:data.kind,name:data.name,status:data.status,amount:data.amount,details:{notes:data.notes,url:data.url}};
 const result=data.id?await context.supabase.from('business_records').update(row).eq('id',data.id):await context.supabase.from('business_records').insert(row);
 if(result.error)throw new Error(result.error.message);return {ok:true};
});
export const importMarketData=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('Owner permission required.');
 const {importWfp}=await import('./market-import.server');return importWfp(context.supabase);
});
export const publishBrief=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('Owner permission required.');
 const {generateBrief}=await import('./market-import.server');return generateBrief(context.supabase);
});