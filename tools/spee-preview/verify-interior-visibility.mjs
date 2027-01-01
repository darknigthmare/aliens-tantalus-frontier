import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {behindWall,createInteriorFrustum,interiorWalls,projectWall} from '../../src/spee/rendering/interior-occlusion.mjs';
import {createActorBounds} from '../../src/spee/rendering/interior-bounds.mjs';
import {createInteriorVisibility} from '../../src/spee/rendering/interior-visibility.mjs';

const V=(...q)=>new T.Vector3(...q),box=(x,y,z,s=.1)=>new T.Box3(V(x-s,y-s,z-s),V(x+s,y+s,z+s));
const partition={mat:'wall',min:[1,0,3],max:[6,3,3.3]};
const gate=[partition,{mat:'wall',min:[-6,0,3],max:[-1,3,3.3]},{mat:'lintel',min:[-1,2.52,3],max:[1,3,3.3]}];
function base(walls=gate){
 const scene=new T.Scene(),root=new T.Group(),renderer={shadowMap:{enabled:false,autoUpdate:true,type:T.PCFShadowMap}};
 const structure=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());
 scene.add(root);root.add(structure);
 const camera=new T.PerspectiveCamera(76,1.65,.12,80);
 camera.position.set(0,1.5,0);camera.lookAt(0,1.5,6);
 const update=()=>{scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);};update();
 const draw=fn=>{update();scene.onBeforeRender(renderer,scene,camera,null);try{return fn();}finally{scene.onAfterRender(renderer,scene,camera);}};
 const create=props=>createInteriorVisibility(T,scene,root,{walls,structure,props});
 return {scene,root,renderer,camera,structure,draw,update,create};
}
function block(x,y,z){
 const o=new T.Mesh(new T.BoxGeometry(.4,.6,.4),new T.MeshStandardMaterial());o.position.set(x,y,z);
 return o;
}

test('A complete volume must fit inside one solid wall and past its far side',()=>{
 const list=interiorWalls(T,[...gate,{...partition,mat:'door'},{...partition,mat:'fence'},{...partition,mat:'glass'}]);
 assert.equal(list.length,3);
 const s=list[0];assert.ok(projectWall(s,V(0,1.55,0),.28));
 assert.ok(behindWall(s,box(3.2,1.3,7)));
 for(const b of [box(2.4,1.5,7,.35),box(0,1,7),box(3,1.5,3.4),box(3,6,7),box(3,-2,7)])assert.equal(behindWall(s,b),false);
 assert.equal(projectWall(s,V(2,1.5,2.83),.2),false);
 assert.equal(projectWall(s,V(2,1.5,3.16),.2),false);
 assert.equal(projectWall(s,V(0,1.5,0),.3,[new T.Plane(V(-1,0,0),3)]),false);
});

test('All corners of every rejected box hit an inset wall first from either side on either axis',()=>{
 let seed=2183;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let count=0;
 for(const d of ['x','z'])for(const sign of [-1,1]){
  const transpose=(x,y,z)=>d==='x'?[z,y,x]:[x,y,z];
  const [s]=interiorWalls(T,[{mat:'wall',min:transpose(-3,0,-.2),max:transpose(3,4,.2)}]);
  const inset=s.box.clone().expandByScalar(-.05);inset.min[d]=s.box.min[d];inset.max[d]=s.box.max[d];
  for(let n=0;n<1500;n++){
   const eye=V(...transpose(14*random()-7,9*random()-2,-sign*(.6+random()*9)));
   const target=box(...transpose(18*random()-9,13*random()-4,sign*(.8+random()*21)),.04+random());
   if(!projectWall(s,eye,.28)||!behindWall(s,target))continue;
   count++;
   for(const a of [target.min,target.max])for(const b of [target.min,target.max])for(const c of [target.min,target.max]){
    const p=V(a.x,b.y,c.z),ray=new T.Ray(eye,p.clone().sub(eye).normalize()),hit=ray.intersectBox(inset,V());
    assert.ok(hit&&hit.distanceTo(eye)<p.distanceTo(eye));
   }
  }
 }
 assert.ok(count>750);
});

test('View, projection, visibility, clipping and material changes invalidate occlusion immediately',()=>{
 const {scene,renderer,structure,camera,update}=base(),v=createInteriorFrustum(T,scene,gate,structure),b=box(3.4,1.3,7);
 const reason=()=>{update();assert.ok(v.prepare(camera,renderer));return v.hidden(b,false);};
 assert.equal(reason(),2);assert.equal(v.hidden(box(0,1.25,8),false),0);
 assert.equal(v.hidden(box(1,1,-1),false),1);
 structure.visible=false;assert.equal(reason(),0);structure.visible=true;
 structure.layers.set(3);assert.equal(reason(),0);structure.layers.set(0);
 for(const [k,value] of [['transparent',true],['wireframe',true],['depthWrite',false],['opacity',.99],['side',T.BackSide],['alphaTest',.4],['clippingPlanes',[new T.Plane(V(-1,0,0),1)]]]){
  const old=structure.material[k];structure.material[k]=value;assert.equal(reason(),0,k);structure.material[k]=old;
 }
 renderer.clippingPlanes=[new T.Plane()];assert.equal(reason(),0);renderer.clippingPlanes=[];
 structure.position.x=5;assert.equal(reason(),0);structure.position.x=0;assert.equal(reason(),2);
 camera.near=2.91;camera.updateProjectionMatrix();assert.equal(reason(),0);
 assert.equal(v.prepare(new T.OrthographicCamera(),renderer),false);
});

test('A wall cannot trim the raster edges of an otherwise hidden group across changes of lens',()=>{
 const {camera,scene,structure,renderer,update}=base(),v=createInteriorFrustum(T,scene,gate,structure);
 function fit(){camera.updateProjectionMatrix();update();assert.ok(v.prepare(camera,renderer));}
 fit();
 for(const sign of [-1,1]){
  const edge=box(8.43*sign,1.3,7);
  assert.equal(v.hidden(box(5*sign,1.3,7),false),2);
  assert.equal(v.hidden(edge,false),0);
  assert.equal(v.hidden(box(12*sign,1.3,7),false),1);
  camera.fov=93;fit();assert.equal(v.hidden(edge,false),2);
  camera.fov=49;fit();assert.equal(v.hidden(edge,false),1);
  camera.fov=76;fit();
 }
});

test('Spotlight casters survive outside the view while ordinary invisible meshes are rejected',()=>{
 const {scene,camera,structure,renderer,update}=base(),v=createInteriorFrustum(T,scene,gate,structure);
 const light=new T.SpotLight(0xffebcc,4,20,.55),b=box(0,1,-4);
 light.position.set(0,1.3,-1);light.target.position.set(0,1,-8);light.castShadow=true;
 scene.add(light,light.target);renderer.shadowMap.enabled=true;update();v.prepare(camera,renderer);
 assert.equal(v.shadowCount,1);assert.equal(v.hidden(b,true),0);assert.equal(v.hidden(b,false),1);
 assert.equal(v.hidden(box(3,1,7),true),2);
 light.target.position.set(3,1,7);update();v.prepare(camera,renderer);assert.equal(v.hidden(box(3,1,7),true),0);
 const point=new T.PointLight();point.castShadow=true;scene.add(point);v.prepare(camera,renderer);assert.equal(v.hidden(b,true),0);
 renderer.shadowMap.autoUpdate=false;v.prepare(camera,renderer);assert.equal(v.hidden(b,true),1);
 renderer.shadowMap.autoUpdate=true;renderer.shadowMap.type=T.VSMShadowMap;assert.equal(v.prepare(camera,renderer),false);
});

test('Every slot keeps all its surfaces, in draw order, including a transparent shell. The next camera gets its own selection',()=>{
 const {root,draw,create,camera}=base(),g=new T.Group(),mx=new T.Matrix4();root.add(g);g.name='panels';
 const positions=[[3.8,1,7],[0,1,7],[0,1,-6],[-.65,1,6],[-3.4,1,7]];
 for(const transparent of [false,true]){
  const o=new T.InstancedMesh(new T.BoxGeometry(.3,.3,.2),new T.MeshStandardMaterial({transparent}),positions.length);
  positions.forEach((p,i)=>o.setMatrixAt(i,mx.makeTranslation(...p)));o.computeBoundingSphere();g.add(o);
 }
 const originals=g.children.map(o=>o.instanceMatrix.array),v=create([g]);
 function expect(indices){
  draw(()=>{
   for(const o of g.children){
    assert.equal(o.count,indices.length);
    indices.forEach((src,i)=>{o.getMatrixAt(i,mx);const p=V().setFromMatrixPosition(mx);assert.ok(p.distanceTo(V(...positions[src]))<.00001);});
   }
  });
  assert.equal(g.visible,true);
  g.children.forEach((o,i)=>{assert.equal(o.count,positions.length);assert.equal(o.instanceMatrix.array,originals[i]);});
 }
 expect([0,1,3,4]);assert.equal(v.stats().behind,0);assert.equal(v.stats().outside,1);
 camera.lookAt(0,1.5,-8);expect([2]);camera.lookAt(0,1.5,8);expect([0,1,3,4]);
 v.enabled=false;expect([0,1,2,3,4]);v.dispose();
});

test('Sliding panel matrices, broad sectors and source buffers follow the open, closed and reopened states',()=>{
 const {root,draw,create}=base(),g=new T.Group(),mx=new T.Matrix4(),o=new T.InstancedMesh(new T.BoxGeometry(.42,.06,.12),new T.MeshStandardMaterial(),2);
 o.frustumCulled=false;root.add(g);g.add(o);
 o.setMatrixAt(0,mx.makeTranslation(0,1,7));o.setMatrixAt(1,mx.makeTranslation(0,1,-7));o.instanceMatrix.needsUpdate=true;
 const v=create([g]);
 for(const x of [0,4,.21,4,0]){
  o.setMatrixAt(0,mx.makeTranslation(x,1,7));o.instanceMatrix.needsUpdate=true;
  draw(()=>{assert.equal(g.visible,x!==4);if(g.visible)assert.equal(o.count,1);});
  assert.equal(g.visible,true);assert.equal(o.count,2);o.getMatrixAt(0,mx);assert.ok(Math.abs(mx.elements[12]-x)<.00001);
 }
 assert.equal(v.stats().compacted,1);v.dispose();
});

test('A new weapon, a hidden display, alert lights, unusual shaders and a removed actor keep their ownership',()=>{
 const {root,create,draw,scene}=base(),a=new T.Group(),bay=block(-3.6,1.2,7),dark=block(-3.6,1,7);
 a.position.set(3.6,0,7);const h=block(0,1,0);a.add(h);dark.visible=false;root.add(a,bay,dark);
 const actors=new Map([['marine',{root:a}]]),v=create([bay,dark]);v.follow(actors);
 draw(()=>{assert.equal(a.visible,false);assert.equal(bay.visible,false);assert.equal(dark.visible,false);});
 assert.equal(dark.visible,false);assert.equal(a.visible,true);
 const weapon=block(-3.1,1.25,.1);a.add(weapon);draw(()=>assert.equal(a.visible,true));
 weapon.visible=false;draw(()=>assert.equal(a.visible,false));
 const lamp=new T.PointLight();a.add(lamp);draw(()=>assert.equal(a.visible,true));lamp.removeFromParent();
 const m=h.material;h.material=new T.ShaderMaterial();draw(()=>assert.equal(a.visible,true));h.material=m;
 actors.clear();draw(()=>assert.equal(a.visible,true));scene.overrideMaterial=new T.MeshNormalMaterial();draw(()=>assert.equal(bay.visible,true));
 v.dispose();
});

test('Off-camera drones still perceive, move, cry out and warn the pack in the deployed colony',async()=>{
 const {missionById}=await import('../../src/spee/game/catalog.mjs');
 const {createFieldOperation}=await import('../../src/spee/game/field-sim.mjs');
 function run(enabled){
  const op=createFieldOperation({mission:missionById('ch02-silent-colony'),seed:2183,squad:[]});
  op.drain();
  Object.assign(op.player,{x:0,z:2.45,y:op.site.ground(0,2.45)});
  const [a,b]=op.enemies;
  const {scene,camera,draw,create}=base(op.site.boxes),actors=new Map(),view=create([]);
  camera.position.set(0,1.6,2.45);camera.lookAt(0,1.6,6);
  for(const [e,x] of [[a,0],[b,2.35]]){
   Object.assign(e,{x,z:-2.95,y:0,mid:1.04,hidden:false,stay:60,cool:0,visible:false,awake:true,think:e===a?0:90,attack:0});
   const root=block(x,1,e.z);actors.set(e.id,{root});scene.add(root);
  }
  view.follow(actors);view.enabled=enabled;
  draw(()=>{
   for(const {root} of actors.values())assert.equal(root.visible,!enabled);
   op.step(.05,{});
  });
  const calls=op.drain().filter(e=>e.type==='hiveCry');
  assert.equal(calls.length,1);assert.equal(calls[0].id,a.id);
  assert.equal(a.visible,true);assert.ok(a.z> -2.95);
  assert.deepEqual([b.alert.x,b.alert.z],[0,-2.95]);
  for(const {root} of actors.values())assert.ok(root.visible);
  view.dispose();
  return {calls,x:a.x,z:a.z,alert:b.alert,ai:a.ai};
 }
 assert.deepEqual(run(true),run(false));
});

function rigExample(){
 const root=new T.Group(),a=new T.Bone(),b=new T.Bone();a.add(b);b.position.set(.13,.5,0);root.add(a);
 const p=new T.BoxGeometry(.8,.8,1.4,2,3,5),pos=p.getAttribute('position'),weight=[],index=[],draw=[],talk=[];
 for(let i=0;i<pos.count;i++){
  const w=(i%9)/8;
  weight.push(w,1-w,0,0);index.push(0,1,0,0);
  draw.push(.4-2*w,.1,w);talk.push(w-.3,.2,0);
 }
 p.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));p.setAttribute('skinIndex',new T.Uint16BufferAttribute(index,4));
 p.morphTargetsRelative=true;p.morphAttributes.position=[new T.Float32BufferAttribute(draw,3),new T.Float32BufferAttribute(talk,3)];
 const mesh=new T.SkinnedMesh(p,new T.MeshStandardMaterial());mesh.frustumCulled=false;mesh.castShadow=true;
 root.add(mesh);root.updateMatrixWorld(true);mesh.bind(new T.Skeleton([a,b]),new T.Matrix4());
 return {a,b,root,p,mesh};
}

test('Skin envelopes contain every deformed vertex across turns, overlapping morphs, squats and changed scale',()=>{
 const {a,b,root,p,mesh}=rigExample(),bounds=createActorBounds(T),out=new T.Box3(),v=V();
 for(let i=0;i<120;i++){
  const t=i*.13;
  root.position.set(18*Math.sin(t),.4,31*Math.cos(t));
  root.scale.set(1+.12*Math.sin(t),.93,1.01);root.rotation.y=t;
  a.position.y=1+.64*Math.cos(t);a.rotation.x=t;b.rotation.y=t*1.17;
  mesh.morphTargetInfluences[0]=Math.sin(t);mesh.morphTargetInfluences[1]=Math.cos(t);
  root.updateMatrixWorld(true);mesh.skeleton.update();
  assert.ok(bounds.fit(root,out));assert.ok(bounds.castsShadow);
  for(let n=0;n<p.attributes.position.count;n++){
   mesh.getVertexPosition(n,v);v.applyMatrix4(mesh.matrixWorld);assert.ok(out.containsPoint(v));
  }
 }
 mesh.morphTargetInfluences[0]=1.01;assert.equal(bounds.fit(root,out),false);mesh.morphTargetInfluences[0]=0;
 p.attributes.skinWeight.setX(0,-1);p.attributes.skinWeight.needsUpdate=true;
 assert.equal(bounds.fit(root,out),false);
});

test('Incomplete, detached, unsupported or updated skins stay visible until a valid envelope is available',()=>{
 const {root,mesh,p}=rigExample(),v=createActorBounds(T,{budget:0}),b=new T.Box3();
 assert.equal(v.fit(root,b),false);
 const active=createActorBounds(T);
 assert.equal(active.fit(root,b),true);
 mesh.bindMode='detached';assert.equal(active.fit(root,b),false);mesh.bindMode='attached';
 p.morphAttributes.position[0].setX(0,19);p.morphAttributes.position[0].needsUpdate=true;
 assert.ok(active.fit(root,b));assert.ok(b.max.x>17);
 mesh.material.displacementMap=new T.Texture();assert.equal(active.fit(root,b),false);
});

test('An interrupted pass, an isolated scene, disabled optimization and disposal all relinquish ownership',()=>{
 const {scene,root,renderer,camera,create,draw,update}=base(),node=block(3.55,1,7);root.add(node);
 let prepared=0,ended=0;
 const before=scene.onBeforeRender=()=>prepared++,after=scene.onAfterRender=()=>ended++;
 const vis=create([node]);update();scene.onBeforeRender(renderer,scene,camera,null);
 assert.equal(node.visible,false);vis.restore();assert.equal(node.visible,true);
 root.visible=false;draw(()=>assert.equal(node.visible,true));root.visible=true;
 vis.enabled=false;draw(()=>assert.equal(node.visible,true));vis.enabled=true;
 draw(()=>assert.equal(node.visible,false));assert.equal(node.visible,true);
 assert.equal(prepared,4);assert.equal(ended,3);
 vis.dispose();vis.dispose();assert.equal(scene.onBeforeRender,before);assert.equal(scene.onAfterRender,after);assert.equal(vis.enabled,false);
 assert.equal(createInteriorVisibility(T,scene,root,{walls:[],structure:null,props:[]}),null);
});

test('The torch may reject a shadow only when the projected caster also fits inside the solid back face',()=>{
 const {camera,scene,structure,renderer,update}=base(),v=createInteriorFrustum(T,scene,gate,structure);
 const torch=new T.SpotLight(0xffeed3,30,30,.8);torch.position.copy(camera.position);torch.target.position.set(3.6,1,7);
 torch.castShadow=structure.castShadow=true;scene.add(torch,torch.target);renderer.shadowMap.enabled=true;
 const inner=box(3.6,1,7);
 function reason(){update();v.prepare(camera,renderer);return v.hidden(inner,true);}
 assert.equal(reason(),2);
 torch.position.set(-2.2,1.2,0);assert.equal(reason(),0);
 torch.position.copy(camera.position);
 structure.material.shadowSide=T.FrontSide;assert.equal(reason(),0);structure.material.shadowSide=null;
 structure.castShadow=false;assert.equal(reason(),0);structure.castShadow=true;
 structure.customDepthMaterial=new T.MeshDepthMaterial();assert.equal(reason(),0);
});

test('Actor-bound warmup spreads a large mesh across passes and invalidates a reused geometry when its data changes',()=>{
 const {root,mesh,p}=rigExample(),b=new T.Box3(),a=createActorBounds(T,{budget:15});
 const count=p.attributes.position.count;
 let passes=0,total=0;
 for(;passes<count;passes++){
  a.reset();const ready=a.fit(root,b);
  assert.ok(a.vertices<=15);total+=a.vertices;
  if(ready)break;
 }
 assert.equal(total,count);assert.ok(passes>1);
 const resumed=createActorBounds(T,{budget:0});assert.equal(resumed.fit(root,b),true);
 mesh.geometry.attributes.position.needsUpdate=true;
 assert.equal(resumed.fit(root,b),false);
});

test('A direct camera with a shadow pass keeps full instance buffers until the frame identifier advances',()=>{
 const {scene,root,renderer,camera,create,draw,update}=base(),g=new T.Group();
 const a=new T.InstancedMesh(new T.BoxGeometry(.4,.1,.4),new T.MeshStandardMaterial(),2),mx=new T.Matrix4();
 a.setMatrixAt(0,mx.makeTranslation(0,1.5,4));a.setMatrixAt(1,mx.makeTranslation(0,1.5,-4));g.add(a);root.add(g);
 const light=new T.SpotLight(0xffebcc,4,20,.55);light.position.set(0,1,0);light.target.position.set(0,1,8);light.castShadow=true;
 scene.add(light,light.target);
 renderer.info={render:{frame:5}};renderer.shadowMap.enabled=true;
 const v=create([g]);draw(()=>assert.equal(a.count,2));
 renderer.info.render.frame=6;renderer.shadowMap.autoUpdate=false;draw(()=>assert.equal(a.count,2));
 renderer.info.render.frame=7;draw(()=>assert.equal(a.count,1));
 renderer.info.render.frame=8;renderer.shadowMap.autoUpdate=true;
 update();scene.onBeforeRender(renderer,scene,camera,{depthTexture:{}});assert.equal(a.count,1);scene.onAfterRender(renderer,scene,camera);
 assert.equal(a.count,2);v.dispose();
});

test('The helmet feed gets an independent aperture and restores pre-hidden pawns and the player camera',async()=>{
 const {captureHelmetFeed}=await import('../../src/spee/rendering/camera-view.mjs');
 const {scene,root,renderer,camera,create,draw,update}=base(),marine=block(3.6,1,7),hidden=block(-3.6,1,7);
 root.add(marine,hidden);hidden.visible=false;scene.add(camera);
 const helmet=new T.PerspectiveCamera(65,4/3,.12,100),vis=create([marine,hidden]);
 helmet.position.set(3.5,1.8,5);helmet.lookAt(3.6,1,7);
 const target={width:256,height:192};let active=null,feeds=0;
 Object.assign(renderer,{toneMapping:T.ACESFilmicToneMapping,getRenderTarget:()=>active,setRenderTarget:t=>active=t,clear(){},
  render(world,cam){
   update();cam.updateMatrixWorld(true);world.onBeforeRender(this,world,cam,active);
   try{
    assert.equal(active,target);assert.equal(camera.visible,false);assert.equal(cam,helmet);
    assert.equal(hidden.visible,false);assert.equal(marine.visible,true);feeds++;
   }finally{world.onAfterRender(this,world,cam);}
  }});
 draw(()=>assert.equal(marine.visible,false));
 captureHelmetFeed(T,renderer,scene,helmet,target,[camera,hidden]);
 assert.equal(active,null);assert.equal(camera.visible,true);assert.equal(hidden.visible,false);assert.equal(feeds,1);
 draw(()=>assert.equal(marine.visible,false));assert.equal(marine.visible,true);vis.dispose();
});

test('Actual GLB joints and morph channels of the two human rigs and the warrior stay within the measured boxes',async()=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
 const {readFile}=await import('node:fs/promises');
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const id of ['human-male','human-female','xeno-warrior']){
  const b=await readFile(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const actors=[];scene.traverse(o=>{if(o.isSkinnedMesh)actors.push(o);});
  assert.ok(actors.length>0);
  // One dense section plus, when present, a section controlled by morphs.
  actors.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);
  const contact=actors.find(a=>a.morphTargetInfluences?.length);
  for(const mesh of new Set([actors[0],contact].filter(Boolean))){
   const out=new T.Box3(),point=V(),bounds=createActorBounds(T);
   scene.updateMatrixWorld(true);
   let ready=false;
   for(let p=0;p<128&&!ready;p++){bounds.reset();ready=bounds.fit(mesh,out);}
   assert.ok(ready,id+' / '+mesh.name);
   for(let angle=0;angle<4;angle++){
    scene.position.set(angle*1.35,1.2,-4.6);scene.rotation.y=angle*.7;
    mesh.skeleton.bones.forEach((o,i)=>{o.rotation.z+=.017*Math.sin(angle+i);});
    mesh.morphTargetInfluences?.fill(angle/3);
    scene.updateMatrixWorld(true);mesh.skeleton.update();
    bounds.reset();assert.ok(bounds.fit(mesh,out));
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i+=Math.max(1,Math.floor(pos.count/1200))){
     mesh.getVertexPosition(i,point);point.applyMatrix4(mesh.matrixWorld);
     assert.ok(out.containsPoint(point),id+' / '+mesh.name+' / '+i);
    }
   }
  }
 }
});
