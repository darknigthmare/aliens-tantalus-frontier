// Fixed indoor sources, camera switches, packed lookup and real Three hooks.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {MISSIONS,TRAINING,AVP_MISSION} from '../../src/spee/game/catalog.mjs';
import {createHubSite,createMissionSite} from '../../src/spee/game/site.mjs';
import {buildLampCells,lampIndices,GRID_STEP,LAMP_RANGE,ATLAS_WIDTH,MAX_GROUPS,MAX_LAMPS} from '../../src/spee/rendering/lamp-cells.mjs';
import {createRoomLights} from '../../src/spee/rendering/clustered-lamps.mjs';
import {ROOM_LIGHTS,insertLampShader} from '../../src/spee/rendering/clustered-material.mjs';
import {createMaterialLayers} from '../../src/spee/rendering/material-layers.mjs';
import {enhance,environmentFor} from '../../src/spee/rendering/surface-maps.mjs';

const caps={isWebGL2:true,maxTextures:16,maxFragmentUniforms:256,maxTextureSize:2048};
const near=(a,b,tol=1.e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const tone=0xe8f1f4,red=0xff3b22;
function rig(site=createHubSite('C'),cap=caps,n=7){
 const scene=new T.Scene(),renderer={capabilities:cap};
 const pool=Array.from({length:n},()=>new T.PointLight(tone,0,LAMP_RANGE,1.7));scene.add(...pool);
 const room=createRoomLights(T,scene,renderer,site,pool,{tone,lived:true});
 room.update({x:10,z:20},{},0);
 return {scene,renderer,pool,room,site};
}
function wireMaterial(scene,m){
 const o=new T.Mesh(new T.BoxGeometry(),m);scene.add(o);return o;
}
function shader(m,lib='standard'){
 const s={fragmentShader:T.ShaderLib[lib].fragmentShader,vertexShader:T.ShaderLib[lib].vertexShader,uniforms:{},defines:{}};
 m.onBeforeCompile(s,null);return s;
}
const packets=room=>{
 const s={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};room.patch(s);return s.uniforms;
};
const snapshot=pool=>pool.map(l=>[...l.position.toArray(),l.intensity,l.color.getHex(),l.layers.mask]);
const duplicate=n=>Array.from({length:n},()=>({x:-6.2,y:4,z:5}));
const layout=lamps=>({indoor:true,height:3,lamps});

test('V226 fixed light cells cover every fixture sphere and room centre in the mission and hub catalogues',()=>{
 const sites=[...'ABCD'].map(id=>createHubSite(id)).concat([...MISSIONS,...TRAINING,AVP_MISSION].filter(m=>!m.hub).map(m=>createMissionSite(m,2183)));
 let total=0,samples=0,peak=0,cost=0,max=0;
 for(const site of sites){
  const lamps=site.lamps;
  if(!site.indoor||lamps.length<=7)continue;
  const g=buildLampCells(lamps);assert.ok(!g.reason,site.id+' '+g.reason);
  assert.ok(g.bytes<=2**20&&g.height<=512&&g.peak<=3*MAX_GROUPS);
  total++;peak=Math.max(g.peak,peak);cost+=g.bytes;max=Math.max(max,g.bytes);
  const check=(p,i)=>{
   const ids=lampIndices(g,p);
   assert.ok(ids.includes(i),[site.id,i,JSON.stringify(p)].join(' '));
   assert.deepEqual(ids,[...new Set(ids)].sort((a,b)=>a-b));samples++;
  };
  lamps.forEach((l,i)=>{
   const x=l.x,y=l.y-.35,z=l.z;
   near(g.data[(i+1)*4],x,.0001);near(g.data[(i+1)*4+1],y,.0001);near(g.data[(i+1)*4+2],z,.0001);
   check({x,y,z},i);
   for(let j=0;j<39;j++){
    const up=j/19-1,yaw=j*2.399963,span=Math.sqrt(Math.max(0,1-up*up))*LAMP_RANGE;
    check({x:x+Math.cos(yaw)*span,y:y+up*LAMP_RANGE,z:z+Math.sin(yaw)*span},i);
   }
   for(const r of site.rooms){
    const p={x:r.x,y:site.ground(r.x,r.z)+1.2,z:r.z};
    if(Math.hypot(p.x-x,p.y-y,p.z-z)<LAMP_RANGE)check(p,i);
   }
  });
 }
 assert.ok(total>=51&&samples>30000&&peak>=9);
 console.log('cells',JSON.stringify({total,samples,peak,meanBytes:Math.round(cost/total),maxBytes:max}));
});
test('V226 no silent truncation for dense, invalid or huge layouts. Exact 18-source tails and empty space are valid',()=>{
 const count=MAX_GROUPS*3,lamps=duplicate(count),g=buildLampCells(lamps),eye={x:-6,y:1,z:5};
 assert.deepEqual(lampIndices(g,eye),lamps.map((_,i)=>i));
 assert.deepEqual(lampIndices(g,{x:-100,y:0,z:100}),[]);
 assert.equal(buildLampCells(duplicate(count+1)).reason,'density');
 assert.equal(buildLampCells([]).reason,'count');assert.equal(buildLampCells(duplicate(MAX_LAMPS+1)).reason,'count');
 assert.equal(buildLampCells([...lamps,{x:NaN,y:0,z:0}]).reason,'bounds');
 assert.equal(buildLampCells([...lamps,{x:500000,y:0,z:0}]).reason,'footprint');
 assert.equal(buildLampCells(lamps,2).reason,'footprint');
 assert.deepEqual(buildLampCells(lamps).data,g.data);
 const {room,pool}=rig(layout(duplicate(count+1)));
 assert.ok(!room.enable(true));assert.equal(room.stats().reason,'density');
 assert.ok(pool.every(l=>l.layers.mask===1));room.dispose();
});
test('V226 unsupported devices, exteriors and short rows stay native, with no atlas allocation',()=>{
 for(const r of [rig(layout(duplicate(7))),rig({...layout(duplicate(10)),indoor:false}),
  ...[{isWebGL2:false},{maxTextures:15},{maxFragmentUniforms:247},{maxTextureSize:ATLAS_WIDTH-1}].map(c=>rig(undefined,{...caps,...c}))]){
  assert.equal(r.scene[ROOM_LIGHTS],undefined);
  assert.equal(r.room.enable(true),false);
  assert.equal(r.room.stats().bytes,0);assert.ok(r.pool.every(l=>l.layers.mask===1));r.room.dispose();
 }
});
test('V226 fixture phase and emergency wiring stay fixed on high, lower-tier camera feeds keep their circuits',()=>{
 const lamps=Array.from({length:10},(_,i)=>({x:i-4.5,y:2,z:0,flicker:true}));
 for(const n of [3,5,7]){
  const {room,pool}=rig(layout(lamps),caps,n),measure=x=>{
   room.update({x,z:0},{alarm:1},0);
   return pool.map(l=>({x:l.position.x,color:l.color.getHex(),power:l.intensity/(1-Math.abs(x-l.position.x)/34)}));
  };
  const a=measure(-.001),b=measure(.001);
  assert.notEqual(a[0].x,b[0].x);
  for(const entry of b){
   const prev=a.find(s=>s.x===entry.x);
   const id=n===7?entry.x+4.5:b.indexOf(entry);
   assert.equal(entry.color,id%2?red:tone);
   near(entry.power,34*(Math.sin(id)+Math.sin(entry.x)>.35?1:.12));
   if(prev&&n===7){near(prev.power,entry.power);assert.equal(prev.color,entry.color);}
  }
  room.dispose();
 }
});
test('V226 day, night, alarm, emergency lighting and mirror-safe positions use the same source record',()=>{
 const {room,pool,scene,site}=rig();
 const torch=new T.SpotLight(tone,10),crew=new T.SpotLight(red,7),flash=new T.PointLight(tone,40);
 scene.add(torch,crew,flash);const mobile=snapshot([torch,crew,flash]);
 assert.equal(room.stats().bytes,0);pool[1].layers.enable(2);const ordinary=snapshot(pool);
 assert.ok(room.enable(true));const binding=packets(room),drive=binding.uSPEELampDrive.value;
 assert.equal(binding.uSPEELampOrigin.value.w,1/GRID_STEP);
 assert.equal(binding.uSPEELampAtlas.value.type,T.FloatType);
 assert.ok(pool.every(l=>l.layers.mask===0));assert.ok(drive.filter(x=>x>0).length>7);
 const day=drive.slice();
 room.update({x:10,z:20},{dark:true,alarm:1},0);
 day.forEach((v,i)=>near(drive[i],v*.05*(i%2?-1:1)));
 room.update({x:10,z:20},{},0);
 const order=snapshot(pool);
 assert.throws(()=>room.withCamera({x:-16,z:0},()=>{
  assert.notDeepEqual(drive,day);const remote=drive.slice();
  room.withCamera({x:7,z:30},()=>assert.notDeepEqual(drive,remote));
  assert.deepEqual(drive,remote);throw new Error('test abort');
 }),/test abort/);
 assert.deepEqual(drive,day);assert.deepEqual(snapshot(pool),order);
 room.update({x:10,z:20},{off:true},0);
 assert.ok(drive.some(v=>v<0)&&drive.every(v=>v<=0));
 const s=site.lamps.reduce((sum,l,i)=>sum-Math.min(0,drive[i])/(day[i]||1),0);
 near(s,.1);
 room.update({x:10,z:20},{},0);room.enable(false);
 assert.deepEqual(snapshot(pool),ordinary);assert.deepEqual(snapshot([torch,crew,flash]),mobile);
 let freed=0;binding.uSPEELampAtlas.value.addEventListener('dispose',()=>freed++);
 room.dispose();room.dispose();assert.equal(freed,1);assert.equal(scene[ROOM_LIGHTS],undefined);
 assert.equal(binding.uSPEELampOrigin.value.w,0);assert.equal(binding.uSPEELampAtlas.value,null);
});

test('V226 material layers compose with direct PBR, visor glass and authored surfaces, including new and hidden models',()=>{
 const {room,pool,scene,renderer}=rig(),manager=createMaterialLayers(T,renderer,{makeWorker:null});
 const metal=enhance(new T.MeshStandardMaterial({metalness:.8,roughness:.2}),'armor');
 const skin=enhance(new T.MeshStandardMaterial(),'skin');
 const lens=new T.MeshPhysicalMaterial({transparent:true,opacity:.2,clearcoat:1});
 const panel=new T.MeshBasicMaterial({transparent:true,opacity:.8});
 const hooks=[metal,skin,lens,panel].map(m=>m.onBeforeCompile);
 const meshes=[metal,skin,lens,panel].map(m=>wireMaterial(scene,m));
 meshes[0].name='weapon';meshes[2].userData.noDetail=true;
 manager.prepare(scene,{level:2});assert.equal(room.stats().bytes,0);
 const old=shader(metal);assert.ok(old.uniforms.uSPEENormalHeightSpec);assert.ok(!old.uniforms.uSPEELampAtlas);
 manager.prepare(scene,{level:2,extended:true});
 assert.ok(room.stats().active);const out=shader(metal);
 assert.ok(out.uniforms.uSPEENormalHeightSpec&&out.uniforms.uSPEELampAtlas);
 assert.match(out.fragmentShader,/RE_Direct\(directLight,geometryPosition/);
 assert.equal(shader(lens,'physical').uniforms.uSPEELampAtlas,out.uniforms.uSPEELampAtlas);
 assert.ok(!shader(lens,'physical').uniforms.uSPEENormalHeightSpec);
 const subsurface=shader(skin);assert.match(subsurface.fragmentShader,/#define RE_Direct RE_Direct_Under/);
 assert.match(subsurface.fragmentShader,/uSPEELampDrive/);assert.equal(panel.onBeforeCompile,hooks[3]);
 // A new mesh must receive the current lighting hook on the same draw.
 const late=new T.MeshStandardMaterial();const moving=wireMaterial(scene,late);
 manager.prepare(scene,{level:2,extended:true,time:.001});assert.ok(shader(late).uniforms.uSPEELampAtlas);
 moving.visible=false;
 manager.prepare(scene,{level:2,time:.002});
 assert.equal(room.stats().active,false);assert.ok(pool.every(l=>l.layers.mask===1));
 assert.equal(late.onBeforeCompile,T.Material.prototype.onBeforeCompile);
 assert.ok(!shader(metal).uniforms.uSPEELampAtlas&&shader(metal).uniforms.uSPEENormalHeightSpec);
 // The option also works without microdetail, then turns off for a second
 // scene layer. Its camera frame is not the fixed frame of the room.
 manager.prepare(scene,{level:0,extended:true});
 assert.ok(shader(metal).uniforms.uSPEELampAtlas&&!shader(metal).uniforms.uSPEENormalHeightSpec);
 manager.prepare(scene,{level:0,extended:true,foreground:{scene:new T.Scene()}});
 assert.equal(room.stats().active,false);
 manager.dispose();room.dispose();
 [metal,skin,lens,panel].forEach((m,i)=>assert.equal(m.onBeforeCompile,hooks[i]));
});
test('V226 reuse of a clip variant can rebind the atlas exactly once. Unexpected shaders fail closed',()=>{
 const s={fragmentShader:T.ShaderLib.physical.fragmentShader,uniforms:{}};
 assert.ok(insertLampShader(s,{uSPEELampDrive:1}));
 assert.ok(insertLampShader(s,{uSPEELampDrive:2}));
 assert.equal(s.uniforms.uSPEELampDrive,2);
 assert.equal(s.fragmentShader.match(/uniform vec4 uSPEELampDrive/g).length,1);
 assert.ok(!insertLampShader({fragmentShader:'void main(){}'},{}));
 const {room,renderer,scene,pool}=rig(),manager=createMaterialLayers(T,renderer,{makeWorker:null});
 const lamp=new T.MeshStandardMaterial();wireMaterial(scene,lamp);
 manager.prepare(scene,{level:0,extended:true});assert.ok(room.stats().active);
 const unknown=wireMaterial(scene,new T.ShaderMaterial({lights:true}));
 manager.prepare(scene,{level:0,extended:true});assert.ok(!room.stats().active);
 unknown.visible=false;
 manager.prepare(scene,{level:0,extended:true});assert.ok(room.stats().active);
 room.patch({fragmentShader:'void main(){}'});
 manager.prepare(scene,{level:0,extended:true});
 assert.equal(room.stats().reason,'shader');assert.ok(!room.stats().active);
 assert.ok(pool.every(l=>l.layers.mask===1));manager.dispose();room.dispose();
});
test('V226 a moving fixture invalidates the static grid without constraining a mobile torch',()=>{
 const {site,room,scene,pool}=rig();assert.ok(room.enable(true));
 const aim=new T.SpotLight(tone,33);scene.add(aim);
 site.lamps[0].x+=.5;
 const {x,z}=site.lamps[0];room.update({x,z},{dark:true},1);
 assert.equal(room.stats().reason,'moving');assert.ok(!room.stats().active&&!room.enable(true));
 assert.equal(pool[0].position.x,x);assert.equal(aim.intensity,33);assert.equal(aim.layers.mask,1);
 room.dispose();
});

test('V226 cloned clipping hooks can leave the room and return to the exact authored binding',()=>{
 const {room,renderer,scene}=rig(),manager=createMaterialLayers(T,renderer,{makeWorker:null});
 const metal=enhance(new T.MeshStandardMaterial(),'skin');
 const authored=metal.onBeforeCompile,prior=metal.customProgramCacheKey;
 wireMaterial(scene,metal);manager.prepare(scene,{level:0,extended:true});
 const copy=metal.clone();copy.onBeforeCompile=metal.onBeforeCompile;copy.customProgramCacheKey=metal.customProgramCacheKey;
 wireMaterial(scene,copy);
 manager.prepare(scene,{level:0,extended:true});
 assert.equal(copy.customProgramCacheKey(),metal.customProgramCacheKey());
 assert.equal(shader(copy).fragmentShader.match(/uniform vec4 uSPEELampDrive/g).length,1);
 manager.prepare(scene,{level:0});
 assert.equal(copy.onBeforeCompile,authored);assert.equal(copy.customProgramCacheKey,prior);
 assert.ok(!shader(copy).uniforms.uSPEELampAtlas);manager.dispose();room.dispose();
});
test('V226 an imported physical material with too many samplers keeps the whole native pool on constrained hardware',()=>{
 const {room,pool,renderer,scene}=rig(),manager=createMaterialLayers(T,renderer,{makeWorker:null});
 const lens=new T.MeshPhysicalMaterial();wireMaterial(scene,lens);
 manager.prepare(scene,{level:0,extended:true});assert.ok(room.stats().active);
 for(const key of ['map','normalMap','metalnessMap','roughnessMap','clearcoatMap','clearcoatNormalMap','aoMap','alphaMap','specularColorMap'])lens[key]=new T.Texture();
 lens.needsUpdate=true;
 manager.prepare(scene,{level:0,extended:true});
 assert.equal(room.stats().reason,'samplers');assert.ok(!room.stats().active&&pool.every(l=>l.layers.mask===1));
 manager.dispose();room.dispose();
});

test('V226 the 4x and 8x scopes retain the actual firing socket across third person, switches and wall contacts',async()=>{
 const {createGameView}=await import('../../src/spee/rendering/game-view.mjs');
 const {loanGun,rangeOptions}=await import('../../src/spee/game/firing-range.mjs');
 const {createFieldOperation}=await import('../../src/spee/game/field-sim.mjs');
 const {SHAPE}=await import('../../src/spee/rendering/effect-batch.mjs');
 const previous=globalThis.document,noop=()=>{},gradient=()=>({addColorStop:noop});
 globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  const canvas={},ctx=new Proxy({canvas,measureText:t=>({width:String(t).length*9}),
   createLinearGradient:gradient,createRadialGradient:gradient,
   getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
  {get:(o,k)=>k in o?o[k]:noop});canvas.getContext=()=>ctx;return canvas;
 }};
 try{
  for(const [optic,zoom]of [['afe-sargodha',4],['optic-8x',8]]){
   const rifle='m42a_scope_rifle',pistol='m4a3_service_pistol',gun=loanGun(rifle,{parts:{optic}});
   const mission=MISSIONS.find(m=>m.id==='ch03-uscss-alcor');
   const op=createFieldOperation({...rangeOptions(gun,{}),mission,seed:2183}),{player:p,site}=op;op.enemies.length=0;
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.6,.03,100);scene.add(camera);
   const stage={root:new T.Group(),ambient:new T.AmbientLight(0xffffff,1),sun:null,air:{lights:[],sky:null,colour:new T.Color(0),density:.03},update(){},reflect(){},dispose(){}};
   const v=createGameView(T,scene,camera,site,{op,stage,quality:1});
   const tick=(count,input={},third=false)=>{
    let events;
    for(let i=0;i<count;i++){
     op.step(.04,{yaw:p.yaw,pitch:p.pitch,...input});
     events=op.drain();for(const e of events)v.event(e);
     v.update(.04,{time:op.time,aim:!!input.aim,third,shakeOn:false,calmOn:true});
     scene.updateMatrixWorld(true);
    }
    return events;
   };
   const fire=(id,contact=false)=>{
    const aim=id===rifle,prior=v.weaponFX.frame.emissions;
    const event=tick(1,{aim,fire:true}).find(e=>e.type==='shot');assert.equal(event?.weapon,id);
    assert.equal(v.weaponFX.frame.emissions,prior+(contact?0:1));
    const light=v.air.lights[0],held=camera.getObjectByName('player-held'),w=held.getObjectByName(id);
    assert.equal(held.visible,!aim);assert.ok(w?.userData.muzzle);
    const socket=w.localToWorld(new T.Vector3(...w.userData.muzzle));
    const {attributes:a,instanceCount:n}=v.weaponFX.mesh.geometry;
    if(contact){
     assert.ok(event.wall&&event.end[2]-p.z<.48&&light.intensity<.0001);
     assert.ok(socket.z>event.end[2]);
    }else{
     assert.ok(light.intensity>0&&light.layers.mask===1);
     assert.ok(light.position.distanceTo(socket)<.00001);
     const local=camera.worldToLocal(socket.clone());
     if(aim)assert.ok(local.y>-.22&&Math.abs(local.x)<.055,local.toArray().join(','));
     let attached=0;
     for(let i=0;i<n;i++)if(a.aEnd.getW(i)===SHAPE.flash&&socket.distanceTo(new T.Vector3().fromBufferAttribute(a.aStart,i))<.0001)attached++;
     assert.ok(attached>0);
    }
   };
   try{
    tick(1,{},true);tick(18,{aim:true},true);
    assert.equal(op.optic.zoom,zoom);assert.ok(v.opticView.opacity>.95);fire(rifle);
    tick(25);assert.ok(op.switchWeapon(pistol));tick(38);fire(pistol);assert.ok(!v.opticView.opacity);
    tick(25);assert.ok(op.switchWeapon(rifle));tick(38);
    const d=site.doors.find(d=>d.axis==='z');d.open=0;d.welded=true;
    Object.assign(p,{x:d.x,y:site.ground(d.x,d.z-.5),z:d.z-.5,yaw:0,pitch:0});
    tick(18,{aim:true});fire(rifle,true);
   }finally{v.dispose();}
  }
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('V226 only live environments return after context loss, including hidden scenes and a second renderer',()=>{
 const baked=[],released=[];
 class Generator{
  constructor(renderer){this.renderer=renderer;}
  fromScene(){
   const rt=new T.WebGLRenderTarget(1,1);
   rt.texture.generation=baked.push(this.renderer);
   rt.addEventListener('dispose',()=>{released.push(rt);rt.texture.generation=0;});
   return rt;
  }
  dispose(){}
 }
 const three={...T,PMREMGenerator:Generator};
 function device(){
  let target=null,face=4,level=1;
  return {domElement:new EventTarget(),getRenderTarget:()=>target,getActiveCubeFace:()=>face,getActiveMipmapLevel:()=>level,
   initRenderTarget(t){assert.equal(t.texture.generation,0);},
   setRenderTarget(o,f=0,l=0){target=o;face=f;level=l;},
   copyFramebufferToTexture(t){t.generation=target.texture.generation;},
   lost(){this.domElement.dispatchEvent(new Event('webglcontextlost'));},
   restored(){this.domElement.dispatchEvent(new Event('webglcontextrestored'));}};
 }
 const a=device(),b=device(),from=(renderer,scene,own,key='ship')=>environmentFor(three,renderer,key,{lamp:0xabcdef},scene,own);
 const player=new T.Scene(),replay=new T.Scene(),gone=new T.Scene(),deck=[],clip=[],old=[],remote=[];
 player.environment=from(a,player,deck);replay.environment=from(a,replay,clip);
 assert.equal(player.environment,replay.environment);
 const handover=[];assert.equal(from(a,replay,handover),player.environment);
 gone.environment=from(a,gone,old,'unused');
 const other=from(b,new T.Scene(),remote);assert.notEqual(other,player.environment);
 const viewer=player.environment;player.visible=false;
 for(const x of [...deck,...handover,...old]){x.dispose();x.dispose();}
 assert.equal(baked.length,3);a.lost();assert.equal(viewer.generation,0);assert.equal(other.generation,3);
 a.restored();
 assert.equal(baked.length,4);assert.equal(released.length,3);
 assert.equal(a.getRenderTarget(),null);assert.equal(a.getActiveCubeFace(),4);assert.equal(a.getActiveMipmapLevel(),1);
 assert.equal(viewer.generation,4);assert.equal(replay.environment,viewer);assert.equal(gone.environment.generation,0);
 player.visible=true;replay.visible=false;a.lost();a.restored();assert.equal(replay.environment.generation,5);
 a.lost();clip[0].dispose();a.restored();assert.equal(baked.length,5);
 const next=from(a,player,deck);assert.notEqual(next,viewer);assert.equal(next.generation,6);
 assert.equal(other.generation,3);
});
