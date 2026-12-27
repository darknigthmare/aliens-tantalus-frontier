// V225 — Civilian traffic on the mapped streets: a fixed number of vehicles around the eye, on the right side, at a safe distance.
// Every vehicle rolls its front axle along a rounded path; the rear axle follows on the same path. Same seed and same steps give the same traffic.
import {PACE,right,lightOf} from './lanes.mjs';
// len, wid, tall: body; base: between axles; nose: front axle to front bumper; road: narrowest street; pull: m/s².
export const FLEET=Object.freeze({
 pod:{len:3.3,wid:1.7,tall:1.66,base:2.35,nose:.5,road:3.4,pull:2.6,share:24,top:1},
 saloon:{len:4.75,wid:1.92,tall:1.42,base:2.95,nose:.86,road:4.6,pull:2.8,share:30,top:1.08},
 van:{len:5.5,wid:2.02,tall:2.24,base:3.35,nose:.82,road:5,pull:1.9,share:16,top:.95},
 bike:{len:2.15,wid:.74,tall:1.18,base:1.46,nose:.34,road:3.4,pull:3.2,share:12,top:1.1},
 hauler:{len:8.7,wid:2.46,tall:3.25,base:5.1,nose:1.25,road:6.4,pull:1.3,share:8,top:.86},
 bus:{len:11.4,wid:2.52,tall:3.05,base:6.1,nose:2.5,road:7.3,pull:1.25,share:7,top:.84},
 patrol:{len:5.05,wid:2.04,tall:1.72,base:3.1,nose:.9,road:4.6,pull:3,share:3,top:1}
});
const KEYS=Object.keys(FLEET),NEAR=90,HIDE=150,GONE=235,BOX=4,CELL=8;
const mix=(a,b,t)=>a+(b-a)*t;

export function createTraffic(zone,streets,{count=24,seed=7,statics=[]}={}){
 let r=(seed*2654435761)>>>0||1,time=0,serial=0;const rand=()=>((r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),(r^r>>>14)>>>0)/4294967296);
 const cars=[],events=[],claims=new Map(),stats={spawned:0,freed:0,hits:0,horns:0},cells=new Map(),still=new Map();
 const key=(x,z)=>Math.floor(x/CELL)*4099+Math.floor(z/CELL),put=(m,o)=>{const k=key(o.x,o.z);const c=m.get(k);if(c)c.push(o);else m.set(k,[o]);};
 // What stands still at the kerb; told again when the walker is somewhere else.
 const park=list=>{statics=list;still.clear();for(const s of list)put(still,s);};park(statics);
 const usable=e=>e.drive&&e.way>=0&&(e.open??=e.back.open??(()=>{for(let t=3;t<e.len;t+=6)if(zone.blocked(e.from.x+e.u[0]*t,e.from.z+e.u[1]*t,.9))return false;return true;})());
 const ground=(x,z,q)=>q.b?q.y:zone.land(x,z),span=(e,t)=>e.bridge&&e.y0!=null?mix(e.y0,e.y1,Math.max(0,Math.min(1,t/e.len))):null;

 // --- Path: points {x,z,d,lim,b}, junction marks {node,d,key,stop,u}.
 const push=(c,x,z,lim,b,y=null)=>{const q=c.path.at(-1);const d=q?Math.hypot(x-q.x,z-q.z):0;if(q&&d<.05)return;c.path.push({x,z,d:(q?.d??0)+d,lim,b,y:b&&y!==null?y:zone.land(x,z)});};
 const lanePoint=(e,t,o)=>{const n=right(e.u);return[e.from.x+e.u[0]*t+n[0]*o,e.from.z+e.u[1]*t+n[1]*o];};
 function next(c,e){const all=e.to.cars.filter(f=>f!==e.back&&usable(f)&&Math.hypot(f.to.x-streets.net.cx,f.to.z-streets.net.cz)<425);if(!all.length)return e.way?null:e.back;
  const S=FLEET[c.type],fit=all.filter(f=>f.w>=S.road),from=fit.length?fit:all;let sum=0;const w=from.map(f=>{const k=f.u[0]*e.u[0]+f.u[1]*e.u[1];const q=k<-.75?.02:(.35+Math.max(0,k)*1.5)*(f.w/8)**1.4;const v=f.way&&!f.to.cars.some(g=>g!==f.back&&usable(g))?q*.01:q;sum+=v;return v;});let k=rand()*sum;for(let i=0;i<from.length;i++)if((k-=w[i])<=0)return from[i];return from.at(-1);}
 // Appends the joint between the last edge and the one chosen, up to the start of its straight part.
 function extend(c){const e=c.edge,f=next(c,e);if(!f)return false;const n=e.to,k=e.u[0]*f.u[0]+e.u[1]*f.u[1],turn=Math.acos(Math.max(-1,Math.min(1,k))),S=FLEET[c.type],lane=f.way&&f.w>=7.5?(k>.7?c.lane:rand()<.5?0:1):0,oa=c.o,ob=streets.lane(f,lane),cr=Math.max(0,...n.cars.filter(q=>q!==e.back&&q!==f).map(q=>q.w/2));
  const want=turn<.12?.6:turn>2.6?.5:Math.min(9,2.2+S.base*.75+turn*1.6),ra=Math.min(want,Math.max(.1,e.len*.48)),rb=Math.min(want,f.len*.48),A=lanePoint(e,e.len-ra,oa),B=lanePoint(f,rb,ob);
  let C=null;const den=e.u[0]*f.u[1]-e.u[1]*f.u[0];if(Math.abs(den)>.12){const t=((B[0]-A[0])*f.u[1]-(B[1]-A[1])*f.u[0])/den;if(t>0&&t<ra+14)C=[A[0]+e.u[0]*t,A[1]+e.u[1]*t];}C??=turn>2.6?[(A[0]+B[0])/2+e.u[0]*6,(A[1]+B[1])/2+e.u[1]*6]:[(A[0]+B[0])/2,(A[1]+B[1])/2];
  const soft=turn<.7?(Math.min(e.len,14)+Math.min(f.len,14))/2/Math.max(.02,turn):0,radius=turn<.12?99:Math.max(soft,Math.max(2.4,Math.min(ra,rb))/Math.tan(Math.min(1.45,turn/2))),lim=Math.max(2.4,Math.sqrt(2.5*radius));
  push(c,...A,PACE[e.kind]??8,e.bridge,span(e,e.len-ra));const at=c.path.at(-1).d;if(n.busy||n.box)c.marks.push({node:n,key:n.box??n,stop:at+ra-(Math.max(cr,2.4)+1.9),mid:at+ra,out:0,u:e.u,from:e,to:f,major:e.w});
  for(let i=1;i<=6;i++){const t=i/6,s=1-t;push(c,A[0]*s*s+2*C[0]*s*t+B[0]*t*t,A[1]*s*s+2*C[1]*s*t+B[1]*t*t,lim,e.bridge||f.bridge,mix(span(e,e.len-ra)??zone.land(...A),span(f,rb)??zone.land(...B),t));}
  const m=c.marks.at(-1);if(m?.node===n&&!m.out)m.out=c.path.at(-1).d+Math.max(0,cr-rb)+1;
  c.edge=f;c.o=ob;c.lane=lane;c.turn=turn<.35?0:Math.sign(den);c.turnAt=at;return true;}
 const pose=(c,s,out)=>{const P=c.path;let i=c.i;while(i<P.length-2&&P[i+1].d<s)i++;while(i>0&&P[i].d>s)i--;const a=P[i],b=P[i+1]??a,t=b.d>a.d?(s-a.d)/(b.d-a.d):0;out.x=mix(a.x,b.x,t);out.z=mix(a.z,b.z,t);out.b=a.b||b.b;out.y=mix(a.y,b.y,t);out.lim=b.lim;const L=b.d-a.d||1;out.ux=(b.x-a.x)/L;out.uz=(b.z-a.z)/L;return out;};
 const F={},R={},Q={};
 const discs=(c)=>{const S=FLEET[c.type],n=Math.max(1,Math.round(S.len/S.wid));for(let i=0;i<n;i++){const t=S.wid/2+(S.len-S.wid)*(n>1?i/(n-1):.5)-S.len/2,q=c.discs[i]??={car:c,r:S.wid/2};q.x=c.x+c.fx*t;q.z=c.z+c.fz*t;put(cells,q);}};
 function settle(c,dt=0){const S=FLEET[c.type];pose(c,c.s,F);while(c.i<c.path.length-2&&c.path[c.i+1].d<c.s-S.len)c.i++;pose(c,c.s-S.base,R);if(dt){const d=c.want-c.side,m=dt*Math.min(1.1,.12*c.v+.05);c.side+=Math.max(-m,Math.min(m,d));}
  const n=c.side;const fx=F.x-F.uz*n,fz=F.z+F.ux*n,rx=R.x-R.uz*(c.back??n),rz=R.z+R.ux*(c.back??n);if(dt)c.back=(c.back??n)+(n-(c.back??n))*Math.min(1,c.v*dt/S.base);
  const L=Math.hypot(fx-rx,fz-rz)||1;c.fx=(fx-rx)/L;c.fz=(fz-rz)/L;const m=S.len/2-S.nose;c.x=fx-c.fx*m;c.z=fz-c.fz*m;c.yaw=Math.atan2(c.fx,c.fz);const ya=ground(fx,fz,F),yb=ground(rx,rz,R);c.y=mix(ya,yb,m/S.base);c.pitch=Math.atan2(ya-yb,S.base);c.steer=Math.max(-.6,Math.min(.6,Math.atan2(F.ux*c.fz-F.uz*c.fx,F.ux*c.fx+F.uz*c.fz)));}
 const hidden=(x,z,eye)=>{const dx=x-eye.x,dz=z-eye.z,L=Math.hypot(dx,dz);let hit=0;for(let t=5;t<L-4;t+=5)if(zone.blocked(eye.x+dx*t/L,eye.z+dz*t/L)&&++hit>1)return true;return false;};
 function spawn(eye,first){const list=streets.net?.edges;if(!list?.length)return false;
  for(let k=0;k<14;k++){const e=list[Math.floor(rand()*list.length)];if(!e.drive||e.len<5||rand()>(e.w/9)*(e.len/30+.25)||!usable(e))continue;const t=2+rand()*(e.len-3),x=e.from.x+e.u[0]*t,z=e.from.z+e.u[1]*t,d=Math.hypot(x-eye.x,z-eye.z);if(d>GONE-15||d<(first?16:45)||k<9&&d>135||!first&&d<HIDE+15&&!hidden(x,z,eye))continue;
   const fit=KEYS.filter(q=>FLEET[q].road<=e.w);let sum=0;for(const q of fit)sum+=FLEET[q].share;let p=rand()*sum;const type=fit.find(q=>(p-=FLEET[q].share)<=0)??'pod',S=FLEET[type];
   const c={id:++serial,type,path:[],marks:[],i:0,edge:e,lane:rand()<.5?0:1,s:0,v:0,side:0,want:0,discs:[],paint:Math.floor(rand()*1e6),mood:.88+rand()*.22,wait:0,brake:0,horn:-9,spin:0,turn:0,push:0};c.o=streets.lane(e,c.lane);
   push(c,...lanePoint(e,Math.min(t,.2)-S.len-1,c.o),9,e.bridge,span(e,0));push(c,...lanePoint(e,.1,c.o),PACE[e.kind],e.bridge,span(e,0));c.s=S.len+1+t;for(let q=0;q<9&&c.path.at(-1).d<c.s+70;q++)if(!extend(c))break;if(c.path.at(-1).d<c.s+12)continue;
   settle(c);c.v=Math.min(PACE[e.kind],F.lim)*.7;if(near(c.x,c.z,S.len/2+5)||statics.some(s=>Math.hypot(s.x-c.x,s.z-c.z)<S.len/2+s.r))continue;if(c.marks[0]&&c.marks[0].stop<c.s+4){c.v=0;if(c.marks[0].stop<c.s)continue;}
   discs(c);cars.push(c);stats.spawned++;return true;}return false;}
 const near=(x,z,d,but)=>{for(let j=Math.floor((x-d)/CELL);j<=Math.floor((x+d)/CELL);j++)for(let i=Math.floor((z-d)/CELL);i<=Math.floor((z+d)/CELL);i++)for(const q of cells.get(j*4099+i)??[])if(q.car!==but&&Math.hypot(q.x-x,q.z-z)<d+q.r)return q;return null;};
 const release=c=>{for(const [k,set] of claims)if(set.delete(c)&&!set.size)claims.delete(k);};
 // The slice of path inside a junction, for the question "do these two meet?".
 const slice=(c,m)=>{const out=[];for(let s=m.stop+1.5;s<=m.out;s+=1.6){pose(c,s,Q);out.push([Q.x,Q.z]);}return out;};
 const meet=(a,b,d)=>{for(const p of a)for(const q of b)if((p[0]-q[0])**2+(p[1]-q[1])**2<d*d)return true;return false;};
 function claim(c,m){let set=claims.get(m.key);if(set?.has(c))return true;const mine=slice(c,m),S=FLEET[c.type];if(set)for(const [o,q] of set){if(o===c)continue;if(q.from===m.from&&q.lane===c.lane)continue;if(!meet(mine,q.pts,(S.wid+FLEET[o.type].wid)/2+.35))continue;if(o.s+FLEET[o.type].nose<q.stop+.5&&o.wait>3){set.delete(o);continue;}if(c.wait>12+c.id%7&&mine.every(p=>!near(p[0],p[1],S.wid/2,c)))continue;return false;}
  // Never enter without room to leave.
  pose(c,Math.min(m.out+S.len*.6,c.path.at(-1).d),Q);const o=near(Q.x,Q.z,S.wid*.4,c);if(o&&o.car&&o.car.v<.6&&c.wait<14)return false;
  if(!set)claims.set(m.key,set=new Map());set.set(c,{pts:mine,stop:m.stop,from:m.from,lane:c.lane});return true;}
 function drop(i){release(cars[i]);cars.splice(i,1);stats.freed++;}
 function relink(){const net=streets.net;claims.clear();for(let i=cars.length-1;i>=0;i--){const c=cars[i],a=net.find(c.edge.from.x,c.edge.from.z),b=net.find(c.edge.to.x,c.edge.to.z),e=a?.out.find(q=>q.to===b);for(const m of c.marks){const n=net.find(m.node.x,m.node.z);if(n){m.node=n;m.key=n.box??n;}}if(e?.drive)c.edge=e;else c.end=true;}}

 function drive(c,dt,world){const S=FLEET[c.type],end=c.path.at(-1).d;if(!c.end&&end<c.s+75&&!extend(c))c.end=true;pose(c,c.s,F);let v0=Math.min(F.lim*c.mood*S.top,30),gap=1e3,dv=0,who=null;if(c.end&&c.edge)gap=Math.max(.01,c.path.at(-1).d-c.s-S.nose),dv=c.v;
  // Bends ahead.
  const look=Math.min(60,c.v*c.v/4.4+8+c.v*.5);for(let i=c.i;i<c.path.length&&c.path[i].d<c.s+look;i++){const p=c.path[i];if(p.d>c.s-S.base)v0=Math.min(v0,Math.sqrt((p.lim*c.mood)**2+2*2.1*Math.max(0,p.d-c.s)));}
  // Junctions ahead.
  while(c.marks.length&&c.marks[0].out<c.s-S.len+S.nose){const m=c.marks.shift();if(!c.marks.some(q=>q.key===m.key)){const set=claims.get(m.key);if(set?.delete(c)&&!set.size)claims.delete(m.key);}}
  let box=null;for(const m of c.marks){if(m.key===box||m.stop<c.s+S.nose-1.6){box=m.key;continue;}const d=m.stop-c.s-S.nose;if(d>look+6)break;box=m.key;let halt=false;
   if(m.node.box){const l=lightOf(m.node.box,m.u,time);halt=l==='stop'||l==='amber'&&c.v*c.v/5.5<d;}
   if(!halt&&!claims.get(m.key)?.has(c)){const wide=Math.max(...m.node.cars.map(q=>q.w)),minor=!m.node.box&&m.major<wide-.9;if(minor&&d>2.5&&c.wait<1)halt=true;else halt=!claim(c,m);}
   if(halt&&d+.35<gap){gap=Math.max(.02,d+.35);dv=c.v;who='line';}break;}
  // Bodies on the way.
  c.want=0;const step=1.7,reach=Math.min(46,c.v*c.v/5+7+c.v);let alert=null;
  for(let s=c.s+S.nose;s<c.s+S.nose+reach;s+=step){pose(c,s,Q);const x=Q.x-Q.uz*c.side,z=Q.z+Q.ux*c.side,d=s-c.s-S.nose;if(d>gap)break;
   for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=key(x+j*CELL,z+i*CELL);
    for(const q of cells.get(k)??[]){if(q.car===c)continue;const h=Math.hypot(q.x-x,q.z-z);if(h>S.wid/2+q.r+.22)continue;const o=q.car,to=o.fx*Q.ux+o.fz*Q.uz;if((c.push>0||c.id<o.id&&o.wait>5&&c.wait>5)&&to<.6)continue;const g=Math.max(.02,d-q.r*.5);if(g<gap){gap=g;dv=c.v-Math.max(0,o.v*to);who=o;}}
    for(const q of still.get(k)??[]){const lx=(q.x-Q.x)*-Q.uz+(q.z-Q.z)*Q.ux,h=Math.hypot(q.x-Q.x,q.z-Q.z),need=S.wid/2+q.r+.12;if(h>need+.4)continue;const w=lx>0?lx-need:lx+need;if(Math.abs(w)<1.5&&Math.abs(w)>Math.abs(c.want))c.want=w;if(!c.edge.way&&Math.abs(c.o)>.5){const g=Math.sign(c.o),m=Math.max(0,Math.abs(c.o)-S.wid/2-.12);if(c.want*g<-m)c.want=-m*g;}if(Math.hypot(q.x-x,q.z-z)<S.wid/2+q.r-.2){const g=Math.max(.3,d-.6);if(g<gap&&!(c.brush>0)){gap=g;dv=c.v;who=q;if(c.wait>2)c.brush=9;}}}}
   for(const q of world.soft){const dx=q.x-x,dz=q.z-z,h=Math.hypot(dx,dz);if(h<S.wid/2+q.r+.45){const g=Math.max(.02,d-q.r-.9);if(g<gap){gap=g;dv=c.v-Math.max(0,(q.vx??0)*Q.ux+(q.vz??0)*Q.uz);who=q;}if(q.player)alert=q;}}}
  if(alert&&time-c.horn>3.5+c.wait*1.5&&(c.v>3||c.wait>2.5)){c.horn=time;stats.horns++;events.push({type:'horn',x:c.x,y:c.y+1,z:c.z,kind:c.type});}
  const B=who?.player?7:3.2,safe=who==='line'?.3+c.v*.25+c.v*dv/(2*Math.sqrt(S.pull*B)):1.5+Math.max(0,c.v*.95+c.v*dv/(2*Math.sqrt(S.pull*B)));let a=S.pull*(1-(c.v/Math.max(.5,v0))**4-(gap<900?(Math.max(.2,safe)/Math.max(.2,gap))**2:0));if(gap<.6&&c.v<.8)a=-6;a=Math.max(who?.player?-8.5:-6.5,Math.min(S.pull,a));c.v=Math.max(0,c.v+a*dt);if(c.v<.06&&a<.2)c.v=0;c.s=Math.min(c.s+c.v*dt,c.path.at(-1).d-.05);
  c.spin+=c.v*dt;c.brake=a<-.7||c.v<.1;c.wait=c.v<.3?c.wait+dt:0;c.push=Math.max(0,c.push-dt);c.brush=Math.max(0,(c.brush??0)-dt);if(c.wait>11&&who&&who!=='line'&&who.car===undefined&&who.type)c.push=3,c.wait=0;
  c.signal=c.turn&&c.turnAt>c.s-4&&c.turnAt<c.s+28?c.turn:0;settle(c,dt);}

 const api={cars,events,stats,park,get time(){return time;},
  light:(box,u)=>lightOf(box,u,time),
  // Pushes a round body out of every vehicle; returns the vehicle touched.
  push(o,rad){let hit=null;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const q of cells.get(key(o.x+j*CELL,o.z+i*CELL))??[]){if(Math.hypot(q.x-o.x,q.z-o.z)>7)continue;const c=q.car,S=FLEET[c.type],dx=o.x-c.x,dz=o.z-c.z,a=dx*c.fx+dz*c.fz,b=dx*-c.fz+dz*c.fx,A=S.len/2+rad,B=S.wid/2+rad;if(Math.abs(a)>=A||Math.abs(b)>=B||o.y!==undefined&&Math.abs(o.y-c.y)>3)continue;const pa=A-Math.abs(a),pb=B-Math.abs(b),k=pa<pb?[c.fx*Math.sign(a||1)*pa,c.fz*Math.sign(a||1)*pa]:[-c.fz*Math.sign(b||1)*pb,c.fx*Math.sign(b||1)*pb];o.x+=k[0];o.z+=k[1];hit=c;}return hit;},
  near:(x,z,d)=>near(x,z,d)?.car??null,
  // Seconds before a vehicle passes here, for someone who wants to cross.
  gap(x,z){let t=99;for(const c of cars){const dx=x-c.x,dz=z-c.z,a=dx*c.fx+dz*c.fz,b=Math.abs(dx*-c.fz+dz*c.fx);if(a>-2&&a<60&&b<3+a*.1&&c.v>.4)t=Math.min(t,a/c.v);}return t;},
  step(dt,eye,{soft=[],share=1,fresh=false}={}){time+=dt;events.length=0;if(fresh)relink();const goal=Math.round(count*share),first=!stats.spawned;
   cells.clear();for(const c of cars)discs(c);
   if(first){for(let k=0;k<count*12&&cars.length<goal;k++)spawn(eye,true);}else if(cars.length<goal)spawn(eye,false);
   for(let i=cars.length-1;i>=0;i--){const c=cars[i],d=Math.hypot(c.x-eye.x,c.z-eye.z),done=c.end&&c.s>c.path.at(-1).d-3-FLEET[c.type].nose;if(d>GONE||(c.id+Math.floor(time*2))%24===0&&(done&&(d>HIDE||hidden(c.x,c.z,eye))||c.wait>25&&(d>NEAR||hidden(c.x,c.z,eye))||cars.length>goal&&hidden(c.x,c.z,eye)))drop(i);}
   for(const c of cars)drive(c,dt,{soft});
   for(const q of soft)if(q.player&&!q.ride){for(const c of cars){if(Math.abs(c.x-q.x)+Math.abs(c.z-q.z)>14)continue;const S=FLEET[c.type],dx=q.x-c.x,dz=q.z-c.z,a=dx*c.fx+dz*c.fz,b=dx*-c.fz+dz*c.fx;if(a>-S.len/2&&a<S.len/2+.42&&Math.abs(b)<S.wid/2+.3&&c.v>1.6&&time-(c.struck??-9)>1.5){c.struck=time;stats.hits++;events.push({type:'hit',speed:c.v,vx:c.fx*c.v,vz:c.fz*c.v,x:q.x,z:q.z,side:Math.sign(b||1),car:c});c.v*=.35;}}}
   return events;}
 };
 return api;
}
