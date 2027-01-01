// The landing's original 24 m cells retain their exact IDs and seeds. A
// cube-face address covers the rest of the sphere. A seam can intersect
// three faces and the old landing chart, but each rock has a single owner.
import {direction} from '../core/terrain.mjs';
import {terrainHeight,terrainFrame,terrainCoordinates} from './planet-terrain.mjs';
import {mapWater} from './planet-maps.mjs';
const {floor,ceil,min,max,abs}=Math;
const axes=['px','nx','py','ny','pz','nz'];
function uv(face,[x,y,z]){
 switch(face){
  case 'px':return [x,-z,y];
  case 'nx':return [-x,z,y];
  case 'py':return [y,x,-z];
  case 'ny':return [-y,x,z];
  case 'pz':return [z,x,y];
  case 'nz':return [-z,-x,y];
 }
}
// One deterministic owner on cube edges and at the poles.
export function planetCell(p,side){
 const v=terrainFrame(p.lat,p.lon).up,limit=Math.max(...v.map(Math.abs));
 const at=u=>min(side-1,max(0,floor((u/limit+1)*side*.5+1e-11)));
 for(let k=0;k<axes.length;k++){
  const [n,x,y]=uv(axes[k],v);
  if(limit-n<1e-13)return (k*side+at(y))*side+at(x);
 }
 throw Error('Invalid planetary cell');
}
export const depositId=v=>typeof v==='string'&&/^(?:[pn][xyz]\.\d{1,8},\d{1,8}|-?\d{1,5},-?\d{1,5})\/(?:s|\d{1,2})$/.test(v);
export const cellKey=(i,j,face='')=>(face?face+'.':'')+i+','+j;
export function createSurfaceCells(land,side,radius){
 const {home,body}=land;
 const n=ceil(2*body.radiusM/32),edge=ceil(max(96,min(6000,body.radiusM*.075))/side)+1;
 const index=x=>floor((x+1)*n*.5),st=(i,fraction)=>(i+fraction)*2/n-1;
 function decode(id){
  if(!depositId(id))return null;
  const [a]=id.split('/'),parts=a.split('.'),[i,j]=parts.at(-1).split(',').map(Number);
  const face=parts.length===2?parts[0]:'';
  if(face?max(i,j)>=n||min(i,j)<0:max(abs(i),abs(j))>edge)return null;
  return {i,j,face};
 }
 function world(i,j,face,u,v){
  const [x,y,z]=direction(face,st(i,u),st(j,v)),g=terrainCoordinates(body,[x,y,z]);
  const h=terrainHeight(body,g.lat,g.lon),{lat,lon}=g;
  return {lat,lon,h,sea:land.profile.water&&(mapWater(body,lat,lon)??h<=0)};
 }
 function legacy(g,p=home.project(g)){
  return p.y>-body.radiusM&&p.x>=-edge*side&&p.x<edge*side&&p.z>=-edge*side&&p.z<edge*side;
 }
 function address(p){
  if(!land.away){
   const i=floor(p.x/side),j=floor(p.z/side);
   return {id:cellKey(i,j),home:{x:p.x,z:p.z,i,j},sheets:[]};
  }
  const geo=land.current.sample(p.x,p.z),origin=home.project(geo);
  const base=origin.y>-body.radiusM&&max(abs(origin.x),abs(origin.z))<side*(edge+radius+2)?
   {...origin,i:floor(origin.x/side),j:floor(origin.z/side)}:null;
  const sheets=[];
  if(!base||max(abs(origin.x),abs(origin.z))>side*(edge-radius-2)){
   const up=terrainFrame(geo.lat,geo.lon).up;
   for(const face of axes){
    const [normal,u,v]=uv(face,up);if(normal<=0)continue;
    const i=index(u/normal),j=index(v/normal);
    if(min(i,j)< -radius-1||max(i,j)>n+radius)continue;
    sheets.push({i,j,face});
   }
  }
  const id=[...(base?[cellKey(base.i,base.j)]:[]),...sheets.map(a=>cellKey(a.i,a.j,a.face))].join('/');
  return {id,home:base,sheets};
 }
 function window(zone){
  const list=[];
  function gather(o){
   const {i,j,face=''}=o;
   for(let z=j-radius;z<=j+radius;z++)for(let x=i-radius;x<=i+radius;x++){
    if(face?min(x,z)<0||max(x,z)>=n:land.away&&(min(x,z)< -edge||max(x,z)>=edge))continue;
    const ring=max(abs(x-i),abs(z-j));
    list.push({i:x,j:z,face,key:cellKey(x,z,face),ring});
   }
  }
  if(zone.home)gather(zone.home);
  for(const s of zone.sheets)gather(s);
  // Fill the collision set before admitting the distance-sorted outer ring.
  return list.sort((a,b)=>a.ring-b.ring).slice(0,(2*radius+1)**2);
 }
 function count(i,j,face){
  return Math.round(15/(1+st(i,.5)**2+st(j,.5)**2)**1.5);
 }
 return {address,window,decode,world,legacy,count};
}
