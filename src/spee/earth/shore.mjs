// V225 — Shores. The open relief measures roofs and trees as if they were ground, so a flat harbour town stands metres too high and
// each canal gets its own level. Waters joined to the sea share its level, and the built shore comes down to meet them.
import {insider} from './shapes.mjs';
const QUAY=1.7,RISE=.11,REACH=140;
function edge(ring,step,fn){for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[j],b=ring[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let k=0;k<n;k++)fn(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);}}
export function settleShore({water,fields,seaY}){
 const pools=water.filter(w=>w.kind!=='swimming_pool'),sea=pools.filter(w=>w.kind==='ocean'||w.level<=seaY+.01);if(!sea.length)return 0;
 // Which waters touch which, by the four-metre cells their banks cross.
 const cells=new Map(),C=4;for(const w of pools){w.cells=new Set();for(const r of w.rings)edge(r,3,(x,z)=>w.cells.add(Math.floor(x/C)+','+Math.floor(z/C)));for(const k of w.cells)if(cells.has(k))cells.get(k).push(w);else cells.set(k,[w]);}
 const joined=new Set(sea),todo=[...sea];while(todo.length){const w=todo.pop();for(const k of w.cells){const [i,j]=k.split(',').map(Number);for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)for(const o of cells.get((i+u)+','+(j+v))??[])if(!joined.has(o)&&o.level-seaY<9){joined.add(o);todo.push(o);}}}
 for(const w of pools)delete w.cells;for(const w of joined){w.level=seaY;w.flows=false;w.tidal=true;}
 // Distance from that water to every point of the ground, then the ground is held under a gentle rise. Real cliffs keep their height.
 for(const f of fields){const {n,step,half,h}=f,D=new Float32Array(n*n).fill(1e9),at=(x,z)=>{const i=Math.round((x+half)/step),j=Math.round((z+half)/step);return i<0||j<0||i>=n||j>=n?-1:j*n+i;};
  for(const w of joined){for(const r of w.rings)edge(r,step*.7,(x,z)=>{const k=at(x,z);if(k>=0)D[k]=0;});const test=w.test??=insider(w.rings),b=w.box;if(!b)continue;for(let j=Math.max(0,Math.ceil((b.y0+half)/step));j<=Math.min(n-1,Math.floor((b.y1+half)/step));j++)for(let i=Math.max(0,Math.ceil((b.x0+half)/step));i<=Math.min(n-1,Math.floor((b.x1+half)/step));i++)if(D[j*n+i]&&test(i*step-half,j*step-half))D[j*n+i]=0;}
  const near=(k,q,d)=>{if(D[q]+d<D[k])D[k]=D[q]+d;},a=step,b=step*1.414;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;if(i)near(k,k-1,a);if(j){near(k,k-n,a);if(i)near(k,k-n-1,b);if(i<n-1)near(k,k-n+1,b);}}for(let j=n;j--;)for(let i=n;i--;){const k=j*n+i;if(i<n-1)near(k,k+1,a);if(j<n-1){near(k,k+n,a);if(i<n-1)near(k,k+n+1,b);if(i)near(k,k+n-1,b);}}
  for(let k=0;k<h.length;k++){const d=D[k];if(d>REACH)continue;const up=h[k]-seaY,most=QUAY+Math.max(0,d-step*1.5)*RISE;if(up<=most)continue;const cliff=Math.min(1,Math.max(0,(up-most-7)/8)),far=Math.min(1,Math.max(0,(d-REACH*.6)/(REACH*.4))),keep=Math.max(cliff,far);h[k]=seaY+most+(up-most)*keep;}}
 return joined.size;
}
