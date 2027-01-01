import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {releaseContextBindings} from '../../src/spee/rendering/context-bindings.mjs';

const device=(lost,properties=new Map())=>({getContext:()=>({isContextLost:()=>lost}),properties});
const counters=set=>{
 const counts=new Map();
 for(const x of set){
  counts.set(x,0);
  x.addEventListener('dispose',()=>counts.set(x,counts.get(x)+1));
 }
 return counts;
};

test('V226 live devices retain GPU bindings and empty scenes are harmless',()=>{
 const box=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),counts=counters([box.geometry,box.material]);
 for(const r of [device(false),null,{}, {getContext:()=>null}])assert.equal(releaseContextBindings(r,box),0);
 assert.equal(releaseContextBindings(device(true),null,null,undefined),0);
 assert.deepEqual([...counts.values()],[0,0]);
});

test('V226 paused and replay scenes release unique resources once without destroying model data',()=>{
 const live=new T.Scene(),clip=new T.Scene(),front=new T.Scene(),studio=new T.Scene();
 const metal=new T.MeshStandardMaterial({map:new T.Texture()}),part=new T.BoxGeometry(),other=new T.SphereGeometry(1,8,6);
 const inst=new T.InstancedMesh(part,metal,4),copy=new T.Mesh(part,[metal,metal]),shadow=new T.DirectionalLight();
 const shader=new T.ShaderMaterial(),depth=new T.MeshDepthMaterial(),distance=new T.MeshDistanceMaterial();
 const actor=new T.SkinnedMesh(other,shader),skin=new T.Skeleton([new T.Bone()]);
 skin.computeBoneTexture();actor.bind(skin);actor.customDepthMaterial=depth;actor.customDistanceMaterial=distance;
 const bone=skin.boneTexture,pose=new T.DataTexture(new Uint8Array(4),1,1),matrix=inst.instanceMatrix;
 inst.morphTexture=pose;
 const atlas=new T.DataTexture(new Uint8Array(16),2,2),floor=new T.WebGLRenderTarget(32,16);
 const env=new T.WebGLRenderTarget(16,16),sky=new T.Texture(),booked=new T.UniformsGroup();
 shadow.shadow.map=new T.WebGLRenderTarget(64,64);shadow.shadow.mapPass=new T.WebGLRenderTarget(16,16);
 shader.uniforms={uScene:{value:[floor.texture,env.texture]},uOther:{value:metal.map}};
 shader.uniformsGroups=[booked];
 live.environment=env.texture;studio.environment=env.texture;clip.background=sky;
 live.visible=false;inst.visible=false;
 live.add(inst);clip.add(actor);front.add(copy);studio.add(shadow);
 const unbound=new T.MeshNormalMaterial();front.overrideMaterial=unbound;
 const r=device(true,new Map([[metal,{uniforms:{uRoom:{value:atlas},uPlanar:{value:floor.texture}}}]]));
 const expected=new Set([metal,part,other,inst,shader,depth,distance,metal.map,bone,pose,atlas,floor,env,sky,
  booked,shadow.shadow.map,shadow.shadow.mapPass,unbound]);
 const status=counters(expected),unrelated=[floor.texture,env.texture,actor,copy,skin.bones[0]];
 const unaffected=counters(unrelated);
 assert.equal(releaseContextBindings(r,live,front,studio,clip,live),expected.size);
 for(const [object,n]of status)assert.equal(n,1,object.type);
 for(const [object,n]of unaffected)assert.equal(n,0,object.type);
 assert.equal(skin.boneTexture,bone);assert.equal(inst.instanceMatrix,matrix);assert.equal(inst.morphTexture,pose);
 assert.equal(actor.parent,clip);assert.equal(actor.skeleton,skin);assert.equal(inst.parent,live);
 assert.ok(part.getAttribute('position').count>0);assert.equal(clip.background,sky);
 assert.equal(live.environment,env.texture);assert.equal(studio.environment,env.texture);
});
