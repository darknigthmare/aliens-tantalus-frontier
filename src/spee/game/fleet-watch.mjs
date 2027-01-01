// V111 / V204. Ship placement and shipyard time belong to createFleet.
// This additive book holds duty sections, stores, drafts and unique receipts.
import {FLEET,HOME,MIN_HULL,YARD_DAYS} from './fleet.mjs';
import {HULL_BY_ID} from './shipyard.mjs';
import {WORLDS} from './catalog.mjs';
import {unitCondition} from './patrol-motion.mjs';

export const BERTH_ROSTER=Object.freeze(Object.keys(FLEET));
export const dutyHull=id=>HULL_BY_ID['hull-'+id];
const names=[
 ['Tellier','Lin','Fonseca','Junot'],['Chenier','Hassan','Ortiz','Mauger'],
 ['Girard','Okoye','Nadeau','Tran'],['Mercier','Renaud','Silva','Khan'],
 ['Harper','Annequin','Owens','Lacroix'],['Gomez','Legrand','Chan','Serrano']
];
const copy=structuredClone;
const check=q=>{if(!q)throw Error('Invalid career fleet watch');};
const bounded=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const worlds=Object.keys(WORLDS);
const cargoLimit=id=>FLEET[id].role==='freight'?20:FLEET[id].role==='relief'?40:0;
const same=(a,b)=>a===b||!!(a&&b&&typeof a==='object'&&typeof b==='object'&&
 Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
 Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k])));
const fresh=id=>({
 id,watch:0,fatigue:[0,0,0,0],hp:[100,100,100,100],
 stores:unitCondition(dutyHull(id)),medical:2,
 destination:null,signed:false,load:0,prepared:false,order:null,last:null
});
const cap=(id,from,to,war)=>{
 const role=FLEET[id].role;
 if(!['freight','relief'].includes(role)||from===to||!to)return 0;
 const {colonies,uscmRequisitions,convoys}=war.state;
 const a=colonies.find(c=>c.worldId===from),b=colonies.find(c=>c.worldId===to);
 if(!a||!b)return 0;
 if(role==='freight')return Math.min(20,dutyHull(id).cargo,a.industry.alloy);
 const reserved=convoys.reduce((n,c)=>n+(c.toWorld===to&&!c.cancelled&&!c.delivered?(c.waitingOxygen??c.oxygenUnits):0),0);
 const capacity=Math.floor(100-b.oxygenReserve-reserved);
 return capacity>=5&&uscmRequisitions>=40?Math.min(40,dutyHull(id).cargo,capacity):0;
};
export function createFleetWatch(raw,ports){
 const {fleet,war,location,day,advance,quote,pay,wallet,note,weld}=ports;
 if(raw)check(raw.version===1&&Array.isArray(raw.teams)&&raw.teams.length<=BERTH_ROSTER.length);
 const teams=new Map();
 const roster=()=>fleet.ships;
 const ship=id=>roster().find(q=>q.id===id);
 const find=id=>teams.get(id);
 const ensure=id=>{
  if(!teams.has(id))teams.set(id,fresh(id));
  return teams.get(id);
 };
 const yard=id=>fleet.yard?.id===id?fleet.yard:null;
 const atPort=id=>{
  const q=ship(id);
  return !!location()&&(q?.at===location()&&!q.path||location()===HOME&&!!yard(id));
 };
 const manifestRows=()=>{
  const w=war.state;
  return [...w.convoys,...w.freightRoutes].filter(a=>a.carrier!==undefined);
 };
 const held=manifestRows();
 for(const cv of war.state.convoys)if(cv.waitingOxygen!==undefined){
  check(!cv.carrier&&!cv.cancelled&&Number.isFinite(cv.waitingOxygen)&&cv.waitingOxygen>=0&&cv.waitingOxygen<=cv.oxygenUnits);
  check(cv.delivered===(cv.waitingOxygen===0));
 }
 for(const entry of raw?.teams??[]){
  const r=copy(entry),id=r?.id,q=ship(id),spec=dutyHull(id);
  check(BERTH_ROSTER.includes(id)&&!teams.has(id)&&(q||yard(id)));
  check(bounded(r.watch,0,1)&&bounded(r.medical,0,2)&&[r.fatigue,r.hp].every(k=>Array.isArray(k)&&k.length===4&&k.every(n=>bounded(n,0,100))));
  check(r.stores&&same(unitCondition(spec,r.stores),r.stores));
  check((r.destination===null||worlds.includes(r.destination))&&bounded(r.load,0,Math.min(cargoLimit(id),spec.cargo))&&typeof r.signed==='boolean'&&typeof r.prepared==='boolean');
  if(r.signed)check(q?.status==='idle'&&r.destination&&r.destination!==q.at&&atPort(id)&&!r.order);
  if(r.order){
   const o=r.order;
   check(q?.status==='transit'&&o.from===q.at&&o.to===q.to&&o.to===r.destination&&!r.signed&&typeof o.prepared==='boolean');
   check(o.units===r.load&&o.prepared===r.prepared);
   check(bounded(o.units,0,Math.min(cargoLimit(id),spec.cargo))&&(o.units===0?o.receipt===null:typeof o.receipt==='string'));
   if(o.receipt)check(held.some(a=>a.id===o.receipt&&a.carrier===id&&!a.cancelled&&!a.delivered&&a.fromWorld===o.from&&a.toWorld===o.to&&
    (q.role==='freight'?a.cargo==='alloy'&&a.units===o.units:q.role==='relief'&&a.oxygenUnits===o.units)));
  }
  if(r.last){
   const a=r.last;
   check(Number.isFinite(a.day)&&a.day>=0&&a.day<=day()&&worlds.includes(a.to)&&bounded(a.units,0,100));
   if(a.receipt){
    const c=receipt(a.receipt);
    check(c&&!c.carrier&&!c.cancelled&&c.toWorld===a.to&&(c.units??c.oxygenUnits)===a.units);
   }
  }
  teams.set(id,r);
 }
 for(const a of held)check(find(a.carrier)?.order?.receipt===a.id&&held.filter(k=>k.carrier===a.carrier).length===1);
 function receipt(id){
  const w=war.state;
  return w.convoys.find(a=>a.id===id)??w.freightRoutes.find(a=>a.id===id);
 }
 function crew(id,r=find(id)??fresh(id)){
  return names[BERTH_ROSTER.indexOf(id)].map((name,k)=>({id:id+'-watch-'+k,name,index:k,section:k>>1,
   on:(k>>1)===r.watch,hp:r.hp[k],fatigue:r.fatigue[k]}));
 }
 function destination(id,r){
  const q=ship(id);
  return r.destination??(q?.at===HOME?'OR-12':HOME);
 }
 function choices(id,r){
  const q=ship(id),target=destination(id,r);
  const a=quote(id,target);
  const n=cap(id,q?.at,target,war);
  const active=crew(id,r).filter(m=>m.on);
  const blocked=!a.ok?a.reason:active.some(m=>m.hp<36||m.fatigue>85)?'watchRest':
   r.load>n?'manifest':r.load&&q.role==='relief'&&wallet().req<40?'funds':null;
  return {target,days:a.days??0,available:n,load:r.load,blocked};
 }
 function describe(id){
  const q=ship(id),z=yard(id);if(!q&&!z)return null;
  const r=find(id)??fresh(id),meta=FLEET[id];
  const order=q?r.order:null,last=r.last&&copy(r.last);
  if(last?.receipt){
   const record=receipt(last.receipt);
   last.pending=record&&!record.delivered?record.etaTicks:0;
   if(!last.pending&&record?.waitingOxygen)last.waiting=record.waitingOxygen;
  }
  return {id,role:meta.role,name:meta.fr,at:z?HOME:q.at,here:atPort(id),
   to:q?.to??null,place:fleet.place(id),status:z?'yard':q.status,hull:q?.hull??0,
   daysLeft:z?.left??q.daysLeft,built:z?1-z.left/YARD_DAYS:1,
   crew:crew(id,r),signed:r.signed,prepared:r.prepared,medical:r.medical,kits:r.stores.kits,
   fuel:r.stores.fuel,rounds:r.stores.rounds,sensors:r.stores.systems.sensors,
   draft:q?.status==='idle'?choices(id,r):null,order:order&&copy(order),last};
 }
 function snapshot(){return BERTH_ROSTER.map(describe).filter(Boolean);}
 function cycle(id,to){
  const r=ensure(id),q=ship(id);
  if(!q||q.status!=='idle')return 'dock';
  if(r.signed)return 'signed';
  const options=worlds.filter(k=>k!==q.at&&(q.hull>=MIN_HULL||k===HOME));
  if(!options.length)return 'hull';
  if(to&&!options.includes(to))return 'address';
  r.destination=to??options[(options.indexOf(destination(id,r))+1)%options.length];r.load=0;
  return null;
 }
 function prepare(id,k,dial=null){
  if(!atPort(id))return 'fleetAway';
  const r=ensure(id),q=ship(id);
  if(yard(id))return k==='gear'||k==='service'||k==='hull'?weld(id):'building';
  if(k==='helm'){
   if(r.signed){r.signed=false;return null;}
   const b=choices(id,r);if(b.blocked)return b.blocked;
   r.destination=b.target;r.signed=true;return null;
  }
  if(k==='destination'||k==='return')return cycle(id,k==='return'?HOME:dial);
  if(k==='watch'||k==='relief'||k==='passenger'){
   if(r.signed)return 'signed';
   const others=crew(id,r).filter(m=>!m.on);
   if(others.some(m=>m.hp<36||m.fatigue>85))return 'watchRest';
   r.watch=1-r.watch;return null;
  }
  if(k==='triage'||k==='decon'){
   if(!r.medical)return 'stock';
   const actual=r.hp.indexOf(Math.min(...r.hp));
   if(r.hp[actual]>=100)return 'deckHealthy';
   r.hp[actual]=Math.min(100,r.hp[actual]+(q.role==='relief'?76:42));--r.medical;return null;
  }
  if(k==='freight'){
   if(r.signed)return 'signed';
   const n=choices(id,r).available;
   if(!n){if(r.load){r.load=0;return null;}return 'manifest';}
   const levels=q.role==='freight'?[5,10,20]:[15,30,40];
   const options=[...new Set([0,...levels.filter(k=>k<n),n])];
   r.load=options[(options.indexOf(r.load)+1)%options.length];return null;
  }
  if(k==='hull'){
   if(r.signed)return 'signed';
   return fleet.refit(id,{refit:n=>pay(Math.ceil(n/2))}).reason??null;
  }
  if(k==='service'){
   if(r.signed)return 'signed';
   if(q.at!==HOME)return 'dock';
   const spec=dutyHull(id),hold=r.stores;
   if(hold.kits>=spec.kits&&r.medical===2&&hold.fuel>=spec.tank&&hold.rounds>=spec.charge)return 'serviceable';
   if(!pay(18))return 'funds';
   Object.assign(hold,{kits:spec.kits,rounds:spec.charge,fuel:spec.tank});r.medical=2;return null;
  }
  if(['guard','trim','scan','exercise','reload','cool'].includes(k)){
   if(r.signed)return 'signed';
   if(r.prepared)return 'deckLive';
   if(r.stores.fuel<1)return 'fuel';
   if(q.role==='escort'&&r.stores.rounds<20)return 'ammo';
   r.stores.fuel--;if(q.role==='escort')r.stores.rounds-=20;
   r.prepared=true;return null;
  }
  if(k==='diagnose')return null;
  if(k==='socket')return 'deckEmpty';
  if(k==='restore'||Object.hasOwn(r.stores.systems,k)){
   if(!r.stores.kits)return 'deckParts';
   const zone=k==='restore'?Object.keys(r.stores.systems).find(key=>key!=='hull'&&r.stores.systems[key]<100):k;
   if(!zone||r.stores.systems[zone]===100)return 'deckIntact';
   r.stores.systems[zone]=100;r.stores.kits--;return null;
  }
  return 'unknown';
 }
 function depart(id){
  const r=find(id);
  if(!r?.signed)return null;
  const q=ship(id),draft=choices(id,r),to=draft.target;
  const order=quote(id,to);
  r.signed=false;
  if(draft.blocked||!atPort(id)||!order.ok)return draft.blocked??'fleetAway';
  const units=r.load,from=q.at;
  let receipt=null;
  if(units){
   const result=q.role==='freight'?war.dispatchFreightRoute(from,to,{cargo:'alloy',units,carrier:id}):
    war.launchSupplyConvoy(from,to,{oxygenUnits:units,carrier:id});
   if(!result.ok)return result.reason;
   receipt=(result.route??result.convoy).id;
  }
  let done;
  try{
   done=fleet.send(id,to,order.legs);
  }finally{
   if(!done?.ok&&receipt)check(war.releaseFleetLoad(receipt,id,true).ok);
  }
  if(!done.ok)return done.reason;
  r.order={from,to,receipt,units,prepared:r.prepared};
  const label=FLEET[id].fr;
  note(label+' · Départ vers '+to+' · '+units,label+' · Departure for '+to+' · '+units);
  return null;
 }
 function arrive(ship,from,to){
  const id=ship.id,r=find(id);
  if(!r)return null;
  const order=r.order;
  r.order=null;r.load=0;r.prepared=false;r.destination=null;
  if(!order)return null;
  check(order.from===from&&order.to===to);
  if(order.receipt){
   check(war.releaseFleetLoad(order.receipt,id).ok);
   return {work:ship.role==='relief'?'relief':'freight',units:order.units,receipt:order.receipt};
  }
  return ship.role==='relief'||ship.role==='freight'?{}:null;
 }
 function after(e,arrivalDay=day()){
  const r=find(e.id);
  if(!r)return;
  if(e.kind==='arrived'){
   r.last={day:arrivalDay,to:e.to,work:e.work??null,units:e.units??0,...(e.receipt?{receipt:e.receipt}:{})};
   if(e.damage){
    const who=r.watch*2+1;
    r.hp[who]=Math.max(1,r.hp[who]-e.damage);
    r.stores.systems.sensors=Math.max(0,r.stores.systems.sensors-e.damage);
   }
  }else if(e.kind==='refitted')r.stores=unitCondition(dutyHull(e.id));
 }
 function daily(){
  for(const s of roster()){
   const r=s.status==='transit'?ensure(s.id):find(s.id);if(!r)continue;
   for(let i=0;i<4;i++){
    const on=s.status==='transit'&&(i>>1)===r.watch;
    r.fatigue[i]=Math.max(0,Math.min(100,r.fatigue[i]+(on?14:-18)));
   }
   if(s.status==='transit'&&r.fatigue[r.watch*2]>=75){
    const relief=crew(s.id,r).filter(m=>!m.on);
    if(relief.every(m=>m.hp>=36&&m.fatigue<=85))r.watch=1-r.watch;
   }
  }
 }
 return {location,day,advance,atPort,describe,snapshot,crew,ensure,prepare,depart,arrive,after,daily,
  adjustWear:id=>find(id)?.order?.prepared?1:0,
  contains:id=>!!find(id)?.signed,
  checkpoint:()=>teams.size?{version:1,teams:copy([...teams.values()])}:null};
}
