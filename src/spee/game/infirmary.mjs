// V218 — The infirmary, the quarantine lock and the wall of names, worked by hand. Rules only; the furniture is in aboard-plan.mjs.
import {ANATOMICAL_ZONES_6,createMedicalSurvivalSession} from '../core/medical-survival.mjs';
import {CARE_OF} from './survival.mjs';
const f=Object.freeze;
export const DRAWERS=f(['bandage','splint','gel','injector']),HEAL_STEP=35,TEND_DAYS=1.5,WALL_PLATES=12;
export const readCare=v=>({scan:-1,done:{},tended:{},salute:-1,ended:null,...(v&&typeof v==='object'?structuredClone(v):{}),
 health:Number.isFinite(v?.health)&&v.health>0&&v.health<=100?v.health:100});
// Casualties ship out of the bay stabilised, the same health as a field revive.
export function shipPatient(c,r){
 if(Number.isFinite(r?.health))c.care.health=r.health>0?Math.min(100,r.health):40;
}
export function triage(c){
 if(sealed(c))return {ok:false,reason:'sv_sealed'};
 const r=c.medical.runMedPodTriage();
 c.care.health=Math.min(100,c.care.health+55);
 c.advance(.25);
 return r;
}
// Which drawer a zone calls for; nothing once it is sound or already seen to since the last mission.
export function woundsFor(career,kind=null){
 const c=career.care,n=career.state.stats.missions,z=career.medical.state.zones;
 return ANATOMICAL_ZONES_6.filter(k=>(z[k].bleeding||z[k].integrity<90)&&c.done[k]!==n).map(k=>({zone:k,kind:CARE_OF[z[k].trauma]??'injector',integrity:z[k].integrity,bleeding:z[k].bleeding})).filter(q=>!kind||q.kind===kind);
}
export const scanned=career=>career.care.scan===career.state.stats.missions;
export function runScan(career){career.care.scan=career.state.stats.missions;return {ok:true,did:'scanned',found:woundsFor(career).length};}
// One gesture, one wound: the worst this drawer can answer.
export function treatWound(career,kind){
 const w=woundsFor(career,kind).sort((a,b)=>a.integrity-b.integrity)[0];if(!w)return {ok:false,reason:'sv_none'};
 const cp=career.medical.checkpoint(),z=cp.zones[w.zone];z.integrity=Math.min(100,z.integrity+HEAL_STEP);z.bleeding=false;if(z.integrity>=90)z.trauma=null;career.medical=createMedicalSurvivalSession(cp);career.care.done[w.zone]=career.state.stats.missions;return {ok:true,did:'treated',zone:w.zone,kind};
}
// Contact is not an illness yet: first the shower, then the blood on the glass.
export const sealed=career=>['exposed','quarantined'].includes(career.medical.state.quarantineStatus);
// Acid on the sleeve is rinsed at the ramp. A parasite on the face, a birth at arm's length: that is a contact, and the deck stays shut.
export function settleContact(career,contact){
 const cp=career.medical.checkpoint();if(contact)cp.quarantineStatus='exposed';else if(cp.quarantineStatus==='exposed')cp.quarantineStatus='cleared';else return;career.medical=createMedicalSurvivalSession(cp);
}
export function runDecon(career,step){
 const q=career.medical.state.quarantineStatus;if(step==='wash'&&q!=='exposed'||step==='assay'&&q!=='quarantined')return {ok:false,reason:step==='assay'&&q==='exposed'?'sv_wash':'sv_clean'};
 career.medical.runQuarantineAirlockDecontamination();return {ok:true,did:step==='wash'?'washed':'assayed'};
}
export function careFacts(career,fx){
 const s=career.state,[what,id]=fx.act,c=career.care;
 if(what==='scan'){const n=woundsFor(career).length;return {state:scanned(career)?'known':'ready',can:!scanned(career),why:null,found:n};}
 if(what==='salve'){const l=scanned(career)?woundsFor(career,id):[];return {state:!scanned(career)?'blind':l.length?'ready':'none',can:l.length>0,why:!scanned(career)?'sv_blind':l.length?null:'sv_none',wounds:l};}
 if(what==='tend'){const d=Math.max(0,Math.ceil((s.injured[id]??s.day)-s.day)),seen=c.tended[id]===Math.floor(s.day);return {state:seen?'seen':'ready',can:!seen&&d>0,why:seen?'sv_seen':null,days:d};}
 if(what==='wash'||what==='assay'){const q=career.medical.state.quarantineStatus,can=q===(what==='wash'?'exposed':'quarantined');return {state:q,can,why:can?null:what==='assay'&&q==='exposed'?'sv_wash':'sv_clean'};}
 if(what==='salute'){const can=s.fallen.length>0&&c.salute!==Math.floor(s.day);return {state:s.fallen.length?'names':'bare',can,why:can?null:s.fallen.length?'sv_said':'sv_bare',names:s.fallen.slice(-WALL_PLATES)};}
 return null;
}
export function careWork(career,fx){
 const q=careFacts(career,fx),[what,id]=fx.act;if(!q)return null;if(!q.can)return {ok:false,reason:q.why??q.state};
 if(what==='scan')return runScan(career);if(what==='salve')return treatWound(career,id);if(what==='wash'||what==='assay')return runDecon(career,what);
 if(what==='tend'){career.tend(id);return {ok:true,did:'tended',id};}
 career.salute();return {ok:true,did:'saluted'};
}
// Things to reach on each deck: [id, furniture kind, nth, dx, height, out, radius, hold, act].
export const CARE_FIXTURES=f({B:[['scan','scanner',0,0,1.12,.12,.28,1.6,['scan']],...DRAWERS.map((k,i)=>['salve:'+k,'carecart',0,(i-1.5)*.37,.72,.3,.17,1.3,['salve',k]]),['salute','memorial',0,0,1.45,.16,.7,1.6,['salute']]],D:[['assay','assay',0,0,1.12,.12,.28,1.8,['assay']]]});
export const BEDS=f([{x:6.5,z:4.05,yaw:Math.PI/2,drip:[7.8,3.75]},{x:6.5,z:-4.05,yaw:Math.PI/2,drip:[7.8,-3.75]}]);
export const bedsOf=career=>Object.keys(career.state.injured).slice(0,2).map((id,i)=>({id,...BEDS[i],n:i}));
