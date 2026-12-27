// V225 — Inhabitants: they keep to the pavements, wait for the light or for a gap, sit at terraces, work by the stock, shelter from rain, and react to what the player does.
// A fixed number lives around the eye. The nearest get a full figure each ("slots"); the others are drawn as a crowd.
import {luck} from './zone.mjs';
import {contains,segmentDistance} from './shapes.mjs';
import {lightOf,right} from './lanes.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),RANGE=88,KEEP=112;
export function createPeople(zone,streets,cars,{count=44,slots=12,seed=3,share=1,rain=false,night=0,ground=(x,z)=>zone.land(x,z),settle=null}={}){
 // An open house is no wall for the player, but nobody else walks through its front.
 const shut=(x,z,r=0)=>zone.blocked(x,z,r)||(zone.buildingsNear?.(x,z,r+.1)??[]).some(b=>b.open&&(contains(b.rings[0],x,z)||r>0&&b.rings[0].some((p,i,a)=>segmentDistance(x,z,a[(i+a.length-1)%a.length],p)<r)));
 let r=(seed*2246822519)>>>0||1,time=0,serial=0,scan=0;const rand=()=>((r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),(r^r>>>14)>>>0)/4294967296);
 const people=[],events=[],terraces=[],spots=[],stats={born:0,gone:0},alarms=[];let spotted=null,looking=null;
 const total=Math.max(4,Math.round(count*(rain?Math.min(share,.62):share)*(.45+.55*Math.min(1,(zone.urban??1)*1.6))));
 // Full figures: the look belongs to the slot, so nobody has to be modelled again when someone new comes near.
 const figures=Array.from({length:slots},(_,i)=>({id:'earth'+i,look:i*3+Math.floor(luck(i,i)*9),child:i%9===7,sex:i%2?'female':'male',civil:true,crowd:true,hidden:true,i,x:0,y:-900,z:0,yaw:0,moving:0,talking:0,who:null}));
 // Places near a wall: terraces (dry daytime), sheltered doorways, goods being handled.
 // Worked out a little at a time; the old places stay in use until the new ones are complete.
 function* survey(x,z){const spots=[],terraces=[],version=zone.version,built=streets.built;const edges=[...streets.net.index.near(x,z,95)].sort((a,b)=>a.from.x-b.from.x||a.from.z-b.from.z);
  for(const e of edges){if(e.len<9||e.bridge)continue;for(const s of [-1,1]){const d=streets.pavement(e,s);if(d===null)continue;const n=right(e.u,s);for(let t=4+luck(e.from.x,e.to.z,s+5)*3;t<e.len-4;t+=9.5){yield;const px=e.from.x+e.u[0]*t,pz=e.from.z+e.u[1]*t;if(Math.hypot(px-x,pz-z)>95)continue;let wall=0;for(let k=d+.8;k<d+7;k+=.5)if(shut(px+n[0]*k,pz+n[1]*k)){wall=k;break;}if(!wall)continue;
    const at=k=>({x:px+n[0]*k,z:pz+n[1]*k}),l=luck(Math.round(px),Math.round(pz),71),yaw=Math.atan2(-n[0],-n[1]);
    if(wall-d>2.4&&e.w<9&&l<.42&&terraces.length<7){const c=at(wall-1.15);if(Math.hypot(c.x,c.z)>16&&!shut(c.x,c.z,.85)&&!zone.wetAt(c.x,c.z)&&!zone.onRoad(c.x,c.z,.3))terraces.push({...c,y:ground(c.x,c.z),yaw,key:Math.round(c.x)+','+Math.round(c.z)});}
    else if(wall-d>.5){const c=at(wall-.42);if(!shut(c.x,c.z,.3)&&!zone.onRoad(c.x,c.z,.1)&&Math.hypot(c.x,c.z)>12)spots.push({...c,yaw,kind:'wall'});}}}}
  for(const p of zone.parked??[])if(p.kind!=='pylon'&&p.kind!=='seawall'&&Math.hypot(p.x-x,p.z-z)<95){yield;const a=luck(p.x,p.z,3)*6.28,d=Math.hypot(p.size[0],p.size[2])/2+.45,c={x:p.x+Math.sin(a)*d,z:p.z+Math.cos(a)*d};if(!shut(c.x,c.z,.35)&&!zone.onRoad(c.x,c.z,-.4))spots.push({...c,yaw:a+Math.PI,kind:'work'});}
  return{x,z,version,built,spots,terraces};}
 function adopt(q){for(const t of q.terraces)t.seats=terraces.find(o=>o.key===t.key)?.seats??[null,null];spots.length=0;spots.push(...q.spots);terraces.length=0;terraces.push(...q.terraces);spotted=q;looking=null;
  for(const p of people){if(p.spot){const s=spots.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<.3);if(s){s.who=p;p.spot=s;}}if(p.terrace)p.terrace=terraces.find(t=>t.key===p.terrace.key)??p.terrace;}}
 const hidden=(x,z,eye)=>{const dx=x-eye.x,dz=z-eye.z,L=Math.hypot(dx,dz);for(let t=4;t<L-2;t+=4)if(shut(eye.x+dx*t/L,eye.z+dz*t/L))return true;return false;};
 const usable=(eye,x,z,first)=>{const d=Math.hypot(x-eye.x,z-eye.z);return d<RANGE&&d>(first?3:8)&&(first||d>60||hidden(x,z,eye))&&Math.hypot(x,z)>9;};
 const make=(o)=>{const p={id:++serial,tone:Math.floor(rand()*1e6),size:.94+rand()*.12,sex:rand()<.5?'male':'female',pace:1.05+rand()*.5,side:(rand()-.5)*.9,yaw:rand()*6.28,moving:0,wait:0,talking:0,fear:0,phase:rand()*6,mode:'walk',slot:null,vx:0,vz:0,t:0,...o};const e=p.link?.edge;p.y=e?.bridge&&e.y0!=null?ground(p.x,p.z,e.y0+(e.y1-e.y0)*Math.max(0,Math.min(1,(p.x-e.from.x)*e.u[0]/e.len+(p.z-e.from.z)*e.u[1]/e.len))+.6):ground(p.x,p.z,zone.land(p.x,p.z)+.6);people.push(p);stats.born++;return p;};
 function born(eye,first){const roll=rand(),dry=!rain&&night<.75;
  if(dry&&roll<.3){const t=terraces.find(t=>t.seats.some(s=>!s)&&usable(eye,t.x,t.z,first)&&(rand()<.6));if(t){const i=t.seats[0]?1:0,a=t.yaw+(i?Math.PI/2:-Math.PI/2),p=make({x:t.x+Math.sin(a)*.62,z:t.z+Math.cos(a)*.62,yaw:a+Math.PI,mode:'sit',terrace:t,until:time+40+rand()*160});p.y=t.y;t.seats[i]=p;return true;}}
  if(roll<(rain?.66:.46)){const kind=rain?'wall':'work',s=spots.filter(s=>(s.kind===kind||rand()<.2)&&!s.who&&usable(eye,s.x,s.z,first));if(s.length){const q=s[Math.floor(rand()*s.length)];q.who=make({x:q.x,z:q.z,yaw:q.yaw,mode:q.kind==='work'?'work':'stand',spot:q,until:time+20+rand()*70});return true;}}
  const list=[...streets.net.index.near(eye.x,eye.z,RANGE)];if(!list.length)return false;for(let k=0;k<10;k++){const e=list[Math.floor(rand()*list.length)],s=rand()<.5?-1:1;if(streets.pavement(e,s)===null||e.len<3)continue;const n=e.from,i=n.out.indexOf(e),N=n.out.length,c=streets.corner(n,N===1?(s>0?1:0):s<0?i:(i+N-1)%N),l=streets.steps(c).find(q=>q.edge===e&&!q.cross);if(!l||c.bad)continue;const t=rand(),x=c.x+(l.to.x-c.x)*t,z=c.z+(l.to.z-c.z)*t;if(!usable(eye,x,z,first)||shut(x,z,.25)||zone.wetAt(x,z)&&!e.bridge)continue;
   const p=make({x,z,at:c,link:l});if(rand()<.16&&!rain){p.mode='chat';p.until=time+25+rand()*60;const a=rand()*6.28,q=make({x:x+Math.sin(a)*.95,z:z+Math.cos(a)*.95,at:c,link:l,mode:'chat',until:p.until});if(shut(q.x,q.z,.25)||zone.onRoad(q.x,q.z,.1)){people.pop();p.mode='walk';}else{p.yaw=a;q.yaw=a+Math.PI;p.mate=q;q.mate=p;}}return true;}return false;}
 const leave=p=>{p.goal=null;if(p.terrace){const i=p.terrace.seats.indexOf(p);if(i>=0)p.terrace.seats[i]=null;p.terrace=null;}if(p.spot){p.spot.who=null;p.spot=null;}p.mate=null;};
 function drop(i){const p=people[i];leave(p);if(p.slot){p.slot.who=null;p.slot.hidden=true;p.slot.y=-900;p.slot.talking=0;}people.splice(i,1);stats.gone++;}
 // The nearest corner of the pavement network, for someone who starts walking from a chair or a wall.
 function join(p){let best=null,d=60;for(const e of streets.net.index.near(p.x,p.z,30))for(const n of [e.from,e.to])for(let i=0;i<Math.min(8,Math.max(2,n.out.length));i++){if(n.out.length>2&&i>=n.out.length)break;const c=streets.corner(n,i),k=Math.hypot(c.x-p.x,c.z-p.z);if(!c.bad&&k<d&&!shut((c.x+p.x)/2,(c.z+p.z)/2,.2)){d=k;best=c;}}leave(p);if(!best){p.mode='stand';p.until=time+30;return;}p.mode='walk';p.at={x:p.x,z:p.z};p.link={to:best,edge:null};}
 function choose(p,threat){if(!p.link.to.node){join(p);return;}const c=p.link.to,from=p.at,dx=c.x-from.x,dz=c.z-from.z,L=Math.hypot(dx,dz)||1,all=streets.steps(c).filter(q=>q.to!==from&&Math.hypot(q.to.x-c.x,q.to.z-c.z)>.2);if(!all.length){p.link={to:from,edge:p.link.edge};p.at=c;return;}
  let sum=0;const w=all.map(q=>{const k=Math.hypot(q.to.x-c.x,q.to.z-c.z),dot=((q.to.x-c.x)*dx+(q.to.z-c.z)*dz)/(k*L);let v=(q.cross?.35:1)*(.25+Math.max(0,dot+.4));if(threat)v=(Math.hypot(q.to.x-threat.x,q.to.z-threat.z)>Math.hypot(c.x-threat.x,c.z-threat.z)?1:.02);sum+=v;return v;});let k=rand()*sum,i=0;for(;i<all.length-1;i++)if((k-=w[i])<=0)break;p.at=c;p.link=all[i];p.clear=false;}
 // Now and then someone sits down, leans on a wall, or goes to work nearby.
 function rest(p){const seated=people.reduce((n,q)=>n+(q.mode!=='walk'||q.goal?1:0),0);if(seated>people.length*.34)return false;const clear=(x,z)=>{for(let k=.2;k<1;k+=.2)if(shut(p.x+(x-p.x)*k,p.z+(z-p.z)*k,.25)||zone.onRoad(p.x+(x-p.x)*k,p.z+(z-p.z)*k,-.3))return false;return true;};
  if(!rain&&night<.75){const t=terraces.find(t=>t.seats.some(s=>!s)&&Math.hypot(t.x-p.x,t.z-p.z)<16&&clear(t.x,t.z));if(t){const i=t.seats[0]?1:0,a=t.yaw+(i?Math.PI/2:-Math.PI/2);t.seats[i]=p;p.terrace=t;p.goal={mode:'sit',x:t.x+Math.sin(a)*.62,z:t.z+Math.cos(a)*.62,y:t.y,yaw:a+Math.PI};}}
  if(!p.goal){const s=spots.find(s=>!s.who&&s.kind===(rain?'wall':'work')&&Math.hypot(s.x-p.x,s.z-p.z)<16&&clear(s.x,s.z));if(s){s.who=p;p.spot=s;p.goal={mode:rain?'stand':'work',x:s.x,z:s.z,yaw:s.yaw};}}
  if(!p.goal)return false;p.at={x:p.x,z:p.z,node:null};p.link={to:p.goal,edge:null};return true;}
 const mayCross=(p,l)=>{const e=l.edge,box=e.from.box??e.to.box;if(cars.near(p.x,p.z,1.4))return false;if(box){const s=lightOf(box,e.u,cars.time);if(s!=='stop')return false;}const mx=(p.at.x+l.to.x)/2,mz=(p.at.z+l.to.z)/2;return Math.min(cars.gap(mx,mz),cars.gap(p.at.x,p.at.z),cars.gap(l.to.x,l.to.z))>Math.hypot(l.to.x-p.at.x,l.to.z-p.at.z)/p.pace*.75+1.2;};
 const walk=(p,dt,tx,tz,v)=>{const dx=tx-p.x,dz=tz-p.z,L=Math.hypot(dx,dz)||1,ox=p.x,oz=p.z;let mx=dx/L,mz=dz/L;
  // Step around the player and around a vehicle that stands in the way.
  for(const q of around){const ax=q.x-p.x,az=q.z-p.z,d=Math.hypot(ax,az);if(d<1.15&&ax*mx+az*mz>0){const s=ax*-mz+az*mx>0?-1:1;mx+=-mz*s*1.2;mz+=dx/L*s*1.2;break;}}const k=Math.hypot(mx,mz)||1,s=Math.min(v*dt,L);p.x+=mx/k*s;p.z+=mz/k*s;if(shut(p.x,p.z,.18)){p.x=ox;p.z=oz;p.stuck=(p.stuck??0)+dt;}else p.stuck=0;
  // Benches, posts and tables near the eye: go round them, always on the same side.
  if(settle&&Math.hypot(p.x-eyeAt.x,p.z-eyeAt.z)<40){const hx=p.x,hz=p.z;settle(p);if(Math.hypot(p.x-hx,p.z-hz)>1e-3){const w=p.id%2?1:-1,x=p.x-mz/k*w*s,z=p.z+mx/k*w*s;if(!shut(x,z,.18)){p.x=x;p.z=z;}settle(p);}}
  cars.push(p,.24);p.vx=(p.x-ox)/dt;p.vz=(p.z-oz)/dt;const m=Math.hypot(p.vx,p.vz);p.moving=m<.12?0:Math.min(m,v);if(m>.12)p.yaw+=wrap(Math.atan2(p.vx,p.vz)-p.yaw)*Math.min(1,dt*7);p.y=ground(p.x,p.z,p.y);return L;};
 const around=[],eyeAt={x:0,z:0};
 // Nobody ends up under the machine: whoever is touched is thrown clear of its side.
 const out=(p,ride)=>{for(const q of ride){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),r=q.r+.3;if(d>=r)continue;const a0=d>.05?Math.atan2(dx,dz):p.id;for(const k of [0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6]){const x=q.x+Math.sin(a0+k)*r,z=q.z+Math.cos(a0+k)*r;if(!shut(x,z,.2)){p.x=x;p.z=z;p.fear=Math.max(p.fear,4);p.threat={x:q.x,z:q.z};break;}}}};
 return{people,figures,events,stats,terraces,spots,total,
  // Something loud or frightening at a point: a shot, a crash.
  noise(x,z,reach=60,kind='shot'){alarms.push({x,z,reach,kind});},
  step(dt,eye,{armed=false,fresh=false,player=eye,ride=null}={}){time+=dt;eyeAt.x=player.x;eyeAt.z=player.z;events.length=0;if(!streets.net)return;
   if(!looking&&(!spotted||spotted.version!==zone.version||Math.hypot(eye.x-spotted.x,eye.z-spotted.z)>45||fresh&&spotted.built!==streets.built))looking=survey(eye.x,eye.z);
   if(looking)for(let n=0;n<(spotted?6:1e6);n++){const q=looking.next();if(q.done){adopt(q.value);break;}}
   if(fresh)for(const p of people)if(p.link){const n=p.link.to.node&&streets.net.find(p.link.to.x,p.link.to.z,16);p.at={x:p.x,z:p.z};if(!n)join(p);else{let b=null,d=9;for(let i=0;i<Math.max(2,n.out.length)&&(n.out.length!==1||i<2);i++){const c=streets.corner(n,i),k=Math.hypot(c.x-p.link.to.x,c.z-p.link.to.z);if(k<d&&!c.bad){d=k;b=c;}}if(b)p.link={to:b,edge:null};else join(p);}}
   if(!stats.born)for(let k=0;k<total*8&&people.length<total;k++)born(eye,true);else if(people.length<total)born(eye,false);
   around.length=0;around.push(player);if(ride)around.push(...ride);
   for(const a of alarms.splice(0))for(const p of people){const d=Math.hypot(p.x-a.x,p.z-a.z);if(d<a.reach){p.fear=Math.max(p.fear,a.kind==='shot'?9+rand()*6:3);p.threat=a;p.talking=0;if(p.mode!=='walk')join(p);else if(p.link&&(p.link.to.x-p.x)*(p.x-a.x)+(p.link.to.z-p.z)*(p.z-a.z)<0&&!p.link.cross){const t=p.at;p.at=p.link.to;p.link={to:t,edge:p.link.edge,cross:p.link.cross};if(!t.node)join(p);}}}
   for(let i=people.length-1;i>=0;i--){const p=people[i],d=Math.hypot(p.x-eye.x,p.z-eye.z);if(d>KEEP||p.stuck>6&&(d>40||hidden(p.x,p.z,eye))){drop(i);continue;}
    const near=Math.hypot(player.x-p.x,player.z-p.z);p.talking=Math.max(0,p.talking-dt);p.fear=Math.max(0,p.fear-dt);p.hush=(p.hush??0)-dt;
    if(armed&&near<9&&p.fear<=0&&p.mode!=='run'&&(p.hush<=0)){const a=wrap(Math.atan2(p.x-player.x,p.z-player.z)-player.yaw);if(Math.abs(a)<.5){p.fear=5;p.threat={x:player.x,z:player.z};p.hush=14;events.push({type:'scared',who:p});if(p.mode!=='walk')join(p);}}
    // A vehicle about to pass over them: a jump to the side.
    if(near<40||d<40){const c=cars.near(p.x,p.z,.9);if(c&&c.v>2.2){const s=(p.x-c.x)*-c.fz+(p.z-c.z)*c.fx>0?1:-1;p.x+=-c.fz*s*3.2*dt;p.z+=c.fx*s*3.2*dt;p.moving=3;p.hop=.3;continue;}}
    if(ride){const q=ride.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r+1.6+Math.hypot(q.vx,q.vz)*.55&&(p.x-q.x)*q.vx+(p.z-q.z)*q.vz>-.5);if(q&&Math.hypot(q.vx,q.vz)>1.5){const l=Math.hypot(q.vx,q.vz),s=(p.x-q.x)*-q.vz+(p.z-q.z)*q.vx>0?1:-1,hop=k=>{const x=p.x-q.vz/l*k*dt,z=p.z+q.vx/l*k*dt;if(shut(x,z,.25))return false;p.x=x;p.z=z;return true;};p.flee??=s;if(!hop(p.flee*4.6)&&hop(-p.flee*4.6))p.flee*=-1;if(p.mode!=='walk')join(p);p.moving=3.8;p.yaw=Math.atan2(-q.vz*p.flee,q.vx*p.flee);if(!(p.hush>0)){p.hush=9;events.push({type:'dodge',who:p});}out(p,ride);continue;}p.flee=undefined;out(p,ride);}
    if(p.talking>0){p.moving=0;p.vx=p.vz=0;p.yaw+=wrap(Math.atan2(player.x-p.x,player.z-p.z)-p.yaw)*Math.min(1,dt*5);continue;}
    if(p.mode!=='walk'){p.moving=0;p.vx=p.vz=0;if(p.mode==='chat'&&(!p.mate||p.mate.mode!=='chat')||time>p.until){if(p.mode==='chat'){p.mode='walk';p.mate=null;}else if(!(rain&&p.mode==='stand'&&(p.until=time+30)))join(p);}continue;}
    if(!p.link){join(p);continue;}const l=p.link,c=l.to;
    if(l.cross&&!p.clear&&p.fear<=0){if(mayCross(p,l))p.clear=true;else{p.moving=0;p.vx=p.vz=0;p.wait+=dt;p.yaw+=wrap(Math.atan2(c.x-p.x,c.z-p.z)-p.yaw)*Math.min(1,dt*4);if(p.wait>22){p.wait=0;const all=p.at.node?streets.steps(p.at).filter(q=>!q.cross):[];if(all.length)p.link=all[Math.floor(rand()*all.length)];}continue;}}
    p.wait=0;const dx=c.x-p.at.x,dz=c.z-p.at.z,L=Math.hypot(dx,dz)||1,o=l.edge?p.side*Math.min(1,L/8):0;const tx=c.x-dz/L*o*.6,tz=c.z+dx/L*o*.6,v=p.fear>0?4.3:p.pace*(rain?1.35:1)*(l.cross?1.12:1),left=walk(p,dt,tx,tz,v);if(p.goal&&(left<.3||p.stuck>1)){const g=p.goal;p.goal=null;if(p.stuck>1||p.fear>0){p.stuck=0;leave(p);join(p);}else{p.mode=g.mode;p.x=g.x;p.z=g.z;p.yaw=g.yaw;if(g.y!==undefined)p.y=g.y;p.until=time+30+rand()*120;p.link=null;}continue;}
    if(left<.35||p.stuck>1.2){if(p.fear<=0&&p.stuck<=1.2&&rand()<.3&&rest(p))continue;const s=p.stuck;choose(p,p.fear>0?p.threat:null);p.stuck=s>1.2?s-1.1:0;}}
   // Full figures go to the nearest; one change at a time, and not in plain view close by.
   scan-=dt;if(scan<=0){scan=.25;const order=people.map(p=>({p,d:Math.hypot(p.x-eye.x,p.z-eye.z)-(p.slot?4:0)})).sort((a,b)=>a.d-b.d).slice(0,slots),keep=new Set(order.map(q=>q.p));let n=stats.dressed?2:slots;for(const f of figures)if(f.who&&!keep.has(f.who)){f.who.slot=null;f.who=null;f.hidden=true;f.y=-900;}for(const {p} of order)if(!p.slot&&n-->0){const f=figures.find(f=>!f.who&&f.sex===p.sex)??figures.find(f=>!f.who);if(!f)break;f.who=p;p.slot=f;f.snap=true;p.size=f.child?.72:1;}stats.dressed=true;}
   for(const f of figures){const p=f.who;if(!p)continue;f.hidden=false;if(f.talking>p.talking)p.talking=f.talking;f.talking=p.talking;f.x=p.x;f.y=p.y;f.z=p.z;f.yaw=p.yaw;f.moving=p.moving;f.sit=p.mode==='sit';f.chat=p.talking>0||p.mode==='chat'&&Math.sin(time*.7+(p.id>p.mate?.id?0:Math.PI))>0;f.mode=p.mode;f.fear=p.fear;}
   return events;}
 };
}
