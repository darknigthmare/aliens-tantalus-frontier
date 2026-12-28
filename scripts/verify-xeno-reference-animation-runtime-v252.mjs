import test from 'node:test';
import assert from 'node:assert/strict';
import { host, trialId, receipt, nativeState } from './xeno-reference-runtime-host-v253.mjs';
import { XENO_REFERENCE_ANIMATIONS_V252 as animations } from '../src/xeno-reference-animation-v252.js';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsVisualEnvelopeV119 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsAirAttackPhaseV252 } from '../src/xeno-trials-air-combat-v252.js';

test('native runtime fixtures require all 22 completed motion atlases',()=>assert.equal(animations.length,22));
for(const kind of ['serpentine','quadruped','servo-quadruped','servo','biped','flight'])test(`${kind}: actual runtime input selects poses, pauses exactly and keeps contact geometry unchanged`,async()=>{
  const row=animations.find(entry=>entry.kind===kind);assert.ok(row,kind);
  const id=trialId(row),h=host(id);await h.start();
  try{
    assert.ok(h.loaded.has(row.path));assert.equal(receipt(h)?.path,row.path);
    const original=h.state().fighters[0],art=getXenoTrialsArtV96(id),metrics=getXenoTrialsRenderMetricsV110(id);
    const used=new Set();
    h.key('KeyD');for(let tick=0;tick<120;tick++){h.frames();const pose=receipt(h);if(pose)used.add(pose.frameId);}
    h.key('KeyD',false);h.key('KeyA');for(let tick=0;tick<120;tick++){h.frames();const pose=receipt(h);if(pose)used.add(pose.frameId);}
    h.key('KeyA',false);h.frames();assert.equal(used.size,4,`${kind} reaches all authored cells through native movement/time`);
    const pose=receipt(h);assert.equal(pose.profileId,art.profileId);
    const player=h.state().fighters[0],envelope=getXenoTrialsVisualEnvelopeV119(player);
    assert.ok(pose.bounds.left>=envelope.left-1e-6);
    assert.ok(pose.bounds.right<=envelope.right+1e-6);
    assert.ok(pose.bounds.top>=450-envelope.top-1e-6&&pose.bounds.bottom<=450-envelope.bottom+1e-6);
    assert.ok(Math.abs((pose.bounds.bottom-pose.bounds.top)-metrics.visibleHeight)<1e-6);
    assert.equal(player.id,original.id);assert.equal(player.maxHpV180,original.maxHpV180);
    h.key('KeyP');h.key('KeyP',false);const frozen=h.state();h.frames(90);
    assert.equal(h.state().tick,frozen.tick);assert.deepEqual(receipt(h),frozen.rigViewsV154.find(view=>view.side==='player').referenceMotionV252);
  }finally{h.runtime.stop();}
});
test('optional texture failure keeps the original admitted sprite and active simulation',async()=>{
  const row=animations[0];assert.ok(row);const h=host(trialId(row),{failAtlas:true});await h.start();
  try{assert.equal(receipt(h),undefined);const before=h.state().tick;h.frames(20);assert.ok(h.state().tick>before);
    assert.ok(h.draws.some(draw=>draw.path===getXenoTrialsArtV96(trialId(row)).path));
  }finally{h.runtime.stop();}
});
test('reduced motion retains the neutral authored cell in the real renderer',async()=>{
  const row=animations.find(entry=>entry.kind==='flight');assert.ok(row);const h=host(trialId(row),{reducedMotion:true});await h.start();
  try{const before=receipt(h);assert.equal(before.frameId,'motion-0');h.frames(180);assert.equal(receipt(h).frameId,'motion-0');}
  finally{h.runtime.stop();}
});
test('rendering the new poses and falling back to the original produce byte-identical native combat',async()=>{
  for(const kind of ['serpentine','servo','flight']){
    const row=animations.find(entry=>entry.kind===kind);assert.ok(row);
    const animated=host(trialId(row)),fallback=host(trialId(row),{failAtlas:true});
    await animated.start();await fallback.start();
    try{
      assert.deepEqual(nativeState(animated),nativeState(fallback));
      for(const [code,ticks]of [['KeyD',90],['KeyJ',50],['Space',40],['KeyA',90]]){
        for(const h of [animated,fallback])h.key(code);
        for(let i=0;i<ticks;i++){animated.frames();fallback.frames();}
        for(const h of [animated,fallback])h.key(code,false);
        assert.deepEqual(nativeState(animated),nativeState(fallback));
      }
    }finally{animated.runtime.stop();fallback.runtime.stop();}
  }
});
test('all three native dive clocks retain exact V252 cells when optional action art is missing',async()=>{
  for(const row of animations.filter(entry=>entry.kind==='flight')){
    const h=host(trialId(row),{failActions:true});await h.start();
    try{
      const observed=new Set();h.key('KeyL');h.frames();h.key('KeyL',false);
      for(let tick=0;tick<160;tick++){
        const state=h.state(),actor=state.fighters[0],phase=getXenoTrialsAirAttackPhaseV252(actor),pose=receipt(h);
        if(phase){
          observed.add(phase.phase);
          const expected=phase.phase==='windup'?0:phase.phase==='dive'?1+Math.min(1,Math.floor(phase.progress*2)):3;
          assert.equal(pose?.frameId,`motion-${expected}`);
        }
        h.frames();
      }
      assert.deepEqual([...observed],['windup','dive','recovery']);
      assert.equal(h.state().events.filter(event=>event.type==='attack'&&event.side==='player'&&event.kind==='air-dive-v252').length,1);
    }finally{h.runtime.stop();}
  }
});
