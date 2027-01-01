// A virtual rack is shared by successive third-person figures. The weapons
// below are read-only views of the same inventory as the first-person gun.
import {armProfile} from '../core/armory.mjs';
import {TRACKER,WELDER} from '../game/offhand.mjs';
import {buildWeapon,animateWeapon} from './figures.mjs';
import {makeYardSet} from './motor-forms.mjs';

const PI=Math.PI,distal=p=>p&&['Revolver','Pistol'].includes(p.role);
export function carrySlots(ids,active,tracker){
 const slots={},long=[],short=[];
 for(const id of ids){
  const p=armProfile(id);
  if(!p||p.kind==='sentry')continue;
  (distal(p)?short:long).push(id);
 }
 // Fixed places for the two long guns in the quick set. When the kit is
 // overloaded the player still wears the selected weapon and its partner.
 if(short.length)slots.right=short.includes(active)?active:short[0];
 if(long.length)slots.port=long[0];
 if(long.length>1)slots.starboard=long.indexOf(active)>1?active:long[1];
 if(tracker)slots.left=TRACKER;
 return slots;
}

export function createSlings(T,op,finishFor){
 const {node,box,metal,drop}=makeYardSet(T);
 const armor=metal(0x47483d,.92,.16),web=metal(0x323428,.87,.12),steel=metal(0xa6a198,.43,.65);
 const holders=new Map(),tracker=!(op.mission.archiveIsolated&&op.mission.weapons&&op.mission.year);
 const v=new T.Vector3(),axis=new T.Vector3(0,0,1);
 const q=new T.Quaternion(),tilt=new T.Quaternion();
 let lastId,lastSlots,revision;
 function make(slot){
  const group=node(null,'carrier-'+slot),side=slot==='left'||slot==='starboard'?1:-1;
  const hip=slot==='left'||slot==='right';
  const base=node(group,'retainer');
  if(hip){
   box(base,web,.037,.27,.078,-side*.049,-.038,-.012);
   for(const y of [-.141,.053])box(base,web,.184,.039,.159,-side*.133,y,-.007);
   box(base,armor,.082,.129,.135,0,-.076,0);
   box(base,web,.095,.028,.147,0,-.055,0);
   box(base,steel,.012,.032,.029,side*.046,-.057,0);
  }else{
   box(base,web,.046,.446,.016,0,-.119,.092,0,0,-.083*side);
   box(base,armor,.065,.044,.138,0,-.032,.053);
   box(base,steel,.051,.021,.022,0,-.032,-.023);
   for(const y of [-.232,.013]){
    box(base,web,.117,.028,.026,0,y,-.067);
    for(const s of [-1,1])box(base,web,.015,.028,.153,.052*s,y,.005);
    box(base,steel,.036,.034,.01,0,y,-.085);
   }
  }
  const rack={group,base,side,hip,id:null,mesh:null};
  holders.set(slot,rack);return rack;
 }
 function load(r,id){
  if(r.id===id)return;
  r.mesh?.userData.dispose?.();r.mesh?.removeFromParent();
  r.id=id;
  const w=r.mesh=buildWeapon(id,id===TRACKER?'issue':finishFor(id),op.arsenal.service?.(id)?.parts);
  r.group.add(w);w.name='secured-'+id;
  w.userData.item=id;
  w.rotation.set(PI/2,0,0);
  w.rotateZ(r.side*PI/2);
  // The barrel points down. Its broad plane lies parallel to the back.
  // On the thigh the broad plane is sagittal, clear of the legs.
  if(r.hip){
   w.rotation.set(PI/2,0,0);
   if(id===TRACKER){w.rotateZ(PI);w.position.set(.007,.02,.018);}
   else w.position.set(0,.01,0);
  }
  const led=w.getObjectByName('led');if(led)led.visible=false;
 }
 function fit(r,h,time,pace){
  const {group:g,side,hip}=r;
  const heavy=armProfile(r.id)?.heavy;
  const parent=hip?h.legs[side>0?1:0].a:h.chest;
  if(g.parent!==parent)parent.add(g);
  if(hip){
   g.position.set(side*(r.id===TRACKER?.156:.141),-.098,-.019);
   g.rotation.set(.05,0,0);
  }else{
   g.position.set(side*.167,heavy?.34:.237,heavy?-.356:-.287);
   g.rotation.set(.025,0,-side*.069+.022*Math.sin(time*5+side)*pace);
  }
 }
 function lower(r,w,amount){
  // The open hand lets go as the shoulder strap takes the weight. Lift a
  // long gun outside the elbow on the way round, never through the chest.
  const k=Math.max(0,Math.min(1,(amount-.14)/.86));
  if(!k)return;
  const s=k*k*(3-2*k),arc=Math.sin(PI*s);
  const g=r.group,bone=g.parent;
  v.copy(r.mesh.position).applyQuaternion(g.quaternion).add(g.position).applyQuaternion(bone.quaternion).add(bone.position);
  q.copy(bone.quaternion).multiply(g.quaternion).multiply(r.mesh.quaternion);
  w.position.lerp(v,s);
  w.position.x+=r.side*arc*(r.hip?.114:.391);
  w.position.y+=arc*(r.hip?.032:.236);
  w.quaternion.slerp(q,s);
  tilt.setFromAxisAngle(axis,r.side*arc*.34);
  w.quaternion.premultiply(tilt);
  w.updateMatrix();
 }
 function update(h,presentation,time,pace){
  if(!op.armed||!h.model)return;
  const gun=op.arsenal,active=gun.active;
  if(lastId!==active||revision!==gun.locationRevision){
   revision=gun.locationRevision;
   const ids=gun.state.carriedWeapons.filter(id=>op.allowed.includes(id));
   lastSlots=carrySlots(ids,active,tracker);lastId=active;
   for(const [slot,r] of holders)if(!lastSlots[slot])r.group.removeFromParent();
  }
  const held=h.weapon,handId=presentation?.id;
  for(const [slot,id] of Object.entries(lastSlots)){
   const r=holders.get(slot)??make(slot);load(r,id);fit(r,h,time,Math.min(1,pace));
   const show=(id!==handId||!held)&&id!==presentation?.aux;
   r.mesh.visible=show;r.base.visible=show||r.hip;
   if(!show){
    if(id===handId&&presentation.stow>.14)lower(r,held,presentation.stow);
    continue;
   }
   if(id!==TRACKER){
    const p=armProfile(id),absent=gun.feeds.absent(id);
    animateWeapon(r.mesh,Infinity,Infinity,{absent,pairedAbsent:gun.feeds.absent('m240_incinerator'),pairedOff:gun.isDropped?.('m240_incinerator'),
     fraction:gun.rounds(id)/gun.capacity(id)});
   }
  }
  // The welder is attached to the work surface during an active weld.
  if(held&&handId===WELDER&&presentation.down>0)held.position.y-=presentation.down*.32;
 }
 function dispose(){
  for(const {group,mesh} of holders.values()){group.removeFromParent();mesh?.userData.dispose?.();}
  holders.clear();drop();
 }
 return {update,dispose,holders};
}
