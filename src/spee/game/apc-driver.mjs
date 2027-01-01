// M577 controls and crew relief. The driver is a member of s.crew and there
// is exactly one owner of seat zero, even across a saved handover.
import {axleReadings} from './apc-ground.mjs';
import {M577} from '../core/motor-pool.mjs';
import {at,planar,clamp,obstruction,wrap} from './patrol-chart.mjs';
import {nearStop,canPatch} from './patrol-motion.mjs';
import {occupant,seated} from './patrol-crew.mjs';

export const DRIVER_SWITCHES=Object.freeze(['ignition','park','low','traction','lights','wash','rear','hatch','display','relief','nav','go']);
const instruments=['tyres','engine','radio'];
const initial=()=>({version:1,selected:'ignition',page:'tyres',low:false,traction:true,isolated:false,soil:0,wash:0,rear:false,
 lockerOpen:false,locker:0,pilot:null,relay:null});
const finite=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max;

export function createApcDriver({s,chart,field,spec,deck,obstacle,signal}){
 const unit=s.apc?'apc':'main',q=spec(unit),v=s[unit];
 if(q?.shape!=='apc')return null;
 const d=s.apcDrive??=initial(),cabin=deck.cabs[unit],path=unit==='main'?'path':'apcPath';
 // Older patrol saves left seat 3 over the hatch. Keep the saved station
 // assignment and use its current physical mount on the first frame.
 if(seated(s.seat,unit)&&s.seat.index===2&&!s.transfer&&s.player.local?.z===-.55)s.player.local.z=cabin.seats[2].z;
 if(seated(s.transfer?.to,unit)&&s.transfer.to.index===2&&s.transfer.path.at(-1).z===-.55)s.transfer.path.at(-1).z=cabin.seats[2].z;
 const aboard=()=>seated(s.seat,unit)&&!s.transfer;
 const driver=()=>aboard()&&s.seat.index===0;
 const pilot=()=>s.crew.find(m=>m.id===d.pilot?.id);
 const place=i=>Number.isInteger(i)&&i>0&&i<q.seats.length;
 if(d.locker===undefined&&d.lockerOpen===undefined){d.locker=0;d.lockerOpen=false;}
 const occupied=occupant(s,unit,0),handoff=d.relay;
 function validHandoff(r){
  if(!finite(r.elapsed,1.3)||!['relief','take'].includes(r.dir)||!place(r.passenger)||!seated(s.seat,unit)||s[path])return false;
  const stepping=s.transfer;
  if(stepping&&(stepping.kind!=='seat'||stepping.unit!==unit||r.elapsed!==0))return false;
  if(r.dir==='relief'){
   if(d.pilot||stepping&&s.seat.index!==0||!stepping&&s.seat.index===0)return false;
   const destination=stepping?.to.index??s.seat.index;
   return (destination===-1||q.seats[destination]?.role==='passenger')&&
    s.crew.some(m=>m.id===r.id&&seated(m.mount,unit)&&m.mount.index===r.passenger);
  }
  return d.pilot?.id===r.id&&!occupant(s,unit,r.passenger)&&
   (!stepping||stepping.to.index===-1&&s.seat.index===r.passenger);
 }
 if(d.version!==1||!DRIVER_SWITCHES.includes(d.selected)||!instruments.includes(d.page)||
    ['low','traction','isolated','rear','lockerOpen'].some(k=>typeof d[k]!=='boolean')||!finite(d.locker,1)||!finite(d.soil,1)||!finite(d.wash,2)||
    (d.pilot!==null?(!pilot()||pilot()!==occupied||!place(d.pilot.previous)):!!occupied)||
    handoff!==null&&!validHandoff(handoff))
  throw Error('Invalid APC driver state');

 function freeSeat(favourite){
  const free=i=>!occupant(s,unit,i)&&(!seated(s.seat,unit)||s.seat.index!==i);
  if(place(favourite)&&free(favourite))return favourite;
  return q.seats.findIndex((a,i)=>a.role==='passenger'&&free(i));
 }
 function relieve(){
  if(!aboard())return 'seat';
  if(d.relay||s[path]||s.order==='rally')return 'busy';
  if(!nearStop(v))return 'stop';
  if(d.pilot){
   let passenger=freeSeat(d.pilot.previous);
   // All benches occupied. Step into the aisle to free our own place first.
   if(passenger<0){
    if(q.seats[s.seat.index]?.role!=='passenger')return 'capacity';
    passenger=s.seat.index;
    const why=deck.enter('seat',unit,-1);if(why)return why;
   }
   d.relay={dir:'take',id:d.pilot.id,passenger,elapsed:0};
  }else{
   if(!driver())return 'driver';
   const list=s.crew.filter(m=>seated(m.mount,unit)&&m.mount.index>0&&m.hp>0&&!m.down&&!m.dest);
   const m=list.find(m=>m.id==='zielinski')??list[0];
   if(!m)return 'reliefCrew';
   const index=freeSeat(); // -1 is the aisle until the other driver frees their seat.
   const why=deck.enter('seat',unit,index);if(why)return why;
   d.relay={dir:'relief',id:m.id,passenger:m.mount.index,elapsed:0};
  }
  v.on=false;v.helm='assist';signal('relay');
  return null;
 }
 function dispatch(a,command){
  if(!aboard())return 'seat';
  const id=typeof a==='string'?a:a?.id;
  if(!DRIVER_SWITCHES.includes(id))return 'unknown';
  if(!driver()&&(!d.pilot||!['relief','nav','go','park','lights','hatch'].includes(id)))return 'driver';
  d.selected=id;if(a?.select)return null;
  switch(id){
   case 'ignition':
    if(v.lost||!v.fuel||v.engine<=8)return 'power';
    if(v.on&&(!nearStop(v)||s[path]))return 'stop';
    v.on=!v.on;d.isolated=!v.on;return null;
   case 'low':
    if(Math.abs(v.speed)>6.5||s[path])return 'slowGear';
    d.low=!d.low;return null;
   case 'traction':d.traction=!d.traction;return null;
   case 'park':return command('brake');
   case 'lights':return command('lights');
   case 'hatch':return command('door');
   case 'rear':d.rear=!d.rear;return null;
   case 'wash':d.wash=1.65;return null;
   case 'display':d.page=instruments[(instruments.indexOf(d.page)+1)%instruments.length];return null;
   case 'relief':return relieve();
   case 'nav':{
    const pads=chart.landPads,next=(pads.findIndex(b=>b.id===s.waypoint)+1)%pads.length;
    return command('destination',pads[next].id);
   }
   case 'go':return command(s[path]?'brake':'go');
  }
 }
 // Same coordinates as the seated eye, the sliding leaf and the service cabinet.
 function cabinFocus(){
  if(!aboard()||s.seat.index!==-1||d.relay)return null;
  const {x,z,yaw}=s.player.local,pitch=s.player.pitch;
  if(pitch>.49&&Math.hypot(x,z+.68)<.93)return 'turret';
  if(x>.19||Math.sin(yaw)>-.55||Math.abs(pitch)>.98)return null;
  const plane=z+Math.cos(yaw)*(x+1.04)/-Math.sin(yaw);
  if(plane>1.09&&plane<2.22&&z>.82){
   if(!d.lockerOpen)return 'locker';
   if(pitch>-.47&&canPatch(v,q))return 'patch';
   return 'closeLocker';
  }
  if(Math.abs(plane-.22)<.67&&Math.abs(z-.22)<.88)return v.doorOpen?'disembark':'openHatch';
  if(Math.abs(plane+1.58)<1.07&&z<-.44)return 'post';
  return null;
 }
 function useCabin(command){
  switch(cabinFocus()){
   case 'turret':return command('seat',1);
   case 'post':return command('seat',2);
   case 'disembark':return v.door>.89?command('leave'):'busy';
   case 'openHatch':return command('door');
   case 'locker':case 'closeLocker':
    if(!nearStop(v))return 'stop';
    d.lockerOpen=!d.lockerOpen;return null;
   case 'patch':
    if(d.locker<.92)return 'busy';
    return command('patch');
   default:return command('seat',0);
  }
 }
 function update(dt){
  if(!aboard()||s.seat.index!==-1||!nearStop(v))d.lockerOpen=false;
  d.locker=clamp(d.locker+(d.lockerOpen?1:-1)*dt*2,0,1);
  if(d.relay&&!s.transfer){
   const r=d.relay,m=s.crew.find(m=>m.id===r.id);r.elapsed+=dt;
   if(r.elapsed>=1.3){
    d.relay=null;
    if(r.dir==='relief'){
     m.mount.index=0;d.isolated=false;d.pilot={id:m.id,previous:r.passenger};signal('copilot',{id:m.id});
     if(s.seat.index===-1){
      const why=deck.enter('seat',unit,r.passenger);if(why)signal(why);
     }
    }else{
     m.mount.index=r.passenger;d.pilot=null;
     const why=deck.enter('seat',unit,0);if(why)signal(why);
    }
   }
  }
  const moving=Math.min(1,Math.abs(v.speed)/12);
  d.soil=clamp(d.soil+dt*moving*(v.wet?.14:.0018)-dt*(d.wash>.16?.91:0),0,1);
  d.wash=Math.max(0,d.wash-dt);
  if(d.pilot&&(pilot().down||pilot().hp<=0)&&s[path]){
   s[path]=null;v.helm='assist';v.on=false;signal('reliefCrew');
  }
 }
 function riderSeat(m){
  const r=d.relay;
  if(!r||m.id!==r.id||s.transfer)return null;
  const a=cabin.seats[r.passenger],b=cabin.seats[0],t=r.dir==='relief'?r.elapsed/1.3:1-r.elapsed/1.3;
  const k=t*t*(3-2*t);
  return {x:a.x+(b.x-a.x)*k-.44*Math.sin(k*Math.PI),z:a.z+(b.z-a.z)*k,yaw:a.yaw*(1-k)};
 }
 function clearance(direction){
  const nose=direction>0?4.05:2.86;
  for(let d=.5;d<=12;d+=.5){
   for(const x of [-1.22,0,1.22]){
    const p=at(v,x,.2,(nose+d)*direction);
    if(Math.max(Math.abs(p.x),Math.abs(p.z))>chart.R||obstruction(chart.boxes,p,.46,q.size[1])||obstacle(v,p,.46))return d;
   }
  }
  return null;
 }
 function read(){
  const target=chart.byId(s.waypoint),signal=v.systems.sensors>=8&&!v.lost&&!field?.instrumentRig.disrupted(v);
  const a=axleReadings(v,chart),reverse=v.speed<-.26;
  const selected=d.selected,name=pilot()?.name??null;
  return {...a,selected,pilot:name,page:d.page,lights:v.lights&&!v.lost,door:v.door,doorOpen:v.doorOpen,
   park:s.brake,ignition:v.on,low:d.low,tractionOn:d.traction,rear:reverse||d.rear,wash:d.wash,soil:d.soil,
   speed:v.speed,gear:s.brake?'P':reverse?'R':d.low?'L':'D',slip:v.slip,turn:v.turn,steer:v.steer,accel:v.accel,
   sensors:signal,front:signal?clearance(1):null,back:signal?clearance(-1):null,
   heading:Math.round(v.yaw*180/Math.PI%360+360)%360,automatic:!!s[path],route:s[path]??[],target,range:planar(v,target),
   bearing:wrap(Math.atan2(target.x-v.x,target.z-v.z)-v.yaw),fuel:v.fuel,tank:q.tank,burn:v.burn,hp:v.hp,max:q===M577?300:q.hull,
   systems:{...v.systems},engine:v.engine,lightsOn:v.lights,rounds:v.rounds,kits:v.kits,belts:v.belts,
   locker:d.locker,freight:s.shipments.filter(c=>c.location===unit).length,weather:s.weather,world:s.world};
 }
 return {unit,state:d,read,update,dispatch,relieve,riderSeat,cabinFocus,useCabin,
  get active(){return driver();},get aboard(){return aboard();},get pilot(){return pilot()??null;},get busy(){return !!d.relay;}};
}
