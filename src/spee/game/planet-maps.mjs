// Planet samples in SI for meshes, flight and contacts. Null means that
// the caller should fall back to its own terrain. No network or DOM here.
import {longitudeRad as loop,wgsCurvature} from './solar-geodesy.mjs';
const TAU=Math.PI*2,HPI=Math.PI/2,MAX_PATCHES=4;
let world=null,version=0,flight=null;
const patches=[];
const sources=()=>flight?.list??patches;
const earth=b=>b?.id==='earth';
const valid=(lat,lon)=>Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=HPI+1e-10;
export const mapRevision=b=>earth(b)&&world?version:0;
// A lightweight extent for the chart. The sampler retains the grid.
export function flightFootprint(body){
 const p=earth(body)&&world&&flight?.list[0];
 return p?{lat:p.lat,lon:p.lon,radiusM:p.radius,halfLat:p.radius/p.north,halfLon:p.radius/p.east}:null;
}
export function mapMemory(){
 const globalBytes=world?world.topo.byteLength+world.land.byteLength+world.day.byteLength+(world.night?.byteLength??0):0;
 const localBytes=patches.reduce((sum,p)=>sum+p.grid.byteLength,0)+(flight?.list[0]?.grid.byteLength??0);
 return {globalBytes,localBytes,count:patches.length+(flight?.list.length??0),version};
}
const checked=q=>{
 if(!Number.isInteger(q?.width)||!Number.isInteger(q?.height)||q.width!==q.height*2||q.width<4||q.width>8192||
  !(q.data instanceof Uint8Array||q.data instanceof Uint8ClampedArray)||q.data.length!==q.width*q.height*4)throw Error('Invalid planetary raster');
 return q;
};
// V223 encoded the square root of the positive Terrarium elevation in
// red, the concession in green and the Natural Earth mask in blue.
export function setEarthAtlas({data,day,night}){
 const {width:w,height:h}=checked(data);checked(day);if(night)checked(night);
 const n=w*h,land=new Uint8Array(n),topo=new Uint16Array(n);
 const color=new Uint8Array(day.data.buffer,day.data.byteOffset,day.data.byteLength);
 for(let i=0;i<n;i++){
  const pixel=i*4;
  land[i]=data.data[pixel+2];
  topo[i]=Math.round(8800*(data.data[pixel]/255)**2);
 }
 // All longitudes converge at a pole. Average the angular samples of
 // the terminal row, including the mask, prior to bilinear filtering.
 if(h>=4)for(const start of [0,(h-1)*w])for(const field of [land,topo]){
  let sum=0;for(let i=0;i<w;i++)sum+=field[start+i];
  field.fill(Math.round(sum/w),start,start+w);
 }
 const nightLight=night?new Uint8Array(night.width*night.height):null;
 if(night)for(let i=0;i<nightLight.length;i++)nightLight[i]=night.data[4*i];
 world={w,h,land,topo,day:color,dayW:day.width,dayH:day.height,night:nightLight,nightW:night?.width,nightH:night?.height};
 return ++version;
}
export function clearEarthAtlas(){
 if(!world&&!patches.length&&!flight)return;
 world=null;patches.length=0;flight=null;version++;
}
// The images sample pixel centres. U wraps across the date line, V
// clamps at each pole. Geographic north is at row zero.
function read(array,w,h,lat,lon,rgb=false){
 const xx=(loop(lon)/TAU+.5)*w-.5,yy=Math.max(0,Math.min(h-1,(.5-lat/Math.PI)*h-.5));
 const ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy;
 const x0=ix<0?w-1:ix,x1=x0===w-1?0:x0+1;
 const top=iy*w,btm=iy===h-1?top:top+w;
 const a=(1-u)*(1-v),b=u*(1-v),c=(1-u)*v,d=u*v;
 if(!rgb)return a*array[top+x0]+b*array[top+x1]+c*array[btm+x0]+d*array[btm+x1];
 const t0=(top+x0)*4,t1=(top+x1)*4,b0=(btm+x0)*4,b1=(btm+x1)*4;
 let out=0;
 for(let k=0;k<3;k++)out=out*256+Math.round(a*array[t0+k]+b*array[t1+k]+c*array[b0+k]+d*array[b1+k]);
 return out;
}
export function mapWater(body,lat,lon){
 if(!earth(body)||!world||!valid(lat,lon))return null;
 return relief(lat,lon,true);
}
// Borrowed RGBA8 view, north first and longitude −π at the left edge.
// Consumers retain ownership of GPU textures and must not transfer this buffer.
export function mapTexture(body){
 if(!earth(body)||!world)return null;
 return {width:world.dayW,height:world.dayH,data:world.day};
}
export function mapTextureLand(body){
 if(!earth(body)||!world)return null;
 return {width:world.w,height:world.h,data:world.land};
}
// Borrowed positive elevations in metres, before shoreline weighting. A
// renderer can read adjacent samples without duplicating this global field.
export function mapTextureRelief(body){
 if(!earth(body)||!world)return null;
 return {width:world.w,height:world.h,data:world.topo};
}
export function mapTextureNight(body){
 if(!earth(body)||!world?.night)return null;
 return {width:world.nightW,height:world.nightH,data:world.night};
}
export function mapColor(body,lat,lon,heightM){
 if(!earth(body)||!world||!valid(lat,lon))return null;
 return read(world.day,world.dayW,world.dayH,lat,lon,true);
}
export function mapLights(body,lat,lon){
 if(!earth(body)||!world?.night||!valid(lat,lon))return null;
 return read(world.night,world.nightW,world.nightH,lat,lon)/255;
}
export function mapHeight(body,lat,lon){
 if(!earth(body)||!world||!valid(lat,lon))return null;
 return relief(lat,lon,false);
}
function relief(lat,lon,waterOnly){
 const land=read(world.land,world.w,world.h,lat,lon);
 let water=land<128;
 const local=sources();
 if(waterOnly&&!local.length)return water;
 const weight=Math.max(0,(land-128)/127),shore=weight*weight*(3-2*weight);
 let metres=shore?read(world.topo,world.w,world.h,lat,lon)*shore:0;
 // A newer visit fades into the previous one in overlapping zones.
 // Positive measured heights can reveal an island hidden by the atlas.
 for(const p of local){
  const x=loop(lon-p.lon)*p.east,y=(p.lat-lat)*p.north;
  const edge=1-Math.max(Math.abs(x),Math.abs(y))/p.radius;
  if(edge<=0)continue;
  const a=(x+p.radius)/p.step,b=(y+p.radius)/p.step;
  const i=Math.min(p.n-2,Math.floor(a)),j=Math.min(p.n-2,Math.floor(b));
  const cell=i+j*p.n,r=a-i,t=b-j,g=p.grid;
  const nw=g[cell],ne=g[cell+1],sw=g[cell+p.n],se=g[cell+p.n+1];
  let h=(1-t)*((1-r)*nw+r*ne)+t*((1-r)*sw+r*se),coverage=1;
  if(!Number.isFinite(h)){
   // Missing edge cells blend with the previous source instead of
   // creating a hard discontinuity at the first void in a tile.
   const wa=Number.isFinite(nw)?(1-r)*(1-t):0,wb=Number.isFinite(ne)?r*(1-t):0;
   const wc=Number.isFinite(sw)?(1-r)*t:0,wd=Number.isFinite(se)?r*t:0;
   coverage=wa+wb+wc+wd;
   if(!coverage)continue;
   h=((wa?wa*nw:0)+(wb?wb*ne:0)+(wc?wc*sw:0)+(wd?wd*se:0))/coverage;
  }
  const v=Math.min(1,edge*4)*coverage,mix=v*v*(3-2*v);
  metres+=(Math.max(0,h)-metres)*mix;
  if(metres>0)water=false;
  else if(h<0&&mix===1)water=true;
 }
 return waterOnly?water:metres;
}
// Keep only a bounded copy of the relief grid after a real V224 visit.
// Its source uses degrees, east-positive and south-positive metres.
export function makeEarthPatch(zone,{radius=1600,n=321}={}){
 if(!Number.isFinite(zone?.lon)||!Number.isFinite(zone.lat)||
  Math.abs(zone.lat)>84||!Number.isFinite(radius)||radius<50||radius>25000||
  !Number.isInteger(n)||n<3||n>513||typeof zone.patch!=='function')return false;
 const step=radius*2/(n-1),grid=new Float32Array(n*n).fill(NaN);
 // V224 patch grows from east to west and from south to north. Rotate
 // the storage only once, keeping the per-vertex sampler branch-free.
 zone.patch(radius,radius,step,n,grid);grid.reverse();
 if(!grid.some(Number.isFinite))return false;
 const lat=zone.lat*Math.PI/180,lon=loop(zone.lon*Math.PI/180);
 const {eastM,northM}=wgsCurvature(lat);
 const [e,s]=zone.projection?.metres?.(zone.lon+1,zone.lat-1)??[eastM*Math.PI/180,northM*Math.PI/180];
 if(!Number.isFinite(e)||!Number.isFinite(s)||e<=0||s<=0)return false;
 return {lat,lon,n,step,radius,grid,east:e*180/Math.PI,north:s*180/Math.PI};
}
export function captureEarthRelief(zone,options){
 const patch=makeEarthPatch(zone,options);
 if(!patch)return false;
 const i=patches.findIndex(p=>p.lat===patch.lat&&p.lon===patch.lon);
 if(i>=0)patches.splice(i,1);
 patches.push(patch);
 while(patches.length>MAX_PATCHES)patches.shift();
 if(!flight)version++;
 return true;
}

// The free-flight checkpoint has one exact surface. While it owns a
// terrain, the historical V224 visits must not influence that surface
// or a resume on a different device. Closing an older view is harmless.
export function beginFlightMap(){
 const previous=sources(),owner={list:[]};
 flight=owner;
 if(previous.length)version++;
 return {
  owns:()=>flight===owner,
  set(patch){
   if(flight!==owner)return false;
   if((owner.list[0]??null)===patch)return true;
   owner.list=patch?[patch]:[];
   version++;
   return true;
  },
  dispose(){
   if(flight!==owner)return;
   flight=null;
   if(owner.list.length||patches.length)version++;
   owner.list=[];
  }
 };
}
