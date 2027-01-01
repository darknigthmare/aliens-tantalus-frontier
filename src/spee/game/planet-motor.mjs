// A landed vehicle still uses the patrol's latches, powered ramp, four
// suspension contacts, tyre handling and two distinct turret stations.
import {createDropshipCargo,cargoLocalPose} from './dropship-cargo.mjs';
import {freightControl} from './patrol-cargo.mjs';
import {at,planar,clamp,wrap,obstruction,STAGE} from './patrol-chart.mjs';
import {hatchOf} from './patrol-surface.mjs';
import {createCraft,validateUnit,stepMotion,tickEquipment,stopCraft,strikeCraft,reloadMount,fieldPatch,nearStop} from './patrol-motion.mjs';
import {createApcTurret} from './apc-turret.mjs';

const ok={ok:true},deny=reason=>({ok:false,reason});
function stowedCargo(anchor,id,options,resume){
 if(resume){
  const k=createDropshipCargo(resume);
  if(k.state.location!=='surface'||k.state.siteId!==id||planar(k.state.anchor,anchor)>.001||
   Math.abs(wrap(k.state.anchor.yaw-anchor.yaw))>.0001||Math.abs(k.state.anchor.y-anchor.y)>.001)throw Error('Mismatched surface cargo');
  return k;
 }
 const source=options.cargo;
 // Newly issued trial vehicles also start latched in transit. Supplied
 // kernels have to be secured already. A vehicle parked elsewhere stays there.
 const initial=source??{...createDropshipCargo().checkpoint(),lift:1,progress:1,lockProgress:1,locked:true,phase:'transit',
  vehicle:{hp:options.apc?.hp??300,speed:0}};
 const k=createDropshipCargo(initial);
 if(k.state.phase==='secured')k.command('depart');
 const result=k.command('land',{anchor,siteId:id,location:'surface',stageZ:STAGE});
 if(!result.ok)throw Error('Landing requires cargo in transit');
 return k;
}
function hullSection(kind,v,z,r,h,x=0){
 const p=at(v,x,0,z);return {id:kind+':'+z+(x?':'+x:''),owner:kind,mat:'alloy',min:[p.x-r,p.y-.25,p.z-r],max:[p.x+r,p.y+h,p.z+r]};
}
export function createLandingMotors({s,land,field,chart,ship,apc,options,resume,emit,selectRole}){
 const p=field.player,main=s.main,deck=land.deck;
 validateUnit(main,ship);
 const kernel=apc?stowedCargo(main,chart.site.id,options,resume?.cargo):null;
 if(apc){
  s.apc??=createCraft(apc,kernel.pose,options.apc??{});
  if(!resume)s.apc.hp=kernel.state.vehicle.hp;
  validateUnit(s.apc,apc);
  if(kernel.state.vehicle.hp!==s.apc.hp||kernel.state.phase==='deployed'&&planar(kernel.pose,s.apc)>.002)throw Error('Inconsistent landing vehicle');
 }
 const signal=(key,extra={})=>emit({key,...extra});
 const cargo=kernel?freightControl(s,chart,kernel,{signal}):null;
 cargo?.sync();
 const v=s.apc;
 const drive=v?{unit:'apc',get aboard(){return s.role==='apc';},get busy(){return !!s.transfer||!!cargo.state.controlled;}}:null;
 const sightChart={...chart,site:{...chart.site,boxes:[]}};
 const turret=createApcTurret({s,chart:sightChart,field,drive,emit});
 const present=()=>cargo?.state.phase==='deployed';
 const moving=()=>!!cargo?.state.controlled;
 const door=(name)=>name==='apc'?hatchOf(apc,v):hatchOf(ship,main);
 const alignment=()=>v?cargoLocalPose(v,main):null;
 const height=q=>({...q,y:chart.ground(q.x,q.z)});
 const shipBoxes=[-8,-5,-2,1,3].map(z=>hullSection('ship',main,z,2.1,5.1));
 function refresh(){
  deck.active=!!cargo&&deck.ready&&!cargo.state.locked;
  chart.site.boxes.length=0;chart.site.boxes.push(...chart.boxes,...shipBoxes);
  for(const a of s.survey.beacons)chart.site.boxes.push({id:'beacon:'+a.id,mat:'alloy',min:[a.x-.14,a.y,a.z-.14],max:[a.x+.14,a.y+1.4,a.z+.14]});
  sightChart.site.boxes=chart.site.boxes.slice();
  // A single 3.02 m square cuts across the hatch at diagonal headings.
  // Two overlapping rows stay within 1.83 m of the side at any yaw and
  // leave the dismount centre (2.34 m) clear for a .38 m capsule.
  if(v&&!cargo.state.locked)for(let i=-3;i<=3;i++)for(const x of [-.744,.744])
   chart.site.boxes.push(hullSection('apc',v,i*1.04,.766,2.22,x));
 }
 function access(){
  const choices=[{kind:'ship',...height(door('ship'))}];
  if(present()&&!v.lost&&!s.abandoned)choices.push({kind:'apc',...height(door('apc'))});
  return choices.filter(q=>Math.abs(p.y-q.y)<1.9&&planar(q,p)<2.5).sort((a,b)=>planar(a,p)-planar(b,p))[0]??null;
 }
 function leave(){
  if(s.role==='marine')return deny('foot');
  if(s.role==='apc'&&!nearStop(v))return deny('halt');
  if(s.role==='ship'&&land.sample(0,0).sea)return deny('water');
  const unit=s.role,carrier=unit==='ship'?main:v;
  const exit=door(unit);
  for(const back of [0,1.6,-1.6,3,-3]){
   const q=height(at({...exit,yaw:carrier.yaw},0,0,back));
   if(obstruction(chart.site.boxes,q,.38,1.75)||land.wet(q.x,q.z))continue;
   if(unit==='apc'){stopCraft(v);v.on=false;}
   Object.assign(p,{x:q.x,y:q.y,z:q.z,yaw:carrier.yaw,pitch:0,vx:0,vy:0,vz:0,grounded:true,crouch:false});
   selectRole('marine');return ok;
  }
  return deny('blocked');
 }
 function board(){
  if(s.role!=='marine'||!p.grounded||p.down||s.survey.work)return deny('busy');
  const target=access();
  if(!target)return deny('hatch');
  if(target.kind==='apc'){v.on=v.fuel>0&&v.engine>8&&!s.apcDrive?.isolated;v.moored=false;v.doorOpen=false;}
  p.vx=p.vy=p.vz=0;p.torch=false;
  selectRole(target.kind);return ok;
 }
 function command(id){
  if(id==='board')return board();
  if(id==='leave')return leave();
  if(!cargo||s.abandoned)return deny('noApc');
  if(id==='turret'){
   if(s.role!=='apc')return deny('seat');
   if(!nearStop(v))return deny('halt');
   stopCraft(v);s.seat.index=s.seat.index===1?0:1;signal('station',{index:s.seat.index});return ok;
  }
  if(id==='mount'||id==='zoom'||id==='safe'){
   const reason=turret.command(id==='mount'?'select':id);return reason?deny(reason):ok;
  }
  if(id==='repair'){
   if(s.role!=='marine'||access()?.kind!=='apc')return deny('hatch');
   return fieldPatch(v,apc)?ok:deny('repair');
  }
  if(id==='engine'){
   if(s.role!=='apc'||!nearStop(v))return deny('halt');
   if(s.seat.index!==0)return deny('driverOnly');
   if(v.fuel<=0||v.lost)return deny('lost');
   if(v.engine<=8)return deny('power');
   v.on=!v.on;if(s.apcDrive)s.apcDrive.isolated=!v.on;return ok;
  }
  if(!['deploy','load','pause'].includes(id))return deny('unknown');
  if(!deck.ready)return deny('terrain');
  if(id==='pause'){
   if(!moving())return deny('idle');
   const reason=cargo.cargoAction(s.cargoAuto?'halt':'resume');
   return reason?deny(reason):ok;
  }
  if(moving())return deny('busy');
  if(s.role==='marine'&&!access())return deny('hatch');
  if(id==='deploy'&&!cargo.state.canDepart)return deny('deployed');
  if(id==='load'){
   if(!present()||v.lost)return deny('lost');
   if(!nearStop(v)||Math.abs(v.speed)>.1)return deny('halt');
   const a=alignment();
   if(Math.abs(a.x)>.2||Math.abs(a.yaw)>.08||a.z<8.5||a.z>STAGE+1||Math.abs(a.y-.014925)>.04||Math.abs(a.pitch)>.08)return deny('alignment');
   if(s.role==='apc'){
    const result=leave();if(!result.ok)return result;
   }
  }
  const reason=cargo.cargoAction(id==='deploy'?'unload':'load');
  refresh();return reason?deny(reason):ok;
 }
 const hit=(v,q,zone,n)=>{if(strikeCraft(v,q,zone,n))signal('impact',{unit:'apc',zone});};
 const ctx={hit,apc:{traction:true},obstacle:(_v,q,r)=>obstruction(shipBoxes,q,r,2.4)||land.wet(q.x,q.z)||
  s.survey.beacons.some(b=>planar(b,q)<r+.15)||
  s.crew.some(m=>!m.aboard&&Math.abs(q.y-m.y)<2&&planar(m,q)<r+.32)};
 function step(dt,i){
  if(!cargo)return;
  const prior=cargo.state.phase;
  if(moving())cargo.step(dt);
  tickEquipment(v,dt);reloadMount(v,apc,dt);
  if(present()){
   if(drive.aboard&&!v.lost){
    const gun=turret.active;
    if(gun&&i.reload&&!v.reload&&v.belts&&v.rounds<apc.charge)v.reload=2.3;
    const driving=s.seat.index===0&&!s.transfer&&!s.cabin?.park&&!s.apcDrive?.isolated&&!v.doorOpen;
    if(s.apcDrive)ctx.apc=s.apcDrive;
    stepMotion(v,apc,chart,driving?i:{brake:true},dt,null,ctx);
    if(gun){
     const change=Number.isFinite(i.yaw)?wrap(i.yaw-v.yaw-v.gun):0;
     const elevation=Number.isFinite(i.pitch)?i.pitch-v.aim:0;
     turret.tick(dt,{lookX:clamp(change,-3.3*dt,3.3*dt),lookY:clamp(elevation,-2.4*dt,2.4*dt),fire:i.fire});
    }else turret.tick(dt,{});
   }else if(!nearStop(v))stepMotion(v,apc,chart,{brake:true},dt,null,ctx);
   // Passenger and freight manifests store a signed turn, including
   // just after the driver crosses due south between two rebasings.
   v.yaw=wrap(v.yaw);
   cargo.update();
  }
  if(prior!==cargo.state.phase||drive.aboard||moving())refresh();
  return prior!==cargo.state.phase&&cargo.state.phase==='secured';
 }
 function observe(){
  if(s.role==='ship')return {...at(main,0,4.52,10.7),pitch:-.09};
  if(turret.active){
   const {eye,direction}=turret.optics();
   return {...eye,yaw:Math.atan2(direction.x,direction.z),pitch:Math.asin(clamp(direction.y,-1,1))};
  }
  // Raise and shorten the chase arm as it crosses the UD-4L. At the
  // loading marks a fixed 8.7 m chase camera is inside the pilot canopy.
  const behind=at(v,0,0,-8.7),d=planar(behind,main);
  const k=clamp((16-d)/8,0,1),eye=at(v,-2.8*k,4+5.8*k,-8.7+5.6*k);
  eye.y=Math.max(eye.y,chart.ground(eye.x,eye.z)+1.2);
  if(obstruction(shipBoxes,eye,.4,.5))eye.y=Math.max(eye.y,main.y+9.8);
  const focus=at(v,0,1.05,1.6);
  return {...eye,yaw:Math.atan2(focus.x-eye.x,focus.z-eye.z),pitch:Math.atan2(focus.y-eye.y,planar(eye,focus))};
 }
 refresh();
 return {cargo,turret,access,command,step,present,moving,observe,alignment,door,refresh,obstacle:ctx.obstacle,get sightBoxes(){return sightChart.site.boxes;},
  get canDepart(){return !cargo||cargo.state.canDepart||s.abandoned;},get liftState(){return kernel?.state??null;}};
}
