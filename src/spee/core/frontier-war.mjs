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

function initColony(spec){
 let grid=createColonyGrid('col-'+spec.worldId.toLowerCase(),{tier:3,civilCredits:8000});
 spec.startStructures.forEach((profileId,idx)=>{
  grid=placeColonyStructure(grid,{instanceId:spec.worldId+'-s'+idx,profileId,kit:spec.kit,gx:idx*5,gz:0});
 });
 return {
  worldId:spec.worldId,name:spec.name,grid,
  security:75,morale:80,oxygenReserve:100,crisis:null
 };
}

export function createFrontierWarSession(checkpoint=null){
 let tick=0;
 let uscmRequisitions=500;
 let colonies=FRONTIER_THEATER_WORLDS.map(initColony);
 let fleets=[
  {id:'uss-vesta-6',class:'Conestoga',worldId:'OR-11',strength:90,fuel:100,status:'ready'},
  {id:'ud4l-wing-alpha',class:'UD-4L Wing',worldId:'OR-12',strength:55,fuel:100,status:'ready'}
 ];
 let convoys=[];
 let resolvedCrises=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!Array.isArray(checkpoint.colonies)||!Array.isArray(checkpoint.fleets))throw Error('Invalid frontier-war checkpoint');
  tick=checkpoint.tick??0;uscmRequisitions=checkpoint.uscmRequisitions??500;
  colonies=structuredClone(checkpoint.colonies);fleets=structuredClone(checkpoint.fleets);
  convoys=structuredClone(checkpoint.convoys??[]);resolvedCrises=checkpoint.resolvedCrises??0;
 }
 const findColony=worldId=>colonies.find(c=>c.worldId===worldId);
 return {
  get state(){
   return {
    tick,uscmRequisitions,resolvedCrises,
    colonies:colonies.map(c=>({
     worldId:c.worldId,name:c.name,security:c.security,morale:c.morale,oxygenReserve:c.oxygenReserve,
     crisis:c.crisis?{...c.crisis}:null,
     structureCount:c.grid.structures.length,
     budget:colonyResourceBudget(c.grid)
    })),
    fleets:structuredClone(fleets),
    convoys:structuredClone(convoys),
    activeCrisisCount:colonies.filter(c=>c.crisis!==null).length
   };
  },
  triggerCrisis(worldId,kind='hive_incursion',severity=2){
   const col=findColony(worldId);
   if(!col||!CRISIS_TYPES.includes(kind)||!Number.isSafeInteger(severity)||severity<1||severity>5)throw Error('Invalid crisis parameters');
   col.crisis={kind,severity,startedTick:tick};
   return {ok:true,worldId,crisis:{...col.crisis}};
  },
  launchSupplyConvoy(fromWorld,toWorld,{oxygenUnits=35}={}){
   const a=findColony(fromWorld),b=findColony(toWorld);
   if(!a||!b||fromWorld===toWorld||!Number.isSafeInteger(oxygenUnits)||oxygenUnits<5||oxygenUnits>80)throw Error('Invalid convoy');
   if(uscmRequisitions<40)return {ok:false,reason:'insufficient_requisitions'};
   uscmRequisitions-=40;
   const convoy={id:'convoy-'+(convoys.length+1)+'-t'+tick,fromWorld,toWorld,oxygenUnits,etaTicks:2,delivered:false};
   convoys.push(convoy);
   return {ok:true,convoy:{...convoy}};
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
     }else{
      col.morale=Math.min(100,col.morale+2);
      uscmRequisitions+=10;
     }
    }
    // Advance supply convoys
    for(const cv of convoys){
     if(cv.delivered)continue;
     cv.etaTicks-=1;
     if(cv.etaTicks<=0){
      cv.delivered=true;
      const dest=findColony(cv.toWorld);
      if(dest){dest.oxygenReserve=Math.min(100,dest.oxygenReserve+cv.oxygenUnits);dest.morale=Math.min(100,dest.morale+8);}
     }
    }
   }
   return this.state;
  },
  checkpoint(){
   return {version:1,tick,uscmRequisitions,colonies:structuredClone(colonies),fleets:structuredClone(fleets),convoys:structuredClone(convoys),resolvedCrises};
  }
 };
}
