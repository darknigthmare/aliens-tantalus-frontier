import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {FINES,bakeMicrostructure} from '../../src/spee/rendering/microstructure.mjs';
import {enhance} from '../../src/spee/rendering/surface-maps.mjs';
import {createMaterialLayers,finishFor} from '../../src/spee/rendering/material-layers.mjs';
const world=()=>new T.Scene(),unit=m=>new T.Mesh(new T.BoxGeometry(.4,.1,.25),m);
const graphics={capabilities:{maxTextures:16,getMaxAnisotropy:()=>8}};
function wire(scene,m,n){
 const o=unit(m);o.name=n;scene.add(o);return o;
}
function shader(m){
 const {vertexShader,fragmentShader}=T.ShaderLib.standard;
 const s={vertexShader,fragmentShader,uniforms:{},defines:{}};
 m.onBeforeCompile(s,null);return s;
}
test('all microstructures are seamless by construction, have nonuniform physical channels and are repeatable',()=>{
 const ids=Object.keys(FINES);
 assert.equal(ids.length,13);
 for(const id of ids){
  const a=bakeMicrostructure(id,128);
  assert.deepEqual(a,bakeMicrostructure(id,128));
  const channels=[a.normal,a.orm];
  for(const [k,data] of channels.entries()){
   assert.equal(data.length,65536);
   for(let j=0;j<4;j++){
    const values=new Set();for(let i=j;i<data.length;i+=4)values.add(data[i]);
    if(k===1&&j===2&&!['anodised','hull','painted'].includes(id))assert.deepEqual([...values],[0]);
    else assert.ok(values.size>10,[id,k,j,values.size].join('/'));
   }
  }
  let edge=0,inner=0;
  for(let i=0;i<128;i++){
   const height=(x,y)=>a.normal[4*(128*y+x)+2];
   edge+=Math.abs(height(0,i)-height(127,i))+Math.abs(height(i,0)-height(i,127));
   inner+=Math.abs(height(56,i)-height(55,i))+Math.abs(height(i,57)-height(i,56));
  }
  assert.ok(edge<=inner*2.7+16,id+' has a wrap seam');
 }
 assert.throws(()=>bakeMicrostructure('toString'));
 assert.throws(()=>bakeMicrostructure('hull',100000));
});
test('native channels, existing camouflage hooks and colour spaces survive two detail tiers and exact fallback',async()=>{
 const manager=createMaterialLayers(T,graphics,{makeWorker:null}),scene=world();
 const src=new T.Texture(),normal=new T.Texture();
 src.colorSpace=T.SRGBColorSpace;
 const cloth=enhance(new T.MeshStandardMaterial({map:src,normalMap:normal}),'cloth');
 const old=cloth.onBeforeCompile,prior=cloth.customProgramCacheKey;
 wire(scene,cloth,'jacket');wire(scene,cloth,'shirt');
 const bare=new T.MeshPhysicalMaterial({color:0xaa3355});const o=wire(scene,bare,'magazine');
 o.geometry.deleteAttribute('uv');
 const screen=new T.MeshStandardMaterial({emissiveMap:new T.Texture()});
 wire(scene,screen,'screen');
 const overlay=new T.MeshStandardMaterial({transparent:true});wire(scene,overlay,'lens');
 manager.prepare(scene,{level:1});await manager.settle();
 assert.equal(manager.stats().affected,2);
 assert.equal(manager.stats().mainJobs,2);
 const s=shader(cloth);
 assert.match(s.fragmentShader,/uSPEECavityRoughMetal/);
 assert.match(s.fragmentShader,/float relief/);
 assert.match(s.vertexShader,/vSPEEPoint=position/);
 assert.equal(cloth.map,src);assert.equal(cloth.normalMap,normal);
 assert.equal(screen.userData.surfaceProfile,undefined);assert.equal(overlay.userData.surfaceProfile,undefined);
 const layer=manager.inspect('canvas');
 assert.equal(layer.live.value.y,1);
 for(const t of [layer.n.value,layer.o.value]){
  assert.equal(t.colorSpace,T.NoColorSpace);assert.equal(t.image.width,128);
  assert.equal(t.wrapS,T.RepeatWrapping);assert.equal(t.magFilter,T.LinearFilter);assert.equal(t.anisotropy,4);
 }
 let cleaned=0;layer.n.value.addEventListener('dispose',()=>cleaned++);
 manager.prepare(scene,{level:2});await manager.settle();
 assert.equal(cleaned,1);assert.equal(layer.n.value,null);assert.equal(manager.inspect('canvas').n.value.image.width,256);
 assert.equal(shader(cloth).defines.SPEE_FINE,1);
 manager.prepare(scene,{level:0});
 assert.equal(cloth.onBeforeCompile,old);assert.equal(cloth.customProgramCacheKey,prior);
 assert.equal(bare.onBeforeCompile,T.Material.prototype.onBeforeCompile);
 assert.equal(manager.stats().gpuMipBytes,0);
 assert.equal(manager.stats().misses,0);
 manager.dispose();
});
test('one asynchronous build at once, stale jobs cannot survive a tier change, low budgets stay native',async()=>{
 const calls=[],list=[];
 function makeWorker(){
  const o={postMessage(q){calls.push(q);},terminate(){this.dead=true;}};list.push(o);return o;
 }
 const scene=world();
 for(const profile of Object.keys(FINES)){
  const m=new T.MeshStandardMaterial();m.userData.microstructure=profile;
  const obj=wire(scene,m,'sample');assert.equal(finishFor(m,obj),profile);
 }
 const a=createMaterialLayers(T,graphics,{makeWorker});
 a.prepare(scene,{level:2});assert.equal(calls.length,1);assert.equal(a.stats().pending,13);
 a.prepare(scene,{level:1});assert.equal(calls.length,2);assert.equal(list[0].dead,true);
 list[0].onmessage({data:bakeMicrostructure(calls[0].profile,256)});
 assert.equal(a.stats().ready,0);assert.equal(a.stats().pending,13);
 for(let i=0;i<13;i++){
  const q=calls[i+1];assert.equal(q.size,128);list[1].onmessage({data:bakeMicrostructure(q.profile,q.size)});
 }
 await a.settle();assert.ok(a.stats().gpuMipBytes<2300000);assert.equal(a.stats().ready,13);
 a.dispose(scene);assert.equal(list[1].dead,true);
 const b=createMaterialLayers(T,{capabilities:{maxTextures:8}},{makeWorker});
 b.prepare(scene,{level:2});assert.equal(b.stats().workerJobs,0);assert.equal(b.stats().capable,false);
 b.dispose(scene);
});
test('rejected module workers use the same local bake and metallic details leave other materials unchanged',async()=>{
 const a=createMaterialLayers(T,graphics,{makeWorker(){throw Error('offline');}});
 const scene=world(),m=new T.MeshStandardMaterial({metalness:.8});
 wire(scene,m,'weapon');a.prepare(scene,{level:2});await a.settle();
 assert.equal(a.stats().worker,false);assert.equal(a.stats().mainJobs,1);
 assert.equal(a.stats().ready,1);assert.equal(m.userData.surfaceProfile,'machined');
 const pack=a.inspect('machined').n.value.image;
 assert.deepEqual(pack.data,bakeMicrostructure('machined',256).normal);
 assert.equal(m.metalness,.8);a.dispose(scene);
});

test('shared, off-screen and holstered materials release stale renderer programs on a tier change',async()=>{
 const bound=new WeakMap(),manager=createMaterialLayers(T,{...graphics,properties:bound},{makeWorker:null});
 const first=world(),front=world(),other=world(),released=[];
 const models=[first,front].map((s,i)=>{
  const m=new T.MeshStandardMaterial(),o=wire(s,m,'weapon');
  const native=m.onBeforeCompile;
  m.addEventListener('dispose',()=>{released.push(i);bound.delete(m);});
  return {o,m,native};
 });
 for(const {m} of models)bound.set(m,{programs:new Map()});
 const foreground={scene:front};
 manager.prepare(first,{level:1,foreground});await manager.settle();
 assert.deepEqual(released,[0,1]);released.length=0;
 for(const {m,o} of models){assert.ok(m.userData.surfaceProfile);bound.set(m,{programs:new Map()});o.visible=false;}
 manager.prepare(other,{level:1,force:true});assert.equal(released.length,0);
 manager.prepare(other,{level:0});
 assert.deepEqual(released,[0,1]);
 for(const {m,native,o} of models){assert.equal(m.onBeforeCompile,native);assert.equal(m.userData.surfaceProfile,undefined);o.visible=true;}
 manager.prepare(first,{level:1,foreground});await manager.settle();
 for(const {m} of models)assert.ok(shader(m).uniforms.uSPEENormalHeightSpec.value.image.data.byteLength>4);
 manager.dispose();
 for(const {m,native} of models)assert.equal(m.onBeforeCompile,native);
});
