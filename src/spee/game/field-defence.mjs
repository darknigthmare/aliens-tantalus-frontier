// A defence checkpoint stores the clock and the index of the last signal. The
// actual wounded and dead stay in field-contact with the other objective slots.
const fail=()=>{throw Error('Invalid field defence');};
export function createFieldDefence({mission,site,difficulty,spawn},resume){
 const applies=!mission.dispatch&&!mission.archiveIsolated&&!mission.avp&&!mission.course&&!site.lanes&&mission.kind!=='training';
 const saved=resume?.defence;
 const capacity=n=>Math.max(1,Math.round(n*(difficulty>1?1.35:difficulty<1?.75:1)));
 let slot=-1,waves=[],fired=0;
 if(saved!==undefined&&(!applies||!saved||saved.version!==1||saved.index!==resume.objective||
  mission.objectives[saved.index]?.type!=='hold'||!Number.isInteger(saved.fired)||
  saved.fired<1||saved.fired>3||!Number.isFinite(saved.left)||saved.left<=0))fail();
 function begin(index){
  slot=index;waves=[];fired=0;
  const o=mission.objectives[index];
  if(!applies||o?.type!=='hold')return null;
  let at=o.seconds;
  for(let n=0;n<3&&at>4;n++,at-=o.seconds/2.4){
   const entries=[{kind:o.enemy,count:o.wave,start:n*capacity(o.wave)}];
   if(mission.boss&&n===2)entries.push({kind:mission.boss,count:1,start:mission.boss===o.enemy?3*capacity(o.wave):0});
   waves.push({at,entries});
  }
  if(!saved||saved.index!==index)return o.seconds;
  if(saved.fired>waves.length||saved.left>=o.seconds||saved.left>waves[saved.fired-1].at||
   saved.left<=(waves[saved.fired]?.at??0))fail();
  // Make incomplete checkpoints unambiguous. Missing slots are never interpreted
  // as permission to spawn fresh copies of combatants already put out of action.
  const prior=new Map((resume.adaptationMemory?.samples??[]).map(q=>[q.slot,q.kind]));
  for(let w=0;w<saved.fired;w++)for(const g of waves[w].entries)
   for(let i=0;i<capacity(g.count);i++)if(prior.get('obj'+slot+':'+g.kind+':'+(g.start+i))!==g.kind)fail();
  while(fired<saved.fired)release(true);
  return saved.left;
 }
 function release(silent){
  for(const g of waves[fired++].entries)spawn(g.kind,g.count,site.points[slot],'obj'+slot,g.start,silent);
 }
 function step(left){
  if(!waves.length)return false;
  if(fired<waves.length&&left<=waves[fired].at&&left>4)release(false);
  return true;
 }
 function checkpoint(left){return fired&&left>0?{defence:{version:1,index:slot,left,fired}}:{};}
 return {begin,step,checkpoint};
}
