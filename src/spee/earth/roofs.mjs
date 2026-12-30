// V225 — Roofs with true slopes over outlines that are not rectangles. Pure plane geometry: every face is a list of [x,y,z], y from the eaves.
import {area,contains,bounds} from './shapes.mjs';
import {clip,corners} from './house-plan.mjs';
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(v[0],v[1])||1e-9;
export const convex=r=>r.every((p,i)=>{const q=r[(i+1)%r.length],s=r[(i+2)%r.length];return (q[0]-p[0])*(s[1]-q[1])-(q[1]-p[1])*(s[0]-q[0])>-.02*len(sub(q,p))*len(sub(s,q));});
// Water runs to the nearest wall: each wall owns the part of the floor closest to it. Above `cap` metres of climb the roof is cut flat.
export function hipRoof(ring,slope,cap=Infinity,over=0){
 const E=ring.map((p,i)=>{const q=ring[(i+1)%ring.length],d=sub(q,p),l=len(d),n=[d[1]/l,-d[0]/l];return {p,q,n,c:n[0]*p[0]+n[1]*p[1]+over};}),depth=cap/slope,faces=[],gap=(e,p)=>e.c-e.n[0]*p[0]-e.n[1]*p[1];let foot=ring;
 if(over){foot=[[-1e5,-1e5],[1e5,-1e5],[1e5,1e5],[-1e5,1e5]];for(const e of E)foot=clip(foot,e.n[0],e.n[1],e.c);}
 for(const e of E){let f=foot;for(const o of E)if(o!==e&&f.length)f=clip(f,o.n[0]-e.n[0],o.n[1]-e.n[1],o.c-e.c);
  // f holds the points nearer to e than to any other wall.
  if(Number.isFinite(cap)&&f.length)f=clip(f,-e.n[0],-e.n[1],depth-e.c);if(f.length>2)faces.push({wall:e,pts:f.map(p=>[p[0],(gap(e,p)-over)*slope,p[1]])});}
 let top=null;if(Number.isFinite(cap)){let f=foot;for(const e of E)if(f.length)f=clip(f,e.n[0],e.n[1],e.c-depth);if(f.length>2&&Math.abs(area(f))>.5)top=f.map(p=>[p[0],cap-over*slope,p[1]]);}
 return {faces,top};
}
// A crooked outline read as a few long rectangles that overlap; null when they would miss too much of it.
export function wingsOf(ring,{most=4,share=.88}={}){
 const r=corners(ring);if(r.length<5||r.length>28)return null;let ax=[1,0],L=0;for(let i=0;i<r.length;i++){const d=sub(r[(i+1)%r.length],r[i]),l=len(d);if(l>L){L=l;ax=[d[0]/l,d[1]/l];}}
 let off=0,all=0;for(let i=0;i<r.length;i++){const d=sub(r[(i+1)%r.length],r[i]),l=len(d),c=Math.abs(d[0]*ax[0]+d[1]*ax[1])/l;all+=l;if(Math.min(c,1-c)>.12&&c<.97)off+=l;}if(off/all>.22)return null;
 const to=p=>[p[0]*ax[0]+p[1]*ax[1],-p[0]*ax[1]+p[1]*ax[0]],back=(u,v)=>[u*ax[0]-v*ax[1],u*ax[1]+v*ax[0]],P=r.map(to),uniq=k=>{const o=[];for(const v of P.map(p=>p[k]).sort((a,b)=>a-b))if(!o.length||v-o.at(-1)>.7)o.push(v);return o;},U=uniq(0),V=uniq(1),nu=U.length-1,nv=V.length-1;if(nu<1||nv<1||nu*nv>180)return null;
 const cell=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)cell.push(contains(P,(U[i]+U[i+1])/2,(V[j]+V[j+1])/2)?1:0);const size=Math.abs(area(r)),need=new Set(cell.flatMap((c,k)=>c?[k]:[])),out=[];let got=0;
 while(out.length<most&&need.size){let best=null;for(let j0=0;j0<nv;j0++)for(let i0=0;i0<nu;i0++){let w=nu;for(let j=j0;j<nv;j++){let k=i0;while(k<w&&cell[j*nu+k])k++;w=k;if(w<=i0)break;for(let i1=i0+1;i1<=w;i1++){let fresh=0;for(let b=j0;b<=j;b++)for(let a=i0;a<i1;a++)if(need.has(b*nu+a))fresh+=(U[a+1]-U[a])*(V[b+1]-V[b]);const W=U[i1]-U[i0],H=V[j+1]-V[j0];if(fresh<.01||Math.min(W,H)<1.6)continue;const s=fresh+Math.max(W,H)*.4+W*H*.05;if(!best||s>best.s)best={s,i0,i1,j0,j1:j+1,fresh};}}}
  if(!best||best.fresh<size*.03)break;got+=best.fresh;for(let b=best.j0;b<best.j1;b++)for(let a=best.i0;a<best.i1;a++)need.delete(b*nu+a);out.push([back(U[best.i0],V[best.j0]),back(U[best.i1],V[best.j0]),back(U[best.i1],V[best.j1]),back(U[best.i0],V[best.j1])]);}
 return got>=size*share?out:null;
}
// Two slopes along the longer side, gables at the ends; `hip` cuts the ends back. Eaves reach `over` metres out.
export function gableRoof(q,{slope=.7,cap=6,over=.35,hip=0}={}){
 if(len(sub(q[1],q[0]))>len(sub(q[2],q[1])))q=[q[1],q[2],q[3],q[0]];const w=len(sub(q[1],q[0])),l=len(sub(q[2],q[1])),s=Math.min(slope,cap/(w/2)),u=sub(q[2],q[1]).map(v=>v/l),n=sub(q[1],q[0]).map(v=>v/w),m=(a,k,j)=>[a[0]+u[0]*k+n[0]*j,a[1]+u[1]*k+n[1]*j],rise=s*w/2,e=[m(q[0],-over,-over),m(q[1],-over,over),m(q[2],over,over),m(q[3],over,-over)],drop=-s*over,mid0=m(q[0],hip?hip*w/2:-over,w/2),mid1=m(q[3],hip?-hip*w/2:over,w/2),P=(p,y)=>[p[0],y,p[1]],R=[P(mid0,rise),P(mid1,rise)],faces=[[P(e[1],drop),P(e[2],drop),R[1],R[0]],[P(e[3],drop),P(e[0],drop),R[0],R[1]]],ends=[];
 if(hip)faces.push([P(e[0],drop),P(e[1],drop),R[0]],[P(e[2],drop),P(e[3],drop),R[1]]);else for(const [a,b] of [[q[0],q[1]],[q[2],q[3]]])ends.push([P(a,0),P(b,0),P([(a[0]+b[0])/2,(a[1]+b[1])/2],rise)]);
 return {faces,ends,rise,slope:s,ridge:R,axis:u,across:n,w,l,q};
}
export const heightOn=(roof,x,z)=>{const [a]=roof.ridge,d=Math.abs((x-a[0])*roof.across[0]+(z-a[2])*roof.across[1]);return roof.rise-d*roof.slope;};
