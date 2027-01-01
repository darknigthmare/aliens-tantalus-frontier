// Shipboard training, fabrication and recovery. Jobs share the ship's day,
// not the browser clock. Issue consumes the quote once. Each department
// works in order, while the other two can make progress independently.
import {createClock,schedule,advanceWorld} from '../core/world-clock.mjs';
import {KITS} from '../core/squad.mjs';
import {FIELD_KITS,GRID,TRADES,placement,tune,KIT_REVISION,SECTION_REVISION} from './field-doctrine.mjs';
import {readWounds,hasInjury,recoverInjuries} from './crew-injuries.mjs';
const plans={
 shield:{lane:'workshop',hours:18,req:32,stock:'parts'},
 study:{lane:'research',hours:18,req:18},
 qualify:{lane:'research',hours:12,req:12},
 fit:{lane:'workshop',hours:24,req:26,stock:'parts'},
 care:{lane:'care',hours:12,req:16,stock:'medical'}
};
const ok={ok:true},refuse=reason=>({ok:false,reason});
const check=value=>{if(!value)throw Error('Invalid squad programme');};
const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const tickOf=day=>Math.floor(day*24+1e-8);
const clone=q=>structuredClone(q);
const empty=()=>({rank:0,tours:0,grid:[]});
const emit=(world,e)=>({due:[...world.due,e]});
const tasks=Object.fromEntries(Object.keys(plans).map(k=>[k,emit]));
const isKit=k=>typeof k==='string'&&KITS.includes(k);
const isTrade=k=>typeof k==='string'&&Object.hasOwn(TRADES,k);
const course=({type})=>plans[type];
const linked=(q,type,target)=>q.target===target&&
 (type==='care'||type==='qualify'?q.type==='care'||q.type==='qualify':q.type===type);

export function createSquadProgram({known,busy,assigned,bookOut,condition,injured,day,wallet,pay,cargo,note,name,deployed=()=>false},saved){
 let serial=0,kit=null,shield=false,clock=createClock({due:[]});
 clock.tick=tickOf(day());
 const handover=[];
 const waitsForDock=q=>q.type==='shield'&&kit==='phalanx'&&deployed()||
  q.type==='qualify'&&deployed(q.target);
 const skills={},kits=Object.fromEntries(KITS.map(k=>[k,empty()]));
 const hasMember=id=>typeof id==='string'&&id!=='alden3'&&!!known(id);
 for(const id of Object.keys(condition))if(condition[id]?.wounds!==undefined){
  check(hasMember(id));condition[id].wounds=readWounds(condition[id].wounds);
 }
 const jobValid=(type,target,trade)=>{
  if(type==='shield')return target==='phalanx'&&!shield&&trade===null;
  if(type==='study')return isKit(target)&&kits[target].rank===0&&trade===null;
  if(type==='fit')return isKit(target)&&kits[target].rank===1&&kits[target].tours>0&&trade===null;
  if(type==='qualify')return hasMember(target)&&isTrade(trade)&&skills[target]!==trade;
  return type==='care'&&hasMember(target)&&trade===null;
 };
 if(saved!==undefined){
  check(saved?.kitRevision===KIT_REVISION&&saved.sectionRevision===SECTION_REVISION&&
   (saved.kit===null||isKit(saved.kit))&&count(saved.serial,1e9)&&saved.tick===clock.tick&&
   saved.kits&&saved.skills&&Array.isArray(saved.pending)&&saved.pending.length<=9);
  check(typeof saved.shield==='boolean');serial=saved.serial;kit=saved.kit;shield=saved.shield;
  for(const [id,p] of Object.entries(saved.kits)){
   check(isKit(id)&&count(p?.rank,2)&&count(p.tours,1e9)&&Array.isArray(p.grid)&&p.grid.length<=GRID.width*GRID.height);
   const v=kits[id];v.rank=p.rank;v.tours=p.tours;
   for(const g of p.grid){
    const r=placement(id,v.rank,v.grid,g?.id,g?.at);check(r.ok&&r.grid.length===v.grid.length+1);v.grid=r.grid;
   }
  }
  for(const [id,q] of Object.entries(saved.skills)){
   check(hasMember(id)&&isTrade(q));skills[id]=q;
  }
  if(saved.handover!==undefined){
   check(Array.isArray(saved.handover)&&saved.handover.length<=4&&saved.handover.length+saved.pending.length<=9);
   for(const e of saved.handover){
    check(e&&typeof e.id==='string'&&/^squad-[0-9]{10}$/.test(e.id)&&Number(e.id.slice(6))>0&&
     Number(e.id.slice(6))<=serial&&waitsForDock(e)&&jobValid(e.type,e.target,e.trade)&&
     count(e.tick,clock.tick)&&e.tick>0&&(e.stock===null||e.stock===course(e).stock)&&
     !handover.some(q=>q.id===e.id||q.target===e.target));
    const {id,type,target,trade,tick,stock}=e;
    handover.push({id,type,target,trade,tick,stock});
   }
  }
  for(const e of saved.pending){
   check(e&&typeof e.id==='string'&&/^squad-[0-9]{10}$/.test(e.id)&&Number(e.id.slice(6))>0&&
    Number(e.id.slice(6))<=serial&&jobValid(e.type,e.target,e.trade)&&!clock.pending.some(q=>linked(q,e.type,e.target))&&
    !handover.some(q=>q.id===e.id||linked(q,e.type,e.target)));
   const p=course(e),queue=clock.pending.filter(q=>course(q).lane===p.lane);
   check(queue.length<3&&Number.isSafeInteger(e.tick)&&e.tick<=clock.tick+72&&e.tick>clock.tick&&
    (!queue.length||e.tick>=queue.at(-1).tick+p.hours)&&
    (e.stock===null||e.stock===p.stock));
   const {id,type,target,trade,tick,stock}=e;
   try{clock=schedule(clock,{id,type,target,trade,tick,stock});}catch{check(false);}
  }
 }
 function edit(next){
  if(busy())return refuse('busy');
  if(next!==null&&!isKit(next))return refuse('invalid');
  kit=next;return {...ok,kit};
 }
 function preview(id,at){
  if(!kit)return refuse('select');
  const v=kits[kit];
  return placement(kit,v.rank,v.grid,id,at);
 }
 function move(id,at){
  if(busy())return refuse('busy');
  if(!kit)return refuse('select');
  const v=kits[kit];
  const r=id===null?{...ok,grid:[]}:at===null?{...ok,grid:v.grid.filter(g=>g.id!==id)}:preview(id,at);
  if(r.ok)v.grid=clone(r.grid);
  return r;
 }
 function quote(type,target,trade=null){
  if(!Object.hasOwn(plans,type))return refuse('invalid');
  const p=plans[type],queue=clock.pending.filter(q=>course(q).lane===p.lane),stock=p.stock&&cargo[p.stock]>0?p.stock:null;
  const tick=(queue.at(-1)?.tick??clock.tick)+p.hours,req=stock?0:p.req;
  let reason;
  if(busy())reason='busy';
  else if(clock.pending.some(q=>linked(q,type,target)))reason='pending';
  else if(type==='fit'&&isKit(target)&&!kits[target].tours)reason='tour';
  else if(!jobValid(type,target,trade))reason='invalid';
  else if(type==='care'&&assigned(target))reason='required';
  else if(type==='care'&&!(injured[target]>day()||hasInjury(condition[target]?.wounds)))reason='healthy';
  else if(queue.length>=3||serial>=1e9)reason='full';
  else if(req>wallet().req)reason='funds';
  return {type,target,trade,lane:p.lane,req,stock,hours:p.hours,tick,left:tick-clock.tick,...(reason?refuse(reason):ok)};
 }
 function book(type,target,trade=null){
  const q=quote(type,target,trade);
  if(!q.ok)return q;
  const {tick,stock}=q,id='squad-'+String(serial+1).padStart(10,'0');
  const next=schedule(clock,{id,type,target,trade,tick,stock});
  if(stock)cargo[stock]--;
  else if(!pay(q.req))return refuse('funds');
  if(type==='care')bookOut(target);
  clock=next;serial++;return {...q,id};
 }
 function settle({type,target,trade}){
  if(type==='shield'){
   shield=true;note('Écran de protection prêt à l’armurerie','Shield ready at the armory');
  }else if(type==='study'||type==='fit'){
   kits[target].rank=type==='study'?1:2;
   const k=FIELD_KITS[target],n=kits[target].rank;
   note(`Kit ${k.fr} · niveau ${n} prêt`,`${k.en} kit · level ${n} ready`);
  }else if(hasMember(target)){
   const who=name(target);
   if(type==='qualify'){
    skills[target]=trade;
    note(`${who} · qualification ${TRADES[trade].fr} obtenue`,`${who} · ${TRADES[trade].en} qualification earned`);
   }else{
    // One session addresses existing regional impairment. No player health,
    // bed visit or second medical grant is involved.
    recoverInjuries(condition[target],32);
    if(injured[target])injured[target]-=1;
    note(`${who} · rééducation terminée`,`${who} · rehabilitation complete`);
   }
  }
 }
 function advance(){
  const ticks=tickOf(day())-clock.tick;if(!ticks)return;
  if(!clock.pending.length){clock.tick+=ticks;return;}
  const result=advanceWorld(clock,ticks,tasks,{maxTicks:1441,maxEvents:9});
  check(!result.remaining);
  clock=result.state;
  const due=clock.world.due;
  // Paid IDs only increase and pending events can never have a past tick.
  // Discard the processed buffer, keeping the monotonic serial as watermark.
  clock.world={due:[]};clock.processed=[];
  // A return to the VESTA with a suspended checkpoint can advance the
  // calendar. Finished work waits in the locker for the deployed actor.
  for(const e of due)if(waitsForDock(e))handover.push(e);else settle(e);
 }
 function dock(){
  if(!deployed())for(const e of handover.splice(0))settle(e);
 }
 function forget(id){
  delete skills[id];clock.pending=clock.pending.filter(e=>e.target!==id);
 }
 function finish(result){
  const k=result?.kit;
  if(!kit||k?.id!==kit||!Number.isInteger(k.uses)||k.uses<1)return 0;
  if(result.ok)kits[kit].tours=Math.min(1e9,kits[kit].tours+1);
  return tune(kit,kits[kit].grid).respite?5:0;
 }
 function checkpoint(){
  return {kitRevision:KIT_REVISION,sectionRevision:SECTION_REVISION,kit,shield,serial,tick:clock.tick,
   kits:clone(kits),skills:{...skills},pending:clone(clock.pending),
   ...(handover.length?{handover:clone(handover)}:{})};
 }
 return {
  edit,preview,move,quote,book,advance,dock,forget,finish,checkpoint,
  get recorded(){return !!(serial||kit||KITS.some(k=>kits[k].grid.length||kits[k].tours));},
  get state(){return {...checkpoint(),pending:[...handover,...clock.pending].map(q=>({...q,left:Math.max(0,q.tick-clock.tick),lane:course(q).lane}))};},
  inCare:id=>clock.pending.some(q=>q.type==='care'&&q.target===id),
  careUntil:id=>(clock.pending.find(q=>q.type==='care'&&q.target===id)?.tick??0)/24,
  role:id=>skills[id]??null,
  issue:()=>({revision:KIT_REVISION,kit,shield,rank:kit?kits[kit].rank:0,grid:kit?clone(kits[kit].grid):[]})
 };
}
