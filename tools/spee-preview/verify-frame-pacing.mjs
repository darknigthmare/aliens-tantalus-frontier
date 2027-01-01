import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGpuClock,createFrameBudget,frameProfile,imageCapabilities} from '../../src/spee/rendering/frame-budget.mjs';
import {lightSources} from '../../src/spee/rendering/atmospheric-light.mjs';
import {createImageChain} from '../../src/spee/rendering/post.mjs';
function sample(p,n,raw,cpu,gpu){
 for(let i=0;i<n;i++)p.observe(raw,cpu,i%12===0?gpu:null);
 return p.stats();
}
test('image profile responds to sustained misses, never to a single loading spike, and restores slowly',()=>{
 const a=createFrameBudget();a.configure(2,2,60);
 sample(a,31,16,5,8);a.observe(730,4,300);sample(a,32,16.667,4,9);
 assert.equal(a.current.pressure,0);
 sample(a,64,28,5,26);assert.equal(a.current.pressure,1);assert.equal(a.current.dpr,2);
 sample(a,63,28,5,26);assert.equal(a.current.pressure,1);
 const hot=sample(a,1000,34,8,28);assert.equal(hot.pressure,5);assert.equal(hot.changes,5);
 assert.equal(hot.materials,false);assert.equal(hot.mirror,false);
 const unstable=sample(a,256,17.1,7,16.7);assert.equal(unstable.pressure,5);
 const cold=sample(a,2900,16.667,5,7);
 assert.equal(cold.pressure,0);assert.equal(cold.changes,10);assert.equal(cold.dpr,2);
});
test('CPU-bound measurements, unknown numbers, opt-out and pixel caps remain distinct',()=>{
 const p=createFrameBudget();p.configure(1,2.4,30);
 const c=sample(p,900,59,48,9);assert.equal(c.pressure,1);assert.equal(c.load,'cpu');
 assert.equal(c.dpr,1.25);
 p.configure(2,1.3,0);
 const forced=sample(p,1500,100,33,66);assert.equal(forced.pressure,0);assert.equal(forced.dpr,1.3);
 p.configure(0,1.8,30);
 const low=sample(p,900,59,17,null);
 assert.equal(low.load,'unknown');assert.equal(low.gpuMs,null);assert.equal(low.dpr,.6);
 for(let i=0;i<=5;i++)assert.ok(frameProfile(0,.55,i).dpr<=.55);
});
test('render targets use verified formats, including a direct fallback when float is absent',()=>{
 const gl={getExtension:()=>null};const r={getContext:()=>gl};
 assert.equal(imageCapabilities(r,0).hdr,false);
 assert.equal(imageCapabilities(r,2).reason,'no-float-colour');
 Object.assign(gl,{getExtension:()=>true,RGBA16F:1,DEPTH_COMPONENT24:2,getInternalformatParameter:(_,id)=>id===1?[4,2]:[4]});
 assert.equal(imageCapabilities(r,1).samples,0);
 assert.equal(imageCapabilities(r,2).samples,4);
 gl.getInternalformatParameter=()=>[2,1];assert.equal(imageCapabilities(r,2).samples,2);
});
test('asynchronous timers do not overlap queries, block reads or report invalid intervals',()=>{
 let active=false,deleted=0,disjoint=false,ready=false;
 const gl={getExtension:()=>({TIME_ELAPSED_EXT:4,GPU_DISJOINT_EXT:5}),getQuery:()=>active,QUERY_RESULT_AVAILABLE:11,
  isContextLost:()=>false,createQuery:()=>({}),beginQuery:()=>{assert.equal(active,false);active=true;},
  endQuery:()=>{assert.equal(active,true);active=false;},getParameter:()=>disjoint,deleteQuery:()=>deleted++,
  getQueryParameter:(_,kind)=>{if(kind===11)return ready;assert.equal(ready,true);return 3850000;}};
 const t=createGpuClock({getContext:()=>gl});
 for(let i=0;i<60;i++){t.start();t.end();assert.equal(t.poll(),null);}
 ready=true;assert.equal(t.poll(),3.85);assert.equal(deleted,3);
 for(let i=0;i<12;i++){t.start();t.end();}
 disjoint=true;assert.equal(t.poll(),null);assert.equal(deleted,4);
 t.dispose();
});
test('volumetric light selection reads parent transforms and ignores disabled emitters',()=>{
 const r={toneMapping:T.ACESFilmicToneMapping,shadowMap:{autoUpdate:true},clear(){},setRenderTarget(){},render(s){
  if(s.children[0]?.material?.uniforms?.beam)this.parameters=s.children[0].material.uniforms;
 }};
 const s=new T.Scene(),eye=new T.PerspectiveCamera(60,1,.05,30),base=new T.Group();
 base.position.set(1,2,3);base.rotation.y=Math.PI/2;s.add(base);
 const spot=new T.SpotLight(0xff0000,300,17,.4,.32);
 spot.position.set(0,0,1);spot.target.position.set(0,0,4);base.add(spot,spot.target);
 const flat={position:{x:1,y:5,z:2},color:new T.Color(0xff8800),intensity:12};
 const air={density:.08,colour:new T.Color(0x030702),lights:[{intensity:0},flat,spot],torch:spot};
 const chain=createImageChain(T,r,{steps:18});chain.setSize(300,152);chain.render(s,eye,{air});
 const q=r.parameters;assert.equal(chain.stats().beams,1);assert.equal(chain.stats().lights,2);
 assert.ok(q.lp.value[1].distanceTo(new T.Vector3(2,2,3))<1e-8);
 assert.ok(Math.abs(q.beam.value[1].x-1)<1e-8);assert.ok(Math.abs(q.beam.value[1].w-Math.cos(.4))<1e-8);
 assert.equal(q.shape.value[1].y,1/289);assert.equal(q.tShadow.value,0);assert.equal(q.count.value,2);
 assert.equal(chain.stats().temporal,false);chain.render(s,eye,{air,time:.02});
 assert.ok(chain.stats().temporal);
 base.position.z=12;spot.visible=false;lightSources(q,air);assert.equal(q.count.value,1);
 chain.setSize(301,151);chain.render(s,eye,{air,time:.04,quality:2});
 assert.equal(chain.stats().temporal,false);assert.equal(chain.stats().steps,10);
 chain.render(s,eye,{air,time:.06,quality:4});assert.equal(chain.stats().ao,false);assert.equal(chain.stats().bloom,false);
 air.heated={amount:1,a:new T.Vector3(),b:new T.Vector3()};chain.render(s,eye,{air,time:.08,calm:true});
 assert.equal(chain.stats().temporal,false);
 assert.equal(r.toneMapping,T.ACESFilmicToneMapping);assert.equal(r.shadowMap.autoUpdate,true);
 chain.dispose();
});

test('adaptive AA avoids implicit 4x, falls back to edge resolve and honours explicit settings',async()=>{
 const {edgePolicy}=await import('../../src/spee/rendering/frame-budget.mjs');
 const rich={hdr:true,samples:4},limited={hdr:true,samples:0};
 assert.deepEqual(edgePolicy(rich),{samples:4,edge:false});
 assert.deepEqual(edgePolicy(limited),{samples:0,edge:true});
 assert.deepEqual(edgePolicy(rich,'auto',2),{samples:0,edge:true});
 assert.deepEqual(edgePolicy(rich,'auto',4),{samples:0,edge:false});
 assert.deepEqual(edgePolicy(rich,'native',4),{samples:4,edge:false});
 assert.deepEqual(edgePolicy(rich,'edge'),{samples:0,edge:true});
 for(const caps of [rich,limited,{hdr:false}])assert.deepEqual(edgePolicy(caps,'off'),{samples:0,edge:false});
});
