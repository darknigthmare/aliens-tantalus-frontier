// A field recording has its own flight, date and continuation. The simulator
// keeps the actual flight in place while the user is in the recorded level.
import {recordIssue} from './record-issue.mjs';
import {signedPort} from './orbital-ledger.mjs';
import {recordById} from './recorded-sites.mjs';
import {outposts} from './planet-outposts.mjs';

export const RECORD_KEY='uscm.spee.flight-records.v1';
export function readRecord(data){
 const q=recordById(data?.id),s=data?.flight?.state,cp=data?.field;
 if(!q||data.version!==1||data.flight?.version!==1||s?.recordId!==q.id||!Number.isFinite(s.stamp)||
    cp!=null&&(!cp||cp.missionId!==q.id||!Number.isSafeInteger(cp.objective)||cp.objective<0||cp.objective>q.mission.objectives.length))
  throw Error('Invalid recording');
 return q;
}
export function archiveStage(sim){
 const {s,record:q,site}=sim;
 if(!q||s.recordId!==q.id||sim.atlas.year!==q.year)return {id:'sealed'};
 if(new Date(Date.UTC(2000,0,1,12)+s.stamp*1000).getUTCFullYear()!==q.year)return {id:'expired'};
 if(s.plan)return {id:'wait'};
 if(s.mode==='distress')return {id:'rescue',command:'rescue'};
 if(s.systemId!==q.systemId||s.bodyId!==q.bodyId){
  if(s.mode!=='berth')return {id:'return',command:'return'};
  return {id:'jump',command:'travel',value:{systemId:q.systemId,bodyId:q.bodyId}};
 }
 const port=sim.traffic.status();
 if(q.port||q.via&&!signedPort(sim.log.book,q)){
  if(!port){
   if(['berth','station'].includes(s.mode))return {id:'rendezvous',command:'traffic',value:{action:'go',id:'port'}};
   return {id:'return',command:'return'};
  }
  if(port.id!=='port'||port.fr!==(q.port??q.via))return {id:'traffic'};
  if(!port.visitor){
   if(port.primary==='wait')return {id:'wait'};
   return {id:port.primary,command:'traffic'};
  }
  const v=port.visitor;
  if(v.guide)return {id:'wait'};
  if(v.focus!=='registry')return {id:'guide',command:'traffic',value:{action:'guide',id:'registry'}};
  const terminal=v.stations.find(a=>a.id==='registry');
  return terminal?.why==='completed'?{id:'ready'}:{id:'registry',command:'traffic',value:{action:'use'}};
 }
 if(q.via&&port?.id==='port'){
  if(port.primary==='wait'||port.visitor?.guide)return {id:'wait'};
  if(port.visitor&&port.visitor.focus!=='exit')return {id:'airlock',command:'traffic',value:{action:'leave'}};
  return {id:'return',command:'return'};
 }
 if(port)return {id:'traffic'};
 const marker=outposts(sim.body).find(a=>a.id===q.key);
 if(!marker)return {id:'sealed'};
 if(!site)return marker.landing?{id:'approach',marker,command:'approach'}:{id:'unknown'};
 if(site.cabin?.active)return {id:'cabin',marker};
 if(site.state.role!=='marine')return {id:'leave',marker,command:'leave'};
 const active=site.facilities.contact(),current=active?.q.marker.id===q.key;
 if(current&&active.a.part==='terminal'&&active.action==='siteLog'&&active.q.control.recorded&&
    !site.facilities.busy&&site.field.player.health>0&&!site.field.player.down)return {id:'ready',marker};
 if(site.facilities.busy)return {id:'wait',marker};
 if(current&&(active.action!=='siteHatch'||!active.q.control.opened)){
  return {id:active.action,command:active.action,marker};
 }
 const info=site.facilities.read(site.field.player);
 return {id:'guideSurface',command:'navigate',value:marker,marker,info:info?.id===marker.id?info:null};
}
export function archiveCommand(sim,dispatch){
 const step=archiveStage(sim);
 if(!step.command)return {ok:false,reason:'busy'};
 if(step.id==='approach'){
  const t=dispatch('target',step.marker.landing);
  if(!t.ok)return t;
 }
 const r=dispatch(step.command,step.value);
 if(r.ok&&step.id==='leave')return dispatch('navigate',step.marker);
 return r;
}
export function archiveLoadout(sim,resume=null){
 const record=sim.record;
 if(!record||archiveStage(sim).id!=='ready'||resume&&resume.missionId!==record.id)throw Error('Closed record');
 const gear=recordIssue(record),m=gear.mission;
 // Match the supplied level's constraints. No equipment, XP, personnel or
 // injuries are imported from the campaign or exported into a flight.
 const squad=m.solo||m.unarmed?[]:['lindholm','mensah','marceau'];
 if(resume){
  const valid=gear.arsenal.carriedWeapons,inv=resume.arsenal;
  if(!inv?.carriedWeapons.every(id=>valid.includes(id))||!valid.includes(inv.activeWeapon)||
   Object.keys(resume.squad??{}).some(k=>!squad.includes(k)))throw Error('Wrong historical equipment');
 }
 return {...gear,difficulty:1,seed:record.year,squad,turret:false,ride:m.vehicle?undefined:false,resume};
}
