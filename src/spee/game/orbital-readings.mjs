// Navigation solution at the pilot station. Coordinates are ship-relative
// in the local tangent frame. The crew of a moving carrier reports velocity
// relative to the port, not relative to the rotating surface below.
import {V,add,mul,bound,norm,wrap,globalDirection,attitude} from './orbital-mechanics.mjs';
import {carrierAligned,readyToLatch} from './carrier-bay.mjs';
import {RADAR_SCALES} from './dropship-console.mjs';

export const ORBITAL_PAGES=Object.freeze({
 flight:['helm','height','gear','lights','destination','go','home','dock','check','launch','display','more'],
 more:['align','suspension','safe','warp','range','radio','watch','test','service','handling','instruments','flight']
});
export const ORBITAL_CRT=Object.freeze(['radar','vector','bay','systems','diagnostic','link']);
export const ORBITAL_FACES=Object.freeze(['front','nav','radar','machinery']);
const navigation=new Set(['manual','assist']);
const stage=['hull','thrust','gear','fuel','cargo','uplink'];
const yaw=a=>Math.atan2(a.x,a.z);
const polar=(delta,length)=>({x:-Math.sin(delta)*length,z:-Math.cos(delta)*length});
function manifest(s,site){
 const cargo=site?.cargo?.state??s.cargo,team=site?.state.crew??s.crew;
 const present=s.hasAPC&&!s.lostAPC&&!site?.state.abandoned;
 const locked=present&&(cargo?cargo.locked:!site);
 const state=present?(cargo?.phase??'transit'):s.lostAPC||site?.state.abandoned?'lost':'empty';
 const aboard=team.filter(m=>m.aboard!==false).length;
 return {present,locked,state,aboard,count:team.length,passengers:(s.crewSeats?.length??0)+(site?.state.post?.guests.length??0),
  ok:site?site.canDepart().ok:(!present||locked)&&aboard===team.length};
}
export function solution(f,s,d){
 const p=f.carrier,target=f.target,carrier=!!p&&(d.track==='port'||!target);
 let point=V(),distance=0,closing=0,angle=s.yaw,inclination=0;
 if(carrier){
  point=p.port;distance=p.rangeM;
  if(distance>.002){
   const relative=globalDirection(p.axes,p.relative);
   closing=(relative.x*point.x+relative.y*point.y+relative.z*point.z)/distance;
   const angles=attitude(point);inclination=angles.pitch;angle=angles.yaw;
  }else angle=yaw(p.axes.z);
 }else if(target){
  // Include curvature. A far-side landing site must plot below the
  // geometric horizon; a flat tangent would place it in the sky.
  const a=target.distanceM/f.body.radiusM,r=f.body.radiusM+(target.groundM??0);
  const x=r*Math.sin(a),y=r*Math.cos(a)-f.body.radiusM-f.altitudeM;
  distance=Math.hypot(x,y);angle=target.bearing;inclination=Math.atan2(y,x);
  point=V(Math.sin(angle)*x,y,Math.cos(angle)*x);
  if(f.velocity&&distance>.002){
   const v=f.velocity;
   closing=(v.x*point.x+v.y*point.y+v.z*point.z)/distance;
  }
 }
 const aligned=carrier&&carrierAligned(s,yaw(p.axes.z),attitude(p.axes.z).pitch);
 const known=carrier||!!target;
 const dock=aligned&&readyToLatch(p);
 return {carrier,point,known,aligned,dock,distance,angle,inclination,closing,
  dx:wrap(angle-s.yaw),dy:inclination-s.pitch,goal:carrier?'VESTA':target?'LZ':'—'};
}
function sweep(s,f,nav,d,hist){
 const reach=RADAR_SCALES[d.range]*bound(Math.max(320,2.4*f.heightM,nav.distance*1.12),320,35e6);
 const points=[];
 function marker(id,a,m,aim){
  if(!Number.isFinite(m)||m>reach&&!aim)return;
  points.push({id,...polar(a-s.yaw,Math.min(m/reach,1)),aim,far:m>reach});
 }
 if(s.main.systems.sensors>0){
  if(f.carrier)marker('VESTA',yaw(f.carrier.port),f.carrier.rangeM,nav.carrier);
  if(f.target)marker('LZ',f.target.bearing,f.target.distanceM,!nav.carrier);
  for(const p of hist)marker('LOG',p.bearing,p.distanceM,false);
 }
 return {reach,points};
}
const percentage=v=>bound(v/100,0,1);
export function orbitalReadings(f,s,d,spec,site,hist=[]){
 const v=s.main,sys=v.systems,m=manifest(s,site),gear=site?1:v.gear;
 const nav=solution(f,s,d),fuel=v.fuel/spec.tank;
 const raw=[v.hp>0&&!v.lost,v.engine>=15,sys.gear>=7,fuel>=(site?.14:.243),m.ok,sys.sensors>0&&d.radio&&d.instruments];
 const count=d.checking>0?6*(1-d.checking/2.4):d.checked?6:-1;
 const check=stage.map((id,i)=>({id,ok:raw[i],done:i<count&&raw[i],testing:count>=i&&count<i+1}));
 const air=f.air,weather=air.conditions??{},wind=weather.wind??V(air.windMps,0,0);
 const airspeed=f.velocity?norm(add(f.velocity,mul(wind,-1))):0;
 const display=ORBITAL_PAGES[d.page];
 const cue=v.lost?'crash':sys.gear<7||v.engine<15?'damage':
  s.thermal>.8?'heat':air.dynamicPressurePa>46000&&gear>.05?'gearLoad':fuel<.14?'fuel':
  !site&&f.heightM<125&&f.verticalMps<-.1?(gear<.98?'gearAlert':
  f.verticalMps< -3.1?'sink':f.groundSpeedMps>4?'drift':'green'):
  d.height!==null?'level':s.mode;
 const near=f.carrier?.rangeM<3200;
 const alert=['crash','damage','heat','gearLoad','fuel','gearAlert','sink'].includes(cue);
 const detail=display.slice();if(d.page==='flight')detail[4]=nav.carrier?'portCue':'padCue';
 return {state:d,modes:detail,observer:false,frequency:RADAR_SCALES[d.range],cue,alert,check,nav,
  sweep:sweep(s,f,nav,d,hist),cargo:m,wind,airspeed,gear,lights:v.lights,
  health:percentage(sys.hull),fuel,engine:[percentage(sys.port),percentage(sys.starboard)],sensors:percentage(sys.sensors),
  indicators:{helm:s.mode==='assist',height:d.height!==null,go:s.mode==='approach',dock:s.mode==='dock'||nav.dock,
   home:s.mode==='ascent',launch:s.mode==='undock',warp:s.warp!==0,portCue:near,padCue:f.target?.ok??false,
   check:d.checking>0||check.every(m=>m.done),suspension:d.brake,align:d.align&&navigation.has(s.mode),
   gear:gear>.97,lights:v.lights,watch:d.night,radio:d.radio}};
}
