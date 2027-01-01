// Flight-deck FTL. The campaign calendar owns its own Vesta and service
// ledger. A training sortie must never spend fuel in that ledger.
import {createAtlas,planRoute,beginTransit,advanceTransit} from '../core/atlas.mjs';
import {ROUTES} from './catalog.mjs';
import {FTL_LY_PER_DAY,jumpCost} from './carrier-route.mjs';

export const DRIVE_CAPACITY=800;
export const MAX_CLOSED=24;
const FUEL_PER_LY=4,DAY=86400,UPKEEP=.12;
const ok={ok:true},fail=reason=>({ok:false,reason});
const pair=(a,b)=>a<b?[a,b]:[b,a];
const whole=x=>Number.isSafeInteger(x)&&x>=0;
const each=condition=>{if(!condition)throw Error('Invalid drive ledger');};
const near=(x,y)=>Number.isFinite(x)&&Math.abs(x-y)<1e-5+Math.abs(y)*1e-11;
const cost=(days,sleep)=>Math.max(1,Math.ceil(days*FTL_LY_PER_DAY*FUEL_PER_LY*(sleep?1:1+UPKEEP)-1e-10));
const validPair=(p,atlas)=>Array.isArray(p)&&p.length===2&&p[0]<p[1]&&p.every(id=>typeof id==='string'&&atlas.glimpse(id).id===id);
const lane=(p,a,b)=>p[0]===a&&p[1]===b||p[0]===b&&p[1]===a;
const blocked=(drive,a,b)=>drive.closed.some(p=>lane(p,a,b));
const newDrive=()=>({version:1,fuel:DRIVE_CAPACITY,supplied:0,spent:0,deliveries:0,
 hypersleep:true,watchDays:0,sleepDays:0,closed:[],passage:null});

function measure(atlas,systems,sleep){
 let lightYears=0,days=0,relays=0;
 const legs=[];
 for(let i=1;i<systems.length;i++){
  const a=atlas.glimpse(systems[i-1]),b=atlas.glimpse(systems[i]);
  const leg=jumpCost(a,b);
  if(!Number.isFinite(leg.days)||leg.days<=0)throw Error('Invalid lane length');
  lightYears+=leg.lightYears;days+=leg.days;relays+=Number(leg.relay);
  legs.push({from:a.id,to:b.id,...leg});
 }
 return {systems,legs,lightYears,days,durationS:days*DAY,relays,fuel:cost(days,sleep),hypersleep:sleep};
}

// The Ophir corridors use the authored network and the measured separations
// of their simulated star points. Elsewhere only a flagged direct crossing
// needs a local graph. Glimpsing a star never creates a planet or a mesh.
export function plotCourse(atlas,drive,from,to){
 const a=atlas.glimpse(from),b=atlas.glimpse(to);
 if(a.id===b.id)return fail('here');
 const campaign=a.source==='ophir'||b.source==='ophir';
 const closed=blocked(drive,a.id,b.id);
 const direct=!campaign||ROUTES.some(p=>lane(p,a.id,b.id))||
  (a.source==='ophir')!==(b.source==='ophir')&&(a.id==='OR-11'||b.id==='OR-11');
 let systems;
 if(direct&&!closed)systems=[a.id,b.id];
 else{
  const routes=[],nodes=new Map();
  function add(id){
   if(!nodes.has(id))nodes.set(id,atlas.glimpse(id));
   return nodes.get(id);
  }
  function link(x,y){
   const u=add(x),v=add(y);
   if(x===y)return;
   // Dijkstra's positive edge weight is the time expressed as an
   // equivalent length at service speed, including long-range relays.
   const days=jumpCost(u,v).days;
   if(days>0)routes.push({a:x,b:y,lightYears:days*FTL_LY_PER_DAY,closed:blocked(drive,x,y)});
  }
  if(campaign){
   for(const p of ROUTES)link(...p);
   for(const p of [a,b])if(p.source!=='ophir')link('OR-11',p.id);
  }else{
   link(a.id,b.id);
   const other=new Set();
   for(const origin of [a,b])for(const q of atlas.nearby(origin.id,8)){
    if(q.source==='ophir'||other.has(q.id)||q.id===a.id||q.id===b.id)continue;
    other.add(q.id);link(a.id,q.id);link(q.id,b.id);
   }
  }
  const graph=createAtlas([...nodes.values()].map(q=>({id:q.id,provenance:q.source==='ophir'?'original':q.source==='astronomy'?'documented':'estimated'})),routes);
  systems=planRoute(graph,a.id,b.id)?.systems;
 }
 if(!systems)return {...fail('noLane'),closed,direct};
 const price=measure(atlas,systems,drive.hypersleep);
 const remaining=drive.fuel-price.fuel;
 return {ok:remaining>=0,reason:remaining<0?'driveFuel':null,closed,direct,remaining,...price};
}
export function supplyTime(drive){
 const quantity=DRIVE_CAPACITY-drive.fuel;
 return quantity?1800+quantity*36:0;
}
export function maintainDrive(s,atlas,action,value){
 if(s.mode!=='berth')return fail('berth');
 if(s.localOnly)return fail('local');
 const d=s.drive;
 if(action==='sleep'){
  if(value!==undefined&&typeof value!=='boolean')return fail('unknown');
  d.hypersleep=value??!d.hypersleep;
 }else if(action==='refuel'){
  const wait=supplyTime(d);
  if(!wait)return fail('fullDrive');
  d.supplied+=DRIVE_CAPACITY-d.fuel;d.fuel=DRIVE_CAPACITY;d.deliveries++;
  return {ok:true,seconds:wait};
 }else if(action==='reset')d.closed=[];
 else if(action==='avoid'){
  if(!Array.isArray(value)||value.length!==2||value.some(id=>typeof id!=='string'))return fail('address');
  let edge;
  try{edge=pair(...value.map(id=>atlas.glimpse(id).id));}catch{return fail('address');}
  if(edge[0]===edge[1])return fail('here');
  const i=d.closed.findIndex(p=>lane(p,...edge));
  if(i>=0)d.closed.splice(i,1);
  else if(d.closed.length>=MAX_CLOSED)return fail('tooManyLanes');
  else d.closed.push(edge);
 }else return fail('unknown');
 return ok;
}

// Validate and reserve the complete itinerary before changing the ship.
// The receipt, never the displayed preview, is carried across saves.
export function departDrive(s,price,bodyId){
 const d=s.drive;
 if(!price?.ok||price.fuel>d.fuel||d.passage||s.mode!=='berth')return fail('driveFuel');
 const {systems,days,lightYears,fuel,hypersleep}=price;
 const ship=beginTransit({id:'vesta-6',systemId:s.systemId,fuel:d.fuel+1e-9},{systems,lightYears},
  {speedLyPerDay:lightYears/days,fuelPerLy:fuel/lightYears,hypersleep});
 const remaining=Math.round(ship.fuel);
 each(remaining+fuel===d.fuel);
 d.passage={systems:[...systems],bodyId,index:0,stamp:s.stamp,cost:fuel,prior:d.spent,days,transit:ship.transit};
 d.fuel=remaining;d.spent+=fuel;
 return ok;
}
export function advanceDrive(s,seconds,atEnd){
 const d=s.drive,p=d.passage,k=p.index;
 const last=k===p.systems.length-2,complete=atEnd&&last;
 // Flush the sub-tick residual at the exact end of the last leg. Every
 // intermediate stop retains the original debit and the same ship ticket.
 const delta=complete?p.transit.remainingDays:Math.min(seconds/DAY,p.transit.remainingDays);
 const next=advanceTransit({systemId:p.systems[0],transit:p.transit},delta);
 const counter=d.hypersleep?'sleepDays':'watchDays';
 d[counter]+=delta;
 if(!complete){
  p.transit=next.ship.transit??{...p.transit,remainingDays:0};
  if(atEnd)p.index++;
  return atEnd?{systemId:p.systems[k+2],bodyId:k+3===p.systems.length?p.bodyId:null}:null;
 }
 each(next.ship.systemId===p.systems.at(-1)&&!next.ship.transit);
 d.passage=null;
 return null;
}

function restorePassage(s,atlas){
 const d=s.drive,p=d.passage,g=s.plan;
 each(p&&g?.type==='fold'&&Array.isArray(p.systems)&&p.systems.length>=2&&p.systems.length<=16);
 const ids=p.systems;
 each(new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&atlas.glimpse(id).id===id));
 each(whole(p.index)&&p.index<ids.length-1&&ids[p.index]===g.from&&ids[p.index+1]===g.to);
 each(typeof p.bodyId==='string'&&atlas.get(ids.at(-1)).has(p.bodyId)&&atlas.get(ids.at(-1)).body(p.bodyId).kind!=='star');
 const bill=measure(atlas,ids,d.hypersleep),leg=bill.legs[p.index];
 each(near(p.days,bill.days)&&near(g.durationS,leg.days*DAY)&&near(g.lightYears,leg.lightYears));
 each(whole(p.prior)&&whole(p.cost)&&p.prior+p.cost===d.spent);
 if(p.legacy)each(p.legacy===true&&p.cost===0&&d.spent===0&&p.index===0&&ids.length===2);
 else{
  each(p.cost===bill.fuel);
  const recomputed=plotCourse(atlas,d,ids[0],ids.at(-1));
  each(recomputed.systems?.length===ids.length&&recomputed.systems.every((id,i)=>id===ids[i]));
 }
 const t=p.transit;
 each(t&&t.destination===ids.at(-1)&&t.hypersleep===d.hypersleep&&Number.isFinite(t.remainingDays)&&t.remainingDays>=0);
 const elapsed=bill.legs.slice(0,p.index).reduce((a,r)=>a+r.days,0)+g.elapsed/DAY;
 each(near(t.remainingDays,bill.days-elapsed)&&near(s.stamp,p.stamp+elapsed*DAY));
 each(g.targetId===(p.index===ids.length-2?p.bodyId:atlas.get(g.to).home.id));
}
export function restoreDrive(s,atlas){
 if(s.drive===undefined){
  const d=s.drive=newDrive();
  // Old saves already in transit had no drive inventory. Honour that
  // ticket at no cost and apply the new rules to the next passage.
  if(s.mode==='fold'){
   const g=s.plan,days=g.durationS/DAY;
   d.passage={systems:[g.from,g.to],index:0,bodyId:g.targetId,stamp:g.stamp,days,
    cost:0,prior:0,legacy:true,transit:{hypersleep:true,destination:g.to,remainingDays:days-g.elapsed/DAY}};
  }
 }
 const d=s.drive;
 each(d?.version===1&&whole(d.fuel)&&d.fuel<=DRIVE_CAPACITY&&whole(d.supplied)&&whole(d.spent));
 each(d.fuel+d.spent===DRIVE_CAPACITY+d.supplied&&whole(d.deliveries)&&typeof d.hypersleep==='boolean');
 each([d.sleepDays,d.watchDays].every(x=>Number.isFinite(x)&&x>=0));
 each(Array.isArray(d.closed)&&d.closed.length<=MAX_CLOSED&&d.closed.every(p=>validPair(p,atlas)));
 each(new Set(d.closed.map(p=>p.join('|'))).size===d.closed.length);
 if(s.mode==='fold')restorePassage(s,atlas);
 else each(d.passage===null);
 return d;
}
