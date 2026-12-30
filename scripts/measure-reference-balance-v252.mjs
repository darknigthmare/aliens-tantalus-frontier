// Source-only deterministic control benchmark. Inputs inspect present bodies;
// health, clocks, actor positions, contacts and verdicts belong to the native engine.
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root=resolve(process.argv[3]||new URL('../',import.meta.url).pathname);
const load=path=>import(pathToFileURL(resolve(root,path)).href);
const [{createXenoTrialsMatchV96,stepXenoTrialsMatchV96}, {getXenoTrialsFighterV96},
 {getXenoTrialsBodyBoundsV105,getXenoTrialsBodyGapV105}, {XENO_TRIALS_REFERENCE_VARIANTS_V251},
 {getXenoTrialsSimulationPowerV227}]=await Promise.all([
 load('src/xeno-trials-engine-v96.js'),load('src/xeno-trials-data-v96.js'),load('src/xeno-trials-geometry-v105.js'),
 load('src/enemy-reference-variants-v251.js'),load('src/xeno-trials-power-v227.js')]);
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function controller(match,slot,seed){
 const next=random(seed+slot*997),offset=Math.floor(next()*30);
 return()=>{
  const self=match.fighters[slot],other=match.fighters[1-slot],definition=getXenoTrialsFighterV96(self.id);
  const a=getXenoTrialsBodyBoundsV105(self),b=getXenoTrialsBodyBoundsV105(other),direction=b.center>a.center?1:-1;
  const gap=Math.max(0,getXenoTrialsBodyGapV105(self,other,direction)),input={};
  if(gap>25)input[direction>0?'right':'left']=true;
  if(definition.flightV251){
   const difference=(b.top+b.bottom-a.top-a.bottom)/2;
   if(difference>25)input.jump=true;else if(difference< -25)input.guard=true;
  }else if(other.attack&&gap<110&&next()<.55)input.guard=true;
  const pulse=(match.tick+offset)%54;
  if(pulse===0&&gap<155){
   const choice=next();input[!definition.flightV251&&other.y>0?'antiAir':choice<.22&&self.specialCooldown<=0?'special':choice<.57?'heavy':'light']=true;
   if(!definition.flightV251)delete input.guard;
  }
  return input;
 };
}
const rows=[];
for(const candidate of XENO_TRIALS_REFERENCE_VARIANTS_V251){
 for(const opponent of ['warrior','runner','royal-guard'])for(const seed of [25201,25217])for(const slot of [0,1]){
  const pair=slot?[opponent,candidate.id]:[candidate.id,opponent];
  const m=createXenoTrialsMatchV96({playerId:pair[0],opponentId:pair[1],seed,introSeconds:0,
   difficulty:'normal',roundSeconds:30,holdRoundTransition:true});
  const controls=[controller(m,0,seed),controller(m,1,seed)];
  while(m.phase==='active')stepXenoTrialsMatchV96(m,1/120,controls[0](),controls[1]());
  const own=m.fighters[slot],target=m.fighters[1-slot],winner=m.roundWinner;
  rows.push({id:candidate.id,opponent,seed,slot,winner:winner==='draw'?'draw':winner===(slot?'opponent':'player')?'candidate':'benchmark',
   ticks:m.tick,reason:m.roundReason||null,hp:own.hp,opponentHp:target.hp,hits:own.stats.hits,damage:own.stats.damage,
   receivedDamage:target.stats.damage,traceSha256:createHash('sha256').update(JSON.stringify({tick:m.tick,fighters:m.fighters,roundWinner:m.roundWinner})).digest('hex')});
 }
 console.log(`${candidate.id}: ${rows.filter(row=>row.id===candidate.id&&row.winner==='candidate').length}/12 rounds`);
}
const report={schema:252,method:'Native one-round direct-input duels, same declared present-body control policy on both sides, including anti-air against airborne targets; no state injection.',
 limitations:['Control-policy benchmark, not expert human play or an exhaustive matchup tier list.','The V227 rating omits aerial freedom, collision shape and new aerial attack advantages; real bout results are reported separately.'],
 references:['warrior','runner','royal-guard'],seeds:[25201,25217],sides:2,rows,
 summary:XENO_TRIALS_REFERENCE_VARIANTS_V251.map(f=>{const samples=rows.filter(row=>row.id===f.id),definition=getXenoTrialsFighterV96(f.id);return{
  id:f.id,role:f.role,hp:definition.hp,speed:definition.speed,power:definition.power,reach:definition.reach,rating:getXenoTrialsSimulationPowerV227(f.id),
  rounds:samples.length,wins:samples.filter(row=>row.winner==='candidate').length,draws:samples.filter(row=>row.winner==='draw').length,
  meanDamage:Math.round(samples.reduce((sum,row)=>sum+row.damage,0)/samples.length*100)/100,
  meanSeconds:Math.round(samples.reduce((sum,row)=>sum+row.ticks/120,0)/samples.length*100)/100};})};
const out=resolve(process.argv[2]||'/workspace/tantalus-inventory/continuation-v252/balance-current.json');
await mkdir(resolve(out,'..'),{recursive:true});await writeFile(out,JSON.stringify(report,null,2)+'\n');
console.log(`Recorded ${rows.length} native rounds in ${out}`);
