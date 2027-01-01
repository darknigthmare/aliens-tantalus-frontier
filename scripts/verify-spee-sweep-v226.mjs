import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMotionSweep,stormStrength} from '../src/spee/game/motion-sweep.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createInstruments} from '../src/spee/game/instruments.mjs';
import {trackerProjection} from '../src/spee/rendering/tracker-view.mjs';

function room(install={}){
 const site={doors:[],boxes:[],indoor:true,height:3.4,ground:()=>0,...install};
 const player={x:0,y:0,z:0,yaw:0,tracker:true};
 const gun={trackerCharge:100,drainTacticalBattery(_id,cost){this.trackerCharge-=cost;return {ok:this.trackerCharge>0};}};
 const o={site,player,gun,enemies:[],pools:[],civilians:[],mates:[],t:0,powered:true,noise:0,reach:30,events:[]};
 const q=createMotionSweep({...o,time:()=>o.t,air:()=>o.powered,range:()=>o.reach,emi:()=>o.noise,emit:(...a)=>o.events.push(a)});
 return Object.assign(o,q,{tick(t){o.t=t;q.step(.025);return q.read();}});
}
const target=(x,z,v=.16)=>({x,y:0,z,hp:3,trackerSpeed:v});

test('Allies, enemies and civilians give identical anonymous returns in the forward half-space only',()=>{
 const b=room(),p=b.player;
 for(const a of [b.mates,b.enemies,b.civilians]){
  a.push(target(3,4),target(-3,-4),target(0,8,.15),target(0,9,.001),target(1,31,8));
  for(const key of ['gone','safe','hidden','aboard'])a.push({...target(5,1),[key]:true});
  assert.deepEqual(b.read().contacts,[{x:3,z:4,d:5}]);
  assert.equal(b.read().bearing,'left');
  p.yaw=Math.PI;assert.deepEqual(b.read().contacts,[{x:-3,z:-4,d:5}]);p.yaw=0;
  a.length=0;
 }
 b.mates.push(target(9,0),target(-3,0));
 assert.equal(b.read().contacts.length,2);
 assert.equal(b.read().bearing,'right');assert.equal(b.read().nearestM,3);
 const [near,far]=trackerProjection(b.read().contacts,0);
 assert.ok(near.x>0&&far.x<0);
 b.gun.trackerCharge=0;assert.equal(b.read().contacts.length,0);
});
test('Steel bulkheads reduce range, open paths and a fitted signal booster recover it',()=>{
 const a=room({doors:[{x:0,z:9,axis:'z',width:2.4,open:0}]});
 a.enemies.push(target(0,21));assert.equal(a.read().contacts.length,0);
 a.enemies[0].z=19;assert.equal(a.read().nearestM,19);
 a.enemies[0].z=21;a.reach=36;assert.equal(a.read().nearestM,21);
 a.enemies[0].z=34;a.site.doors[0].open=1;
 assert.equal(a.read().nearestM,34);
 a.site.boxes.push({min:[-2,0,20],max:[2,3.4,20.23]});assert.equal(a.read().nearestM,null);
 a.site.indoor=false;assert.equal(a.read().nearestM,34);
});
test('Moving leaves and spinning fan blades return a signal only for the duration of their motion',()=>{
 const d={x:0,z:8,axis:'z',width:2.4,open:0},q=room({doors:[d],vents:[{x:0,z:4}]});
 const f=q.gear[0];assert.equal(f.kind,'fan');
 assert.equal(q.tick(.1).contacts.length,1);const a=f.angle;
 q.powered=false;assert.equal(q.tick(.2).contacts.length,0);assert.equal(f.angle,a);
 d.open=.2;assert.equal(q.tick(.3).contacts.length,1);assert.equal(q.tick(.4).contacts.length,0);
 d.open=.1;assert.equal(q.tick(.5).contacts.length,1);
 d.open=.1;assert.equal(q.tick(.6).contacts.length,0);
 q.powered=true;assert.equal(q.tick(4).contacts.length,0);assert.equal(q.tick(9).contacts.length,1);
});
test('Vent, falling condensate and airless drifting fragments use the same positions as the rendered equipment',()=>{
 const b=room({props:[{kind:'pipes',x:-3,z:4}]});
 assert.equal(b.tick(.13).contacts.length,1);
 let m=b.gear.find(m=>m.kind==='mist');assert.equal(b.read().contacts[0].z,m.z);
 assert.ok(m.y>m.base.y&&m.speed>1);assert.equal(b.tick(.81).contacts.length,0);
 assert.equal(b.tick(4.81).contacts.length,1);
 m=b.gear.find(m=>m.kind==='drop');assert.equal(b.read().contacts[0].z,m.z);
 assert.ok(Math.abs(m.y-m.base.y+4.905*m.age**2)<1e-8);
 assert.equal(b.tick(5.25).contacts.length,0);
 assert.deepEqual(b.events.map(([k,a])=>[k,a.mist]),[['fixtureSound',true],['fixtureSound',false]]);
 b.site.airless=true;assert.equal(b.tick(11).contacts.length,0);
 const d=room({rooms:[{x:0,z:10}],zeroG:true,airless:true});
 const f=d.gear[0];
 for(let i=0;i<100;i++){
  const q=d.tick(i*.1);assert.equal(q.contacts[0].x,f.x);assert.equal(q.contacts[0].z,f.z);
 }
 d.pools.push({float:true,x:1,y:0,z:1,vx:0,vy:.23,vz:0});
 assert.equal(d.read().contacts.length,2);
 d.pools[0].float=false;d.site.zeroG=false;
 for(let i=0;i<100;i++)d.tick(11+i*.025);
 assert.equal(d.read().contacts.length,0);assert.equal(f.y,.04);
});
test('Interference suppresses range then the entire signal. An active return alone generates a sound audible to AI',()=>{
 const a=room(),sounds=[],signals=[];
 const rig=createInstruments({...a,mission:{id:'range'},pulse:a.read,emit:(k,e)=>signals.push([k,e]),makeNoise:(...q)=>sounds.push(q)});
 const run=n=>{for(let i=0;i<n;i++)rig.step(.05);};
 run(20);assert.equal(sounds.length,0);assert.equal(signals.length,0);
 a.enemies.push(target(0,-7));run(20);assert.equal(sounds.length,0);
 a.enemies[0].z=24;const long=a.read().pingIntervalMs;
 a.enemies[0].z=4;assert.ok(a.read().pingIntervalMs<long);
 run(20);assert.ok(sounds.length>=2);assert.deepEqual(sounds[0],[0,0,5.75]);
 assert.equal(signals[0][0],'trackerPing');assert.equal(signals[0][1].bearing,'center');
 a.noise=.47;assert.equal(a.read().nearestM,null);assert.ok(a.read().contacts.length&&a.read().pingIntervalMs);
 a.noise=.86;assert.equal(a.read().contacts.length,0);
 const n=sounds.length;run(30);assert.equal(sounds.length,n);
 assert.equal(signals.at(-1)[1].interval,null);
 a.noise=0;a.site.airless=true;run(20);assert.equal(sounds.length,n);assert.ok(signals.at(-1)[1].interval);
 const charge=a.gun.trackerCharge;a.player.tracker=false;run(30);assert.equal(a.gun.trackerCharge,charge);
 assert.ok(stormStrength(a.site,1,true)>=.75);assert.equal(stormStrength(a.site,7,true),0);
});
test('A real operation displays a contact from a moving enemy and never restores a travel delta on resume',()=>{
 const mission=missionById('ch02-silent-colony');
 const op=createFieldOperation({mission,seed:7}),e=op.enemies.find(q=>!q.hidden);
 for(const q of op.enemies)q.hp=0;
 const p=op.player;
 Object.assign(e,{hp:130,x:p.x,z:p.z+3,y:p.y,surrendered:false,awake:true,visible:true,spot:999,think:10,cool:10,attack:0});
 op.step(.05,{tracker:true,yaw:0});
 assert.ok(e.trackerSpeed>.15);assert.equal(op.sensor.bearing,'center');
 assert.ok(op.sensor.nearestM<=3.1);assert.equal(op.movers.filter(v=>v.kind==='fan').length,5);
 const before=op.arsenal.trackerCharge;
 for(let i=0;i<11;i++)op.step(.04,{});
 assert.ok(before>op.arsenal.trackerCharge);
 const resume=structuredClone(op.checkpoint());
 const next=createFieldOperation({mission,resume});
 assert.equal(next.arsenal.trackerCharge,op.arsenal.trackerCharge);
 assert.equal(next.tracker().length,0);assert.equal(next.player.tracker,false);
});

import {ARMORY} from '../src/spee/core/armory.mjs';
import {trackerSidearm,TRACKER} from '../src/spee/game/offhand.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
const drill=id=>createFieldOperation(rangeOptions(loanGun(id,{}, {crossover:true}),{}));
const wait=(o,n)=>{for(let i=0;i<n;i++)o.step(.04,{});};

test('Light pistols retain an active M314. Heavy and paired weapons must lower it before firing',()=>{
 const list=ARMORY.filter(p=>trackerSidearm(p)||['Pistol','Revolver'].includes(p.role)||[1,5,6].includes(p.base));
 let dual=0;
 for(const p of list){
  const o=drill(p.id),a=o.arsenal,initial=a.rounds();
  o.step(.03,{tracker:true});o.step(.04,{fire:true});assert.equal(a.rounds(),initial);
  if(!trackerSidearm(p)){
   assert.equal(o.player.tracker,false);assert.equal(o.presentation.aux,undefined);continue;
  }
  dual++;wait(o,14);
  assert.equal(o.presentation.id,p.id);assert.equal(o.presentation.aux,TRACKER);
  assert.equal(o.presentation.ready,true);assert.equal(o.presentation.reach,1);
  o.step(.04,{aim:true,fire:true});
  assert.equal(o.player.aiming,false);assert.ok(o.player.tracker,p.id);
  assert.ok(a.rounds()<initial,p.id);
  const c=a.trackerCharge;wait(o,20);assert.ok(a.trackerCharge<c);
  o.step(.02,{reload:true});
  assert.ok(!o.player.tracker&&o.presentation.aux);
  assert.equal(o.player.reloading,0);
  wait(o,12);assert.ok(!o.presentation.aux&&o.player.reloading>0,p.id);
  wait(o,110);assert.equal(a.rounds(),initial,p.id);
 }
 assert.equal(dual,36);
});
test('The last round, an interrupted draw and a weapon change never leave a duplicate sidearm',()=>{
 const o=drill('m41a_pulse_rifle'),a=o.arsenal;
 assert.ok(o.equip('m4a3_service_pistol'));
 while(a.rounds()>1)a.fireActiveWeapon();
 o.step(.04,{tracker:true});wait(o,13);o.step(.04,{fire:true});assert.equal(a.rounds(),0);
 wait(o,16);o.step(.04,{fire:true});assert.equal(o.player.tracker,false);
 wait(o,15);assert.ok(o.player.reloading>0);
 wait(o,115);assert.equal(a.rounds(),12);
 o.step(.04,{tracker:true});o.step(.04,{tracker:true});wait(o,11);
 assert.equal(o.presentation.aux,undefined);assert.equal(a.rounds(),12);
 o.step(.04,{tracker:true});wait(o,13);
 assert.ok(o.switchWeapon(o.availableWeapons.find(w=>w!==a.active)));wait(o,40);
 assert.equal(o.player.tracker,false);assert.equal(o.presentation.aux,undefined);
 assert.ok(a.equipped&&a.rounds('m4a3_service_pistol')===12);
});
