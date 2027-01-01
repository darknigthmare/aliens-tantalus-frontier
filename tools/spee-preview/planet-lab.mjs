// Dev-only harness. Use the same light rig, near/far and render modules as gameplay.
import * as T from 'three';
import {createPlanetStage} from '../../src/spee/rendering/planet-stage.mjs';
export async function planetLab(modules={},options={}){
 const src=name=>import(/* @vite-ignore */ '/@fs/'+name);
 const {base='',tiles,sky,solar,terrain,layers}=modules;
 const load=id=>!id?{}:typeof id==='string'?src(base+id):id;
 const {SOLAR_SYSTEM}=await load(solar),{terrainHeight}=await load(terrain);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,innerWidth/innerHeight,.05,1e8);
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 renderer.setSize(innerWidth,innerHeight);
 document.documentElement.style.cssText='background:#000;overflow:hidden';document.body.replaceChildren(renderer.domElement);document.body.style.margin=0;
 const stage=createPlanetStage(T,scene,{...await load(tiles),...await load(sky),...await load(layers),renderer,...options});
 const body=SOLAR_SYSTEM?.bodies.find(b=>b.id==='earth')??{id:'earth',name:'Earth',kind:'rock',radiusM:6371008,massKg:5.97e24,gravity:9.80665,orbitM:149597870700,pressurePa:101325,seed:'earth',rotationS:86164,parentId:'sun'};
 const f={body,lat:.45,lon:.05,altitudeM:366000,speedMps:7800,verticalMps:0,time:0,sun:new T.Vector3(-.43,.25,.77).normalize(),camera,quality:2,calm:false,yaw:0,pitch:-.42,roll:0};
 function draw(next={}){
  Object.assign(f,next);
  if(typeof f.body==='string')f.body=SOLAR_SYSTEM.bodies.find(b=>b.id===f.body);
  const ground=terrainHeight?.(f.body,f.lat,f.lon)??0;
  if('heightM' in next)f.altitudeM=ground+next.heightM;
  f.heightM=f.altitudeM-ground;
  camera.position.set(0,f.altitudeM,0);camera.rotation.set(f.pitch,Math.PI+f.yaw,f.roll,'YXZ');
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  stage.update(f);renderer.render(scene,camera);
  const {render,memory}=renderer.info;
  return {ground,near:camera.near,far:camera.far,calls:render.calls,triangles:render.triangles,...memory,tiles:stage.tiles?.stats?.()};
 }
 const dispose=()=>{stage.dispose();renderer.dispose();renderer.domElement.remove();};
 return {draw,dispose,scene,renderer,stage,camera,f,T,SOLAR_SYSTEM};
}
