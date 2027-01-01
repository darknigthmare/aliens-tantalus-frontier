// The physical surface and the renderer share this single sampler. Radians,
// metres, Y north, +Z through Greenwich. Inputs remain doubles until upload.
import {dot} from '../core/spatial.mjs';
import {TERRAIN_VERSION} from '../core/terrain.mjs';
import {mapColor,mapHeight,mapLights,mapRevision,mapWater} from './planet-maps.mjs';

export const SURFACE_VERSION=TERRAIN_VERSION+'-relief2';
const clamp=x=>Math.max(0,Math.min(1,x));
const cubic=x=>x*x*(3-2*x);
const ramp=(a,b,x)=>cubic(clamp((x-a)/(b-a)));
const mix=(a,b,t)=>a+(b-a)*t;
const poles=Math.PI/2;
function validate(body,lat,lon){
 if(!(body?.radiusM>0)||!Number.isFinite(body.radiusM)||!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lat)>poles+1e-10)throw Error('Invalid surface point');
}
export function terrainFrame(lat,lon){
 const a=Math.sin(lat),b=Math.abs(lat)===poles?0:Math.cos(lat),s=Math.sin(lon),c=Math.cos(lon);
 return {up:[s*b,a,c*b],west:[-c,0,s],north:[-s*a,b,-c*a]};
}
export function terrainPoint(body,lat,lon,heightM=terrainHeight(body,lat,lon)){
 validate(body,lat,lon);
 const r=body.radiusM+heightM;
 if(!(r>0&&Number.isFinite(r)))throw Error('Invalid altitude');
 return terrainFrame(lat,lon).up.map(a=>a*r);
}
export function terrainRelative(body,basis,point){
 return {x:dot(point,basis.west),y:dot(point,basis.up)-body.radiusM,z:dot(point,basis.north)};
}
export function terrainCoordinates(body,[x,y,z]){
 const horizontal=Math.hypot(x,z),r=Math.hypot(horizontal,y);
 if(!(r>0&&Number.isFinite(r)))throw Error('Invalid ECEF surface point');
 return {lat:Math.atan2(y,horizontal),lon:horizontal?Math.atan2(x,z):0,altitudeM:r-body.radiusM};
}
function seedOf(body){
 let state=2166136261;
 for(const c of String(body.seed??body.id))state=Math.imul(state^c.charCodeAt(0),16777619);
 return state;
}
function hash(n){
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/2147483648-1;
}
const X=73856093,Y=19349663,Z=83492791;
function layer(i,u,v){return mix(mix(hash(i),hash(i+X),u),mix(hash(i+Y),hash(i+Y+X),u),v);}
function noise(s,x,y,z,f){
 x*=f;y*=f;z*=f;
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
 const i=s+Math.imul(X,a)+Math.imul(Y,b)+Math.imul(Z,c),u=cubic(x-a),v=cubic(y-b);
 return mix(layer(i,u,v),layer(i+Z,u,v),cubic(z-c));
}
// A jittered family of depressions, central rebound and ejecta rims. Their
// support stays inside each lattice cell, including the cube-face boundaries.
function crater(s,x,y,z,f){
 x*=f;y*=f;z*=f;
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),i=s+Math.imul(X,a)+Math.imul(Y,b)+Math.imul(Z,c);
 const dx=x-a-.5-.12*hash(i+1),dy=y-b-.5-.12*hash(i+2),dz=z-c-.5-.12*hash(i+3);
 const rad=.216+.070*hash(i+4),d=(dx*dx+dy*dy+dz*dz)/(rad*rad);
 if(d>=1.69)return 0;
 const t=Math.sqrt(d);
 return (.24*(1-ramp(0,.29,t))-1+ramp(.53,.98,t)+.34*ramp(.78,.97,t)*(1-ramp(.97,1.3,t)))*rad*4.5;
}
export function terrainKey(body){
 return JSON.stringify([SURFACE_VERSION,body.id,body.seed,body.kind,body.radiusM,body.pressurePa,body.epoch,body.datasetVersion,mapRevision(body)]);
}
function tint(a,b,t){
 const v=1-t;
 return (Math.round((a>>>16)*v+(b>>>16)*t)<<16)|(Math.round((a>>>8&255)*v+(b>>>8&255)*t)<<8)|Math.round((a&255)*v+(b&255)*t);
}
const profiles=new WeakMap();
export function terrainProfile(body){
 const previous=profiles.get(body),revision=mapRevision(body);
 if(previous&&previous.revision===revision&&previous.epoch===body.epoch&&previous.seed===body.seed&&previous.id===body.id&&previous.kind===body.kind&&previous.radiusM===body.radiusM&&previous.pressurePa===body.pressurePa)return previous;
 validate(body,0,0);
 const {kind,id,radiusM:r}=body;
 const gas=kind==='gas'||kind==='gas_giant',star=kind==='star',ice=kind==='ice'||['europa','ganymede','callisto','enceladus','triton','mimas','tethys','dione','rhea','ariel','umbriel','oberon','titania'].includes(id),earth=id==='earth';
 const water=earth||kind==='ocean',air=(body.pressurePa??body.atmosphere?.pressurePa??0)>1200;
 const dry=!water&&!ice&&(!air||id==='mars'||id==='venus'||id==='titan'||['ash','silica','soot'].includes(body.climate));
 const impact=dry||ice||kind==='moon';
 const scale=Math.min(1,r/1.2e6),max=star||gas?0:Math.min(.047*r,revision?12500:21500*scale);
 const sediment={ash:[0x1d2123,0x959183],silica:[0x252229,0x9e9387],soot:[0x302620,0xa37254]}[body.climate];
 const p={id,kind,seed:body.seed,epoch:body.epoch,impactCentre:body.impactCentre?terrainFrame(...body.impactCentre).up:null,pressurePa:body.pressurePa,radiusM:r,revision,hash:seedOf(body),scale,gas,star,ice,water,dry,impact,air,
  minM:water?0:-max,maxM:max,
  palette:sediment??(id==='mars'?[0x6c362a,0xd38756]:id==='venus'?[0x764c32,0xc49458]:id==='io'?[0x986127,0xe9d694]:id==='titan'?[0x624521,0xcd8c42]:ice?[0x7d8f9e,0xdbe1e6]:
   id==='moon'||id==='mercury'?[0x393638,0xb6b1a6]:dry?[0x403632,0xb9a382]:[0x283729,0x899455])};
 profiles.set(body,p);return p;
}
// Sample a direction directly. Providing out requests the visual channels in
// addition to the elevation, so physics never pays for colour or city lights.
export function terrainSample(body,p,x,y,z,out=null){
 const {hash:s,radiusM:r,scale,water,gas,star}=p;
 if(p.revision){
  const lat=Math.atan2(y,Math.hypot(x,z)),lon=x||z?Math.atan2(x,z):0;
  const height=mapHeight(body,lat,lon);
  if(height!==null){
   if(out){
    out.water=mapWater(body,lat,lon)?1:0;out.waterDepthM=null;out.moisture=null;out.impactM=null;out.color=mapColor(body,lat,lon,height)??0x777777;
    out.light=mapLights(body,lat,lon)??0;
   }
   return height;
  }
 }
 if(gas||star){
  if(out){
   const wind=noise(s,x,y,z,8),v=noise(s+2,x,y,z,42);
   const band=.5+.5*Math.sin(91*y+wind*2+v*.45),storm=ramp(.21,.78,wind+v*.26);
   const blue=p.id==='neptune'||p.id==='uranus',gold=p.id==='saturn';
   out.color=star?tint(0xff9a38,0xffefb5,.6+.36*v):
    tint(blue?0x1e4699:gold?0x947349:0x884a33,blue?0x82e0eb:0xffe6c6,.20+.34*band+.27*storm+.13*v);
   out.light=star?1:0;out.water=0;out.waterDepthM=0;out.moisture=null;out.impactM=null;
  }
  return 0;
 }
 const continent=noise(s,x,y,z,3.8)*.72+noise(s+3,x,y,z,9.3)*.28;
 const basin=noise(s+15,x,y,z,24.5),spine=noise(s+31,x,y,z,49.6);
 const ridge=(1-Math.sqrt(spine*spine+.002))**4*ramp(-.55,.55,basin);
 const cr=p.impact?crater(s+54,x,y,z,22)*2950+crater(s+41,x,y,z,108)*1100+crater(s+39,x,y,z,667)*194:0;
 const rough=.43+.32*basin+.51*ridge;
 const high=noise(s+11,x,y,z,142)*1120+noise(s+12,x,y,z,581)*440+noise(s+13,x,y,z,1720)*135;
 const f=Math.sqrt(scale);
 const mid=noise(s+16,x,y,z,6440*f)*37+noise(s+17,x,y,z,21013*f)*11+noise(s+18,x,y,z,75430*f)*3.25;
 const local=noise(s+19,x,y,z,r/21)*.78+noise(s+20,x,y,z,r/5.9)*.21+noise(s+21,x,y,z,r/1.72)*.045;
 const relief=(continent*6700+basin*1260+ridge*4020+cr+rough*(high+mid)-(p.kind==='ocean'?2300:water?1480:0));
 // Acheron after 2179. Evaluate the same limited footprint on the collision
 // mesh, the chart and every LOD. Chord length stays stable at metre scale.
 let depression=0;
 if(p.impactCentre){
  const [u,v,w]=p.impactCentre;
  const d2=(x-u)**2+(y-v)**2+(z-w)**2;
  if(d2<(2180/r)**2){
   const d=Math.sqrt(d2)*r;
   depression=-284*(1-ramp(690,1620,d))+82*ramp(1350,1670,d)*(1-ramp(1670,2180,d));
  }
 }
 const raw=Math.max(-p.maxM,Math.min(p.maxM,scale*relief+(scale<.05?scale*20:1)*rough*local+depression));
 const h=water?Math.max(0,raw):raw;
 if(out){
  // Ophir has authored hydrology (Solstice pastures and the rain basin at
  // Silent Colony). The same bias is read by the near-field biome sampler.
  const bias=p.id==='OR-41'?.33:p.id==='OR-12'?.14:0;
  const moisture=noise(s+68,x,y,z,19)*.36+.5-.21*continent+bias,temperature=1-Math.abs(y)-Math.max(0,raw)/(15500*scale);
  out.moisture=moisture;out.impactM=cr*scale+depression;
  let color=tint(...p.palette,clamp(.48+.19*basin+.34*continent+.11*spine+.14*ridge));
  if(depression)color=tint(color,depression<0?0x0d1117:0x72594c,ramp(0,160,Math.abs(depression))*.78);
  if(!p.dry&&!p.ice){
   color=tint(0xd0aa6f,color,ramp(.25,.58,moisture));
   color=tint(color,0x746e64,ramp(850,2950,raw/scale)*.87);
  }
  if(p.id==='OR-17')color=tint(0x483434,0xad7753,clamp(.48+.23*spine+.29*basin));
  if(p.id==='OR-36')color=tint(0x8a7869,0xcac1b2,clamp(.56+.36*continent+.18*basin));
  const sea=water&&raw<=0;
  if(sea)color=tint(0x102c4a,0x27758a,ramp(-2500,0,raw/scale));
  else if(water)color=tint(0xb6a37a,color,ramp(0,140,raw/scale));
  if(p.ice||water||(!p.dry&&p.air))color=tint(color,0xe5edec,ramp(.18,.014,temperature));
  out.color=color;out.water=sea&&temperature>.09?1:0;out.waterDepthM=out.water?Math.max(0,-raw):0;out.light=0;
 }
 return h;
}
export function terrainHeight(body,lat,lon){
 validate(body,lat,lon);
 const a=terrainFrame(lat,lon).up;
 return terrainSample(body,terrainProfile(body),a[0],a[1],a[2]);
}
export function terrainNormal(body,lat,lon,stepM=.45){
 validate(body,lat,lon);
 if(!(stepM>0&&Number.isFinite(stepM)))throw Error('Invalid normal step');
 const {up,west,north}=terrainFrame(lat,lon),p=terrainProfile(body),t=stepM/body.radiusM;
 const c=Math.cos(t),d=Math.sin(t);
 function height(axis,k){return terrainSample(body,p,up[0]*c+k*d*axis[0],up[1]*c+k*d*axis[1],up[2]*c+k*d*axis[2]);}
 const x=(height(west,-1)-height(west,1))/(2*stepM),z=(height(north,-1)-height(north,1))/(2*stepM),s=1/Math.hypot(x,1,z);
 return {x:x*s,y:s,z:z*s};
}
