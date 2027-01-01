import assert from 'node:assert/strict';
import {createSpaceFlight} from '../../src/spee/game/space-flight.mjs';
const eps=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const copy=a=>JSON.parse(JSON.stringify(a));
export function trial(opts={},saved=null){
 let sim=createSpaceFlight(opts,saved);
 const get=()=>sim.traffic;
 const snap=()=>copy(sim.checkpoint());
 const command=(name,value,why=null)=>{
  const r=sim.command(name,value);
  assert.deepEqual(r,why?{ok:false,reason:why}:{ok:true},name+' '+JSON.stringify(value)+' '+JSON.stringify(r));
 };
 const act=(action,id,why)=>command('traffic',{action,id},why);
 const tap=()=>command('traffic');
 const restore=()=>{
  const save=snap(),p=sim.observer({sky:false});
  sim.dispose();sim=createSpaceFlight(opts,save);
  assert.deepEqual(snap(),save);
  const a=sim.observer({sky:false});eps(p.lat,a.lat,1e-10);eps(p.lon,a.lon,1e-10);
  eps(p.altitudeM,a.altitudeM,1e-6);
  assert.deepEqual(a.traffic,p.traffic);
 };
 function advance(t,input={}){
  for(let n=0;n<Math.round(t*20);n++)sim.step(.05,input);
 }
 function arrive(restoreOnce=true){
  let n=0;
  while(sim.s.plan||get().status()?.durationS||get().visitor?.guide){
   if(++n>2100)throw Error('Timeout '+sim.s.mode+' '+get().phase);
   sim.step(.05);
   if(restoreOnce&&(n===7||n===210))restore();
  }
  if(restoreOnce)restore();
  return get().status();
 }
 function reach(id){
  act('go',id);arrive();
  assert.equal(get().phase,'hold');assert.equal(get().status().id,id);
  if(!get().status().known){tap();arrive();}
 }
 function visit(id){
  reach(id);tap();arrive();assert.equal(get().phase,'docked');tap();restore();
  assert.ok(get().visitor);
 }
 function use(id){
  const before=get().visitor;
  act('guide',id);arrive();assert.equal(get().status().visitor.focus,id);
  tap();restore();
  return before;
 }
 return {get sim(){return sim;},get t(){return get();},get s(){return sim.s;},command,act,tap,advance,restore,snap,arrive,reach,visit,use};
}
