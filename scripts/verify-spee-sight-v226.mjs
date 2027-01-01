import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/spee/core/armory.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
import {createSight,HMS_RULES,scanSight} from '../src/spee/game/helmet-sight.mjs';
import {MEDPODS} from '../src/spee/game/medpod.mjs';
import {projection,bridgeHeading} from '../tools/spee-preview/sight-overlay.mjs';

const m56='m56_smartgun';
const issued={parts:{head:'headset',eyes:'eyepiece'}};
const kit=(id=m56,wear=issued)=>rangeOptions(loanGun(id,null,{crossover:true}),wear);
const run=(o,n=10)=>{for(let i=0;i<n;i++)o.step(.04);return o;};
const fire=o=>{o.step(.01,{fire:true,aim:true});return o.drain().find(e=>e.type==='shot');};
const load=c=>createCareer({},JSON.parse(JSON.stringify(c.save())));

test('All nine compatible smartguns can track, including on the very last round',()=>{
 const list=ARMORY.filter(p=>p.smart);assert.equal(list.length,9);
 for(const p of list){
  const opts=kit(p.id);opts.arsenal.loaded[p.id]=1;
  const o=run(createFieldOperation(opts)),s=o.smartgun;
  assert.equal(s.phase,'locked',p.id);assert.equal(s.rounds,1);
  assert.equal(s.targetId,'e5');assert.equal(s.target.y,1.29);
  assert.ok(Math.abs(o.smartgunAim().yaw)>.04);
  const event=fire(o);
  assert.ok(event.hit&&event.target,p.id);assert.ok(Math.abs(event.end[2]-s.target.z)<.025,p.id);
  assert.equal(o.smartgun.phase,'empty');assert.equal(o.smartgun.target,null);
  assert.equal(o.smartgun.reserve,s.reserve);assert.equal(o.arsenal.rounds(),0);
  o.step(.02,{reload:true});assert.equal(o.smartgun.phase,'reloading');
  run(o,160);assert.equal(o.arsenal.rounds(),s.capacity);assert.equal(o.smartgun.reserve,s.reserve-s.capacity);
 }
});
test('A stationary plate in front hides a moving plate and intercepts the unaided shot',()=>{
 const o=run(createFieldOperation(kit())),e=o.enemies[4],front=o.enemies[1],x=e.x;
 assert.equal(o.smartgun.targetId,e.id);assert.equal(front.trackerSpeed,0);
 e.x=0;assert.equal(o.smartgun.contacts.some(c=>c.id===e.id),false);
 front.hp=0;assert.ok(o.smartgun.contacts.some(c=>c.id===e.id));
 e.x=x;front.hp=60;
 assert.equal(o.smartgun.targetId,e.id);
 // Turning through a wall, a standing squad member or a civilian also breaks lock immediately.
 const at={x:x/3,y:0,z:o.player.z+(e.z-o.player.z)/3,hp:100};
 for(const people of [o.mates,o.civilians]){
  people.push(at);assert.ok(!o.smartgun.contacts.some(c=>c.id===e.id));
  at.down=1;assert.equal(o.smartgun.targetId,e.id);delete at.down;people.pop();
 }
 o.site.boxes.push({id:'sight-test',min:[-4,0,10],max:[4,3,11],mat:'wall'});
 assert.ok(!o.smartgun.contacts.some(c=>c.id===e.id));
 o.site.boxes.pop();
 o.step(.01,{smartgunMode:true});const q=fire(o);assert.ok(q.hit);assert.ok(Math.abs(q.end[2]-front.z)<.02);
 assert.ok(front.hp<60);assert.equal(e.hp,60);
});
test('The optic belongs to the kit. Manual fire, tracker, inspection and draw break assistance',()=>{
 for(const parts of [{},{head:'bandana'},{eyes:'eyepiece'},{head:'m10',eyes:'irsight'},{head:'m10',eyes:'eyepiece'}]){
  const o=run(createFieldOperation(kit(m56,{parts})));
  assert.equal(o.smartgun.link,'absent');assert.deepEqual(o.smartgun.contacts,[]);assert.ok(fire(o).hit);
 }
 const o=run(createFieldOperation(kit()));assert.equal(o.smartgun.phase,'locked');
 o.step(.01,{smartgunMode:true});assert.equal(o.smartgun.phase,'manual');assert.equal(o.smartgun.target,null);
 assert.ok(o.smartgun.contacts.length>0);assert.equal(o.smartgunAim().yaw,o.player.yaw);
 const saved=o.checkpoint(),b=createFieldOperation({...kit(),resume:saved});
 assert.equal(b.smartgun.mode,'manual');b.step(.01,{smartgunMode:true});
 assert.ok(b.smartgun.progress<.15);
 for(const input of [{tracker:true},{inspect:true},{holster:true}]){
  const q=run(createFieldOperation(kit()));q.step(.03,input);
  assert.equal(q.smartgun.phase,'unavailable');assert.deepEqual(q.smartgun.contacts,[]);
 }
 assert.ok(o.switchWeapon('m4a3_service_pistol'));run(o,40);
 assert.equal(o.smartgun.equipped,false);assert.equal(o.hms,true);
});
test('Acquisition and peripheral sweep obey separate cones, view direction, motion, and sensor range',()=>{
 const player={x:0,y:0,z:0,pitch:0,yaw:0};
 const moving=(yaw,i)=>({x:10*Math.sin(yaw),mid:1.6,z:10*Math.cos(yaw),id:i,hp:50,trackerSpeed:.27});
 const enemies=[.4,.28,.3,.16,.29,.26,.23,.55].map(moving);
 const scan=trained=>scanSight({player,enemies,range:20,motion:.12,peripheral:true,trained,blocked:()=>false});
 assert.equal(scan(false).target,null);const s=scan(true);assert.equal(s.target.id,3);assert.equal(s.contacts.length,6);
 assert.deepEqual(s.contacts.map(q=>q.id),[3,6,5,1,4,2]);
 for(const flag of [{trackerSpeed:.12},{hp:0},{hidden:true},{gone:true},{surrendered:true},{cloak:.9},{z:21}]){
  Object.assign(enemies[3],flag);assert.equal(scan(true).target,null);enemies[3]=moving(.16,3);
 }
 player.yaw=Math.PI;assert.equal(scan(true).contacts.length,0);
 assert.equal(bridgeHeading(-Math.PI/2),270);assert.equal(bridgeHeading(2*Math.PI),0);
 assert.equal(projection({x:0,y:0,z:2},400,300),null);
 assert.deepEqual(projection({x:.5,y:.5,z:.7},400,300),{x:300,y:75});
});
test('A floating acid hit to the head interrupts the real operation, survives resume and allows emergency firing',()=>{
 const opts={...kit(),seed:8},o=createFieldOperation(opts);o.site.zeroG=true;
 // A headset holds the HMS but leaves the face without a hard shell.
 assert.equal(o.protection.parts.head,'headset');assert.equal(o.protection.hp('head'),null);
 o.pools.push({float:true,x:o.player.x,y:1,z:o.player.z,r:.2,until:20,vx:0,vy:0,vz:0});
 o.step(.03);const events=o.drain();
 assert.equal(events.find(q=>q.type==='hurt').zone,'head');assert.ok(events.some(q=>q.reason==='sight'));
 assert.equal(o.sight.state,'blackout');assert.equal(events.find(q=>q.type==='hurt').amount,9);assert.equal(o.result().sightIntegrity,82);
 const b=createFieldOperation({...opts,resume:JSON.parse(JSON.stringify(o.checkpoint()))});
 assert.deepEqual(o.sight,b.sight);assert.equal(b.hms,false);assert.ok(fire(b));assert.equal(b.arsenal.rounds(),499);
 run(b,10);assert.equal(b.hms,false);run(b,2);assert.ok(b.hms);assert.equal(b.smartgun.integrity,82);assert.ok(b.smartgun.progress<1);
 assert.ok(b.drain().some(q=>q.type==='sight'&&q.state==='online'));
});
test('Integrity limits, latency, outage recovery and invalid snapshots',()=>{
 const q=createSight({equipped:true});
 for(const hit of [['head',4],['arm',50],['head',NaN],['head',Infinity]])assert.equal(q.impact(...hit),false);
 assert.equal(q.acquisition,HMS_RULES.acquire);assert.ok(q.impact('head',30,'acid_burn'));assert.ok(!q.online());
 assert.ok(q.step(2));assert.equal(q.status(),'weak');assert.ok(q.acquisition>.3);
 assert.ok(q.impact('head',1000));assert.equal(q.status(),'broken');assert.ok(!q.step(10));assert.equal(q.integrity,0);
 for(const v of [{version:9},{integrity:-1},{integrity:102},{blackout:4},{blackout:NaN},{equipped:0}]){
  assert.throws(()=>createSight({saved:{...q.checkpoint(),...v}}),/checkpoint/);
 }
 const a=kit();a.perks.sightIntegrity=0;
 const broken=run(createFieldOperation(a));assert.equal(broken.smartgun.link,'broken');assert.ok(fire(broken));
});
test('Only field damage reaches the ship. A broken optic needs one paid service before medpod use',()=>{
 const c=createCareer();for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
 assert.ok(c.wearRole('smartgunner').ok);
 const m=c.missions().find(q=>q.mission.kind==='main'&&q.available&&!q.done).mission;
 assert.ok(c.accept(m.id).ok);
 const o=createFieldOperation(c.fieldOptions());c.recordCheckpoint(o.checkpoint());
 assert.equal(c.serviceSight().reason,'deployed');
 c.finish({...o.result(),sightIntegrity:0});
 const b=load(c);assert.deepEqual(b.sight,{integrity:0,cost:18,equipped:true});
 const berth=MEDPODS.pod,visit=()=>b.pods.begin('pod',{x:berth.x,z:berth.z+1.6,yaw:Math.PI,pitch:-.5});
 assert.ok(visit().ok);assert.equal(b.pods.visor,null);b.pods.release();b.pods.step(2);
 const req=b.state.wallet.req;assert.equal(b.serviceSight().cost,18);
 assert.ok(!b.serviceSight().ok);assert.equal(b.state.wallet.req,req-18);assert.equal(load(b).sight.integrity,100);
 assert.ok(visit().ok);assert.equal(b.pods.visor,'HMS');b.pods.release();b.pods.step(2);
 const legacy=b.save();delete legacy.sightIntegrity;assert.equal(createCareer({},legacy).sight.integrity,100);
 assert.throws(()=>createCareer({},{...legacy,sightIntegrity:-30}),/HMS/);
});
