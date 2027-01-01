// Game-only sight electronics. The player supplies the eyepiece. Integrity
// follows that piece of gear across weapons and missions. A lock never does.
const between=(n,x,y)=>Number.isFinite(n)&&n>=x&&n<=y;
export const HMS_RULES=Object.freeze({acquire:.2,halfCone:.14,trainedCone:.18,wideCone:.53,maxContacts:6,weak:45});
export const sightRepairCost=n=>Math.ceil((100-n)*.18);
export function createSight({equipped=false,integrity=100,saved=null}={}){
 if(saved&&(saved.version!==1||typeof saved.equipped!=='boolean'||!between(saved.integrity,0,100)||!between(saved.blackout,0,3)))throw Error('Invalid sight checkpoint');
 let hp=saved?.integrity??integrity,blackout=saved?.blackout??0;
 if(typeof equipped!=='boolean'||!between(hp,0,100))throw Error('Invalid sight condition');
 const online=()=>equipped&&hp>0&&blackout<=0;
 function step(dt){
  const was=online();
  blackout=Math.max(0,blackout-dt);
  return !was&&online();
 }
 function impact(zone,amount,kind){
  if(zone!=='head'||!equipped||hp===0||!Number.isFinite(amount)||amount<5)return false;
  hp=Math.max(0,hp-Math.round(Math.min(100,amount*(kind==='acid_burn'?2:1.26))));
  blackout=hp===0?0:Math.min(3,Math.max(blackout,.23+amount*.026));
  return true;
 }
 const status=()=>!equipped?'absent':hp<=0?'broken':blackout>0?'blackout':hp<HMS_RULES.weak?'weak':'online';
 return {step,impact,online,status,
  get equipped(){return equipped;},get integrity(){return hp;},get blackout(){return blackout;},
  get acquisition(){return hp<HMS_RULES.weak?HMS_RULES.acquire+.14:HMS_RULES.acquire;},
  checkpoint:()=>({version:1,equipped,integrity:hp,blackout})
 };
}

// Use the same line-of-sight query, origin and motion filter for the reticle,
// servo aim and peripheral contacts. No contact through a wall or out of sight.
export function scanSight({player,enemies,range,trained,motion,blocked,peripheral=false}){
 const o=[player.x,player.y+(player.crouch?1.05:1.6),player.z],cp=Math.cos(player.pitch);
 const fx=Math.sin(player.yaw)*cp,fy=Math.sin(player.pitch),fz=Math.cos(player.yaw)*cp;
 let best=Math.cos(trained?HMS_RULES.trainedCone:HMS_RULES.halfCone),target=null;
 const min=Math.cos(HMS_RULES.wideCone),contacts=[];
 for(const e of enemies){
  if(e.hp<=0||e.hidden||e.gone||e.surrendered||e.cloak>.6||!(e.trackerSpeed>motion))continue;
  const dx=e.x-o[0],dy=e.mid-o[1],dz=e.z-o[2],d=Math.hypot(dx,dy,dz);
  if(!(d>0&&d<=range))continue;
  const alignment=(dx*fx+dy*fy+dz*fz)/d;
  if(alignment<=(peripheral?min:best)||blocked(o,[dx/d,dy/d,dz/d],d,e))continue;
  const tick={id:e.id,yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.hypot(dx,dz)),distance:d,target:{x:e.x,y:e.mid,z:e.z},alignment};
  if(alignment>best){best=alignment;target=tick;}
  if(peripheral)contacts.push(tick);
 }
 if(peripheral)contacts.sort((a,b)=>b.alignment-a.alignment||a.distance-b.distance);
 return {target,contacts:contacts.slice(0,HMS_RULES.maxContacts)};
}
