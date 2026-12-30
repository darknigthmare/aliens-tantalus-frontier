import test from 'node:test';
import assert from 'node:assert/strict';
import {CANONICAL_ASSET_SPECS_V184,LOD_LEVELS,GLTF_ANIMATION_CYCLES,buildCanonicalGlbAsset,validateGlbBinary} from '../src/spee/core/glb-builder.mjs';
import {createLodGlbGroup,stepGlbProceduralAnimation,instantiateCanonicalGlb,disposeGlbInstance} from '../src/spee/rendering/glb-loader.mjs';
import {createDiegeticAudioSynth} from '../src/spee/rendering/audio-synth.mjs';

function mockThree(){
 return {
  RepeatWrapping:1000,
  Group:class{constructor(){this.children=[];this.visible=true;this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}};this.rotation={x:0,y:0,z:0};this.scale={set(){}};}add(c){this.children.push(c);}},
  Color:class{constructor(r,g,b){this.r=r;this.g=g;this.b=b;}},
  DataTexture:class{constructor(d,w,h){this.data=d;this.width=w;this.height=h;this.disposed=false;}dispose(){this.disposed=true;}},
  MeshStandardMaterial:class{constructor(o){Object.assign(this,o);this.disposed=false;}dispose(){this.disposed=true;}},
  BufferAttribute:class{constructor(a,s){this.array=a;this.itemSize=s;}},
  BufferGeometry:class{constructor(){this.attributes={};this.index=null;this.disposed=false;}setAttribute(k,v){this.attributes[k]=v;}setIndex(v){this.index=v;}dispose(){this.disposed=true;}},
  Mesh:class{constructor(g,m){this.geometry=g;this.material=m;}}
 };
}

test('All 30 canonical GLB assets support monotonic LOD0/LOD1/LOD2 tiers, real glTF 2.0 animations, LOD switching, and clean disposal',()=>{
 assert.deepEqual(LOD_LEVELS,[0,1,2]);
 assert.equal(GLTF_ANIMATION_CYCLES.length,4);
 for(const id of Object.keys(CANONICAL_ASSET_SPECS_V184)){
  const l0=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:0}).bytes);
  const l1=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:1}).bytes);
  const l2=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:2}).bytes);
  assert.ok(l0.triangles>=l1.triangles&&l1.triangles>=l2.triangles&&l2.triangles>=12,'non-monotonic LOD for '+id);
  assert.equal(l2.lod,2);
 }

 const T=mockThree();
 for(const cycle of GLTF_ANIMATION_CYCLES){
  const glb=buildCanonicalGlbAsset('ua571c-sentry-gun',{lod:0,animation:cycle});
  const info=validateGlbBinary(glb.bytes);
  assert.equal(info.hasAnimation,true);
  assert.equal(info.animationName,cycle);
  assert.equal(info.nodeCount,2);
  const inst=instantiateCanonicalGlb(T,'ua571c-sentry-gun',{animation:cycle});
  const step=stepGlbProceduralAnimation(inst,0.75);
  assert.equal(step.applied,true);
  disposeGlbInstance(inst);
 }

 const lodGroup=createLodGlbGroup(T,'uss-sulaco-conestoga',{distances:[0,18,45]});
 assert.equal(lodGroup.activeLod,0);
 assert.equal(lodGroup.updateLod(22),1);
 assert.equal(lodGroup.tiers[1].inst.group.visible,true);
 assert.equal(lodGroup.tiers[0].inst.group.visible,false);
 assert.equal(lodGroup.updateLod(60),2);
 assert.equal(lodGroup.tiers[2].inst.group.visible,true);
 lodGroup.dispose();
 assert.ok(lodGroup.tiers.every(t=>t.inst.textures.every(tx=>tx.disposed===true)));
});

test('WebAudio 3D PannerNode spatializes directional M314 pings, ceiling vent creaks, and EVA vacuum muffle',()=>{
 let pannersCreated=0,lastPannerPos=null,lastFilterFreq=18000;
 const mockCtx=()=>({
  currentTime:0,sampleRate:44100,state:'running',
  destination:{},
  listener:{pos:null,setPosition(x,y,z){this.pos=[x,y,z];},setOrientation(){}},
  createGain:()=>({gain:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}),
  createBiquadFilter:()=>({type:'lowpass',frequency:{get value(){return lastFilterFreq;},set value(v){lastFilterFreq=v;},setValueAtTime(){}},connect(){}}),
  createOscillator:()=>({type:'sine',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}}),
  createBuffer:(_,len)=>({getChannelData:()=>new Float32Array(len)}),
  createBufferSource:()=>({buffer:null,connect(){},start(){},stop(){}}),
  createPanner:()=>{pannersCreated+=1;return {panningModel:'',distanceModel:'',refDistance:1,maxDistance:10,setPosition(x,y,z){lastPannerPos=[x,y,z];},connect(){}};},
  close(){}
 });
 const synth=createDiegeticAudioSynth(mockCtx);
 synth.setEnabled(true);
 const ping=synth.playSpatialMotionPing([4,0,3],[0,0,0],{rangeM:30,listenerYaw:0.5});
 assert.equal(ping.played,true);
 assert.equal(ping.spatialized,true);
 assert.equal(ping.distanceM,5);
 assert.deepEqual(lastPannerPos,[4,0,3]);

 const creak=synth.playSpatialVentCreak([-2,3,1],[0,1.6,0]);
 assert.equal(creak.played,true);
 assert.equal(creak.spatialized,true);
 assert.equal(pannersCreated,2);

 synth.setEvaVacuumMuffle(true);
 assert.equal(synth.evaMode,true);
 assert.equal(lastFilterFreq,260);
 synth.dispose();
});
