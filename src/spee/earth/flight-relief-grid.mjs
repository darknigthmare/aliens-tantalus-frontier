// Quantize once, BEFORE publishing the height field. Every subsequent
// restore feeds the very same Float32 samples to the terrain and deck.
import {makeEarthPatch} from '../game/planet-maps.mjs';
import {projection} from './shapes.mjs';

const N=129,SIZE=N*N,DEG=180/Math.PI;
export const MAX_LAT=84/DEG;
export function radiusFor(lat){
 // Keep the square within sixteen Z14 tiles even near the arctic circle.
 return Math.min(1024,Math.floor(3000*Math.cos(lat)));
}
export function localProjection(p){
 return projection(Math.min(84,Math.max(-84,p.lat*DEG)),p.lon*DEG);
}
function encode(bytes){
 let raw='';
 for(let i=0;i<bytes.length;i+=4096)raw+=String.fromCharCode(...bytes.subarray(i,i+4096));
 return btoa(raw);
}
function sum({version,lat,lon,radiusM,lo,hi,data}){
 // Adler-32 catches accidental truncation or changes to coordinates.
 const text=[version,lat,lon,radiusM,lo,hi,data].join('/');
 let a=1,b=0;
 for(let i=0;i<text.length;i++){
  a=(a+text.charCodeAt(i))%65521;
  b=(b+a)%65521;
 }
 return b*65536+a;
}
// Allocate the code range on either side of one exact zero. A narrow
// band of positive beach or negative seafloor stays on its own side.
const zeroCode=(lo,hi)=>lo>=0||hi<=0?-1:Math.max(1,Math.min(65534,Math.round(-lo*65535/(hi-lo))));
function encodeHeight(h,lo,hi,zero){
 if(lo===hi)return 0;
 if(zero<0){
  const q=Math.round((h-lo)*65535/(hi-lo));
  if(lo===0&&h>0)return Math.max(1,q);
  if(hi===0&&h<0)return Math.min(65534,q);
  return q;
 }
 return h<0?Math.min(zero-1,Math.round((1-h/lo)*zero)):
  h>0?zero+Math.max(1,Math.round(h/hi*(65535-zero))):zero;
}
function decodeHeight(q,lo,hi,zero){
 if(zero<0)return lo+(hi-lo)*(q/65535);
 return q<zero?lo*(1-q/zero):q>zero?hi*(q-zero)/(65535-zero):0;
}

export function packRelief({lat,lon},sample){
 const radiusM=radiusFor(lat),grid=new Float32Array(SIZE).fill(NaN);
 if(!sample.patch(radiusM,radiusM,2*radiusM/(N-1),N,grid))return null;
 let lo=Infinity,hi=-Infinity;
 for(const h of grid){
  if(!Number.isFinite(h)||h< -12000||h>10000)return null;
  lo=Math.min(lo,h);hi=Math.max(hi,h);
 }
 const zero=zeroCode(lo,hi),bytes=new Uint8Array(2*SIZE);
 for(let i=0;i<SIZE;i++){
  const q=encodeHeight(grid[i],lo,hi,zero);
  bytes[2*i]=q>>8;bytes[2*i+1]=q&255;
 }
 const payload={version:1,lat,lon,radiusM,lo,hi,data:encode(bytes)};
 payload.sum=sum(payload);
 return unpackRelief(payload);
}

export function unpackRelief(payload){
 if(payload?.version!==1)return null;
 const {version,lat,lon,radiusM,lo,hi,data}=payload;
 if(![lat,lon,radiusM,lo,hi].every(Number.isFinite)||Math.abs(lat)>MAX_LAT||Math.abs(lon)>Math.PI||
  radiusM!==radiusFor(lat)||lo>hi||lo< -12000||hi>10000||
  typeof data!=='string'||data.length!==4*Math.ceil(2*SIZE/3)||sum(payload)!==payload.sum)return null;
 let raw;
 try{raw=atob(data);}catch{return null;}
 if(raw.length!==2*SIZE)return null;
 const zero=zeroCode(lo,hi);
 const patch=makeEarthPatch({
  lat:Math.min(84,Math.max(-84,lat*DEG)),lon:lon*DEG,projection:localProjection(payload),
  patch(e,s,step,n,grid){
   for(let i=0;i<SIZE;i++){
    const q=(raw.charCodeAt(i*2)<<8)|raw.charCodeAt(i*2+1);
    grid[i]=decodeHeight(q,lo,hi,zero);
   }
  }
 },{radius:radiusM,n:N});
 return patch?{patch,payload:Object.freeze({version,lat,lon,radiusM,lo,hi,data,sum:payload.sum})}:null;
}
