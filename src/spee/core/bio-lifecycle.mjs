// Canonical XX121 biological lifecycle & caste ecology bridged to hive.mjs + xeno-ai.mjs (V149/V162/V180).
// Strictly separates XX121 Xenomorph taxonomy from A0-3959X.91-15 Pathogen (Prometheus/Covenant) lineage.
import {createHive,stepHive,hiveSummary} from './hive.mjs';
import {createAdaptiveXenomorph} from './xeno-ai.mjs';

export const XX121_CASTES_V162=Object.freeze({
 egg:{id:'egg',lineage:'XX121',stage:'ovomorph',fireSensitivity:1.4,acidSplashRadiusM:0.4,speedMps:0,surfaces:['floor']},
 facehugger:{id:'facehugger',lineage:'XX121',stage:'parasitoid',fireSensitivity:1.25,acidSplashRadiusM:0.6,speedMps:4.2,surfaces:['floor','wall','vent']},
 chestburster:{id:'chestburster',lineage:'XX121',stage:'larval',fireSensitivity:1.3,acidSplashRadiusM:0.5,speedMps:5.0,surfaces:['floor','vent']},
 drone:{id:'drone',lineage:'XX121',stage:'adult',hostSource:'human',fireSensitivity:1.0,acidSplashRadiusM:1.3,speedMps:4.6,surfaces:['floor','wall','ceiling','vent'],aiTier:'stalker'},
 warrior:{id:'warrior',lineage:'XX121',stage:'adult',hostSource:'human',fireSensitivity:0.9,acidSplashRadiusM:1.5,speedMps:5.2,surfaces:['floor','wall','ceiling','vent'],aiTier:'swarm'},
 runner:{id:'runner',lineage:'XX121',stage:'adult',hostSource:'quadruped',fireSensitivity:1.05,acidSplashRadiusM:1.2,speedMps:6.8,surfaces:['floor','wall','ceiling','vent'],aiTier:'stalker'},
 praetorian:{id:'praetorian',lineage:'XX121',stage:'adult',hostSource:'hive_elite',fireSensitivity:0.55,acidSplashRadiusM:2.1,speedMps:4.1,surfaces:['floor','wall'],aiTier:'swarm'},
 queen:{id:'queen',lineage:'XX121',stage:'matriarch',hostSource:'molt_matriarch',fireSensitivity:0.45,acidSplashRadiusM:2.8,speedMps:3.6,surfaces:['floor'],aiTier:'swarm'}
});

export const PATHOGEN_SPECS_V162=Object.freeze({
 neomorph_spore:{id:'neomorph_spore',lineage:'A0-3959X.91-15',stage:'spore',fireSensitivity:1.35,acidSplashRadiusM:0.2,speedMps:0},
 trilobite:{id:'trilobite',lineage:'A0-3959X.91-15',stage:'parasitoid',fireSensitivity:0.85,acidSplashRadiusM:0.4,speedMps:3.2},
 deacon:{id:'deacon',lineage:'A0-3959X.91-15',stage:'adult',fireSensitivity:0.8,acidSplashRadiusM:0.9,speedMps:4.4}
});

export function assertDistinctLineages(){
 const xIds=new Set(Object.keys(XX121_CASTES_V162));
 const pIds=new Set(Object.keys(PATHOGEN_SPECS_V162));
 for(const id of pIds)if(xIds.has(id))throw Error('Lineage collision: '+id);
 for(const c of Object.values(XX121_CASTES_V162))if(c.lineage!=='XX121')throw Error('Invalid XX121 entry');
 for(const p of Object.values(PATHOGEN_SPECS_V162))if(p.lineage!=='A0-3959X.91-15')throw Error('Invalid Pathogen entry');
 return {ok:true,xx121Count:xIds.size,pathogenCount:pIds.size};
}

export function resolveAdultCasteFromHost(hostKind,{hiveAdults=0,hasQueen=false}={}){
 if(hostKind==='quadruped')return 'runner';
 if(hostKind==='human'){
  if(!hasQueen&&hiveAdults>=8)return 'queen';
  if(hiveAdults>=6)return 'praetorian';
  return hiveAdults>=2?'warrior':'drone';
 }
 throw Error('Unsupported XX121 hostKind: '+hostKind);
}

export function createBioEcologySim(hiveId='ophir-hive-1',sites=['S5-sublevel','S4-vents'],checkpoint=null){
 assertDistinctLineages();
 let hive=createHive(hiveId,sites);
 // Seed initial matriarch egg chamber & host presence in site 0
 hive.sites[0]={...hive.sites[0],queen:1,egg:2,availableHosts:3,resin:15};
 let emergedCastes={drone:0,warrior:0,runner:0,praetorian:0,queen:1};
 let activeSpecimens=[];
 let fireSuppressionLevel=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.hive||!checkpoint.emergedCastes)throw Error('Invalid bio-ecology checkpoint');
  hive=structuredClone(checkpoint.hive);
  emergedCastes={...checkpoint.emergedCastes};
  activeSpecimens=structuredClone(checkpoint.activeSpecimens??[]);
  fireSuppressionLevel=checkpoint.fireSuppressionLevel??0;
 }
 return {
  get state(){
   return {
    tick:hive.tick,
    summary:hiveSummary(hive),
    resinBySite:Object.fromEntries(hive.sites.map(s=>[s.id,s.resin])),
    emergedCastes:{...emergedCastes},
    activeSpecimens:structuredClone(activeSpecimens),
    fireSuppressionLevel,
    lineagesIsolated:true
   };
  },
  applyFireSuppression(intensity=0.8){
   if(!Number.isFinite(intensity)||intensity<0||intensity>1)throw Error('Invalid fire suppression');
   fireSuppressionLevel=Math.max(fireSuppressionLevel,intensity);
   // Heavy fire destroys unhatched eggs in site 0 (high egg fireSensitivity 1.4) while Praetorian/Queen resist better
   const burnedEggs=Math.min(hive.sites[0].egg,Math.ceil(intensity*2));
   hive={...hive,sites:hive.sites.map((s,i)=>i===0?{...s,egg:s.egg-burnedEggs,resin:Math.max(0,s.resin-Math.round(intensity*10))}:s)};
   return {burnedEggs,fireSuppressionLevel};
  },
  stepLifecycle({hostKind='human',eggRate=2}={}){
   const prevAdults=hiveSummary(hive).adult;
   hive=stepHive(hive,{eggRate:fireSuppressionLevel>=0.7?0:eggRate});
   fireSuppressionLevel=Math.max(0,Math.round((fireSuppressionLevel-0.25)*100)/100);
   const nextAdults=hiveSummary(hive).adult;
   const newlyEmerged=Math.max(0,nextAdults-prevAdults);
   const spawned=[];
   for(let i=0;i<newlyEmerged;i++){
    const caste=resolveAdultCasteFromHost(hostKind,{hiveAdults:prevAdults+i,hasQueen:emergedCastes.queen>0});
    emergedCastes[caste]=(emergedCastes[caste]??0)+1;
    const spec=XX121_CASTES_V162[caste];
    const ai=createAdaptiveXenomorph(`${hive.id}-${caste}-${hive.tick}-${i}`,{caste,tier:spec.aiTier});
    activeSpecimens.push(ai);
    spawned.push(ai);
   }
   return {tick:hive.tick,newlyEmerged,spawned,summary:hiveSummary(hive)};
  },
  checkpoint(){
   return {version:1,hive:structuredClone(hive),emergedCastes:{...emergedCastes},activeSpecimens:structuredClone(activeSpecimens),fireSuppressionLevel};
  }
 };
}
