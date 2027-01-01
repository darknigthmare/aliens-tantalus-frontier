// Recovery is a confirmed extraction of people. The carrier is never
// teleported into the bay. Reporting it lost is a second, separate act.
import {measureSurface} from './flight-corridor.mjs';

export function surfaceRecovery(s,domain,motors,field){
 const {land}=domain;
 const range=a=>measureSurface(land.body,land.home.center,domain.where(a)).distanceM;
 const remote=a=>!!a&&(domain.parked(a)||land.away||Math.hypot(a.x,a.z)>990)&&range(a)>1000;
 const disabled=()=>!!s.apc&&motors.present()&&(s.apc.lost||!s.apc.fuel||s.apc.engine<=6&&!s.apc.kits);
 const reportable=()=>disabled()||s.recoveries>0&&motors.present()&&remote(s.apc);
 function isolated(){
  if(motors.moving())return false;
  if(s.role!=='ship'&&remote(field.player)||field.instrumentRig.items.some(q=>remote(q.point)))return true;
  return s.crew.some(m=>!m.aboard&&remote(m))||
   disabled()&&remote(s.apc)&&s.crew.some(m=>m.mount?.unit==='apc');
 }
 function duration(){
  let far=range(field.player);
  for(const a of s.crew)if(!a.aboard||a.mount?.unit==='apc'&&motors.present())far=Math.max(far,range(a));
  for(const a of field.instrumentRig.items)if(a.point)far=Math.max(far,range(a.point));
  return Math.min(60,12+far/15);
 }
 function retrieve(){
  for(const device of field.instrumentRig.items)if(device.point){
   for(const q of [device.point,device.goal,...device.survey])if(q)domain.release(q);
  }
  field.instrumentRig.extractDevices();
 }
 return {reportable,isolated,duration,retrieve};
}
