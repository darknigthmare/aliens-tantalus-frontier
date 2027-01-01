// The pilot and the relief pass through the same five-step route. Only
// endpoints and elapsed time are persisted. Rebuild the route on restore.
import {cabinRoute,galleryEntry,galleryPoint,galleryFloor,GALLERY} from './patrol-cabins.mjs';
import {bound,wrap} from './orbital-mechanics.mjs';
const eps=1e-5;
const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const check=v=>{if(!v)throw Error('Invalid orbital cabin route');};
const clean=({x,y,z,yaw})=>({x,y,z,yaw});
const finite=p=>p&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite)&&Math.abs(p.yaw)<=Math.PI+.001;
const matches=(p,q)=>finite(p)&&q&&range(p,q)<eps&&Math.abs(wrap(p.yaw-q.yaw))<eps;
export function checkCabinPose(cab,p,i){
 if(i===-1)check(finite(p)&&galleryPoint(p.x,p.z)&&Math.abs(p.y-galleryFloor(p.z)-GALLERY.eye)<eps);
 else check(Number.isInteger(i)&&i>=0&&matches(p,cab.seats[i]));
}
export function parking(cab,seat){
 const p=galleryEntry(),origin=cab.seats[seat];
 if(!origin)return p;
 // Stand on the opposite side of the landing while the relief passes.
 p.x=origin.x<0?.93:-.93;
 p.yaw=-Math.sign(p.x)*1.12;
 return p;
}
// Move in the gaps *in front* of the inboard passenger seats. The fore
// bench is reached from behind the workshop displays on the same aisle.
function benchLane(p,reverse=false){
 const side=Math.sign(p.x),entry=galleryEntry(),fore=p.z>4.5;
 const z=fore?4.235:p.z+.192;
 const yaw=side*(reverse?-1.15:1.15);
 const at=(x,z,y=entry.y)=>({x:side*x,z,y,yaw});
 const path=[at(2.22,4.72,4.642),at(2.22,4.41,4.642),at(2.215,z,4.57)];
 if(fore)path.push(at(3.14,z,4.62),at(3.14,4.62,4.754));
 else path.push(at(Math.abs(p.x),z));
 return path;
}
export function cabinTrack(cab,from,to){
 const via=cabinRoute('drop','seat',clean(from),clean(to),galleryEntry());
 // A walker well up the stair must first descend to its centre-line.
 if(from.z>=4.88&&from.z<6.48&&to.z<4.88){
  const step={...galleryEntry(),x:0};
  via.splice(1,via.length-1,...cabinRoute('drop','seat',step,clean(to),step));
 }
 // Crossing the stair in the other direction also starts on the landing.
 if(from.z>4.88&&from.z<=5.1&&to.z>6.48&&via[1]?.z===4.74)via.splice(1,1);
 if(Math.abs(from.x)>2.24)via.splice(1,2,...benchLane(from,true).reverse());
 if(Math.abs(to.x)>2.24)via.splice(via.length-3,2,...benchLane(to));
 const path=[via[0]],lengths=[];
 let length=0;
 for(const p of via.slice(1)){
  const a=path.at(-1),d=range(p,a);
  const dur=Math.max(d/1.82,Math.abs(wrap(p.yaw-a.yaw))/3.25);
  if(dur<.00001)continue;
  length+=dur;lengths.push(length);path.push(p);
 }
 const duration=Math.max(.36,length*1.22);
 function pose(elapsed){
  if(elapsed>=duration)return clean(to);
  if(!length)return clean(from);
  const t=bound(elapsed/duration,0,1),v=t*t*(3-2*t)*length;
  let j=0;while(j<lengths.length-1&&v>lengths[j])j++;
  const start=j?lengths[j-1]:0,a=path[j],b=path[j+1],f=(v-start)/(lengths[j]-start);
  const mix=k=>a[k]+(b[k]-a[k])*f;
  return {x:mix('x'),y:mix('y')+.019*Math.sin(t*Math.PI*4),z:mix('z'),yaw:wrap(a.yaw+wrap(b.yaw-a.yaw)*f)};
 }
 return {duration,pose,matches};
}
