// Local control panels consume the existing manifest and maintenance kits.
// No item, vehicle or medical resource is copied into the cabin save.
import {fieldPatch,unitCondition,tickEquipment,reloadMount} from './patrol-motion.mjs';
import {MOTOR_BY_ID} from '../core/motor-pool.mjs';
import {allocateSeats} from './planet-team-state.mjs';
import {createDropshipCargo} from './dropship-cargo.mjs';

export const cabinDurations=Object.freeze({
 ocTest:2.4,ocSecure:3.6,ocComms:1.55,ocRepair:4.5,ocReload:2.3,ocAid:2.8,ocCool:3.2
});
export const check=n=>{if(!n)throw Error('Invalid orbital cabin');};
const fit=m=>m.hp>=35&&!m.down&&m.mount?.unit==='main';
const scored=m=>m.mount.index===1?4:
 m.cls==='pilot'||m.role==='pilot'||m.id==='zielinski'?3:
 m.cls==='synthetic'||m.role==='synthetic'||m.synthetic||m.id==='alden3'?2:1;
export const nextPilot=s=>s.crew.filter(fit).sort((a,b)=>scored(b)-scored(a))[0];
export function assignSeats(s,spec){
 const seated=s.crew.filter(m=>!m.mount);
 const layout=allocateSeats(s,()=>spec,'main',seated,new Set(s.crewSeats.filter(a=>a.unit==='main').map(a=>a.index)));
 if(!layout)return 'crewSeat';
 for(const m of s.crew)m.hp??=100;
 for(const m of seated)m.mount={unit:'main',index:layout.get(m)};
 return null;
}
export function lockedCargo(s,initialize){
 if(!s.hasAPC){check(!s.cargo&&!s.apc);return null;}
 const q=MOTOR_BY_ID[s.apcId];check(q?.shape==='apc'&&!s.lostAPC);
 // First use of a trial vehicle can precede its first surface visit.
 if(initialize){
  // V195 measures every carried APC on the cradle's 300-point scale, even
  // when the motor-pool edition has different free-moving hull protection.
  s.apc??={...unitCondition(q),hp:s.cargo?.vehicle?.hp??300};
  s.cargo??={...createDropshipCargo().checkpoint(),lift:1,progress:1,lockProgress:1,locked:true,
   phase:'transit',vehicle:{hp:s.apc.hp,speed:0}};
 }
 check(s.apc&&s.cargo&&Number.isFinite(s.apc.hp)&&s.apc.hp>0&&s.apc.hp<=300&&s.cargo.vehicle?.hp===s.apc.hp&&
  Number.isFinite(s.apc.fuel)&&s.apc.fuel>=0&&s.apc.fuel<=q.tank);
 const {state}=createDropshipCargo(s.cargo);
 check(['secured','transit'].includes(state.phase)&&state.locked&&!state.controlled);
 return {present:true,state};
}
export function checkRoster(s,spec,r){
 const names=new Set(),places=new Set(),relief=r?.relief;
 for(const m of s.crew){
  check(m?.mount&&typeof m.id==='string'&&m.id.length>0&&m.id.length<=96&&!names.has(m.id)&&
   (m.name==null||typeof m.name==='string')&&Number.isFinite(m.hp)&&m.hp>=0&&m.hp<=100);
  names.add(m.id);
 }
 for(const a of [...s.crewSeats,...s.crew.map(m=>m.mount)]){
  const n=a?.unit==='main'?spec.seats.length:a?.unit==='apc'&&s.hasAPC?MOTOR_BY_ID[s.apcId].seats.length:0;
  check(a&&Number.isInteger(a.index)&&a.index>=0&&a.index<n);
  const k=a.unit+a.index;check(!places.has(k));places.add(k);
  if(!a.index)check(a.unit==='main'&&s.crew.some(m=>m.id===relief?.id&&m.mount===a));
 }
 if(relief){
  const m=s.crew.find(m=>m.id===relief.id);
  check(m&&fit(m)&&Number.isInteger(relief.home)&&relief.home>0&&relief.home<spec.seats.length);
  const inPlace=['away','relieve'].includes(r.transfer?.kind);
  check(m.mount.index===(inPlace?relief.home:0));
  if(!inPlace)check(!places.has('main'+relief.home));
 }
}
const accessible=m=>m.mount?.unit==='main'&&m.mount.index>0;
const patient=s=>s.crew.filter(m=>accessible(m)&&m.hp<100).sort((a,b)=>a.hp-b.hp)[0];
export function cabinJobs(s,spec,flightDeck,note){
 const v=s.main,d=s.cockpit,perks=s.kit.perks;
 const damaged=()=>v.hp<spec.hull||Object.values(v.systems).some(h=>h<100)||v.wheels.some(n=>n<100);
 function reason(k){
  if(k==='ocSecure'&&!s.hasAPC)return 'ocEmpty';
  if(k==='ocComms'&&(!d.radio||!v.systems.sensors))return 'ocNoLink';
  if(k==='ocRepair'&&!v.kits)return 'ocNoParts';
  if(k==='ocRepair'&&!damaged())return 'ocHealthy';
  if(k==='ocReload'&&(v.rounds>=spec.charge||!v.belts||v.reload>0))return 'ocAmmo';
  if(k==='ocAid'&&!(perks.medkits>0))return 'ocMed';
  if(k==='ocAid'&&!patient(s))return 'ocNoPatient';
  if(k==='ocCool'&&s.thermal<.04&&v.heat<1&&!v.jam)return 'ocCold';
  if(k==='ocCool'&&v.fuel<.18)return 'fuel';
  return null;
 }
 function complete(k,r){
  const issue=reason(k);if(issue)return issue;
  if(k==='ocTest'){
   d.checked=true;
   return flightDeck.read().check.every(x=>x.ok)?'ocGreen':'ocRed';
  }
  if(k==='ocSecure'){
   if(!s.cargo?.locked||s.cargo.lockProgress<1)return 'ocLock';
   r.verified=true;return 'ocLocked';
  }
  if(k==='ocComms'){
   r.linked=true;
   note('UD-4L / '+s.systemId+' / '+s.crew.map(m=>m.id+' '+m.hp).join(' · ')+' / '+(s.hasAPC?'M577':'—'));
   return 'ocLogged';
  }
  if(k==='ocRepair'){
   // The pressure compartment is secured and the controls are inhibited.
   const patch={...v,systems:{...v.systems},airborne:false,speed:0};
   if(!fieldPatch(patch,spec))return 'service';
   Object.assign(v,unitCondition(spec,patch),{damaged:null});tickEquipment(v,0);
   d.checked=false;return 'ocFixed';
  }
  if(k==='ocReload'){
   v.reload=.001;reloadMount(v,spec,.001);return 'ocLoaded';
  }
  if(k==='ocAid'){
   const m=patient(s),medic=s.crew.some(p=>p!==m&&accessible(p)&&!p.down&&(p.cls==='medic'||p.role==='medic'||p.medic||p.id==='marceau'));
   perks.medkits--;m.hp=Math.min(100,m.hp+(medic?58:35));m.down=false;return 'ocTreated';
  }
  if(k==='ocCool'){
   v.fuel-=.18;v.jam=false;v.heat=0;s.thermal=Math.max(0,s.thermal-.3);return 'ocCooled';
  }
  return 'unknown';
 }
 return {reason,complete};
}
