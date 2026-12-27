// Bridges: how high each deck runs, and what is underfoot on it.
import {bounds} from './shapes.mjs';
const REACH=380;
// A deck runs straight from bank to bank; where two decks meet, the joint stays up in the air.
export function raiseSpans(ways,{land,wetAt}){
 const ends=new Map(),key=([x,z])=>Math.round(x)+','+Math.round(z),spans=ways.filter(r=>r.bridge);for(const r of spans)for(const p of [r.pts[0],r.pts.at(-1)])ends.set(key(p),(ends.get(key(p))??0)+1);
 for(const r of spans){const lift=p=>{const y=land(...p),w=wetAt(...p);return ends.get(key(p))>1?Math.max(y,w?w.level+3.4:y)+Math.max(1,r.level||1)*3.6:w?Math.max(y,w.level+2.4):y;};let L=0;const at=r.pts.map((p,i)=>L+=i?Math.hypot(p[0]-r.pts[i-1][0],p[1]-r.pts[i-1][1]):0),a=lift(r.pts[0]),b=lift(r.pts.at(-1));r.ys=at.map(d=>a+(b-a)*(L?d/L:0)+.25);r.length=L;}
}
export function createDecks(zone){
 const spans=[...zone.roads,...zone.rails].filter(r=>r.bridge&&r.pts.some(([x,z])=>Math.hypot(x,z)<REACH)).map(r=>({...r,box:bounds(r.pts)}));if(!spans.length)return ()=>null;
 return (x,z)=>{let best=null;for(const r of spans){const B=r.box;if(x<B.x0-7||x>B.x1+7||z<B.y0-7||z>B.y1+7)continue;for(let i=1;i<r.pts.length;i++){const [a,b]=[r.pts[i-1],r.pts[i]],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1e-9,t=((x-a[0])*dx+(z-a[1])*dz)/L;if(t<-.02||t>1.02)continue;const d=Math.abs((x-a[0])*dz-(z-a[1])*dx)/Math.sqrt(L);if(d>r.w/2+.5)continue;const y=r.ys[i-1]+(r.ys[i]-r.ys[i-1])*Math.max(0,Math.min(1,t));if(best===null||y>best)best=y;}}return best;};
}
