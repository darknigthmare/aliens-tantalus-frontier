// Free patrol M577 turret stations. Rest pivots and muzzle centres are in
// the supplied m577.glb frame. Travel, cooling and assisted sight are game tuning.
import {rayDistance} from './site.mjs';
import {clamp,distance,wrap} from './patrol-chart.mjs';
export const APC_MOUNTS=Object.freeze({
 roof:Object.freeze({x:0,y:2,z:-1.9,h:.45,hinge:.70,tip:1.67,width:.19,min:-.103,max:.8,limit:Math.PI,
  gap:.17,heat:9,damage:28,plate:52,reach:180,kick:.074}),
 nose:Object.freeze({x:-.86,y:.9,z:3.6,h:.38,hinge:.212,tip:.574,width:.11,min:-.32,max:.54,limit:1.23,
  gap:.11,heat:7,damage:16,plate:32,reach:118,kick:.041})
});
const other=id=>id==='roof'?'nose':'roof';
const fovs=Object.freeze({1:62,2:33.45,4:17.1});
const valid=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const add=(p,v,t=1)=>({x:p.x+t*v.x,y:p.y+t*v.y,z:p.z+t*v.z});
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const normal=(a,b)=>{
 const d=distance(a,b)||1;
 return {x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d};
};
function rotate(v,x,y,z){
 // YXZ rotation order of the carrier model, including suspension roll and pitch.
 const a=Math.sin(v.roll),b=Math.cos(v.roll),c=Math.sin(v.pitch),d=Math.cos(v.pitch);
 const e=Math.sin(v.yaw),f=Math.cos(v.yaw),X=b*x-a*y,Y=b*y+a*x,Z=c*Y+d*z;
 return {x:f*X+e*Z,y:d*Y-c*z,z:f*Z-e*X};
}
export function turretFrame(v,id,barrel=0){
 const m=APC_MOUNTS[id],c=Math.cos(v.gun),s=Math.sin(v.gun),e=Math.sin(v.aim),h=Math.cos(v.aim);
 const eye=add(v,rotate(v,m.x+m.hinge*s,m.y+m.h,m.z+m.hinge*c));
 const direction=rotate(v,s*h,e,c*h),up=rotate(v,-s*e,h,-c*e),left=rotate(v,c,0,-s);
 const center=add(eye,direction,m.tip-m.hinge);
 return {eye,direction,left,up,from:add(center,left,barrel? -m.width:m.width)};
}
function floorHit(chart,origin,dir,max){
 let stop=rayDistance(chart.site,[origin.x,origin.y,origin.z],[dir.x,dir.y,dir.z],max);
 const inside=t=>origin.y+dir.y*t<=chart.ground(origin.x+dir.x*t,origin.z+dir.z*t);
 if(inside(0))return 0;
 for(let a=0;a<stop;a+=1.3){
  let b=Math.min(stop,a+1.3);
  if(!inside(b))continue;
  for(let i=0;i<8;i++){
   const t=(a+b)*.5;
   if(inside(t))b=t;else a=t;
  }
  return b;
 }
 return stop;
}
function screens(p,a,dir,range,r){
 const side=sub(p,a),d=dot(side,dir);
 return d>-.05&&d<range&&dot(side,side)-d*d<r*r;
}
const initial=()=>({version:1,station:'roof',other:{yaw:0,aim:0},zoom:1,safety:false,assist:true,
 next:{roof:0,nose:0},shift:0,confirm:0});
export function createApcTurret({s,chart,field,drive,emit}){
 if(!drive)return null;
 const unit=drive.unit,v=s[unit],d=s.apcGunnery??=initial(),idle=APC_MOUNTS[other(d.station)];
 if(d.version!==1||!['roof','nose'].includes(d.station)||![1,2,4].includes(d.zoom)||
   !valid(d.other?.yaw,-idle.limit,idle.limit)||!valid(d.other?.aim,idle.min,idle.max)||
   ![0,1].includes(d.next?.roof)||![0,1].includes(d.next?.nose)||
   typeof d.safety!=='boolean'||typeof d.assist!=='boolean'||!valid(d.shift,0,.38)||!valid(d.confirm,0,.4))
  throw Error('Invalid APC turret state');
 const active=()=>drive.aboard&&s.seat.index===1&&!drive.busy;
 const mount=()=>APC_MOUNTS[d.station];
 const sensors=()=>v.systems.sensors>=8&&!v.lost&&!field?.instrumentRig.disrupted(v);
 function command(id){
  if(!active())return 'seat';
  if(v.lost)return 'lost';
  switch(id){
   case 'select':{
    if(d.shift>0||v.reload)return 'busy';
    const old=mount(),current={yaw:clamp(wrap(v.gun),-old.limit,old.limit),aim:clamp(v.aim,old.min,old.max)};
    d.station=other(d.station);d.shift=.38;d.confirm=0;
    v.gun=d.other.yaw;v.aim=d.other.aim;d.other=current;return null;
   }
   case 'zoom':d.zoom=d.zoom===4?1:d.zoom*2;return null;
   case 'safe':d.safety=!d.safety;return null;
   case 'assist':d.assist=!d.assist;return null;
   default:return 'unknown';
  }
 }
 // The optical display and the actual trigger use a single sight solution.
 // A direct shot can still hit after a sensor failure. No lock behind cover.
 function solve(){
  const m=mount(),barrel=d.next[d.station],pose=turretFrame(v,d.station,barrel),{eye,from,direction,left,up}=pose;
  const online=sensors(),assist=d.assist&&online;
  let best=Infinity,chosen=null;
  function candidate(entity,kind,height,radius){
   if(entity.hp<=0)return;
   const body={x:entity.x,y:entity.y+height,z:entity.z},delta=sub(body,eye);
   const along=dot(delta,direction);
   if(along<.5||along>m.reach)return;
   const x=-dot(delta,left)/along,y=-dot(delta,up)/along;
   const angle=Math.hypot(x,y),size=radius/along;
   if(angle>size+(assist?.108*Math.sqrt(v.systems.sensors/100)/Math.sqrt(d.zoom):0))return;
   const score=angle+along*.00006;
   if(score>=best)return;
   const dist=distance(from,body);
   if(floorHit(chart,from,normal(from,body),dist)<dist-.02||
    floorHit(chart,eye,normal(eye,body),distance(eye,body))<distance(eye,body)-.02)return;
   best=score;chosen={entity,kind,body,x,y,dist};
  }
  if(s.drill)for(const drone of s.drones)candidate(drone,'drone',Math.cos(s.time*3)*.075,.62);
  for(const plate of field?.enemies??[])if(plate.range)candidate(plate,'plate',1.27,.33);
  else if(field.site?.planetary&&plate.post&&!plate.hidden&&!plate.gone)candidate(plate,'wildlife',plate.mid-plate.y,.54);
  const dir=chosen?normal(from,chosen.body):direction;
  const range=chosen?.dist??floorHit(chart,from,dir,m.reach),end=chosen?.body??add(from,dir,range);
  const friend=s.crew.find(m=>!m.aboard&&screens({...m,y:m.y+(m.down?.35:1.03)},from,dir,range,.82));
  let blocked=!!friend;
  if(!blocked&&unit==='apc'&&!s.main.lost&&!s.main.airborne){
   const ship=s.main;
   for(const z of [-8,-4,0,4,8]){
    if(screens({x:ship.x+Math.sin(ship.yaw)*z,y:ship.y+2.94,z:ship.z+Math.cos(ship.yaw)*z},from,dir,range,3.54)){blocked=true;break;}
   }
  }
  return {...pose,barrel,online,assist,chosen,range,end,blocked,wall:!chosen&&range<m.reach-.005};
 }
 function read(){
  const r=solve(),m=mount();
  const flag=v.lost?'lost':d.safety?'safe':d.shift?'select':v.reload?'reload':v.jam?'jam':!v.rounds?'empty':
   r.blocked?'friendly':!r.online?'blind':d.confirm?'hit':r.chosen?'lock':'';
  return {station:d.station,barrel:r.barrel,eye:r.eye,direction:r.direction,up:r.up,fov:fovs[d.zoom],
   online:r.online,assist:r.assist,safety:d.safety,zoom:d.zoom,flag,range:r.online&&(r.wall||r.chosen)?r.range:null,
   offset:r.online&&r.chosen?{x:r.chosen.x,y:r.chosen.y}:null,kind:r.online?r.chosen?.kind:null,
   ready:!v.lost&&!d.safety&&!d.shift&&!v.reload&&!v.jam&&v.rounds>0&&!v.cool&&!r.blocked,
   yaw:v.gun,aim:v.aim,limit:m.limit,rounds:v.rounds,belts:v.belts,heat:v.heat,reload:v.reload};
 }
 function tick(dt,input){
  d.shift=Math.max(0,d.shift-dt);d.confirm=Math.max(0,d.confirm-dt);
  if(!active()||d.shift||v.lost)return;
  const m=mount(),sensitivity=Math.pow(d.zoom,-.87);
  const yaw=v.gun+((input.lookX??0)+(input.side??0)*dt*1.1)*sensitivity;
  v.gun=d.station==='roof'?wrap(yaw):clamp(yaw,-m.limit,m.limit);
  v.aim=clamp(v.aim+((input.lookY??0)+(input.vertical??0)*dt*.6)*sensitivity,m.min,m.max);
  if(!input.fire||d.safety||v.cool||v.jam||v.reload||s.launch||s.checks||chart.isHome(v))return;
  if(!v.rounds){if(v.belts)v.reload=2.3;return;}
  const r=solve();
  if(r.blocked)return;
  v.firing=.095;v.cool=m.gap;v.rounds--;v.heat=Math.min(100,v.heat+m.heat);v.jam=v.heat>=95;s.shots++;
  d.next[d.station]=1-r.barrel;
  if(r.chosen){
   const {entity,kind}=r.chosen;
   if(kind==='drone'){
    entity.hp=Math.max(0,entity.hp-m.damage);if(!entity.hp)s.exercises++;
   }else if(kind==='wildlife'&&field.site.planetary)field.postCombat.strike(entity,m.plate,'vehicle','impact');
   else field.strikePlate(entity.range.index,m.plate);
   d.confirm=.26;s.hits++;
  }
  // Fire events never pass through the two-second duplicate filter for radio messages.
  emit({key:'mountShot',unit,t:s.time,turret:d.station,barrel:r.barrel,from:r.from,end:r.end,hit:!!r.chosen,
   wall:r.wall,kind:r.chosen?.kind??'surface',targetId:r.chosen?.entity.id??null});
 }
 function pose(id){
  return id===d.station?{yaw:v.gun,aim:v.aim,kick:v.firing/.095,barrel:1-d.next[id]}:{...d.other,kick:0,barrel:0};
 }
 const optics=()=>({...turretFrame(v,d.station),fov:fovs[d.zoom]});
 return {get active(){return active();},unit,state:d,read,optics,pose,command,tick};
}
