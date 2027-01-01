// Shift only planetary poses. Cabin local coordinates, seat paths, rig
// rotations, ammunition, individual serials and ownership stay untouched.
import {changeVector,changePosition} from './planet-datum.mjs';
import {travelCheck} from './planet-domain.mjs';
const valid=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.z);

function actors({s,field,motors},visit){
 const seen=new Set();
 function add(a,force=false){
  if(!valid(a)||seen.has(a))return;
  seen.add(a);visit(a,force);
 }
 add(field.player,true);
 if(motors.present())add(s.apc,s.role==='apc');
 add(s.wreck);
 for(const a of s.survey.beacons)add(a);
 for(const m of s.crew){
  // The carrier owns the pose of every seated Marine.
  if(!m.aboard||m.crossing)add(m);
  add(m.dest);add(m.crossing?.from);add(m.crossing?.to);
 }
 for(const channel of s.commandPost?.channels??[])add(channel.last);
 const task=s.post?.active;
 if(task&&task.stage!=='transit')add(task.subject);
 const {ordnance,hostiles}=field;
 for(const list of [field.enemies,field.pools,field.flares,field.projectiles,field.turrets,field.loot,
  ordnance.bolts,ordnance.anchors,ordnance.zones,hostiles.canisters,hostiles.obscurants]){
  for(const a of list??[])add(a);
 }
 for(const a of field.instrumentRig.items){
  add(a.point);add(a.goal);for(const q of a.survey)add(q);
 }
}
export function checkAnchors(ctx){
 const {domain,field,s}=ctx;
 const seen=new Set();
 function check(a){
  if(!domain.parked(a))return;
  const marker=domain.where(a);
  travelCheck(!seen.has(marker));seen.add(marker);
 }
 actors(ctx,check);for(const q of field.arsenal.dropped)check(q);
 if(domain.t.frame){
  const q=s.role==='apc'?s.apc:field.player;
  travelCheck(s.role!=='ship'&&domain.active(q)&&Math.hypot(q.x-domain.land.current.offset,q.z)<=domain.span+20);
 }
}
export function shiftAnchors(ctx,next){
 const {s,field,domain,motors}=ctx;
 domain.move(next,({position,apply,transfer,here})=>{
  actors(ctx,(q,force)=>{
   if(q.post&&Number.isFinite(q.mid)){
    const height=q.mid-q.y;
    const target=domain.locate(domain.where(q),next),source=domain.land.frame(q.x);
    const memory=q.ai?.memory;
    let updated=null;
    if(memory&&target&&!domain.parked(q)){
     const [x,y,z]=memory,p=changePosition(source,target,{x,y,z});
     updated=[p.x,p.y,p.z];
    }
    position(q,force);
    apply(()=>{q.mid=q.y+height;if(memory)q.ai.memory=updated;});
    return;
   }
   position(q,force);
   if(q.normal&&Array.isArray(q.normal)&&!domain.parked(q)){
    const [x,y,z]=q.normal,n=changeVector(here,next,{x,y,z});
    apply(()=>{q.normal=[n.x,n.y,n.z];});
   }
  });
  // This public projector validates every serial before publishing any.
  field.arsenal.projectGround(q=>({...q,...transfer(q)}));
 });
 for(const m of s.crew)if(m.aboard&&!m.crossing){
  const v=s[m.mount.unit];Object.assign(m,{x:v.x,y:v.y,z:v.z,yaw:v.yaw});
 }
 const job=s.post?.active;
 if(job?.stage==='transit'&&s.apc){
  const {x,y,z,yaw}=s.apc;Object.assign(job.subject,{x,y,z,yaw});
 }
 motors.cargo?.update();
}
