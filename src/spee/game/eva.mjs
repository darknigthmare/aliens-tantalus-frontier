// V214 — Outside in a suit. The marine leaves by the hatch behind the bridge, on a line, and mends the hull of VESTA-6 by hand.
// Pure rules in metres and seconds, in the frame of the ship: bow at +z, up at +y. Same solids as the hull that is drawn.
import {SERVICE_HATCH} from './airlock.mjs';
import {rng} from './site.mjs';
const f=Object.freeze,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=v=>Math.hypot(v[0],v[1],v[2]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const box=(x,y,z,w,h,d,tilt=0)=>f({kind:'box',at:f([x,y,z]),half:f([w/2,h/2,d/2]),tilt});
export const HULL=f([
 ...[-1,1].flatMap(s=>[box(s*13,2,4,7,10,150),box(s*17.6,2,2,3,3,164),box(s*13,9,38,5,4,46),box(s*13,2,84,9,7,22),box(s*13,1.5,98,6,5,10),...[0,1,2].map(i=>box(s*33,7,-58+i*16,24,.9,13,s*.22))]),
 ...Array.from({length:9},(_,i)=>[box(0,6.4,-62+i*17,20,2.2,3),box(0,-2.6,-62+i*17,20,2.2,3)]).flat(),
 box(0,2,-70,34,16,20),box(0,2,-84,30,17,13),box(0,12,52,18,6,16),box(0,16.6,55,12,4,9),box(0,-9,48,20,9,34),
 f({kind:'drum',at:f([0,2,26]),r:8.4,half:21}),...[-1,1].flatMap(s=>[0,1,2].map(i=>f({kind:'ball',at:f([s*5.4,2,-14-i*14]),r:6.4})))
]);
export const HATCH=f({at:f([0,12.4,43.6]),out:f([0,0,-1])});
export const SUIT=f({oxygen:420,line:165,cruise:4.6,boost:8,reach:3,radius:.62,warn:11,storm:6});
// Where each system comes to the surface, and the gestures it asks for. A stage opens when the one before it is finished.
const seam=(stage,...at)=>at.map(p=>({kind:'seam',at:p,hold:1.1,stage})),one=(kind,stage,at,hold=1.3)=>({kind,at,hold,stage}),UP=[[1,0,0],[0,0,-1],[0,1,0]],LEFT=[[0,0,1],[0,1,0],[-1,0,0]];
const PLACES=f({
 hull:{at:[-20.2,2,18],axes:LEFT,steps:seam(0,[-1.05,.3],[-.5,-.12],[0,.22],[.5,-.2],[1.05,.1])},
 reactor:{at:[4,11.1,-70],axes:UP,steps:[one('breaker',0,[-.95,-.4]),...seam(1,[-.2,.3],[.35,-.05],[.9,.3]),one('breaker',2,[-.95,-.4])]},
 engines:{at:[-18.1,3,-70],axes:LEFT,steps:[one('valve',0,[-.9,0],1.8),...seam(1,[0,.4],[.45,0],[.95,-.35]),one('valve',2,[-.9,0],1.8)]},
 life:{at:[13,8.1,-24],axes:UP,steps:[one('valve',0,[-.9,0],1.8),one('pull',1,[.55,0]),one('push',2,[.55,0],1.6),one('valve',3,[-.9,0],1.8)]},
 sensors:{at:[0,19.7,55],axes:UP,steps:[one('breaker',0,[-.95,-.4]),one('pull',1,[.4,0]),one('push',2,[.4,0],1.6),one('breaker',3,[-.95,-.4])]}
});
// The three systems that need a hand most, worst first.
export const evaNeeds=ship=>Object.keys(PLACES).filter(k=>ship[k]<97).sort((a,b)=>ship[a]-ship[b]).slice(0,3);
export function evaSites(ship){return evaNeeds(ship).map(id=>{const q=PLACES[id],[u,v,n]=q.axes;return {id,at:[...q.at],u,v,n,done:false,steps:q.steps.map((s,i)=>({...s,id:id+':'+i,site:id,done:false,pos:q.at.map((c,k)=>c+u[k]*s.at[0]+v[k]*s.at[1]+n[k]*.12)}))};});}
// Push a ball out of one solid: the way out and how deep, or null.
function touch(q,p,r){
 if(q.kind==='ball'){const v=sub(p,q.at),d=len(v)||1;return d<q.r+r?{n:v.map(k=>k/d),deep:q.r+r-d}:null;}
 if(q.kind==='drum'){const v=sub(p,q.at),side=Math.hypot(v[0],v[1])||1,out=side-q.r,end=Math.abs(v[2])-q.half;if(out>=r||end>=r)return null;return out>end?{n:[v[0]/side,v[1]/side,0],deep:r-out}:{n:[0,0,Math.sign(v[2])||1],deep:r-end};}
 const c=Math.cos(q.tilt),s=Math.sin(q.tilt),w=sub(p,q.at),l=[w[0]*c+w[1]*s,-w[0]*s+w[1]*c,w[2]],near=l.map((v,i)=>clamp(v,-q.half[i],q.half[i])),v=sub(l,near),d=len(v);let n,deep;
 if(d>=r)return null;if(d>1e-6){n=v.map(k=>k/d);deep=r-d;}else{let b=0,m=1e9;l.forEach((k,i)=>{const e=q.half[i]-Math.abs(k);if(e<m){m=e;b=i;}});n=[0,0,0];n[b]=Math.sign(l[b])||1;deep=m+r;}
 return {n:[n[0]*c-n[1]*s,n[0]*s+n[1]*c,n[2]],deep};
}
export const sheltered=(p,from)=>{for(let t=1;t<46;t+=.8){const q=[0,1,2].map(i=>p[i]+from[i]*t);if(HULL.some(b=>touch(b,q,.05)))return true;}return false;};
export function createEva({ship,seed=0,tough=1,service=null,resume=null}={}){
 const hatch=service?SERVICE_HATCH:HATCH;
 let draws=0;const gen=rng('eva'+seed);
 const sites=evaSites(ship),r=()=>{draws++;return gen();},events=[],emit=(type,more={})=>events.push({type,...more});
 const p={pos:[0,12.6,40.8],vel:[0,0,-.4],yaw:Math.PI,pitch:0,oxygen:100,gas:100,suit:100,use:0,useNeed:0,target:null,nav:null,lamp:true,burn:0,shake:0,safe:true};let time=0,status='outside',result=null,used=false,storm=null,next=55+r()*25;
 const finish=how=>{if(status!=='outside')return;status='over';result={how,fixed:sites.filter(s=>s.done).map(s=>s.id),oxygen:Math.round(p.oxygen),suit:Math.round(p.suit)};emit('over',{how});};
 const hurt=n=>{p.suit=Math.max(0,p.suit-n/tough);p.shake=1;emit('hit');if(p.suit<=0)finish('lost');},open=s=>{const left=s.steps.filter(q=>!q.done);return left.filter(q=>q.stage===Math.min(...left.map(k=>k.stage)));};
 if(service){
  p.pos=hatch.at.map((n,j)=>n+.84*hatch.out[j]);
  p.pos[2]+=clamp(service.z??0,-.8,.8);p.vel=[-.48,0,0];
  p.yaw=service.yaw??-Math.PI/2;p.pitch=service.pitch??0;
  p.suit=service.integrity??100;p.oxygen=service.oxygen??100;
 }
 const siteKey=String(seed)+'/'+sites.map(s=>s.id).join('-')+(service?'/D':'');
 if(resume){
  const q=resume.p,num=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
  const vec=(a,k)=>Array.isArray(a)&&a.length===3&&a.every(n=>num(n,-k,k));
  if(resume.version!==1||resume.key!==siteKey||!q||!vec(q.pos,280)||!vec(q.vel,20)||
   len(sub(q.pos,hatch.at))>SUIT.line+2||!num(q.yaw,-1e9,1e9)||!num(q.pitch,-1.5,1.5)||
   ![q.suit,q.oxygen,q.gas].every(n=>num(n,0,100))||!num(q.use,0,4)||!num(q.useNeed,0,4)||
   !num(resume.time,0,SUIT.oxygen+1)||!num(resume.next,0,800)||!num(resume.draws,1,128)||!Number.isInteger(resume.draws)||
   !Array.isArray(resume.steps)||new Set(resume.steps).size!==resume.steps.length)throw Error('Invalid suit record');
  if(resume.storm&&(!vec(resume.storm.from,1)||!num(resume.storm.at,0,800)||!num(resume.storm.end,resume.time,800)||
   !num(resume.storm.tick??0,0,.51)))throw Error('Invalid debris storm');
  const steps=sites.flatMap(k=>k.steps);
  for(const id of resume.steps){
   const q=steps.find(k=>k.id===id);if(!q)throw Error('Unknown hull job');q.done=true;
  }
  for(const s of sites){
   s.done=s.steps.every(k=>k.done);
   if(s.steps.some(k=>k.done&&s.steps.some(o=>o.stage<k.stage&&!o.done)))throw Error('Missing repair stage');
  }
  for(const key of ['yaw','pitch','suit','oxygen','gas','use','useNeed','lamp','low','taut','safe'])if(key in q)p[key]=q[key];
  p.pos=[...q.pos];p.vel=[...q.vel];p.nav=sites.find(s=>s.id===q.nav)??null;
  p.target=q.target==='hatch'?'hatch':steps.find(k=>k.id===q.target)??null;
  if(!p.target)p.use=0;
  used=!!resume.used;time=resume.time;storm=structuredClone(resume.storm);next=resume.next;
  while(draws<resume.draws)r();
 }
 function checkpoint(){
  return {version:1,key:siteKey,time,used,next,draws,storm:structuredClone(storm),
   steps:sites.flatMap(s=>s.steps.filter(k=>k.done).map(k=>k.id)),
   p:{...p,pos:[...p.pos],vel:[...p.vel],target:p.target==='hatch'?'hatch':p.target?.id??null,nav:p.nav?.id??null}};
 }
 return {sites,player:p,hatch,checkpoint,open,get status(){return status;},get time(){return time;},get storm(){return storm;},result:()=>result,drain:()=>events.splice(0),reel:()=>finish('reeled'),
  step(dt,i={}){
   if(status!=='outside')return;if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error('Invalid suit step');time+=dt;p.shake=Math.max(0,p.shake-dt*2.5);p.yaw=i.yaw??p.yaw;p.pitch=clamp(i.pitch??p.pitch,-1.5,1.5);if(i.torch)p.lamp=!p.lamp;
   const c=Math.cos(p.pitch),fw=[Math.sin(p.yaw)*c,Math.sin(p.pitch),Math.cos(p.yaw)*c],rt=[Math.cos(p.yaw),0,-Math.sin(p.yaw)],cmd=[0,1,2].map(n=>fw[n]*(i.forward??0)+rt[n]*(i.side??0)+(n===1?(i.jump?1:0)-(i.crouch?1:0):0)),m=Math.max(1,len(cmd)),top=i.sprint?SUIT.boost:SUIT.cruise;
   // The pack holds the marine still when the hands ask for nothing, as long as it has gas.
   let a=[0,0,0];if(p.gas>0){a=[0,1,2].map(n=>(cmd[n]/m*top-p.vel[n])*2.4);const k=len(a);if(k>6)a=a.map(v=>v*6/k);}const burn=len(a);p.burn=burn<.12?0:burn/6;p.gas=Math.max(0,p.gas-burn*dt*.11);
   p.oxygen=Math.max(0,p.oxygen-dt*100/SUIT.oxygen*(i.sprint&&p.burn?1.5:1));if(p.oxygen<=0){finish('lost');return;}if(p.oxygen<25&&!p.low){p.low=true;emit('low');}
   for(let n=0;n<3;n++){p.vel[n]+=a[n]*dt;p.pos[n]+=p.vel[n]*dt;}
   const v=sub(p.pos,hatch.at),L=len(v);if(L>SUIT.line){const n=v.map(k=>k/L),o=dot(p.vel,n);for(let k=0;k<3;k++){p.pos[k]=hatch.at[k]+n[k]*SUIT.line;if(o>0)p.vel[k]-=n[k]*o;}if(!p.taut){p.taut=true;emit('taut');}}else if(L<SUIT.line-6)p.taut=false;
   for(let k=0;k<2;k++)for(const q of HULL){const t=touch(q,p.pos,SUIT.radius);if(!t)continue;const o=dot(p.vel,t.n);for(let n=0;n<3;n++){p.pos[n]+=t.n[n]*t.deep;if(o<0)p.vel[n]-=t.n[n]*o;}if(o<-1.2)emit('thud');if(o<-6.5)hurt((-o-6.5)*9);}
   if(status!=='outside')return;
   // Grit on the same orbit: a warning, then a few seconds during which the hull is the only shield.
   if(!storm&&time>=next){const y=.25+r()*.5,q=r()*6.283,k=Math.sqrt(1-y*y);storm={from:[Math.sin(q)*k,y,Math.cos(q)*k],at:time+SUIT.warn,end:time+SUIT.warn+SUIT.storm};emit('storm');}
   if(storm){p.safe=sheltered(p.pos,storm.from);if(time>=storm.at&&!p.safe){storm.tick=(storm.tick??0)-dt;if(storm.tick<=0){storm.tick=.5;hurt(6);if(status!=='outside')return;}}if(time>=storm.end){storm=null;next=time+70+r()*40;emit('calm');}}else p.safe=true;
   let best=null,bs=.32;const look=(pos,o)=>{const w=sub(pos,p.pos),d=len(w)||1;if(d>SUIT.reach)return;const an=Math.acos(clamp(dot(w,fw)/d,-1,1));if(an<bs){bs=an;best=o;}};
   for(const s of sites)if(!s.done)for(const q of open(s))look(q.pos,q);look(hatch.at,'hatch');if(!best&&len(sub(hatch.at,p.pos))<1.8)best='hatch';
   if(best!==p.target){p.target=best;p.use=0;}p.useNeed=best?best.hold??1.3:0;
   p.nav=sites.filter(s=>!s.done).sort((x,y)=>len(sub(x.at,p.pos))-len(sub(y.at,p.pos)))[0]??null;
   // A row of welds may be run in one breath; any other gesture asks for the hand to let go first.
   if(!i.use)used=false;if(best&&i.use&&!used){p.use+=dt;if(p.use>=p.useNeed){p.use=0;if(best==='hatch'){finish('home');return;}best.done=true;used=best.kind!=='seam';emit('step',{kind:best.kind,site:best.site,pos:[...best.pos]});const s=sites.find(k=>k.id===best.site);if(s.steps.every(k=>k.done)){s.done=true;emit('fixed',{site:s.id});if(sites.every(k=>k.done))emit('all');}}}else p.use=Math.max(0,p.use-dt*2);
  }
 };
}
// A walker for checks: rises clear of the hull, crosses, comes down on the work, looks at it.
// The nearest place in the shadow of the hull that can be reached in a straight line.
export function coverFrom(p,from){let best=null,bd=1e9;for(let a=0;a<24;a++)for(const y of [-1,-.6,-.25,0,.3])for(let d=3;d<48;d+=3){const k=Math.sqrt(1-y*y),u=[Math.sin(a*.2618)*k,y,Math.cos(a*.2618)*k],q=p.map((v,i)=>v+u[i]*d);if(HULL.some(b=>touch(b,q,1)))break;if(d<bd&&sheltered(q,from)){bd=d;best=q;}}return best;}
export function evaPilot(e){const hatch=e.hatch??HATCH;let n=0,cover=null,of=null;return dt=>{n++;const p=e.player;if(e.storm!==of){of=e.storm;cover=of?coverFrom(p.pos,of.from):null;}const s=e.sites.find(k=>!k.done),step=s?e.open(s)[0]:null,goal=step?step.pos.map((v,i)=>v+s.n[i]*1.9):hatch.at.map((x,j)=>x+hatch.out[j]*1.9),to=sub(goal,p.pos),flat=Math.hypot(to[0],to[2]),high=27,over=flat>7;let want=over?[to[0],(high-p.pos[1])*3,to[2]]:to;
  if(e.storm)want=cover?sub(cover,p.pos):[0,0,0];const eye=step?step.pos:hatch.at,w=sub(eye,p.pos),d=len(w)||1,yaw=Math.atan2(w[0],w[2]),pitch=Math.asin(clamp(w[1]/d,-1,1)),L=len(want)||1,k=Math.min(1,L/2.4),q=want.map(v=>v/L*k),c=Math.cos(pitch);
  // Turn the wanted push into what the hands give: forward and side in the plane, up and down apart.
  const fwd=q[0]*Math.sin(yaw)+q[2]*Math.cos(yaw),side=q[0]*Math.cos(yaw)-q[2]*Math.sin(yaw),go=Math.abs(c)>.25?clamp(fwd/c,-1,1):0,y=q[1]-Math.sin(pitch)*go;e.step(dt,{yaw,pitch,forward:go,side,jump:y>.18,crouch:y<-.18,use:!e.storm&&L<1.2&&n%60>0});};}
