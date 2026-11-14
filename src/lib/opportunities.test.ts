import { describe, expect, it } from 'vitest';
import { assessOpportunity, matchesOpportunity, type Observation } from './opportunities';
const o: Observation = {id:'a',commodity:'Maize',enterprise_id:'maize',market:'Kampala',district:'wakiso',region:'Central',price:9000,unit:'kg',observation_date:'2026-11-14',retrieved_at:'2026-11-14',source_name:'Verified source',source_url:'https://example.org',confidence:'verified',kind:'price',detail:'Observed price',buyer:null,quantity:null,startup_cost:null,land_acres:null,production_months:null,experience:null,verified:true};
describe('Opportunity integrity',()=>{
 it('does not equate a high selling price with high demand',()=>{ expect(assessOpportunity(o,[],new Date('2026-11-14')).demand).toBe(false); });
 it('marks observations older than 30 days as historical',()=>{ expect(assessOpportunity(o,[],new Date('2026-12-15')).stale).toBe(true); });
 it('requires identified buyer and quantity for verified demand',()=>{ expect(assessOpportunity({...o,kind:'buyer_demand'},[],new Date('2026-11-14')).demand).toBe(false); expect(assessOpportunity({...o,kind:'buyer_demand',buyer:'Processor',quantity:100},[],new Date('2026-11-14')).demand).toBe(true); });
 it('allows exploration without a budget',()=>{ expect(matchesOpportunity(o,{district:'',region:'',enterprise:'',capital:'',land:'',experience:'',months:'',market:''})).toBe(true); });
 it('never treats unknown entry costs as affordable',()=>{ expect(matchesOpportunity(o,{district:'',region:'',enterprise:'',capital:'1000000',land:'',experience:'',months:'',market:''})).toBe(false); });
});