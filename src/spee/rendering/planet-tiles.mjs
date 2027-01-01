import {terrainHeight,terrainKey} from '../game/planet-terrain.mjs';
import {surfaceLimits,createSurfacePlanner} from './planet-lod.mjs';
import {createPlanetStream} from './planet-stream.mjs';
import {joinPlanetTiles} from './planet-join.mjs';
import {createSurfaceMaterial} from './planet-material.mjs';

function surfaceBatch(T,scene,body,limits,options){
 const {leaves,n}=limits,count=(n+1)**2,max=leaves*count;
 const createSkin=texturePages=>createSurfaceMaterial(T,body,options.cloudDomain,options.projection,
  {quality:limits.quality,renderer:options.renderer,texturePages});
 const geometry=new T.BufferGeometry();
 let enabled=options.texturePages!==false,skin=createSkin(enabled);
 function attribute(array,width,normalized=false){
  return new T.BufferAttribute(array,width,normalized).setUsage(T.DynamicDrawUsage);
 }
 const position=attribute(new Float32Array(max*3),3),normal=attribute(new Float32Array(max*3),3);
 const color=attribute(new Float32Array(max*3),3),channels=attribute(new Uint8Array(max*2),2,true);
 const index=attribute(new Uint32Array(leaves*(6*n*n+12*n)),1);
 geometry.setIndex(index);geometry.setAttribute('position',position);geometry.setAttribute('normal',normal);
 geometry.setAttribute('color',color);geometry.setAttribute('surfaceChannels',channels);
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),body.radiusM*1.1);
 const mesh=new T.Mesh(geometry,skin.material);
 mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.name='SPEE · '+body.id+' · terrain';scene.add(mesh);
 const batchBytes=[index,position,normal,color,channels].reduce((s,a)=>s+a.array.byteLength,0);
 let live=[],stitches=0,level=0,joins=0,priorEye=null;
 function upload(attr,elements){
  attr.clearUpdateRanges();attr.addUpdateRange(0,elements);attr.needsUpdate=true;
 }
 function update(f,{basis,eye},packets){
  const visible=packets.length,vertices=visible*count;
  mesh.visible=visible>0;
  if(!mesh.visible){live=[];level=0;geometry.setDrawRange(0,0);stitches=0;return;}
  const rebuild=live.length!==visible||live.some((q,i)=>q!==packets[i]);
  if(rebuild){
   level=0;
   for(let i=0;i<visible;i++){
    const tile=packets[i],k=i*count;
    level=Math.max(level,tile.t.level);
    normal.array.set(tile.normal,k*3);color.array.set(tile.color,k*3);channels.array.set(tile.channels,k*2);
   }
   const result=joinPlanetTiles(packets,n,index.array);
   upload(index,result.used);upload(normal,vertices*3);upload(color,vertices*3);upload(channels,vertices*2);
   geometry.setDrawRange(0,result.used);stitches=result.stitches;joins++;live=packets;
  }
  // Subtract in double precision before the only Float32 conversion. The
  // mesh basis then rotates the small deltas, avoiding planetary cancellation.
  if(rebuild||!priorEye||priorEye.some((v,i)=>eye[i]!==v)){
   const [x,y,z]=eye,out=position.array;
   for(let j=0;j<packets.length;j++){
    const src=packets[j].position;
    let k=j*count*3;
    for(let i=0;i<src.length;i+=3){out[k++]=src[i]-x;out[k++]=src[i+1]-y;out[k++]=src[i+2]-z;}
   }
   priorEye=eye;geometry.boundingSphere.center.set(-x,-y,-z);upload(position,vertices*3);
  }
  mesh.matrix.set(...basis.west,0,...basis.up,f.altitudeM,...basis.north,0,0,0,0,1);
  mesh.matrixWorldNeedsUpdate=true;
  if(enabled!==(f.texturePages!==false)){
   enabled=f.texturePages!==false;
   skin.dispose();skin=createSkin(enabled);mesh.material=skin.material;
  }
  skin.update(f,eye,basis,packets);
 }
 function stats(){return {visible:live.length,triangles:geometry.drawRange.count/3,level,stitches,joins,batchBytes,textureBytes:skin.textureBytes,
  textureGpuBytes:skin.textureGpuBytes,pages:skin.pages()};}
 function dispose(){scene.remove(mesh);geometry.dispose();skin.dispose();live=[];}
 return {mesh,update,stats,dispose};
}

export function createPlanetTiles(T,scene,options={}){
 const planner=createSurfacePlanner(T);
 let session=null,closed=false,restarts=0,cancelled=0,snapshot={};
 function clear(){
  if(!session)return;
  session.stream.dispose();cancelled+=session.stream.stats().cancelled;
  session.batch.dispose();session=null;planner.clear();
 }
 function update(f){
  if(closed)return;
  const limits=surfaceLimits(f.quality??1),key=terrainKey(f.body)+'/'+limits.n;
  if(key!==session?.key){
   clear();restarts++;
   session={key,stream:createPlanetStream(f.body,limits,options),batch:surfaceBatch(T,scene,f.body,limits,{...options,texturePages:f.texturePages})};
  }
  const plan=planner.plan(f,limits),packets=session.stream.select(plan);
  session.batch.update(f,plan,packets);
  snapshot={quality:limits.quality,body:f.body.id,target:plan.target,visited:plan.counts.visited,
   frustum:plan.counts.frustum,horizon:plan.counts.horizon,horizonAngle:plan.horizon,
   groundM:terrainHeight(f.body,f.lat,f.lon),limit:limits.leaves,key};
 }
 function stats(){
  const s=session?.stream.stats();
  return {disposed:closed,restarts,...snapshot,...session?.batch.stats(),...s,
   cancelled:cancelled+(s?.cancelled||0),pending:s?.pending||0,bytes:s?.bytes||0};
 }
 function dispose(){if(!closed){clear();closed=true;snapshot={};}}
 return {update,stats,dispose,invalidate:clear,get mesh(){return session?.batch.mesh??null;}};
}
