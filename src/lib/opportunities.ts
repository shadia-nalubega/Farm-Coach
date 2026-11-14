export type Observation = {
 id: string; commodity: string; enterprise_id: string; market: string; district: string; region: string;
 price: number | null; unit: string; observation_date: string; source_name: string; source_url: string; retrieved_at: string;
 confidence: string; kind: string; detail: string; buyer: string | null; quantity: number | null;
 startup_cost: number | null; land_acres: number | null; production_months: number | null; experience: string | null; verified: boolean;
};
export const opportunityCategories = ['All', 'Trending Now', 'High Market Demand', 'Coming Opportunities — Next 30–60 Days', 'Emerging Agricultural Business Opportunities', 'Opportunities Near You'] as const;
export function assessOpportunity(o: Observation, history: Observation[], now = new Date()) {
 const age = Math.max(0, (now.getTime() - new Date(o.observation_date).getTime()) / 86400000);
 const older = history.filter(p => p.commodity === o.commodity && p.market === o.market && p.unit === o.unit && p.kind === 'price' && p.price !== null && p.observation_date < o.observation_date).sort((a,b) => b.observation_date.localeCompare(a.observation_date))[0];
 const movement = o.price !== null && older?.price && older.price > 0 ? ((o.price - older.price) / older.price) * 100 : null;
 const demand = o.verified && o.kind === 'buyer_demand' && !!o.buyer && (o.quantity ?? 0) > 0;
 const freshness = age <= 7 ? 30 : age <= 30 ? 15 : 0;
 const score = o.verified ? freshness + (demand ? 40 : 0) + (movement !== null ? Math.min(15, Math.max(0, movement)) : 0) + (o.startup_cost !== null ? 5 : 0) + (o.production_months !== null ? 5 : 0) : 0;
 const category = demand ? 'High Market Demand' : o.kind === 'seasonal' ? 'Coming Opportunities — Next 30–60 Days' : o.kind === 'processing' ? 'Emerging Agricultural Business Opportunities' : 'Trending Now';
 return { score, movement, demand, stale: age > 30, category, reasons: [demand ? `Verified buyer interest: ${o.buyer}, ${o.quantity} ${o.unit}.` : 'Demand strength: not established by this observation.', movement === null ? 'Price movement: no comparable historical observation.' : `Observed price movement: ${movement.toFixed(1)}% versus ${older?.observation_date}.`, `Freshness: ${Math.floor(age)} days old (${freshness}/30).`, 'Supply shortage, transport costs, input availability and gross margin: not established unless cited below.'], confidence: age > 30 ? 'Historical evidence' : demand ? 'Supported buyer signal' : 'Limited market signal' };
}
export type OpportunityFilters = { district: string; region: string; enterprise: string; capital: string; land: string; experience: string; months: string; market: string };
export function matchesOpportunity(o: Observation, f: OpportunityFilters) {
 return (!f.district || o.district === f.district) && (!f.region || o.region === f.region) && (!f.enterprise || o.enterprise_id === f.enterprise) && (!f.market || o.market === f.market) && (!f.capital || (o.startup_cost !== null && o.startup_cost <= Number(f.capital))) && (!f.land || (o.land_acres !== null && o.land_acres <= Number(f.land))) && (!f.months || (o.production_months !== null && o.production_months <= Number(f.months))) && (!f.experience || o.experience === f.experience);
}