// Short local routes through the actual patrol geometry. Doors are
// traversable in the search but the walker must wait for them to lift.
import {canWalk} from './patrol-interior.mjs';
const plans=new WeakMap(),pitch=.31;
const clear=(deck,p)=>canWalk(deck,unlocked(deck),p,false);
const doors=new WeakMap();
function unlocked(deck){
 if(!doors.has(deck))doors.set(deck,Array.from({length:Math.max(...deck.doors.map(k=>k.id),-1)+1},()=>1));
 return doors.get(deck);
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
function line(deck,a,b){
 const n=Math.max(1,Math.ceil(distance(a,b)/.104));
 for(let j=1;j<=n;j++)if(!clear(deck,point(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n)))return false;
 return true;
}
function graph(plan,d){
 let grid=plans.get(d);if(grid)return grid;
 const left=-plan.x,back=plan.aft,w=Math.ceil(plan.x*2/pitch)+1,h=Math.ceil(plan.span/pitch)+1;
 const cells=Array(w*h).fill(null),offset=[1,-1,w,-w];
 for(let z=0;z<h;z++)for(let x=0;x<w;x++){
  const p=point(left+x*pitch,back+z*pitch);
  if(clear(d,p))cells[z*w+x]=p;
 }
 function anchor(p){
  const x=Math.round((p.x-left)/pitch),z=Math.round((p.z-back)/pitch);
  let nearest=null,r=Infinity;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   const k=x+dx+(z+dz)*w,at=cells[k];if(!at)continue;
   const n=distance(at,p);
   if(n<r&&line(d,p,at)){r=n;nearest=k;}
  }
  return nearest;
 }
 grid={cells,offset,anchor};plans.set(d,grid);return grid;
}
export function approachPoint(c){
 return {x:c.x-c.side*1.28,z:c.z+(c.side?0:c.back?1.3:-1.3)};
}
export function fleetPath(plan,deck,from,to){
 if(!clear(deck,to))return null;
 // A save inside a low opening has no standing anchor. Crawl to the
 // nearest lip before using the ordinary, full-height route network.
 if(!clear(deck,from)){
  if(!canWalk(deck,unlocked(deck),from,true))return null;
  const duct=deck.ducts.find(d=>Math.abs(from.x-d.x)<d.w*.5&&Math.abs(from.z-d.z)<d.l*.5);
  if(!duct)return null;
  const exits=[-1,1].map(s=>point(from.x,duct.z+s*.63)).filter(p=>clear(deck,p));
  exits.sort((a,b)=>distance(from,a)-distance(from,b));
  for(const p of exits){
   const route=fleetPath(plan,deck,p,to);
   if(route)return [p,...route];
  }
  return null;
 }
 if(line(deck,from,to))return [to];
 const {cells,anchor,offset}=graph(plan,deck),start=anchor(from),end=anchor(to);
 if(start===null||end===null)return null;
 const parent=new Int32Array(cells.length).fill(-1),q=[start];
 parent[start]=start;
 for(let i=0;i<q.length&&parent[end]<0;i++){
  const p=q[i];
  for(const d of offset){
   const k=p+d;
   if(cells[k]&&parent[k]<0&&distance(cells[p],cells[k])<=pitch+.01){
    q.push(k);parent[k]=p;
   }
  }
 }
 if(parent[end]<0)return null;
 const path=[to],result=[];
 for(let k=end;k!==start;k=parent[k])path.push(cells[k]);
 path.push(cells[start]);let at=from;
 // Do not smooth across a narrow corner or along a door jamb.
 while(path.length){
  let j=path.length-1;
  for(let i=j;i>=0&&line(deck,at,path[i]);i--)j=i;
  if(!line(deck,at,path[j]))return null;
  at=path[j];result.push(at);path.length=j;
 }
 return result;
}
