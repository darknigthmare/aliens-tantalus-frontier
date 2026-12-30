// V225 — Bridges, ramps and piers: how high each deck runs, and what is underfoot on it.
// The map gives the line, the kind and the stacking order of a bridge, never its height. Heights here come from what it must
// clear (water, streets, tracks, lower decks), then from a slope a wheel or a foot can take.
import {bounds,contains,grid,liveGrid} from './shapes.mjs';
const GRADE={motorway:.06,trunk:.065,primary:.075,secondary:.08,tertiary:.09,minor:.11,service:.13,busway:.08,rail:.03,transit:.04},STEEP={rail:.05,transit:.06};
export const onFoot=r=>!(r.kind in GRADE);
const grade=r=>GRADE[r.kind]??.42,steep=r=>STEEP[r.kind]??(onFoot(r)?.6:.15),level=r=>r.level||(r.bridge?1:0),clear=o=>['rail','transit'].includes(o.kind)?5.8:onFoot(o)?2.9:4.9;
const key=([x,z])=>Math.round(x)+','+Math.round(z),gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export function resample(pts,step){const out=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(gap(a,b)/step));for(let k=1;k<=n;k++)out.push(k===n?b:[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}return out;}
const along=pts=>{let L=0;return pts.map((p,i)=>L+=i?gap(pts[i-1],p):0);};
const cross=(a,b,c,d)=>{const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],k=rx*sz-rz*sx;if(Math.abs(k)<1e-9)return null;const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/k,u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/k;return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null;};

// Gives every bridge of the batch its heights (`ys`, one for each point) and returns the ways it had to add: ramps cut out of the
// streets that lead up. Call it once for a batch of new ways.
// `raiseSteps` is the same work handed over in small pieces.
export const raiseSpans=(ways,tools)=>{const g=raiseSteps(ways,tools);for(;;){const r=g.next();if(r.done)return r.value;}};
export function* raiseSteps(ways,{land,wetAt}){let work=0;const due=n=>(work+=n)>90?(work=0,true):false;
 let spans=ways.filter(r=>r.bridge&&!r.ys&&r.kind!=='pier'&&r.pts.length>1);const added=[];if(!spans.length)return added;
 const nodes=new Map(),node=p=>{const k=key(p);let n=nodes.get(k);if(!n)nodes.set(k,n={p,h:-1e9,spans:0,ways:[],busy:0});return n;};
 for(const r of spans){if(due(r.pts.length*4))yield;r.pts=resample(r.pts,onFoot(r)?3:8);r.at=along(r.pts);r.length=r.at.at(-1);r.a=node(r.pts[0]);r.b=node(r.pts.at(-1));r.a.spans++;r.b.spans++;
  // The wider the water, the taller the boats: a canal bridge clears two metres, a river bridge nine.
  const wet=r.pts.map(p=>wetAt(...p));r.floor=r.pts.map((p,i)=>{if(!wet[i])return land(...p)+.2;let a=i,b=i;while(a>0&&wet[a-1])a--;while(b<wet.length-1&&wet[b+1])b++;const bank=Math.min(a?r.at[i]-r.at[a]:1e9,b<wet.length-1?r.at[b]-r.at[i]:1e9),low=onFoot(r)?2.2:2.6;return wet[i].level+Math.min(9,low+(r.at[b]-r.at[a])*.032,low+bank*grade(r));});}
 // Which streets touch which bridge ends, and where those streets meet others.
 yield;const meets=new Map();for(const r of ways)if(!r.bridge){if(due(r.pts.length/9))yield;for(const p of r.pts){const k=key(p);meets.set(k,(meets.get(k)??0)+1);}}
 for(const r of ways)if(!r.bridge&&r.pts.length>1)for(const e of [0,1]){const n=nodes.get(key(e?r.pts.at(-1):r.pts[0]));if(n)n.ways.push({r,e});}
 // What passes under, found once.
 yield;
 const ix=liveGrid(q=>bounds([q.a,q.b]),30);for(const r of ways){if(due(r.pts.length/6))yield;for(let i=1;i<r.pts.length;i++)ix.add({r,i,a:r.pts[i-1],b:r.pts[i]});}yield;
 for(const r of spans){if(due(r.pts.length*2))yield;r.under=[];for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],B=bounds([a,b]);for(const q of ix.near((a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(B.x1-B.x0,B.y1-B.y0)/2+1)){if(q.r===r||level(q.r)>=level(r)||q.r.kind==='pier')continue;const c=cross(a,b,q.a,q.b);if(c)r.under.push({d:r.at[i-1]+(r.at[i]-r.at[i-1])*c[0],o:q.r,i:q.i,t:c[1],p:[a[0]+(b[0]-a[0])*c[0],a[1]+(b[1]-a[1])*c[0]]});}}}
 // A pavement mapped beside its roadway belongs to the same bridge: it takes the height of the roadway.
 yield;const beside=[],main=grid(spans.filter(r=>!onFoot(r)&&!['rail','transit'].includes(r.kind)).flatMap(r=>r.pts.slice(1).map((b,i)=>({r,i,a:r.pts[i],b}))),q=>bounds([q.a,q.b]),20);
 for(const r of spans){if(!onFoot(r)||r.length<6)continue;if(due(r.pts.length))yield;const hits=r.pts.map(([x,z])=>{let best=null,g=1e9;for(const q of main.near(x,z,14)){if(level(q.r)!==level(r))continue;const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],t=Math.max(0,Math.min(1,((x-q.a[0])*dx+(z-q.a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-q.a[0]-dx*t,z-q.a[1]-dz*t)-q.r.w/2;if(d<4.2&&d<g){g=d;best={...q,t};}}return best;});if(hits.filter(Boolean).length>=r.pts.length*.7)beside.push({r,hits});}
 {const set=new Set(beside.map(q=>q.r));spans=spans.filter(r=>!set.has(r));}
 const alongside=()=>{for(const {r,hits} of beside){const ys=hits.map(q=>q?q.r.ys[q.i]+(q.r.ys[q.i+1]-q.r.ys[q.i])*q.t+.14:null);for(let i=1;i<ys.length;i++)ys[i]??=ys[i-1];for(let i=ys.length-2;i>=0;i--)ys[i]??=ys[i+1];r.ys=ys.map((y,i)=>Math.max(y,r.floor[i]));r.a.h=Math.max(r.a.h,r.ys[0]);r.b.h=Math.max(r.b.h,r.ys.at(-1));}};
 spans.sort((a,b)=>level(a)-level(b));
 const needs=r=>{const out=[];for(const u of r.under){const y=u.o.bridge?u.o.ys?u.o.ys[u.i-1]+(u.o.ys[u.i]-u.o.ys[u.i-1])*u.t:null:land(...u.p);if(y!==null&&u.d>2&&u.d<r.length-2)for(const o of [-5,0,5])if(u.d+o>1&&u.d+o<r.length-1)out.push([u.d+o,y+clear(u.o)+.25]);}return out;};
 const shape=r=>{const ya=r.a.h,yb=r.b.h,L=r.length||1,need=[...r.floor.map((y,i)=>[r.at[i],y]).filter(([d])=>d>1&&d<L-1),...needs(r)],g=grade(r),line=d=>ya+(yb-ya)*d/L,peaks=need.filter(([d,y])=>y>line(d)),ys=r.at.map(d=>{let y=line(d);for(const [e,h] of peaks){const s=d<e?Math.max(g,(h-ya)/Math.max(1,e)):Math.max(g,(h-yb)/Math.max(1,L-e));y=Math.max(y,h-s*Math.abs(d-e));}return y;});
  // Never steeper than a wheel or a foot can take, even if a lorry must then find another way under.
  const most=steep(r)*1.15;for(let i=1;i<ys.length-1;i++)ys[i]=Math.max(r.floor[i],Math.min(ys[i],ya+most*r.at[i],yb+most*(L-r.at[i])));
  for(let k=0;k<2;k++)for(let i=1;i<ys.length-1;i++)ys[i]=Math.max(r.floor[i],(ys[i-1]+2*ys[i]+ys[i+1])/4);ys[0]=ya;ys[ys.length-1]=yb;r.ys=ys;};
 for(let turn=0;turn<2;turn++){
  for(const r of spans){if(due(r.pts.length))yield;const need=[...r.floor.map((y,i)=>[r.at[i],y]),...needs(r)],g=grade(r);r.a.h=Math.max(r.a.h,...need.map(([d,y])=>y-g*d));r.b.h=Math.max(r.b.h,...need.map(([d,y])=>y-g*(r.length-d)));if(!r.ys||turn)shape(r);}
  // An end that touches the ground goes no higher than its ramps can reach.
  for(const n of nodes.values()){if(due(2))yield;const y=land(...n.p)+.12;if(!n.ways.length){if(n.spans<2&&!wetAt(...n.p))n.h=y;continue;}let fit=1e9;
   for(const q of n.ways){const pts=q.e?[...q.r.pts].reverse():q.r.pts;let L=0,i=1;const most=onFoot(q.r)?26:['rail','transit'].includes(q.r.kind)?240:75;for(;i<pts.length&&L<most;i++){L+=gap(pts[i-1],pts[i]);if((meets.get(key(pts[i]))??0)>1&&!onFoot(q.r))break;}q.room=Math.min(most,L);fit=Math.min(fit,q.room*steep(q.r));}
   n.h=Math.min(Math.max(n.h,y),y+fit);}
  yield;for(let k=0;k<3;k++)for(const r of spans){const m=steep(r)*r.length,lift=(n,o)=>{const floor=wetAt(...n.p)?-1e9:land(...n.p)+.12;n.h=Math.max(floor,Math.min(n.h,o.h+m));};lift(r.a,r.b);lift(r.b,r.a);}
  for(const r of spans){if(due(r.pts.length))yield;shape(r);}alongside();yield;
 }
 for(const n of nodes.values()){if(due(3))yield;const base=land(...n.p)+.12,rise=n.h-base;if(rise<.35)continue;
  for(const {r,e,room} of n.ways){if(r.ramped===e||r.ys)continue;const L=Math.min(room,Math.max(rise/steep(r),Math.min(room,rise/grade(r)*.8))),pts=e?[...r.pts].reverse():r.pts,all=along(pts),total=all.at(-1);if(L<1)continue;
   const cut=[pts[0]],rest=[];let done=false;for(let i=1;i<pts.length;i++){if(done){rest.push(pts[i]);continue;}if(all[i]<L-.01){cut.push(pts[i]);continue;}const t=(L-all[i-1])/(all[i]-all[i-1]||1),m=[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t];cut.push(m);rest.push(m,pts[i]);done=true;}
   const P=resample(cut,onFoot(r)?2:5),D=along(P),l=D.at(-1)||1,ys=P.map((p,i)=>{const y=land(...p)+.1;return Math.max(y,y+rise*(1-D[i]/l));}),span={...r,pts:P,ys,length:l,bridge:true,ramp:true,level:1};if(e){span.pts=[...P].reverse();span.ys=[...ys].reverse();}
   if(total-L<1.5||rest.length<2)Object.assign(r,span,{level:r.level});else{r.pts=e?rest.reverse():rest;added.push(span);}}}
 for(const r of [...spans,...beside.map(q=>q.r)]){delete r.a;delete r.b;delete r.floor;delete r.under;delete r.at;}
 return added;
}
// Jetties. A line keeps the height of the quay, then comes down to the water; a wide pier is level with the quay it touches.
export function layPiers(ways,squares,{land,wetAt,seaY=0}){
 for(const r of ways){if(r.kind!=='pier'||r.ys)continue;r.pts=resample(r.pts,2.5);r.at=along(r.pts);const wet=r.pts.map(p=>wetAt(...p));if(!wet.some(Boolean)){delete r.at;continue;}r.ys=r.pts.map((p,i)=>wet[i]?wet[i].level+1.15:land(...p)+.1);
  for(const back of [0,1])for(let k=1;k<r.ys.length;k++){const i=back?r.ys.length-1-k:k,j=back?i+1:i-1;r.ys[i]=Math.max(r.ys[i],r.ys[j]-.36*Math.abs(r.at[i]-r.at[j]));}r.bridge=true;r.pier=true;r.w=Math.min(r.w,2.6);r.length=r.at.at(-1);delete r.at;}
 const out=[];for(const q of squares){if(q.kind!=='pier'||q.rings[0].length<3)continue;const dry=[],levels=[];for(const p of q.rings[0]){const w=wetAt(...p);if(w)levels.push(w.level);else dry.push(land(...p));}if(!levels.length)continue;const low=Math.min(...levels)+1.15;dry.sort((a,b)=>a-b);const y=dry.length?Math.max(low,Math.min(low+4,dry[dry.length>>1]+.08)):low;out.push({rings:q.rings,box:bounds(q.rings[0]),y,level:Math.min(...levels)});}
 return out;
}
// What is underfoot at a point: the highest deck not above `y`. `over` gives the lowest one above it, for heads.
// One way gives one height: that of its nearest stretch, so nobody trips where two stretches overlap.
export function createDecks(zone){
 let seen=-1;const known=new Map(),boxed=q=>{const b=bounds([q.a,q.b]);return {x0:b.x0-q.w,x1:b.x1+q.w,y0:b.y0-q.w,y1:b.y1+q.w};},ix=liveGrid(boxed,16),flat=liveGrid(p=>p.box,40);
 // Only what came or went since the last time is filed again.
 const index=()=>{seen=zone.version??0;for(const [o,l] of known)if(o.gone){for(const q of l??[])ix.remove(q);if(!l)flat.remove(o);known.delete(o);}
  for(const l of [zone.roads,zone.rails])for(const r of l)if(r.bridge&&r.ys&&!known.has(r)){const pieces=[];for(let i=1;i<r.pts.length;i++)pieces.push({r,a:r.pts[i-1],b:r.pts[i],ya:r.ys[i-1],yb:r.ys[i],w:r.w/2+.45});for(const q of pieces)ix.add(q);known.set(r,pieces);}for(const p of zone.piers??[])if(!known.has(p)){flat.add(p);known.set(p,null);}};
 const each=(x,z,fn)=>{if(seen!==(zone.version??0))index();const hit=new Map();for(const q of ix.at(x,z)){const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],L=dx*dx+dz*dz||1e-9,t=((x-q.a[0])*dx+(z-q.a[1])*dz)/L,c=Math.max(0,Math.min(1,t));const d=Math.hypot(x-q.a[0]-dx*c,z-q.a[1]-dz*c);if(d<=q.w&&d<(hit.get(q.r)?.d??1e9))hit.set(q.r,{d,y:q.ya+(q.yb-q.ya)*c});}for(const h of hit.values())fn(h.y);for(const p of flat.at(x,z))if(x>=p.box.x0&&x<=p.box.x1&&z>=p.box.y0&&z<=p.box.y1&&contains(p.rings[0],x,z)&&!p.rings.slice(1).some(h=>contains(h,x,z)))fn(p.y);};
 const deckAt=(x,z,y=Infinity)=>{let best=null;each(x,z,h=>{if(h<=y&&(best===null||h>best))best=h;});return best;};
 deckAt.over=(x,z,y)=>{let best=null;each(x,z,h=>{if(h>y&&(best===null||h<best))best=h;});return best;};return deckAt;
}
// Thin water the map draws as a line: brooks, ditches, narrow canals. Width comes from the kind; the line runs with the ground, downhill.
const BROOK={stream:1.7,ditch:.9,drain:.8,canal:4.2,river:5};
export function brooksOf(lines,{turn,land,wetAt,half=1700}){
 const out=[];for(const q of lines){const p=q.properties,w=BROOK[p.class];if(q.type!==2||!w||p.brunnel==='tunnel')continue;for(const l of q.lines){let run=[];const end=()=>{if(run.length>(p.class==='canal'||p.class==='river'?9:3)){const ys=run.map(p=>land(...p)+.08);if(ys[0]<ys.at(-1)){run.reverse();ys.reverse();}out.push({pts:run,ys,w,kind:p.class,dry:p.intermittent===1,name:p.name??null,box:bounds(run)});}run=[];};
    for(const s of resample(turn(l),2)){if(Math.abs(s[0])>half||Math.abs(s[1])>half||wetAt(...s)){end();continue;}run.push(s);}end();}}
 return out;
}
