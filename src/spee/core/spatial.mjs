// SI units; spherical body approximation, independent of renderer.
export const LIGHT_YEAR=9460730472580800;
export const CELL_METRES=1048576;
const finite=x=>typeof x==='number'&&Number.isFinite(x);
export function vector(x,y,z){if(![x,y,z].every(finite))throw Error('Invalid vector');return [x,y,z];}
export const add=(a,b)=>vector(...a.map((v,i)=>v+b[i]));
export const sub=(a,b)=>vector(...a.map((v,i)=>v-b[i]));
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const length=a=>Math.hypot(...a);
export const distance=(a,b)=>length(sub(a,b));
export function normalize(a){const n=length(a);if(!n||!finite(n))throw Error('Invalid direction');return vector(...a.map(v=>v/n));}
export function splitPosition(cell,offset){
 if(!Array.isArray(cell)||cell.length!==3||!cell.every(Number.isSafeInteger)||!Array.isArray(offset)||offset.length!==3||!offset.every(finite))throw Error('Invalid position');
 const shift=offset.map(v=>Math.floor(v/CELL_METRES));
 const next=cell.map((v,i)=>v+shift[i]);if(!next.every(Number.isSafeInteger))throw Error('Cell overflow');
 return {cell:next,offset:offset.map((v,i)=>v-shift[i]*CELL_METRES)};
}
export function relativePosition(a,b){a=splitPosition(a.cell,a.offset);b=splitPosition(b.cell,b.offset);return vector(...a.cell.map((v,i)=>(v-b.cell[i])*CELL_METRES+a.offset[i]-b.offset[i]));}
export function advancePosition(p,delta){return splitPosition(p.cell,add(p.offset,delta));}
export function surfacePosition(radius,lat,lon,height=0){
 if(![radius,lat,lon,height].every(finite)||radius<=0||Math.abs(lat)>90||radius+height<=0)throw Error('Invalid body coordinates');
 const a=lat*Math.PI/180,b=lon*Math.PI/180,r=radius+height;
 return vector(r*Math.cos(a)*Math.cos(b),r*Math.cos(a)*Math.sin(b),r*Math.sin(a));
}
export function localFrame(lat,lon){
 if(![lat,lon].every(finite)||Math.abs(lat)>90)throw Error('Invalid latitude');
 const a=lat*Math.PI/180,b=lon*Math.PI/180;
 return {east:vector(-Math.sin(b),Math.cos(b),0),north:vector(-Math.sin(a)*Math.cos(b),-Math.sin(a)*Math.sin(b),Math.cos(a)),up:vector(Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a))};
}
export function surfaceDistance(radius,a,b){if(!finite(radius)||radius<=0)throw Error('Invalid radius');const u=normalize(surfacePosition(radius,...a)),v=normalize(surfacePosition(radius,...b));return radius*2*Math.atan2(length(sub(u,v)),length(add(u,v)));}
