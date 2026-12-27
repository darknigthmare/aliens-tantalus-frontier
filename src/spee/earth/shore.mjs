// V225 — Shores. The open relief measures roofs and trees as if they were ground, so a flat harbour town stands metres too high and
// each canal gets its own level. Waters joined to the sea share its level, and the built shore comes down to meet them.
const QUAY=1.7,RISE=.11,REACH=140;
const edge=(ring,step,fn,v)=>side(ring,0,ring.length,step,fn,v);
function side(ring,from,to,step,fn,v=null){for(let i=from;i<to;i++){const a=ring[(i||ring.length)-1],b=ring[i];if(v&&(Math.max(a[0],b[0])<v[0]||Math.min(a[0],b[0])>v[2]||Math.max(a[1],b[1])<v[1]||Math.min(a[1],b[1])>v[3]))continue;const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let k=0;k<n;k++)fn(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);}}
export function settleShore({water,fields,seaY}){const joined=joinSea(water,seaY);for(const f of fields)lowerShore(f,joined,seaY);return joined.size;}
// `reached` remembers the banks of the sea from one batch of waters to the next, by cell.
export const joinSea=(water,seaY,reached)=>{const g=joinSteps(water,seaY,reached);for(;;){const r=g.next();if(r.done)return r.value;}};
export function* joinSteps(water,seaY,reached=new Set()){
 const pools=water.filter(w=>w.kind!=='swimming_pool'),sea=pools.filter(w=>w.kind==='ocean'||w.level<=seaY+.01);if(!sea.length&&!reached.size)return new Set();
 // Which waters touch which, by the four-metre cells their banks cross.
 const cells=new Map(),C=4;for(const w of pools){w.cells=new Set();yield;const add=(x,z)=>w.cells.add(Math.floor(x/C)+','+Math.floor(z/C));for(const r of w.rings)for(let i=0;i<r.length;i+=90){side(r,i,Math.min(r.length,i+90),3,add);if(r.length>60)yield;}let n=0;for(const k of w.cells){if(cells.has(k))cells.get(k).push(w);else cells.set(k,[w]);if(++n%1500===0)yield;}}
 if(reached.size)for(const w of pools)if(!sea.includes(w)&&w.level-seaY<9&&[...w.cells].some(k=>reached.has(k)))sea.push(w);
 const joined=new Set(sea),todo=[...sea];while(todo.length){const w=todo.pop();let n=0;for(const k of w.cells){if(n++%600===0)yield;const [i,j]=k.split(',').map(Number);for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)for(const o of cells.get((i+u)+','+(j+v))??[])if(!joined.has(o)&&o.level-seaY<9){joined.add(o);todo.push(o);}}}
 for(const w of joined)for(const k of w.cells)reached.add(k);for(const w of pools)delete w.cells;for(const w of joined){w.level=seaY;w.flows=false;w.tidal=true;}return joined;}
// Distance from that water to every point of the ground, then the ground is held under a gentle rise. Real cliffs keep their height.
// A field is a square of heights: centred on the craft (`half`), or starting at `x0`,`z0`.
export function lowerShore(f,joined,seaY){const {n,step,h}=f,ox=f.x0??-f.half,oz=f.z0??-f.half,D=new Float32Array(n*n).fill(1e9),at=(x,z)=>{const i=Math.round((x-ox)/step),j=Math.round((z-oz)/step);return i<0||j<0||i>=n||j>=n?-1:j*n+i;};
  for(const w of joined){for(const r of w.rings)edge(r,step*.7,(x,z)=>{const k=at(x,z);if(k>=0)D[k]=0;},[ox-step,oz-step,ox+n*step,oz+n*step]);// Inside: row by row, between the crossings of the outline.
   const rows=[];for(const r of w.rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const p=r[j],q=r[i],lo=Math.min(p[1],q[1]),hi=Math.max(p[1],q[1]);for(let k=Math.max(0,Math.ceil((lo-oz)/step)-1);k<n&&k*step+oz<=hi;k++){const z=k*step+oz;if((p[1]>z)!==(q[1]>z))(rows[k]??=[]).push((q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0]);}}
   rows.forEach((l,j)=>{l.sort((a,b)=>a-b);for(let k=0;k+1<l.length;k+=2)for(let i=Math.max(0,Math.ceil((l[k]-ox)/step));i<n&&i*step+ox<l[k+1];i++)D[j*n+i]=0;});}
  const near=(k,q,d)=>{if(D[q]+d<D[k])D[k]=D[q]+d;},a=step,b=step*1.414;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;if(i)near(k,k-1,a);if(j){near(k,k-n,a);if(i)near(k,k-n-1,b);if(i<n-1)near(k,k-n+1,b);}}for(let j=n;j--;)for(let i=n;i--;){const k=j*n+i;if(i<n-1)near(k,k+1,a);if(j<n-1){near(k,k+n,a);if(i<n-1)near(k,k+n+1,b);if(i)near(k,k+n-1,b);}}
  for(let k=0;k<h.length;k++){const d=D[k];if(d>REACH)continue;const up=h[k]-seaY,most=QUAY+Math.max(0,d-step*1.5)*RISE;if(up<=most)continue;const cliff=Math.min(1,Math.max(0,(up-most-7)/8)),far=Math.min(1,Math.max(0,(d-REACH*.6)/(REACH*.4))),keep=Math.max(cliff,far);h[k]=seaY+most+(up-most)*keep;}
}
