import {createVitals,mobility} from './vitals.mjs';
export const KITS=Object.freeze(['gunner','demolisher','technician','doc','recon','phalanx','lancer']);
const ORDERS=['follow','hold','move','regroup','evacuate'];
export function createSquad(id,capacity=4){if(typeof id!=='string'||!id||!Number.isInteger(capacity)||capacity<1||capacity>12)throw Error('Invalid squad');return {id,capacity,members:[],order:{type:'hold'},formation:'column'};}
export function recruit(s,{id,name,kit='gunner',rank='unverified',role='rifleman'}){if(typeof id!=='string'||!id||typeof name!=='string'||!name||!KITS.includes(kit)||s.members.length>=s.capacity||s.members.some(m=>m.id===id))throw Error('Invalid recruit');return {...s,members:[...s.members,{id,name,kit,rank,role,vitals:createVitals(),position:[0,0,0],status:'active'}]};}
export function issueOrder(s,type,target=null){if(!ORDERS.includes(type)||(type==='move'&&(!Array.isArray(target)||target.length!==3||!target.every(Number.isFinite))))throw Error('Invalid order');return {...s,order:{type,target:Array.isArray(target)?[...target]:null}};}
export function setFormation(s,formation){if(!['column','line','wedge'].includes(formation))throw Error('Invalid formation');return {...s,formation};}
export function formationSlots(s,spacing=2){if(!Number.isFinite(spacing)||spacing<=0)throw Error('Invalid spacing');return s.members.filter(m=>m.status==='active'&&m.vitals.health>0).map((m,i)=>({id:m.id,offset:s.formation==='line'?[(i-(s.members.length-1)/2)*spacing,0,0]:s.formation==='wedge'?[i===0?0:(i%2?1:-1)*Math.ceil(i/2)*spacing,0,-Math.ceil(i/2)*spacing]:[0,0,-i*spacing]}));}
export function readiness(s){const active=s.members.filter(m=>m.status==='active'&&m.vitals.health>0);return {active:active.length,averageMobility:active.length?active.reduce((a,m)=>a+mobility(m.vitals),0)/active.length:0,averageStress:active.length?active.reduce((a,m)=>a+m.vitals.stress,0)/active.length:0};}
export function evacuate(s,id){if(!s.members.some(m=>m.id===id&&m.status==='active'&&m.vitals.health>0))throw Error('Invalid evacuation');return {...s,members:s.members.map(m=>m.id===id?{...m,status:'evacuated'}:m)};}

// USCM fireteam tactical orders, individual stress/panic & reactive callouts (V176).
export const TACTICAL_ORDERS=Object.freeze(['cover_rear','weld_airlock','deploy_turret','escort_civilian','hold_lz']);
export function stressCategory(stress){return stress>=75?'panicked':stress>=40?'shaken':'steady';}

export function issueTacticalOrder(s,{type,assigneeId=null,targetId=null,position=null}){
 if(!TACTICAL_ORDERS.includes(type))throw Error('Invalid tactical order');
 if(assigneeId!==null){
  const m=s.members.find(x=>x.id===assigneeId&&x.status==='active'&&x.vitals.health>0);
  if(!m)throw Error('Invalid order assignee');
  if(!m.synthetic&&stressCategory(m.vitals.stress)==='panicked'&&type!=='hold_lz')return {squad:s,accepted:false,reason:'panicked'};
 }
 const tacticalOrder={type,assigneeId,targetId,position:Array.isArray(position)?[...position]:null};
 return {squad:{...s,tacticalOrder},accepted:true};
}

// V176 live values, shared with the V190 exercise. A rank alone has no effect
// if its owner cannot reach this element.
export const RALLY=Object.freeze({range:8,recovery:35,seconds:26,leaderRange:9});
export const activeLeader=m=>m.status==='active'&&m.vitals.health>0&&!m.synthetic&&
 (m.role==='leader'||m.rank==='sergeant');
export const nearMember=(a,b,r)=>Array.isArray(a.position)&&Array.isArray(b.position)
 ?Math.hypot(...a.position.map((v,i)=>v-b.position[i]))<=r:true;
export function stepSquadStress(s,dt,{threatLevel=0,darkness=false,empJammed=false,safeZone=false,leaderPresent=false}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>10||!Number.isFinite(threatLevel)||threatLevel<0||threatLevel>1)throw Error('Invalid stress step');
 const leaders=s.members.filter(q=>activeLeader(q)&&stressCategory(q.vitals.stress)==='steady');
 const members=s.members.map(m=>{
  if(m.status!=='active'||m.vitals.health<=0)return m;
  if(m.synthetic||m.role==='synthetic')return {...m,vitals:{...m.vitals,stress:0},stressState:'steady'};
  const rawGain=safeZone?-12:(threatLevel*18+(darkness?6:0)+(empJammed?8:0));
  const hasLeader=leaderPresent||leaders.some(q=>nearMember(q,m,RALLY.leaderRange));
  const scaledGain=rawGain>0&&hasLeader?rawGain*0.65:rawGain;
  const stress=Math.max(0,Math.min(100,Math.round((m.vitals.stress+scaledGain*dt)*100)/100));
  return {...m,vitals:{...m.vitals,stress},stressState:stressCategory(stress)};
 });
 return {...s,members};
}

const CALLOUT_LINES=Object.freeze({
 emp_jam:{synthetic:'Interférence EMP détectée. Mes capteurs optiques restent actifs.',human:'Le M314 est plein de neige — passez à la torche et serrez les angles !'},
 stalker_vent:{synthetic:'Signature acoustique dans la gaine supérieure. Écartez-vous des grilles.',human:'Mouvement dans les conduits au-dessus ! Ne restez pas sous les grilles !'},
 door_welded:{synthetic:'Porte scellée. Vérifiez les conduits adjacents.',human:'Sas soudé ! Ça ne le bloquera pas s\'il contourne par la ventilation.'},
 turret_bypassed:{synthetic:'Le spécimen évite l\'axe de la tourelle UA 571-C. Repli recommandé.',human:'Il contourne nos tourelles ! Couvrez les conduits de flanc !'},
 extraction_countdown:{synthetic:'Fenêtre d\'extraction Petrel-1 active. Trajet optimal vers S6 calculé.',human:'Dropship en approche ! Tout le monde vers le pad, personne derrière !'}
});

export function triggerSquadCallout(s,trigger){
 if(!Object.hasOwn(CALLOUT_LINES,trigger))throw Error('Unknown callout trigger');
 const active=s.members.filter(m=>m.status==='active'&&m.vitals.health>0);
 if(!active.length)return null;
 const speaker=trigger==='emp_jam'?(active.find(m=>m.synthetic||m.role==='synthetic')??active[0]):(active.find(m=>m.role==='leader'||m.rank==='sergeant')??active[0]);
 const isSynth=Boolean(speaker.synthetic||speaker.role==='synthetic');
 return {memberId:speaker.id,memberName:speaker.name,trigger,text:isSynth?CALLOUT_LINES[trigger].synthetic:CALLOUT_LINES[trigger].human};
}

