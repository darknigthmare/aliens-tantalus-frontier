// A CPU-only mesh packet. Typed arrays also form the complete worker payload.
// Keep ECEF positions in doubles until subtracting the observer, even on mobile.
import {direction} from '../core/terrain.mjs';

const axes=new Map();
function basis(face){
 if(!axes.has(face)){
  const origin=direction(face,0,0);
  const tangent=(a,b)=>direction(face,a,b).map((v,i)=>Math.round(v*Math.SQRT2-origin[i]));
  axes.set(face,[origin,tangent(1,0),tangent(0,1)]);
 }
 return axes.get(face);
}
import {terrainSample,terrainProfile} from '../game/planet-terrain.mjs';

const linear=Float32Array.from({length:256},(_,i)=>i<11?i/3294.6:((i/255+.055)/1.055)**2.4);
export const tileBytes=n=>(n+1)**2*(8*3+4*3+4*3+2);

export function buildPlanetTile(body,t,n){
 const width=n+1,count=width*width,position=new Float64Array(count*3),normal=new Float32Array(count*3);
 const color=new Float32Array(count*3),channels=new Uint8Array(count*2),p=terrainProfile(body),a={};
 const scale=2/2**t.level,[o,s,b]=basis(t.face);
 for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k++){
  const u=(t.x+i/n)*scale-1,v=(t.y+j/n)*scale-1,inv=1/Math.sqrt(1+u*u+v*v);
  const x=(o[0]+s[0]*u+b[0]*v)*inv,y=(o[1]+s[1]*u+b[1]*v)*inv,z=(o[2]+s[2]*u+b[2]*v)*inv;
  const height=terrainSample(body,p,x,y,z,a),r=body.radiusM+height;
  position[k*3]=r*x;position[k*3+1]=r*y;position[k*3+2]=r*z;
  color[k*3]=linear[a.color>>>16];color[k*3+1]=linear[a.color>>>8&255];color[k*3+2]=linear[a.color&255];
  channels[k*2]=255*a.water;channels[k*2+1]=Math.round(255*a.light);
 }
 // Centred tangents at each sample. Remove the one-sided chord's artificial
 // tilt at the outer row on large cells by projecting onto the tangent plane.
 for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k+=3){
  const u=i?k-3:k,v=i<n?k+3:k,w=j?k-width*3:k,q=j<n?k+width*3:k;
  let ax=position[v]-position[u],ay=position[v+1]-position[u+1],az=position[v+2]-position[u+2];
  let bx=position[q]-position[w],by=position[q+1]-position[w+1],bz=position[q+2]-position[w+2];
  const r2=position[k]*position[k]+position[k+1]*position[k+1]+position[k+2]*position[k+2];
  if(i===n||i===0){
   const f=(i===n?-1:1)*.5*(ax*ax+ay*ay+az*az)/r2;
   ax+=position[k]*f;ay+=position[k+1]*f;az+=position[k+2]*f;
  }
  if(j===n||j===0){
   const f=(j===n?-1:1)*.5*(bx*bx+by*by+bz*bz)/r2;
   bx+=position[k]*f;by+=position[k+1]*f;bz+=position[k+2]*f;
  }
  const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,s=1/Math.sqrt(x*x+y*y+z*z);
  normal[k]=x*s;normal[k+1]=y*s;normal[k+2]=z*s;
 }
 return {id:t.id,t,n,position,normal,color,channels};
}
export function planetBuffers(tile){
 return [tile.position.buffer,tile.normal.buffer,tile.color.buffer,tile.channels.buffer];
}
