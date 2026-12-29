import test from 'node:test';import assert from 'node:assert/strict';
import {crisisMission,MISSIONS} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {TRACES,TRACE_REWARD,TRACE_SECONDS} from '../src/spee/game/traces.mjs';
const KINDS=['hive_incursion','wy_blockade','upp_raider','emp_outage'],call=(k,w='OR-12')=>crisisMission(w,{kind:k,severity:2});
const read=(op,q)=>{for(const e of op.enemies)e.hp=0;Object.assign(op.player,{x:q.x+.7,z:q.z,vx:0,vz:0,health:100});for(let t=0;t<TRACE_SECONDS+.3;t+=.05)op.step(.05,{use:true,yaw:0,pitch:0});};
test('V210 every call for help leaves three traces within reach, in both languages; other missions have none',()=>{
 for(const k of KINDS){assert.equal(TRACES[k].length,4);for(const r of TRACES[k])assert.ok(r[1]&&r[2]&&r[1]!==r[2]);for(const w of ['OR-12','OR-14','OR-22','OR-41'])for(const seed of [3,11,29]){const m=call(k,w),op=createFieldOperation({mission:m,seed}),n=createNav(op.site),f=n.field(op.site.spawn.x,op.site.spawn.z);assert.equal(op.traces.length,3,w+k+seed);for(const q of op.traces)assert.ok(f[n.snap(q.x,q.z)]>=0,w+k);}}
 const main=MISSIONS.find(m=>m.kind==='main');assert.equal(createFieldOperation({mission:main,seed:3}).traces.length,0);
});
test('V210 three traces preserve their conclusion after resume without revealing stationary targets on M314',()=>{
 const m=call('upp_raider'),op=createFieldOperation({mission:m,seed:11});read(op,op.traces[0]);assert.ok(op.traces[0].read&&!op.solved);
 const again=createFieldOperation({mission:m,seed:11,resume:{...JSON.parse(JSON.stringify(op.checkpoint())),cleared:0}});assert.deepEqual(again.traces.map(q=>q.read),[true,false,false]);read(again,again.traces[1]);read(again,again.traces[2]);assert.ok(again.solved);assert.equal(again.result().solved,true);
 const restored=createFieldOperation({mission:m,resume:{...JSON.parse(JSON.stringify(again.checkpoint())),cleared:0}});assert.ok(restored.solved);assert.deepEqual(restored.traces.map(q=>q.read),[true,true,true]);
 for(const field of [createFieldOperation({mission:m,seed:11}),restored]){
  for(const e of field.enemies)e.hp=0;
  const e=field.enemies[0];Object.assign(e,{hp:50,hidden:false,surrendered:true,moving:1,x:field.player.x+4,z:field.player.z,y:0});
  field.step(.05,{});assert.deepEqual(field.tracker(12),[],'a solved inquiry must not reveal an immobile target');
 }
});
test('V210 the way out is pressed by waves, and each call can still be finished on foot',()=>{
 for(const k of KINDS){const op=createFieldOperation({mission:call(k),seed:11}),a=createAutopilot(op,{immortal:true});let n=0;while(op.status==='active'&&n++<14000)a(.05);assert.equal(op.status,'complete',k);}
 const op=createFieldOperation({mission:call('hive_incursion'),seed:11}),a=createAutopilot(op,{immortal:true});let n=0;while(op.objective&&op.status==='active'&&n++<14000)a(.05);assert.equal(op.status,'active');const w=new Set();for(let i=0;i<2400;i++){op.player.health=100;op.player.latched=null;for(const e of op.enemies)e.hp=0;op.step(.05,{});for(const e of op.drain())if(e.type==='rush')w.add(e.wave);}assert.deepEqual([...w],[1,2,3,4]);
});
test('V210 a career pays the inquiry once, with the mission',()=>{
 const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);const s=c.save();s.war.colonies.find(q=>q.worldId==='OR-12').crisis={kind:'upp_raider',severity:1,startedTick:0};s.campaign.completedChapters=[1,2];
 const pay=solved=>{const d=createCareer({},structuredClone(s)),before=d.state.wallet.req,out=d.finish({missionId:'crisis:OR-12:upp_raider',ok:true,solved,kills:0,shots:0,hits:0,civiliansSaved:0,civiliansLost:0,choices:{},squadHurt:[],lowest:90,arsenal:d.arsenal.checkpoint(),medical:d.medical.checkpoint()});return [d.state.wallet.req-before,out.solved];};
 assert.equal(pay(true)[0]-pay(false)[0],TRACE_REWARD);assert.equal(pay(true)[1],TRACE_REWARD);
});
