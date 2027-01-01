import {createRelayViews} from './planet-relay-views.mjs';
import {createFlightDeck} from './flight-deck.mjs';
import {createPlanetStage} from './planet-stage.mjs';
import {createPlanetTiles} from './planet-tiles.mjs';
import {createPlanetSiteView} from './planet-site-view.mjs';
import {createSkyShells} from './sky-shells.mjs';
import {createSolarSky} from './solar-sky.mjs';
import {createStellarVault} from './stellar-vault.mjs';
import {skyLighting,terrainLighting} from '../game/air-layers.mjs';
import {shared} from './surface-maps.mjs';
import {bound,wrap} from '../game/orbital-mechanics.mjs';
import {initFigures} from './figures.mjs';

export function createSpaceView(T,scene,camera,sim,options={}){
 initFigures(T);
 const before={fog:scene.fog,background:scene.background,intensity:scene.environmentIntensity,
  fov:camera.fov,near:camera.near,far:camera.far,exposure:options.renderer?.toneMappingExposure};
 scene.fog=null;scene.background=new T.Color(0x020508);scene.environmentIntensity=.38;
 shared.planarMatrix.value??=new T.Matrix4();shared.planarOn.value=shared.wet.value=shared.caustic.value=0;
 const stage=createPlanetStage(T,scene,{createPlanetTiles,createSkyShells,skyLighting,terrainLighting,getSite:()=>sim.site,worker:options.worker??true,renderer:options.renderer});
 const solar=createSolarSky(T,scene),stars=createStellarVault(T,scene,sim.atlas),deck=createFlightDeck(T,sim,options);
 const surface=createPlanetSiteView(T,scene,options),relays=createRelayViews(T);
 let last=null,closed=false,fg=null,clock=0,pressure=0,volume=true;
 function update(dt=0,{quality=1,calm=false,lookYaw=0,lookPitch=0,zoom=1,fov=74,time,atmosphere=true,texturePages=true}={}){
  if(closed)return;
  clock=time??clock+dt;
  const f=sim.observer({pilotEye:deck.eye});
  f.camera=camera;f.quality=Math.max(0,quality-(pressure>=3?1:0));f.calm=calm;f.atmosphere=atmosphere;
  f.viewportHeight=options.renderer?.domElement?.height;f.texturePages=texturePages;
  f.environment=scene.environment;
  shared.time.value=clock;
  const parked=f.role==='ship'&&!f.airborne&&sim.s.camera===1&&!sim.site?.cabin?.active;
  if(f.airborne||parked){
   deck.prepare(f,{clock,dt,lookYaw,lookPitch,zoom,fov});
   fg=deck;
   camera.fov=f.viewFov;
   camera.rotation.set(f.viewPitch,Math.PI+f.viewYaw,f.viewRoll,'YXZ');
   if(f.skipPrimary)camera.position.set(0,0,0);
   else camera.position.set(f.eyeOffset.x,f.altitudeM+f.eyeOffset.y,f.eyeOffset.z);
  }else{
   fg=null;
   const look=!f.station&&(f.role==='ship'||f.role==='apc');
   f.viewYaw=wrap(f.yaw+(look?lookYaw:0));
   f.viewPitch=bound(f.pitch+(look?lookPitch:0),-1.55,1.55);
   camera.position.set(0,f.altitudeM,0);
   camera.rotation.set(f.viewPitch,Math.PI+f.viewYaw,f.roll??0,'YXZ');
   camera.fov=f.fov??fov;
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  f.relayViews=relays(f,sim.site);
  solar.update(f);stage.update(f);stars.update(f);
  surface.update(f,sim.site);
  if(surface.main)surface.main.root.visible=!parked&&!sim.site?.land.away;
  if(fg)deck.light(f,stage.lamp);
  if(options.renderer)options.renderer.toneMappingExposure=options.exposure??1.19;
  last=f;return last;
 }
 function volumeLevel(level,p,calm){
  pressure=p;volume=level>0;deck.volumeLevel(level,p,calm);
 }
 function dispose(){
  if(closed)return;
  closed=true;last=fg=null;surface.dispose();stage.dispose();stars.dispose();solar.dispose();deck.dispose();
  scene.fog=before.fog;scene.background=before.background;scene.environmentIntensity=before.intensity;
  if(options.renderer)options.renderer.toneMappingExposure=before.exposure;
  camera.near=before.near;camera.far=before.far;camera.fov=before.fov;camera.updateProjectionMatrix();
 }
 return {get foreground(){return fg;},get frame(){return last;},deck,stars,stage,solar,surface,
  update,dispose,volumeLevel,
  stats:()=>({closed,pressure,volume,stars:stars.stats(),tiles:stage.tiles.stats(),sky:stage.sky.stats(),system:solar.stats(),atlas:sim.atlas.stats()})};
}
