// V225 — One building seen as an architect would: its walls bay by bay, the street door, and the rooms behind it.
// Pure and repeatable: the same outline always gives the same house. Everything indoors is invented; the outline is the mapped one.
import {area,contains,segmentDistance,bounds} from './shapes.mjs';
import {FACADES,luck} from './zone.mjs';
export const WALL=.3,DOOR_H=2.18,GROUND_FLOOR=3.6;
// Where the painted glass stands in one bay [x,y,w,h], metres. Shared with the drawing in earth-maps.mjs: a cut opening falls on it.
export const PANES=Object.freeze({stone:[[.78,.3,1.04,2.2]],plaster:[[.96,.8,.98,1.5]],brick:[[.82,.72,.96,1.78]],slab:[[.34,1,1.5,1.62],[1.92,.42,.92,2.2]],glass:[[0,.68,3,3.06]],chalet:[[1.02,.7,1.16,1.22]],shed:[]});
export const SHOP_PANES=[.3,.62,1.62,2.02],SHOP_DOOR=[1.94,.1,.9,2.5],PLAIN_DOOR=[.9,.06,1.1,2.3],PLAIN_PANE=[.95,1.05,1.05,1.4];
export const random=seed=>{let h=Math.imul(Math.floor(seed*4294967296)^0x9e3779b9,0x45d9f3b)|0;return()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;};};
export const corners=r=>r.filter((p,i)=>{const a=r[(i+r.length-1)%r.length],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return Math.abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/L>.3;});
// A ring pulled inwards; null when the shape is too thin for it.
export function inset(r,d){const n=r.length,out=r.map((p,i)=>{const a=r[(i+n-1)%n],b=r[(i+1)%n],e=[p[0]-a[0],p[1]-a[1]],f=[b[0]-p[0],b[1]-p[1]],E=Math.hypot(...e)||1,F=Math.hypot(...f)||1,u=[-e[1]/E,e[0]/E],v=[-f[1]/F,f[0]/F],k=1+u[0]*v[0]+u[1]*v[1];if(k<.25)return null;return [p[0]+(u[0]+v[0])/k*d,p[1]+(u[1]+v[1])/k*d];});if(out.includes(null))return null;const A=area(r),B=area(out);return B>A*.3&&B<A&&out.every((p,i)=>{const q=out[(i+1)%n],s=r[i],t=r[(i+1)%n];return (q[0]-p[0])*(t[0]-s[0])+(q[1]-p[1])*(t[1]-s[1])>0;})?out:null;}
// How the walls of a building are divided. The view and the plan both read it, so doors and windows meet.
export function facadeOf(b,zone){
 const F=FACADES[b.kind],base=b.low?b.floor:b.yb,shops=b.near&&zone.urban>.35&&b.seed>.3&&!['chalet','shed'].includes(b.kind),front=b.near&&!b.low&&b.h>5.4&&b.kind!=='shed'&&(b.kind!=='glass'||b.seed>.55),fh=front?GROUND_FLOOR:0;
 const offU=Math.floor(b.seed*64),offV=Math.floor(luck(b.x,b.z,13)*64),levels=Math.max(1,Math.round((b.y1-base-fh)/F.storey));
 return {F,base,shops,front,fh,offU,offV,levels,storey:(b.y1-base-fh)/levels,rings:b.rings.map((r,i)=>(area(r)>0)===(i===0)?r:[...r].reverse())};
}
// The wall between two corners, walked the way its picture runs: `at(t,d)` is t metres along and d metres outwards.
export function edgeOf(ring,i){const a=ring[(i+ring.length-1)%ring.length],c=ring[i],dx=a[0]-c[0],dz=a[1]-c[1],L=Math.hypot(dx,dz)||1e-6,u=[dx/L,dz/L],n=[-dz/L,dx/L];return {i,from:c,to:a,L,u,n,yaw:Math.atan2(n[0],n[1]),at:(t,d=0)=>[c[0]+u[0]*t+n[0]*d,c[1]+u[1]*t+n[1]*d]};}
// Every opening painted on one wall for its two lowest storeys: {t0,t1,y0,y1,kind,storey}, metres above the street floor.
export function openingsOf(f,e,b){
 const out=[],put=(k,w,off,x,y,W,H,sx,sy,Y,storey)=>out.push({t0:(k*w)+x*sx,t1:(k*w)+(x+W)*sx,y0:Y+y*sy,y1:Y+(y+H)*sy,kind:off,storey,bay:k});
 if(f.front){const n=Math.round(e.L/3),w=e.L/n;for(let k=0;k<n;k++){const i=(f.offU+k)%4;if(f.shops){if(i%2===0){put(k,w,'shop',...SHOP_PANES,w/3,1,0,0);put(k,w,'door',...SHOP_DOOR,w/3,1,0,0);}}else if(i===1)put(k,w,'door',...PLAIN_DOOR,w/3,1,0,0);else if(i!==3)put(k,w,'window',...PLAIN_PANE,w/3,1,0,0);}}
 const n=Math.round(e.L/f.F.bay);if(!n)return out;const w=e.L/n,from=f.front?1:0,sx=w/f.F.bay,sy=f.storey/f.F.storey;
 for(let l=0;l<Math.min(f.levels,f.front?1:2);l++)for(let k=0;k<n;k++){const i=(f.offU+k)%4,j=(f.offV+l)%4;if(b.kind==='plaster'&&(i*5+j*3)%4===2)continue;for(const [x,y,W,H] of PANES[b.kind])put(k,w,'window',x,y,W,H,sx,sy,f.fh+l*f.storey,from+l);}
 return out;
}
// Cuts a polygon by the half-plane a·x+b·z<=c.
export function clip(poly,a,b,c){const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],d=a*p[0]+b*p[1]-c,e=a*q[0]+b*q[1]-c;if(d<=0)out.push(p);if(d<0&&e>0||d>0&&e<0){const t=d/(d-e);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}return out.filter((p,i)=>{const q=out[(i+1)%out.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.02;});}
const boxPoly=o=>{const [ux,uz]=o.u,h=o.w/2,k=o.d/2;return [[-h,-k],[h,-k],[h,k],[-h,k]].map(([s,t])=>[o.x+ux*s-uz*t,o.z+uz*s+ux*t]);};
const apart=(A,B)=>{for(const P of [A,B])for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4],n=[q[1]-p[1],p[0]-q[0]];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A){const d=v[0]*n[0]+v[1]*n[1];a0=Math.min(a0,d);a1=Math.max(a1,d);}for(const v of B){const d=v[0]*n[0]+v[1]*n[1];b0=Math.min(b0,d);b1=Math.max(b1,d);}if(a1<=b0+1e-6||b1<=a0+1e-6)return true;}return false;};
const wallGap=(poly,x,z)=>{let d=1e9;for(let i=0;i<poly.length;i++)d=Math.min(d,segmentDistance(x,z,poly[i],poly[(i+1)%poly.length]));return d;};
const holds=(poly,o,m=0)=>{const q=boxPoly({...o,w:o.w-.02,d:o.d-.02});return q.every((p,i)=>{const n=q[(i+1)%4];return [0,.25,.5,.75].every(t=>{const x=p[0]+(n[0]-p[0])*t,z=p[1]+(n[1]-p[1])*t;return contains(poly,x,z)&&(!m||wallGap(poly,x,z)>m);});});};
const middle=poly=>{let best=null,d=-1;const b=bounds(poly);for(let j=1;j<14;j++)for(let i=1;i<14;i++){const x=b.x0+(b.x1-b.x0)*i/14,z=b.y0+(b.y1-b.y0)*j/14;if(!contains(poly,x,z))continue;const k=wallGap(poly,x,z);if(k>d){d=k;best=[x,z];}}return best??poly[0];};

// The street door: a real bay of the wall that looks at the nearest street, with free level ground before it. Null when there is none.
export function streetDoor(zone,b,f=facadeOf(b,zone)){
 const ring=f.rings[0];let best=null;
 for(let i=0;i<ring.length;i++){const e=edgeOf(ring,i);if(e.L<3.1)continue;const [mx,mz]=e.at(e.L/2,2.2);let d=30;for(const r of zone.roadsNear(mx,mz,30)){if(r.bridge)continue;for(let k=1;k<r.pts.length;k++)d=Math.min(d,segmentDistance(mx,mz,r.pts[k-1],r.pts[k])-r.w/2);}
  if(d>22)continue;const doors=openingsOf(f,e,b).filter(o=>o.kind==='door'),mid=e.L/2;let list=doors.map(o=>({...o,own:true}));
  if(!list.length){const n=Math.max(1,Math.round(e.L/f.F.bay)),w=e.L/n;list=Array.from({length:n},(_,k)=>({t0:(k+.5)*w-.5,t1:(k+.5)*w+.5,y0:.06,y1:2.3,kind:'door',storey:0,bay:k}));}
  for(const o of list){const t=(o.t0+o.t1)/2,[gx,gz]=e.at(t,.9);if((zone.parked??[]).some(q=>Math.hypot(q.x-gx,q.z-gz)<Math.hypot(q.size[0],q.size[2])/2+.75))continue;if(t<.85||t>e.L-.85)continue;const s=d+Math.abs(t-mid)*.12+(o.own?0:3)-Math.min(6,e.L)*.4;if(best&&s>=best.s)continue;
   if([.45,.9,1.4,1.95].some(k=>{const [x,z]=e.at(t,k);return zone.blocked(x,z,k<.6?.1:.4)&&!onlySelf(zone,b,x,z,k<.6?.1:.4)||zone.wetAt(x,z);}))continue;best={s,e,t,opening:o};}}
 return best;
}
const onlySelf=(zone,b,x,z,r)=>{for(const q of zone.buildingsNear(x,z,r+.01)){if(q===b||q.low>2.4)continue;if(contains(q.rings[0],x,z)||q.rings.some(g=>g.some((p,i)=>segmentDistance(x,z,g[(i+g.length-1)%g.length],p)<r)))return false;}return true;};
// Part of the houses open, always the same ones.
export const mayOpen=b=>b.near&&!b.low&&b.rings.length===1&&b.size>34&&b.size<2600&&b.h>=3.2&&luck(b.x,b.z,71)<.55;

const LIFE={// What stands in each kind of room: [thing, width, depth, height]. Walls first, then the middle of the floor.
 shop:[['counter',1.9,.6,1],['shelf',1.8,.42,2],['shelf',1.4,.42,2],['shelf',1.8,.42,2],['fridge',.9,.65,1.95],['rack',1.3,.5,1.5],['shelf',1.2,.42,2],['*gondola',1.7,.7,1.35],['crates',.8,.6,.9],['plant',.4,.4,1.1]],
 cafe:[['bar',2.3,.65,1.08],['shelf',1.5,.36,2],['bench',1.6,.5,.85],['*table',.75,.75,.74],['*table',.75,.75,.74],['fridge',.7,.65,1.9],['bench',1.4,.5,.85],['plant',.4,.4,1.1]],
 lobby:[['mail',1.3,.26,1.7],['bench',1.3,.45,.46],['plant',.42,.42,1.2],['bins',1.1,.6,1.1],['bike',1.65,.5,1],['meters',.9,.22,1.6]],
 store:[['shelf',1.8,.5,2],['crates',.9,.7,1.1],['shelf',1.4,.5,2],['bins',.9,.6,1.1],['crates',.7,.6,.8]],
 workshop:[['workbench',2.2,.75,.95],['lathe',1.8,.8,1.35],['shelf',1.8,.5,2],['toolwall',1.8,.16,2],['*trestle',1.9,.9,.85],['crates',1,.8,1.1],['bottles',.6,.4,1.5],['shelf',1.4,.5,2],['bins',.9,.6,1.1]],
 living:[['sofa',1.9,.85,.82],['bookcase',1.3,.34,2],['set',1.2,.42,1.05],['stove',.7,.55,1],['armchair',.8,.8,.85],['*low',.95,.55,.4],['plant',.4,.4,1.2],['chest',1,.45,.8]],
 kitchen:[['units',2.2,.62,.92],['cold',.65,.66,1.8],['cook',.62,.62,.92],['*dining',1.3,.8,.75],['buffet',1.2,.45,1.9],['bins',.4,.4,.6]],
 bedroom:[['bed',1.5,2.02,.6],['wardrobe',1.3,.6,2.1],['night',.42,.4,.5],['desk',1.15,.58,.75],['chest',1,.45,.8],['armchair',.75,.75,.85]],
 studio:[['units',1.8,.62,.92],['bed',1.4,2.02,.6],['cold',.65,.66,1.7],['wardrobe',1.1,.6,2.1],['sofa',1.7,.85,.82],['*dining',.9,.75,.75],['bookcase',1.1,.34,2],['set',1.1,.42,1.05],['plant',.4,.4,1.2],['desk',1.1,.58,.75]]};

// On a slope the shallow version may stand where the deep one would have the hill in its back room.
export const planHouse=(zone,b,o)=>{const g=planSteps(zone,b,o);for(;;){const r=g.next();if(r.done)return r.value;}};
// The same, handed over in small pieces.
export function* planSteps(zone,b,{force=false}={}){if(!force&&!mayOpen(b))return null;yield;return (yield* layHouse(zone,b,b.kind==='shed'?16:12))??(yield* layHouse(zone,b,7));}
function* layHouse(zone,b,deep){
 const f=facadeOf(b,zone),door=streetDoor(zone,b,f);if(!door)return null;const ring=f.rings[0],{e}=door,rnd=random(luck(b.x,b.z,72));
 // The floor sits just above the highest ground under it; a step at the door makes up the difference.
 let high=zone.land(...e.at(door.t,.9));
 const tight=corners(ring);if(tight.length<3)return null;const shell=inset(tight,WALL);if(!shell)return null;
 // Only the part behind the door is lived in: eleven metres of front, twelve deep at most.
 const O=e.at(door.t,-WALL),U=e.u,V=[-e.n[0],-e.n[1]],loc=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],(x-O[0])*V[0]+(z-O[1])*V[1]],world=(u,v)=>[O[0]+U[0]*u+V[0]*v,O[1]+U[1]*u+V[1]*v];
 let L=shell.map(p=>loc(...p)),u0=Math.min(...L.map(p=>p[0])),u1=Math.max(...L.map(p=>p[0]));const wide=11;if(u1-u0>wide){const mid=Math.max(u0+wide/2,Math.min(u1-wide/2,(rnd()-.5)*5));u0=Math.max(u0,mid-wide/2);u1=u0+wide;}
 L=clip(clip(clip(L,1,0,u1),-1,0,-u0),0,1,deep);if(L.length<3)return null;
 // A cut through a hollow shape may leave two pieces joined by a line: such a house stays shut.
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[(i+1)%L.length],r=L[j],s=L[(j+1)%L.length],du=[q[0]-p[0],q[1]-p[1]],dv=[s[0]-r[0],s[1]-r[1]];if(Math.abs(du[0]*dv[1]-du[1]*dv[0])<.02*Math.hypot(...du)*Math.hypot(...dv)&&du[0]*dv[0]+du[1]*dv[1]<0&&segmentDistance((r[0]+s[0])/2,(r[1]+s[1])/2,p,q)<.35)return null;}
 if(area(L)<0)L.reverse();const poly=L.map(([u,v])=>world(u,v));if(area(poly)<0)poly.reverse();const size=Math.abs(area(poly));if(size<17||!contains(poly,...world(0,.5)))return null;
 const pb=bounds(poly);for(let j=0;j<=6;j++)for(let i=0;i<=6;i++){const x=pb.x0+(pb.x1-pb.x0)*i/6,z=pb.y0+(pb.y1-pb.y0)*j/6;if(contains(poly,x,z))high=Math.max(high,zone.land(x,z));}for(const [x,z] of poly)high=Math.max(high,zone.land(x,z));
 // Outlines that overlap on the plan share walls nobody could walk through.
 for(const q of zone.buildingsNear((pb.x0+pb.x1)/2,(pb.y0+pb.y1)/2,Math.max(pb.x1-pb.x0,pb.y1-pb.y0)/2+1)){if(q===b||q.low>2.4)continue;const r=q.rings[0];if(r.some(([x,z])=>contains(poly,x,z)&&wallGap(poly,x,z)>.05)||poly.some(([x,z])=>contains(r,x,z))||contains(r,...world(0,.5))||[.8,.3,-.2,-.6].some(v=>{const [x,z]=world(0,-v);return r.some((k,i)=>segmentDistance(x,z,r[(i+r.length-1)%r.length],k)<.5);}))return null;}
 yield;const base=high+.05;
 let flight=.9,street=zone.land(...e.at(door.t,1.25));for(let n=0;n<2;n++){flight=Math.max(.9,(base-street)*1.5);street=zone.land(...e.at(door.t,.35+flight));}
 if(base-street>1.15||base-f.base>1.05||f.base-base>1.1)return null;const [ox,oz]=e.at(door.t,flight+.5);if(base-street>.5&&(zone.blocked(ox,oz,.35)||zone.onRoad(ox,oz,-.4)))return null;
 // Floors: the street front is one storey, the rest follow the windows.
 const above=f.front?f.levels:f.levels-1,rise=f.front?f.fh+f.base-base:f.storey+f.base-base,upTop=f.base+f.fh+f.storey*(f.front?1:Math.min(2,f.levels)),canClimb=above>0&&rise>2.3&&rise<5;let two=canClimb;
 const top0=two?base+rise-.24:Math.min(b.y1-.15,f.base+(f.front?f.fh:f.storey)-.15),low0=Math.min(top0,base+4.2);if(low0-base<2.35)return null;
 const edges=poly.map((p,i)=>{const q=poly[(i+1)%poly.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1e-6;return {a:p,b:q,L:l,u:[(q[0]-p[0])/l,(q[1]-p[1])/l],n:[-(q[1]-p[1])/l,(q[0]-p[0])/l]};});// n points inwards
 const busy=[],free=(o,pad=0)=>{const q=boxPoly({...o,w:o.w+pad*2,d:o.d+pad*2});return !busy.some(k=>k.floor===o.floor&&!apart(q,boxPoly(k)));};
 const gate=world(0,.75);busy.push({floor:0,x:gate[0],z:gate[1],u:U,w:1.7,d:1.5,why:'door'});
 // A straight flight against a wall, high end away from the door when possible.
 let stairs=null;if(two){let bs=-1e9;for(const [run,W] of [[Math.max(3.7,rise*1.32),1.02],[Math.max(2.7,rise*1.06),.9]])if(!stairs)for(const g of edges){if(g.L<run+1.15)continue;for(const off of [.95,(g.L-run)/2,g.L-run-.95]){if(off<.9||off+run>g.L-.2&&off+run+.9>g.L+.01)continue;for(const way of [1,-1]){const s=off+run/2,x=g.a[0]+g.u[0]*s+g.n[0]*(W/2+.03),z=g.a[1]+g.u[1]*s+g.n[1]*(W/2+.03),o={floor:0,x,z,u:g.u,w:run,d:W};if(!holds(poly,o)||!free(o))continue;
   const ends=[-1,1].map(k=>({floor:0,x:x+g.u[0]*k*(run/2+.45),z:z+g.u[1]*k*(run/2+.45),u:g.u,w:.9,d:W}));if(!ends.every(q=>holds(poly,q)))continue;const low=ends[way>0?0:1],high=ends[way>0?1:0],[lu,lv]=loc(low.x,low.z),[,hv]=loc(high.x,high.z),onFront=Math.abs(g.n[0]*V[0]+g.n[1]*V[1])>.7&&loc(...g.a)[1]<1?-7:0,score=-Math.hypot(lu,lv-2)*.5+(hv-lv)*.35+onFront+rnd()*.5;if(score>bs){bs=score;stairs={x,z,u:g.u.map(v=>v*way),run,w:W,rise,wall:g,steps:Math.round(rise/.185),low,high,box:o};}}}}
  if(!stairs&&size>62)return null;if(!stairs)two=false;else busy.push({...stairs.box,why:'stairs'},{...stairs.low,why:'way'},{...stairs.box,floor:1,why:'stairs'},{...stairs.high,floor:1,why:'way'});}
 yield;
 // Rooms: one line across the depth, with a doorway in it.
 const use=b.kind==='shed'?'workshop':f.shops&&f.front?(luck(b.x,b.z,73)<.3?'cafe':'shop'):!f.front?'living':'lobby',depth=Math.max(...L.map(p=>p[1])),partitions=[],rooms=[],ceil=[low0,two?Math.min(b.y1-.12,upTop-.12):0];
 const split=(floor,kinds,shares)=>{const y0=base+(floor?rise:0),y1=ceil[floor];let made=null;
  // Across the depth, or alongside the stairs when these run from front to back.
  if(size>30)for(const [ax,k] of shares.flatMap(k=>[[1,k],[0,1-k],[0,k]])){const lo=ax?0:Math.min(...L.map(p=>p[0])),hi=ax?depth:Math.max(...L.map(p=>p[0])),v=lo+(hi-lo)*k,pt=(g,v)=>ax?world(g,v):world(v,g),d=ax?U:V;if(v-lo<2.3||hi-v<2.3||!ax&&Math.abs(v)<1.1)continue;const c=pt(ax?(u0+u1)/2:depth/2,v),line={x:c[0],z:c[1],u:d,w:40,d:.14};if(busy.some(q=>q.floor===floor&&(q.why!=='door'||!ax)&&!apart(boxPoly(line),boxPoly(q))))continue;
    const cuts=[];for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];if((p[ax]-v)*(q[ax]-v)<0)cuts.push(p[1-ax]+(q[1-ax]-p[1-ax])*(v-p[ax])/(q[ax]-p[ax]));}cuts.sort((a,c)=>a-c);if(cuts.length!==2||cuts[1]-cuts[0]<2.2)continue;const [c0,c1]=cuts,g=c0+.75+rnd()*Math.max(0,c1-c0-1.5),half=.5;
    let A=clip(L,ax?0:1,ax,v-.06),B=clip(L,ax?0:-1,-ax,-v-.06);if(A.length<3||B.length<3||Math.abs(area(A))<7||Math.abs(area(B))<6)continue;const [dx,dz]=pt(g,v),ends=[.8,-.8].map(k=>pt(g,v+k));if(busy.some(q=>q.floor===floor&&q.why==='stairs'&&!apart(boxPoly({x:dx,z:dz,u:d,w:1,d:1.8}),boxPoly(q))))continue;
    // The room one arrives in comes first.
    const from=floor?loc(stairs.high.x,stairs.high.z):[0,.4];if(!contains(A,...from))[A,B]=[B,A];made=[A,B].map((q,i)=>({floor,kind:kinds[i],poly:fix(q.map(p=>world(...p))),y0,y1}));partitions.push({floor,y0,y1,spans:[[c0,g-half],[g+half,c1]].filter(([a,c])=>c-a>.03).map(([a,c])=>[pt(a,v),pt(c,v)]),gap:[pt(g-half,v),pt(g+half,v)],head:Math.min(y1-.05,y0+2.1),at:[dx,dz],u:d});busy.push({floor,x:dx,z:dz,u:d,w:1.1,d:1.9,why:'way'});break;}
  rooms.push(...(made??[{floor,kind:kinds[2]??kinds[0],poly,y0,y1}]));};
 const fix=p=>area(p)<0?[...p].reverse():p;
 split(0,use==='living'?['living','kitchen','living']:use==='lobby'?['lobby','store','lobby']:[use,'store',use],use==='lobby'?[.5,.42,.6]:[.62,.7,.5]);if(two)split(1,['living','bedroom','studio'],[.55,.48,.62]);
 yield;
 // Real windows: the painted ones that open on these rooms.
 const openings=[];for(let i=0;i<ring.length;i++){const w=edgeOf(ring,i);if(w.L<1)continue;for(const o of openingsOf(f,w,b)){if(o.kind==='door'&&!(i===e.i&&o.bay===door.opening.bay&&o.t0===door.opening.t0)){if(!f.shops)continue;}if(o.storey>(two?1:0))continue;const Y0=f.base+o.y0,Y1=f.base+o.y1,fl=o.storey;if(o.kind!=='door'&&(Y0<base+(fl?rise:0)+.02||Y1>ceil[fl]-.02&&Y1-ceil[fl]>.6))continue;
   const mine=o.t0===door.opening.t0&&i===e.i&&fl===0&&o.kind==='door',room=[o.t0-.06,o.t1+.06].every(t=>edges.some(g=>{const [x,z]=w.at(t,-WALL),s=(x-g.a[0])*g.u[0]+(z-g.a[1])*g.u[1];return s>.05&&s<g.L-.05&&Math.abs((x-g.a[0])*g.n[0]+(z-g.a[1])*g.n[1])<.06;}));if(!room&&!mine)continue;if(!mine&&!onlySelf(zone,b,...w.at((o.t0+o.t1)/2,1),.1))continue;
   openings.push({...o,edge:i,wall:w,y0:Math.max(Y0,base+(fl?rise:0)+.03),y1:Math.min(Y1,ceil[fl]-.04),door:mine,kind:mine?'door':o.kind==='door'?'shop':o.kind});}}
 if(!openings.some(o=>o.door)){const o=door.opening;openings.push({...o,edge:e.i,wall:e,door:true,kind:'door'});}
 for(let i=openings.length;i--;)if(!openings[i].door&&openings[i].y1-openings[i].y0<.4)openings.splice(i,1);
 const main=openings.find(o=>o.door);Object.assign(main,{y0:base,y1:base+DOOR_H});const mt=(main.t0+main.t1)/2,half=Math.max(.47,(main.t1-main.t0)/2);main.t0=mt-half;main.t1=mt+half;
 // Any painted window the door's own casing would bite into stays paint.
 for(let i=openings.length;i--;){const o=openings[i];if(o===main||o.edge!==main.edge||o.storey!==0||o.t1<main.t0-.05||o.t0>main.t1+.05)continue;if(o.t1<main.t0+.2)o.t1=main.t0-.05;else if(o.t0>main.t1-.2)o.t0=main.t1+.05;else openings.splice(i,1);}
 // Furniture: against the walls, never before a way through nor before a low window.
 const items=[];const put=(room,k,w,d,h)=>{const mid=k[0]==='*',name=k.replace('*','');if(mid){const c=middle(room.poly);for(let n=0;n<14;n++){const o={floor:room.floor,x:c[0]+(rnd()-.5)*n*.3,z:c[1]+(rnd()-.5)*n*.3,u:U,w,d};if(holds(room.poly,o,.62)&&free(o,.62)){items.push({...o,h,name,seed:rnd(),room});busy.push({...o,why:'item'});return true;}}return false;}
  const list=room.poly.map((p,i)=>{const q=room.poly[(i+1)%room.poly.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return {p,l,u:[(q[0]-p[0])/(l||1),(q[1]-p[1])/(l||1)]};}).filter(g=>g.l>w+.1);if(!list.length)return false;
  for(let n=0;n<16;n++){const g=list[Math.floor(rnd()*list.length)],s=n%3===0?w/2+.05:n%3===1?g.l-w/2-.05:w/2+.05+rnd()*(g.l-w-.1),nx=-g.u[1],nz=g.u[0],o={floor:room.floor,x:g.p[0]+g.u[0]*s+nx*(d/2+.04),z:g.p[1]+g.u[1]*s+nz*(d/2+.04),u:g.u,w,d};if(!holds(room.poly,o)||!free(o))continue;
   if(openings.some(q=>q.storey===room.floor&&q.y0-room.y0<h-.05&&[.1,.5,.9].some(t=>{const [x,z]=q.wall.at(q.t0+(q.t1-q.t0)*t,-WALL-d/2);const du=(x-o.x)*o.u[0]+(z-o.z)*o.u[1],dv=-(x-o.x)*o.u[1]+(z-o.z)*o.u[0];return Math.abs(du)<w/2+.05&&Math.abs(dv)<d/2+.2;})))continue;
   items.push({...o,h,name,seed:rnd(),room});busy.push({...o,why:'item'});return true;}return false;};
 for(const room of rooms){yield;const A=Math.abs(area(room.poly));let n=0;const most=Math.min(LIFE[room.kind].length,2+Math.floor(A/5));for(const [k,w,d,h] of LIFE[room.kind]){if(n>=most)break;if(h<room.y1-room.y0-.1&&put(room,k,w,d,h))n++;}const c=middle(room.poly);room.lamp=[c[0],Math.min(room.y1-.32,room.y0+2.75),c[1]];}
 const plan={id:b.id,b,f,ring,poly,edges,base,rise,two,street,flight,ceil,rooms,partitions,openings,main,door:{e,t:mt,half},stairs,items,use,seed:b.seed,world,loc,bay:e};
 // Someone of ordinary build must reach every room: what stands in the way is taken out again.
 const out=[];for(;;){yield;const miss=yield* lost(plan);if(!miss)break;const k=items.findLastIndex(q=>q.floor===miss.floor);if(k<0)return null;out.push(...items.splice(k,1));}
 // Most of it was innocent: put back whatever leaves the way free.
 const some=out.reverse().slice(1);items.push(...some);if(some.length&&(yield* lost(plan))){items.length-=some.length;for(const q of some){items.push(q);yield;if(yield* lost(plan))items.pop();}}
 yield;plan.controls=controls(plan);return plan;
}
// Rooms that cannot be walked to; null when all can.
const MASK=new WeakMap();
export const reachable=plan=>{const g=reachSteps(plan);for(;;){const r=g.next();if(r.done)return r.value;}};
function* reachSteps(plan){
 const S=.18,R=.37,b=bounds(plan.poly),w=Math.ceil((b.x1-b.x0)/S)+1,h=Math.ceil((b.y1-b.y0)/S)+1,at=k=>[b.x0+k%w*S,b.y0+Math.floor(k/w)*S];
 // The outline does not change while furniture is tried: asked once.
 let inside=MASK.get(plan.poly);if(!inside){inside=new Uint8Array(w*h);for(let k=0;k<w*h;k++){if(k%900===899)yield;if(!contains(plan.poly,...at(k)))inside[k]=1;}MASK.set(plan.poly,inside);}
 const back=[];for(const f of [0,1])back.push(yield* flow(f));
 function* flow(f){const g=new Int32Array(w*h).fill(-3);// -3 shut or not visited, otherwise the cell one came from
  const shut=inside.slice();
  const y=plan.base+(f?plan.rise:0);let n=0;for(const s of solidsOf(plan,true,f)){if(++n%12===0)yield;if(s.y0>y+1.7||s.y1<y+.15)continue;const i0=Math.max(0,Math.floor((Math.min(s.ax,s.bx)-R-b.x0)/S)),i1=Math.min(w-1,Math.ceil((Math.max(s.ax,s.bx)+R-b.x0)/S)),j0=Math.max(0,Math.floor((Math.min(s.az,s.bz)-R-b.y0)/S)),j1=Math.min(h-1,Math.ceil((Math.max(s.az,s.bz)+R-b.y0)/S));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*w+i;if(!shut[k]&&segmentDistance(b.x0+i*S,b.y0+j*S,[s.ax,s.az],[s.bx,s.bz])<R)shut[k]=1;}}
  if(f&&!plan.stairs)return g;yield;const [x,z]=f?[plan.stairs.high.x,plan.stairs.high.z]:plan.world(0,.6);let start=-1,d=.8;for(let k=0;k<w*h;k++)if(!shut[k]){const [u,v]=at(k),q=Math.hypot(u-x,v-z);if(q<d){d=q;start=k;}}
  if(start<0)return g;g[start]=-1;const q=[start];for(let n=0;n<q.length;n++){const k=q[n],i=k%w;for(const [m,ok] of [[k+1,i<w-1],[k-1,i>0],[k+w,k+w<w*h],[k-w,k>=w]])if(ok&&!shut[m]&&g[m]===-3){g[m]=k;q.push(m);}}yield;return g;}
 const nearest=(f,x,z)=>{let c=-1,d=1e9;const g=back[f];for(let k=0;k<g.length;k++)if(g[k]>-3){const [u,v]=at(k),q=Math.hypot(u-x,v-z);if(q<d){d=q;c=k;}}return [c,d];};
 return {has(f,x,z,r=.5){const g=back[f],i0=Math.max(0,Math.floor((x-r-b.x0)/S)),i1=Math.min(w-1,Math.ceil((x+r-b.x0)/S)),j0=Math.max(0,Math.floor((z-r-b.y0)/S)),j1=Math.min(h-1,Math.ceil((z+r-b.y0)/S));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(g[j*w+i]>-3&&Math.hypot(b.x0+i*S-x,b.y0+j*S-z)<r)return true;return false;},path(f,x,z){let [c]=nearest(f,x,z);const out=[];while(c>=0){out.unshift(at(c));c=back[f][c];}return out;}};
}
function* lost(plan){const r=yield* reachSteps(plan);if(plan.stairs&&!r.has(0,plan.stairs.low.x,plan.stairs.low.z))return {floor:0};for(const q of plan.rooms){const c=[q.lamp[0],q.lamp[2]];let any=false;for(let k=0;k<12&&!any;k++){const a=k*.52,x=c[0]+Math.cos(a)*(k%3)*.5,z=c[1]+Math.sin(a)*(k%3)*.5;any=contains(q.poly,x,z)&&r.has(q.floor,x,z,.45);}if(!any)return q;}return null;}
// Walls as the walk wants them. `open`: the leaf is out of the way. Outside faces, inside faces, partitions, stair sides, furniture.
export function solidsOf(plan,open=false,floor=-1){
 const out=[],{b,base,rise,main,two}=plan,put=(p,q,y0,y1,fl=-1)=>{if(floor<0||fl<0||fl===floor)out.push({ax:p[0],az:p[1],bx:q[0],bz:q[1],y0,y1});},top=b.y1+2,m=main.wall;
 for(let i=0;i<plan.ring.length;i++){const e=edgeOf(plan.ring,i);if(floor>=0)break;if(i!==main.edge){put(e.from,e.to,b.y0,top);continue;}put(e.from,e.at(main.t0),b.y0,top);put(e.at(main.t1),e.to,b.y0,top);put(e.at(main.t0),e.at(main.t1),main.y1+.02,top);}
 const o=plan.world(0,0);for(const g of plan.edges){const s=(o[0]-g.a[0])*g.u[0]+(o[1]-g.a[1])*g.u[1],d=Math.abs((o[0]-g.a[0])*g.n[0]+(o[1]-g.a[1])*g.n[1]);if(d<.4&&s>plan.door.half&&s<g.L-plan.door.half&&Math.abs(g.n[0]*m.n[0]+g.n[1]*m.n[1])>.9){const at=t=>[g.a[0]+g.u[0]*t,g.a[1]+g.u[1]*t],h=plan.door.half;put(g.a,at(s-h),b.y0,top);put(at(s+h),g.b,b.y0,top);put(at(s-h),at(s+h),main.y1+.02,top);}else put(g.a,g.b,b.y0,top);}
 for(const t of [main.t0,main.t1])put(m.at(t),m.at(t,-WALL),base-1,main.y1);if(!open)put(m.at(main.t0,-.12),m.at(main.t1,-.12),base-1,main.y1);
 for(const p of plan.partitions){for(const [a,c] of p.spans)put(a,c,p.y0-.1,p.y1,p.floor);put(...p.gap,p.head,p.y1,p.floor);}
 if(two){const s=plan.stairs,k=boxPoly({x:s.x,z:s.z,u:s.u,w:s.run,d:s.w}),y=base,F=base+rise;// k: low-, high-, high+, low+
  put(k[0],k[1],y,F+1);put(k[3],k[2],y,F+1);put(k[1],k[2],y,F-rise*.6/s.run-.12,0);put(k[0],k[3],F-.15,F+1,1);}
 for(const it of plan.items){if(it.h<.45)continue;const y=it.room.y0,k=boxPoly(it);for(let i=0;i<4;i++)put(k[i],k[(i+1)%4],y-.1,y+it.h,it.floor);}
 return out;
}
// What is underfoot inside, on the stairs and on the doorstep; null anywhere else.
export function floorAt(plan,x,z,y=Infinity){
 const {base,rise,main,two}=plan,m=main.wall,t=(x-m.from[0])*m.u[0]+(z-m.from[1])*m.u[1],d=(x-m.from[0])*m.n[0]+(z-m.from[1])*m.n[1];
 if(t>main.t0-.15&&t<main.t1+.15&&d>-WALL-.05&&d<.35+plan.flight&&y<base+1.6)return d<=.35?base:Math.max(plan.street,base+(plan.street-base)*(d-.35)/plan.flight);
 if(!contains(plan.poly,x,z))return null;
 if(two){const s=plan.stairs,a=(x-s.x)*s.u[0]+(z-s.z)*s.u[1],c=-(x-s.x)*s.u[1]+(z-s.z)*s.u[0];if(Math.abs(a)<s.run/2&&Math.abs(c)<s.w/2+.02)return base+rise*(a/s.run+.5);if(y>base+rise*.55)return base+rise;}
 return base;
}
// Things for the hand: the way the door opens, and a switch by each way in.
function controls(plan){
 const {main,use,base}=plan,m=main.wall,out=[],rnd=random(luck(plan.b.x,plan.b.z,74)),how=use==='lobby'?'code':(use==='shop'||use==='cafe')&&rnd()<.55?'button':'handle',id=plan.id;
 // The panel is set on the wall, clear of the glass, on the handle's side.
 const side=rnd()<.5?1:-1,beside=s=>s>0?main.t1+.3:main.t0-.3,clash=t=>plan.openings.some(o=>o!==main&&o.edge===main.edge&&o.storey===0&&t>o.t0-.12&&t<o.t1+.12)||t<.12||t>m.L-.12,s=clash(beside(side))&&!clash(beside(-side))?-side:side;
 const swing={how,side:s};
 if(how!=='handle'){const [x,z]=m.at(beside(s),.05);out.push({id:id+':'+how,kind:how==='code'?'keypad':'panel',x,z,y:base+1.32,yaw:m.yaw,r:.13,reach:1.9,hold:how==='code'?1.4:0,act:['ehouse',how,id]});}
 if(how==='button'){const [x,z]=m.at(beside(s),-WALL-.05);out.push({id:id+':in',kind:'panel',x,z,y:base+1.32,yaw:m.yaw+Math.PI,r:.13,reach:1.9,hold:0,act:['ehouse','button',id]});}
 else for(const [face,d,yaw] of [['o',.02,m.yaw],['i',-.27,m.yaw+Math.PI]]){const [x,z]=m.at(s>0?main.t1-.14:main.t0+.14,d);out.push({id:id+':h'+face,kind:'handle',x,z,y:base+1.04,yaw,r:.15,reach:1.9,hold:0,act:['ehouse','handle',id],face});}
 plan.rooms.forEach((q,i)=>{const p=plan.partitions.find(k=>k.floor===q.floor);let best=null;const inside=wallsOf(q);
  const near=q.floor===0&&contains(q.poly,...plan.world(0,.4))?plan.world(0,0):q.floor===1&&contains(q.poly,plan.stairs.high.x,plan.stairs.high.z)?[plan.stairs.high.x,plan.stairs.high.z]:p?p.at:plan.world(0,0);
  for(const g of inside)for(let t=.2;t<g.L-.15;t+=.15){const x=g.a[0]+g.u[0]*t+g.n[0]*.03,z=g.a[1]+g.u[1]*t+g.n[1]*.03,d=Math.hypot(x-near[0],z-near[1]);if(d<.62||best&&d>=best.d)continue;if(plan.openings.some(o=>{const w=o.wall,k=(x-w.from[0])*w.u[0]+(z-w.from[1])*w.u[1],h=(x-w.from[0])*w.n[0]+(z-w.from[1])*w.n[1];return o.storey===q.floor&&Math.abs(h)<WALL+.15&&k>o.t0-.15&&k<o.t1+.15;}))continue;
    if(p&&(Math.hypot(x-p.gap[0][0],z-p.gap[0][1])<.12||Math.hypot(x-p.gap[1][0],z-p.gap[1][1])<.12||segmentDistance(x,z,...p.gap)<.2))continue;const fx=x+g.n[0]*.5,fz=z+g.n[1]*.5;if(plan.items.some(o=>o.floor===q.floor&&o.h>1&&!apart(boxPoly(o),boxPoly({x:x+g.n[0]*.3,z:z+g.n[1]*.3,u:g.u,w:.2,d:.6})))||plan.stairs&&!apart(boxPoly({...plan.stairs.box}),boxPoly({x:fx,z:fz,u:g.u,w:.3,d:1})))continue;best={d,x,z,yaw:Math.atan2(g.n[0],g.n[1])};}
  if(best)out.push({id:id+':l'+i,kind:'switch',x:best.x,z:best.z,y:q.y0+1.18,yaw:best.yaw,r:.12,reach:1.9,hold:0,act:['ehouse','light',id,i]});});
 plan.swing=swing;return out;
}
export const wallsOf=room=>room.poly.map((p,i)=>{const q=room.poly[(i+1)%room.poly.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1e-6;return {a:p,b:q,L:l,u:[(q[0]-p[0])/l,(q[1]-p[1])/l],n:[-(q[1]-p[1])/l,(q[0]-p[0])/l]};});
