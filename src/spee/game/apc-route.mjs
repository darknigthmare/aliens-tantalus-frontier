// Short infantry orders use the same terrain and clearance tests as a walking Marine.
// The temporary field is bounded by the two ends of this order, never the entire planet.
import {createNav} from './site.mjs';
import {planar,obstruction} from './patrol-chart.mjs';
import {inHull} from './patrol-surface.mjs';

export function patrolGround(chart,bodies){
 const locate=(x,z)=>({x,z,y:chart.ground(x,z)});
 const inside=p=>Math.max(Math.abs(p.x),Math.abs(p.z))<chart.R-1;
 const free=(p,r=.46)=>inside(p)&&!obstruction(chart.boxes,p,r)&&!bodies.some(([v,q])=>inHull(p,v,q,r));
 function clear(a,b){
  const n=Math.max(1,Math.ceil(planar(a,b)/.32));
  for(let i=1;i<=n;i++)if(!free(locate(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)))return false;
  return true;
 }
 function route(a,b){
  if(!free(b)||!inside(a)||planar(a,b)>285)return null;
  if(clear(a,b))return [];
  const minX=Math.floor(Math.min(a.x,b.x))-13,maxX=Math.ceil(Math.max(a.x,b.x))+13;
  const minZ=Math.floor(Math.min(a.z,b.z))-13,maxZ=Math.ceil(Math.max(a.z,b.z))+13;
  const boxes=chart.boxes.filter(box=>box.min[0]<maxX&&box.max[0]>minX&&box.min[2]<maxZ&&box.max[2]>minZ);
  const nav=createNav({bounds:{minX,maxX,minZ,maxZ},boxes,navStep:.75},.62);
  for(const [v,q] of bodies){
   const radius=Math.ceil(Math.max(...q.size)*.7+1),nx=Math.floor((v.x-minX)/nav.step),nz=Math.floor((v.z-minZ)/nav.step);
   const span=Math.ceil(radius/nav.step);
   for(let j=Math.max(0,nz-span);j<=Math.min(nav.h-1,nz+span);j++)for(let i=Math.max(0,nx-span);i<=Math.min(nav.w-1,nx+span);i++){
    const c=j*nav.w+i,p=nav.center(c);
    if(inHull(locate(p.x,p.z),v,q,.59))nav.open[c]=0;
   }
  }
  const field=nav.field(b.x,b.z);
  let c=nav.snap(a.x,a.z);
  if(c<0||field[c]<0)return null;
  const path=[];
  while(field[c]>0){
   const p=nav.center(c),step=nav.toward(field,p.x,p.z);
   if(!step)return null;
   const next=nav.cell(p.x+step.x*nav.step,p.z+step.z*nav.step);
   if(next<0||field[next]<0||field[next]>=field[c])return null;
   const t=nav.center(next);path.push(locate(t.x,t.z));c=next;
  }
  // Keep only turning points so the crew walks smoothly around the doors and scenery.
  const turns=[];
  let last=a;
  for(let i=0;i<path.length&&!clear(last,b);){
   let j=i;
   while(j+1<path.length&&clear(last,path[j+1]))j++;
   if(!clear(last,path[j])||turns.length>=48)return null;
   last=path[j];turns.push(last);i=j+1;
  }
  return clear(last,b)?turns:null;
 }
 return {locate,free,route};
}
