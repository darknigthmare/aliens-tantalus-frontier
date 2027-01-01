// Only data that the operation cannot reconstruct from the roster or a field device goes here.
// Wounded Marines, carried rounds and sealed doors each have one authoritative value.
import {weaponSpec} from '../core/arsenal-1to1.mjs';
import {readWounds} from './crew-injuries.mjs';
import {TACTICAL_ORDERS,RALLY,stressCategory} from '../core/squad.mjs';

export const RIFLE='m41a_pulse_rifle',MAG=weaponSpec(RIFLE).magCapacity;
export const LZ_SECONDS=16,BOARD_SECONDS=1.35;
const bounds=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const count=(v,n)=>Number.isInteger(v)&&bounds(v,0,n);
const verify=x=>{if(!x)throw Error('Invalid field fireteam');};
const pose=({x,y,z,yaw})=>({x,y,z,yaw});
const nearSite=(site,p)=>p&&bounds(p.x,site.bounds.minX-3,site.bounds.maxX+3)&&bounds(p.z,site.bounds.minZ-3,site.bounds.maxZ+3);
const goodPose=(site,p)=>nearSite(site,p)&&bounds(p.y,-100,100)&&Number.isFinite(p.yaw);
const goodPosition=(site,v)=>Array.isArray(v)&&v.length===3&&bounds(v[1],-100,100)&&nearSite(site,{x:v[0],z:v[2]});
const tasks={
 cover_rear:['rear'],weld_airlock:['move','close','weld'],deploy_turret:['move','deploy'],
 escort_civilian:['move','escort'],hold_lz:['move','hold','board']
};

export function restock(m){
 Object.assign(m,{rounds:MAG,reserve:2*MAG,reloading:0,welderFuel:100,torchBattery:100,trackerBattery:100,dressings:m.medic?3:0});
}
export function armTeam(mates,roster,program=false){
 verify(new Set(mates.map(m=>m.id)).size===mates.length);
 for(const m of mates){
  const q=roster[m.id];
  m.cls=q?.cls??(m.synthetic?'synthetic':m.id==='lindholm'?'leader':m.medic?'medic':m.id==='mensah'?'technician':'rifleman');
  m.synthetic=m.synthetic||m.cls==='synthetic'||q?.synthetic===true;
  m.nerve=m.synthetic?0:Math.min(100,Math.max(0,q?.stress??0));
  if(program&&!m.synthetic){
   m.wounds=readWounds(q?.wounds);
   m.impactCount=0;
   m.qualification=q?.qualification??null;
  }
  if(Number.isFinite(q?.unaided))m.unaided=q.unaided;
  m.stressState=stressCategory(m.nerve);m.shaken=m.nerve>=40?1:0;
  Object.assign(m,{down:m.hp>0?0:1,safe:false,extracted:false,kit:0,revive:0,burst:0,steadied:0,hitWait:0,busy:0});
  restock(m);
 }
}
function memberState(m){
 return {id:m.id,...pose(m),nerve:m.nerve,down:!!m.down,safe:!!m.safe,extracted:!!m.extracted,
  ...(m.wounds?{wounds:readWounds(m.wounds),impactCount:m.impactCount}:{}),
  kit:m.kit,dressings:m.dressings,revive:m.revive??0,busy:m.busy,hitWait:m.hitWait,steadied:m.steadied,
  rounds:m.rounds,reserve:m.reserve,reloading:m.reloading,burst:m.burst,cool:Math.max(0,m.cool),
  welderFuel:m.welderFuel,torchBattery:m.torchBattery,trackerBattery:m.trackerBattery};
}
export function writeTeam({mates,civilians,site,objective,command,joined,pressure,player},task,radio){
 const escort=objective()?.type==='escort';
 const leader=task&&!player.vehicle&&!player.loader&&!player.climb&&!player.down&&goodPose(site,player)?pose(player):null;
 return {version:1,members:mates.map(memberState),...structuredClone(command()),task:structuredClone(task),
  ...(leader?{leader}:{}),radio:radio.checkpoint(),...pressure(),
  ...(escort?{joined:!!joined(),civilians:civilians.filter(c=>!c.rescued).map(c=>({
   id:c.id,...pose(c),hp:c.hp,safe:c.safe,follow:c.follow
  }))}:{})};
}
export function readTeam({mates,civilians,site,objective,pressure,pressured,commands,player,floor,command,joined},saved){
 if(saved===undefined)return null;
 verify(saved?.version===1&&Array.isArray(saved.members)&&saved.members.length===mates.length&&
  commands.includes(saved.order)&&(saved.orderPoint===null||nearSite(site,saved.orderPoint))&&saved.radio);
 saved.members.forEach((state,i)=>{
  const m=mates[i],q=structuredClone(state);
  verify(q&&q.id===m.id&&goodPose(site,q)&&bounds(m.hp,0,Math.max(150,m.max))&&
   typeof q.down==='boolean'&&q.down===(m.hp===0)&&typeof q.safe==='boolean'&&(!q.safe||q.down)&&
   typeof q.extracted==='boolean'&&(!q.extracted||!q.down&&pressured())&&
   bounds(q.nerve,0,m.synthetic?0:100)&&bounds(q.kit,0,45)&&count(q.dressings,m.medic?3:0)&&
   bounds(q.revive,0,2.51)&&bounds(q.busy,0,6)&&bounds(q.hitWait,0,1)&&bounds(q.steadied,0,RALLY.seconds)&&
   count(q.rounds,MAG)&&count(q.reserve,MAG*2)&&bounds(q.reloading,0,4)&&count(q.burst,8)&&bounds(q.cool,0,2)&&
   [q.welderFuel,q.trackerBattery,q.torchBattery].every(v=>bounds(v,0,100)));
  if(m.wounds){
   if(q.wounds!==undefined){
    q.wounds=readWounds(q.wounds);verify(count(q.impactCount,1e9));
   }else{
    q.wounds=readWounds(m.wounds);q.impactCount=0;
   }
  }else verify(q.wounds===undefined);
  // Never apply keys from a save onto a live actor without selecting an allowed field first.
  for(const key of Object.keys(memberState(m)))m[key]=q[key];
  m.down=+q.down;m.stressState=stressCategory(m.nerve);m.shaken=m.nerve>=40?1:0;
  if(!site.zeroG)m.y=floor(m.x,m.z);
 });
 const group=objective()?.type==='escort'?civilians.filter(c=>!c.rescued):[];
 if(group.length||saved.civilians!==undefined){
  verify(typeof saved.joined==='boolean'&&Array.isArray(saved.civilians)&&saved.civilians.length===group.length);
  group.forEach((c,i)=>{
   const q=saved.civilians[i];
   verify(goodPose(site,q)&&q.id===c.id&&bounds(q.hp,0,70)&&typeof q.safe==='boolean'&&
    (!q.safe||q.hp>0&&saved.joined)&&q.follow===saved.joined);
   Object.assign(c,{...pose(q),hp:q.hp,safe:q.safe,follow:q.follow});
  });
  joined(saved.joined);
 }
 command(saved.order,saved.orderPoint?{x:saved.orderPoint.x,z:saved.orderPoint.z}:null);
 if(saved.wave!==undefined){
  verify(pressured()&&count(saved.wave,4)&&bounds(saved.rush,0,16.001));
  pressure({wave:saved.wave,rush:saved.rush});
 }
 const q=saved.task;
 if(q===null){verify(saved.leader===undefined);return null;}
 verify(q&&TACTICAL_ORDERS.includes(q.type)&&tasks[q.type].includes(q.phase)&&
  (q.type==='hold_lz'?pressured()&&q.assigneeId===null:mates.some(m=>m.id===q.assigneeId&&!m.extracted&&!m.down))&&
  (q.type==='weld_airlock'?site.doors.some(d=>d.id===q.targetId&&!d.welded):
   q.type==='escort_civilian'?civilians.some(c=>c.id===q.targetId):q.targetId===null)&&
  (q.type==='deploy_turret'?goodPosition(site,q.position):q.position===null)&&Number.isFinite(q.yaw)&&
  bounds(q.progress,0,1)&&bounds(q.elapsed,0,LZ_SECONDS)&&bounds(q.next,0,BOARD_SECONDS)&&bounds(q.stall,0,12));
 if(saved.leader!==undefined){
  verify(goodPose(site,saved.leader));
  Object.assign(player,pose(saved.leader));if(!site.zeroG)player.y=floor(player.x,player.z);
 }
 const {type,phase,assigneeId,targetId,position,yaw,progress,elapsed,next,stall}=q;
 return {type,phase,assigneeId,targetId,position:position?[...position]:null,yaw,progress,elapsed,next,stall};
}
