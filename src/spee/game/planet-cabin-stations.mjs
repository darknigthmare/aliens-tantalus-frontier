// The planet provides targets, radio terrain and orders. The dashboard, wheel
// gauges, helmet optics, health display and interlocks are the patrol stations.
import {createApcDriver} from './apc-driver.mjs';
import {createCommandPost,POST_PAGES} from './apc-command.mjs';
import {fieldPatch,nearStop} from './patrol-motion.mjs';
import {at,clamp} from './patrol-chart.mjs';
const orders={follow:'crewFollow',hold:'crewHold',cover:'crewCover',sweep:'crewSweep',rally:'crewAPC',evac:'crewRepair'};
export const PLANET_SWITCHES=Object.freeze(['ignition','park','low','traction','lights','wash','rear','hatch','display','nav']);
export function planetStations({s,chart,field,spec,deck,motors,body,team,signal,emit,ride}){
 if(!s.apc)return null;
 const v=s.apc;
 const pads=()=>{
  const home=at(s.main,0,.014925,9),waypoint={...home,id:'home',fr:'Soute',en:'Bay'};
  const points=s.survey.beacons.map((b,i)=>({...b,id:'beacon-'+i,fr:'Balise '+(i+1),en:'Beacon '+(i+1)}));
  return [waypoint,...points];
 };
 // Unknown or recovered beacons fall back to the physical loading marks.
 const radioSite=Object.create(chart.site,{boxes:{get:()=>motors.sightBoxes}});
 const terrain=Object.create(chart,{
  site:{value:radioSite},env:{value:'surface'},probes:{get:()=>s.survey.beacons},
  landPads:{get:pads},byId:{value:id=>{const a=pads();return a.find(p=>p.id===id)??a[0];}}
 });
 const bus=Object.create(s,{
  weather:{value:clamp(body.pressurePa/101325*.39,0,1.35)},world:{value:body.name??body.id},
  surveyed:{get:()=>s.survey.samples},waypoint:{get:()=>ride.target},
  brake:{get:()=>ride.park},apcDrive:{get:()=>s.apcDrive,set:v=>s.apcDrive=v},
  commandPost:{get:()=>s.commandPost,set:v=>s.commandPost=v}
 });
 const driver=createApcDriver({s:bus,chart:terrain,field,spec,deck,obstacle:motors.obstacle,signal});
 if(driver.busy||driver.pilot)throw Error('Invalid planetary driver');
 const post=createCommandPost({s:bus,chart:terrain,field,deck,spec,emit,surface:true,
  role:()=>s.seat?.unit==='apc'&&s.seat.index===2?'commander':'observer'});
 const next=(a,k,n=1)=>a[(a.indexOf(k)+n+a.length)%a.length];
 const log=(kind,id,order,reason='')=>{
  const history=post.state.history;
  history.push({kind,id,t:s.time,order,reason});if(history.length>24)history.shift();
 };
 function command(id){
  if(!post?.active)return 'seat';
  const p=post.state;
  if(/^cabFeed:[0-3]$/.test(id)){
   const who=s.crew[Number(id.at(-1))]?.id;
   if(!who)return 'crew';
   const same=p.selected===who;
   if(!same){post.dispatch({op:'select',id:who});p.focus=false;}
   s.team.selected=who;
   return post.dispatch({op:'focus'});
  }
  if(id==='cabPage')return post.dispatch({op:'page',page:next(POST_PAGES,p.page)});
  if(id==='cabView')return post.dispatch({op:'focus'});
  if(id==='cabMember'){
   const key=next([null,...s.crew.map(m=>m.id)],p.selected);
   if(s.team)s.team.selected=key;
   return post.dispatch({op:'select',id:key});
  }
  if(id==='cabOrder')return post.dispatch({op:'order',order:next(Object.keys(orders),p.order)});
  if(id!=='cabSend')return 'unknown';
  if(!team||!s.crew.length)return 'crew';
  const picked=s.crew.filter(m=>(p.selected===null||p.selected===m.id)&&!m.down);
  if(!picked.length||!picked.every(m=>post.link(m).online)){
   log('nack',p.selected,p.order,'link');return 'link';
  }
  const action=orders[p.order];
  const before=s.team.selected;s.team.selected=p.selected;
  const why=team.locked(action)??team.command(action).reason;
  s.team.selected=before;
  if(why){log('nack',p.selected,p.order,why);return why;}
  for(const m of picked)if(p.order!=='evac'||m.order==='evac'){
   log('ack',m.id,p.order);
   const c=p.channels.find(c=>c.id===m.id);c.pending=p.order;
  }
  emit({key:'order',order:p.order,source:'apc'});
  return null;
 }
 function drive(id){
  if(!driver.active)return 'seat';
  const d=driver.state;
  if(id==='cabNext'||id==='cabPrevious'){
   return driver.dispatch({id:next(PLANET_SWITCHES,d.selected,id==='cabNext'?1:-1),select:true});
  }
  const key=id==='cabSwitch'?d.selected:id.slice(9);
  if(!PLANET_SWITCHES.includes(key))return 'unknown';
  return driver.dispatch(key,(action,arg)=>{
   switch(action){
    case 'lights':v.lights=!v.lights;return null;
    case 'brake':ride.park=!ride.park;return null;
    case 'door':
     if(!nearStop(v))return 'halt';
     ride.hatch=!ride.hatch;v.doorOpen=ride.hatch;return null;
    case 'destination':ride.target=arg;return null;
    default:return 'unknown';
   }
  });
 }
 function step(dt){
  driver.update(dt);
  if(!driver.active&&s.seat?.unit!=='apc')ride.hatch=false;
  post?.update(dt);
 }
 function read(){
  const data=post?.read();
  if(!data)return null;
  data.vehicle.freight=s.survey.samples.filter(q=>q.place==='apc').length;
  return data;
 }
 return {driver,post,command,drive,step,read,
  patch:()=>fieldPatch(v,spec('apc'))?null:'repair'};
}
