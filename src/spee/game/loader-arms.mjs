// A shared mechanical pose, in loader coordinates (+Z forward, +X left).
// Hinge and separation planes come from build_loader_sentry.py. Actuator
// travel, effort, acceleration and contact timing belong to the game.
import {loaderFit,loaderStats} from '../core/loader-kit.mjs';
export const SIDES=Object.freeze(['l','r']);
export const sense=side=>side==='l'?1:-1;
export const ARM=Object.freeze({x:.66,y:1080/573,z:90/573,offset:-7.5/573,shaft:516/573,
 grip:349/573,tip:544/573,gap:289/573,clearance:.017,low:-1.25,high:.81});
const abs=Math.abs,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),limit=(n,d)=>clamp(n,-d,d);
const move=(n,target,step)=>n+limit(target-n,step);
const pair=side=>side==='l'?'r':'l';
const near=(a,b)=>abs(a-b)<.008;
const is=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const check=q=>{if(!q)throw Error('Invalid loader arm checkpoint');};
const ease=x=>x*x*(3-2*x);
export function jawPose(side,h){
 const co=Math.cos(h.tilt),si=Math.sin(h.tilt);
 const y=ARM.y+si*ARM.shaft+co*ARM.offset,z=ARM.z+co*ARM.shaft-si*ARM.offset+h.extension;
 return {x:sense(side)*ARM.x+h.slide,y,z:z+ARM.grip,tip:z+ARM.tip,wrist:z,
  gap:ARM.clearance+(ARM.gap-ARM.clearance)*h.jaw,tilt:h.tilt};
}
export function reachFor(side,at){
 const t=Math.asin(clamp((at.y-ARM.y)/Math.hypot(ARM.shaft,ARM.offset),-1,1))-Math.atan2(ARM.offset,ARM.shaft);
 const tilt=clamp(t,ARM.low,ARM.high),slide=at.x-sense(side)*ARM.x;
 const pose=jawPose(side,{tilt,slide,jaw:1,extension:0}),extension=at.z-pose.z;
 if(abs(slide)>.26||abs(at.y-pose.y)>.066||extension<-.19||extension>.37)return null;
 return {tilt,slide,extension};
}
export const hingeLimits=Object.freeze({slide:[-.465,.465],extension:[-.23,.57],tilt:[ARM.low,ARM.high],jaw:[0,1]});
const hand=()=>({tilt:0,velocity:0,slide:0,extension:0,jaw:1,shut:false,job:null,locked:false,
 attack:null,pressed:false,queue:0,contact:0,blocked:false,fault:false,wind:0});
const fresh=()=>({version:1,l:hand(),r:hand(),combo:0,after:0,last:null,blink:0});
const BLOWS=Object.freeze({
 jab:[.18,.15,.41,.42,.18,.15,1],
 cross:[.15,.18,.42,.51,.31,.23,1.3],
 hook:[.25,.17,.57,.45,.45,.31,1.64],
 press:[.28,.2,.62,.56,.25,.12,1.42],
 push:[.22,.19,.53,.52,.06,.02,.72]
});
function validate(s){
 check(s.version===1&&Number.isInteger(s.combo)&&is(s.combo,0,3)&&is(s.after,0,1.55)&&is(s.blink,0,1));
 check(s.last===null||SIDES.includes(s.last));
 for(const side of SIDES){
  const h=s[side];check(h&&['shut','blocked','locked','fault','pressed'].every(k=>typeof h[k]==='boolean'));
  for(const [k,r] of Object.entries(hingeLimits))check(is(h[k],...r));
  check(is(h.velocity,-3,3)&&is(h.queue,0,.4)&&is(h.contact,0,1)&&is(h.wind,0,1));
  if(h.job){
   const j=h.job;
   check(!h.attack&&h.shut&&typeof j.id==='string'&&j.id.length>0&&j.id.length<64&&typeof j.pair==='boolean'&&
    is(j.turn??0,-Math.PI,Math.PI)&&is(j.mass,1,6000)&&is(j.gap,.05,.95)&&is(j.tilt,ARM.low,ARM.high)&&is(j.slide,-.26,.26)&&is(j.extension,-.19,.37));
   if(h.locked)check(near(h.jaw,j.gap));
  }else check(!h.locked);
  if(h.attack){
   const a=h.attack;
   check(Object.hasOwn(BLOWS,a.kind)&&is(a.time,0,2)&&is(a.tilt,ARM.low,ARM.high)&&is(a.strength,0,4)&&
    Array.isArray(a.hits)&&a.hits.length<128&&a.hits.every(id=>typeof id==='string'&&id.length<80)&&typeof a.struck==='boolean');
  }
 }
 if(s.l.locked&&s.l.job.pair||s.r.locked&&s.r.job.pair)check(s.l.locked&&s.r.locked&&s.l.job.id===s.r.job.id&&s.l.job.pair&&s.r.job.pair);
 if(s.l.job&&s.l.job.id===s.r.job?.id)check(s.l.job.pair&&s.r.job.pair);
}
export function createLoaderArms({base=7,fit={},emit=()=>{},world={}}={},saved=null){
 const setup=loaderFit(base,fit),stats=loaderStats(base,setup);
 const s=saved?structuredClone(saved):fresh();
 validate(s);
 function release(side,impulse=0,reason='release'){
  const h=s[side],job=h.job,had=h.locked;
  const clear=k=>{s[k].job=null;s[k].locked=false;s[k].shut=false;s[k].velocity=0;};
  clear(side);
  if(job?.pair&&s[pair(side)].job?.id===job.id)clear(pair(side));
  if(had){world.drop?.(job.id,impulse,side);emit('released',{id:job.id,side,reason,impulse});}
 }
 function stop(side,reason='interrupted'){
  const h=s[side];
  release(side,0,reason);
  h.attack=null;h.queue=0;h.wind=0;h.velocity=0;h.jaw=1;
 }
 function clampOn(side){
  const h=s[side];
  if(h.attack||h.fault)return;
  h.shut=true;
  const job=world.offer?.(side,h,stats);
  if(!job)return;
  if(job.mass>stats.capacity*(job.pair?2.16:1)){
   h.shut=false;emit('overload',{side,id:job.id});return;
  }
  if(s[pair(side)].job?.id===job.id&&!job.pair)return;
  h.job={...job};h.velocity=0;
  emit(job.pair?'paired':'seeking',{side,id:job.id});
 }
 function attempt(side,kind){
  const h=s[side];
  if(h.fault||h.job&&kind!=='push')return false;
  if(h.attack){if(!h.pressed)h.queue=.28;return false;}
  if(h.job)release(side,stats.torque*4.2,'push');
  const spec=BLOWS[kind];
  h.shut=true;h.queue=0;h.velocity=0;
  h.attack={kind,time:0,tilt:h.tilt,hits:[],struck:false,strength:spec[6]*stats.impact};
  return true;
 }
 function strike(input){
  const l=s.l,r=s.r;
  const left=input.hitL||input.fire||l.queue>0&&!l.attack,right=input.hitR||r.queue>0&&!r.attack;
  const both=input.shove||left&&right;
  if(both){
   const kind=input.shove?'push':'press';
   if((l.job||r.job)&&kind!=='push'||l.fault||r.fault||l.attack||r.attack)return;
   if(attempt('l',kind)&&attempt('r',kind)){
    s.combo=0;s.after=0;s.last=null;
    emit('punch',{side:'both',kind,combo:0});
   }
   return;
  }
  if(!(left||right))return;
  const side=left?'l':'r',alternate=s.after>0&&s.last&&s.last!==side;
  const kind=alternate?(s.combo===2?'hook':'cross'):'jab';
  if(!attempt(side,kind))return;
  s.combo=alternate&&s.combo<3?s.combo+1:1;s.after=1.5;s.last=side;
  emit('punch',{side,kind,combo:s.combo});
 }
 function impact(h,side,f){
  const a=h.attack;if(!a||h.blocked)return;
  const contacts=world.hit?.(side,a,h,f)??[];
  for(const id of contacts)if(!a.hits.includes(id)){
   a.hits.push(id);h.contact=.27;s.blink=.22;
   emit('impact',{id,side,kind:a.kind});
  }
 }
 function advance(side,dt,raise,hp){
  const h=s[side],a=h.attack,j=h.job,k=s[pair(side)],paired=!!j?.pair;
  const weight=h.locked?j.mass/(paired?2:1):0,effort=(.4+.006*hp)/(1+weight/(stats.capacity*2));
  h.queue=Math.max(0,h.queue-dt);h.contact=Math.max(0,h.contact-dt);
  const old=jawPose(side,h),prev={tilt:h.tilt,slide:h.slide,extension:h.extension,jaw:h.jaw};
  let active=0,done=false;
  if(a){
   const [wait,swing,recover,z,x,y]=BLOWS[a.kind];
   a.time+=dt*Math.max(.6,effort)*(a.time>=wait+swing?stats.return:1);
   const p=a.time,u=clamp(p/wait,0,1),v=clamp((p-wait)/swing,0,1),t=clamp((p-wait-swing)/recover,0,1);
   const back=ease(u)*(1-ease(v)),out=ease(v)*(1-ease(t));
   const end=clamp(a.tilt*.24-.1,-.38,.21);
   h.wind=back;
   h.extension=-.19*back+out*z;h.slide=sense(side)*(.075*back-x*out);
   h.tilt=clamp(a.tilt+(end-a.tilt)*ease(u)+(y*back-y*.58*out),ARM.low,ARM.high);
   h.jaw=move(h.jaw,a.kind==='push'?.47:0,dt*4);
   if(p>=wait&&v>.25&&t<.12){active=v;a.struck=true;}
   done=t>=1;
  }else{
   const seeking=j&&!h.locked,ready=!paired||k.job?.id===j.id;
   const rate=stats.hoist*effort;
   if(seeking){
    h.tilt=move(h.tilt,j.tilt,dt*1.52*rate);
    h.extension=move(h.extension,j.extension,dt*.91*rate);
    h.slide=move(h.slide,j.slide,dt*.87*rate);
    h.velocity=0;
   }else{
    h.velocity=move(h.velocity,limit(raise,1)*1.13*rate,dt*3.86*rate);
    h.tilt=clamp(h.tilt+dt*h.velocity,h.locked?j.tilt:ARM.low,ARM.high);
    if(!h.locked){
     h.slide=move(h.slide,0,dt*.92);
     h.extension=move(h.extension,0,dt*1.21);
    }
   }
   const aligned=!seeking||ready&&near(h.tilt,j.tilt)&&near(h.slide,j.slide)&&near(h.extension,j.extension);
   const opening=aligned&&h.shut?(j?.gap??0):1;
   h.jaw=move(h.jaw,opening,dt*2.35*stats.return*effort);
  }
  const next=jawPose(side,h);
  const wall=world.obstruct?.(side,next,old,h);
  if(wall){
   Object.assign(h,prev);h.velocity=0;
   if(!h.blocked)emit('blocked',{side,id:wall});
   if(a&&!h.blocked&&active)world.rebound?.(side,a);
  }
  h.blocked=!!wall;
  if(active)impact(h,side,active);
  if(done){h.attack=null;h.shut=false;h.wind=0;}
 }
 function latch(){
  for(const side of SIDES){
   const h=s[side],j=h.job;if(!j||h.locked||h.blocked||!near(h.jaw,j.gap)||!near(h.tilt,j.tilt)||!near(h.extension,j.extension)||!near(h.slide,j.slide))continue;
   const other=s[pair(side)];
   if(j.pair&&(other.job?.id!==j.id||other.blocked||!near(other.jaw,j.gap)||!near(other.tilt,j.tilt)||
     !near(other.slide,other.job.slide)||!near(other.extension,other.job.extension)))continue;
   if(world.attach?.(j.id,side)===false){release(side);continue;}
   for(const grip of j.pair?[h,other]:[h]){
    const target=grip.job;
    Object.assign(grip,{locked:true,jaw:target.gap,tilt:target.tilt,extension:target.extension,slide:target.slide});
   }
   emit('clamped',{id:j.id,side:j.pair?'both':side});
  }
 }
 function step(dt,i={},power={}){
  if(!(dt>0&&dt<=.05))throw Error('Invalid loader step');
  s.after=Math.max(0,s.after-dt);s.blink=Math.max(0,s.blink-dt);if(!s.after)s.combo=0;
  const hp={l:power.l??100,r:power.r??100};
  for(const side of SIDES){
   const h=s[side],key=side.toUpperCase(),disabled=hp[side]<=7||power.lost;
   if(disabled){if(!h.fault){stop(side,'failure');emit('fault',{side});}h.fault=true;continue;}
   h.fault=false;
   if(i['open'+key]||i['grip'+key]&&h.shut)release(side);
   else if((i['close'+key]||i['grip'+key])&&!h.shut)clampOn(side);
   if(h.job&&!h.locked){
    const target=world.reachable?.(h.job.id,side);
    if(target===false)release(side);
    else if(target&&typeof target==='object')Object.assign(h.job,target);
   }
  }
  strike(i);
  s.l.pressed=!!(i.hitL||i.fire);s.r.pressed=!!i.hitR;
  const together=s.l.locked&&s.l.job.pair,raise=limit((i.liftL||0)+(i.liftR||0),1);
  const before=together?[s.l.tilt,s.r.tilt]:null;
  if(together)hp.l=hp.r=Math.min(hp.l,hp.r);
  for(const side of SIDES)if(!s[side].fault)advance(side,dt,together?raise:i['lift'+side.toUpperCase()]||0,hp[side]);
  if(together&&(s.l.blocked||s.r.blocked)){
   [s.l.tilt,s.r.tilt]=before;s.l.velocity=s.r.velocity=0;
  }
  latch();
 }
 const mass=()=>SIDES.reduce((v,k)=>v+(s[k].locked?s[k].job.mass/(s[k].job.pair?2:1):0),0);
 return {s,stats,fit:setup,step,release,pose:side=>jawPose(side,s[side]),mass,
  get busy(){return SIDES.some(k=>s[k].job||s[k].attack);},
  interrupt(reason){for(const k of SIDES)stop(k,reason);s.last=null;s.combo=0;s.after=0;},
  checkpoint(){validate(s);return structuredClone(s);}
 };
}
