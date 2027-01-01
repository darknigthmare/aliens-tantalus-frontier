// A narrow extension of the campaign's QuestRecord journal. All entries,
// stage transitions, settlements and the two balances live in that ledger.
import {registerQuest,advanceQuestStage,settleQuest,pushDynamicIncident,pruneExpiredIncidents,DISTRESS_PHASES} from './quests.mjs';
const PHASES=DISTRESS_PHASES.slice(0,4);
const orderId=id=>typeof id==='string'&&/^dispatch:\d+:(main|major_side|contract_bounty|dynamic_event)$/.test(id);
function advanceTo(ledger,id,count){
 const old=ledger.quests[id];
 if(!orderId(id)||old?.status!=='active'||!Number.isInteger(count)||count<1||count>PHASES.length)throw Error('Invalid distress order');
 const completed=old.stages.filter(q=>q.done).length;
 if(count<completed)throw Error('Distress stage rollback');
 let next=ledger;
 for(let i=completed;i<count;i++)next=advanceQuestStage(next,id,PHASES[i]);
 return next;
}
export function createDistressJournal(read,commit){
 const initial=read();
 if(initial.radio!==undefined){
  const q=initial.radio;
  if(q.version!==1||!Array.isArray(q.reports)||q.reports.length>16||q.signed&&(!orderId(q.signed)||initial.quests[q.signed]?.status!=='active'))throw Error('Invalid radio journal');
  const record=initial.quests[q.signed];
  if(record){
   const count=record.stages?.filter(s=>s.done).length;
   if(!count||count>=4||record.stages.length!==4||record.stages.some((s,i)=>s.id!==PHASES[i]||s.done!==(i<count)))throw Error('Invalid distress phases');
  }
  const settled=initial.settledIds.filter(orderId);
  if(new Set(settled).size!==settled.length||settled.some(id=>initial.quests[id]?.status!=='completed'))throw Error('Invalid distress settlement');
 }
 const drop=(next,id)=>{
  const quests={...next.quests};delete quests[id];
  return {...next,quests,radio:{...next.radio,signed:null}};
 };
 return {
  get watch(){const w=read().radio?.watch;return w?{...w}:null;},
  get signed(){const l=read(),q=l.quests[l.radio?.signed];return q?structuredClone(q):null;},
  get reports(){return structuredClone(read().radio?.reports??[]);},
  known(id){const l=read();return Boolean(l.quests[id]||l.settledIds.includes(id));},
  watchChange(watch,incident,day){
   const old=read();
   if(old.radio?.watch?.index===watch.index)return;
   const radio={version:1,reports:[],signed:null,...old.radio,watch:{...watch}};
   let next=pruneExpiredIncidents(old,day);
   if(!next.quests[incident.id]&&!next.incidents.some(q=>q.id===incident.id))next=pushDynamicIncident(next,incident);
   commit({...next,radio});
  },
  sign(definition,card){
   const {id}=definition,old=read(),active=old.radio?.signed;
   if(!orderId(id)||!old.radio||old.settledIds.includes(id))throw Error('Invalid distress order');
   if(id===active)return;
   if(active&&old.quests[active].stages[1].done)throw Error('Distress deployment in progress');
   const next=registerQuest(active?drop(old,active):old,{...definition,stages:PHASES.map(id=>({id}))});
   next.quests[id].card={...card};
   commit({...advanceTo(next,id,1),radio:{...old.radio,signed:id}});
  },
  release(){
   const l=read(),id=l.radio?.signed;
   if(id&&!l.quests[id].stages[1].done)commit(drop(l,id));
  },
  certify(id,manifest){
   const l=read(),q=l.quests[id];
   if(!q||l.radio.signed!==id||q.stages[1].done)throw Error('No manifest expected');
   commit({...l,quests:{...l.quests,[id]:{...q,manifest:structuredClone(manifest)}}});
  },
  landed(id,phase){
   if(!['complex_exploration','pressured_extraction'].includes(phase))throw Error('Invalid distress deployment');
   const l=read();
   if(l.radio?.signed!==id||!l.quests[id]?.manifest)throw Error('Unknown deployment');
   commit(advanceTo(l,id,phase==='complex_exploration'?2:3));
  },
  settle(report,relief){
   const old=read(),id=report.id,q=old.quests[id];
   if(!q||old.radio?.signed!==id||q.status!=='active'||old.settledIds.includes(id)||!q.manifest||
    !Number.isSafeInteger(report.amount)||report.amount<0||report.amount>q.rewardAmount||!report.ok&&report.amount!==0)throw Error('Invalid distress settlement');
   let next=advanceTo(old,id,report.ok?4:report.stages);
   const {manifest,card,...entry}=next.quests[id];
   next={...next,quests:{...next.quests,[id]:{...entry,rewardAmount:report.amount,status:report.ok?entry.status:'failed'}}};
   if(report.ok)next=settleQuest(next,id);
   // Apply relief after all acceptance and reward checks; retain the
   // actual clamped changes for debriefs viewed after a later watch.
   const effect=relief(),reports=[structuredClone({...report,effect}),...old.radio.reports].slice(0,16);
   commit({...next,radio:{...old.radio,signed:null,reports},incidents:next.incidents.filter(q=>q.id!==id)});
   return effect;
  }
 };
}
