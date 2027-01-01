import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,armProfile,modelForSource,MODULES,canFit,mastery} from '../src/spee/core/armory.mjs';
import {ARM_ROWS,RESEARCH_LINKS,UNIFORM_ROWS,LIVERY_ROWS} from '../src/spee/core/stores-data.mjs';
import {createUscmArsenalLoadout,weaponSpec} from '../src/spee/core/arsenal-1to1.mjs';
import {createFieldOperation,FIRE} from '../src/spee/game/field-sim.mjs';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {createCareer,storeOffer} from '../src/spee/game/career.mjs';
import {outfitById,kitPerks,readWardrobe} from '../src/spee/game/wardrobe.mjs';
import {composeLook} from '../src/spee/game/marine-kit.mjs';
const m41='m41a_pulse_rifle',pistol='m4a3_service_pistol',tank='m240_incinerator',smart='m56_smartgun';
const roundTrip=o=>JSON.parse(JSON.stringify(o));
const find=n=>ARMORY.find(p=>p.n===n).id;
const mission={...TRAINING[0],threat:{merc:2},objectives:[{id:'aim',type:'use',stage:'aim',fr:'Essai',en:'Trial'}]};
// A flat, empty sight line and two passive target mannequins. Production input, stock and step.
function range(id=m41,parts=[],resume=null,perks={}){
 const gun=createUscmArsenalLoadout();gun.equipWeapon(id);gun.fill(id,4);
 for(const part of parts)assert.ok(gun.install(id,part,{trial:true}).ok,part);
 const op=createFieldOperation({mission,seed:7,arsenal:gun.checkpoint(),resume,perks:{spread:0,...perks},squad:[]});
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.ground=()=>0;op.site.indoor=false;op.nav.open.fill(1);
 op.site.points[0]={x:23,z:14};op.site.exit={x:-19,z:-15};
 Object.assign(op.player,{x:0,y:0,z:0,pitch:0,yaw:0});
 for(const e of op.enemies)e.hp=0;op.drain();return op;
}
function advance(op,t,input={}){for(;t>1e-8;t-=.05)op.step(Math.min(t,.05),input);}
function target(op,i=0,x=0,z=5){return Object.assign(op.enemies[i],{x,y:0,z,mid:1.55,hp:5000,hidden:false,surrendered:true});}
function total(op,id=m41){
 const a=op.arsenal,s=a.state;
 return s.loaded[id]+(s.reserve[id]??0)+a.feeds.ground.filter(q=>q.weapon===id).reduce((s,q)=>s+q.rounds,0)+op.turrets.filter(t=>t.issue===id).reduce((n,t)=>n+t.rounds,0);
}
test('V226 stores map every source, every issue and every research ID, including range-only arms',()=>{
 assert.equal(ARM_ROWS.length,308);assert.equal(RESEARCH_LINKS.length,129);
 assert.equal(ARMORY.length,342);assert.equal(new Set(ARMORY.map(p=>p.id)).size,342);
 assert.equal(new Set(ARM_ROWS.map(p=>p[2])).size,202);
 for(const [id] of [...ARM_ROWS,...RESEARCH_LINKS])assert.ok(modelForSource(id),id);
 for(const p of ARMORY){
  assert.ok(weaponSpec(p.id)&&FIRE[p.id]&&FIRE[p.id].every(Number.isFinite),p.name);
  assert.equal(armProfile(p.id),p);
  assert.ok(!p.trial||!storeOffer(p.id));
 }
 assert.equal(armProfile('constructor'),null);assert.equal(weaponSpec('toString'),null);
});
test('V226 43 compatible accessories persist, conflict by slot and do not charge twice',()=>{
 assert.equal(MODULES.length,43);assert.deepEqual(mastery(100),{level:2,progress:0,need:273});
 for(const m of MODULES){
  const valid=ARMORY.filter(p=>m.when(p));assert.ok(valid.length,m.id);
  for(const p of valid)assert.equal(canFit(p.id,{},m.id).ok,true);
  const a=createUscmArsenalLoadout(),id=valid[0].id;a.equipWeapon(id);
  const before=a.checkpoint();if(m.cost)assert.equal(a.install(id,m.id).ok,false);
  assert.deepEqual(before,a.checkpoint());assert.equal(a.install(id,m.id,{trial:true}).ok,true);
  const b=createUscmArsenalLoadout(roundTrip(a.checkpoint()));assert.equal(b.service(id).parts[m.slot],m.id);
  assert.equal(b.install(id,m.id,{trial:true}).remove,true);
 }
 const c=createCareer({name:'Atelier'}),start=c.state.wallet.req;
 assert.ok(c.fitWeapon(m41,'rail-light').ok);assert.equal(c.state.wallet.req,start-24);
 assert.ok(c.fitWeapon(m41,'rail-light').remove);assert.ok(c.fitWeapon(m41,'rail-light').ok);assert.equal(c.state.wallet.req,start-24);
 assert.equal(c.fitWeapon(m41,'tank-valve').reason,'incompatible');
 assert.equal(c.fitWeapon(m41,'tantalus-m41a-grip').reason,'level');
 assert.equal(c.buyWeapon(ARMORY.find(p=>p.trial).id).reason,'restricted');
 assert.equal(c.buyWeapon(ARMORY.find(p=>p.avp&&!p.trial).id).reason,'restricted');
 assert.equal(canFit(m41,{grip:'grip-tactical'},'ub-m240-tape').reason,'clash');
 c.arsenal.fireActiveWeapon(95);assert.ok(c.stow(m41).ok);assert.ok(c.take(m41).ok);assert.equal(c.arsenal.state.loaded[m41],0);
 assert.ok(c.paintWeapon(m41,'black').ok);assert.equal(c.paintWeapon(m41,'gilt').reason,'locked');
 assert.equal(createCareer({},roundTrip(c.save())).arsenal.service(m41).finish,'black');
});
test('V226 field matrix runs all weapons through draw, inspection, count, aim, use, reload and resume',()=>{
 for(const p of ARMORY){
  const id=p.id,op=range(id),gun=op.arsenal,spec=weaponSpec(id),cp=gun.checkpoint();
  op.step(.04,{inspect:true});assert.equal(op.handling.action,'inspect',id);advance(op,3.8);
  op.step(.04,{checkAmmo:true});assert.equal(Boolean(op.handling),p.ranged,id);advance(op,2.4);
  assert.deepEqual(gun.checkpoint(),cp,id);assert.equal(op.handling,null,id);
  op.step(.04,{holster:true});advance(op,.75);assert.equal(op.player.holstered,true,id);
  op.step(.04,{fire:true});assert.equal(op.player.shots,0,id);op.step(.04,{holster:true});advance(op,.75);
  op.step(.04,{fire:true,aim:true});const active=op.arsenal.state;
  if(p.kind==='sentry'){
   assert.equal(op.turrets.length,1,id);assert.equal(op.turrets[0].rounds,spec.magCapacity,id);
   assert.equal(total(op,id),spec.magCapacity*5,id);
  }else{
   assert.equal(op.player.shots,1,id);
   if(p.ranged)assert.equal(active.loaded[id],spec.magCapacity-1,id);
   else assert.equal(active.loaded[id],cp.loaded[id],id);
   if(p.ranged){
    op.step(.01,{reload:true});assert.ok(op.player.reloading>0,id);advance(op,6);
    assert.equal(gun.state.loaded[id],spec.magCapacity,id);
    assert.equal(total(op,id),spec.magCapacity*5-1,id);
   }
  }
  const saved=roundTrip(op.checkpoint()),restored=range(id,[],saved);
  assert.deepEqual(restored.arsenal.checkpoint(),saved.arsenal,id);
  assert.equal(restored.turrets.length,op.turrets.length,id);
 }
});
test('V226 exact marker resume and interruption conserve detachable rounds, belt and ground',()=>{
 for(const id of [m41,pistol,tank,find(316),find(13)])for(const dropMag of [false,true])for(const fraction of [.02,.309,.31,.39,.709,.71,.85,.96]){
  const op=range(id),max=weaponSpec(id).magCapacity;
  op.arsenal.fireActiveWeapon(Math.floor(max/2));const n=total(op,id);
  op.step(.01,{reload:true,dropMag});const duration=op.player.reloading;advance(op,duration*fraction);
  const cp=roundTrip(op.checkpoint()),again=range(id,[],cp);
  assert.deepEqual(again.arsenal.checkpoint(),cp.arsenal,id);assert.equal(total(again,id),n,id);
  assert.equal(again.arsenal.feeds.size,dropMag&&fraction>=.31?1:0,id);
  advance(again,duration);assert.equal(total(again,id),n,id);assert.equal(again.arsenal.state.loaded[id],max,id);
  if(again.arsenal.feeds.size){
   const item=again.arsenal.feeds.ground[0];
   assert.deepEqual(again.result().arsenal.feeds.ground,[]);
   again.step(.01,{use:true,usePressed:true});
   assert.equal(again.arsenal.feeds.size,0,id);assert.equal(again.arsenal.feeds.recover(item.id),null,id);assert.equal(total(again,id),n,id);
  }
  const paused=range(id,[],cp);paused.equip(id===pistol?m41:pistol);paused.equip(id);
  assert.equal(total(paused,id),n,id);assert.equal(paused.player.reloading,0);
  paused.step(.01,{reload:true});advance(paused,5);assert.equal(total(paused,id),n,id);
 }
});
test('V226 chamber, drop, damaged records and old saves',()=>{
 const op=range();op.arsenal.fireActiveWeapon(15);op.step(.03,{reload:true,dropMag:true});advance(op,1);
 const cp=roundTrip(op.checkpoint());assert.equal(cp.arsenal.loaded[m41],1);assert.equal(cp.arsenal.feeds.ground[0].rounds,79);
 for(const tamper of [q=>q.weaponHandling.step=3,q=>q.arsenal.feeds.ground.push(q.arsenal.feeds.ground[0]),q=>q.arsenal.feeds.ground[0].z=Infinity,q=>q.arsenal.feeds.weapons[m41].chamber=2,q=>q.arsenal.feeds.weapons[m41].belt=[{id:2,rounds:100}]]){
  const bad=structuredClone(cp);tamper(bad);assert.throws(()=>range(m41,[],bad));
 }
 op.equip(pistol);op.equip(m41);op.step(.03,{fire:true});assert.equal(op.arsenal.state.loaded[m41],0);
 const old=range();old.arsenal.fireActiveWeapon(15);const v1=old.checkpoint();v1.weaponHandling={weapon:m41,remaining:.32};
 const converted=range(m41,[],v1);advance(converted,.4);assert.equal(converted.arsenal.state.loaded[m41],95);
});
test('V226 safe, automatic, single, burst, heat, electric arc, variable rate, HMS and secondary tank',()=>{
 const safe=range(m41,['fc-safe']);advance(safe,.4,{fire:true,grenade:true});assert.equal(safe.player.shots,0);assert.equal(safe.arsenal.state.grenades30mm,4);
 const semi=range(m41,['fc-single']);advance(semi,.8,{fire:true});assert.equal(semi.player.shots,1);
 const burst=range(find(236),['fc-burst']);burst.step(.05,{fire:true});advance(burst,2);assert.equal(burst.player.shots,3);
 const heat=range(find(316));advance(heat,2,{fire:true});assert.equal(heat.arsenal.hot,true);advance(heat,6);assert.equal(heat.arsenal.hot,false);
 const force=range(find(318)),one=target(force),two=target(force,1,1,6);force.step(.02,{fire:true});assert.ok(one.stun&&two.stun);assert.ok(force.drain().some(e=>e.type==='arc'));
 assert.equal(force.arsenal.service().xp,12);
 const bd=range(find(320));bd.step(.03,{fire:true});const first=bd.player.cooldown;advance(bd,1,{fire:true});assert.ok(bd.player.cooldown<first);
 const noHms=range(smart,[],null,{hms:false});noHms.step(.03,{smartgunMode:true});assert.equal(noHms.smartgun.phase,'unavailable');
 const linked=range(m41,['ub-m240-tape']);advance(linked,.36,{secondary:true});assert.ok(linked.flameContact);assert.equal(linked.arsenal.state.loaded[tank],96);assert.equal(linked.arsenal.state.loaded[m41],95);
});
test('V226 all uniform IDs are wearable, kit changes alone affect field equipment',()=>{
 for(const [id] of [...UNIFORM_ROWS,...LIVERY_ROWS]){
  const look=outfitById(id);assert.equal(look.id,id);const w=readWardrobe({outfit:id,squad:id});
  assert.equal(w.outfit,id);assert.equal(w.squad,id);assert.ok(composeLook(look.look).top);
  assert.deepEqual(kitPerks(w),{hms:false});
 }
 const c=createCareer({name:'Kit'});c.wearRole('smartgunner');assert.ok(kitPerks(c.wardrobe).hms);c.wearPart('head','m10');
 assert.equal(kitPerks(c.wardrobe).hms,false);c.wearRole('corpsman');assert.equal(kitPerks(c.wardrobe).medkits,5);
});

test('V226 the mounted M240 resumes a partial or empty tank exchange without touching the rifle',()=>{
 for(const spent of [25,100]){
  const op=range(m41,['ub-m240-tape']);
  assert.ok(op.arsenal.fireWeapon(tank,spent).ok);
  op.step(.02,spent===25?{reload:true,dropMag:true,secondary:true}:{secondary:true});
  assert.equal(op.handling.weapon,tank);advance(op,op.player.reloading*.46);
  const c=roundTrip(op.checkpoint());
  const back=range(m41,[],c);assert.equal(back.handling.weapon,tank);
  advance(back,5);assert.equal(back.arsenal.active,m41);
  assert.equal(back.arsenal.rounds(),95);assert.equal(back.arsenal.rounds(tank),100);
  assert.equal(total(back,tank),200-spent);
  c.weaponHandling.weapon=pistol;assert.throws(()=>range(m41,[],c));
 }
});
test('V226 holding the gamepad aim chord permits a full check, releasing then raising aim interrupts it',()=>{
 const op=range();
 op.step(.03,{aim:true,checkAmmo:true});advance(op,.5,{aim:true});
 assert.equal(op.handling.action,'check');op.step(.03,{});op.step(.03,{aim:true});assert.equal(op.handling,null);
});

test('A tactical exchange tracks the retained id through the hand and resumes without another release',()=>{
 for(const id of [m41,pistol,tank,find(316),find(13)]){
  const op=range(id);op.arsenal.fireActiveWeapon(1);
  const a=op.arsenal,before=total(op,id);
  op.step(.025,{reload:true});const duration=op.player.reloading;
  advance(op,duration*.37);
  const kept=op.handling.retained;
  assert.ok(kept?.id>0&&kept.rounds>0,id);
  assert.deepEqual(a.feeds.inspect(id).belt,[kept]);assert.equal(a.feeds.size,0);
  assert.equal(total(op,id),before);
  const snapshot=roundTrip(op.checkpoint()),restored=range(id,[],snapshot);
  assert.deepEqual(restored.handling.retained,kept);assert.deepEqual(restored.handling.incoming,op.handling.incoming);
  advance(restored,duration*.38);
  const attached=restored.arsenal.feeds.inspect(id).mounted;
  assert.ok(attached&&attached!==kept.id,id);
  assert.equal(restored.handling.retained,null);
  assert.equal(total(restored,id),before);
  const events=restored.drain();
  assert.equal(events.filter(e=>e.type==='magOut').length,0);
  assert.equal(events.filter(e=>e.type==='magIn'&&e.id===attached).length,1);
  assert.deepEqual(restored.arsenal.feeds.inspect(id).belt,[kept]);
  snapshot.weaponHandling.retained.rounds++;assert.throws(()=>range(id,[],snapshot),/weapon handling/);
 }
});

test('A switch saved on either side of the grip change reaches the same weapon once',()=>{
 for(const fromBelt of [true,false])for(const fraction of [0,.01,.46,.47,.54,.887,.9999]){
  const op=range();
  if(fromBelt){
   op.step(.02,{holster:true});advance(op,1);
   const idle=range(m41,[],roundTrip(op.checkpoint()));
   assert.equal(idle.player.holstered,true);idle.step(.02,{fire:true});assert.equal(idle.player.shots,0);
  }
  assert.ok(op.switchWeapon(pistol));const duration=op.handling.duration;
  advance(op,duration*fraction);
  const cp=roundTrip(op.checkpoint()),got=range(m41,[],cp);
  assert.equal(got.arsenal.active,op.arsenal.active);
  assert.equal(got.handling.fromBelt,fromBelt);assert.equal(got.handling.swapped,op.handling.swapped);
  advance(got,1);assert.equal(got.arsenal.active,pistol);assert.ok(!got.player.holstered);
  assert.equal(got.drain().filter(e=>e.type==='equip').length,op.handling.swapped?0:1);
  cp.handPose.pose.swapped=!cp.handPose.pose.swapped;assert.throws(()=>range(m41,[],cp),/weapon handling/);
 }
});

test('The M314 takes over only below the belt line and never queues a released shot',()=>{
 const op=range();const n=op.arsenal.rounds();
 op.step(.02,{tracker:true});assert.equal(op.presentation.id,m41);
 assert.ok(op.player.tracker&&op.presentation.down>0);
 advance(op,.16);assert.equal(op.presentation.id,m41);assert.ok(op.presentation.down>.9);
 advance(op,.09);assert.equal(op.presentation.id,'m314_motion_tracker');
 advance(op,.32);assert.equal(op.presentation.down,0);
 op.step(.03,{fire:true});assert.equal(op.player.tracker,false);assert.equal(op.arsenal.rounds(),n);
 advance(op,.15);assert.ok(op.presentation.down>.93);
 advance(op,.3);assert.equal(op.presentation.id,m41);assert.ok(op.presentation.ready);assert.equal(op.arsenal.rounds(),n);
 op.step(.025,{fire:true});assert.equal(op.arsenal.rounds(),n-1);
 op.step(.02,{holster:true});advance(op,1);
 op.step(.03,{tracker:true});advance(op,.61);assert.equal(op.presentation.id,'m314_motion_tracker');
 op.step(.03,{tracker:true});advance(op,.52);assert.equal(op.presentation.id,null);
});
