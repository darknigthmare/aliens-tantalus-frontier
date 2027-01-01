import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCareer} from '../src/spee/game/career.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createHubSite} from '../src/spee/game/site.mjs';
import {fixtures} from '../src/spee/game/aboard.mjs';
import {createEva,evaPilot} from '../src/spee/game/eva.mjs';
import {createAirlock,LOCK_PHASES,LOCK,LOCK_PANELS,SERVICE_HATCH,lockFocus} from '../src/spee/game/airlock.mjs';
import {locked} from '../src/spee/game/bulkheads.mjs';
const copy=o=>JSON.parse(JSON.stringify(o));
const p0=()=>({x:-8.5,y:0,z:0,pitch:0,yaw:-Math.PI/2});
function aim(p,q){
 const x=q.x+1.065*Math.sin(q.yaw),z=q.z+1.065*Math.cos(q.yaw);
 Object.assign(p,{x,z,yaw:Math.atan2(q.x-x,q.z-z),pitch:Math.atan2(q.y-1.66,1.065)});
}
function hub(c){
 const site=createHubSite('D'),b=c.decks,list=fixtures('D',c),access=b.mount(site,list);
 const w=createWalker(site,{lift:b.lift,access,systems:b,fixtures:list});
 b.board(w.player,b.passage);w.npcs.splice(0);return w;
}
function depart(l,p){
 assert.ok(l.push('suit',p).ok);
 Object.assign(p,{x:-11.7,z:.1});
 assert.ok(l.push('out',p).ok);
}
function crew(){
 const c=createCareer({name:'Bay test'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
 const m=c.missions().find(q=>q.available&&q.mission.kind==='main').mission;
 c.finish({missionId:m.id,ok:true,kills:1,shots:1,hits:1,civiliansSaved:0,civiliansLost:0,
  choices:Object.fromEntries(m.objectives.filter(o=>o.type==='choice').map(o=>[o.stage,o.options[0][0]])),
  squadHurt:[],health:90,arsenal:c.arsenal.checkpoint(),medical:c.medical.checkpoint()});
 while(c.nextTask())if(!c.hubTask(c.nextTask()).ok)break;
 for(let i=0;i<8;i++)c.roughLanding('hard');assert.equal(c.evaWhy(),null);return c;
}
test('each of the six stations requires a hand in range, a continuous hold and another press after release',()=>{
 const l=createAirlock(),p=p0();
 for(const q of LOCK_PANELS){
  aim(p,q);assert.equal(lockFocus(p)?.id,q.id);
  assert.equal(l.operate(p,q.hold*.54,{use:true}),null);
  assert.ok(l.progress>.5);l.operate(p,.03,{});assert.equal(l.progress,0);
 }
 const suit=LOCK_PANELS[0];aim(p,suit);
 for(let i=0;i<110;i++)l.operate(p,.03,{use:true});
 assert.ok(l.s.suited);assert.ok(l.s.training);
 l.operate(p,.4,{});l.operate(p,.7,{use:true});assert.equal(l.s.suited,false);
 assert.equal(l.push('out',p).reason,'reach');assert.ok(l.push('drill',p).drill);
});
test('both thresholds interlock at every step of depressurisation, crossing and return, even after loading',()=>{
 let l=createAirlock();const p=p0();depart(l,p);
 const seen=new Set(),check=()=>{
  const s=l.s;
  assert.ok(!s.inside||!s.outside);if(s.inside)assert.equal(s.p,101);if(s.outside)assert.equal(s.p,0);
  if(s.p>0&&s.p<101)assert.ok(locked(l.outer)&&locked(l.inner));
  seen.add(s.phase);l=createAirlock(copy(l.checkpoint()));assert.deepEqual(l.s,s);
 };
 for(let i=0;i<234;i++){l.step(p,.04);check();}
 assert.equal(l.s.phase,'vacuum');p.x=LOCK.exit-.01;
 assert.equal(l.step(p,.04),true);check();
 assert.equal(l.back({oxygen:69,suit:80}),true);p.x=-12.3;
 for(let i=0;i<218;i++){l.step(p,.04);check();}
 assert.equal(l.s.phase,'rest');assert.equal(l.s.integrity,80);assert.ok(l.s.oxygen<69);
 assert.equal(l.push('out',p).reason,'busy');
 p.x=-8.26;l.step(p,.05);assert.equal(l.s.suited,false);
 assert.deepEqual([...seen].sort(),[...LOCK_PHASES].sort());
});
test('a hatch cannot close on a body, a crewmate without a suit prevents venting, no air is lost',()=>{
 const p=p0(),l=createAirlock();assert.equal(l.push('out',{x:-11,z:1}).reason,'suit');
 depart(l,p);const crew={x:LOCK.inner,z:0};
 l.step(p,5,[crew]);assert.equal(l.s.obstacle,true);assert.equal(l.s.p,101);
 crew.x=-10.3;l.step(p,5,[crew]);assert.equal(l.s.inside,1);assert.equal(l.s.p,101);
 l.push('out',p);l.step(p,10);assert.equal(l.s.outside,1);
 l.push('in',p);crew.x=LOCK.outer;l.step(p,2,[crew]);assert.ok(l.s.obstacle);assert.equal(l.s.p,0);
 l.step(p,8);assert.equal(l.s.p,101);
});
test('a hold at any point in the cycle brakes both leaves, reserve always returns to an equalised room',()=>{
 for(let i=1;i<37;i++){
  const p=p0();let power=true;
  const l=createAirlock(null,{mains:()=>power});depart(l,p);l.step(p,i*.24);
  if(i%2)l.push('abort',p);else power=false;
  const saved=l.checkpoint();l.step(p,1);
  assert.equal(l.s.p,saved.p);assert.equal(l.s.inside,saved.inside);assert.equal(l.s.outside,saved.outside);
  assert.equal(l.on(),false);assert.equal(l.push('out',p).ok,false);
  assert.ok(l.push('reset',p).ok);l.step(p,14);
  assert.equal(l.s.inside,1);assert.equal(l.s.p,101);
 }
});
test('the actual D walker cannot slip through closed bulkheads, can return to cabin and retains a safe oxygen cutout',()=>{
 const w=hub(createCareer()),l=w.airlock,p=w.player;
 Object.assign(p,p0());
 for(let i=0;i<80;i++)w.step(.04,{forward:1,yaw:-Math.PI/2});
 assert.ok(p.x>LOCK.outer+.35&&p.x<LOCK.outer+.71);
 Object.assign(p,p0());depart(l,p);l.step(p,7);assert.equal(l.s.inside,0);
 for(let i=0;i<39;i++)w.step(.04,{forward:1,yaw:Math.PI/2});
 assert.ok(p.x<LOCK.inner-.36);
 l.s.oxygen=.6;l.step(p,10);assert.equal(l.s.phase,'rest');assert.equal(l.s.inside,1);
});
test('two-way career, every deck handoff, outside save, actual hull patches, single settlement and no training payouts',()=>{
 for(const trial of [true,false]){
  let c=trial?createCareer():crew(),w=hub(c),p=w.player,l=w.airlock;
  const before=c.state;Object.assign(p,p0());depart(l,p);assert.equal(l.s.training,trial);
  for(let n=0;n<10;n++){
   l.step(p,.99);c=createCareer({},copy(c.save()));w=hub(c);p=w.player;l=w.airlock;
  }
  assert.equal(l.s.phase,'vacuum');p.x=LOCK.exit-.01;l.step(p,.04);
  let e=c.leaveAirlock(p),pilot=evaPilot(e);
  assert.deepEqual(e.hatch,SERVICE_HATCH);assert.equal(c.leaveAirlock(),e);
  c.decks.leave();let repaired=false,saved=false;
  for(let i=0;i<14800&&e.status==='outside';i++){
   pilot(1/30);
   if(!saved&&e.sites.some(q=>q.steps.some(s=>s.done))&&e.status==='outside'){
    repaired=true;
    const pos=copy(e.player.pos),done=copy(e.checkpoint().steps),oxygen=e.player.oxygen;
    c=createCareer({},copy(c.save()));e=c.leaveAirlock();pilot=evaPilot(e);
    assert.deepEqual(e.player.pos,pos);assert.deepEqual(e.checkpoint().steps,done);
    assert.equal(e.player.oxygen,oxygen);saved=true;
   }
  }
  assert.ok(saved&&repaired);assert.equal(e.result()?.how,'home');
  const r=c.returnThroughLock();assert.ok(r.ok);assert.equal(c.returnThroughLock().ok,false);
  assert.equal(c.decks.airlock.s.phase,'closeOut');
  if(trial){assert.equal(before.day,c.state.day);assert.equal(before.xp,c.state.xp);assert.deepEqual(before.ship,c.state.ship);}
  else{assert.ok(c.state.xp>before.xp);assert.ok(c.state.ship.hull>before.ship.hull);assert.equal(c.state.day,before.day+.25);}
 }
});
test('an exterior save keeps the wave of debris and subsequent seeded orbit timing exactly in step',()=>{
 const o={service:{},seed:3,ship:{sensors:41,hull:81}},a=createEva(o);
 while(!a.storm&&a.time<100)a.step(.05,{});
 assert.ok(a.storm);
 const b=createEva({...o,resume:copy(a.checkpoint())});
 for(let i=0;i<2400;i++){
  const j={forward:i<40?1:0,sprint:true};
  a.step(.05,j);b.step(.05,j);
  if(i%25===1){
   assert.deepEqual(a.storm,b.storm);assert.equal(a.player.oxygen,b.player.oxygen);
   assert.deepEqual(a.player.pos,b.player.pos);assert.equal(a.player.suit,b.player.suit);
  }
 }
 assert.throws(()=>createEva({...o,resume:{...a.checkpoint(),steps:['x']}}));
 assert.throws(()=>createEva({...o,resume:{...a.checkpoint(),draws:Infinity}}));
});
test('impossible pressure, dual release and forged work records are rejected',()=>{
 const a=createAirlock().checkpoint();
 for(const props of [{p:-1},{inside:0},{outside:1},{p:50},{phase:'exterior'},{phase:'vent'},{halt:1},{integrity:105}])
  assert.throws(()=>createAirlock({...a,...props}));
});
