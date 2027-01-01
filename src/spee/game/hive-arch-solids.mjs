import {HIVE_ARCH_COLLISION_DATA as data} from './hive-arch-collision-data.mjs';
import {hiveArchY,hiveArchPlacements} from './hive-layout.mjs';
// Simulation uses the shipped mesh without Three or asynchronous loading.
function unpack(text,Type,bytes=4,signed=false){
 const raw=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),view=new DataView(raw.buffer),out=new Type(raw.length/bytes);
 for(let i=0;i<out.length;i++)out[i]=bytes===2?view.getUint16(i*2,true):signed?view.getInt32(i*4,true):view.getFloat32(i*4,true);
 return out;
}
const positions=unpack(data.positions,Float32Array),indices=unpack(data.indices,data.indexBytes===2?Uint16Array:Uint32Array,data.indexBytes),bounds=unpack(data.bvhBounds,Float32Array),nodes=unpack(data.bvhNodes,Int32Array,4,true),fitted=new Map();
function fittedY(height){let out=fitted.get(height);if(!out){out=new Float32Array(positions.length/3);for(let i=0;i<out.length;i++)out[i]=hiveArchY(positions[i*3+1],height);fitted.set(height,out);}return out;}
export const HIVE_ARCH_PHYSICS=Object.freeze({version:1,sourceSha256:data.source.sha256,triangles:data.source.triangles,rayPolicy:data.rayPolicy,bodyPolicy:data.bodyPolicy,bodyBandHeight:data.bodyBandHeight,proxiesPerInstance:data.proxies.length});
function localBoundsHit(o,d,at,height,best){
 let near=0,far=best;
 for(let k=0;k<3;k++){
  const lo=(k===1?hiveArchY(bounds[at+k],height):bounds[at+k])-2e-6,hi=(k===1?hiveArchY(bounds[at+k+3],height):bounds[at+k+3])+2e-6;
  if(Math.abs(d[k])<1e-12){if(o[k]<lo||o[k]>hi)return false;continue;}
  let a=(lo-o[k])/d[k],b=(hi-o[k])/d[k];if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);if(near>far)return false;
 }return true;
}
function triangleDistance(o,d,triangle,Y,best){
 const i=indices[triangle*3],j=indices[triangle*3+1],k=indices[triangle*3+2],ax=positions[i*3],ay=Y[i],az=positions[i*3+2],e1x=positions[j*3]-ax,e1y=Y[j]-ay,e1z=positions[j*3+2]-az,e2x=positions[k*3]-ax,e2y=Y[k]-ay,e2z=positions[k*3+2]-az,
 px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;
 if(Math.abs(det)<1e-12)return best;
 const tx=o[0]-ax,ty=o[1]-ay,tz=o[2]-az,u=(tx*px+ty*py+tz*pz)/det;if(u< -1e-9||u>1+1e-9)return best;
 const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)/det;if(v< -1e-9||u+v>1+1e-9)return best;
 const t=(e2x*qx+e2y*qy+e2z*qz)/det;return t>1e-6&&t<best?t:best;
}
function localRay(o,d,height,best){
 const Y=fittedY(height),stack=[0];
 while(stack.length){const id=stack.pop();if(!localBoundsHit(o,d,id*6,height,best))continue;const at=id*4,count=nodes[at+3];if(count){for(let i=nodes[at+2],end=i+count;i<end;i++)best=triangleDistance(o,d,i,Y,best);}else stack.push(nodes[at],nodes[at+1]);}
 return best;
}
export function hiveArchRay(instances,o,d,max){
 let best=max;
 for(const q of instances){const x=o[0]-q.x,z=o[2]-q.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw),origin=[c*x-s*z,o[1]-q.y,s*x+c*z],direction=[c*d[0]-s*d[2],d[1],s*d[0]+c*d[2]];
  if(localBoundsHit(origin,direction,0,q.height,best))best=localRay(origin,direction,q.height,best);
 }return best;
}
export function installHiveArchSolids(site){
 if(site.hiveArchSolids)return site;
 const instances=hiveArchPlacements(site);if(!instances.length)return site;
 for(const [i,q]of instances.entries())for(const [j,b]of data.proxies.entries()){
  const c=Math.cos(q.yaw),s=Math.sin(q.yaw),points=[b.min[0],b.max[0]].flatMap(x=>[b.min[2],b.max[2]].map(z=>[q.x+c*x+s*z,q.z-s*x+c*z]));
  site.boxes.push({id:`hive-arch:${i}:band:${j}`,owner:'hive-arch',mat:'prop',queryRole:'body',min:[Math.min(...points.map(p=>p[0])),q.y+b.min[1],Math.min(...points.map(p=>p[1]))],max:[Math.max(...points.map(p=>p[0])),q.y+b.max[1],Math.max(...points.map(p=>p[1]))],provenance:data.bodyPolicy});
 }
 const previous=site.solidRayDistance;
 site.solidRayDistance=(o,d,max)=>hiveArchRay(instances,o,d,previous?previous(o,d,max):max);
 site.hiveArchSolids={...HIVE_ARCH_PHYSICS,instances};return site;
}
