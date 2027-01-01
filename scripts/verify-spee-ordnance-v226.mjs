import test from 'node:test';
import assert from 'node:assert/strict';
import {writeHosts} from '../src/spee/game/field-tools.mjs';
import {loanGun} from '../src/spee/game/firing-range.mjs';
import {ARMORY,armProfile} from '../src/spee/core/armory.mjs';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {boltKind,isMine,fused,ballisticFlight} from '../src/spee/game/ordnance.mjs';

const id=n=>typeof n==='number'?ARMORY.find(p=>p.n===n).id:n;
const json=o=>JSON.parse(JSON.stringify(o));
const run=(o,t,input={})=>{for(;t>1e-8;t-=.04)o.step(Math.min(t,.04),input);};
const mission={...TRAINING[0],threat:{merc:4},objectives:[{id:'aim',type:'use',stage:'aim',fr:'Essai',en:'Trial'}]};
function lane(n,{resume,parts=[],squad=[],perks={},extra=[]}={}){
 const gun=createUscmArsenalLoadout(),key=id(n);
 for(const other of extra){gun.equipWeapon(id(other));gun.fill(id(other),4);}
 gun.equipWeapon(key);gun.fill(key,4);
 for(const part of parts)if(!gun.install(key,part,{trial:true}).ok)throw Error('Rejected '+part);
 const op=createFieldOperation({mission,seed:7,arsenal:gun.checkpoint(),resume,perks:{spread:0,...perks},squad});
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.ground=()=>0;op.site.indoor=false;op.nav.open.fill(1);
 op.site.points[0]={x:23,z:14};op.site.exit={x:-19,z:-15};
 Object.assign(op.player,{x:0,y:0,z:0,pitch:0,yaw:0});
 for(const e of op.enemies)e.hp=0;op.drain();return op;
}
const dummy=(op,i=0,x=0,z=5,opt={})=>Object.assign(op.enemies[i],{x,y:0,z,mid:1.55,hp:5000,hidden:false,surrendered:true},opt);
function wall(o,z=4){o.site.boxes.push({min:[-6,0,z],max:[6,5,z+.02]});}
function gate(o,extra={}){
 const d={id:'gate',x:0,z:1.7,width:2.5,axis:'z',mode:'auto',open:0,crank:0,held:0,welded:false,...extra};
 o.site.doors.push(d);return d;
}

const edge={grenade:true,secondary:true};
const events=(o,name)=>o.drain().filter(e=>e.type===name);

test('V226 Every profile strikes a real target, including delayed weapons and all finishes, after a serializable launch',()=>{
 let flights=0;
 for(const p of ARMORY){
  if(p.avp)assert.throws(()=>loanGun(p.id),/Unavailable/);
  const o=lane(p.id),close=['melee','shield','torch'].includes(p.kind);
  const e=dummy(o,0,0,close?1.05:5.25,{surrendered:false,stun:15});
  if(p.base===290)e.kind='joe';
  o.player.pitch=close?-.17:-.085;wall(o,8);
  o.step(.04,{fire:true,aim:true});
  if(boltKind(p)||ballisticFlight(p)){
   const cp=json(o.checkpoint()),restored=lane(p.id,{resume:cp});
   assert.deepEqual(restored.projectiles,o.projectiles,p.id);
   assert.deepEqual(restored.ordnance.bolts,o.ordnance.bolts,p.id);
   assert.equal(events(restored,'shot').length,0,p.id);flights++;
  }
  run(o,fused(p)+1.4);
  if(p.id==='proposed-predator-remote-mines'){assert.equal(e.hp,5000);o.step(.04,edge);}
  if(p.base===291){assert.equal(e.hp,5000);assert.ok(o.drain().some(q=>q.type==='blast'&&q.effect==='flash'));}
  else assert.ok(e.hp<5000,p.id);
  if(p.kind==='sentry'){assert.equal(o.arsenal.service().xp,0);assert.ok(o.turrets[0].rounds<p.magCapacity);}
  else assert.equal(o.arsenal.service().xp,12*o.player.shots,p.id);
 }
 assert.equal(flights,103);
});

test('V226 Impact positions distinguish floors, roofs and plates. Penetration stops after three or at the first wall',()=>{
 const o=lane(241);for(let i=0;i<4;i++)dummy(o,i,0,3+i*2,{range:{x:0,travel:0,index:i}});
 o.step(.03,{fire:true});
 const [s]=events(o,'shot');
 assert.equal(s.impacts.length,3);assert.deepEqual(s.impacts.map(q=>q.targetId),o.enemies.slice(0,3).map(e=>e.id));
 assert.deepEqual(s.impacts.map(q=>q.end[2]),[3,5,7]);assert.equal(o.enemies[3].hp,5000);
 assert.equal(o.arsenal.service().xp,12);
 for(const n of [9,22,162,241,242,271,308,321]){
  const o=lane(n);dummy(o,0,0,3);dummy(o,1,0,5);const behind=dummy(o,2,0,7);wall(o,5.9);
  o.step(.02,{fire:true});assert.equal(behind.hp,5000,id(n));assert.equal(events(o,'shot')[0].impacts.length,2,id(n));
 }
 for(const pitch of [-.9,.9]){
  const o=lane(1);o.player.pitch=pitch;o.site.ceilingAt=()=>3;
  o.step(.04,{fire:true});const [s]=events(o,'shot');assert.ok(s.wall);
  assert.ok(Math.abs(s.end[1]-(pitch<0?0:3))<.021);
 }
});

test('V226 Bow flight, recovery and grapple use a real surface, conserve one round and cannot pull through a new obstruction',()=>{
 for(const n of [23,24,287]){
  const o=lane(n);wall(o,5);o.step(.04,{fire:true});run(o,1.3);
  assert.equal(o.ordnance.anchors.length,1);const q=o.ordnance.anchors[0];
  assert.ok(q.z<5&&q.z>4.92);assert.equal(q.tether,n!==23);
  const cp=json(o.checkpoint()),again=lane(n,{resume:cp});
  assert.deepEqual(again.ordnance.anchors,o.ordnance.anchors);
  const stock=again.arsenal.stock();
  if(n===23){
   again.player.z=3.63;again.step(.04);assert.equal(again.player.prompt,'recoverBolt');
   again.step(.04,{usePressed:true});again.step(.04,{usePressed:true});
  }else{
   assert.equal(again.altFire.kind,'tether');run(again,1.45,{secondary:true});assert.ok(again.player.z>3.5);
   wall(o,1.55);run(o,.42,{secondary:true});assert.equal(o.player.z,0);assert.equal(o.ordnance.anchors[0].tether,false);
   assert.equal(events(o,'reel').length,0);
  }
  const log=again.drain(),pulls=log.filter(e=>e.type==='reel');
  assert.equal(!!pulls.length,n!==23);assert.ok(pulls.every(e=>e.weapon===id(n)&&e.id===q.id&&!e.rescue));
  assert.equal(again.arsenal.stock(),stock+1);assert.equal(log.filter(e=>e.type==='boltRecovered').length,1);assert.equal(again.ordnance.anchors.length,0);
 }
 const o=lane(24,{squad:['lindholm']}),m=o.mates[0];
 Object.assign(m,{x:0,y:0,z:6,down:1,hp:0});o.player.pitch=-.18;o.step(.04,{fire:true});run(o,.85);
 assert.equal(o.ordnance.anchors[0].rescue,m.id);run(o,2.4,{secondary:true});
 assert.ok(m.z<1.1&&m.down);assert.equal(o.player.z,0);assert.equal(o.ordnance.anchors.length,0);
 const pulls=events(o,'reel');assert.ok(pulls.length>0&&pulls.every(e=>e.rescue));
 run(o,.5,{forward:1});assert.equal(events(o,'reel').length,0);
});

test('V226 Discs return exactly once, cannot be thrown twice and apply only one credit while crossing two targets',()=>{
 const o=lane(27),a=dummy(o),b=dummy(o,1,0,9);wall(o,16);
 o.step(.04,{fire:true});run(o,.4);o.step(.04,{fire:true});assert.equal(o.player.shots,1);
 const again=lane(27,{resume:json(o.checkpoint())});wall(again,16);
 run(o,1.2);run(again,1.2);
 for(const op of [o,again]){
  assert.equal(events(op,'boltRecovered').length,1);assert.equal(op.ordnance.bolts.length,0);
  assert.equal(op.arsenal.service().xp,12);
 }
 assert.equal(a.hp,b.hp);assert.ok(a.hp<5000);
});

test('V226 Nets prevent movement, cold interrupts burning, containment cancels acid, ionization and Djinn setup amplify a follow-up',()=>{
 for(const n of [297,'proposed-netgun-avp2','proposed-predator-netgun']){
  const o=lane(n),e=dummy(o,0,0,4,{surrendered:false,awake:true});
  o.step(.04,{fire:true});run(o,.25);assert.ok(e.net>1);
  const pos=[e.x,e.z];run(o,1.02);assert.deepEqual([e.x,e.z],pos);assert.equal(e.attack,0);
  run(o,2.5);assert.equal(e.net,0);
 }
 const cold=lane(39),f=dummy(cold,0,0,4);f.burn={kind:'fire',rate:4,time:3};
 cold.step(.04,{fire:true});run(cold,.4);assert.ok(f.chill>0);assert.equal(f.burn,null);assert.equal(cold.ordnance.zones[0].kind,'frost');
 for(const n of [39,40]){
  const o=lane(n);wall(o,4);
  o.pools.push({x:0,z:3.75,r:.35,until:20},{x:0,z:4.15,r:.35,until:20},{x:0,z:3.75,blood:true,r:.35,until:20});
  o.step(.04,{fire:true});run(o,.4);assert.equal(o.pools.length,2);assert.ok(!o.pools.some(p=>!p.blood&&p.z<4));
  const resumed=lane(n,{resume:json(o.checkpoint())});assert.deepEqual(resumed.ordnance.zones,o.ordnance.zones);
  run(resumed,5.5);assert.equal(resumed.ordnance.zones.length,0);
 }
 const o=lane(271,{extra:[272]}),e=dummy(o);
 run(o,.55,{aim:true});o.step(.04,{aim:true,fire:true});assert.ok(e.stun>1);
 o.equip(id(272));o.player.cooldown=0;run(o,.72);const hp=e.hp;o.step(.04,{fire:true});
 assert.ok(e.ion>0);assert.ok(hp-e.hp>armProfile(id(272)).damagePerRound);
});

test('V226 Directional, EMP and remotely fired mines use arming time, orientation, occlusion and independent serials',()=>{
 const o=lane(260);wall(o,2.45);o.step(.04,{fire:true});run(o,.46);
 const q=o.projectiles[0];assert.ok(q.planted);assert.deepEqual(q.normal,[0,0,-1]);
 const cp=json(o.checkpoint());assert.deepEqual(lane(260,{resume:cp}).projectiles[0],q);
 q.normal[0]=1;assert.equal(cp.projectiles[0].normal[0],0);
 const e=dummy(o,0,0,1.7,{surrendered:false,stun:10});run(o,1.25);
 assert.equal(e.hp,5000);assert.equal(o.altFire.count,1);e.z=3.2;run(o,.14);assert.equal(e.hp,5000);
 o.site.boxes.length=0;run(o,.1);assert.ok(e.hp<5000);assert.equal(events(o,'blast').length,1);
 const t=lane(290);t.step(.04,{fire:true});run(t,1.5);
 const joe=dummy(t,0,0,4,{kind:'joe',surrendered:false}),human=dummy(t,1,0,5);
 run(t,.12);assert.ok(joe.stun>0);assert.equal(human.hp,5000);
 assert.equal(t.instruments.signal,false);assert.equal(t.ordnance.zones[0].kind,'emp');
 run(t,4.2);assert.equal(t.instruments.signal,true);
 const remote=lane('proposed-predator-remote-mines');
 remote.step(.04,{fire:true});run(remote,1.7);const foe=dummy(remote,0,0,4,{surrendered:false,stun:12});
 run(remote,.3);assert.equal(foe.hp,5000);remote.step(.04,edge);assert.ok(foe.hp<5000);
 assert.equal(events(remote,'blast').length,1);
});

test('V226 Delayed blasts persist across a save, incendiaries leave hazards, a missile rebounds once',()=>{
 for(const n of [251,285,289,291,325,326]){
  const o=lane(n);wall(o,4);o.step(.04,{fire:true});run(o,.75);
  const q=o.projectiles[0];assert.ok(q.resting||q.bounced,id(n));
  if(n===251)assert.ok(q.bounced);
  assert.equal(events(o,'blast').length,0);
  const again=lane(n,{resume:json(o.checkpoint())});const count=again.arsenal.rounds();run(again,4.3);
  const blast=events(again,'blast');assert.equal(blast.length,1);assert.equal(blast[0].weapon,id(n));
  assert.equal(again.arsenal.rounds(),count);assert.equal(again.projectiles.length,0);
 }
 for(const n of [171,286,288]){
  const o=lane(n);wall(o,4);o.step(.04,{fire:true});run(o,.42);
  assert.equal(o.ordnance.zones[0].kind,'incendiary');
  const a=dummy(o,0,0,3.8),b=dummy(o,1,0,4.2);run(o,.35);assert.ok(a.hp<5000);assert.equal(b.hp,5000);
 }
 const o=lane(324);wall(o,4);wall(o,-4);
 o.step(.04,{fire:true});run(o,.06);assert.ok(o.projectiles[0].bounced);assert.ok(o.projectiles[0].vz<0);
 run(o,.4);const log=o.drain();assert.equal(log.filter(e=>e.type==='grenadeBounce').length,1);
 assert.ok(log.some(e=>e.type==='grenadeImpact'&&e.z< -3.8));
});

test('V226 Timed devices, tethers and zones reject malformed or cross-family checkpoint data',()=>{
 const save=(n,t,withWall=true)=>{const o=lane(n);if(withWall)wall(o,2.3);o.step(.025,{fire:true});run(o,t);return json(o.checkpoint());};
 const reject=(n,cp,mutators)=>{for(const mutate of mutators){const s=json(cp);mutate(s);assert.throws(()=>lane(n,{resume:s}),/Invalid field/);}};
 reject(260,save(260,.5),[s=>s.projectiles[0].normal=[0,7,0],s=>s.projectiles[0].remote=true,s=>s.projectiles[0].yaw=NaN,s=>s.projectiles[0].resting=true]);
 reject(325,save(325,.5),[s=>s.projectiles[0].age=2,s=>s.projectiles[0].vy=1,s=>s.projectiles[0].bounced=true]);
 reject(24,save(24,.25),[s=>s.ordnance.anchors[0].weapon=id(1),s=>s.ordnance.anchors[0].rescue='stranger',s=>s.ordnance.anchors.push({...s.ordnance.anchors[0]})]);
 reject(23,save(23,.01,false),[s=>s.ordnance.bolts[0].vx=500,s=>s.ordnance.bolts[0].charge=2,s=>s.ordnance.bolts[0].returning=true,s=>s.ordnance.bolts[0].id=0]);
 reject(39,save(39,.25),[s=>s.ordnance.zones[0].radius=20,s=>s.ordnance.zones[0].ttl=500,s=>s.ordnance.zones[0].kind='acid']);
});

test('V226 Every launcher host uses the four shared grenades. Burners draw from their own physical or secondary tanks',()=>{
 for(const n of [1,173,202,212,227,308,310,312]){
  const o=lane(n),main=o.arsenal.rounds();assert.equal(o.altFire.kind,'grenade',id(n));
  wall(o,6);o.step(.04,edge);run(o,.42,{secondary:true});
  assert.equal(o.altFire.count,3);assert.equal(o.arsenal.rounds(),main);
  assert.equal(events(o,'grenadeLaunch').length,1);
 }
 for(const n of [266,313]){
  const o=lane(n),main=o.arsenal.rounds(),tank=o.altFire.count;
  run(o,.38,{secondary:true});const fired=o.player.shots;
  assert.ok(fired>=3);assert.equal(o.altFire.count,tank-fired);
  assert.equal(o.arsenal.rounds(),main);
  assert.equal(o.flameContact.weapon,n===313?id(313):id(6));
  if(n===313)assert.equal(o.flameContact.secondary,313);
  const resumed=lane(n,{resume:json(o.checkpoint())});assert.equal(resumed.altFire.count,tank-fired);
 }
 for(const n of [1,202,225,226,228,235,260,266,313]){
  const o=lane(n,{parts:['fc-safe']}),before=o.arsenal.checkpoint();
  o.step(.04,edge);run(o,.4,{secondary:true});
  assert.deepEqual(o.arsenal.checkpoint(),before);assert.equal(o.player.shots,0);assert.equal(o.projectiles.length,0);
  assert.ok(!o.drain().some(e=>['spin','shot','grenadeLaunch','smartgunMode'].includes(e.type)));
 }
 const vacant=lane(313);vacant.player.unarmed=true;vacant.step(.04,edge);run(vacant,.36,{secondary:true});
 assert.equal(vacant.player.shots,0);assert.equal(vacant.arsenal.burnerFuel,60);
});

test('V226 VP78 single and ZX-76 double conserve the shared magazine. Minigun spin and HMS switching spend no ammunition',()=>{
 for(const [n,cost,delay] of [[225,1,.22],[226,2,1.1]]){
  const o=lane(n),main=o.arsenal.rounds();o.step(.04,edge);
  const [shot]=events(o,'shot');assert.equal(shot.secondary,n);
  if(n===226)assert.equal(shot.pellets.length,16);
  assert.equal(o.player.cooldown,delay);assert.equal(o.arsenal.rounds(),main-cost);run(o,1.6,{secondary:true});
  assert.equal(o.player.shots,1);
 }
 const one=lane(226);one.arsenal.fireActiveWeapon(one.arsenal.rounds()-1);one.step(.04,edge);
 assert.equal(one.arsenal.rounds(),1);assert.equal(one.player.shots,0);
 const cold=lane(235),warm=lane(235);cold.step(.04,{fire:true});run(warm,.41,{secondary:true});
 assert.equal(warm.altFire.count,100);assert.equal(warm.player.shots,0);assert.equal(events(warm,'spin').length,1);
 warm.step(.04,{fire:true});assert.ok(warm.player.cooldown<cold.player.cooldown);
 const hms=lane(228);hms.step(.04,edge);assert.equal(hms.smartgun.mode,'manual');assert.equal(hms.player.shots,0);
 const inactive=lane(228,{perks:{hms:false}});inactive.step(.04,edge);assert.equal(inactive.smartgun.phase,'unavailable');
});

test('V226 Native bursts, selectors, shock pellets, four splinters, rotary warmup and sight charges change the first volley',()=>{
 for(const [n,parts,rounds] of [[236,[],4],[236,['fc-burst'],3],[253,['fc-burst'],3],[255,[],1],[276,[],3]]){
  const o=lane(n,{parts});run(o,1.2,{fire:true});assert.equal(o.player.shots,rounds,id(n));
 }
 const auto=lane(255,{parts:['fc-auto']});run(auto,.8,{fire:true});assert.ok(auto.player.shots>1);
 const split=lane(176);split.step(.04,{fire:true});assert.equal(events(split,'shot')[0].pellets.length,4);
 const shock=lane(209),target=dummy(shock);shock.step(.04,{fire:true});assert.ok(target.stun>0);
 const silent=lane(298),foe=dummy(silent);silent.step(.04,{fire:true});
 assert.equal(silent.player.recoil,0);assert.ok(foe.z>5&&foe.stun>0);
 for(const n of [23,166,223,259,271,273,303,323]){
  const scores=[];
  for(const delay of [0,.9]){
   const o=lane(n),e=dummy(o);run(o,delay,{aim:true});
   if(delay)assert.equal(o.weaponFocus,1,id(n));
   o.step(.04,{fire:true,aim:true});run(o,.28);scores.push(5000-e.hp);
  }
  assert.ok(scores[0]>0&&scores[0]<scores[1],id(n));
 }
});

test('V226 Tracker and pointer acquire only visible targets. The reinforced tank reduces jet angle and kick at constant fuel consumption',()=>{
 for(const n of [1,17,281,309,314]){
  for(const hide of [false,true]){
   const o=lane(n,{parts:n===1?['rail-pointer']:[]}),e=dummy(o,0,.65,22,{stun:15,surrendered:false,mid:.99});
   if(hide)wall(o,5);o.player.pitch=-.027;
   run(o,.22,{aim:true});o.step(.04,{aim:true,fire:true});
   assert.equal(o.assistedTarget,hide?null:e.id);
   if(n===1)assert.equal(e.marked>0,!hide);else assert.equal(e.hp<5000,!hide);
  }
 }
 const a=lane(6),b=lane(6,{parts:['tantalus-m240-tank']});
 for(const o of [a,b])o.step(.04,{fire:true});
 assert.equal(a.arsenal.rounds(),b.arsenal.rounds());assert.ok(b.player.recoil<a.player.recoil);
 assert.ok(b.flameContact.halfAngle<a.flameContact.halfAngle);
});

test('V226 Tools work on the aimed door only. Releasing early or losing contact never consumes a cartridge or changes the door',()=>{
 for(const [n,job,cost] of [[29,'cut',6],[30,'jack',0],[31,'breach',0],[38,'brace',3],[165,'breach',1]]){
  const o=lane(n),d=gate(o,n===30?{mode:'crank'}:{welded:n!==38}),before=o.arsenal.rounds();
  run(o,.28,{fire:true});assert.equal(o.tool.kind,job);assert.ok(o.tool.progress>0);o.step(.04);
  assert.equal(o.arsenal.rounds(),before);assert.equal(o.player.shots,0);
  run(o,.32,{fire:true});o.player.yaw=1.5;run(o,1.6,{fire:true});
  assert.equal(o.player.shots,0);assert.equal(o.arsenal.rounds(),before);
  o.step(.04);o.player.yaw=0;run(o,1.7,{fire:true});
  assert.equal(o.player.shots,1,id(n));assert.equal(o.arsenal.rounds(),before-cost,id(n));
  if(n===30)assert.equal(d.jacked,true);else assert.equal(d.welded,n===38);
  assert.equal(events(o,'tool').filter(e=>e.done).length,1);
 }
 for(const lock of [{interlocked:true},{pressureDelta:.8},{sealed:true},{pad:{granted:false}}]){
  const o=lane(165),d=gate(o,{...lock,welded:true});run(o,.8,{fire:true});
  assert.equal(o.tool,null);assert.ok(d.welded);
 }
 const blocked=lane(29),d=gate(blocked,{welded:true});wall(blocked,1);run(blocked,1.45,{fire:true});
 assert.equal(blocked.tool,null);assert.ok(d.welded);
 const safe=lane(38,{parts:['fc-safe']}),q=gate(safe);run(safe,2,{fire:true});assert.ok(!q.welded);assert.equal(safe.player.shots,0);
});

test('V226 A freed hive host stays free and keeps their exposure timer and location. A missing civilian invalidates the checkpoint',()=>{
 const gun=createUscmArsenalLoadout();gun.equipWeapon(id(32));
 const opt={mission:{...mission,env:'hive',threat:{}},seed:7,arsenal:gun.checkpoint(),squad:[]};
 const o=createFieldOperation(opt),k=o.cocoons[0];
 Object.assign(o.player,{x:k.x+Math.sin(k.yaw)*1.45,z:k.z+Math.cos(k.yaw)*1.45,y:0,yaw:k.yaw+Math.PI,pitch:-.2});
 o.step(.04);assert.equal(o.tool.kind,'free');run(o,1.3,{fire:true});
 assert.equal(k.state,'free');assert.equal(o.civilians.length,1);
 const cp=json(o.checkpoint()),again=createFieldOperation({...opt,resume:cp});
 assert.equal(again.cocoons[0].state,'free');assert.deepEqual(again.checkpoint().hiveLife,cp.hiveLife);assert.equal(again.civilians.length,1);
 // The earlier V226 tool-only export remains readable and rejects an orphan, too.
 const old={...cp,hosts:writeHosts(o.cocoons,o.civilians)};delete old.hiveLife;
 const legacy=createFieldOperation({...opt,resume:old});
 assert.deepEqual(writeHosts(legacy.cocoons,legacy.civilians),old.hosts);
 delete old.hosts[0].civilian;assert.throws(()=>createFieldOperation({...opt,resume:old}),/Invalid field host/);
 cp.hiveLife.rescued.length=0;assert.throws(()=>createFieldOperation({...opt,resume:cp}),/Invalid hive life checkpoint/);
 for(const n of [39,40]){
  const o=lane(n),egg={id:'g0',state:'closed',x:0,y:0,z:1.55,hp:20};o.eggs.push(egg);o.player.pitch=-.66;
  const stock=o.arsenal.rounds();run(o,1.55,{fire:true});
  assert.equal(o.arsenal.rounds(),stock-2);assert.equal(egg.state,'closed');assert.ok(egg.bound>0);
  assert.equal(egg.hp,20);assert.equal(o.ordnance.zones.length,1);
 }
});

test('V226 Each sentry can be recovered with its remaining rounds. The grenade variant refuses to shoot by an ally',()=>{
 for(const n of [15,306,307]){
  const o=lane(n),start=o.arsenal.rounds(),e=dummy(o,0,0,7,{surrendered:false,stun:15});
  o.step(.04,{fire:true});run(o,.6);
  assert.equal(o.turrets.length,1);assert.equal(o.arsenal.rounds(),0);
  const t=o.turrets[0];assert.ok(t.rounds<start);assert.ok(o.drain().some(q=>q.type==='allyShot'&&q.weapon===id(n)));
  const again=lane(n,{resume:json(o.checkpoint())});assert.equal(again.turrets[0].cool,t.cool);
  e.hp=0;o.step(.04,{reload:true});assert.equal(o.player.reloading,0);
  o.step(.04,{sentryAction:'recover'});run(o,2.1);
  assert.equal(o.arsenal.rounds(),t.rounds);assert.equal(o.turrets.length,0);assert.equal(o.arsenal.stock(),start*4);
 }
 const o=lane(307),e=dummy(o,0,0,7,{surrendered:false,stun:12});
 const c={id:'protected',hp:50,x:1.8,z:7,y:0,safe:false,follow:false};o.civilians.push(c);
 o.step(.04,{fire:true});run(o,.5);assert.equal(o.turrets[0].state,'friendly');assert.equal(e.hp,5000);
 c.x=5;run(o,.5);assert.ok(e.hp<5000);
});

test('V226 Sustained flame consumes breathable air in a closed room, persists across a checkpoint and recovers when the room clears',()=>{
 const confine=o=>{o.site.indoor=true;o.site.roomAt=()=>o.site.rooms[0];};
 const o=lane(6);confine(o);run(o,8,{fire:true});assert.ok(o.airQuality<35);assert.ok(o.player.oxygen<100);
 const cp=json(o.checkpoint()),again=lane(6,{resume:cp});confine(again);
 assert.equal(again.airQuality,o.airQuality);assert.equal(again.player.oxygen,o.player.oxygen);
 again.site.roomAt=()=>again.site.rooms[1];assert.equal(again.airQuality,100);run(again,5);assert.equal(again.player.oxygen,100);
 cp.airQuality[0].level=-30;assert.throws(()=>lane(6,{resume:cp}),/Invalid field atmosphere/);
 const outside=lane(6);run(outside,1,{fire:true});assert.equal(outside.airQuality,100);
});
