// Port service lock, VESTA-6 deck D. Gameplay scale, not a pressure vessel
// specification. Distinct inboard and outboard thresholds in one walkable room.
import {doorSolids,fitMechanism,stepDoor,hasPressure} from './bulkheads.mjs';
const f=Object.freeze;
export const LOCK=f({inner:-9.24,outer:-13.43,half:2.06,gate:2.22,air:101,exit:-13.65});
export const SERVICE_HATCH=f({at:f([-19.2,2.1,4]),out:f([-1,0,0])});
export const LOCK_PANELS=f([
 f({id:'suit',x:-9.01,z:1.55,y:1.31,yaw:Math.PI/2,hold:.64}),
 f({id:'drill',x:-9.01,z:-1.55,y:1.31,yaw:Math.PI/2,hold:.8}),
 f({id:'out',x:-12.13,z:1.9,y:1.33,yaw:Math.PI,hold:1.02}),
 f({id:'in',x:-10.44,z:1.9,y:1.33,yaw:Math.PI,hold:.63}),
 f({id:'abort',x:-11.68,z:-1.9,y:1.27,yaw:0,hold:.24}),
 f({id:'reset',x:-10.99,z:-1.9,y:1.27,yaw:0,hold:.48})
]);
export const LOCK_PHASES=f(['rest','closeIn','seal','vent','openOut','vacuum','exterior','closeOut','fill','openIn']);
const internal=p=>!!p&&p.x<LOCK.inner-.22&&p.x>LOCK.outer+.2&&Math.abs(p.z)<LOCK.half;
export const nearLock=p=>!!p&&p.x<-7.4&&p.x>-14.1&&Math.abs(p.z)<2.57;
const leaf=(id,open=0)=>fitMechanism({x:LOCK[id],z:0,id:'sas-'+id,axis:'x',width:LOCK.gate,mode:'panel',open,held:0});
const box=(id,x,z,l,w)=>({id:'sas:'+id,mat:'metal',min:[x-l/2,0,z-w/2],max:[x+l/2,2.92,z+w/2]});
export function lockWalls(){
 const a=LOCK.half,b=LOCK.gate/2,L=LOCK.inner-LOCK.outer;
 const walls=[];
 for(const sign of [-1,1]){
  walls.push(box('spine'+sign,(LOCK.inner+LOCK.outer)/2,a*sign,L+.39,.17));
  for(const name of ['outer','inner'])walls.push(box(name+sign,LOCK[name],sign*(a+b)/2,.33,a-b));
 }
 return walls;
}
export function lockFocus(p){
 if(!nearLock(p)||p.grip||p.lying||p.still>0||p.vehicle)return null;
 let best=.38,focus=null;
 const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),cp=Math.cos(p.pitch),sp=Math.sin(p.pitch);
 for(const q of LOCK_PANELS){
  const inner=q.x<LOCK.inner;
  if(inner!==internal(p))continue;
  const dx=q.x-p.x,dy=q.y-1.66,dz=q.z-p.z,dist=Math.hypot(dx,dy,dz);
  if(dist>2.32||dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)>-.03)continue;
  const angle=Math.acos(Math.min(1,Math.max(-1,(dx*sy*cp+dy*sp+dz*cy*cp)/dist)));
  if(angle<best&&angle*dist<.398){
   best=angle;focus={type:'airlock',id:q.id,panel:q};
  }
 }
 return focus;
}
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
export function checkLock(s){
 if(s?.version!==1||!LOCK_PHASES.includes(s.phase)||!finite(s.time,0,1e7)||!finite(s.p,0,LOCK.air)||
  !finite(s.inside,0,1)||!finite(s.outside,0,1)||!finite(s.oxygen,0,100)||!finite(s.integrity,0,100)||
  !['suited','training','halt','backup','planned','obstacle','returned'].every(k=>typeof s[k]==='boolean'))
  throw Error('Invalid service lock');
 if(s.inside&&s.outside||s.outside&&s.p>.01||s.inside&&s.p<LOCK.air-.01||
  s.p<LOCK.air&&!s.suited||s.phase!=='rest'&&!s.suited||s.phase==='rest'&&(s.p!==LOCK.air||s.inside!==1)||
  ['seal','vent','fill'].includes(s.phase)&&(s.inside||s.outside)||
  ['vacuum','exterior'].includes(s.phase)&&s.outside!==1||
  ['openOut','closeOut'].includes(s.phase)&&(s.p||s.inside)||
  ['openIn','closeIn'].includes(s.phase)&&(s.p!==LOCK.air||s.outside))
  throw Error('Non-interlocked service doors');
}
function initial(){
 return {version:1,phase:'rest',time:0,p:LOCK.air,inside:1,outside:0,planned:false,training:true,
  halt:false,backup:false,obstacle:false,suited:false,oxygen:100,integrity:100,returned:false};
}
export function createAirlock(saved=null,{mains=()=>true,permitted=()=>false,signal=()=>{}}={}){
 const s=saved?structuredClone(saved):initial();
 checkLock(s);
 const inner=leaf('inner',s.inside),outer=leaf('outer',s.outside);
 const on=()=>!s.halt&&(mains()||s.backup),tell=(what,extra={})=>signal('airlock',{what,x:-11.36,z:0,...extra});
 let holding=null,age=0,last=null,lockout=false,hadPower=on();
 const playing=()=>s.suited&&s.phase!=='rest'&&s.phase!=='exterior';
 function shift(next){
  s.phase=next;s.time=0;s.obstacle=false;
  tell(next);
 }
 function interlock(){
  inner.pressureDelta=(s.p-LOCK.air)/LOCK.air;outer.pressureDelta=s.p/LOCK.air;
  inner.interlocked=outer.open>0||s.p!==LOCK.air;
  outer.interlocked=inner.open>0||s.p!==0||!s.suited;
 }
 interlock();
 const fail=reason=>{tell('reject',{reason});return {ok:false,reason};};
 const ok=(extra={})=>({ok:true,...extra});
 function plan(){
  if(!permitted()||s.phase!=='rest')return false;
  s.planned=true;tell('plan');return true;
 }
 function wear(){
  if(s.suited){stow();return ok();}
  s.suited=true;s.training=!permitted();s.planned=false;s.oxygen=s.integrity=100;
  tell(s.training?'practice':'wear');return ok();
 }
 function stow(){
  if(s.phase!=='rest')return false;
  s.suited=false;s.training=true;s.backup=s.halt=s.returned=false;
  tell('stow');return true;
 }
 function recover(){
  if(s.phase==='exterior')return false;
  s.halt=false;s.backup=!mains();
  if(s.outside>0)shift('closeOut');
  else if(s.p<LOCK.air)shift('fill');
  else if(s.phase!=='rest')shift('openIn');
  else tell('reset');
  return true;
 }
 function push(id,p){
  if(!LOCK_PANELS.some(k=>k.id===id)||s.phase==='exterior')return fail('key');
  const chamber=internal(p);
  if(id==='drill'||id==='suit'){
   if(!nearLock(p)||chamber||p.x<LOCK.inner||s.phase!=='rest')return fail('reach');
   if(id==='drill'){
    if(s.suited)stow();
    return ok({drill:true});
   }
   return wear();
  }
  if(!chamber)return fail('reach');
  if(id==='abort'){
   s.halt=true;s.backup=false;tell('emergency');return ok();
  }
  if(id==='reset'){recover();return ok();}
  if(!on())return fail('power');
  if(id==='in'){recover();return ok();}
  if(s.phase!=='rest'||s.returned)return fail('busy');
  if(!s.suited||s.oxygen<12||s.integrity<15)return fail('suit');
  if(!s.training&&!permitted())return fail('sealed');
  shift('closeIn');return ok();
 }
 function operate(p,dt,i){
  const key=lockFocus(p)?.panel;
  if(!key||!i.use){
   holding=null;age=0;
   if(!i.use)lockout=false;
   return null;
  }
  if(lockout)return null;
  if(key!==holding){holding=key;age=0;tell('handle');}
  age=Math.min(key.hold,age+dt);p.reach=.27;
  if(age<key.hold)return null;
  holding=null;age=0;lockout=true;
  last={id:key.id,time:.26};
  return push(key.id,p);
 }
 function back(r){
  if(s.phase!=='exterior')return false;
  s.returned=true;s.suited=true;s.oxygen=Math.max(0,Math.min(100,r.oxygen??100));
  s.integrity=Math.max(0,Math.min(100,r.suit??100));s.backup=!mains();
  shift('closeOut');return true;
 }
 function rescue(){
  if(s.phase!=='exterior')return false;
  Object.assign(s,initial());outer.open=0;inner.open=1;interlock();tell('rescue');return true;
 }
 function aperture(d,want,dt,actors){
  if(want&&hasPressure(d))return false;
  stepDoor(d,want,dt,actors,.76,.87);
  s.inside=inner.open;s.outside=outer.open;
  if(d.motion.blocked&&!s.obstacle)tell('obstruction');
  s.obstacle=d.motion.blocked;
  return want?d.open===1:d.open===0;
 }
 function slice(p,dt,actors){
  if(last){last.time-=dt;if(last.time<=0)last=null;}
  const powered=on();
  if(powered!==hadPower){hadPower=powered;tell(powered?'online':'power');}
  interlock();
  if(s.phase==='exterior')return;
  if(s.phase==='rest'){
   if(s.suited&&p&&(!nearLock(p)||p.x>LOCK.inner+1.79||p.x>LOCK.inner+.15&&s.returned))stow();
   return;
  }
  if(s.suited&&s.p<79){
   s.oxygen=Math.max(0,s.oxygen-dt*100/420);
   if(s.oxygen<4&&(!powered||!['closeOut','fill','openIn'].includes(s.phase))){
    recover();s.backup=true;tell('low');
   }
  }
  if(!powered)return;
  s.time=Math.min(1e7,s.time+dt);
  const rate=s.backup?.69:1;
  switch(s.phase){
   case 'closeIn':
    if(p.x>LOCK.inner+.1){recover();break;}
    if(aperture(inner,false,dt*rate,actors))shift('seal');
    break;
   case 'seal':
    if(s.time>.84){
     if(!internal(p)||actors.some(a=>a!==p&&!a.hidden&&!a.suited&&internal(a))){tell('obstruction');recover();}
     else shift('vent');
    }
    break;
   case 'vent':
    s.p=Math.max(0,s.p-dt*rate*22.4);
    if(!s.p)shift('openOut');break;
   case 'openOut':
    if(aperture(outer,true,dt*rate,actors))shift('vacuum');
    break;
   case 'vacuum':
    if(p.x<LOCK.exit&&Math.abs(p.z)<LOCK.gate/2){
     if(!s.training&&!permitted()){tell('reject',{reason:'sealed'});recover();}
     else shift('exterior');
    }
    break;
   case 'closeOut':
    if(aperture(outer,false,dt*rate,actors))shift('fill');
    break;
   case 'fill':
    s.p=Math.min(LOCK.air,s.p+dt*rate*25);
    if(s.p===LOCK.air)shift('openIn');break;
   case 'openIn':
    if(aperture(inner,true,dt*rate,actors)){shift('rest');s.backup=false;}
    break;
  }
  interlock();
 }
 function step(p,dt,others=[]){
  if(!finite(dt,0,20))throw Error('Invalid pressure tick');
  const actors=[p,...others];
  for(let n=dt;n>1e-8;n-=.025)slice(p,Math.min(.025,n),actors);
  return s.phase==='exterior';
 }
 return {s,inner,outer,step,plan,push,operate,recover,back,rescue,on,playing,
  get handle(){return holding?.id??last?.id;},
  get progress(){return holding?age/holding.hold:last?last.time/.26:0;},
  get isolated(){return !s.inside&&s.phase!=='rest';},
  barriers:()=>[...doorSolids(inner),...doorSolids(outer)],
  checkpoint(){checkLock(s);return structuredClone(s);}
 };
}
