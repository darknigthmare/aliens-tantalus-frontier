// V225 — What a century added to the mapped city: towers of whoever holds the zone, raised on real large blocks; covered bridges
// between tall neighbours; a guided line over the widest avenue; flood walls along the sea. Invented, always tied to a real outline.
import {area,bounds,contains,grid,segmentDistance} from './shapes.mjs';
const CELL=560;
const mix=(a,b,k=0)=>{let h=Math.imul(Math.round(a)|0,73856093)^Math.imul(Math.round(b)|0,19349663)^Math.imul(k+1,83492791);h=Math.imul(h^h>>>16,0x45d9f3b);h=Math.imul(h^h>>>16,0x45d9f3b);return ((h^h>>>16)>>>0)/4294967296;};
const longest=r=>{let best=[0,0];for(let i=0,j=r.length-1;i<r.length;j=i++){const L=Math.hypot(r[i][0]-r[j][0],r[i][1]-r[j][1]);if(L>best[0])best=[L,Math.atan2(r[i][0]-r[j][0],r[i][1]-r[j][1])];}return best[1];};
// The same block always carries the same tower, wherever one lands: the draw is made on its place on Earth.
const place=(zone,x,z)=>[Math.round(zone.lat*111320+z+(zone.spot?0:0)),Math.round(zone.lon*111320*Math.cos(zone.lat*Math.PI/180)-x)];
export function towersOf(zone){
 if(zone.urban<.3||!zone.bloc)return [];const best=new Map();
 for(const b of zone.buildings){if(b.size<1300||b.low||b.h>32||b.d<200||['hospital','school','military'].includes(b.use))continue;const [n,e]=place(zone,b.x,b.z),i=Math.floor(e/CELL),j=Math.floor(n/CELL),k=i+','+j;if(mix(i,j)>(zone.region==='alpine'?.1:.22))continue;const q=best.get(k);if(!q||b.size>q.b.size)best.set(k,{b,i,j});}
 return [...best.values()].map(({b,i,j})=>{const r=Math.min(30,Math.sqrt(b.size)*.33),s=mix(i,j,1);return {b,x:b.x,z:b.z,y:b.y1-.5,yaw:longest(b.rings[0]),r,h:Math.round(r*(6.5+s*6.5)),seed:mix(i,j,2),bloc:zone.bloc};});
}
// Glazed bridges between two tall buildings that face each other across a street.
export function skybridges(zone,{most=36,reach=420}={}){
 const tall=zone.buildings.filter(b=>b.near&&!b.low&&b.h>21&&b.size>180&&b.d<reach),ix=grid(tall,b=>b.box,40),out=[],used=new Map();
 for(const a of tall.sort((p,q)=>p.d-q.d)){if(out.length>=most)break;if(mix(a.x,a.z,4)>.42)continue;
  for(const b of ix.near(a.x,a.z,70)){if(b===a||b.d<a.d||(used.get(a)??0)>1||(used.get(b)??0)>1)continue;const p=faceTo(a.rings[0],b),q=p&&faceTo(b.rings[0],{x:p.x,z:p.z});if(!q)continue;const L=Math.hypot(q.x-p.x,q.z-p.z);if(L<7||L>34)continue;const u=[(q.x-p.x)/L,(q.z-p.z)/L];if(Math.abs(u[0]*p.n[0]+u[1]*p.n[1])<.8||Math.abs(u[0]*q.n[0]+u[1]*q.n[1])<.8)continue;
   let free=true;for(let t=2;t<L-1.5;t+=2)for(const c of zone.homeIx.near(p.x+u[0]*t,p.z+u[1]*t,2))if(c!==a&&c!==b&&contains(c.rings[0],p.x+u[0]*t,p.z+u[1]*t)){free=false;break;}if(!free)continue;
   const low=Math.min(a.y1,b.y1),base=Math.max(a.yb,b.yb),y=base+(low-base)*(.45+mix(a.x,b.z,5)*.35);if(y-base<9)continue;out.push({a:[p.x,y,p.z],b:[q.x,y,q.z],L,w:2.6+Math.floor(mix(b.x,a.z,6)*3)*.7,seed:mix(a.x,b.x,7)});used.set(a,(used.get(a)??0)+1);used.set(b,(used.get(b)??0)+1);break;}}
 return out;
}
function faceTo(ring,o){let best=null,g=1e9;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[j],b=ring[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<5)continue;const t=Math.max(2/L,Math.min(1-2/L,((o.x-a[0])*(b[0]-a[0])+(o.z-a[1])*(b[1]-a[1]))/L/L)),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,d=Math.hypot(o.x-x,o.z-z);if(d<g){g=d;best={x,z,n:[(b[1]-a[1])/L,-(b[0]-a[0])/L]};}}return best;}
// A guided line above the widest long street, never over the spot where the craft comes down. Ways are followed end to end; it never turns sharply nor runs into a wall.
export function guidedLine(zone,{clear=8.6}={}){
 if(zone.urban<.34)return null;const ok=zone.roads.filter(r=>!r.bridge&&r.w>=8.4&&r.kind!=='motorway'&&r.pts.length>1&&!r.pts.some((p,i)=>i&&segmentDistance(0,0,r.pts[i-1],p)<17)),key=p=>Math.round(p[0])+','+Math.round(p[1]),ends=new Map();for(const r of ok)for(const e of [0,1]){const k=key(e?r.pts.at(-1):r.pts[0]);if(!ends.has(k))ends.set(k,[]);ends.get(k).push({r,e});}
 const near=p=>Math.hypot(p[0],p[1]),dist=r=>Math.min(...r.pts.slice(1).map((p,i)=>segmentDistance(0,0,r.pts[i],p))),dir=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/L,(b[1]-a[1])/L];};let best=null;
 for(const first of ok.filter(r=>dist(r)<320).sort((a,b)=>dist(a)-dist(b)).slice(0,14)){const used=new Set([first]);let pts=[...first.pts];
  for(const back of [0,1]){for(let n=0;n<60;n++){if(back)pts.reverse();const tip=pts.at(-1),u=dir(pts.at(-2),tip);let next=null,turn=.82;for(const {r,e} of ends.get(key(tip))??[]){if(used.has(r))continue;const l=e?[...r.pts].reverse():r.pts,v=dir(l[0],l[1]),c=u[0]*v[0]+u[1]*v[1];if(c>turn){turn=c;next={r,l};}}if(next){used.add(next.r);pts.push(...next.l.slice(1));}if(back)pts.reverse();if(!next)break;}}
  let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);const score=Math.min(L,2600)-dist(first)*1.5;if(L>500&&(!best||score>best.score))best={pts,L,score};}
 if(!best)return null;const P=[];let run=0;for(let i=1;i<best.pts.length;i++){const a=best.pts[i-1],b=best.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;run<L;run+=6)P.push([a[0]+(b[0]-a[0])*run/L,a[1]+(b[1]-a[1])*run/L]);run-=L;}
 for(let k=0;k<6;k++)for(let i=1;i<P.length-1;i++)P[i]=[(P[i-1][0]+P[i][0]*2+P[i+1][0])/4,(P[i-1][1]+P[i][1]*2+P[i+1][1])/4];
 const ys=P.map(p=>zone.land(...p)+clear);for(let k=0;k<30;k++)for(let i=1;i<ys.length-1;i++)ys[i]=Math.max(zone.land(...P[i])+clear-.8,(ys[i-1]+ys[i+1])/2);
 // A pylon every fourth point, unless it would stand in the middle of a crossing street.
 const pylons=[],stops=[];for(let i=2;i<P.length-2;i+=4){const j=[0,1,-1].map(k=>i+k).find(k=>{const p=P[k],own=ok.filter(r=>r.pts.some((q,n)=>n&&segmentDistance(p[0],p[1],r.pts[n-1],q)<1.2));return !zone.roads.some(r=>!own.includes(r)&&!r.bridge&&r.w>=3.5&&Math.abs(r.pts[0][0]-p[0])<400&&r.pts.some((q,n)=>n&&segmentDistance(p[0],p[1],r.pts[n-1],q)<r.w/2+.7));});if(j===undefined)continue;const p=P[j];if(Math.hypot(...p)<21)continue;pylons.push({x:p[0],z:p[1],y:zone.land(...p),h:ys[j]-zone.land(...p),yaw:Math.atan2(P[j+1][0]-P[j-1][0],P[j+1][1]-P[j-1][1])});}
 for(let i=40;i<P.length-20;i+=75)stops.push(i);return {pts:P,ys,pylons,stops,length:P.length*6};
}
// Flood walls: a chest-high parapet where a built shore meets the sea, open every few steps.
export function seaWalls(zone,{reach=420}={}){
 if(zone.urban<.2)return [];const out=[],decks=[...zone.roads,...zone.rails].filter(r=>r.bridge&&r.ys).flatMap(r=>[r.pts[0],r.pts.at(-1)]).filter(p=>Math.hypot(...p)<reach+20),floor=[...(zone.piers??[])];
 for(const w of zone.water){if(w.kind!=='ocean'&&w.level>zone.seaY+.6)continue;const r=w.rings[0],g=Math.sign(area(r))||1;let run=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1.5||L>900)continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[u[1]*g,-u[0]*g];
   for(let t=0;t<L;){const at=run%32,open=at>27.5,len=Math.min(L-t,open?32-at:27.5-at,6);if(len<.05){run+=.06;t+=.06;continue;}const m=t+len/2,x=a[0]+u[0]*m+n[0]*.55,z=a[1]+u[1]*m+n[1]*.55;t+=len;run+=len;if(open||len<1||Math.hypot(x,z)>reach||Math.hypot(x,z)<16)continue;if(zone.wetAt(x,z)||zone.blocked(x,z,.3)||zone.onRoad(x,z,.4)||decks.some(p=>Math.hypot(p[0]-x,p[1]-z)<4)||floor.some(p=>x>p.box.x0-1&&x<p.box.x1+1&&z>p.box.y0-1&&z<p.box.y1+1&&contains(p.rings[0],x,z)))continue;
    out.push({x,z,y:zone.land(x,z),yaw:Math.atan2(u[0],u[1]),len});}}}
 return out;
}
export function centuryOf(zone){const line=guidedLine(zone),walls=seaWalls(zone);for(const p of line?.pylons??[])zone.parked.push({kind:'pylon',x:p.x,z:p.z,y:p.y,yaw:p.yaw,size:[1.3,p.h,1.3]});for(const w of walls)zone.parked.push({kind:'seawall',x:w.x,z:w.z,y:w.y,yaw:w.yaw,size:[.42,1.15,w.len]});return {towers:towersOf(zone),bridges:skybridges(zone),line,walls};}
