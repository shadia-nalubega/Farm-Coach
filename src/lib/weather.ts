export function farmWeatherAdvice(rain:number[],wind:number[]){
 const total=rain.reduce((s,n)=>s+n,0);const alerts:string[]=[];
 if(rain.some(n=>n>=30))alerts.push('Heavy rainfall forecast: clear drains, protect stored grain and inspect low-lying areas. This is not an official flood warning.');
 if(rain.length>=7 && rain.every(n=>n<1))alerts.push('Seven dry days forecast: conserve water, mulch established crops and plan livestock drinking water.');
 if(wind.some(n=>n>=40))alerts.push('Strong wind forecast: secure poultry roofs, greenhouse covers and loose equipment.');
 return {total,alerts,advice:total>=40?'Repeated rainfall is forecast. Inspect drainage and check soil moisture before field work; wet leaves and soil may increase disease risk. Do not decide planting from rain totals alone.':total>=10?'Some rainfall is forecast. Check soil moisture, crop stage and the next local forecast before planting or applying inputs. Keep water available for seedlings.':'Low rainfall is forecast. Check soil moisture before planting, conserve irrigation water and protect harvested produce during drying and storage.'};
}