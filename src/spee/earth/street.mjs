// V225 — What stands in the streets and squares: the map gives none of it, so all of this is an invention that respects the plan
// (never on a roadway, a wall, a tree or water). Always the same for the same spot of the globe.
//  const street=streetOf(zone)          one per zone, shared by the walk and the view
//  street.cell(i,j) -> [{kind,x,z,y,yaw,s}]   furniture of one square of CELL metres
//  street.follow(solids,x,z)            walls of what stands within reach of the walker, filed under 'street:i,j'
import {contains,segmentDistance} from './shapes.mjs';
import {luck} from './zone.mjs';
export const CELL=48,REACH=2;
// Width, depth, height of what stops a body; a light thing has none.
export const BODY=Object.freeze({bench:[1.8,.62,.85],seat:[2.4,.6,.48],planter:[1.7,1.7,.75],trough:[2.2,.7,.62],bollard:[.2,.2,.95],hydrant:[.34,.34,.9],bin:[.5,.5,1.05],postbox:[.55,.42,1.35],cabinet:[1.15,.42,1.35],rack:[2.1,.5,.85],table:[.72,.72,.75],chair:[.42,.42,.8],parasol:[.12,.12,2.4],kiosk:[2.3,2.3,3],fountain:[0,0,.62],grille:null,column:[1.15,1.15,3.4]});
const BASIN=2.75,made=new WeakMap();
export function streetOf(zone){
 if(made.has(zone))return made.get(zone);const cells=new Map(),L=(x,z,n)=>luck(x+zone.lat*31,z+zone.lon*17,n);let version=zone.version,moves=0;const whole=new Set();
 // A cell laid while the map all around it was in stays as it is; the others are laid again when more of the map comes.
 const settle=()=>{if(version===zone.version)return;version=zone.version;if(!zone.covered){cells.clear();return;}for(;moves<(zone.moved?.length??0);moves++){const b=zone.moved[moves];for(const k of whole){const [i,j]=k.split(',').map(Number);if(i*CELL<b.x1&&(i+1)*CELL>b.x0&&j*CELL<b.z1&&(j+1)*CELL>b.z0)whole.delete(k);}}for(const k of [...cells.keys()])if(!whole.has(k))cells.delete(k);};
 // Trees, lamps and parked things belong to the sectors the cell and its margin touch.
 const planted=(name,x0,z0)=>{if(!zone.dress)return zone[name]??[];const S=160,out=[];for(let j=Math.floor((z0-24)/S);j*S<z0+CELL+24;j++)for(let i=Math.floor((x0-24)/S);i*S<x0+CELL+24;i++)out.push(...zone.dress(i,j)[name]);return out;};
 // A house that stands open is still a house: nothing is set down in it.
 const shut=(x,z,r=0)=>zone.blocked(x,z,r)||zone.buildingsNear(x,z,r+.1).some(b=>b.open&&(contains(b.rings[0],x,z)||b.rings[0].some((p,i,a)=>segmentDistance(x,z,a[(i+a.length-1)%a.length],p)<r)));
 // Free distance to the nearest wall, and to the nearest edge of a roadway.
 const toWall=(x,z,m)=>{let d=m;for(const b of zone.buildingsNear(x,z,m))for(const r of b.rings)for(let i=0,j=r.length-1;i<r.length;j=i++)d=Math.min(d,segmentDistance(x,z,r[j],r[i]));return d;};
 const toRoad=(x,z,m)=>{let d=m;for(const r of zone.roadsNear(x,z,m+9)){if(r.kind==='pedestrian'||r.kind==='path'||r.w<3.2)continue;for(let i=1;i<r.pts.length;i++)d=Math.min(d,segmentDistance(x,z,r.pts[i-1],r.pts[i])-r.w/2);}for(const r of zone.rails??[]){if(r.bridge||Math.abs(r.pts[0][0]-x)+Math.abs(r.pts[0][1]-z)>900)continue;for(let i=1;i<r.pts.length;i++)d=Math.min(d,segmentDistance(x,z,r.pts[i-1],r.pts[i])-1.6);}return d;};
 function lay(ci,cj){
  const out=[],x0=ci*CELL,z0=cj*CELL,cx=x0+CELL/2,cz=z0+CELL/2,town=zone.urbanAt?.(cx,cz)??zone.urban;if(town<.3||!zone.roadsNear||Math.hypot(cx,cz)>9e5)return out;
  const inside=(x,z)=>x>=x0&&x<x0+CELL&&z>=z0&&z<z0+CELL,trees=planted('trees',x0,z0).filter(t=>Math.abs(t.x-cx)<CELL&&Math.abs(t.z-cz)<CELL),lamps=planted('lamps',x0,z0).filter(t=>Math.abs(t.x-cx)<CELL&&Math.abs(t.z-cz)<CELL),cars=planted('parked',x0,z0).filter(t=>Math.abs(t.x-cx)<CELL&&Math.abs(t.z-cz)<CELL),soft=(x,z)=>['grass','wood','farmland'].includes(zone.coverAt?.(x,z));
  const free=(x,z,r)=>!shut(x,z,r)&&!zone.wetAt(x,z)&&!zone.onRoad(x,z,r)&&Math.hypot(x,z)>13+r&&!trees.some(t=>Math.hypot(t.x-x,t.z-z)<r+.45)&&!lamps.some(t=>Math.hypot(t.x-x,t.z-z)<r+.3)&&!cars.some(t=>Math.hypot(t.x-x,t.z-z)<r+Math.hypot(t.size[0],t.size[2])/2)&&!(zone.posts??[]).some(p=>Math.hypot(p.x-x,p.z-z)<8+r)&&!out.some(o=>Math.hypot(o.x-x,o.z-z)<r+(o.kind==='fountain'?BASIN:BODY[o.kind]?Math.hypot(BODY[o.kind][0],BODY[o.kind][1])/2:.1));
  const put=(kind,x,z,yaw,r,s=L(x,z,7))=>{if(!inside(x,z)||!free(x,z,r)||shut(x,z,kind==='bollard'?2.2:Math.max(r+1.5,2.9)))return false;out.push({kind,x,z,y:zone.land(x,z),yaw,s});return true;};
  // The line everything in a square falls in with: the longest street or wall nearby.
  let turn=0,best=0;for(const r of zone.roadsNear(cx,cz,46))for(let i=1;i<r.pts.length;i++){const [a,b]=[r.pts[i-1],r.pts[i]],l=Math.min(60,Math.hypot(b[0]-a[0],b[1]-a[1])),d=segmentDistance(cx,cz,a,b),w=l/(d+12);if(w>best){best=w;turn=Math.atan2(b[0]-a[0],b[1]-a[1]);}}
  // Open ground: the widest spot of the cell carries one composition.
  let spot=null;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=x0+(i+.5)*CELL/4,z=z0+(j+.5)*CELL/4;if(shut(x,z,3)||zone.wetAt(x,z)||soft(x,z)||Math.hypot(x,z)<24)continue;const w=Math.min(toWall(x,z,16),toRoad(x,z,16));if(!spot||w>spot.w+.01)spot={x,z,w};}
  const S=Math.sin(turn),C=Math.cos(turn),at=(u,v)=>[spot.x+u*C+v*S,spot.z-u*S+v*C],face=(u,v)=>Math.atan2(spot.x-at(u,v)[0],spot.z-at(u,v)[1]);
  if(spot&&spot.w>5.5){const g=L(ci,cj,1),wide=spot.w;
   // One fountain at most in three cells by three.
   const I=Math.floor(ci/3),J=Math.floor(cj/3),main=ci-I*3===Math.floor(L(I,J,11)*3)&&cj-J*3===Math.floor(L(I,J,12)*3);
   if(wide>11&&main){put('fountain',spot.x,spot.z,turn,BASIN);for(const [u,v] of [[0,6.4],[0,-6.4],[6.4,0],[-6.4,0],[4.6,4.6],[-4.6,-4.6]])put(L(u+ci,v+cj,2)<.8?'bench':'seat',...at(u,v),face(u,v),1);for(const [u,v] of [[7,7],[-7,7],[7,-7],[-7,-7]])put('planter',...at(u,v),turn,1);put('bin',...at(2.2,7.2),turn,.4);}
   else if(wide>8&&g<.62){for(const k of [-1,0,1])for(const s of [-1,1]){put('bench',...at(k*6.2,s*2.6),turn+(s>0?Math.PI:0),1);}for(const k of [-1.5,-.5,.5,1.5])put(L(k+ci,cj,3)<.5?'trough':'planter',...at(k*6.2,0),turn+Math.PI/2*(k>0?0:1),.9);put('bin',...at(10.6,2.4),turn,.4);if(wide>12)put('column',...at(-12,0),turn,.8);}
   else if(wide>7&&g<.8){put('kiosk',...at(0,0),turn+Math.round(g*40)*Math.PI/2,1.7);for(let k=0;k<4;k++){const [u,v]=[(k%2?1:-1)*(3.2+L(ci+k,cj,4)),k<2?3.4:-3.4];if(put('table',...at(u,v),turn+k,.9)){for(const s of [0,2.1,4.2]){const [x,z]=at(u+Math.cos(s+k)*.72,v+Math.sin(s+k)*.72);out.push({kind:'chair',x,z,y:zone.land(x,z),yaw:Math.atan2(at(u,v)[0]-x,at(u,v)[1]-z)+(L(x,z,5)-.5)*.6,s:.5});}}}put('bin',...at(2.4,1.8),turn,.4);put('rack',...at(-5.2,0),turn,.9);}
   else{for(const s of [-1,1]){put('seat',...at(s*2.2,0),turn+(s>0?Math.PI/2:-Math.PI/2),1.1);put('planter',...at(s*4.4,s*2),turn,1);}put('bench',...at(0,3.4),turn+Math.PI,1);put('bin',...at(1.6,3.6),turn,.4);if(g>.93)put('column',...at(0,-3.8),turn,.8);}
   // Wide squares: a loose second ring, so that no stretch of paving stays bare.
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=x0+(i+.5)*CELL/4,z=z0+(j+.5)*CELL/4,k=L(x,z,6);if(k>.6||Math.hypot(x-spot.x,z-spot.z)<11||soft(x,z)||shut(x,z,2.4)||toRoad(x,z,4)<3)continue;if(k<.22)put('bench',x,z,turn+(k<.11?0:Math.PI/2),1);else if(k<.36)put('planter',x,z,turn,1);else if(k<.44)put('seat',x,z,turn,1.2);else if(k<.5)put('rack',x,z,turn,1.1);else if(k<.54)put('bin',x,z,turn,.4);}}
  // Along the kerbs: posts that keep wheels off open ground, hydrants, boxes, and iron round the feet of the trees.
  let posts=0;for(const r of zone.roadsNear(cx,cz,CELL*.75)){if(r.bridge||r.w<4||r.kind==='motorway'||r.kind==='pedestrian'||r.kind==='path'||r.kind==='track')continue;for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<6||segmentDistance(cx,cz,a,b)>CELL*.72)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(const s of [-1,1]){const P=(t,o)=>[a[0]+u[0]*t-u[1]*s*(r.w/2+o),a[1]+u[1]*t+u[0]*s*(r.w/2+o)],yaw=Math.atan2(u[1]*s,-u[0]*s),side=L(a[0]+s,a[1],8);
    for(let t=4,n=0;t<l-4;t+=1.7,n++){const [x,z]=P(t,.55);if(!inside(x,z)||posts>=34)continue;const run=L(Math.floor(t/14)+a[0],a[1]+s,9);
     if(run<.3&&town>.45){const [qx,qz]=P(t,5);if(!shut(qx,qz,.6)&&!zone.onRoad(qx,qz,0)&&!soft(qx,qz)&&put('bollard',x,z,yaw,.12))posts++;continue;}
     if(n%9!==4)continue;const k=L(x,z,10);if(k<.13)put('hydrant',x,z,yaw,.25);else if(k<.21){const q=P(t,.75);put('bin',...q,yaw,.35);}else if(k<.27){const q=P(t,.8);put('postbox',...q,yaw,.4);}else if(k<.33){const q=P(t,.8);put('cabinet',...q,yaw,.65);}else if(k<.38&&side<.6){const q=P(t,1);put('rack',...q,yaw,1);}else if(k<.45){const q=P(t,1);if(!shut(...P(t,2.6),.4))put('bench',...q,yaw+Math.PI,1);}}}}}
  if(town>.35)for(const t of trees)if(inside(t.x,t.z)&&t.kind!=='conifer'&&!soft(t.x,t.z)&&!zone.onRoad(t.x,t.z,.7)&&!shut(t.x,t.z,.9)&&Math.hypot(t.x,t.z)>13)out.push({kind:'grille',x:t.x,z:t.z,y:t.y,yaw:turn,s:t.scale});
  return out;
 }
 const street={cell(i,j){settle();const k=i+','+j;let c=cells.get(k);if(!c){if(cells.size>160){cells.clear();whole.clear();}cells.set(k,c=lay(i,j));if(zone.covered?.({x0:i*CELL-60,z0:j*CELL-60,x1:(i+1)*CELL+60,z1:(j+1)*CELL+60}))whole.add(k);}return c;},
  // Everything within `n` cells of a spot; at most `fresh` new cells a call.
  near(x,z,n=REACH,fresh=99){settle();const ci=Math.floor(x/CELL),cj=Math.floor(z/CELL),out=[];let whole=true;for(let r=0;r<=n;r++)for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!==r)continue;if(!cells.has(i+','+j)&&fresh--<=0){whole=false;continue;}out.push({key:i+','+j,list:this.cell(i,j)});}return {cells:out,whole};},
  held:new Map(),
  follow(solids,x,z){const {cells:list,whole}=this.near(x,z,1,1),now=new Set(list.map(c=>c.key));for(const [k,l] of this.held)if(!now.has(k)&&whole||l.solids!==solids){this.held.get(k).solids.remove('street:'+k);this.held.delete(k);}for(const c of list)if(this.held.get(c.key)?.list!==c.list){solids.add('street:'+c.key,wallsOf(c.list));this.held.set(c.key,{list:c.list,solids});}return whole;}};
 made.set(zone,street);return street;
}
export function wallsOf(list){const out=[];for(const o of list){const q=BODY[o.kind];if(!q)continue;const n=o.kind==='fountain'?8:4,h=o.kind==='parasol'?2.4:q[2],k=Array.from({length:n},(_,i)=>{const [u,v]=n===8?[Math.cos((i+.5)*Math.PI/4)*BASIN,Math.sin((i+.5)*Math.PI/4)*BASIN]:[[-1,-1],[1,-1],[1,1],[-1,1]][i].map((s,e)=>s*q[e]/2),c=Math.cos(o.yaw),s=Math.sin(o.yaw);return [o.x+u*c+v*s,o.z-u*s+v*c];});for(let i=0;i<n;i++){const a=k[i],b=k[(i+1)%n];out.push({ax:a[0],az:a[1],bx:b[0],bz:b[1],y0:o.y-.5,y1:o.y+h});}}return out;}
