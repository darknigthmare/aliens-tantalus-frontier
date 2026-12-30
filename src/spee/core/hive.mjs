// Abstract fictional hive population; integer cohorts, bounded fixed ticks.
const stages=['egg','facehugger','host','chestburster','adult'];
export function createHive(id,sites){if(typeof id!=='string'||!id||!Array.isArray(sites)||!sites.length||new Set(sites).size!==sites.length||!sites.every(x=>typeof x==='string'&&x))throw Error('Invalid hive');return {id,tick:0,sites:sites.map(id=>({id,egg:0,facehugger:0,host:0,chestburster:0,adult:0,queen:0,resin:0,availableHosts:0}))};}
export function stepHive(h,{maxPopulation=10000,eggRate=2}={}){
 if(!Number.isSafeInteger(maxPopulation)||maxPopulation<1||!Number.isSafeInteger(eggRate)||eggRate<0)throw Error('Invalid budget');
 let total=0;for(const s of h.sites){for(const k of [...stages,'queen','resin','availableHosts'])if(!Number.isSafeInteger(s[k])||s[k]<0)throw Error('Invalid cohort');total+=stages.reduce((n,k)=>n+s[k],s.queen);}
 if(total>maxPopulation)throw Error('Population exceeds budget');
 const sites=h.sites.map(s=>{const eggs=Math.min(maxPopulation-total,s.queen*eggRate);total+=eggs;const hatch=Math.min(s.egg,s.availableHosts),implant=Math.min(s.facehugger,s.availableHosts),emerge=s.host,grow=s.chestburster;
 return {...s,egg:s.egg+eggs-hatch,facehugger:s.facehugger+hatch-implant,host:s.host+implant-emerge,chestburster:s.chestburster+emerge-grow,adult:s.adult+grow,availableHosts:s.availableHosts-implant,resin:Math.min(100,s.resin+Math.min(5,s.adult))};});
 return {...h,tick:h.tick+1,sites};
}
export function migrateAdults(h,from,to,count,links){if(from===to||!Number.isSafeInteger(count)||count<1||!links.some(l=>l.open&&(l.a===from&&l.b===to||l.b===from&&l.a===to)))throw Error('Invalid migration');const a=h.sites.find(s=>s.id===from),b=h.sites.find(s=>s.id===to);if(!a||!b||a.adult<count)throw Error('Invalid population');return {...h,sites:h.sites.map(s=>s.id===from?{...s,adult:s.adult-count}:s.id===to?{...s,adult:s.adult+count}:s)};}
export function hiveSummary(h){return h.sites.reduce((r,s)=>{for(const k of [...stages,'queen'])r[k]+=s[k];if(s.resin>0||s.adult>0||s.queen>0)r.occupied++;return r;},{egg:0,facehugger:0,host:0,chestburster:0,adult:0,queen:0,occupied:0});}
