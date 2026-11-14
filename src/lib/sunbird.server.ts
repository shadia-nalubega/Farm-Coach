export async function sunbirdCall(path:string,init:RequestInit={}){
 const key=process.env['UDC_SUNBIRD_AI_3_API_KEY'];const gateway=process.env['LOVABLE_API_KEY'];
 if(!key||!gateway)return Response.json({error:'Sunbird AI is not connected yet.'},{status:503});
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:state}=await supabaseAdmin.from('service_state').select('*').eq('service','sunbird').maybeSingle();
 if(state?.blocked)return Response.json({error:state.reason??'Sunbird access is paused. The owner must restore access.'},{status:403});
 const headers=new Headers(init.headers);headers.set('Authorization',`Bearer ${gateway}`);headers.set('X-Connection-Api-Key',key);
 let response:Response;
 try{const upstream=await fetch(`https://connector-gateway.lovable.dev/udc_sunbird_ai_3${path}`,{...init,headers,signal:init.signal?AbortSignal.any([init.signal,AbortSignal.timeout(45000)]):AbortSignal.timeout(45000)});response=new Response(await upstream.arrayBuffer(),{status:upstream.status,headers:upstream.headers});}catch{return Response.json({error:'Sunbird took too long or could not be reached. Your conversation is preserved.'},{status:504});}
 await supabaseAdmin.from('service_usage').insert({service:'sunbird',operation:path,status:response.status});
 if(!response.ok){
  let reason=`Sunbird could not complete this request (${response.status}).`;
  try{const body=await response.json() as {detail?:unknown;message?:string;error?:string};const detail=typeof body.detail==='string'?body.detail:body.message??body.error;if(detail)reason=detail;}catch{/* retain safe status */}
  console.error(`Sunbird request failed [${response.status}]: ${reason}`);
  // Sunbird labels undecodable input as 502, but it is a recoverable recording error,
  // not an application crash. Keep the actual provider status for diagnostics.
  if(path==='/tasks/audio/transcriptions' && /could not decode audio|invalid data found when processing input/i.test(reason)){
   return Response.json({error:'This recording could not be read. Please record again, or continue typing. Your conversation is preserved.',provider_status:response.status},{status:422});
  }
  if(response.status===402||response.status===403)await supabaseAdmin.from('service_state').upsert({service:'sunbird',blocked:true,reason});
  return Response.json({error:reason},{status:response.status});
 }
 return response;
}