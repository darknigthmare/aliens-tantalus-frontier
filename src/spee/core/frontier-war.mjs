// Multi-colony logistics, trade convoys, USCM fleet dispatch & bounded dynamic interstellar war simulator (V110/V111/V114/V182).
// Connects directly to citybuilder-catalog.mjs 5m colony grids across Marche d'Ophir (OR-11..OR-36).
import {createColonyGrid,placeColonyStructure,colonyResourceBudget} from './citybuilder-catalog.mjs';

export const FRONTIER_THEATER_WORLDS=Object.freeze([
 {worldId:'OR-11',name:'Orbite VESTA-6 / Relais',kit:'wy',startStructures:['CB-SUP-01','CB-ADM-01']},
 {worldId:'OR-12',name:'Silent Colony (Solstice Nord)',kit:'frontier',startStructures:['CB-SUP-01','CB-HAB-01']},
 {worldId:'OR-17',name:'Avant-poste minier Cendres',kit:'seegson',startStructures:['CB-SUP-01','CB-IND-01']},
 {worldId:'OR-22',name:'Relais FTL Borealis',kit:'wy',startStructures:['CB-SUP-01','CB-DEF-01']},
 {worldId:'OR-36',name:'Colonie Solstice Sud',kit:'frontier',startStructures:['CB-SUP-01','CB-HAB-01','CB-SCI-01']}
].map(w=>Object.freeze({...w,startStructures:Object.freeze([...w.startStructures])})));

export const CRISIS_TYPES=Object.freeze(['hive_incursion','wy_blockade','upp_raider','emp_outage']);
export const COLONY_JURISDICTIONS=Object.freeze(['ua_charter','wy_concession','seegson_budget','independent_free']);

function initColony(spec){
 let grid=createColonyGrid('col-'+spec.worldId.toLowerCase(),{tier:3,civilCredits:8000});
 spec.startStructures.forEach((profileId,idx)=>{
  grid=placeColonyStructure(grid,{instanceId:spec.worldId+'-s'+idx,profileId,kit:spec.kit,gx:idx*5,gz:0});
 });
 return {
  worldId:spec.worldId,name:spec.name,grid,
  security:75,morale:80,oxygenReserve:100,crisis:null,
  // V105-V109 extended economy, terraforming & jurisdiction state
  jurisdiction:spec.kit==='wy'?'wy_concession':spec.kit==='seegson'?'seegson_budget':'independent_free',
  terraformingPct:spec.worldId==='OR-36'?58:spec.worldId==='OR-12'?34:22,
  industry:{ore:40,alloy:20,parts:12},
  grievanceIndex:10
 };
}

function hydrateColony(c){
 return {
  ...c,
  jurisdiction:c.jurisdiction??'ua_charter',
  terraformingPct:Number.isFinite(c.terraformingPct)?c.terraformingPct:25,
  industry:{ore:40,alloy:20,parts:12,...(c.industry??{})},
  grievanceIndex:Number.isFinite(c.grievanceIndex)?c.grievanceIndex:10
 };
}

export function createFrontierWarSession(checkpoint=null){
 let tick=0;
 let uscmRequisitions=500;
 let civilCredits=1200;
 let colonies=FRONTIER_THEATER_WORLDS.map(initColony);
 let fleets=[
  {id:'uss-vesta-6',class:'Conestoga',worldId:'OR-11',strength:90,fuel:100,status:'ready'},
  {id:'ud4l-wing-alpha',class:'UD-4L Wing',worldId:'OR-12',strength:55,fuel:100,status:'ready'}
 ];
 let convoys=[];
 let freightRoutes=[];
 const validCarrier=id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(id);
 const occupied=id=>convoys.some(c=>c.carrier===id)||freightRoutes.some(c=>c.carrier===id);
 let resolvedCrises=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!Array.isArray(checkpoint.colonies)||!Array.isArray(checkpoint.fleets))throw Error('Invalid frontier-war checkpoint');
  tick=checkpoint.tick??0;uscmRequisitions=checkpoint.uscmRequisitions??500;
  civilCredits=checkpoint.civilCredits??1200;
  colonies=structuredClone(checkpoint.colonies).map(hydrateColony);fleets=structuredClone(checkpoint.fleets);
  convoys=structuredClone(checkpoint.convoys??[]);
  freightRoutes=structuredClone(checkpoint.freightRoutes??[]);
  resolvedCrises=checkpoint.resolvedCrises??0;
 }
 const findColony=worldId=>colonies.find(c=>c.worldId===worldId);
 return {
  get state(){
   return {
    tick,uscmRequisitions,civilCredits,resolvedCrises,
    colonies:colonies.map(c=>({
     worldId:c.worldId,name:c.name,security:c.security,morale:c.morale,oxygenReserve:c.oxygenReserve,
     jurisdiction:c.jurisdiction,
     terraformingPct:c.terraformingPct,
     suitRequired:c.terraformingPct<75,
     industry:{...c.industry},
     grievanceIndex:c.grievanceIndex,
     crisis:c.crisis?{...c.crisis}:null,
     structureCount:c.grid.structures.length,
     budget:colonyResourceBudget(c.grid)
    })),
    fleets:structuredClone(fleets),
    convoys:structuredClone(convoys),
    freightRoutes:structuredClone(freightRoutes),
    activeCrisisCount:colonies.filter(c=>c.crisis!==null).length
   };
  },
  triggerCrisis(worldId,kind='hive_incursion',severity=2){
   const col=findColony(worldId);
   if(!col||!CRISIS_TYPES.includes(kind)||!Number.isSafeInteger(severity)||severity<1||severity>5)throw Error('Invalid crisis parameters');
   col.crisis={kind,severity,startedTick:tick};
   return {ok:true,worldId,crisis:{...col.crisis}};
  },
  launchSupplyConvoy(fromWorld,toWorld,{oxygenUnits=35,carrier=null}={}){
   if(carrier!==null&&(!validCarrier(carrier)||occupied(carrier)))return {ok:false,reason:'manifest'};
   const a=findColony(fromWorld),b=findColony(toWorld);
   if(!a||!b||fromWorld===toWorld||!Number.isSafeInteger(oxygenUnits)||oxygenUnits<5||oxygenUnits>80)throw Error('Invalid convoy');
   if(uscmRequisitions<40)return {ok:false,reason:'insufficient_requisitions'};
   uscmRequisitions-=40;
   const convoy={id:'convoy-'+(convoys.length+1)+'-t'+tick,fromWorld,toWorld,oxygenUnits,etaTicks:2,delivered:false};
   if(carrier)convoy.carrier=carrier;
   convoys.push(convoy);
   return {ok:true,convoy:{...convoy}};
  },
  // A landed response helps the colony served by this relay. This
  // changes existing reserves, never the theatre's own daily pay.
  applyRelief(worldId,mechanic,outcome,rescued=0){
   const col=findColony(worldId);
   if(!col||!['complete','detected','withdrawn','failed'].includes(outcome)||
    !Number.isInteger(rescued)||rescued<0)throw Error('Invalid relief report');
   const delta={};
   const add=(k,n)=>{
    const dest=k==='parts'?col.industry:col,from=dest[k];
    dest[k]=k==='parts'?from+n:Math.max(0,Math.min(100,from+n));
    if(dest[k]!==from)delta[k]=dest[k]-from;
   };
   if(outcome==='failed'){add('security',-5);add('morale',-3);}
   else if(outcome==='withdrawn'){add('security',-2);if(rescued)add('morale',Math.min(2,rescued));}
   else switch(mechanic){
    case'fetch_delivery':add('parts',3);break;
    case'clear_secure':add('security',8);break;
    case'escort_protect':add('morale',4*Math.min(2,rescued));break;
    case'investigate_track':add('grievanceIndex',-4);add('security',3);break;
    case'stealth_infiltrate':add('security',outcome==='detected'?1:6);break;
    case'diegetic_puzzle':add('oxygenReserve',12);add('parts',1);break;
    default:throw Error('Invalid relief task');
   }
   return {worldId,delta};
  },
  runIndustryCycle(worldId){
   const col=findColony(worldId);
   if(!col)throw Error('Unknown colony: '+worldId);
   const mined=16;
   col.industry.ore+=mined;
   const refined=Math.min(col.industry.ore,12);
   col.industry.ore-=refined;
   col.industry.alloy+=Math.floor(refined*0.75);
   const fabricated=Math.min(col.industry.alloy,8);
   col.industry.alloy-=fabricated;
   col.industry.parts+=Math.floor(fabricated*0.75);
   return {ok:true,worldId,industry:{...col.industry}};
  },
  advanceTerraforming(worldId,deltaPct=8){
   const col=findColony(worldId);
   if(!col||!Number.isFinite(deltaPct)||deltaPct<=0||deltaPct>25)throw Error('Invalid terraforming step');
   if(col.industry.parts<4)return {ok:false,reason:'insufficient_parts'};
   col.industry.parts-=4;
   col.terraformingPct=Math.min(100,Math.round((col.terraformingPct+deltaPct)*10)/10);
   if(col.terraformingPct>=75)col.morale=Math.min(100,col.morale+6);
   return {ok:true,worldId,terraformingPct:col.terraformingPct,suitRequired:col.terraformingPct<75};
  },
  dispatchFreightRoute(fromWorld,toWorld,{cargo='alloy',units=10,carrier=null}={}){
   if(carrier!==null&&(!validCarrier(carrier)||occupied(carrier)))return {ok:false,reason:'manifest'};
   const a=findColony(fromWorld),b=findColony(toWorld);
   if(!a||!b||fromWorld===toWorld||!['ore','alloy','parts'].includes(cargo)||!Number.isSafeInteger(units)||units<1||units>50)throw Error('Invalid freight route');
   if((a.industry[cargo]??0)<units)return {ok:false,reason:'insufficient_cargo'};
   a.industry[cargo]-=units;
   const tariffRate=b.jurisdiction==='wy_concession'?0.2:b.jurisdiction==='ua_charter'?0.1:0.05;
   const gross=units*(cargo==='parts'?35:cargo==='alloy'?22:10);
   const netCredits=Math.round(gross*(1-tariffRate));
   const route={id:'freight-'+(freightRoutes.length+1)+'-t'+tick,fromWorld,toWorld,cargo,units,netCredits,etaTicks:2,delivered:false};
   if(carrier)route.carrier=carrier;
   freightRoutes.push(route);
   return {ok:true,route:{...route}};
  },
  // V204 operators can seal the existing shipment into one real hull.
  // Its normal two-tick port delivery starts only after the hull arrives.
  releaseFleetLoad(id,carrier,refund=false){
   const active=q=>q.id===id&&q.carrier===carrier&&!q.delivered&&!q.cancelled;
   const fr=freightRoutes.find(active),line=fr??convoys.find(active);
   if(!validCarrier(carrier)||!line)return {ok:false,reason:'manifest'};
   if(refund){
    if(fr)findColony(fr.fromWorld).industry[fr.cargo]+=fr.units;
    else uscmRequisitions+=40;
    line.cancelled=true;
   }else if(!fr)line.waitingOxygen=line.oxygenUnits;
   delete line.carrier;
   return {ok:true};
  },
  setColonyJurisdiction(worldId,jurisdiction){
   const col=findColony(worldId);
   if(!col||!COLONY_JURISDICTIONS.includes(jurisdiction))throw Error('Invalid jurisdiction');
   col.jurisdiction=jurisdiction;
   if(jurisdiction==='independent_free'){col.grievanceIndex=Math.max(0,col.grievanceIndex-10);col.morale=Math.min(100,col.morale+8);}
   else if(jurisdiction==='wy_concession'){col.grievanceIndex=Math.min(100,col.grievanceIndex+12);civilCredits+=150;}
   else if(jurisdiction==='ua_charter'){col.security=Math.min(100,col.security+8);uscmRequisitions+=40;}
   return {ok:true,worldId,jurisdiction,morale:col.morale,grievanceIndex:col.grievanceIndex};
  },
  dispatchFleet(fleetId,targetWorld){
   const f=fleets.find(x=>x.id===fleetId);
   const col=findColony(targetWorld);
   if(!f||!col)throw Error('Invalid fleet dispatch');
   if(f.fuel<15)return {ok:false,reason:'low_fuel'};
   f.fuel-=15;f.worldId=targetWorld;f.status='engaged';
   let crisisCleared=false;
   if(col.crisis){
    if(f.strength>=col.crisis.severity*20){
     col.crisis=null;col.security=Math.min(100,col.security+15);resolvedCrises+=1;uscmRequisitions+=120;crisisCleared=true;f.status='ready';
    }else{
     col.crisis.severity=Math.max(1,col.crisis.severity-1);
    }
   }
   return {ok:true,fleetId,targetWorld,crisisCleared,resolvedCrises};
  },
  // A crisis played on foot by the marine instead of being handed to a fleet.
  resolveCrisisOnFoot(worldId){
   const col=findColony(worldId);
   if(!col)throw Error('Unknown colony: '+worldId);
   if(!col.crisis)return {ok:false,reason:'no_crisis'};
   const {kind}=col.crisis;
   col.crisis=null;col.security=Math.min(100,col.security+20);col.morale=Math.min(100,col.morale+10);resolvedCrises+=1;
   return {ok:true,worldId,kind,resolvedCrises};
  },
  stepTheater(ticks=1){
   if(!Number.isSafeInteger(ticks)||ticks<1||ticks>10)throw Error('Invalid theater step');
   for(let step=0;step<ticks;step++){
    tick+=1;
    // Bounded off-screen crisis pressure & resource drain
    for(const col of colonies){
     const b=colonyResourceBudget(col.grid);
     if(b.oxygen<0)col.oxygenReserve=Math.max(0,col.oxygenReserve-Math.abs(b.oxygen));
     else col.oxygenReserve=Math.min(100,col.oxygenReserve+5);
     if(col.crisis){
      col.security=Math.max(0,col.security-col.crisis.severity*4);
      col.morale=Math.max(0,col.morale-col.crisis.severity*3);
      col.grievanceIndex=Math.min(100,col.grievanceIndex+4);
     }else{
      col.morale=Math.min(100,col.morale+2);
      uscmRequisitions+=10;
     }
    }
    // Advance supply convoys
    for(const cv of convoys){
     if(cv.delivered||cv.carrier||cv.cancelled)continue;
     cv.etaTicks=Math.max(0,cv.etaTicks-1);
     if(cv.etaTicks<=0){
      const dest=findColony(cv.toWorld);
      if(cv.waitingOxygen!==undefined){
       // A player-loaded tank stays on the quay until room is available.
       // Partial unloads never re-credit the crate or the morale bonus.
       if(!dest)continue;
       const amount=Math.max(0,Math.min(cv.waitingOxygen,100-dest.oxygenReserve));
       dest.oxygenReserve+=amount;cv.waitingOxygen-=amount;
       if(cv.waitingOxygen>0)continue;
      }else if(dest)dest.oxygenReserve=Math.min(100,dest.oxygenReserve+cv.oxygenUnits);
      cv.delivered=true;
      if(dest)dest.morale=Math.min(100,dest.morale+8);
     }
    }
    // Advance interstellar freight trade routes (V109)
    for(const fr of freightRoutes){
     if(fr.delivered||fr.carrier||fr.cancelled)continue;
     fr.etaTicks-=1;
     if(fr.etaTicks<=0){
      fr.delivered=true;
      const dest=findColony(fr.toWorld);
      if(dest){dest.industry[fr.cargo]=(dest.industry[fr.cargo]??0)+fr.units;}
      civilCredits+=fr.netCredits;
     }
    }
   }
   return this.state;
  },
  checkpoint(){
   return {version:1,tick,uscmRequisitions,civilCredits,colonies:structuredClone(colonies),fleets:structuredClone(fleets),convoys:structuredClone(convoys),freightRoutes:structuredClone(freightRoutes),resolvedCrises};
  }
 };
}

