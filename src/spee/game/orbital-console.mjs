// The forward bank stays in the same frame throughout the sortie. Avionics
// consume real seconds even when the trajectory advances several minutes.
import {bound,wrap} from './orbital-mechanics.mjs';
import {measureSurface} from './flight-corridor.mjs';
import {RADAR_SCALES,FLIGHT_PROFILES} from './dropship-console.mjs';
import {ORBITAL_PAGES,ORBITAL_CRT,ORBITAL_FACES,orbitalReadings,solution} from './orbital-readings.mjs';

const OK={ok:true},deny=reason=>({ok:false,reason});
const next=(list,from)=>list[(list.indexOf(from)+1)%list.length];
const toggle=['night','instruments','radio','checked','active','brake','align'];
const handle=['manual','assist'];
const span=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const index=(x,a,b)=>Number.isInteger(x)&&span(x,a,b);
const valid=x=>{if(!x)throw Error('Invalid orbital console');};
const snap=v=>bound(v,-1,1);
const blend=(x,y,n)=>x+(y-x)*n;
const step=(x,y,n)=>x+bound(y-x,-n,n);

// Public station settings that can travel with the aircraft. A temporary
// input, selected key or control target never crosses the handover.
export function copyStation(from){
 const defaults={profile:'service',trim:0,light:1,night:false,instruments:true,radio:true,range:0};
 for(const k of Object.keys(defaults))if(from?.[k]!==undefined)defaults[k]=from[k];
 return defaults;
}
function fresh(from){
 return {version:1,...copyStation(from),active:false,page:'flight',face:'front',cursor:0,tapped:0,arm:0,
  display:'radar',powerTest:0,checking:0,checked:false,stick:0,turn:0,thrust:0,
  height:null,track:'surface',align:false,brake:false,brief:null};
}
function verify(d){
 valid(d?.version===1&&Object.hasOwn(ORBITAL_PAGES,d.page)&&ORBITAL_FACES.includes(d.face));
 valid(ORBITAL_CRT.includes(d.display)&&FLIGHT_PROFILES.includes(d.profile));
 valid(toggle.every(k=>typeof d[k]==='boolean')&&index(d.cursor,0,11)&&index(d.tapped,0,11));
 valid(['port','surface'].includes(d.track)&&index(d.range,0,RADAR_SCALES.length-1));
 valid(index(d.trim,-4,4)&&span(d.light,.2,1.001)&&span(d.arm,0,1)&&span(d.powerTest,0,2)&&span(d.checking,0,2.4));
 valid(d.height===null||span(d.height,0,5000));
 valid(span(d.stick,-1,1)&&span(d.turn,-1,1)&&span(d.thrust,0,1));
 valid(d.brief===null||typeof d.brief==='string'&&d.brief.length<=32);
}
export function createOrbitalConsole({s,spec,getSite,observe,signal,command,places,from}){
 const d=s.cockpit??=fresh(from);
 verify(d);
 const available=()=>!s.orbitalCabin&&!s.traffic?.walk&&!getSite()?.cabin?.active&&!['transfer','fold','distress'].includes(s.mode)&&(s.mode!=='landed'||getSite()?.state.role==='ship');
 const visible=()=>d.active&&s.camera===1&&available();
 const manual=()=>handle.includes(s.mode);
 const close=()=>{d.active=false;d.face='front';};
 function read(f=observe()){
  const records=getSite()?[]:places().map(p=>measureSurface(f.body,f,p));
  return orbitalReadings(f,s,d,spec,getSite(),records);
 }
 function mode(){
  if(!available()||s.camera!==1)close();
  if(!manual()){d.align=d.brake=false;d.height=null;}
  if(s.mode!=='assist'||s.main.fuel<=0||s.main.engine<12)d.height=null;
 }
 function choose(key){
  switch(key){
   case 'flight':case 'more':d.page=key;d.cursor=0;break;
   case 'helm':return command(s.mode==='assist'?'manual':'assist');
   case 'height':{
    if(d.height!==null){d.height=null;break;}
    if(s.mode!=='assist')return deny('assistOnly');
    const f=observe();
    if(f.heightM<1||f.heightM>5000||Math.abs(f.verticalMps)>16||f.groundSpeedMps>120||!f.body.landable)return deny('holdLimit');
    d.height=f.heightM;d.trim=0;break;
   }
   case 'gear':case 'lights':case 'dock':case 'service':case 'warp':case 'safe':return command(key);
   case 'launch':return getSite()?command('launch','manual'):command('undock');
   case 'home':return command('return');
   case 'go':return command('approach');
   case 'destination':
    if(!s.target||getSite())return deny('target');
    d.track=d.track==='surface'?'port':'surface';d.display='vector';d.align=false;break;
   case 'check':d.checking=2.4;d.checked=false;d.display='diagnostic';break;
   case 'test':d.powerTest=1.6;break;
   case 'display':d.display=next(ORBITAL_CRT,d.display);break;
   case 'range':d.range=(d.range+1)%RADAR_SCALES.length;break;
   case 'watch':d.night=!d.night;break;
   case 'radio':case 'instruments':d[key]=!d[key];break;
   case 'handling':d.profile=next(FLIGHT_PROFILES,d.profile);break;
   case 'suspension':case 'align':
    if(!manual())return deny('manualOnly');
    if(key==='align'){
     if(s.main.systems.sensors<=0)return deny('damage');
     d.align=!d.align;d.display='vector';
    }else d.brake=!d.brake;
    break;
   default:return deny('unknown');
  }
  return OK;
 }
 function dispatch(arg){
  if(arg==='close'||arg==='toggle'&&visible()){close();return OK;}
  if(!available())return deny('seat');
  if(arg==='open'||arg==='toggle'){
   s.camera=1;d.active=true;d.face='front';return OK;
  }
  if(!visible())return deny('seat');
  if(arg?.face){
   if(!ORBITAL_FACES.includes(arg.face))return deny('unknown');
   d.face=d.face===arg.face?'front':arg.face;return OK;
  }
  if(arg==='less'||arg==='moreLight'){d.light=bound(d.light+(arg==='less'?-.2:.2),.2,1);return OK;}
  if(arg==='trimUp'||arg==='trimDown'){d.trim=bound(d.trim+(arg==='trimUp'?1:-1),-4,4);return OK;}
  if(arg==='range'||arg==='display')return choose(arg);
  if(arg?.cursor!==undefined){
   if(!index(arg.cursor,0,11))return deny('unknown');
   d.cursor=arg.cursor;return OK;
  }
  const i=arg==='press'?d.cursor:arg?.key;
  if(!index(i,0,11))return deny('unknown');
  d.cursor=d.tapped=i;d.face='front';d.arm=1;
  return choose(ORBITAL_PAGES[d.page][i]);
 }
 function update(dt,i){
  mode();
  d.arm=Math.max(0,d.arm-dt*3.1);d.powerTest=Math.max(0,d.powerTest-dt);
  if(d.checking>0){
   d.checking=Math.max(0,d.checking-dt);
   if(!d.checking){d.checked=true;signal(read().check.every(x=>x.ok)?'testPass':'testFail');}
  }
  const f=1-Math.exp(-dt*8),direct=manual();
  d.stick=blend(d.stick,snap(direct?i.forward||0:s.pitch*1.6),f);
  d.turn=blend(d.turn,snap(direct?i.side||0:s.roll),f);
  d.thrust=blend(d.thrust,bound(s.main.burn*1.36,0,1),f);
  if(!direct)return i;
  if(Math.abs(i.lift||0)>.035)d.height=null;
  if(d.align&&(Math.abs(wrap((i.yaw??s.yaw)-s.yaw))>.0001||Math.abs((i.pitch??s.pitch)-s.pitch)>.0001||
    i.turn||i.look||!s.main.systems.sensors))d.align=false;
  if(!d.align&&!d.brake)return i;
  const u={...i,brake:d.brake||i.brake};
  if(d.align){
   const f=observe(),nav=solution(f,s,d);
   // Final docking aims along the bay centreline instead of chasing a
   // sub-centimetre range vector as the capture tolerances are reached.
   const port=nav.carrier&&nav.distance<16;
   const yaw=port?Math.atan2(f.carrier.axes.z.x,f.carrier.axes.z.z):nav.angle;
   u.yaw=wrap(s.yaw+snap(wrap(yaw-s.yaw)/(.85*dt))*.85*dt);
   u.pitch=step(s.pitch,bound(port?0:nav.inclination,-1.52,1.52),.68*dt);
  }
  return u;
 }
 function receive(key){
  if(!d.radio)return;
  d.brief=key;
 }
 return {state:d,dispatch,close,update,read,mode,receive,atRear:false,get active(){return visible();},get available(){return available();}};
}
