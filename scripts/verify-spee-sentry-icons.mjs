import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {createFieldOperation,SENTRY_HANDLING as H,sentryMuzzle} from '../src/spee/game/field-sim.mjs';

// Declared range fixture: native input/steps and ammo, empty scenery, passive unit targets on a flat training deck.
const mission={...TRAINING[0],threat:{merc:2},weapons:undefined};
function range(selected=mission){
 const op=createFieldOperation({mission:selected,seed:7,turret:true});op.site.boxes.length=op.site.doors.length=0;op.site.indoor=false;op.site.ground=()=>0;op.nav.open.fill(1);
 Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});for(const e of op.enemies)e.hp=0;op.drain();return op;
}
function target(op,{x=0,y=0,z=10,kind='merc'}={},index=0){
 const e=op.enemies[index];Object.assign(e,{kind,x,y,z,mid:y+.99,hp:10000,max:10000,hidden:false,surrendered:false,awake:false,visible:false,think:999,cool:999,climb:0,attack:0,goal:{x,z},goalAt:999});return e;
}
function deploy(op){op.step(.01,{turret:true});assert.equal(op.turrets.length,1);op.drain();return op.turrets[0];}
function advance(op,time){for(let n=0;n<Math.ceil(time/.01);n++)op.step(.01,{});return op.drain().filter(e=>e.type==='allyShot'&&e.source==='sentry');}

test('UA571 deploys ahead on the physical floor once, with its own forward sector and 500 rounds',()=>{
 const op=range();op.step(.01,{turret:true});const t=op.turrets[0];assert.equal(op.player.turrets,0);assert.equal(t.x,0);assert.equal(t.z,H.deployDistance);assert.equal(t.y,0);assert.equal(t.yaw,0);assert.equal(t.aimYaw,0);assert.equal(t.aimPitch,0);assert.equal(t.rounds,500);
 assert.deepEqual(sentryMuzzle(t),[-.105,.99,2.54]);assert.ok(op.drain().some(e=>e.type==='checkpoint'&&e.reason==='sentry'));
});
test('UA571 rejects nearby walls, occupied supports, unstable terrain and closed doors without consuming its kit',()=>{
 for(const obstruct of [
  op=>op.site.boxes.push({min:[-1,0,.2],max:[1,3,.4]}),
  op=>op.site.boxes.push({min:[.4,0,1.8],max:[.6,.4,2.1]}),
  op=>op.site.ground=(x,z)=>x>.2?.3:0,
  op=>op.site.doors.push({id:'sealed',x:0,z:1,axis:'z',width:2,open:0,welded:true}),
  op=>op.site.ground=(x,z)=>x>.2?NaN:0,
  op=>op.nav.open.fill(0)
 ]){const op=range();obstruct(op);op.step(.01,{turret:true});assert.equal(op.turrets.length,0);assert.equal(op.player.turrets,1);assert.ok(op.drain().some(e=>e.type==='turretRefused'));}
});
test('UA571 deployment needs free hands and a grounded marine',()=>{
 for(const change of [op=>op.player.carry=true,op=>op.player.loader=true,op=>op.player.reloading=1,op=>op.player.latched={left:5,need:7,id:'missing'},op=>{op.site.wells=[{id:'ladder',x:0,z:0,foot:{x:0,z:0}}];op.player.climb={t:0,dir:1,from:'ladder',to:'ladder'};},op=>op.player.tracker=true,op=>{op.player.y=2;op.player.vy=1;},op=>op.site.zeroG=true]){
  const op=range();change(op);op.step(.01,{turret:true});assert.equal(op.turrets.length,0);assert.equal(op.player.turrets,1);
 }
 const boarded=range({...mission,vehicle:true});boarded.player.vehicle=true;boarded.step(.01,{turret:true});assert.equal(boarded.turrets.length,0);assert.equal(boarded.player.turrets,1);
 for(const key of ['fire','grenade','reload','use','care','heal','jump']){const op=range();op.step(.01,{turret:true,[key]:true});assert.equal(op.turrets.length,0,key);assert.equal(op.player.turrets,1,key);}
});
test('UA571 tracks progressively inside its forward sector while the base keeps its deployment yaw',()=>{
 const op=range(),t=deploy(op);target(op,{x:8,z:7});const base=t.yaw;op.step(.01,{});assert.ok(t.aimYaw>0&&t.aimYaw<=H.turnRate*.01+.000001);assert.equal(t.rounds,500);
 const shots=advance(op,1);assert.ok(shots.length>0);assert.equal(t.yaw,base);assert.ok(Math.abs(t.aimYaw)<H.halfArc);assert.ok(Math.abs(t.aimPitch)<=H.pitchLimit);
 const before=t.rounds;target(op,{x:0,z:-8});assert.equal(advance(op,1).length,0);assert.equal(t.rounds,before);
});
test('UA571 emits rays from its rotated real GLB muzzle and can acquire targets above or below the bore',()=>{
 for(const [y,kind,sign] of [[2,'merc',1],[0,'facehugger',-1]]){const op=range(),t=deploy(op),e=target(op,{y,kind,z:12});const shots=advance(op,1);assert.ok(shots.length>0,y);const shot=shots[0],dy=shot.to[1]-shot.from[1];assert.equal(Math.sign(dy),sign);assert.ok(Math.abs(t.aimPitch)<=H.pitchLimit);assert.ok(shot.from[1]>.6);
  const d=shot.to.map((v,i)=>v-shot.from[i]),length=Math.hypot(...d),direction=d.map(v=>v/length);assert.ok(Math.abs((e.x-shot.from[0])*direction[2]-(e.z-shot.from[2])*direction[0])<.1,'actual ray follows the bore');
 }
 const op=range(),t=deploy(op);t.aimYaw=.4;t.aimPitch=.3;const got=sentryMuzzle(t),[x,y,z]=H.muzzle,f=z*Math.cos(.3)-y*Math.sin(.3);
 assert.deepEqual(got,[t.x+x*Math.cos(.4)+f*Math.sin(.4),t.y+H.pivot+y*Math.cos(.3)+z*Math.sin(.3),t.z-x*Math.sin(.4)+f*Math.cos(.4)]);
});
test('UA571 cannot fire through walls, closed doors, an obstructed bore or beyond its elevation and range',()=>{
 for(const obstruction of [op=>op.site.boxes.push({min:[-2,0,5],max:[2,4,5.1]}),op=>op.site.doors.push({id:'shut',x:0,z:5,axis:'z',width:3,open:0,welded:true}),op=>op.site.boxes.push({min:[-.3,.5,2.4],max:[.3,1.5,2.7]})]){
  const op=range(),t=deploy(op);target(op);obstruction(op);assert.equal(advance(op,.6).length,0);assert.equal(t.rounds,500);
 }
 for(const point of [{y:20,z:4},{z:40},{x:0,z:-10}]){const op=range(),t=deploy(op);target(op,point);assert.equal(advance(op,1).length,0);assert.equal(t.rounds,500);}
});
test('UA571 rejects dead, hidden, surrendered and strongly cloaked targets and never fires empty',()=>{
 for(const state of [{hp:0},{hidden:true,vent:999},{surrendered:true},{cloak:1,think:999}]){const op=range(),t=deploy(op);Object.assign(target(op),state);assert.equal(advance(op,.3).length,0);assert.equal(t.rounds,500);}
 const op=range(),t=deploy(op);target(op);t.rounds=1;assert.equal(advance(op,.5).length,1);assert.equal(t.rounds,0);assert.equal(advance(op,.5).length,0);assert.equal(t.firing,0);
});
test('UA571 checkpoint preserves remaining kit, world pose, ammunition and cooldown without replaying a shot',()=>{
 const op=range(),t=deploy(op);target(op);advance(op,.3);const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.sentryKits,0);assert.ok(cp.sentries[0].rounds<500);assert.ok(!('firing' in cp.sentries[0]));
 const again=createFieldOperation({mission,resume:cp,turret:true}),q=again.turrets[0];assert.equal(again.player.turrets,0);assert.equal(q.firing,0);assert.deepEqual({...q,firing:undefined},{...cp.sentries[0],firing:undefined});assert.ok(!again.drain().some(e=>e.type==='allyShot'));
 delete cp.sentries;delete cp.sentryKits;delete cp.sentryInventory;const legacy=createFieldOperation({mission,resume:cp,turret:true});assert.equal(legacy.player.turrets,1);assert.deepEqual(legacy.turrets,[]);
});
test('UA571 checkpoint rejects malformed inventory, duplicate IDs, non-finite poses and invalid firing state',()=>{
 const op=range();deploy(op);const cp=op.checkpoint();
 for(const kits of [-1,1.5,Infinity,null,17])assert.throws(()=>createFieldOperation({mission,resume:{...cp,sentryKits:kits}}),/Invalid field sentries/);
 for(const mutate of [s=>{s.sentries=null;},s=>s.sentries.push({...s.sentries[0]}),s=>s.sentries[0].x=NaN,s=>s.sentries[0].rounds=501,s=>s.sentries[0].rounds=-1,s=>s.sentries[0].rounds=.5,s=>s.sentries[0].aimYaw=Math.PI,s=>s.sentries[0].aimPitch=1,s=>s.sentries[0].cool=.3,s=>s.sentries[0].firing=Infinity,s=>s.sentries[0].id='']){const broken=structuredClone(cp);mutate(broken);assert.throws(()=>createFieldOperation({mission,resume:broken}),/Invalid field sentries/);}
 const accepted=structuredClone(cp);accepted.sentries[0].firing=.1;assert.equal(createFieldOperation({mission,resume:accepted}).turrets[0].firing,0);
});
