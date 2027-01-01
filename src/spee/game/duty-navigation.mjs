// A patrol pauses in the carrier bay while the large-scale flight owns
// the pilot, kit and craft. It resumes only after a return to the same bay.
import {copyStation} from './orbital-console.mjs';
import {createSpaceFlight} from './space-flight.mjs';
import {EPOCH_2183} from './orbital-mechanics.mjs';
import {createSurveyLog,geologyTotals} from './survey-log.mjs';
import {createDropshipCargo} from './dropship-cargo.mjs';
import {manifestPosition} from './patrol-cargo.mjs';
import {tickEquipment} from './patrol-motion.mjs';
import {checkRoster} from './patrol-crew.mjs';

const deny=reason=>({ok:false,reason}),copy=structuredClone;
const check=q=>{if(!q)throw Error('Invalid carrier handover');};
export function flightPermit(p){
 if(!p?.chart.nested||!p.field)return deny('dropship');
 const {s,cargo}=p;
 if(s.surveying||s.launch||s.checks||s.transfer||s.walkTo||s.path||s.apcPath||p.freight.busy||p.flightDeck?.busy)return deny('busy');
 if(!p.atHome()||s.main.airborne)return deny('home');
 if(s.seat?.unit!=='main'||!p.pilot())return deny('pilot');
 if(s.main.doorOpen||s.main.door>.04)return deny('door');
 if(s.main.lost||s.main.engine<12||s.main.systems.gear<7)return deny('damage');
 if(s.main.fuel<p.spec('main').tank*.08)return deny('fuel');
 if(s.crew.some(m=>!m.aboard)||s.evacuees.some(r=>r.mount?.unit==='apc'))return deny('crew');
 if(cargo.state.controlled||!s.detached&&(!cargo.state.canDepart||!cargo.present))return deny('secureFirst');
 if(s.detached&&(s.crew.some(m=>m.mount?.unit==='apc')||cargo.state.locked))return deny('crew');
 if(p.field.handling||p.field.player.reloading)return deny('busy');
 const interlock=p.flightDeck?.ready(true);
 if(interlock)return deny(interlock);
 // A handover is never allowed to clone an object left in the practice area.
 if(p.field.arsenal.dropCount||p.field.arsenal.feeds.ground.length||p.field.instrumentRig.items.some(d=>d.point))return deny('pickup');
 return {ok:true,hasAPC:!s.detached};
}
function kit(p,options){
 const a=p.field.result(),actor=p.field.player;
 return {medical:a.medical,arsenal:a.arsenal,instrumentCase:p.field.instrumentRig.checkpoint(),perks:{...options.perks,medkits:actor.medkits,
   armorLimit:actor.armor,startHealth:actor.health,sightIntegrity:a.sightIntegrity,
   ...(a.equipment?{equipment:a.equipment}:{})}};
}
function rifleLoad({rounds,reserve,reloading}){return {rounds,reserve,reloading};}
function crewManifest(s){
 return s.crew.map(m=>{
  const c=s.commandPost?.channels?.find(ch=>ch.id===m.id);
  return c?{...m,rifle:rifleLoad(c)}:m;
 });
}
function patchCrew(state,roster,spec){
 check(state.crew.length===roster.length);
 for(const member of state.crew){
  const found=roster.find(a=>a.id===member.id);
  check(found&&found.aboard&&found.mount);
  const c=state.commandPost?.channels?.find(ch=>ch.id===member.id);
  if(c&&found.rifle)Object.assign(c,rifleLoad(found.rifle));
  const {hp,down,mount}=found,{x,y,z,yaw}=state[mount.unit];
  Object.assign(member,{hp,down,mount:copy(mount),aboard:true,order:'hold',dest:null,moving:0,firing:0,x,y,z,yaw});
 }
 state.order='hold';
 checkRoster(state,spec);
}
function settlement(p,flight){
 const r=flight.summary(),cp=p.checkpoint(),s=cp.state;
 const hasAPC=!s.detached;
 check(flight.spec.id===s.main.id&&flight.s.origin.systemId===s.world);
 check(hasAPC===(flight.s.hasAPC||r.lostAPC));
 if(hasAPC){
  const lift=createDropshipCargo(cp.cargo);
  check(lift.command('depart').ok&&lift.takeBack(r).ok);
  cp.cargo=lift.checkpoint();
  if(r.lostAPC){
   s.apc.systems.hull=0;
   Object.assign(s.apc,{lost:true,hp:0,fuel:0,rounds:0,belts:0,kits:0});
  }else Object.assign(s.apc,r.apc,{lights:flight.s.apc?.lights??s.apc.lights});
  Object.assign(s.apc,manifestPosition(lift.state,s.main));
  tickEquipment(s.apc,0);
 }
 Object.assign(s.main,r.main,{lights:flight.s.main.lights,on:false,lost:false,gearDown:true,gear:1,doorOpen:false,door:0,burn:0});
 tickEquipment(s.main,0);s.cargoAuto=false;
 if(s.cockpit)Object.assign(s.cockpit,copyStation(flight.s.cockpit),{active:false,height:null});
 s.main.helm='assist';s.departed=true;s.checked=false;s.rate=1;
 patchCrew(s,r.crew,p.spec);
 delete s.surveying;
 const f=cp.field.checkpoint;
 if(f.optics)f.optics.used=0;
 if(r.instruments.length)f.instruments=copy(r.instruments);else delete f.instruments;
 Object.assign(f,{arsenal:r.arsenal,medical:r.medical,health:r.health,medkits:r.medkits,
  armor:r.armor,lowest:Math.min(f.lowest,r.health),sight:{...f.sight,integrity:r.sightIntegrity,blackout:0}});
 delete f.handPose;delete f.smartMount;delete f.weaponHandling;
 if(r.equipment)f.equipment=r.equipment;
 Object.assign(s.player,{health:r.health,armor:r.armor});
 const q=s.sortie??={landings:0,rescues:0,seconds:0,shots:0,hits:0,losses:0,distance:0,returned:[]};
 for(const k of ['landings','rescues','seconds','shots','hits'])q[k]+=r[k];
 if(flight.s.traffic?.credited)q.credited=(q.credited??0)+flight.s.traffic.credited;
 q.geology=geologyTotals(q.geology,r.geology);
 const counts=q.operations??={success:0,failed:0,withdrawn:0};
 for(const k of ['success','failed','withdrawn'])counts[k]+=r.operations[k];
 q.losses+=Number(r.lostAPC);q.distance+=r.odometer;
 q.returned=[...new Set([...q.returned,...r.returnedToRack])];
 return {cp,r,hasAPC};
}
export function createDutyNavigation(raw,ports){
 const {trial,day,options,resume,replace}=ports;
 if(raw)check(raw.version===1&&Number.isFinite(raw.latest));
 let history=raw?.journal?createSurveyLog(raw.journal).checkpoint():null;
 let pending=raw?.flight??null,live=null,relief=raw?.relief??null,latest=raw?.latest??EPOCH_2183;
 const active=()=>!!(pending||live);
 function detail(p,extra){
  const cfg=options(),s=p.s;
  const fleetWatch=!trial&&s.world!=='sol'?ports.fleetWatch:null;
  const owed=(s.sortie?.seconds??0)-(s.sortie?.credited??0);
  check(Number.isFinite(owed)&&owed>=-.0001);
  return {...extra,manifest:()=>s.shipments,watch:fleetWatch?{book:fleetWatch,owed}:null,cockpit:copyStation(s.cockpit),systemId:s.world,id:s.main.id,paint:p.paint('main'),apcPaint:p.paint('apc'),
   localOnly:!trial,seed:cfg.seed,difficulty:cfg.difficulty,crew:crewManifest(s),
   crewSeats:s.evacuees.map(m=>m.mount).filter(Boolean)};
 }
 function depart(extra={}){
  if(active())return deny('busy');
  const p=resume(),q=flightPermit(p);if(!q.ok)return q;
  const {s}=p,base=EPOCH_2183+Math.max(0,day()-1)*86400;
  const lift=q.hasAPC?createDropshipCargo(p.cargo.checkpoint()):null;
  if(lift)check(lift.command('depart').ok);
  live=createSpaceFlight({...detail(p,extra),...kit(p,options()),journal:history,stamp:Math.max(latest,base),
   main:s.main,hasAPC:q.hasAPC,apc:q.hasAPC?s.apc:null,cargo:lift?.checkpoint()??null});
  s.surveying=true;history=null;
  return {ok:true,flight:live};
 }
 function restore(extra={}){
  if(live)return live;
  if(!pending)return null;
  const p=resume();check(p?.s.surveying&&p.atHome());
  const flight=createSpaceFlight(detail(p,extra),pending);
  const s=flight.s;
  check(s.main.id===p.s.main.id&&s.origin.systemId===p.s.world&&s.origin.bodyId===flight.atlas.get(p.s.world).home.id);
  check(s.localOnly===!trial&&(s.hasAPC||s.lostAPC)===!p.s.detached);
  live=flight;pending=null;return live;
 }
 function recover(){
  if(!live||!live.canReturn)return deny('home');
  const p=resume(),{cp,r,hasAPC}=settlement(p,live);
  // Build once against a scratch copy of the receipt before committing
  // the carrier kernel. In particular, check seats and the complete kit.
  const next=replace(p,cp,r,hasAPC);
  latest=live.s.stamp;history=live.log.checkpoint();
  live.dispose();live=null;
  return {ok:true,patrol:next,report:r};
 }
 function checkpoint(){
  if(!active()&&!history)return null;
  const flight=live?.checkpoint()??(pending?copy(pending):null);
  return {version:1,latest,...(flight?{flight}:{journal:copy(history)}),...(relief?{relief:copy(relief)}:{})};
 }
 return {get active(){return active();},get flight(){return live;},
  get relief(){return relief;},set relief(data){relief=data?copy(data):null;},
  get journal(){return live?.log.book??pending?.journal??history;},depart,restore,recover,checkpoint};
}
