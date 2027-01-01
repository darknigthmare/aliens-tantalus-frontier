import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createDeckClipView} from '../../src/spee/rendering/deck-clip-view.mjs';
import {createGameView} from '../../src/spee/rendering/game-view.mjs';
import {enhance,shared} from '../../src/spee/rendering/surface-maps.mjs';

// Kinematic/material fixture, using the real Three classes and game view. It
// does not claim a GPU pixel comparison; the native preview covers that path.
globalThis.document={createElement(type){assert.equal(type,'canvas');const c={width:1,height:1},noop=()=>{},context=new Proxy({canvas:c,measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});c.getContext=()=>context;return c;}};
const chart=()=>({deckBounds:{mid:{minX:-60,maxX:60,minZ:-45,maxZ:81},low:{minX:64.5,maxX:85.5,minZ:4.5,maxZ:25.5}},deckAt:x=>x<62.25?'mid':'low'});
const mesh=(m=new T.MeshStandardMaterial())=>new T.Mesh(new T.BoxGeometry(1,1,1),m);
const inside=(m,x,z)=>m.clippingPlanes.every(p=>p.distanceToPoint(new T.Vector3(x,0,z))>=0);

test('four local planes isolate MID and LOW, including the nearby exterior, without moving either chart',()=>{
 const renderer={localClippingEnabled:false},site=chart(),own=[],root=new T.Group(),m=mesh(),clip=createDeckClipView(T,renderer,site,own);root.add(m);clip.apply(root);const material=m.material,planes=material.clippingPlanes;
 assert.equal(renderer.localClippingEnabled,true);assert.equal(planes.length,4);assert.equal(material.clipIntersection,false);assert.equal(material.clipShadows,true);
 assert.equal(clip.update({x:54,z:10}),'mid');assert.ok(inside(material,54,10));assert.ok(inside(material,-60,-45));assert.ok(inside(material,60,81));
 for(const [x,z]of [[60.01,10],[-60.01,10],[0,-45.01],[0,81.01],[70,10]])assert.equal(inside(material,x,z),false,`MID excludes ${x},${z}`);
 assert.equal(clip.update({x:70,z:10}),'low');assert.equal(m.material,material);assert.equal(m.material.clippingPlanes,planes);assert.ok(inside(material,70,10));assert.ok(inside(material,64.5,4.5));assert.equal(inside(material,54,10),false);assert.equal(inside(material,80,26),false);assert.deepEqual(m.position.toArray(),[0,0,0]);clip.dispose();
});

test('one clone per shared material retains surface shader hooks, uniforms, maps and material arrays',()=>{
 const renderer={localClippingEnabled:false},own=[],clip=createDeckClipView(T,renderer,chart(),own),root=new T.Group(),texture=new T.Texture(),source=enhance(new T.MeshStandardMaterial({map:texture}),'hull'),uniform={value:new T.Color(0xabcdef)};
 source.userData.uniforms={testUniform:uniform};const sourceData=source.userData,sourcePlanes=source.clippingPlanes,arr=[source,source],a=mesh(source),b=mesh(arr),elsewhere=mesh(source);root.add(a,b);clip.apply(root);clip.update({x:0});
 const copy=a.material;assert.notEqual(copy,source);assert.equal(b.material[0],copy);assert.equal(b.material[1],copy);assert.equal(own.length,1);assert.equal(elsewhere.material,source);assert.equal(source.clippingPlanes,sourcePlanes);assert.equal(source.userData,sourceData);assert.notEqual(copy.userData,sourceData);assert.equal(copy.userData.uniforms,source.userData.uniforms);assert.equal(copy.map,texture);
 assert.equal(copy.onBeforeCompile,source.onBeforeCompile);assert.equal(copy.customProgramCacheKey,source.customProgramCacheKey);assert.equal(copy.customProgramCacheKey(),source.customProgramCacheKey());
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};copy.onBeforeCompile(shader,renderer);assert.equal(shader.uniforms.testUniform,uniform);assert.equal(shader.uniforms.uWet,shared.wet);assert.match(shader.vertexShader,/vW=w4.xyz/);assert.match(shader.fragmentShader,/#include <clipping_planes_fragment>/);
 const afterArray=b.material;clip.apply(root);assert.equal(b.material,afterArray);assert.equal(own.length,1);const later=mesh(copy);root.add(later);clip.apply(root);assert.equal(later.material,copy);assert.equal(own.length,1);
 clip.dispose();assert.equal(a.material,source);assert.equal(b.material,arr);assert.equal(later.material,source);assert.equal(elsewhere.material,source);assert.equal(own.length,0);
});

test('sky and ground subtrees stay untouched; disposal restores shared sources and renderer state once',()=>{
 const renderer={localClippingEnabled:true},keep=new T.Texture(),source=new T.MeshBasicMaterial({map:keep}),a=mesh(source),sky=new T.Group(),ground=mesh(source),skyChild=mesh(source),root=new T.Group(),own=[keep];sky.add(skyChild);root.add(a,sky,ground);const clip=createDeckClipView(T,renderer,chart(),own);clip.apply(root,[sky,ground]);clip.update({x:0});
 assert.notEqual(a.material,source);assert.equal(skyChild.material,source);assert.equal(ground.material,source);let copies=0,sources=0,textures=0,geometry=0;a.material.addEventListener('dispose',()=>copies++);source.addEventListener('dispose',()=>sources++);keep.addEventListener('dispose',()=>textures++);a.geometry.addEventListener('dispose',()=>geometry++);
 clip.dispose();clip.dispose();assert.equal(a.material,source);assert.equal(renderer.localClippingEnabled,true);assert.equal(copies,1);assert.equal(sources,0);assert.equal(textures,0);assert.equal(geometry,0);assert.deepEqual(own,[keep]);
 const plainRenderer={localClippingEnabled:false},plain=mesh(source),legacy=createDeckClipView(T,plainRenderer,{deckAt:()=>null},own);legacy.apply(plain);legacy.update({x:0});legacy.dispose();assert.equal(plain.material,source);assert.equal(plainRenderer.localClippingEnabled,false);assert.deepEqual(own,[keep]);
});

function livingView(decked=true){
 const site={ground:()=>0,boxes:[],doors:[],flags:[],points:[],height:3,zeroG:false,indoor:false,...(decked?chart():{})},scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.6,.01,100);scene.add(camera);
 const player={x:54,y:0,z:10,yaw:0,pitch:0,moving:0,grounded:true,down:0,tracker:false,welding:null,reach:0,reloading:0,recoil:0},op={player,site,body:{s:{dressed:{},breath:0,shaking:0,chill:0}},mission:{objectives:[]},arsenal:{state:{activeWeapon:'m4a3_pistol',activeLed:'12',torchBatteryPct:100}},time:0,armed:true,objectiveIndex:0,enemies:[],mates:[],civilians:[],eggs:[],cocoons:[],traces:[],loot:[{id:'mid-loot',kind:'ammo',x:54,y:0,z:10},{id:'low-loot',kind:'med',x:70,y:0,z:10}],turrets:[],pools:[],flares:[],projectiles:[]},stage={ambient:new T.AmbientLight(0xffffff,1),sun:null,air:{lights:[],sky:null},update(){},reflect(){},dispose(){}},view=createGameView(T,scene,camera,site,{op,stage,quality:0});
 const update=()=>{op.time+=1/60;view.update(1/60,{time:op.time});scene.updateMatrixWorld(true);};update();const at=x=>view.root.children.find(q=>q.position.x===x&&q.position.z===10&&q.children.length>0);return {site,scene,camera,view,player,op,update,mid:at(54),low:at(70)};
}

test('dynamic actors from the other chart disappear and return, while FPS hands and weapon remain visible',()=>{
 const f=livingView();assert.ok(f.mid);assert.ok(f.low);assert.equal(f.mid.visible,true);assert.equal(f.low.visible,false);const held=f.camera.getObjectByName('player-held'),gun=held.getObjectByName('m4a3_pistol');assert.ok(gun);assert.equal(held.visible,true);assert.ok(held.children.length>1,'the real FPS forearms remain attached');assert.equal(gun.visible,true);
 f.player.x=70;f.update();assert.equal(f.mid.visible,false);assert.equal(f.low.visible,true);assert.equal(held.visible,true);assert.equal(gun.visible,true);f.player.x=54;f.update();assert.equal(f.mid.visible,true);assert.equal(f.low.visible,false);
 f.op.loot[1].taken=true;f.update();assert.equal(f.low.parent,null,'inactive actors still follow normal removal');f.op.loot[1].taken=false;f.update();assert.equal(f.view.root.children.filter(q=>q.position.x===70&&q.position.z===10&&q.children.length>0).length,1);f.view.dispose();
});

test('sites without chart bounds retain their existing actors across the same camera positions',()=>{
 const f=livingView(false);assert.equal(f.mid.visible,true);assert.equal(f.low.visible,true);f.player.x=70;f.update();assert.equal(f.mid.visible,true);assert.equal(f.low.visible,true);f.view.dispose();
});

test('a normally hidden NPC stays hidden when chart masking is released',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.6,.01,100),site={...chart(),ground:()=>0,boxes:[],doors:[],flags:[],points:[],height:3,indoor:false},player={x:54,y:0,z:10,yaw:0,pitch:0,moving:0,grounded:true},npc={id:'low-npc',outfit:'civil',i:0,x:70,y:0,z:10,yaw:0,moving:0,crowd:true},walker={player,npcs:[npc]},stage={ambient:new T.AmbientLight(0xffffff,1),sun:null,air:{lights:[],sky:null},update(){},reflect(){},dispose(){}};scene.add(camera);
 const view=createGameView(T,scene,camera,site,{walker,stage,quality:0}),update=()=>view.update(1/60);update();const body=view.root.children.find(o=>o.position.x===70&&o.position.z===10&&o.children.length>0);assert.ok(body);assert.equal(body.visible,false);
 npc.hidden=true;player.x=70;update();assert.equal(body.visible,false,'leaving the chart mask does not expose a hidden NPC');npc.hidden=false;update();assert.equal(body.visible,true);player.x=54;update();assert.equal(body.visible,false);player.x=70;update();assert.equal(body.visible,true);view.dispose();
});
