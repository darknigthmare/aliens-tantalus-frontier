// V225 — Everything a body stops against, anywhere in the zone: walls of the buildings, the craft, parked vehicles, booths, and whatever others add.
//  const solids=createSolids(zone,craftYaw)
//  solids.add(id,segments)   segments [{ax,az,bx,bz,y0,y1}] in metres; the same id replaces what it held. y0..y1 is the height the wall spans
//  solids.remove(id)         takes them away for good; with a building.id ('b12_-40_310') it removes the walls of that building
//  solids.restore(id)        gives a building its own walls back
//  solids.settle(o,r)        pushes a disc {x,z,y} out of every wall, r up to 1.5 m
//  solids.ray(o,d,max)       distance to the first wall
// To open a house: building.open=true (zone.blocked lets people in), solids.remove(building.id), solids.add('house:'+building.id,walls with their doorways).
// Walls are filed under cells of eight metres, filled when first asked for, so any spot of a zone that keeps growing answers at once.
import {SECTOR} from './zone.mjs';
const BODY=.34,CELL=8,EDGE=1.6,LIMIT=5000,cut=v=>Math.floor(v/CELL),keyOf=(i,j)=>(i+32768)*65536+j+32768;
// The craft stands at the origin, nose to the clearest side; its hull blocks the way like any wall.
export const CRAFT=Object.freeze({half:1.9,nose:6.6,tail:-7.2,boardZ:-5.4,side:3.1});
export function createSolids(zone,yaw=0){
 const cells=new Map(),mine=new Map(),filed=new Map(),gone=new Set();let version=zone.version;
 const seg=(a,b,y0,y1)=>({ax:a[0],az:a[1],bx:b[0],bz:b[1],y0,y1}),loop=(q,y0,y1)=>q.map((a,i)=>seg(a,q[(i+1)%q.length],y0,y1));
 const each=(s,fn)=>{for(let j=cut(Math.min(s.az,s.bz)-EDGE);j<=cut(Math.max(s.az,s.bz)+EDGE);j++)for(let i=cut(Math.min(s.ax,s.bx)-EDGE);i<=cut(Math.max(s.ax,s.bx)+EDGE);i++)fn(keyOf(i,j));};
 const turned=(x,z,a,w,l)=>[[-w,l],[w,l],[w,-l],[-w,-l]].map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]);
 function fill(i,j){
  const x0=i*CELL-EDGE,z0=j*CELL-EDGE,x1=x0+CELL+2*EDGE,z1=z0+CELL+2*EDGE,out=[],touch=s=>Math.max(s.ax,s.bx)>=x0&&Math.min(s.ax,s.bx)<=x1&&Math.max(s.az,s.bz)>=z0&&Math.min(s.az,s.bz)<=z1,cx=i*CELL+CELL/2,cz=j*CELL+CELL/2;
  for(const b of zone.homeIx.near(cx,cz,CELL/2+EDGE)){if(b.low>2.4||gone.has(b.id))continue;for(const r of b.rings)for(let n=0,m=r.length-1;n<r.length;m=n++){const s=seg(r[m],r[n],b.y0,b.y1+2);if(touch(s))out.push(s);}}
  // What is parked belongs to the sector; the neighbours may reach over the line.
  const S=new Set();for(const x of [x0,x1])for(const z of [z0,z1])S.add(Math.floor(x/SECTOR)+','+Math.floor(z/SECTOR));for(const k of S)for(const p of zone.dress?.(...k.split(',').map(Number)).parked??[]){const [w,h,l]=p.size;if(Math.abs(p.x-cx)<14&&Math.abs(p.z-cz)<14)for(const s of loop(turned(p.x,p.z,p.yaw,w/2,l/2),p.y-1,p.y+h))if(touch(s))out.push(s);}
  return out;
 }
 const near=(x,z)=>{if(version!==zone.version){version=zone.version;cells.clear();}const i=cut(x),j=cut(z),k=keyOf(i,j);let c=cells.get(k);if(!c){if(cells.size>LIMIT)cells.clear();c=fill(i,j);const extra=filed.get(k);if(extra)c.push(...extra);cells.set(k,c);}return c;};
 const take=id=>{for(const s of mine.get(id)??[])each(s,k=>{const c=filed.get(k),n=c?c.indexOf(s):-1;if(n>=0){c.splice(n,1);if(!c.length)filed.delete(k);}cells.delete(k);});return mine.delete(id);};
 const refresh=id=>{if(/^b-?\d/.test(id))cells.clear();};
 const solids={near,add(id,segments){take(id);mine.set(id,segments);for(const s of segments)each(s,k=>{const c=filed.get(k);if(c)c.push(s);else filed.set(k,[s]);cells.delete(k);});},
  remove(id){if(!take(id)){gone.add(id);refresh(id);}},restore(id){if(gone.delete(id))refresh(id);},get size(){return cells.size;},
  settle(o,r=BODY){for(let n=0;n<4;n++){let hit=false;for(const w of near(o.x,o.z)){if((o.y??0)>w.y1-.1||(o.y??0)+1.7<w.y0)continue;const dx=w.bx-w.ax,dz=w.bz-w.az,L=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((o.x-w.ax)*dx+(o.z-w.az)*dz)/L)),px=o.x-w.ax-dx*t,pz=o.z-w.az-dz*t,d=Math.hypot(px,pz);if(d>=r)continue;hit=true;if(d>1e-6){o.x+=px/d*(r-d);o.z+=pz/d*(r-d);}else{const l=Math.sqrt(L);o.x+=-dz/l*r;o.z+=dx/l*r;}}if(!hit)return n;}return 4;},
  ray(o,d,max){let best=max;const h=Math.hypot(d[0],d[2]);if(h<1e-6)return max;const seen=new Set();for(let s=0;s<=max*h+CELL;s+=CELL*.45){const x=o[0]+d[0]/h*s,z=o[2]+d[2]/h*s;for(const w of near(x,z)){if(seen.has(w))continue;seen.add(w);const ex=w.bx-w.ax,ez=w.bz-w.az,k=d[0]*ez-d[2]*ex;if(Math.abs(k)<1e-9)continue;const t=((w.ax-o[0])*ez-(w.az-o[2])*ex)/k,u=((w.ax-o[0])*d[2]-(w.az-o[2])*d[0])/k;if(t>.01&&t<best&&u>=0&&u<=1){const y=o[1]+d[1]*t;if(y>=w.y0&&y<=w.y1)best=t;}}if(best<s/h-CELL)break;}return best;}};
 {const C=CRAFT,c=Math.cos(yaw),s=Math.sin(yaw),at=(x,z)=>[x*c+z*s,-x*s+z*c],y=zone.land(0,0);solids.add('craft',loop([at(-C.half,C.nose),at(C.half,C.nose),at(C.half,C.tail),at(-C.half,C.tail)],y-2,y+3.4));}
 for(const [i,p] of (zone.posts??[]).entries()){const b=p.booth,y=zone.land(b.x,b.z);solids.add('post'+i,loop(turned(b.x,b.z,p.yaw,1.05,1.05),y-1,y+3));}
 // Pylons of the guided line and flood walls stay for the whole visit.
 for(const [i,p] of (zone.parked??[]).entries())if(['pylon','seawall'].includes(p.kind)){const [w,h,l]=p.size;solids.add(p.kind+i,loop(turned(p.x,p.z,p.yaw,w/2,l/2),p.y-1,p.y+h));}
 return solids;
}
