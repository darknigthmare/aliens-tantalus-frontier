// A post keeps a finite register of independent, explicitly accepted jobs.
// A survey, career mission or fort flag is never completed by this register.
import {guestPlaces} from './planet-team-state.mjs';

export const POST_TASKS=Object.freeze({
 defend:{limit:48,danger:3,stages:['guard']},
 recover:{limit:300,danger:1,stages:['cache','held','transit']},
 evacuate:{limit:240,danger:2,stages:['standby','escort','transit']},
 seal:{limit:105,danger:2,stages:['isolate','seal']}
});
export const MISSION_CHOICE=Object.freeze({postDefend:'defend',postRecover:'recover',postEvacuate:'evacuate',postSeal:'seal'});
export const POST_WORK=Object.freeze({
 postTake:{task:'recover',stage:'cache',duration:1.04},
 postStore:{task:'recover',stage:'held',duration:1.15},
 postGuide:{task:'evacuate',stage:'standby',duration:.87},
 postBoard:{task:'evacuate',stage:'escort',duration:1.81},
 postUnload:{task:null,stage:'transit',duration:1.25},
 postIsolate:{task:'seal',stage:'isolate',duration:1.77},
 postClose:{task:'seal',stage:'seal',duration:2.55},
 postPatch:{task:'defend',stage:'guard',duration:1.92}
});
const standard=['recover','evacuate','seal'];
const setbacks=['postTime','postCasualty','postRelay','postCargo','postInjured'];
const place=a=>a.unit+'/'+a.index;
export const validPost=condition=>{if(!condition)throw Error('Invalid planetary operation');};
export const band=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
export const wildlife=q=>q.marker.source==='ophir'&&q.hall&&
 (q.marker.bodyId==='OR-17'?'burrower':q.marker.bodyId==='OR-12'?'levee_crab':null);

export function tasksAt(q){
 if(!q.hall)return q.marker.kind==='wreck'?['recover']:[];
 return wildlife(q)?['defend',...standard]:standard;
}
export function eventAt(q,a,action,reason){
 const {id,kind,lat,lon,fr,en}=q.marker;
 const {task,serial,elapsed}=a;
 return {key:'postMission',action,task,id,kind,lat,lon,fr,en,serial,
  elapsed:Math.round(elapsed*1000)/1000,danger:POST_TASKS[task].danger,...(reason?{reason}:{})};
}

export function loadedWeight(previous,task,spec){
 const extra=task==='recover'?2/Math.max(1,spec.cargo):.86/Math.max(1,spec.seats.length-1);
 return Math.min(3,previous+extra);
}
export function readDispatch(s,sites,spec,limit,prior=[]){
 const list=sites.filter(q=>tasksAt(q).length);
 const valid=validPost;
 const known=new Map(list.map(q=>[q.marker.id,q]));
 const book=[],history=new Map();
 // A new touchdown by the same marker can restore a different site.
 // Keep earlier visits read-only. Their outcomes already count in the flight log.
 valid(Array.isArray(prior));
 for(const a of prior){
  const q=known.get(a?.id);
  if(!q||!tasksAt(q).includes(a.task)||!['success','failed','withdrawn'].includes(a.action))continue;
  if(!history.has(a.id))history.set(a.id,new Map());
  history.get(a.id).set(a.task,{id:a.id,task:a.task,action:a.action});
 }
 for(const q of sites){
  const r=q.control.operations;
  if(r===undefined)continue;
  const offered=tasksAt(q);
  valid(q.control.recorded&&Array.isArray(r)&&r.length<=offered.length);
  const completed=new Set();
  for(const a of r){
   valid(a&&offered.includes(a.task)&&!completed.has(a.task)&&Number.isSafeInteger(a.serial)&&
    band(a.elapsed,0,POST_TASKS[a.task].limit+.051)&&
    (a.action==='success'?a.reason===undefined:
     a.action==='failed'?setbacks.includes(a.reason):a.action==='withdrawn'&&a.reason==='postCancelled'));
   completed.add(a.task);
   const canonical=eventAt(q,a,a.action,a.reason);
   for(const k of Object.keys(canonical))valid(canonical[k]===a[k]);
   book.push(canonical);
  }
 }
 book.sort((a,b)=>a.serial-b.serial);
 valid(book.every((a,i)=>a.serial===i+1));
 s.operations??=[];
 valid(Array.isArray(s.operations)&&s.operations.length<=book.length);
 const current=book.slice(book.length-s.operations.length);
 valid(current.every((a,i)=>s.operations[i]&&Object.keys(a).every(k=>s.operations[i][k]===a[k])));
 s.operations=current;
 if(!list.length){valid(!s.post);return null;}
 const t=s.post??={version:1,guests:[],preview:null,active:null,abort:false};
 const past=q=>{
  const mapped=new Map(history.get(q.marker.id));
  for(const entry of q.control.operations??[])mapped.set(entry.task,entry);
  return [...mapped.values()].map(e=>({...e}));
 };
 const allowed=(q,task)=>q?.control.recorded&&tasksAt(q).includes(task)&&
  !history.get(q.marker.id)?.has(task)&&!q.control.operations?.some(m=>m.task===task);
 const seated=(a,u)=>a&&a.unit===u&&spec(u)&&Number.isInteger(a.index)&&a.index>0&&a.index<spec(u).seats.length;
 valid(t.version===1&&Array.isArray(t.guests)&&t.guests.length===current.filter(a=>a.task==='evacuate'&&a.action==='success').length&&
  t.guests.every(q=>seated(q,'main'))&&typeof t.abort==='boolean'&&(!t.abort||t.active));
 valid(t.preview===null||t.preview&&!t.active&&s.role==='marine'&&allowed(known.get(t.preview.id),t.preview.task));
 const a=t.active;
 if(a!==null){
  valid(a&&a.serial===book.length+1&&allowed(known.get(a.id),a.task));
  const task=POST_TASKS[a.task],work=POST_WORK[a.work?.action],b=a.subject;
  valid(b&&band(b.x,-limit,limit)&&band(b.z,-limit,limit)&&band(b.y,-1e5,1e5)&&band(b.yaw,-Math.PI,Math.PI)&&
   band(b.moving,0,10)&&['idle','arrived','travel','blocked'].includes(b.travel)&&
   band(a.elapsed,0,task.limit)&&task.stages.includes(a.stage)&&band(a.hp,.00001,100)&&
   band(a.cool,0,5)&&typeof a.patched==='boolean'&&Array.isArray(a.foes)&&(a.task==='defend'||a.foes.length===0));
  valid(a.stage!=='held'||s.role==='marine'&&!s.team?.carry&&!s.team?.work&&!s.survey.work&&!s.facilities.work);
  valid(a.stage==='transit'?s.apc&&!s.abandoned&&!s.apc.lost&&band(a.loaded,0,3)&&
   s.apc.load===loadedWeight(a.loaded,a.task,spec('apc')):a.loaded===null);
  valid(a.task==='evacuate'?seated(a.berth,'main'):a.berth===null);
  valid(a.task==='evacuate'&&a.stage==='transit'?seated(b.seat,'apc'):b.seat===null);
  if(a.work!==null){
   const w=a.work;
   valid(w&&work&&s.role==='marine'&&!s.team?.carry&&!s.team?.work&&!s.survey.work&&!s.facilities.work&&!s.rescue&&
    work.stage===a.stage&&(!work.task||a.task===work.task)&&band(w.left,0,work.duration));
   valid(w.action==='postBoard'||w.action==='postStore'?w.unit==='main'||w.unit==='apc'&&s.apc:
    w.action==='postUnload'?w.unit==='apc':w.unit===null);
   valid(w.action==='postBoard'&&w.unit==='apc'?seated(w.seat,'apc'):w.seat===null);
  }
 }
 const seats=[s.seat,s.team?.work?.seat,...s.team?.reserved??[],...guestPlaces(s)];
 for(const m of s.crew)seats.push(m.mount,m.order==='rally'?m.dest:null);
 const used=seats.filter(Boolean).map(place);
 valid(new Set(used).size===used.length);
 return {known,allowed,past,book,state:t};
}
