// V214 — Spacewalk: the hull of VESTA-6 mended by hand, on a line, with the air of one suit.
import test from 'node:test';import assert from 'node:assert/strict';
import {createEva,evaPilot,evaNeeds,evaSites,sheltered,HULL,HATCH,SUIT} from '../src/spee/game/eva.mjs';import {createCareer,EVA_GAIN} from '../src/spee/game/career.mjs';import {t} from '../src/spee/game/text.mjs';
const worn={hull:58,reactor:99,engines:70,life:82,sensors:99},run=(ship,seed)=>{const e=createEva({ship,seed}),fly=evaPilot(e),seen=[];let k=0;while(e.status==='outside'&&k++<15000){fly(1/30);seen.push(...e.drain());}return {e,seen};};
test('only what is worn is opened, the worst first, three at most',()=>{assert.deepEqual(evaNeeds(worn),['hull','engines','life']);assert.equal(evaNeeds({hull:100,reactor:99,engines:98,life:97,sensors:97}).length,0);assert.equal(evaNeeds({hull:5,reactor:4,engines:3,life:2,sensors:1}).length,3);});
test('every system can be reached, mended and left for the hatch, storms included',()=>{for(const [i,ship] of [worn,{...worn,hull:99,reactor:40,life:99,sensors:30}].entries())for(const seed of [1,2,3]){const {e,seen}=run(ship,seed);assert.equal(e.result().how,'home',`${i}/${seed}`);assert.deepEqual([...e.result().fixed].sort(),evaNeeds(ship).sort());assert.ok(seen.some(q=>q.type==='all'));}});
test('gestures open in order: the wheel, the welds, the wheel again',()=>{const e=createEva({ship:{...worn,hull:99,life:99},seed:1}),s=e.sites[0];assert.equal(s.id,'engines');assert.deepEqual(e.open(s).map(q=>q.kind),['valve']);s.steps[0].done=true;assert.deepEqual(e.open(s).map(q=>q.kind),['seam','seam','seam']);for(const q of s.steps.slice(1,4))q.done=true;assert.deepEqual(e.open(s).map(q=>q.kind),['valve']);});
test('no workplace is buried in the hull, and nobody passes through a wall',()=>{
 for(const s of evaSites({hull:1,reactor:1,engines:1,life:99,sensors:99}).concat(evaSites({hull:99,reactor:99,engines:99,life:1,sensors:1})))for(const q of s.steps){const e=createEva({ship:worn,seed:4}),p=e.player,at=q.pos.map((v,i)=>v+s.n[i]*1.9);p.pos=[...at];p.vel=[0,0,0];e.step(1/60,{});assert.ok(Math.hypot(...p.pos.map((v,i)=>v-at[i]))<.01,q.id);}
 const e=createEva({ship:worn,seed:4}),p=e.player;p.pos=[-26,2,18];for(let i=0;i<240;i++)e.step(1/60,{yaw:Math.PI/2,forward:1,sprint:true});assert.ok(p.pos[0]<-19,String(p.pos));assert.ok(HULL.length>30);
});
test('the line holds, the pack brakes, air runs out',()=>{
 const e=createEva({ship:worn,seed:4}),p=e.player;p.pos=[0,60,40];for(let i=0;i<2400;i++)e.step(1/60,{jump:true,sprint:true,forward:0});assert.ok(Math.hypot(...p.pos.map((v,i)=>v-HATCH.at[i]))<=SUIT.line+.01);for(let i=0;i<300;i++)e.step(1/60,{});assert.ok(Math.hypot(...p.vel)<.1);
 const b=createEva({ship:worn,seed:4});b.player.oxygen=.05;b.player.pos=[0,30,30];for(let i=0;i<60;i++)b.step(1/60,{});assert.equal(b.result().how,'lost');
});
test('grit hurts in the open and spares whoever stands behind the hull',()=>{
 const from=[0,1,0];assert.equal(sheltered([13,-8,4],from),true);assert.equal(sheltered([13,20,4],from),false);
 for(const [pos,hit] of [[[13,-6,4],false],[[40,40,40],true]]){const e=createEva({ship:worn,seed:4});let storm=false;for(let i=0;i<7000&&e.status==='outside';i++){e.player.pos=[...pos];e.player.vel=[0,0,0];e.step(1/60,{});if(e.storm)e.storm.from=from;const q=e.drain();if(q.some(k=>k.type==='storm'))storm=true;if(q.some(k=>k.type==='calm'))break;}assert.ok(storm);assert.equal(e.player.suit<100,hit);assert.ok(e.player.suit>0);}
});
test('the career keeps what was mended, takes the hours, and refuses inventions',()=>{
 const c=createCareer({name:'Vega'});assert.equal(c.evaWhy(),'locked');for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);const m=c.missions().find(q=>q.available&&q.mission.kind==='main').mission;c.finish({missionId:m.id,ok:true,kills:1,shots:1,hits:1,civiliansSaved:0,civiliansLost:0,choices:Object.fromEntries(m.objectives.filter(o=>o.type==='choice').map(o=>[o.stage,o.options[0][0]])),squadHurt:[],health:90,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});while(c.nextTask())if(!c.hubTask(c.nextTask()).ok)break;
 for(let i=0;i<8;i++)c.roughLanding('hard');const need=evaNeeds(c.state.ship);assert.equal(c.evaWhy(),null);assert.ok(need.includes('hull'));const was=c.state.ship.hull,req=c.state.wallet.req,day=c.state.day,r=c.settleEva({how:'home',fixed:['hull','hull','cloak']});assert.ok(r.ok);assert.deepEqual(Object.keys(r.mended),['hull']);assert.equal(c.state.ship.hull,Math.min(100,was+EVA_GAIN));assert.equal(c.state.wallet.req,req);assert.ok(Math.abs(c.state.day-day-.25)<1e-9);
 for(const k of ['seam','valve0','valve1','breaker0','breaker1','pull','push','hatch'])assert.notEqual(t('k_'+k),'k_'+k);
});
