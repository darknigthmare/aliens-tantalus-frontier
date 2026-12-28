import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_REFERENCE_ANIMATIONS_V252 as animations } from '../src/xeno-reference-animation-v252.js';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsVisualEnvelopeV119 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsAirAttackPhaseV252 } from '../src/xeno-trials-air-combat-v252.js';

// Host fixtures only: real image headers, event/focus emitters, Canvas paint
// spy and controlled RAF. Native resources, spawn, input and clocks are intact.
function emitter(extra={}) {
  const handlers=new Map();
  return Object.assign({addEventListener(type,fn){if(!handlers.has(type))handlers.set(type,new Set());handlers.get(type).add(fn);},
    removeEventListener(type,fn){handlers.get(type)?.delete(fn);},emit(type,fields={}){
      const event={type,isTrusted:true,preventDefault(){},stopPropagation(){},...fields};
      for(const fn of handlers.get(type)||[])fn(event);
    }},extra);
}
function decoded(path) {
  const bytes=readFileSync(new URL('..'+path,import.meta.url));let naturalWidth,naturalHeight;
  if(bytes.subarray(1,4).toString()==='PNG'){naturalWidth=bytes.readUInt32BE(16);naturalHeight=bytes.readUInt32BE(20);}
  else if(bytes.toString('ascii',12,16)==='VP8X'){naturalWidth=bytes.readUIntLE(24,3)+1;naturalHeight=bytes.readUIntLE(27,3)+1;}
  else if(bytes.toString('ascii',12,16)==='VP8L'){
    const bits=bytes.readUInt32LE(21);naturalWidth=(bits&0x3fff)+1;naturalHeight=((bits>>>14)&0x3fff)+1;
  }else if(bytes.toString('ascii',12,16)==='VP8 '){naturalWidth=bytes.readUInt16LE(26)&0x3fff;naturalHeight=bytes.readUInt16LE(28)&0x3fff;}
  else throw new Error('Unsupported fixture texture: '+path);
  return{src:path,naturalWidth,naturalHeight,complete:true};
}
function host(playerId,{failAtlas=false,reducedMotion=false}={}) {
  const window=emitter(),document=emitter({hidden:false,hasFocus:()=>true,documentElement:{classList:{contains:()=>false}}});
  const queue=new Map(),draws=[],loaded=new Set(),stack=[];let serial=0,time=0;
  const context=new Proxy({globalAlpha:1,measureText:text=>({width:String(text).length*7}),
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    save(){stack.push(this.globalAlpha);},restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();},
    drawImage(image,...args){draws.push({path:image.src,args});}
  },{get:(target,key)=>target[key]??(()=>{})});
  const canvas=emitter({tagName:'CANVAS',width:1000,height:560,ownerDocument:document,getContext:()=>context,
    getBoundingClientRect:()=>({left:0,top:0,width:1000,height:560}),closest:()=>null,setAttribute(){},focus(){document.activeElement=this;}});
  document.activeElement=canvas;const controlsRoot=emitter({contains:target=>target===canvas});
  const requestAnimationFrame=callback=>{queue.set(++serial,callback);return serial;},cancelAnimationFrame=id=>queue.delete(id);
  Object.assign(window,{requestAnimationFrame,cancelAnimationFrame,navigator:{getGamepads:()=>[]}});
  const runtime=createXenoTrialsRuntimeV96({canvas,window,document,controlsRoot,audioEnabled:false,reducedMotion,recordReplayV232:false,
    config:{playerId,opponentId:'runner',seed:252,introSeconds:0,stageId:'containment-deck',roundSeconds:180,roundsToWin:1,
      exhibitionV232:{mode:'duel',controls:'local',assists:false}},getGamepads:()=>[],requestAnimationFrame,cancelAnimationFrame,
    loadImage:async path=>{loaded.add(path);if(failAtlas&&path.includes('/reference-motion-v252/'))throw new Error('Declared atlas failure');return decoded(path);}});
  const state=()=>runtime.getState(),frames=(count=1)=>{for(let i=0;i<count;i++){
    draws.length=0;time+=1000/120;const pending=[...queue.values()];queue.clear();pending.forEach(callback=>callback(time));assert.equal(stack.length,0);
  }};
  const key=(code,down=true)=>window.emit(down?'keydown':'keyup',{code,target:canvas});
  return{runtime,loaded,draws,state,frames,key,async start(){
    assert.equal(await runtime.start(),true);await new Promise(resolve=>setImmediate(resolve));runtime.skipSequence();
    let budget=1800;while(state().presentation.blocksSimulation&&budget-->0)frames();assert.ok(budget>0);frames(3);
  }};
}
const receipt=host=>host.state().rigViewsV154.find(view=>view.side==='player')?.referenceMotionV252;
const trialId=row=>'reference-v'+row.profileId.split('-')[1].slice(1)+'-'+row.slug;
const nativeState=host=>{
  const state=host.state(),initial=createXenoTrialsMatchV96(state.config);
  return Object.fromEntries(Object.keys(initial).map(key=>[key,state[key]]));
};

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
test('all three native dive clocks select the exact anticipation, dive and recovery cells',async()=>{
  for(const row of animations.filter(entry=>entry.kind==='flight')){
    const h=host(trialId(row));await h.start();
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
