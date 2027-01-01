import {DERELICT_ARCH_COLLISION_DATA as data} from './derelict-arch-collision-data.mjs';

// Only the shipped arch is decoded here. Rendering/Three and asynchronous asset
// loading remain outside the simulation. Buffers are private to this module.
function unpack(text,Type,signed=false){
 const raw=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),view=new DataView(raw.buffer),out=new Type(raw.length/4);
 for(let i=0;i<out.length;i++)out[i]=signed?view.getInt32(i*4,true):view.getFloat32(i*4,true);
 return out;
}
const triangles=unpack(data.trianglePositions,Float32Array),bounds=unpack(data.bvhBounds,Float32Array),nodes=unpack(data.bvhNodes,Int32Array,true);
export const DERELICT_ARCH_PHYSICS=Object.freeze({version:1,sourceSha256:data.source.sha256,triangles:data.source.triangles,
 rayPolicy:data.rayPolicy,bodyPolicy:data.bodyPolicy,bodyBandHeight:data.bodyBandHeight,proxiesPerInstance:data.proxies.length});
function intersects(o,d,b,offset,best){
 let near=0,far=best;
 for(let k=0;k<3;k++){
  const lo=b[offset+k]-1e-5,hi=b[offset+k+3]+1e-5;
  if(Math.abs(d[k])<1e-12){if(o[k]<lo||o[k]>hi)return false;continue;}
  let a=(lo-o[k])/d[k],c=(hi-o[k])/d[k];if(a>c)[a,c]=[c,a];near=Math.max(near,a);far=Math.min(far,c);if(near>far)return false;
 }return true;
}
function triangleDistance(o,d,at,best){
 const ax=triangles[at],ay=triangles[at+1],az=triangles[at+2],e1x=triangles[at+3]-ax,e1y=triangles[at+4]-ay,e1z=triangles[at+5]-az,
 e2x=triangles[at+6]-ax,e2y=triangles[at+7]-ay,e2z=triangles[at+8]-az,
 px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;
 if(Math.abs(det)<1e-12)return best;
 const tx=o[0]-ax,ty=o[1]-ay,tz=o[2]-az,u=(tx*px+ty*py+tz*pz)/det;if(u< -1e-9||u>1+1e-9)return best;
 const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)/det;if(v< -1e-9||u+v>1+1e-9)return best;
 const t=(e2x*qx+e2y*qy+e2z*qz)/det;return t>1e-6&&t<best?t:best;
}
function localRay(o,d,best){
 const stack=[0];
 while(stack.length){const id=stack.pop();if(!intersects(o,d,bounds,id*6,best))continue;const at=id*4,count=nodes[at+3];
  if(count){for(let i=nodes[at+2],end=i+count;i<end;i++)best=triangleDistance(o,d,i*9,best);}
  else stack.push(nodes[at],nodes[at+1]);
 }return best;
}
export function derelictArchRay(instances,o,d,max){
 let best=max;const origin=[0,0,0],direction=[d[0],0,d[2]];
 for(const q of instances){if(!intersects(o,d,q.bounds,0,best))continue;
  origin[0]=o[0]-q.x;origin[1]=o[1]/q.sy;origin[2]=o[2]-q.z;direction[1]=d[1]/q.sy;
  // The transformed direction is deliberately not normalised: its parameter
  // remains world distance for the renderer's Y-only scale.
  best=localRay(origin,direction,best);
 }return best;
}
export function installDerelictArchSolids(site){
 if(!['homage-derelict','homage-derelict-rpg'].includes(site.id)||site.derelictArchSolids)return site;
 const instances=site.derelictRibs.flatMap(q=>[-3,0,3].map(dz=>({x:q.x,z:q.z+dz,sy:q.height/5.3,
  bounds:[q.x+data.bounds[0],data.bounds[1]*q.height/5.3,q.z+dz+data.bounds[2],q.x+data.bounds[3],data.bounds[4]*q.height/5.3,q.z+dz+data.bounds[5]]})));
 for(const [i,q]of instances.entries())for(const [j,b]of data.proxies.entries())site.boxes.push({id:`derelict-arch:${i}:band:${j}`,mat:'prop',queryRole:'body',
  min:[q.x+b.min[0],b.min[1]*q.sy,q.z+b.min[2]],max:[q.x+b.max[0],b.max[1]*q.sy,q.z+b.max[2]],provenance:data.bodyPolicy});
 // The existing one-metre chart misses the measured lateral zigzag. Only
 // this detached RPG atlas needs quarter-metre cells; the film chart stays unchanged.
 if(site.id==='homage-derelict-rpg')site.navStep=.25;
 site.derelictArchSolids={...DERELICT_ARCH_PHYSICS,instances};
 site.solidRayDistance=(o,d,max)=>derelictArchRay(instances,o,d,max);
 return site;
}
