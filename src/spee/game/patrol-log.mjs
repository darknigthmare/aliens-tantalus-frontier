// The duty book is owned by a career, including while its pilot is off the ship.
// It posts each beacon, load and passenger once per world, independently of load/save count.
import {finishById,isUnlocked} from './wardrobe.mjs';
import {createLoaderBench} from '../core/loader-kit.mjs';
import {M577,UD4L,P5000} from '../core/motor-pool.mjs';
import {createPatrol,patrolCard} from './patrol.mjs';
import {createDutyNavigation} from './duty-navigation.mjs';
import {createDropshipCargo} from './dropship-cargo.mjs';
import {createReceipts} from './patrol-receipts.mjs';
import {unitCondition} from './patrol-motion.mjs';
import {createShipyard,HOME_HULL} from './shipyard.mjs';
import {missionSupport} from './board-services.mjs';
import {HANGAR_C} from './aboard-plan.mjs';
const ok=more=>({ok:true,...more}),no=reason=>({ok:false,reason});
const issued=new Set([UD4L.id,M577.id,P5000.id,HOME_HULL.id]);
export function createDutyBook(raw,ports){
 const {trial,pay,reactor,options,blocked,settle,kernel}=ports;
 if(raw&&raw.version!==1)throw Error('Unknown duty log');
 if(raw?.patrol&&blocked())throw Error('Concurrent deployments');
 const yard=createShipyard(raw?.yard??null,{trial,reactor,pay,blocked:()=>busy()||blocked()||!!ports.sol?.()});
 const circuit=id=>{
  const q=patrolCard(id);
  if(q?.family!=='ship'||!q.top||q.key==='ud4l')return null;
  const [,rack,wires]=yard.checkpoint().racks.find(row=>row[0]===id)??[id,[],{ports:{},isolated:[],connected:[]}];
  return {rack,...wires,reactor:Math.max(0,Math.min(100,reactor?.()??100))};
 };
 const permits=new Set((raw?.permits??[]).filter(id=>patrolCard(id)&&!patrolCard(id).trial));
 const units=new Map(),paid=new Set((raw?.paid??[]).filter(k=>typeof k==='string'&&k.length<160));
 for(const [id,values] of raw?.units??[]){
  const q=patrolCard(id);if(!q||q.trial)throw Error('Unknown duty craft');units.set(id,unitCondition(q,values));
 }
 const receipts=createReceipts(raw?.freight,paid,patrolCard);
 let live=null,pending=raw?.patrol??null;
 const busy=()=>!!(live||pending);
 const navigation=createDutyNavigation(raw?.navigation??null,{trial,fleetWatch:ports.fleetWatch,day:ports.day??(()=>1),options,resume,
  replace(p,cp,receipt,hasAPC){
   if(live!==p)throw Error('Pilot changed during flight');
   const cfg={...options(),trial,colours:paintFor(cp.id),avp:yard.avp};
   // Validate against the same snapshot used for the real handover.
   const tested=createPatrol({...cfg,kernel:createDropshipCargo(cp.cargo)},cp);
   if(!trial&&hasAPC&&!p.cargo.takeBack(receipt))throw Error('Invalid cargo receipt');
   live=trial?tested:createPatrol({...cfg,kernel},cp);
   return live;
  }});
 if(navigation.active!==!!pending?.state?.surveying)throw Error('Missing suspended patrol');
 const bench=createLoaderBench(raw?.bench??null,{trial,pay,blocked:()=>busy()||blocked()||!!ports.sol?.()});
 const outfit=id=>{
  const q=patrolCard(id);
  return q?.shape==='loader'?bench.read(q.base):null;
 };
 const owned=id=>trial||issued.has(id)||permits.has(id);
 const colours=new Map();
 if(Array.isArray(raw?.colours)){
  for(const entry of raw.colours){
   if(!Array.isArray(entry)||entry.length!==2)continue;
   const [id,value]=entry,q=patrolCard(id);
   if(q&&owned(id)&&(trial||!q.trial)&&typeof value==='string'&&finishById(value).id===value)colours.set(id,value);
  }
 }
 const livery=id=>colours.get(id)??null;
 const paintFor=id=>({main:livery(id),apc:livery(M577.id)});
 function offer(id){
  const q=patrolCard(id);if(!q||q.trial&&!trial||q.avp&&!yard.avp)return no('loan');
  if(busy()||blocked())return no('busy');
  if(ports.sol?.()&&q.base!==9)return no('busy');
  const c=kernel.state;
  if(!trial&&(q===M577||q.base===9)&&c.location==='surface'&&c.siteId!=='patrol-'+options().world)return no('away');
  if(!trial&&q===M577)return no('nested');
  const u=unitCondition(q,units.get(id)),missing=Math.max(0,(q===M577?300:q.hull)-u.hp);
  const cost=owned(id)?0:Math.ceil((q.hull*.22+q.armor*.58+q.cargo*2+30)*(ports.pilot?.()?.62:1));
  const service=Math.ceil((100-(u.cartridge??100))*.13+missing*.18+(q.tank-u.fuel)*.31+Object.values(u.systems).reduce((a,v)=>a+(100-v)*.05,0)+u.wheels.reduce((a,v)=>a+(100-v)*.025,0)+(q.kits-u.kits)*4+(3-u.belts)*3+(q.charge-u.rounds)*.05);
  return ok({cost,service,unit:u,card:q});
 }
 function launch(id,{worksite=false}={}){
  const q=offer(id);if(!q.ok)return q;
  if(q.cost)return no('license');
  if(!trial&&(q.unit.hp<=0||q.unit.fuel<3))return no('service');
  const extra=trial?{}:{kernel,condition:q.unit,apcCondition:units.get(M577.id),restoreBills:receipts.restore};
  // The simulator can staff all four helmet channels. Campaign duty retains
  // the exact selected crew, including empty places and unavailable Marines.
  if(trial&&(q.card.shape==='apc'||q.card.base===9||q.card.key==='ud4l'||
   q.card.family==='ship'&&q.card.top&&!['skiff','lifeboat'].includes(q.card.shape)))extra.crew=undefined;
  live=createPatrol({...options(),...extra,id,trial,colours:paintFor(id),loaderFit:outfit(id),worksite,avp:yard.avp,effects:yard.load.effects,board:circuit(id)});
  if(!trial)receipts.begin(live.s);
  return ok({patrol:live});
 }
 function resume(){
  if(!live&&pending){
   if(pending.world!==options().world)throw Error('Invalid patrol world');
   live=createPatrol({...options(),kernel,trial,colours:paintFor(pending.id),loaderFit:outfit(pending.id),avp:yard.avp,board:circuit(pending.id)},pending);pending=null;
  }
  return live;
 }
 function service(id){
  if(id===M577.id&&!trial){
   if(busy()||blocked())return no('busy');
   const c=kernel.state;if(!['parked','secured'].includes(c.phase)||c.location!=='hangar')return no('away');
   if(!pay(36))return no('funds');
   kernel.command('workshop');units.delete(id);return ok({cost:36});
  }
  const q=offer(id);
  if(!q.ok)return q;
  if(!owned(id))return no('license');
  if(!trial&&!pay(q.service))return no('funds');
  units.delete(id);return ok({cost:q.service});
 }
 function tow(){
  if(busy()||blocked())return no('busy');
  const c=kernel.state;
  if(c.phase!=='deployed'||!c.siteId.startsWith('patrol-'))return no('away');
  const r=kernel.command('tender',{receipt:c.siteId});
  if(!r.ok)return r;
  ports.tow();return ok({});
 }
 function finish(emergency=false){
  if(!live||navigation.active)return no('busy');
  const report=live.report(emergency);if(!report.ok)return report;
  let outcome={req:0,xp:0};
  if(!trial){
   const key=report.world+'/',fresh=(type,ids)=>ids.filter(id=>{
    const ref=key+type+'/'+id;if(paid.has(ref))return false;
    paid.add(ref);return true;
   }).length;
   if(!emergency){
    const systems=yard.load.effects;
    const surveyed=fresh('relay',report.surveyed),parcels=fresh('goods',report.delivered),people=fresh('people',report.rescued),visited=fresh('call',report.visited.slice(1));
    const loads=report.loader?fresh('loader',report.loader.delivered):0;
    const clearance=report.loader?.done?fresh('qualification',['P5000']):0;
    outcome={req:parcels*32+people*25+surveyed*9+loads*9+clearance*21,
     xp:Math.round((surveyed*10+parcels*12+people*18+visited*6+loads*4+clearance*14)*(1+.035*systems.research)),
     surveyed,parcels,people,visited,...(report.loader?{loads,clearance}:{})};
   }else if(live.cargo){
    const c=kernel.state;
    // The tug brings the locked or half-loaded ramp back with its own craft.
    // A deployed APC stays at its last pose until a second flight or explicit tow.
    if(c.phase==='transit')kernel.command('land',{anchor:{...HANGAR_C.ship,y:0},siteId:'vesta6-C',location:'hangar'});
    else if(c.location==='surface'&&c.phase!=='deployed')kernel.command('tender',{receipt:c.siteId,evacuated:true});
    else if(c.controlled)kernel.command('pause');
   }
   receipts.archive(live);
   units.set(report.id,report.condition);
   if(report.apcCondition)units.set(M577.id,report.apcCondition);
   settle(report,outcome);
  }
  live=null;pending=null;return ok({report,...outcome});
 }
 return {
  yard,bench,navigation,offer,launch,resume,finish,service,tow,livery,
  get issuedPaint(){return {ud4l:livery(UD4L.id),m577:livery(M577.id),p5000:livery(P5000.id),loader:bench.read(P5000.base).paint};},
  paint(id,value){
   const q=offer(id);if(!q.ok&&q.reason!=='nested')return q;
   if(q.cost)return no('license');
   if(value===null){colours.delete(id);return ok({});}
   const paint=finishById(value);
   if(paint.id!==value)return no('unknown');
   if(!trial&&!isUnlocked(paint,ports.unlockContext?.()??{rank:0,chapters:0,kills:0,saved:0,done:[],loyal:0}))return no('locked');
   colours.set(id,value);
   return ok({});
  },
  get active(){return busy();},get trial(){return trial;},get effects(){return yard.load.effects;},
  get parked(){return kernel.state;},
  permit(id){
   const q=offer(id);if(!q.ok)return q;
   if(!q.cost)return ok({cost:0});
   if(!pay(q.cost))return no('funds');permits.add(id);return ok({cost:q.cost});
  },
  fit(id,place){return yard.fit(id,place);},
  route(id,action){return yard.route(id,action);},
  support(base){return missionSupport(yard.load,base);},
  day(){
   const {repair}=yard.load.effects;
   for(const [id,u] of units){
    const q=patrolCard(id);
    u.fuel=Math.min(q.tank,u.fuel+q.tank*.08);
    if(u.hp>0&&repair){
     u.hp=Math.min(q===M577?300:q.hull,u.hp+repair);
     for(const k of Object.keys(u.systems))u.systems[k]=Math.min(100,u.systems[k]+repair*.38);
    }
   }
  },
  checkpoint(){
   // The career already writes the cargo kernel. Never store a second authoritative sled.
   const cp=live?.checkpoint()??(pending?structuredClone(pending):null);
   if(cp&&!trial)delete cp.cargo;
   const freight=receipts.checkpoint(),nav=navigation.checkpoint();
   return {version:1,...(nav?{navigation:nav}:{}),...(freight.length?{freight}:{}),...(colours.size?{colours:[...colours]}:{}),permits:[...permits],units:structuredClone([...units]),paid:[...paid],yard:yard.checkpoint(),bench:bench.checkpoint(),patrol:cp};
  }
 };
}
