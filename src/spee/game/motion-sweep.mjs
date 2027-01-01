// M314. A return is a measurement of velocity, never an entity marker.
// Every mechanical return has a visible counterpart on the same transform.
import {FIELD_GEAR_LIMITS as LIMITS,scanMotionTracker} from '../core/field-gear.mjs';
import {physicalPoint} from './wells.mjs';
import {rayDistance} from './site.mjs';
import {latchPoint} from './bulkheads.mjs';

const {sin,cos,hypot}=Math;
const forward=(yaw,x,z)=>x*sin(yaw)+z*cos(yaw);
const across=(yaw,x,z)=>z*sin(yaw)-x*cos(yaw);
const velocity=p=>hypot(p.vx??0,p.vy??0,p.vz??0);
const onFloor=(site,p)=>site.ground?.(p.x,p.z)??0;
const point=p=>[p.x,p.y??0,p.z];
const sameDeck=(site,a,b)=>!site.deckAt||site.deckAt(a.x)===site.deckAt(b.x);

export function stormStrength(site,time,weather){
 if(!weather)return 0;
 const threshold=site.indoor?.76:.38;
 const k=(sin(time*.49+1)-threshold)/(1-threshold);
 return k<=0?0:Math.min(1,.23+.69*k);
}

function equipment(site){
 const gear=[];
 for(const [i,p] of (site.vents??[]).entries()){
  if(i%3!==0)continue;
  const h=site.rooms?.find(m=>m.id===p.room)?.tall??site.height;
  if(!Number.isFinite(h))continue;
  gear.push({kind:'fan',x:p.x,y:h-.158,z:p.z,angle:0,phase:(i*1.713+.8)%9,speed:0});
 }
 for(const [i,p] of (site.props??[]).filter(p=>p.kind==='pipes').entries()){
  // Outlet centred just beyond the existing red valve.
  const a=p.yaw??0,dx=sin(a),dz=cos(a),x=p.x-.1*dz+.24*dx,z=p.z+.1*dx+.24*dz;
  const y=(p.y??0)+1.2;
  for(const kind of ['mist','drop']){
   gear.push({kind,base:{x,y,z},dx,dz,x,y,z,phase:(i*4.25+.23)%11,age:0,speed:0});
  }
 }
 if(site.zeroG||site.devices?.some(q=>q.kind==='gravity')){
  for(const [i,m] of (site.rooms??[]).entries()){
   if(i%4||m.open||!Number.isFinite(m.x+m.z))continue;
   const y=onFloor(site,m)+Math.min(2.42,(m.tall??site.height)-.81);
   gear.push({kind:'flotsam',x:m.x,y,z:m.z,base:{x:m.x,y,z:m.z},phase:i*.7,angle:0,speed:0});
  }
 }
 return gear;
}

// Time is the operation clock, also on a resumed mission. No per-frame
// random dice, no contacts saved in a checkpoint and no stale position trail.
export function createMotionSweep({site,player,gun,enemies=[],mates=[],civilians=[],pools=[],
 time,range=()=>30,air=()=>true,emi=()=>0,emit=()=>{}}){
 const gear=equipment(site),leaves=site.doors.map(d=>({d,p:latchPoint(d,1,1),speed:0}));
 function step(dt=0){
  const t=time();
  for(const m of gear){
   const b=m.base;
   if(m.kind==='fan'){
    // A rotating tip crosses the receiver even when its hub is stationary.
    const u=(t+m.phase)%9;
    const omega=air()&&u<3?Math.min(1,u*2,(3-u)*2)*7.4:0;
    m.speed=.38*omega;m.angle=(m.angle+dt*omega)%(Math.PI*2);
   }else if(m.kind==='flotsam'){
    if(site.zeroG){
     const u=t*.59+m.phase;
     m.x=b.x+1.23*sin(u);m.y=b.y+.32*sin(u*1.5);m.z=b.z+.77*cos(u);
     m.speed=.59*hypot(1.23*cos(u),.48*cos(u*1.5),-.77*sin(u));m.angle=u;
     m.fall=0;
    }else{
     const y=onFloor(site,m)+.04;
     m.fall=(m.fall??0)+9.81*dt;m.y=Math.max(y,m.y-dt*m.fall);
     m.speed=m.y>y?m.fall:0;
    }
   }else{
    const mist=m.kind==='mist',u=(t+m.phase+(mist?0:6.25))%11,prev=m.speed;
    const height=b.y-onFloor(site,b);
    m.speed=0;
    if(mist){
     if(u<.88&&!site.airless&&!site.underwater){
      m.age=u;m.x=b.x+m.dx*u*1.1;m.z=b.z+m.dz*u*1.1;m.y=b.y+.35*u*u;m.speed=hypot(1.1,.7*u);
     }
    }else if(u<.72&&height>4.905*u*u&&!site.zeroG&&!site.underwater&&!site.airless){
     m.age=u;m.x=b.x+m.dx*.25*u;m.z=b.z+m.dz*.25*u;m.y=b.y-4.905*u*u;m.speed=hypot(.25,9.81*u);
    }
    if(dt&&sameDeck(site,player,b)&&hypot(player.x-b.x,player.z-b.z)<9&&
       (mist?(!prev||!m.sampled)&&m.speed:prev&&!m.speed))emit('fixtureSound',{mist,x:b.x,z:b.z});
    if(dt)m.sampled=true;
   }
  }
  for(const leaf of leaves){
   const prev=leaf.p,p=latchPoint(leaf.d,1,1);
   leaf.p=p;leaf.speed=dt>0?hypot(prev.x-p.x,prev.z-p.z)/dt:0;
  }
 }
 step();

 function read(){
  const raw=physicalPoint(site,player),yaw=player.yaw??0,R=range(),occluded=R*(2/3);
  const charge=gun.trackerCharge,interference=emi(),jammed=interference>=.75;
  const candidates=[],deltas=[];
  function measure(o,speed){
   if(!(speed>LIMITS.trackerMinSpeed))return;
   const w=physicalPoint(site,o),x=w.x-raw.x,y=w.y-raw.y,z=w.z-raw.z;
   const d=hypot(x,y,z);
   if(d>R||forward(yaw,x,z)<-.0001)return;
   if(d>occluded&&site.indoor){
    if(!sameDeck(site,player,o))return;
    const origin=[player.x,(player.y??0)+1.29,player.z],h=Math.max(.35,y+1.02)-1.29,l=hypot(x,h,z);
    if(l>.1&&rayDistance(site,origin,[x/l,h/l,z/l],l)<l-.08)return;
   }
   candidates.push({id:String(deltas.length),position:point(w),speed});
   deltas.push({x,z});
  }
  if(charge>0&&!jammed){
   for(const a of [enemies,mates,civilians])for(const e of a){
    if(e.hp>0&&!e.hidden&&!e.gone&&!e.aboard&&!e.safe)measure(e,e.trackerSpeed);
   }
   for(const m of gear)measure(m,m.speed);
   for(const q of leaves)measure(q.p,q.speed);
   for(const q of pools)if(q.float)measure(q,velocity(q));
  }
  const result=scanMotionTracker(point(raw),candidates,{rangeM:R,empInterference:interference});
  const contacts=result.contacts.map(c=>({...deltas[Number(c.id)],d:Math.min(result.rangeM,c.distanceM)}));
  const n=contacts[0],azimuth=n?Math.atan2(across(yaw,n.x,n.z),forward(yaw,n.x,n.z)):null;
  const bearing=!n?null:Math.abs(azimuth)<.255?'center':azimuth<0?'left':'right';
  // Under partial interference the direction and cadence survive, the
  // numeric distance is suppressed. A full interruption loses all returns.
  return {rangeM:result.rangeM,contacts,charge,interference,jammed,bearing,
   nearestM:interference?null:result.nearestM,pingIntervalMs:result.pingIntervalMs};
 }
 return {gear,read,step};
}
