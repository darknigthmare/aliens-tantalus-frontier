// A single cargo kernel owns latches, tyres and all loading poses, in the hub and in free flight.
import {cargoWorldPose,cargoLocalPose} from './dropship-cargo.mjs';
import {HANGAR_C} from './aboard-plan.mjs';
import {at,planar,overlaps,fromC,toC,STAGE,HOME_SITE,CARRIER} from './patrol-chart.mjs';
import {nearStop,stopCraft} from './patrol-motion.mjs';
export const manifestPosition=(c,main)=>c.locked?cargoWorldPose(c.local,main):c.location==='hangar'?fromC(c.world):c.world;
export function freightControl(s,chart,kernel,ports){
 const {signal}=ports;
 let c=kernel.state;
 const here=()=>c.location==='hangar'?chart.isHome(s.main):c.siteId===chart.site.id&&!chart.isHome(s.main);
 const sameBay=()=>c.phase==='transit'||here()&&(c.location==='hangar'||planar(c.anchor,s.main)<.5);
 const ready=()=>c.phase==='deployed'&&c.siteId===chart.site.id;
 function sync(){
  c=kernel.state;
  if(c.phase!=='deployed'){
   const v=s.apc;
   Object.assign(v,manifestPosition(c,s.main));v.hp=c.vehicle.hp;v.speed=v.steer=v.vx=v.vy=v.vz=0;v.on=false;
  }
 }
 function update(){
  if(ready())kernel.updateVehicle(s.apc,c.siteId);
  sync();
 }
 const check=q=>{
  const hangar=q.to.location==='hangar',fixed=hangar?[]:chart.boxes;
  if(q.sweep.some(b=>fixed.some(a=>overlaps(a,b))))return {clear:false,reason:'obstacle'};
  const people=[...(!s.seat&&!s.transfer?[s.player]:[]),...s.crew.filter(m=>!m.aboard)];
  for(let p of people){
   if(hangar)p=toC(p);
   const actor={min:[p.x-.32,p.y,p.z-.32],max:[p.x+.32,p.y+1.79,p.z+.32]};
   if(q.sweep.some(b=>overlaps(b,actor)))return {clear:false,reason:'actor'};
  }
  for(const lot of [...s.shipments,...s.evacuees]){
   if(lot.location!=='ground')continue;
   const p=hangar?toC(lot.ground):lot.ground,r=lot.units?.37:.32;
   const load={min:[p.x-r,p.y,p.z-r],max:[p.x+r,p.y+(lot.units?.45:1.76),p.z+r]};
   if(q.sweep.some(b=>overlaps(b,load)))return {clear:false,reason:lot.units?'obstacle':'actor'};
  }
  const ground=hangar?()=>0:chart.ground;
  if(ports.probe)return {clear:true,supports:ports.probe({...q,anchor:q.to.anchor},ground)};
  // Without a renderer use the measured ramp curve from the kernel. Check the
  // tyre footprint on exposed terrain as well, including the alignment stretch.
  return {clear:true,supports:q.wheels.map(w=>{
   const p=cargoLocalPose({x:w.x,y:w.y,z:w.z,yaw:0},q.to.anchor);
   return p.z<=5.4&&p.z>=-4.9&&Math.abs(p.x)<1.9||Math.abs(ground(w.x,w.z)-(w.y-w.radius))<.055;
  })};
 };
 function cargoAction(action,auto=true){
  if(s.main.airborne||!nearStop(s.main)||!sameBay())return 'away';
  if(s.seat?.unit==='apc'||s.transfer?.unit==='apc'||s.apc.door>.01||s.apc.doorOpen)return 'clearBay';
  if(action==='halt'){s.cargoAuto=false;return kernel.command('pause').ok?null:'idle';}
  if(action==='load'&&c.phase==='deployed')action='recover';
  if(action==='cycle')action=c.nextAction;
  if(action==='resume'&&c.phase==='lifting'&&c.lift===1)action='secure';
  if(!['load','recover','unload','secure','resume'].includes(action))return 'busy';
  if(action==='recover'&&(!ready()||s.apc.hp<=0))return 'lost';
  const r=kernel.command(action,{check,vehicle:s.apc});
  if(!r.ok)return r.reason;
  s.cargoAuto=auto;s.detached=false;
  stopCraft(s.apc);s.apc.on=false;s.apcPath=null;sync();signal(c.phase);return null;
 }
 function step(dt){
  if(!c.controlled){sync();return;}
  if(s.cargoAuto&&c.paused){
   const r=kernel.command(c.nextAction,{check});
   if(!r.ok){signal(r.reason);s.cargoAuto=false;return;}
  }
  const last=c.phase,r=kernel.step(dt,{check});sync();
  if(!r.ok&&r.reason!=='paused'){s.cargoAuto=false;kernel.command('pause');sync();signal(r.reason);return;}
  if(c.phase!==last){
   signal(c.phase);
   if(!c.controlled){
    s.cargoAuto=false;
    if(c.phase==='secured')s.returning=c.location==='surface';
    if(c.phase==='deployed'){
     s.apcMoved=false;s.returning=false;
     Object.assign(s.apc,c.world,{on:false,moored:true});s.apc.hp=c.vehicle.hp;stopCraft(s.apc);
    }
   }
  }
 }
 function depart(){
  if(c.controlled)return 'busy';
  if(c.locked&&c.phase==='secured'){
   if(!sameBay())return 'away';
   const r=kernel.command('depart');if(!r.ok)return r.reason;
  }else if(!s.detached&&sameBay())return 'secureFirst';
  else if(s.crew.some(m=>m.mount?.unit==='apc'))return 'crew';
  sync();return null;
 }
 function land(){
  s.returning=false;s.apcMoved=false;
  const home=chart.isHome(s.main);
  if(c.phase==='transit'){
   const r=kernel.command('land',{anchor:home?{...HANGAR_C.ship,y:0}:s.main,siteId:home?HOME_SITE:chart.site.id,location:home?'hangar':'surface',stageZ:home?20:STAGE});
   if(!r.ok)throw Error('Cargo landing '+r.reason);
   s.detached=false;
  }else if(!home&&ready()){
   const r=kernel.command('rendezvous',{anchor:s.main,siteId:chart.site.id});
   if(r.ok)s.detached=false;
  }
  if(home&&c.phase==='parked')s.detached=false;
  sync();
 }
 return {get state(){return c;},get ready(){return ready();},get present(){return sameBay();},
  get visible(){return c.locked||c.location==='hangar'&&planar(s.main,CARRIER)<180||c.location==='surface'&&c.siteId===chart.site.id;},
  get line(){return at(s.main,0,.014925,STAGE);},
  check,sync,update,step,cargoAction,depart,land,
  detach(){
   if(c.controlled||c.locked||!sameBay()||s.seat?.unit==='apc'||s.crew.some(m=>m.mount?.unit==='apc'))return 'clearBay';
   s.detached=true;signal('detached');return null;
  },
  takeBack(receipt){
   if(!c.canDepart||c.location!=='hangar'||!chart.isHome(s.main))return false;
   if(!kernel.command('depart').ok)return false;
   const r=kernel.takeBack(receipt);
   if(!r.ok)kernel.command('land',{anchor:c.anchor,siteId:c.siteId,location:c.location,stageZ:c.stageZ});
   sync();return r.ok;
  },
  checkpoint(){update();return kernel.checkpoint();}
 };
}
