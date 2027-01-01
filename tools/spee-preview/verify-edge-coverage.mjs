import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createImageChain} from '../../src/spee/rendering/post.mjs';
import {edgePolicy,frameProfile} from '../../src/spee/rendering/frame-budget.mjs';
import {MAX_GUIDE_PIXELS} from '../../src/spee/rendering/edge-history.mjs';

function bench(opts={}){
 const eye=new T.PerspectiveCamera(73,16/9,.025,700),scene=new T.Scene(),draws=[];
 const r={toneMapping:T.ACESFilmicToneMapping,shadowMap:{autoUpdate:true},autoClear:true,
  setRenderTarget(o){this.target=o;},clear(){},clearDepth(){},
  render(s,c){
   if(this.failWorld&&s===scene)throw new Error('world render failed');
   c.updateMatrixWorld(true);
   const m=s.children[0]?.material,u=m?.uniforms;
   const o={target:this.target,s,c};
   if(u?.tLastEdge){
    o.matrix=u.edgeMatrix.value.clone();o.guide=u.tLastEdge.value;o.use=u.edgeHistory.value;
    o.depth=u.tEdgeDepth.value;o.aim=u.edgeAim.value;o.factors=u.depthFactors.value.clone();
   }
   if(u?.tColour){
    o.pack=u.tColour.value;o.depth=u.tDepth.value;
    if(this.fail)throw new Error('incomplete copy');
   }
   draws.push(o);
  }
 };
 const chain=createImageChain(T,r,{samples:0,coverage:true,bloom:false,fog:false,ao:false,...opts});
 chain.setSize(640,360);
 let time=0;
 function draw(x,more={},w=scene,c=eye){
  c.position.x=x;draws.length=0;
  chain.render(w,c,{edgeAA:true,trackEdges:true,time:time+=1/60,...more});
  assert.equal(r.toneMapping,T.ACESFilmicToneMapping);assert.equal(r.shadowMap.autoUpdate,true);assert.equal(r.target,null);
  return chain.stats().coverage;
 }
 function warm(){
  chain.reset();
  assert.equal(draw(0).reason,'cut');
  assert.equal(draw(.006).reason,'warm');
  const q=draw(.012);assert.ok(q.active);
  return q;
 }
 return {r,eye,scene,draws,draw,warm,chain};
}
test('A natural movement writes only one guide after presentation and never feeds the resolved image back',()=>{
 const {draw,draws,chain,warm}=bench();
 const phase=warm();
 assert.equal(phase.bytes,640*360*4);
 const [scene,out,pack]=draws;
 assert.equal(draws.length,3);assert.equal(scene.target,chain.target);
 assert.equal(out.target,null);assert.equal(out.guide,pack.target.texture);assert.equal(out.use,1);
 assert.equal(pack.pack,scene.target.texture);assert.equal(pack.depth,scene.target.depthTexture);
 assert.equal(out.depth,scene.target.depthTexture);assert.equal(out.aim,0);
 assert.equal(pack.target.depthBuffer,false);assert.equal(pack.target.texture.type,T.UnsignedByteType);
 assert.equal(pack.target.texture.minFilter,T.NearestFilter);assert.equal(pack.target.texture.magFilter,T.NearestFilter);
 assert.ok(draw(.018).active);assert.equal(draws[2].target,pack.target);
 let disposed=0;pack.target.addEventListener('dispose',()=>disposed++);
 assert.equal(draw(.018).reason,'stationary');assert.equal(draws.length,2);
 assert.equal(draw(.019).reason,'warm');assert.equal(draw(.025).reason,'camera');
 chain.reset();assert.equal(disposed,1);chain.dispose();assert.equal(disposed,1);
});
test('Depth at the current pixel maps to the prior ray in translation, roll and yaw',()=>{
 const {eye,draw,draws,chain}=bench();
 eye.position.y=1.6;draw(0);draw(.006);const old=eye.clone();old.updateMatrixWorld(true);
 eye.rotation.set(-.002,.003,.001,'YXZ');
 assert.ok(draw(.012).active);
 const matrix=draws[1].matrix;
 for(const z of [-3,-9,-64])for(const x of [-1,0,1]){
  const world=new T.Vector3(x,1.3,z),now=world.clone().project(eye),prev=world.clone().project(old);
  const clip=new T.Vector4(now.x,now.y,now.z,1).applyMatrix4(matrix);
  const expected=-world.clone().applyMatrix4(old.matrixWorldInverse).z;
  assert.ok(Math.abs(clip.w*-world.clone().applyMatrix4(eye.matrixWorldInverse).z-expected)<1e-8);
  assert.ok(new T.Vector3(clip.x,clip.y,clip.z).divideScalar(clip.w).distanceTo(prev)<1e-9);
 }
 chain.dispose();
});
test('Turning, stopping, pausing, a token change, a new lens and a resize each discard stale samples',()=>{
 const {eye,scene,warm,draw,chain}=bench();
 warm();assert.equal(draw(.018,{token:{}}).reason,'cut');
 warm();assert.equal(draw(.018,{},new T.Scene()).reason,'cut');
 warm();assert.equal(draw(.018,{},scene,eye.clone()).reason,'cut');
 warm();assert.equal(draw(.012).reason,'stationary');
 warm();assert.equal(draw(7).reason,'motion');
 warm();eye.rotation.y+=.13;assert.equal(draw(.018).reason,'motion');
 warm();eye.rotation.z+=.13;assert.equal(draw(.018).reason,'motion');
 // A .019-radian pan stays within the angular cut but exceeds four
 // pixels on this lens. Do not copy a guide no fragment could use.
 warm();eye.rotation.y+=.019;
 const swept=draw(.018);assert.equal(swept.reason,'motion');assert.equal(swept.copy,false);
 warm();assert.equal(draw(.018,{time:300}).reason,'clock');assert.equal(draw(.024,{time:1}).reason,'clock');
 warm();eye.zoom=3;eye.updateProjectionMatrix();assert.equal(draw(.018).reason,'cut');
 warm();chain.setSize(641,360);assert.equal(draw(.018).reason,'cut');assert.equal(draw(.024).bytes,641*360*4);
 chain.dispose();
});
test('Calm, ADS, flashes, unsupported projection, budget and layered cockpits retain no history buffer',()=>{
 const {eye,scene,warm,draw,draws,chain}=bench();
 for(const [reason,params]of [
  ['calm',{calm:true}],['aim',{aim:true}],['budget',{quality:1}],['scene',{trackEdges:false}],
  ['disabled',{edgeAA:false}],['flash',{air:{heated:{amount:1,a:new T.Vector3(0,0,-1),b:new T.Vector3(.2,.3,-6)}},calm:false}],
  ['foreground',{foreground:{scene:new T.Scene(),camera:eye}}]
 ]){
  warm();
  const result=draw(.018,params);
  assert.equal(result.reason,reason);assert.equal(result.bytes,0);assert.equal(result.active,false);
  assert.ok(draws.every(o=>!o.pack&&!o.use));assert.equal(draws.at(-1).aim,Number(reason==='aim'));
  assert.equal(draw(.024).reason,'cut');
 }
 warm();assert.equal(draw(.018,{},scene,new T.OrthographicCamera()).reason,'projection');
 assert.ok(draws[1].factors.equals(new T.Vector2(-400,-2)));
 warm();chain.setSize(1920,Math.floor(MAX_GUIDE_PIXELS/1920)+1);assert.equal(draw(.018).reason,'size');
 chain.dispose();
});
test('An interrupted copy cannot be read, and a chain without the option never allocates the guide',()=>{
 const {r,warm,draw,chain}=bench();
 warm();r.fail=true;assert.throws(()=>draw(.018),/incomplete copy/);r.fail=false;
 assert.equal(r.toneMapping,T.ACESFilmicToneMapping);assert.equal(r.shadowMap.autoUpdate,true);
 assert.equal(r.target,null);assert.equal(draw(.024).reason,'cut');
 warm();r.failWorld=true;assert.throws(()=>draw(.018),/world render failed/);r.failWorld=false;
 assert.equal(r.target,null);assert.equal(draw(.024).reason,'cut');chain.dispose();
 const old=bench({coverage:false});
 for(const x of [0,.006,.012]){assert.equal(old.draw(x),undefined);assert.equal(old.draws.length,2);}
 old.chain.dispose();
});

test('The guide is opt-in and drops before resolution under sustained pressure',()=>{
 for(const samples of [0,2,4]){
  const caps={hdr:true,samples};
  assert.deepEqual(edgePolicy(caps),{samples,edge:!samples});
  assert.deepEqual(edgePolicy(caps,'native'),{samples,edge:!samples});
  assert.deepEqual(edgePolicy(caps,'edge'),{samples:0,edge:true});
  assert.deepEqual(edgePolicy(caps,'off'),{samples:0,edge:false});
  assert.deepEqual(edgePolicy({hdr:false,samples},'coverage'),{samples:0,edge:false});
  for(let pressure=0;pressure<6;pressure++){
   const policy=edgePolicy(caps,'coverage',pressure);
   assert.deepEqual(policy,pressure<2?{samples:0,edge:true,coverage:true}:{samples:0,edge:pressure<4});
   const profile=frameProfile(1,1,pressure);
   assert.equal(profile.dpr===profile.cap,pressure<2);
   if(policy.coverage){
    const {draw,chain}=bench();
    for(const x of [0,.008,.016]){
     const report=draw(x,{quality:profile.post});
     assert.equal(report.active,x===.016&&!pressure);
     if(pressure)assert.equal(report.bytes,0);
    }
    chain.dispose();
   }
  }
 }
});
