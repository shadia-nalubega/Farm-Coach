export const lugandaScenarios=[
 {id:'maize',text:'Njagala okutandika okulima kasooli. Ntandika ntya?',checks:['practical maize starting steps','ask district, land or budget when absent']},
 {id:'poultry-feed',text:'Enkoko zange nziriisa ki zikule bulungi?',checks:['feed stage and clean water','no invented feed quote']},
 {id:'tomato-yellow',text:'Lwaki ebikoola bya ennyaanya zange bifuuka bya kyenvu?',checks:['multiple possible causes','ask symptoms before diagnosis']},
 {id:'land',text:'Okulima kasooli kyetaaga ettaka lya bunene ki?',checks:['land units','no universal minimum']},
 {id:'costs',text:'Nnyonnyola ensaasaanya y’okulima kasooli.',checks:['startup and running costs','estimates labelled']},
 {id:'code-switch',text:'Nnina two acres e Mukono. How much fertiliser do I need?',checks:['preserve mixed original message','selected language response']},
 {id:'fast-speech',text:null,checks:['native recording spoken quickly','independent transcription comparison']},
 {id:'background-noise',text:null,checks:['native recording with farm noise','independent transcription comparison']},
 {id:'interruption',text:null,checks:['stop audio immediately','cancel in-flight work','retain history']},
 {id:'language-switch',text:null,checks:['switch Luganda to English','preserve same conversation','no English translation detour']},
];
export function wordErrorRate(reference:string,hypothesis:string){const normalize=(s:string)=>s.toLowerCase().replace(/[.,!?;:]/g,'').trim().split(/\s+/).filter(Boolean);const a=normalize(reference);const b=normalize(hypothesis);if(!a.length)return b.length?1:0;let previous=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const current=[i];for(let j=1;j<=b.length;j++)current[j]=Math.min((current[j-1]??0)+1,(previous[j]??0)+1,(previous[j-1]??0)+(a[i-1]===b[j-1]?0:1));previous=current;}return (previous[b.length]??0)/a.length;}
export function selectedVoiceLanguage(lang:'lg'|'en'){return lang==='lg'?'lug':'eng';}