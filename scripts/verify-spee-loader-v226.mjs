import {test} from 'node:test';
import assert from 'node:assert/strict';
import {P5000,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {createLoaderBench,loaderStats,LOADER_PARTS,LOADER_PAINTS,LOADER_BASES} from '../src/spee/core/loader-kit.mjs';
import {createLoaderArms,ARM,reachFor} from '../src/spee/game/loader-arms.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {LOADER_KEYS,loaderCodes,rebindLoader,loaderInput} from '../tools/spee-preview/loader-controls.mjs';

const play=(loaderFit={},id=P5000.id)=>createPatrol({id,trial:true,worksite:true,loaderFit});
const restore=o=>createPatrol({trial:true},JSON.parse(JSON.stringify(o.checkpoint())));
const press=(o,i={})=>o.step(.04,i);
const hold=(o,n,i={})=>{for(let k=0;k<n;k++)press(o,i);return o;};
const board=o=>{assert.ok(o.command('board').ok);hold(o,43);assert.equal(o.role(),'driver');return o;};
const drive=(o,z)=>{
 const v=o.s.main;
 for(let k=0;k<288;k++){
  const dz=z-v.z;
  if(Math.abs(dz)<.065&&Math.abs(v.speed)<.13)break;
  press(o,{forward:Math.max(-1,Math.min(1,dz*1.6)),brake:Math.abs(dz)<.06});
 }
 hold(o,10,{brake:true});
 assert.ok(Math.abs(v.z-z)<.1,'stalled at '+v.z+' aiming for '+z);
};
const lift=o=>{press(o,{closeL:true,closeR:true});hold(o,30);hold(o,12,{liftL:1,liftR:1});hold(o,6);};
const park=o=>{hold(o,21,{liftL:-1,liftR:-1});press(o,{openL:true,openR:true});hold(o,20);};
function convoy(o){
 lift(o);assert.equal(o.loader.arms.mass(),650);
 drive(o,3.47);park(o);assert.deepEqual(o.loader.delivered(),['A','B']);
 drive(o,6.73);lift(o);assert.equal(o.loader.arms.mass(),1720);
 drive(o,10.3);park(o);assert.equal(o.loader.workStep(),'gate');
 drive(o,12.88);press(o,{shove:true});hold(o,62);assert.equal(o.loader.s.gate,1);
 return o;
}

test('The three chassis expose ten mountable fittings, shared paid stock and four paint jobs',()=>{
 let wallet=3000,busy=false;
 const bench=createLoaderBench(null,{pay:n=>{wallet-=n;return true;},blocked:()=>busy});
 assert.equal(LOADER_PARTS.length,10);assert.equal(LOADER_PAINTS.length,4);
 for(const p of LOADER_PARTS){
  const before=wallet;
  for(const base of LOADER_BASES){
   const f=bench.fit(base,p.socket,p.id);
   assert.equal(f.ok,p.bases.includes(base));
   if(!f.ok)continue;
   assert.equal(bench.read(base)[p.socket],p.id);
   assert.ok(bench.fit(base,p.socket).ok);
   assert.ok(bench.fit(base,p.socket,p.id).ok);
  }
  assert.equal(before-wallet,p.cost);
  assert.throws(()=>{bench.read(p.bases[0])[p.socket]='bad';});
 }
 for(const p of LOADER_PAINTS){assert.ok(bench.fit(7,'paint',p.id).ok);assert.equal(bench.read(7).paint,p.id);}
 assert.equal(bench.fit(7,'pump','jet').reason,'clash');assert.equal(bench.fit(7,'guard','__proto__').reason,'clash');
 busy=true;assert.equal(bench.fit(7,'paint','port').reason,'busy');
 const cp=bench.checkpoint(),loaded=createLoaderBench(cp);
 assert.deepEqual(loaded.read(7),bench.read(7));assert.equal(loaded.fit(7,'tool','jet').cost,0);
 cp.slots[7].tool='mesh';assert.throws(()=>createLoaderBench(cp),/kit/);
 assert.ok(loaderStats(7,{pump:'torque'}).capacity>loaderStats(7,{}).capacity);
 assert.equal(createLoaderBench().fit(7,'tool','jet').reason,'funds');
});
test('Every registered loader can walk up, board, take two independent loads and resume on the same lugs',()=>{
 const list=MOTORS.filter(m=>m.shape==='loader');assert.equal(list.length,24);
 for(const card of list){
  const o=board(play({sensor:'echo',pump:'torque'},card.id));
  const arm=o.loader.arms;assert.ok(o.loader.sensor().readings.every(q=>q.target&&q.closest));
  press(o,{closeL:true});hold(o,38);
  assert.equal(arm.mass(),260,card.id);assert.equal(arm.s.r.jaw,1);
  press(o,{closeR:true});hold(o,42);
  assert.equal(arm.mass(),650);
  assert.equal(o.command('leave').reason,'busy');assert.equal(o.command('go').reason,'busy');
  const again=restore(o);assert.deepEqual(again.loader.checkpoint(),o.loader.checkpoint());
  hold(again,18,{liftR:1});assert.ok(again.loader.arms.pose('r').y>arm.pose('r').y+.18);
  assert.equal(again.loader.arms.pose('l').y,arm.pose('l').y);
  press(again,{openR:true});assert.equal(again.loader.arms.mass(),260);
  hold(again,16);assert.equal(again.loader.s.items[1].y,0);assert.ok(again.loader.s.items[1].hp<=100);
 }
});
test('Alternating, simultaneous and braced blows wind up, hit once and recover through a saved pose',()=>{
 const events=[],counts=new Map();
 const world={hit:(side,a)=>{
  if(a.hits.length)return [];
  counts.set(a.kind,(counts.get(a.kind)??0)+1);return ['frame'];
 }};
 let arms=createLoaderArms({emit:(...e)=>events.push(e),world});
 const tick=(n,i={})=>{for(let k=0;k<n;k++)arms.step(.02,i);};
 for(const k of ['L','R','L']){
  tick(1,{['hit'+k]:true});tick(24);
 }
 assert.deepEqual(events.filter(e=>e[0]==='punch').map(e=>e[1].kind),['jab','cross','hook']);
 assert.deepEqual([...counts.values()],[1,1,1]);tick(45);tick(1,{hitL:true,hitR:true});
 assert.equal(arms.s.l.attack.kind,'press');assert.equal(arms.s.r.attack.kind,'press');assert.ok(!counts.has('press'));
 const cp=arms.checkpoint();tick(6);assert.ok(arms.s.l.extension<0);
 arms=createLoaderArms({world},cp);tick(70);assert.equal(counts.get('press'),2);assert.ok(!arms.busy);
 tick(1,{shove:true});tick(1);arms.interrupt('halt');tick(60);assert.ok(!counts.has('push'));
 assert.ok(!arms.busy);
});
test('The arms respect limits and a solid surface blocks an arm independently',()=>{
 const arms=createLoaderArms({world:{obstruct:(k,p)=>k==='r'&&p.y>2?'lintel':null}});
 for(let i=0;i<86;i++)arms.step(.04,{liftL:1,liftR:1});
 assert.ok(arms.s.r.blocked);assert.equal(arms.s.l.tilt,ARM.high);assert.ok(arms.pose('r').y<=2);
 for(let i=0;i<96;i++)arms.step(.04,{liftL:-1,liftR:-1});
 assert.equal(arms.s.r.tilt,ARM.low);assert.equal(arms.s.l.tilt,ARM.low);assert.ok(!arms.s.r.blocked);
 assert.ok(!reachFor('l',{x:0,y:8,z:1}));
 const cp=arms.checkpoint();cp.r.slide=Infinity;assert.throws(()=>createLoaderArms({},cp),/checkpoint/);
});

test('The two-hand pick waits, both actuators move under load, an arm failure drops one shared load exactly once',()=>{
 const o=board(play()),Y=o.loader;
 lift(o);drive(o,3.47);park(o);drive(o,6.73);
 press(o,{closeR:true});hold(o,29,{liftR:1});
 assert.equal(Y.arms.mass(),0);assert.ok(Y.arms.s.r.job.pair);
 press(o,{closeL:true});hold(o,35);
 assert.equal(Y.arms.mass(),1720);
 hold(o,27,{liftL:1});const before=Y.s.items[2].y;
 assert.ok(before>.22);assert.ok(Math.abs(Y.arms.pose('l').y-Y.arms.pose('r').y)<.003);
 const b=restore(o);b.s.main.systems.port=0;b.drain();hold(b,26);
 assert.equal(b.loader.arms.mass(),0);assert.equal(b.loader.s.items[2].y,0);
 assert.equal(b.drain().filter(e=>e.action==='released').length,1);
 assert.equal(b.loader.sensor().readings[0].fault,true);
 assert.ok(b.command('patch').ok);press(b);assert.ok(!b.loader.arms.s.l.fault);
});
test('A fourth load needs torque, and the two forks and mounted load cannot drive through an obstacle',()=>{
 for(const boosted of [false,true]){
  const o=board(play(boosted?{pump:'torque'}:{})),v=o.s.main,Y=o.loader;
  Object.assign(v,{x:5.25,z:6.73});lift(o);
  if(!boosted){assert.ok(!Y.arms.mass());assert.ok(o.drain().some(e=>e.action==='overload'));continue;}
  assert.equal(Y.arms.mass(),2410);
  o.chart.boxes.push({id:'sill',min:[3,.1,10],max:[8,3,10.4]});
  hold(o,65,{forward:1});
  assert.ok(v.z<8.1&&v.z>6.75);
  const crate=Y.s.items[3];assert.ok(crate.z+crate.d/2<=10.01);
  assert.ok(o.drain().some(e=>e.action==='braced'));
 }
});
test('A single real route with cargo, raised gate, damage and melee survives checkpoints and has an exit',()=>{
 const o=convoy(board(play({sensor:'sentry-eye'})));
 assert.equal(o.loader.sensor().radar.length,3);drive(o,16.05);
 const b=restore(o);hold(b,240,{hitL:true,hitR:true});
 assert.equal(b.loader.workStep(),'complete');assert.equal(b.loader.sensor().radar.length,0);
 assert.ok(b.loader.report().hits>=5);assert.ok(b.s.main.hp<P5000.hull);
 hold(b,47);drive(b,7.4);assert.ok(b.command('leave').ok);hold(b,60);
 assert.equal(b.available.foot,true);assert.ok(b.report().ok);
 assert.deepEqual(b.report().loader.delivered,['A','B','C']);assert.ok(b.report().loader.done);
});
test('A drone can be held, carried and thrown. It cannot strike while clamped',()=>{
 const o=convoy(board(play())),Y=o.loader,v=o.s.main;
 const t=Y.s.items[4];Object.assign(t,{x:v.x+.66,z:v.z+1.72,y:0,stun:3,vx:0,vz:0});
 // Put the exercise actor on the operator side of the open gate. Keep other drones clear.
 for(const d of Y.s.items.slice(5))d.stun=8;
 press(o,{closeL:true});hold(o,34);assert.equal(t.held,'l');
 const hp=v.hp;hold(o,20,{liftL:1});assert.equal(v.hp,hp);assert.ok(t.y>0);
 const start=t.z;press(o,{shove:true});assert.equal(t.held,null);hold(o,27);
 assert.ok(t.z>start+.3||!t.hp);
 assert.ok(t.hp<125);assert.ok(t.stun>0);
});
test('The detachable torch uses its own cartridge, clips against walls, cuts out hot and stays depleted',()=>{
 const bare=board(play());hold(bare,15,{tool:true});assert.equal(bare.loader.jet,null);
 const o=board(play({tool:'jet',light:'flood',sensor:'echo'})),Y=o.loader,s=Y.s;
 const before=o.field.arsenal.checkpoint();
 o.chart.boxes.push({id:'test-partition',min:[-2,0,2.4],max:[2,3.8,2.55]});
 assert.equal(Y.light,'flood');o.command('lights');assert.equal(Y.light,null);
 hold(o,12,{tool:true});
 assert.ok(Y.jet.wall);assert.ok(Math.abs(Y.jet.end[2]-2.4)<.001);assert.ok(s.gas<100);
 const b=restore(o);assert.equal(b.loader.s.gas,s.gas);
 hold(b,80,{tool:true});assert.ok(b.loader.s.hot);assert.equal(b.loader.jet,null);
 assert.deepEqual(b.field.arsenal.checkpoint(),before);
 hold(b,133);assert.ok(!b.loader.s.hot);
 b.s.main.systems.starboard=0;press(b,{tool:true});assert.equal(b.loader.jet,null);
 b.s.main.systems.sensors=0;b.command('lights');assert.equal(b.loader.light,null);assert.ok(!b.loader.sensor().online);
});
test('A save cannot invent grip links, move a fitting during deployment or duplicate consumables',()=>{
 const o=board(play({tool:'jet'}));lift(o);
 for(const edit of [r=>r.loader.yard.items[0].held=null,r=>r.loader.yard.items[0].mass=2,r=>r.loader.arms.l.job.id='D',
  r=>r.loader.yard.gas=92,r=>r.loader.arms.l.tilt=4,r=>r.loader.yard.items[1].y=NaN,r=>r.loader.fit={tool:'echo'}]){
  const a=o.checkpoint();edit(a);assert.throws(()=>createPatrol({trial:true},a),/loader|loading/);
 }
 assert.throws(()=>createPatrol({trial:true,loaderFit:{}},o.checkpoint()),/loader/);
});
test('A world pays for each transfer and qualification only once and keeps tool use and damage by serial number',()=>{
 let c=createCareer();
 const bench=c.duty.bench,req=c.state.wallet.req;
 for(const [k,id] of [['paint','port'],['tool','jet'],['sensor','echo'],['light','spot']])assert.ok(bench.fit(7,k,id).ok);
 assert.equal(c.state.wallet.req,req-16-62-24-29);
 const route=()=>{
  const a=c.duty.launch(P5000.id,{worksite:true});assert.ok(a.ok);
  const live=board(a.patrol);
  assert.equal(c.duty.bench.fit(7,'pump','torque').reason,'busy');
  assert.equal(live.loader.light,'spot');assert.equal(live.loader.arms.fit.paint,'port');
  hold(live,5,{tool:true});convoy(live);
  c=createCareer({},JSON.parse(JSON.stringify(c.save())));const o=c.duty.resume();
  assert.ok(o.loader.s.gas<100);drive(o,16.05);hold(o,251,{hitL:true,hitR:true});hold(o,40);
  assert.ok(o.loader.report().done);drive(o,6.15);assert.ok(o.command('leave').ok);
  hold(o,50);const ok=c.duty.finish(false);assert.ok(ok.ok);
  assert.ok(!c.duty.finish(false).ok);return ok;
 };
 const first=route();assert.equal(first.loads,3);assert.equal(first.clearance,1);assert.equal(first.req,48);
 const service=c.duty.offer(P5000.id);assert.ok(service.unit.hp<P5000.hull&&service.unit.cartridge<100&&service.service>0);
 assert.ok(c.duty.service(P5000.id).ok);assert.equal(c.duty.offer(P5000.id).unit.cartridge,100);
 const again=route();assert.equal(again.req,0);assert.equal(again.loads,0);assert.equal(again.clearance,0);
});
test('Keyboard assignments swap without losing movement. Standard controllers can select a single arm',()=>{
 const opt={};assert.equal(LOADER_KEYS.length,14);
 assert.equal(rebindLoader(opt,'closeL','KeyW'),false);
 assert.ok(rebindLoader(opt,'closeL','KeyR'));assert.equal(loaderCodes(opt).get('closeR'),'KeyQ');
 const key=(...keys)=>loaderInput({},opt,{down:k=>keys.includes(k),hit:k=>keys.includes(k),P:k=>keys.includes(k),H:k=>keys.includes(k)});
 const a=key('KeyQ','KeyU','KeyK','Mouse0');assert.ok(a.closeR&&!a.closeL&&a.hitL&&!a.hitR);
 assert.deepEqual([a.liftL,a.liftR],[1,-1]);
 const b=key(4,5,12,15,7);assert.ok(b.gripL&&b.gripR&&b.hitR&&!b.hitL);assert.deepEqual([b.liftL,b.liftR],[0,1]);
 assert.ok(key('ld-gripL').gripL);assert.equal(key('ld-upR').liftR,1);
});

test('The two lugs stay aligned through an oblique approach, a turn, a lift and a reload',()=>{
 for(const yaw of [-.11,-.06,.08,.105]){
  let o=board(play());
  const v=o.s.main;v.z=6.7;v.x=-Math.sin(yaw)*1.72+.072;v.yaw=yaw;
  press(o,{closeL:true});hold(o,4);
  press(o,{closeR:true});hold(o,32);
  assert.equal(o.loader.arms.mass(),1720,'oblique pick '+yaw);
  for(let n=0;n<40;n++){
   if(n===18)o=restore(o);
   press(o,{liftL:n<20?1:0,side:-.68,forward:.4});
   const t=o.loader.s.items[2],body=o.s.main;
   for(const [side,h] of [['l',ARM.x],['r',-ARM.x]]){
    const p=o.loader.arms.pose(side);
    const x=body.x+p.x*Math.cos(body.yaw)+p.z*Math.sin(body.yaw);
    const z=body.z-p.x*Math.sin(body.yaw)+p.z*Math.cos(body.yaw);
    const delta=Math.hypot(x-t.x-h*Math.cos(t.yaw),z-t.z+h*Math.sin(t.yaw),p.y+body.y-t.y-1.41);
    assert.ok(delta<.003,'lug '+side+' error '+delta);
   }
  }
 }
});
test('Releasing a held strike does not leave a phantom second strike queued',()=>{
 let blows=0;
 const arms=createLoaderArms({emit:e=>{if(e==='punch')blows++;}});
 for(let n=0;n<90;n++)arms.step(.02,{hitR:n<34});
 assert.equal(blows,1);
 for(let n=0;n<100;n++)arms.step(.02,{hitR:n===0||n===29});
 assert.equal(blows,3,'a separate, late fresh tap is buffered');
});
