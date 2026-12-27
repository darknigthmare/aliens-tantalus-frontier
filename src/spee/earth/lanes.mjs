// V225 — The streets as something to move along: junctions, lanes on the side the country drives on, one-way streets, pavements, crossings, lights.
// Read from the mapped centre lines around one point; rebuilt in small slices when that point moves away or when the map grows.
import {grid,segmentDistance} from './shapes.mjs';
import {luck} from './zone.mjs';
// Metres per second, and whether motors use it at all.
export const PACE=Object.freeze({motorway:25,trunk:19,primary:13.5,secondary:12.5,tertiary:11,minor:8.5,busway:10});
const FOOT={pedestrian:1,footway:1,path:1,steps:1,cycleway:1,track:1,service:1};
export const FOOTWAY=Object.freeze(FOOT);
// Countries that keep left, as rough boxes [south, north, west, east]. An estimate for the coming century, not a law book.
const LEFT=[[49.8,61,-8.7,1.9],[51.3,55.5,-10.8,-5.3],[30,46,129.3,146.2],[-48,-10,112,179],[5,20.5,97.3,105.6],[-11,7.5,95,120.5],[5.5,30.5,68,89],[23.5,37,60.8,77.5],[20.5,26.6,88,92.7],[-35,-15,11.7,41],[-12,5,29.5,42],[22.1,22.6,113.8,114.5],[17.6,18.6,-78.5,-76],[35,35.8,32.2,34.7]];
export const keepsLeft=(lat,lon)=>LEFT.some(([s,n,w,e])=>lat>s&&lat<n&&lon>w&&lon<e);
export const LIGHTS=Object.freeze({green:15,amber:3,clear:2}),CYCLE=2*(15+3+2);
const SNAP=.75,REGION=430,SHIFT=130;
const cross=(a,b,c,d)=>{const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],k=rx*sz-rz*sx;if(Math.abs(k)<1e-6)return null;const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/k,u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/k;return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null;};
const along=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1];return ((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1e-9);};

// One network around (cx,cz). A generator: every `yield` is a place where the work may wait for the next step.
function* weave(zone,cx,cz){
 const version=zone.version,whole=Boolean(zone.covered?.({x0:cx-REGION,z0:cz-REGION,x1:cx+REGION,z1:cz+REGION}));
 const side=keepsLeft(zone.lat,zone.lon)?-1:1,segs=[];
 for(const r of zone.roadsNear(cx,cz,REGION)){if(r.pier)continue;const drive=r.kind in PACE&&(r.w>=5||r.oneway&&r.w>=3.4);if(!drive&&!(r.kind in FOOT))continue;let L=0;
  for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=L;L+=l;if(l<.05||segmentDistance(cx,cz,a,b)>REGION)continue;segs.push({a,b,r,drive,ya:r.bridge?r.ys?.[i-1]??null:null,yb:r.bridge?r.ys?.[i]??null:null,cuts:[0,1],s});}}
 yield;
 // Streets that meet without a shared point: the map drops points that lie on a straight line.
 const near=grid(segs,q=>({x0:Math.min(q.a[0],q.b[0])-1,x1:Math.max(q.a[0],q.b[0])+1,y0:Math.min(q.a[1],q.b[1])-1,y1:Math.max(q.a[1],q.b[1])+1}),30);let work=0;
 for(let i=0;i<segs.length;i++){const p=segs[i];p.i=i;}
 for(const p of segs){const seen=near.near((p.a[0]+p.b[0])/2,(p.a[1]+p.b[1])/2,Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1])/2+1);
  for(const q of seen){if(q.i<=p.i||q.r===p.r&&Math.abs(q.s-p.s)<1e-6)continue;if(++work%700===0)yield;
   for(const [m,n] of [[p,q],[q,p]])if(m.r.bridge===n.r.bridge||m.r.ramp||n.r.ramp)for(const e of [m.a,m.b]){const t=along(e,n.a,n.b);if(t>0&&t<1&&segmentDistance(e[0],e[1],n.a,n.b)<SNAP)n.cuts.push(t);}
   if(p.r.bridge!==q.r.bridge||(p.r.level??0)!==(q.r.level??0))continue;const k=cross(p.a,p.b,q.a,q.b);if(k){p.cuts.push(k[0]);q.cuts.push(k[1]);}}}
 yield;
 const nodes=[],cells=new Map(),nodeAt=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)for(const n of cells.get((i+u)+','+(j+v))??[])if(Math.hypot(n.x-x,n.z-z)<SNAP)return n;const n={id:nodes.length,x,z,out:[]};nodes.push(n);const k=i+','+j;if(cells.has(k))cells.get(k).push(n);else cells.set(k,[n]);return n;};
 const edges=[];work=0;
 for(const q of segs){if(++work%160===0)yield;const c=[...new Set(q.cuts)].sort((a,b)=>a-b),P=t=>[q.a[0]+(q.b[0]-q.a[0])*t,q.a[1]+(q.b[1]-q.a[1])*t],Y=t=>q.ya===null?null:q.ya+(q.yb-q.ya)*t;let was=nodeAt(...P(0)),t0=0;
  for(let i=1;i<c.length;i++){const t=c[i],n=nodeAt(...P(t));if(n===was)continue;const old=was.out.find(e=>e.to===n);if(old){if(q.drive&&!old.drive||q.drive===old.drive&&q.r.w>old.road.w){for(const [e,f] of [[old,1],[old.back,-1]])Object.assign(e,{road:q.r,w:q.r.w,drive:q.drive,kind:q.r.kind,way:q.r.oneway?q.r.reverse?-f:f:0});}was=n;t0=t;continue;}
   const L=Math.hypot(n.x-was.x,n.z-was.z),u=[(n.x-was.x)/L,(n.z-was.z)/L],make=(from,to,d,f,y0,y1)=>({from,to,u:d,len:L,w:q.r.w,kind:q.r.kind,drive:q.drive,road:q.r,way:q.r.oneway?q.r.reverse?-f:f:0,bridge:q.ya!==null,y0,y1,walk:{}}),e=make(was,n,u,1,Y(t0),Y(t)),b=make(n,was,[-u[0],-u[1]],-1,Y(t),Y(t0));e.back=b;b.back=e;was.out.push(e);n.out.push(b);edges.push(e,b);was=n;t0=t;}}
 yield;
 for(const n of nodes){n.out.sort((a,b)=>Math.atan2(a.u[1],a.u[0])-Math.atan2(b.u[1],b.u[0]));n.cars=n.out.filter(e=>e.drive);n.busy=n.cars.length>2;}
 // Lights stand where a wide street meets another real one. Close junctions share one box and one clock.
 const lit=nodes.filter(n=>n.busy&&n.cars.some(e=>e.w>=8.4)&&n.cars.filter(e=>e.w>=5.6).length>2&&!n.cars.some(e=>e.kind==='motorway'||e.bridge));work=0;
 for(const n of lit){if(n.box)continue;const box={x:0,z:0,nodes:[],id:0},todo=[n];n.box=box;while(todo.length){const q=todo.pop();box.nodes.push(q);for(const m of lit)if(!m.box&&Math.hypot(m.x-n.x,m.z-n.z)<34&&Math.hypot(m.x-q.x,m.z-q.z)<24){m.box=box;todo.push(m);}}
  const wide=box.nodes.flatMap(q=>q.cars).sort((a,b)=>b.w-a.w)[0];box.x=box.nodes.reduce((a,q)=>a+q.x,0)/box.nodes.length;box.z=box.nodes.reduce((a,q)=>a+q.z,0)/box.nodes.length;box.axis=wide.u;box.shift=Math.floor(luck(box.x,box.z,91)*CYCLE);if(++work%40===0)yield;}
 const boxes=[...new Set(lit.map(n=>n.box))];
 return {side,cx,cz,version,whole,nodes,edges,boxes,index:grid(edges.filter((e,i)=>i%2===0),e=>({x0:Math.min(e.from.x,e.to.x),x1:Math.max(e.from.x,e.to.x),y0:Math.min(e.from.z,e.to.z),y1:Math.max(e.from.z,e.to.z)}),40),find:(x,z,d=2)=>{let best=null,g=d;for(let j=Math.floor(z-d);j<=Math.floor(z+d);j++)for(let i=Math.floor(x-d);i<=Math.floor(x+d);i++)for(const n of cells.get(i+','+j)??[]){const k=Math.hypot(n.x-x,n.z-z);if(k<g){g=k;best=n;}}return best;}};
}
export const right=(u,s=1)=>[-u[1]*s,u[0]*s];
// Which way a traffic light looks at an approach: 'go', 'amber' or 'stop'. The box has two phases, along its widest street and across it.
export function lightOf(box,u,time){const mine=Math.abs(u[0]*box.axis[0]+u[1]*box.axis[1])>.72?0:1,half=CYCLE/2,t=((time+box.shift)%CYCLE+CYCLE)%CYCLE-mine*half;return t>=0&&t<LIGHTS.green?'go':t>=LIGHTS.green&&t<LIGHTS.green+LIGHTS.amber?'amber':'stop';}

export function createStreets(zone){
 let net=null,job=null,want=null,built=0;const run=(ms)=>{const t=performance.now();for(;;){const r=job.next();if(r.done){net=r.value;job=null;built++;return true;}if(performance.now()-t>ms)return false;}};
 // A new network, with what everyone near will ask of it first (pavements, corners, clear roadways) already worked out.
 function* renew(x,z){const n=yield* weave(zone,x,z),near=[...n.index.near(x,z,150)],was=net;for(const e of near){const d=Math.hypot(e.from.x-x,e.from.z-z);if(e.drive)api.open(e);if(d<110){net=n;api.pavement(e,1);api.pavement(e,-1);net=was;}yield;}for(const p of new Set(near.map(e=>e.from)))if(Math.hypot(p.x-x,p.z-z)<95){net=n;for(let i=0;i<Math.max(2,p.out.length)&&(p.out.length!==1||i<2);i++)api.steps(api.corner(p,i));net=was;yield;}return n;}
 const api={
  get net(){return net;},get built(){return built;},get left(){return net?.side===-1;},
 // The first network, in small steps, before anything moves.
  *prepare(x,z){if(!net){net=yield* renew(x,z);built++;}},
  // A roadway wide enough for a vehicle all along.
  open:e=>e.open??=e.back.open??(()=>{for(let t=3;t<e.len;t+=6)if(zone.blocked(e.from.x+e.u[0]*t,e.from.z+e.u[1]*t,.9))return false;return true;})(),
  // Follows the eye. A network whose whole area was on the map is left alone when more of the map comes in further out. Returns true on the step a new network takes over.
  follow(x,z,ms=1){if(!net&&!job){job=renew(x,z);run(1e9);return true;}
   if(!job&&(Math.hypot(x-net.cx,z-net.cz)>SHIFT||net.version!==zone.version&&!net.whole))job=renew(x,z);return job?run(ms):false;},
  // Where signal posts stand, facing the traffic they hold: {x,z,yaw,box,u}.
  posts(){return net.posts??=net.boxes.flatMap(box=>box.nodes.flatMap(n=>n.cars.filter(e=>e.way<=0&&!box.nodes.includes(e.to)&&e.len>5).flatMap(e=>{const cr=Math.max(2.4,...n.cars.filter(q=>q!==e).map(q=>q.w/2)),u=e.back.u,k=right(u,net.side),d=Math.min(e.len*.8,cr+1.7),o=e.w/2+.55,x=n.x+e.u[0]*d+k[0]*o,z=n.z+e.u[1]*d+k[1]*o;return zone.blocked(x,z,.15)||zone.onRoad(x,z,.1)?[]:[{x,z,yaw:Math.atan2(-u[0],-u[1]),box,u}];})));},
  // Another roadway drawn so close beside this one that both paintings overlap: each then keeps to its middle.
  twin(e){if(e.pair!==undefined)return e.pair;const x=(e.from.x+e.to.x)/2,z=(e.from.z+e.to.z)/2;let pair=false;for(const q of net.index.near(x,z,8)){if(q===e||q===e.back||!q.drive||q.from===e.from||q.to===e.to||q.from===e.to||q.to===e.from||q.bridge!==e.bridge||Math.abs(q.u[0]*e.u[0]+q.u[1]*e.u[1])<.9)continue;if(segmentDistance(x,z,[q.from.x,q.from.z],[q.to.x,q.to.z])<(q.w+e.w)/2-.6){pair=true;break;}}return e.pair=pair;},
  // Offset of a driven lane from the centre line, to the right-hand side of travel when positive.
  lane(e,n=0){if(e.way)return e.w>=7.5&&!api.twin(e)?(n?1:-1)*e.w*.23:0;return net.side*Math.min(2.4,e.w<6?1.32:e.w*.25);},
  // --- On foot: each junction has a corner between two neighbouring streets; pavements join corners, crossings join both sides of one street.
  // Pavement of one side of an edge (+1 right of travel): distance from the centre line, or null when nobody can pass.
  pavement(e,s){const k=s>0?'r':'l';if(e.walk[k]!==undefined)return e.walk[k];const o=s>0?e.back.walk.l:e.back.walk.r;if(o!==undefined)return e.walk[k]=o;
   if(['motorway','trunk'].includes(e.kind)||e.drive&&e.bridge&&e.w<5.6)return e.walk[k]=null;const n=right(e.u,s),free=d=>{for(let t=Math.min(1.2,e.len/2);t<e.len;t+=3.2){const x=e.from.x+e.u[0]*t+n[0]*d,z=e.from.z+e.u[1]*t+n[1]*d;if(zone.blocked(x,z,.24)||!e.bridge&&zone.wetAt(x,z))return false;}return true;};
   let got=null;for(const d of e.drive?e.bridge?[e.w/2-.5]:[e.w/2+1.25,e.w/2+.7,e.w/2+.1,e.w/2-.35]:[e.w*.24,.1])if(free(d)){got=d;break;}return e.walk[k]=got;},
  corner(node,i){const c=node.corners??=[];if(c[i])return c[i];const n=node.out.length,A=node.out[n===1?0:i],B=node.out[(i+1)%n],oa=api.pavement(A,-1)??A.w/2,ob=api.pavement(B,1)??B.w/2,na=right(A.u,-1),nb=right(B.u,1);let x,z;
   // Counter-clockwise order in (x,z): the corner lies left of A and right of B.
   const k=A.u[0]*B.u[1]-A.u[1]*B.u[0];if(n===1){x=node.x+na[0]*oa;z=node.z+na[1]*oa;if(i){x=node.x-na[0]*oa;z=node.z-na[1]*oa;}}
   else if(Math.abs(k)<.3){const o=Math.max(oa,ob);x=node.x+(na[0]+nb[0])/2*o;z=node.z+(na[1]+nb[1])/2*o;}
   else{const px=nb[0]*ob-na[0]*oa,pz=nb[1]*ob-na[1]*oa,t=(px*B.u[1]-pz*B.u[0])/k,q=Math.max(-3,Math.min(15,t));x=node.x+na[0]*oa+A.u[0]*q;z=node.z+na[1]*oa+A.u[1]*q;}
   return c[i]={node,i,x,z,y:A.bridge?A.y0:null,bad:zone.blocked(x,z,.2)};},
  // Where feet can go from a corner: [{to, edge, cross}].
  steps(c){if(c.next)return c.next;const n=c.node,N=n.out.length,out=[];if(N===1){const e=n.out[0],b=e.to.out.indexOf(e.back),m=e.to.out.length;out.push({to:api.corner(n,c.i?0:1),edge:e,cross:e.drive});if(m===1){if(api.pavement(e,c.i?1:-1)!==null)out.push({to:api.corner(e.to,c.i?0:1),edge:e});}else if(api.pavement(e,c.i?1:-1)!==null)out.push({to:api.corner(e.to,c.i?b:(b+m-1)%m),edge:e});}
   else{const A=n.out[c.i],B=n.out[(c.i+1)%N];for(const [e,s] of [[A,-1],[B,1]]){const m=e.to.out.length,b=e.to.out.indexOf(e.back);if(api.pavement(e,s)!==null)out.push({to:m===1?api.corner(e.to,s>0?0:1):api.corner(e.to,s<0?(b+m-1)%m:b),edge:e});if(!['motorway','trunk'].includes(e.kind)&&(N>2||e.w<5))out.push({to:api.corner(n,s<0?(c.i+N-1)%N:(c.i+1)%N),edge:e,cross:e.drive});}}
   return c.next=out.filter(q=>q.to!==c&&!q.to.bad&&Math.hypot(q.to.x-c.x,q.to.z-c.z)<240);}
 };
 return api;
}
