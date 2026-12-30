import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {createFieldOperation,SMARTGUN_HANDLING,SENTRY_SERVICE} from '../src/spee/game/field-sim.mjs';

const mission={...TRAINING[0],threat:{merc:1},weapons:undefined};
// Declared simulation fixture: empty flat training ground and passive targets; production time, input, ammo and checkpoints.
function range({smartgun=false,reserve=500,selected=mission,turret=true,squad=[]}={}){
 const gun=createUscmArsenalLoadout();if(smartgun)gun.equipWeapon('m56_smartgun');const arsenal=gun.checkpoint();arsenal.reserve.m56_smartgun=reserve;
 const op=createFieldOperation({mission:selected,seed:7,arsenal,turret,squad,perks:{spread:0}});
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.indoor=false;op.site.ground=()=>0;op.nav.open.fill(1);
 op.site.points[0]={x:20,z:20};op.site.exit={x:-20,z:-20};Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});
 for(const e of op.enemies)e.hp=0;op.drain();return op;
}
function advance(op,seconds,input={}){for(let left=seconds;left>1e-8;left-=.05)op.step(Math.min(.05,left),input);}
function deploy(op){op.step(.01,{turret:true});assert.ok(op.turrets.length);op.drain();return op.turrets.at(-1);}
test('a field crate completes a loaded M56 band change and leaves a resumable checkpoint',()=>{
 const selected={...mission,objectives:[{id:'qa_hold',stage:'qa_hold',type:'hold',fr:'Tenir',en:'Hold',seconds:99,enemy:'warrior',wave:0}]},op=range({smartgun:true,selected});
 op.site.exit={x:0,z:0};op.player.health=80;
 op.step(.01,{fire:true});op.step(.01,{reload:true});assert.ok(op.player.reloading>0);assert.equal(op.arsenal.state.loaded.m56_smartgun,499);
 op.step(.01,{usePressed:true});assert.ok(op.drain().some(e=>e.type==='supply'));assert.equal(op.player.reloading,0);assert.equal(op.arsenal.state.loaded.m56_smartgun,500);
 const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.weaponHandling,undefined);
 const restored=createFieldOperation({mission:selected,resume:cp});assert.equal(restored.arsenal.state.activeWeapon,'m56_smartgun');assert.deepEqual(restored.arsenal.checkpoint(),op.arsenal.checkpoint());
});
function movingProxy(op){
 const e=op.enemies[0];Object.assign(e,{x:1,y:.61,z:12,mid:1.6,hp:10000,max:10000,hidden:false,surrendered:false,think:999,cool:999,visible:false,awake:false,goal:{x:1,z:12},goalAt:999,climb:0});
 // Supply measured motion explicitly, as in the existing controlled M56 range. No AI or enlarged hitbox is substituted.
 return (dt,input={})=>{e.trackerSpeed=2;op.step(dt,input);e.trackerSpeed=2;return e;};
}
test('M56 acquires over real simulation time, shares a pure aim packet and loses occluded contacts immediately',()=>{
 const op=range({smartgun:true}),step=movingProxy(op);step(.05);assert.equal(op.smartgun.phase,'acquiring');assert.equal(op.smartgun.progress,.25);assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
 for(let n=0;n<3;n++)step(.05);assert.equal(op.smartgun.phase,'locked');assert.equal(op.smartgun.progress,1);assert.ok(op.smartgun.targetId);
 const before=op.checkpoint(),aim=op.smartgunAim();for(let n=0;n<8;n++){assert.deepEqual(op.smartgunAim(),aim);assert.equal(op.smartgun.phase,'locked');}assert.deepEqual(op.checkpoint(),before);
 const loaded=op.arsenal.state.loaded.m56_smartgun;step(.01,{fire:true});const shot=op.drain().find(e=>e.type==='shot');assert.ok(shot);assert.equal(op.arsenal.state.loaded.m56_smartgun,loaded-1);assert.ok(Math.abs(Math.atan2(shot.end[0],shot.end[2])-aim.yaw)<1e-10);
 op.site.boxes.push({min:[-2,0,5],max:[2,4,5.2]});assert.equal(op.smartgun.phase,'searching');assert.equal(op.smartgun.target,null);assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});step(.01);assert.equal(op.smartgun.progress,0);
});
test('M56 manual mode persists, consumes normal ammunition and cannot inherit a saved target lock',()=>{
 const op=range({smartgun:true}),step=movingProxy(op);advance(op,.1);step(.05,{smartgunMode:true});assert.equal(op.smartgun.mode,'manual');assert.equal(op.smartgun.phase,'manual');assert.deepEqual(op.smartgunAim(),{yaw:0,pitch:0});
 const loaded=op.arsenal.state.loaded.m56_smartgun;step(.01,{fire:true});assert.equal(op.arsenal.state.loaded.m56_smartgun,loaded-1);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});assert.equal(again.smartgun.mode,'manual');assert.equal(again.smartgun.targetId,null);assert.equal(cp.smartgunMode,'manual');
 step(.01,{smartgunMode:true});assert.equal(op.smartgun.phase,'acquiring');assert.ok(op.smartgun.progress<1);
});
test('M56 band change takes its configured time, survives JSON resume and never grants extra ammunition',()=>{
 const op=range({smartgun:true,reserve:120});op.step(.01,{fire:true});const loaded=op.arsenal.state.loaded.m56_smartgun;op.step(.01,{reload:true});assert.ok(op.player.reloading>4);assert.equal(op.smartgun.phase,'reloading');
 advance(op,1);const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});assert.equal(again.player.reloading,cp.weaponHandling.remaining);assert.equal(again.arsenal.state.loaded.m56_smartgun,loaded);
 advance(again,cp.weaponHandling.remaining-.01);assert.equal(again.arsenal.state.loaded.m56_smartgun,loaded);advance(again,.02);assert.equal(again.arsenal.state.loaded.m56_smartgun,500);assert.equal(again.arsenal.state.reserve.m56_smartgun,119);
 assert.equal(again.checkpoint().weaponHandling,undefined);assert.equal(SMARTGUN_HANDLING.acquire,.2);
});
test('a restricted mission preserves its selected second weapon and running reload on JSON resume',()=>{
 const selected={...mission,weapons:['m4a3_service_pistol','m56_smartgun']},op=range({smartgun:true,selected});assert.equal(op.equip('m56_smartgun'),true);op.step(.01,{fire:true});op.step(.01,{reload:true});advance(op,1);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission:selected,resume:cp});assert.equal(again.arsenal.state.activeWeapon,'m56_smartgun');assert.equal(again.player.reloading,cp.weaponHandling.remaining);assert.deepEqual(again.arsenal.state.loaded,cp.arsenal.loaded);assert.deepEqual(again.arsenal.state.reserve,cp.arsenal.reserve);
});
test('UA571 hold, reorientation and nearby work expose progress and retain the base heading',()=>{
 const op=range(),t=deploy(op);op.step(.01,{sentryAction:'toggle'});assert.equal(t.enabled,false);assert.equal(op.sentryNear.state,'hold');
 op.player.yaw=.7;op.step(.05,{sentryAction:'orient'});assert.equal(op.sentryNear.task.kind,'orient');assert.ok(op.sentryNear.task.progress>0);assert.equal(t.yaw,0);
 advance(op,SENTRY_SERVICE.orient);assert.equal(t.yaw,.7);assert.equal(t.aimYaw,.7);assert.equal(t.aimPitch,0);assert.equal(op.sentryNear.task,null);
 const cp=op.checkpoint(),again=createFieldOperation({mission,resume:cp});assert.equal(again.turrets[0].enabled,false);assert.equal(again.turrets[0].yaw,.7);
});
test('UA571 reload transfers only available compatible reserve and interruption spends nothing',()=>{
 const op=range({reserve:180}),t=deploy(op);t.rounds=200;t.enabled=false;const loaded=op.arsenal.state.loaded.m56_smartgun;
 op.step(.05,{sentryAction:'reload'});assert.equal(t.rounds,200);assert.equal(op.arsenal.state.reserve.m56_smartgun,180);advance(op,SENTRY_SERVICE.reload);
 assert.equal(t.rounds,380);assert.equal(op.arsenal.state.reserve.m56_smartgun,0);assert.equal(op.arsenal.state.loaded.m56_smartgun,loaded);
 const other=range(),q=deploy(other);q.rounds=200;q.enabled=false;other.step(.05,{sentryAction:'reload'});advance(other,.1);other.step(.05,{forward:1});advance(other,.2,{forward:1});assert.equal(other.sentryWork,null);assert.equal(q.rounds,200);assert.equal(other.arsenal.state.reserve.m56_smartgun,500);
});
test('UA571 recovery preserves an empty kit across checkpoint and redeployment without manufacturing rounds',()=>{
 const op=range(),t=deploy(op);t.rounds=0;op.step(.05,{sentryAction:'recover'});advance(op,SENTRY_SERVICE.recover);assert.equal(op.turrets.length,0);assert.equal(op.player.turrets,1);assert.deepEqual(op.checkpoint().sentryInventory,[0]);
 const cp=JSON.parse(JSON.stringify(op.checkpoint()));const resumed=createFieldOperation({mission,resume:cp});assert.equal(resumed.player.turrets,1);assert.deepEqual(resumed.checkpoint().sentryInventory,[0]);
 // The range controls floor/nav independently of checkpoint placement; only its real durable kit is imported.
 const slot=createFieldOperation({mission,seed:7,resume:cp});slot.site.boxes.length=slot.site.doors.length=0;slot.site.indoor=false;slot.site.ground=()=>0;slot.nav.open.fill(1);Object.assign(slot.player,{x:0,y:0,z:0,yaw:0,pitch:0});
 assert.equal(deploy(slot).rounds,0);assert.equal(slot.player.turrets,0);assert.equal(slot.sentryNear.state,'empty');
});
test('UA571 IFF holds fire for the player, squad and civilians crossing the real bore',()=>{
 for(const who of ['player','squad','civilian']){
  const op=range(),t=deploy(op),e=op.enemies[0];Object.assign(e,{x:0,y:0,z:12,mid:.99,hp:10000,max:10000,hidden:false,surrendered:false,think:999,cool:999,visible:false,awake:false,goal:{x:0,z:12},goalAt:999,climb:0});
  const friend={id:'protected',x:0,y:0,z:6,hp:100,follow:false,look:0,moving:0};if(who==='player')Object.assign(op.player,{x:0,z:6});else if(who==='squad')op.mates.push({...friend,down:0,revive:0,cool:999,aim:.5,work:1,max:100});else op.civilians.push(friend);if(who==='squad')op.command('advance',{x:1.4,z:6});
  advance(op,.5);assert.equal(t.rounds,500,who);assert.equal(e.hp,10000);assert.equal(t.state,'friendly');assert.equal(op.drain().filter(q=>q.type==='allyShot'&&q.source==='sentry').length,0);
 }
});
test('UA571 chassis blocks physical passage and mission kits are not duplicated by a resume',()=>{
 const op=range(),t=deploy(op);advance(op,1,{forward:1});assert.ok(op.player.z<t.z-.65);assert.ok(op.player.z>.5);
 const selected={...mission,sentryKit:2},fresh=range({selected,turret:false});assert.equal(fresh.player.turrets,2);deploy(fresh);const cp=fresh.checkpoint(),again=createFieldOperation({mission:selected,resume:cp});assert.equal(again.player.turrets,1);assert.equal(again.turrets.length,1);assert.deepEqual(again.checkpoint().sentryInventory,[500]);
});
test('UA571 setup objective requires a live armed enabled emplacement near its defense point',()=>{
 const selected={...mission,objectives:[{...mission.objectives[0],type:'use',requireSentries:true}]},op=range({selected});op.site.points[0]={x:0,z:1};advance(op,2.5,{use:true});assert.equal(op.objectiveIndex,0);assert.equal(op.player.prompt,'sentrySetup');
 deploy(op);advance(op,2.5,{use:true});assert.equal(op.objectiveIndex,1);
});
test('UA571 setup cannot be skipped by delegating the control to a squad member',()=>{
 const selected={...mission,objectives:[{...mission.objectives[0],type:'use',requireSentries:true}]},op=range({selected,squad:['lindholm']});op.site.points[0]={x:0,z:1};Object.assign(op.mates[0],{x:1,z:1});op.command('task');advance(op,4);assert.equal(op.objectiveIndex,0);
 deploy(op);advance(op,4);assert.equal(op.objectiveIndex,1);
});
test('new handling and sentry checkpoint fields reject malformed data and legacy fields remain optional',()=>{
 const op=range({smartgun:true}),cp=op.checkpoint();
 for(const mutate of [q=>q.smartgunMode='thermal-wallhack',q=>q.sentryInventory=[-1],q=>q.sentryInventory=[.2],q=>q.sentryInventory=[],q=>q.weaponHandling={weapon:'m56_smartgun',remaining:Infinity},q=>q.weaponHandling={weapon:'m41a_pulse_rifle',remaining:1}]){const bad=structuredClone(cp);mutate(bad);assert.throws(()=>createFieldOperation({mission,resume:bad}));}
 delete cp.smartgunMode;delete cp.sentryInventory;const legacy=createFieldOperation({mission,resume:cp});assert.equal(legacy.smartgun.mode,'auto');assert.deepEqual(legacy.checkpoint().sentryInventory,[500]);
 const slot=range();deploy(slot);const sentry=slot.checkpoint();sentry.sentries[0].enabled='yes';assert.throws(()=>createFieldOperation({mission,resume:sentry}),/Invalid field sentries/);
});
