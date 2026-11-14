import Papa from 'papaparse';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
const source='https://data.humdata.org/dataset/wfp-food-prices-for-uganda';
export async function importWfp(client:SupabaseClient<Database>){
 const meta=await fetch('https://data.humdata.org/api/3/action/package_show?id=wfp-food-prices-for-uganda',{signal:AbortSignal.timeout(20000)});
 if(!meta.ok)throw new Error(`WFP data catalogue unavailable (${meta.status}). Last verified records have been retained.`);
 const catalogue=await meta.json() as {result?:{resources?:{name:string;url:string}[]}};
 const resource=catalogue.result?.resources?.find(r=>r.name==='Uganda - Food Prices');
 if(!resource || !resource.url.startsWith('https://data.humdata.org/'))throw new Error('Verified WFP resource not found.');
 const response=await fetch(resource.url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw new Error(`WFP download unavailable (${response.status}).`);
 const parsed=Papa.parse<Record<string,string>>(await response.text(),{header:true,skipEmptyLines:true});
 const rows=parsed.data.filter(r=>r['commodity']==='Maize' && r['currency']==='UGX' && r['priceflag']==='actual' && r['pricetype']==='Wholesale' && Number.isFinite(Number(r['price'])) && Number(r['price'])>0 && /^\d{4}-\d{2}-\d{2}$/.test(r['date']??'')).sort((a,b)=>(b['date']??'').localeCompare(a['date']??'')).slice(0,40);
 if(!rows.length)throw new Error('No validated maize wholesale observations found.');
 const observations=rows.map(r=>({commodity:'Maize',enterprise_id:'maize',market:r['market']??'',district:({'Owino':'wakiso','Lira':'lira','Kabale':'kabale'} as Record<string,string>)[r['market']??'']??'',region:r['admin1']==='Kampala'?'Central':r['admin1']==='Lira'?'Northern':'Western',price:Number(r['price']),unit:r['unit']??'KG',observation_date:r['date']??'',source_name:'WFP / HDX',source_url:source,retrieved_at:new Date().toISOString(),confidence:'Observed wholesale price',kind:'price',detail:`WFP recorded a ${r['pricetype']?.toLowerCase()} maize price in ${r['market']} on ${r['date']}. Historical context only; not proof of current buyer demand.`,verified:true}));
 const result=await client.from('market_observations').upsert(observations,{onConflict:'commodity,market,unit,observation_date,source_name,kind'});if(result.error)throw new Error(result.error.message);
 return {count:observations.length,latest:rows[0]?.['date'],message:'Imported historical WFP observations. These are not live quotes.'};
}
export async function generateBrief(client:SupabaseClient<Database>){
 const now=new Date();const monday=new Date(now);monday.setUTCDate(now.getUTCDate()-((now.getUTCDay()+6)%7));const week=monday.toISOString().slice(0,10);
 const {data:rows,error}=await client.from('market_observations').select('*').eq('verified',true).gte('observation_date',new Date(now.getTime()-7*86400000).toISOString().slice(0,10)).order('observation_date',{ascending:false}).limit(100);if(error)throw new Error(error.message);
 const highlights=rows?.length?rows.slice(0,5).map(r=>`${r.commodity} · ${r.market}: ${r.detail} Source: ${r.source_name}, ${r.observation_date}.`):['No verified current market developments are available for this week. Historical prices do not establish today’s demand.','No supported 30–60-day buyer or production opportunity has been verified. Confirm local buyer needs before preparing.','Confirm current prices, production costs and transport before investing.'];
 const result=await client.from('weekly_briefs').upsert({week_start:week,district:'',observation_ids:rows?.map(r=>r.id)??[],highlights},{onConflict:'week_start,district'});if(result.error)throw new Error(result.error.message);return {week,observations:rows?.length??0};
}