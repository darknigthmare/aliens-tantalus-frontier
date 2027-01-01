// The physical order drawer, service rack and landing party all read
// the same signed order. No extra inventory or reward pool.
import {dispatchCard,DISPATCH_ROLES,watchAt} from './dispatch-records.mjs';
import {checkDispatch,completionShare} from './dispatch-incursion.mjs';
import {EMBARGO} from './service.mjs';
const sorted=q=>Object.fromEntries(Object.entries(q??{}).sort(([a],[b])=>a.localeCompare(b)));
const fail=reason=>({ok:false,reason});
const isOrder=id=>typeof id==='string'&&id.startsWith('dispatch:');
const fromCard=({seed,watch,role,chapter,origin})=>dispatchCard(seed,watch,role,chapter,origin);
export function issueManifest(c,kit,squad,turret){
 const weapons=kit.carriedWeapons.map(id=>({id,loaded:kit.loaded[id]??0,reserve:kit.reserve[id]??0,
  capacity:c.arsenal.capacity(id),parts:sorted(c.arsenal.service(id)?.parts)}));
 return {weapons,selected:kit.activeWeapon,squad:[...squad],turret,parts:sorted(c.wardrobe.parts),
  grenades:kit.grenades30mm,flares:kit.flares,torch:kit.torchBatteryPct,tracker:kit.m314BatteryPct,
  welder:kit.welderFuelPct,cartridges:kit.welderCartridges};
}
export function createDispatchBook({journal,seed,context,manifest,war,solstice}){
 let signed=null,watch=null,cards=[];
 function validate(){
  const q=journal.signed;
  if(!q)return;
  signed=fromCard(q.card);
  if(q.card.seed!==seed||signed.id!==q.id||signed.reward!==q.rewardAmount||signed.currency!==q.rewardCurrency||
    signed.worldId!==q.worldId||signed.dispatch.role!==q.role||q.mechanics?.[0]!==signed.dispatch.mechanic||
    q.stages?.length!==4||!q.stages[0].done)throw Error('Invalid signed distress order');
  const {active,op,chapters}=context();
  if(q.card.chapter>chapters)throw Error('Premature distress order');
  if(q.stages[1].done&&(!op||op.missionId!==q.id||active!==q.id))throw Error('Missing landed order');
  if(op?.missionId===q.id){
   checkDispatch(signed,op.dispatch,op.objective);
   if(!q.manifest||op.seed!==signed.dispatch.signal.seed||!q.stages[1].done||q.stages[2].done!==(op.dispatch.phase==='pressured_extraction'))throw Error('Invalid distress deployment');
  }
 }
 function update(){
  const k=context();
  if(!k.chapters)return;
  const index=watchAt(k.day);
  if(watch?.index===index)return;
  if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid radio watch');
  const old=journal.watch;
  if(old&&(old.index>index||old.chapter>k.chapters))throw Error('Invalid radio watch');
  watch=old?.index===index?old:{index,chapter:k.chapters,origin:k.location};
  cards=DISPATCH_ROLES.map(role=>dispatchCard(seed,index,role,watch.chapter,watch.origin));
  if(old?.index===index)return;
  const event=cards[3];
  journal.watchChange(watch,{id:event.id,kind:event.dispatch.mechanic,triggerZone:event.worldId,expiresTick:event.dispatch.until},Math.floor(k.day));
 }
 function list(){
  update();
  const k=context();
  if(k.sol||!k.chapters)return [];
  const open=cards.filter(m=>!journal.known(m.id)&&(m.dispatch.role!=='contract_bounty'||k.standing[m.faction]>EMBARGO));
  return signed?[signed,...open]:open;
 }
 function review(){
  const k=context();
  if(!signed||signed.id!==k.active||k.sol)return null;
  const q=journal.signed,live=manifest(),resume=k.op?.missionId===signed.id;
  const prepared=!!q.manifest&&JSON.stringify(q.manifest)===JSON.stringify(live);
  const fuel=signed.objectives.some(o=>o.type==='weld')&&live.welder<14&&!live.cartridges;
  const reason=resume||k.busy?'deployed':fuel?'welder':null;
  return {mission:signed,live,prepared:prepared||resume,can:!reason,reason,changed:!!q.manifest&&!prepared,here:k.location===signed.worldId,
   phase:resume?k.op.dispatch.phase:'orbital_descent',resume};
 }
 function admit(id){
  const k=context();
  if(k.op||k.busy)return fail('deployed');
  const m=list().find(m=>m.id===id);
  if(!m)return fail('locked');
  const d=m.dispatch;
  journal.sign({id,role:d.role,title:m.fr,worldId:m.worldId,mechanics:[d.mechanic],rewardCurrency:m.currency,rewardAmount:m.reward},d.card);
  signed=m;return {ok:true};
 }
 function confirm(){
  const r=review();
  if(!r?.can)return fail(r?.reason??'locked');
  journal.certify(signed.id,r.live);
  return {ok:true,manifest:r.live};
 }
 const prepared=()=>{const r=review();return !!r?.prepared&&r.here&&(r.can||r.resume);};
 function checkpoint(cp){
  const k=context();
  if(!isOrder(cp.missionId)&&!isOrder(k.active))return;
  if(k.active!==signed?.id||cp.missionId!==k.active||cp.seed!==signed.dispatch.signal.seed||!prepared())throw Error('Unsigned distress checkpoint');
  checkDispatch(signed,cp.dispatch,cp.objective);
  journal.landed(cp.missionId,cp.dispatch.phase);
 }
 function outcome(m,result){
  const k=context(),s=result.dispatch;
  if(k.active!==signed?.id||m.id!==signed?.id||result.missionId!==m.id||!prepared())throw Error('Unsigned distress report');
  const index=s?.phase==='complex_exploration'?s.sectors:6;
  const saved=result.civiliansSaved??0,lost=result.civiliansLost??0;
  if(typeof result.ok!=='boolean'||![saved,lost].every(v=>Number.isSafeInteger(v)&&v>=0)||saved+lost>2)throw Error('Invalid distress survivors');
  checkDispatch(m,s,index,{final:true,ok:result.ok});
  return result.ok?completionShare(m,s,result.civiliansSaved):0;
 }
 function settle(m,result,amount){
  const share=outcome(m,result),d=m.dispatch,s=result.dispatch;
  const how=!result.ok?'failed':s.emergency?'withdrawn':s.detected?'detected':'complete';
  const report={id:m.id,code:d.code,ok:result.ok,how,worldId:m.worldId,role:d.role,mechanic:d.mechanic,
   sectors:s.sectors,stages:result.ok?4:s.phase==='complex_exploration'?2:3,day:Math.floor(context().day),
   amount,currency:m.currency,seconds:Math.ceil(s.elapsed),errors:s.errors,share,saved:result.civiliansSaved??0};
  const effect=journal.settle(report,()=>{
   const value=war.applyRelief(d.network,d.mechanic,how,report.saved);
   const city=m.worldId==='OR-41'&&solstice();
   if(city){
    const was=city.morale;
    city.morale=Math.max(0,Math.min(100,was+(how==='failed'?-4:how==='withdrawn'?-1:Math.round(share*5))));
    value.solstice=city.morale-was;
   }
   return value;
  });
  signed=null;
  return {...report,effect};
 }
 function abandon(cp){
  if(!signed||context().active!==signed.id)return;
  if(cp?.missionId===signed.id)return settle(signed,{missionId:signed.id,dispatch:cp.dispatch,ok:false,civiliansSaved:cp.civiliansSaved},0);
  journal.release();signed=null;
 }
 function load(){
  validate();const k=context();
  if(isOrder(k.active)&&k.active!==signed?.id||isOrder(k.op?.missionId)&&k.op.missionId!==signed?.id)throw Error('Unknown distress order');
  if(signed&&signed.dispatch.card.watch>watchAt(k.day))throw Error('Order from a future watch');
  update();
 }
 return {load,update,list,admit,checkpoint,outcome,settle,abandon,prepared,review,confirm,
  get reports(){return journal.reports;},get signed(){return signed;},
  get ui(){return {review,confirm,get reports(){return journal.reports;}};}};
}
