// The only dense albedo in this scene is the V223 day survey. Work in
// linear light when building a colour mip. Never transfer its borrowed data.
import {flightFootprint,mapHeight} from '../game/planet-maps.mjs';
import {terrainFrame} from '../game/planet-terrain.mjs';

export const PAGE=128,SLOPE=64,EDGE=PAGE+2,RIM=SLOPE+2;
export const slotBytes=4*EDGE*EDGE+2*RIM*RIM;
const tau=Math.PI*2;
const overviews=new WeakMap();
const linear=Uint16Array.from({length:256},(_,i)=>Math.round(4095*(i<11?i/3294.6:((i/255+.055)/1.055)**2.4)));
const srgb=Uint8Array.from({length:4096},(_,i)=>Math.round(255*(i<13?12.92*i/4095:1.055*(i/4095)**(1/2.4)-.055)));
const shore=Float32Array.from({length:256},(_,i)=>{
 const t=Math.max(0,(i-128)/127);return t*t*(3-2*t);
});
export function pageOverview(image){
 const {data:src,width:w,height:h}=image;
 const cached=overviews.get(src);
 if(cached)return cached;
 const width=w/4,height=h/4,data=new Uint8Array(width*height*4);
 // The permanent mip tail starts at L2. Average each 4 x 4 footprint once
 // per atlas, with one scan over the source and no full-sized scratch copy.
 for(let y=0,d=0;y<h;y+=4)for(let x=0;x<w;x+=4){
  let r=0,g=0,b=0;
  for(let n=(y*w+x)*4,j=0;j<4;j++,n+=w*4){
   r+=linear[src[n]]+linear[src[n+4]]+linear[src[n+8]]+linear[src[n+12]];
   g+=linear[src[n+1]]+linear[src[n+5]]+linear[src[n+9]]+linear[src[n+13]];
   b+=linear[src[n+2]]+linear[src[n+6]]+linear[src[n+10]]+linear[src[n+14]];
  }
  data[d++]=srgb[(r+8)>>4];data[d++]=srgb[(g+8)>>4];data[d++]=srgb[(b+8)>>4];data[d++]=255;
 }
 const result={width,height,data};overviews.set(src,result);return result;
}
const row=(y,h)=>Math.max(0,Math.min(h-1,y));
// A one-texel guard supports bilinear sampling around all four edges. U
// repeats exactly across the date line, V never wraps across either pole.
export function readDay(image,level,x,y,dst,start){
 const {width:w,height:h,data}=image;
 if(!level){
  const first=x*PAGE,last=first+PAGE,left=first?first-1:w-1,right=last===w?0:last;
  for(let j=-1;j<=PAGE;j++,start+=EDGE*4){
   const b=row(y*PAGE+j,h)*w;
   const a=(b+left)*4,c=(b+right)*4;
   dst.set(data.subarray((b+first)*4,(b+last)*4),start+4);
   for(let k=0;k<4;k++){
    dst[start+k]=data[a+k];dst[start+4*(PAGE+1)+k]=data[c+k];
   }
  }
  return;
 }
 for(let j=-1;j<=PAGE;j++){
  const b=row(y*PAGE+j,h/2)*w*2;
  for(let i=-1;i<=PAGE;i++){
   const k=x*PAGE+i,p=(b+(k<0?w-2:k*2===w?0:k*2))*4,q=p+w*4;
   for(let c=0;c<3;c++){
    const t=linear[data[p+c]]+linear[data[q+c]]+linear[data[p+4+c]]+linear[data[q+4+c]];
    dst[start++]=srgb[(t+2)>>2];
   }
   dst[start++]=255;
  }
 }
}
const encode=(s,gain)=>Math.max(0,Math.min(255,Math.round(128+s*gain)));
const horizontal=(x,w)=>(x+w)%w;
// Slope of the same relief as the landing physics, west to east and south
// to north. Keep 128 exactly flat. No invented satellite colour or heights.
export function readSlopes(source,level,x,y,dst,start,scratch){
 const {topo,land,radiusM,cols}=source,w=topo.width,h=topo.height;
 const d=w*(level?2:1)/(cols*SLOPE),offset=(d-1)*.5,span=tau*radiusM/w*d*2;
 const length=RIM+2,field=topo.data,mask=land.data;
 const sample=k=>field[k]*shore[mask[k]];
 // Read the DEM once into a small ring including a derivative halo. Every
 // physical page uses an integral spacing in the project's atlas.
 for(let j=-2,k=0;j<=SLOPE+1;j++){
  const yc=(y*SLOPE+j)*d+offset,b=row(Math.floor(yc),h)*w,c=row(Math.ceil(yc),h)*w;
  for(let i=-2;i<=SLOPE+1;i++){
   const xc=(x*SLOPE+i)*d+offset,a=horizontal(Math.floor(xc),w);
   if(d===1)scratch[k++]=sample(b+a);
   else{
    const e=horizontal(Math.ceil(xc),w);
    scratch[k++]=(sample(b+a)+sample(c+a)+sample(b+e)+sample(c+e))*.25;
   }
  }
 }
 for(let j=0;j<RIM;j++){
  const lat=(.5-(y*SLOPE+j-.5)*d/h)*Math.PI;
  const east=span*Math.max(.003,Math.cos(lat));
  for(let i=1+j*length+length,k=0;k<RIM;k++,i++){
   dst[start++]=encode((scratch[i+1]-scratch[i-1])/east,512);
   dst[start++]=encode((scratch[i-length]-scratch[i+length])/span,512);
  }
 }
}
export function localSlopes(body){
 const p=flightFootprint(body);
 if(!p)return null;
 // The V224 flight record is a 129 x 129 grid. Reuse its exact sampling
 // function so voids, overlap blending and the coast agree with the mesh.
 const n=129,a=new Float32Array(n*n),data=new Uint8Array(n*n*2);
 const latStep=2*p.halfLat/(n-1),lonStep=2*p.halfLon/(n-1),c=(n-1)/2;
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++)
  a[k++]=mapHeight(body,p.lat+(c-j)*latStep,p.lon+(i-c)*lonStep);
 const r=body.radiusM+a[c*n+c],dx=lonStep*r*Math.cos(p.lat),dz=latStep*r;
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
  const l=Math.max(0,i-1)-i,h=Math.min(i+1,n-1)-i,b=Math.max(0,j-1)-j,t=Math.min(j+1,n-1)-j;
  data[k*2]=encode((a[k+h]-a[k+l])/(dx*(h-l)),64);
  data[k*2+1]=encode((a[k+b*n]-a[k+t*n])/(dz*(t-b)),64);
 }
 const {west,north}=terrainFrame(p.lat,p.lon);
 return {width:n,height:n,data,west:west.map(x=>-x/(n*dx)),north:north.map(x=>-x/(n*dz))};
}
