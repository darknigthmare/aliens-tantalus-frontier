import {armProfile} from '../core/armory.mjs';
import {clearLine,rayDistance} from './site.mjs';

// Approximate the footprint of a gun resting on its flank. Test the four
// separating axes so a new drop cannot hide an earlier one on an open floor.
function footprint(weapon,yaw){
 const p=armProfile(weapon);
 const along=p.heavy?.69:p.short?.19:p.sniper?.72:.48;
 const across=p.short?.12:p.heavy?.22:.18,cos=Math.cos(yaw),sin=Math.sin(yaw);
 return {along,across,cos,sin};
}
function overlaps(a,x,z,b){
 const dot=Math.abs(a.sin*b.sin+a.cos*b.cos),cross=Math.abs(a.sin*b.cos-a.cos*b.sin);
 const clear=(q,r)=>Math.abs(x*q.sin+z*q.cos)>q.along+dot*r.along+cross*r.across||
  Math.abs(x*q.cos-z*q.sin)>q.across+dot*r.across+cross*r.along;
 return !clear(a,b)&&!clear(b,a);
}

// Find a floor reachable from the hand, on the same level. Try across the
// Marine's stride first so a long muzzle does not end up through a wall.
export function releasePoint(site,p,weapon,time,dropped=[]){
 const radius=footprint(weapon,p.yaw).along;
 const busy=dropped.filter(q=>Math.abs(p.y-q.y)<.64&&Math.hypot(p.x-q.x,p.z-q.z)<3)
  .map(q=>({...q,box:footprint(q.weapon,q.yaw)}));
 let fallback=null;
 const from=[p.x,p.y+(p.crouch?.65:1.04),p.z];
 const spin=weapon.length%2?.24:-.14;
 for(const limit of busy.length?[.71,1.22,.46]:[1.22])for(const angle of [0,.45,-.45,.95,-.95,1.58,-1.58,Math.PI]){
  const yaw=p.yaw+angle,sx=Math.sin(yaw),sz=Math.cos(yaw);
  const gap=rayDistance(site,from,[sx,0,sz],limit)-.15;
  if(gap<.25)continue;
  const x=p.x+sx*gap,z=p.z+sz*gap,y=site.ground(x,z);
  if(!Number.isFinite(y)||Math.abs(y-p.y)>.58)continue;
  if(!clearLine(site,p,{x,z},{y0:from[1],y1:y+.08}))continue;
  for(const turn of [Math.PI/2+spin,Math.PI/2,-spin,-Math.PI/4,.78]){
   const bearing=yaw+turn,dx=radius*Math.sin(bearing),dz=radius*Math.cos(bearing);
   if(!clearLine(site,{x:x-dx,z:z-dz},{x:x+dx,z:z+dz},{y0:y+.08,y1:y+.08}))continue;
   if([1,-1].some(k=>Math.abs(site.ground(x+dx*k,z+dz*k)-y)>.19))continue;
   const point={x,y,z,yaw:bearing,time},box=footprint(weapon,bearing);
   if(!busy.some(q=>overlaps(box,q.x-x,q.z-z,q.box)))return point;
   fallback??=point;
  }
 }
 // The grip can be released at the feet in a cramped recess.
 return fallback??{x:p.x,y:site.ground(p.x,p.z),z:p.z,yaw:p.yaw+1.57,time};
}
export function reachWeapon(site,p,gun,time){
 if(!gun.dropCount||p.vehicle||p.loader||p.welding||p.carry||p.latched||p.tracker||p.reloading>0||p.climb)return null;
 let best=Infinity,item=null;
 const si=Math.sin(p.yaw),co=Math.cos(p.yaw);
 for(const q of gun.dropped){
  const age=time-q.time,dx=q.x-p.x,dz=q.z-p.z,front=dx*si+dz*co,d=Math.hypot(dx,dz);
  if(age<.51||d>1.82||Math.abs(q.y-p.y)>1.02||front<-.19)continue;
  const cost=d+Math.abs(dx*co-dz*si);
  if(cost>best||!clearLine(site,p,q,{y0:p.y+.79,y1:q.y+.11}))continue;
  item=q;best=cost;
 }
 return item;
}
