// Vehicle coordinates in metres, nose +Z. Personnel stay above the M577's
// swept envelope. The boarding lift and shoulder bays are project fittings.
import {CARGO_FRAME} from './dropship-cargo.mjs';
import {clamp} from './patrol-chart.mjs';
export const GALLERY=Object.freeze({deck:3.28,aft:4.29,fore:5.11,hatchX:-2.48,aisle:2.08,eye:1.16});
export const STEPS=Object.freeze(Array.from({length:5},(_,i)=>Object.freeze({
 number:i+1,z:5.05+i*.32,y:GALLERY.deck+(i+1)*.08,width:1.08,depth:.32
})));
export const JAWS=Object.freeze([-1,1].flatMap((side,i)=>[1.84,-2.46].map((z,j)=>Object.freeze({x:1.74*side,z,index:2*i+j}))));
export const boardingStep=z=>clamp(1+Math.floor((z-STEPS[0].z+.16)/.32),0,5);
export const galleryFloor=z=>GALLERY.deck+.08*clamp((z-STEPS[0].z+.32)/.32,0,5);
export const rampFloor=z=>CARGO_FRAME.openRear-(CARGO_FRAME.openRear-CARGO_FRAME.openFront)*((z-CARGO_FRAME.centerZ)/CARGO_FRAME.length+.5);
export const galleryEntry=()=>({x:-.19,y:GALLERY.deck+GALLERY.eye,z:4.7,yaw:0});
export const ladderFoot=()=>({x:0,y:rampFloor(3.76)+1.55,z:3.76,yaw:Math.PI});
export const galleryPoint=(x,z)=>Math.abs(x)<=GALLERY.aisle&&z>=4.54&&z<=4.88||
 Math.abs(x)<=.316&&z>=4.88&&z<=6.31;
export const rampPoint=(x,z)=>Math.abs(x)<=1.44&&z>=-3.91&&z<=4.01&&
 JAWS.every(p=>Math.abs(p.x-x)>.57||Math.abs(p.z-z)>.59);
export function dropCabin(q){
 const seats=q.seats.map((s,i)=>{
  if(i<2)return {x:0,y:i?4.93:4.66,z:i?7.11:7.85,yaw:0};
  const side=i%2?-1:1,n=Math.floor((i-2)/2);
  return {x:side*(n%2||n===4?3.14:2.54),y:GALLERY.deck+1.14,z:3.35+Math.floor(n/2)*.7,yaw:0};
 });
 return {x:GALLERY.aisle,a:4.54,b:6.31,entry:galleryEntry(),deck:GALLERY.deck,seats,slim:false};
}
// A low crouch through the 1.16 m leaf, then a stooped stance in the 1.52 m cabin.
// Includes 20 cm lateral clearance from consoles, occupied benches and seat backs.
const blocks=[
 [-1.25,-.73,-2.63,-.53],[-.15,.25,-1.81,-1.35],[-.46,0,-3.11,-2.59],
 [.04,.56,1.08,1.76],[.81,1.24,1.32,2.1],[-1.24,-.78,1.13,2.2],
 ...[.34,-.6,-1.62,-2.61].map(z=>[.5,1.24,z-.24,z+.24])
];
export function apcPoint(x,z){
 if(x< -1.02||x>.99||z< -2.91||z>1.7)return false;
 return !blocks.some(([a,b,c,d])=>Math.hypot(x-clamp(x,a,b),z-clamp(z,c,d))<.2);
}
const pose=(x,y,z,yaw=0)=>({x,y,z,yaw});
export function cabinRoute(shape,kind,origin,target,entry,outside){
 const reverse=kind==='leave',walking=kind==='seat';
 if(shape==='apc'){
  const high=pose(-.4,1.68,.22),lean=pose(-1.1,1.24,.22,Math.PI*.5),low=pose(-1.84,1.24,.22,Math.PI*.5);
  const aisle=p=>pose(-.415,1.68,p.z,p.yaw);
  if(walking)return [origin,aisle(origin),aisle(target),target];
  if(reverse)return [origin,aisle(origin),high,{...lean,yaw:-lean.yaw},{...low,yaw:-low.yaw},outside];
  return [origin,{...outside,yaw:Math.PI*.5},low,lean,high,aisle(target),target];
 }
 const low=pose(GALLERY.hatchX,1.4,4.7,Math.PI*.5),lift={...low,y:entry.y};
 const path=p=>p.z>5.1?[pose(0,entry.y,4.74),pose(.28,4.86,6.42),pose(.29,4.87,7.13)]:
  Math.abs(p.x)>2.24?[pose(Math.sign(p.x)*2.12,entry.y,4.7),pose(Math.sign(p.x)*2.12,entry.y,p.z)]:[];
 if(walking){
  if(origin.z>6.48&&target.z>6.48)return [origin,pose(.29,4.87,7.13),target];
  if(origin.z>5.1&&origin.z<6.48&&target.z>6.48)return [origin,...path(target).slice(1),target];
  return [origin,...path(origin).reverse(),...path(target),target];
 }
 if(reverse)return [origin,...path(origin).reverse(),entry,{...lift,yaw:-lift.yaw},{...low,yaw:-low.yaw},outside];
 const route=[origin,{...outside,yaw:Math.PI*.5},low,lift];
 if(target.z<5.1)route.push(entry);
 if(target!==entry)route.push(...path(target),target);
 return route;
}
