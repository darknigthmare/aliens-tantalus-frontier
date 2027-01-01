import {test} from 'node:test';
import assert from 'node:assert/strict';
import {magnifiedFov,opticSpec} from '../src/spee/game/weapon-optics.mjs';
import {ARMORY,ACCESSORIES,canFit,armProfile,modifiers} from '../src/spee/core/armory.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
const m='m41a_pulse_rifle',r='m42a_scope_rifle',p='m4a3_service_pistol';
const range=(id,optic)=>createFieldOperation(rangeOptions(loanGun(id,{parts:{optic}},{crossover:true}),{}));

const copy=x=>JSON.parse(JSON.stringify(x));
const resume=(o,s=copy(o.checkpoint()))=>createFieldOperation({mission:o.mission,resume:s});
const tick=(o,t,i={})=>{for(;t>1e-8;t-=.025)o.step(Math.min(.025,t),i);return o;};
const aim={aim:true,yaw:0,pitch:-.042};

test('Every compatible optic has an operating mode and physical magnification. Native optics are replaced on the same socket',()=>{
 let mounts=0;
 for(const part of ACCESSORIES.filter(q=>q.slot==='optic')){
  let count=0;
  for(const a of ARMORY)if(canFit(a.id,{},part.id).ok){
   const qs=[false,true].map(flip=>opticSpec(a.id,part.id,modifiers({optic:part.id}),flip));
   count++;mounts++;
   if(part.id==='optic-ir-smartgun'||part.id==='opt-m41a-counter'){
    assert.equal(qs[0],null);continue;
   }
   for(const q of qs){
    assert.ok(q,part.id+' / '+a.id);
    assert.ok(Number.isFinite(q.zoom)&&q.zoom>=1&&q.zoom<=8);
    assert.equal(q.switchable,part.design==='dual');
    if(q.zoom>1)for(const base of [54,74,92]){
     const f=magnifiedFov(base,q.zoom);
     assert.ok(Math.abs(Math.tan(base*Math.PI/360)/Math.tan(f*Math.PI/360)-q.zoom)<1e-9);
    }
   }
   if(qs[0].switchable)assert.ok(qs[0].tube&&!qs[1].tube&&qs[0].zoom>qs[1].zoom);
  }
  assert.ok(count,part.id);
 }
 assert.ok(mounts>=1300);
 assert.equal(armProfile(r).sniper,true);
 assert.equal(range(r,'optic-iron').optic.variant,'open');
 assert.equal(range(r,'optic-8x').optic.zoom,8);
 assert.equal(range(r,undefined).optic.zoom,4);
 assert.equal(range(m,undefined).optic,null);
});
test('Offset selection follows the issued serial through holster, drop, pickup and JSON. An incompatible mount is rejected',()=>{
 const o=range(m,'afe-hybrid-sight');
 assert.equal(o.optic.zoom,2.4);o.step(.03,{toggleOptic:true});assert.equal(o.optic.zoom,1.32);
 assert.equal(o.drain().filter(e=>e.type==='optic').length,1);
 tick(o,.3,aim);o.step(.03,{inspect:true});o.step(.03,{toggleOptic:true});assert.ok(o.optic.offset);
 tick(o,4);o.dropWeapon();assert.equal(o.optic,null);
 const back=tick(resume(o),1);
 back.step(.01,{use:true,usePressed:true});tick(back,.72);assert.ok(back.optic.offset);
 back.step(.02,{toggleOptic:true});assert.equal(back.optic.zoom,2.4);
 const cp=copy(back.checkpoint());
 for(const corrupt of [{offsets:[p]},{offsets:[m,m]},{used:1},{used:-1},{light:1}]){
  assert.throws(()=>resume(back,{...cp,optics:{...cp.optics,...corrupt}}));
 }
 delete cp.optics;assert.equal(resume(back,cp).optic.zoom,2.4);
});
test('Range and IR contacts use the actual plate hit volume and stop before a wall, terrain, or closed door',()=>{
 const o=range(r,'afe-sargodha');
 tick(o,.24,aim);assert.equal(o.glassReading.range,7.5);
 assert.ok(o.glassReading.tracks.some(q=>q.x===0&&q.z===6));
 o.site.boxes.push({min:[-10,0,.4],max:[10,4,.65]});tick(o,.26,aim);
 assert.equal(o.glassReading.range,1.9);assert.equal(o.glassReading.tracks.length,0);
 o.site.boxes.pop();
 const door={x:0,z:1,width:12,open:0,axis:'z',welded:true,mode:'auto'};
 o.site.doors.push(door);tick(o,.24,aim);assert.equal(o.glassReading.range,2.4);
 assert.equal(o.glassReading.tracks.length,0);
 o.site.doors.pop();
 tick(o,.23,{...aim,pitch:-.64});assert.ok(Math.abs(o.glassReading.range-2.7)<.12);
 tick(o,.25);assert.equal(o.glassReading,null);
});
test('TNR, rail lamp and handheld light draw from the tactical cell. Saving a fractional draw neither duplicates nor rounds it away',()=>{
 const one=range(m,undefined),tnr=createFieldOperation({...rangeOptions(loanGun(m),{}),perks:{lamp:true}});
 const rail=createFieldOperation(rangeOptions(loanGun(m,{parts:{side_rail:'rail-light'}}),{}));
 assert.ok(rail.light.lumens>tnr.light.lumens&&tnr.light.lumens>one.light.lumens);
 assert.ok(rail.light.mounted&&rail.light.cone<tnr.light.cone);
 for(const o of [one,tnr,rail]){
  tick(o,9);const l=o.light.charge;
  assert.ok(l<99.5);
  assert.equal(o.result().arsenal.torchBatteryPct,l);
  const c=resume(o);assert.equal(c.light.charge,l);
  c.step(.02,{torch:true});tick(c,.5);assert.equal(c.light.active,false);
  const n=resume(c);tick(n,4);assert.equal(n.light.charge,c.light.charge);
 }
 const fresh=range(m,undefined);tick(fresh,17);
 let saved=range(m,undefined);for(let n=0;n<34;n++)saved=resume(tick(saved,.5));
 assert.ok(Math.abs(saved.light.charge-fresh.light.charge)<1e-8);
});
test('Near depletion the light weakens, the range signal is lost, and optical glass remains usable without electrical power',()=>{
 const o=range(r,'afe-relay');o.arsenal.drainTacticalBattery('torch',92);tick(o,.4,aim);
 const a=o.light.brightness;tick(o,.31,aim);assert.ok(o.light.brightness!==a);
 assert.ok(o.light.brightness<.9&&o.glassReading);
 o.arsenal.drainTacticalBattery('torch',7.72);tick(o,1.8,aim);
 assert.equal(o.arsenal.torchCharge,0);assert.equal(o.glassReading,null);
 assert.equal(o.light.active,false);assert.equal(o.optic.zoom,4.2);
 assert.equal(o.drain().filter(e=>e.type==='blackout').length,1);
 const b=resume(o);b.step(.03,{torch:true});assert.equal(b.light.active,false);
 assert.equal(b.arsenal.rounds(r),o.arsenal.rounds(r));
});
