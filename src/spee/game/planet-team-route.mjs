// A squad uses patrol routes in a small tangent window. Recompute the route
// after movement, door changes or a checkpoint instead of saving a nav mesh.
import {patrolGround} from './apc-route.mjs';
import {planar,obstruction,wrap} from './patrol-chart.mjs';
const stop=.23,range=52;
const cap=(x,r)=>Math.max(-r,Math.min(r,x));
export function createSurfaceRoutes(chart){
 const cache=new WeakMap(),limit=chart.R-1;
 const at=(x,z)=>({x,y:chart.ground(x,z),z});
 function free(q,r=.385){
  return Math.max(Math.abs(q.x),Math.abs(q.z))<=limit&&!chart.wet(q.x,q.z)&&!obstruction(chart.site.boxes,q,r,1.79);
 }
 function slot(target,margin=4.2){
  const x=cap(target.x,limit),z=cap(target.z,limit);
  const a=at(x,z);if(free(a,.48))return a;
  for(let d=.65;d<=margin;d+=.65)for(let i=0;i<12;i++){
   const yaw=i*Math.PI/6,p=at(x+Math.sin(yaw)*d,z+Math.cos(yaw)*d);
   if(free(p,.48))return p;
  }
  return null;
 }
 function route(a,b){
  const d=planar(a,b),k=d>range?range/d:1;
  const end=k===1?b:slot({x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k},9);
  if(!end||!free(end))return null;
  const minX=Math.min(a.x,end.x)-13,maxX=Math.max(a.x,end.x)+13;
  const minZ=Math.min(a.z,end.z)-13,maxZ=Math.max(a.z,end.z)+13;
  const boxes=[];
  // createNav expects relative wall heights. Flatten only the obstacle
  // footprints used for path search. Walking always samples the real slope.
  for(const b of chart.site.boxes){
   if(b.mat==='lintel'||b.max[0]<minX||b.min[0]>maxX||b.max[2]<minZ||b.min[2]>maxZ)continue;
   boxes.push({min:[b.min[0],-.08,b.min[2]],max:[b.max[0],2,b.max[2]]});
  }
  const mesh=patrolGround({R:chart.R,ground:()=>0,boxes},[]);
  const path=mesh.route({...a,y:0},{...end,y:0});
  return path&&[...path,end];
 }
 function advance(m,target,dt,time,speed){
  const d=planar(m,target);
  if(d<stop){cache.delete(m);return 'arrived';}
  let walk=cache.get(m);
  if(!walk||time>=walk.until||planar(target,walk.to)>1.65||!walk.path?.length&&time>walk.retry){
   const path=route(m,target);
   walk={path,until:time+1.6,retry:time+.71,to:{x:target.x,z:target.z}};
   cache.set(m,walk);
  }
  const points=walk.path;
  if(!points)return 'blocked';
  while(points.length&&planar(m,points[0])<.113)points.shift();
  if(!points.length){cache.delete(m);return 'travel';}
  const dest=points[0],yaw=Math.atan2(dest.x-m.x,dest.z-m.z),run=Math.min(planar(m,dest),speed*dt);
  for(const off of [0,.38,-.38,.83,-.83,1.24,-1.24]){
   const h=yaw+off,a=at(m.x+run*Math.sin(h),m.z+run*Math.cos(h));
   if(!free(a)||Math.abs(a.y-m.y)>Math.max(.38,run*1.41))continue;
   Object.assign(m,a);m.yaw=wrap(h);m.moving=run/dt;return 'travel';
  }
  cache.delete(m);
  return 'blocked';
 }
 // Marines in transit may be close to one another at the hatch. Resolve
 // contact in their shared walking plane without pushing anyone into a wall.
 function separate(m,others,dt){
  for(const b of others){
   if(m===b||b.aboard||b.crossing||Math.abs(m.y-b.y)>1.9)continue;
   const d=planar(m,b);
   if(d>.81)continue;
   const k=Math.min(dt*1.24,(.82-d)*.61)/Math.max(d,.001);
   const p=at(m.x+(m.x-b.x||.001)*k,m.z+(m.z-b.z)*k);
   if(free(p))Object.assign(m,p);
  }
 }
 return {at,slot,free,advance,separate,clear:m=>cache.delete(m)};
}
