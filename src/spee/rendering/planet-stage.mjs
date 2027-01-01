// A single local frame in metres, centred on the radius directly below the craft.
// The surface, sky and craft share one projection. The star catalogue uses the same
// orientation with distances projected onto a remote vault, out of the depth buffer.
import {createPlanetIllumination} from './planet-illumination.mjs';
export function setFlightRange(camera,frame){
 if(frame.skipPrimary){
  camera.near=1;camera.far=50000;camera.updateProjectionMatrix();
  return {near:1,far:50000,horizon:0};
 }
 const r=frame.body.radiusM,h=Math.max(0,frame.heightM),a=Math.max(0,frame.altitudeM);
 const horizon=Math.sqrt(a*(2*r+a));
 const near=Math.max(.035,Math.min(h*.008,Math.max(.06,a*.002))),far=Math.max(12000,2.1*r+a,horizon*2);
 if(camera.near!==near||camera.far!==far){camera.near=near;camera.far=far;camera.updateProjectionMatrix();}
 return {near,far,horizon};
}
export function createPlanetStage(T,scene,{createPlanetTiles,createSkyShells,skyLighting,terrainLighting,...options}={}){
 const lamp=new T.DirectionalLight(0xffefd7,3.8),ambient=new T.HemisphereLight(0xbdd9ff,0xa18e7d,.42);
 scene.add(lamp,lamp.target,ambient);
 const sky=createSkyShells?.(T,scene,options);
 const illumination=options.getSite?createPlanetIllumination(T,scene,options.getSite):null;
 const tiles=createPlanetTiles?.(T,scene,{...options,cloudDomain:sky?.cloudDomain,projection:illumination?.surface});
 function update(f){
  setFlightRange(f.camera,f);f.camera.updateMatrixWorld(true);
  const c=skyLighting?.(f);f.terrainLighting=terrainLighting?.(f)??c;
  lamp.target.position.copy(f.camera.position);
  lamp.position.copy(f.camera.position).addScaledVector(f.sun,400);
  lamp.color.set(c?.sunColor??0xffefd7);lamp.intensity=c?.sunPower??3.8;
  ambient.color.set(c?.skyColor??0xbdd9ff);ambient.groundColor.set(c?.groundColor??0xa18e7d);ambient.intensity=c?.ambient??.42;
  sky?.update(f);illumination?.update(f);
  if(f.skipPrimary)tiles?.invalidate();else tiles?.update(f);
 }
 function dispose(){tiles?.dispose();sky?.dispose();illumination?.dispose();scene.remove(lamp,lamp.target,ambient);lamp.dispose();ambient.dispose();}
 return {update,dispose,tiles,sky,lamp,ambient,illumination};
}
