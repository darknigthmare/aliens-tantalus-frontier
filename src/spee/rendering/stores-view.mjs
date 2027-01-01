import {buildFeed,mat} from './figures.mjs';
import {setContainerLevel} from './weapon-feeds.mjs';
import {chargeBars} from './weapon-parts.mjs';
import {armProfile} from '../core/armory.mjs';
import {rayDistance} from '../game/site.mjs';

// The range, loose containers and pointer all use the same coordinates as the field simulation.
export function createStoresView(T,{site,root,keep,actor,boxG,ballG}){
 const falls=new Map(),paint=(name,c)=>mat(name,c,{rough:.58,metal:.38});
 const black=paint('gund',0x181b1a),steel=paint('gun',0x5d6868),ivory=paint('range',0xdedbc3),gold=paint('range',0xcb8225);
 const signal=c=>keep(new T.MeshBasicMaterial({color:c,toneMapped:false}));
 const lit=signal(0xff9f43),dark=signal(0x301b14),hit=signal(0xb9ffd9),scarlet=signal(0xff3730);
 function mesh(parent,geo,m,x,y,z,w=1,h=1,d=1){
  const v=new T.Mesh(geo,m);v.position.set(x,y,z);v.scale.set(w,h,d);parent.add(v);return v;
 }
 let ring,blue,white,ink;
 if(site.lanes?.length){
  ring=keep(new T.CircleGeometry(1,32));
  blue=signal(0x256bd2);white=signal(0xfafdfb);ink=signal(0x13100f);
  const lane=new T.Group();lane.name='lane-C-02';root.add(lane);
  for(const s of [-1,1]){
   mesh(lane,boxG,gold,3.55*s,.009,18.5,.047,.012,44);
   for(let j=0;j<20;j++)mesh(lane,boxG,j%5?ivory:gold,s*3.4,.011,j*2,j%5?.28:.65,.01,.048);
  }
  for(const [x,z,r] of site.lanes)mesh(lane,boxG,steel,x,.016,z,.68+2*r,.03,.179);
  mesh(lane,boxG,gold,0,.012,.2,7.15,.016,.093);
  for(let j=-9;j<=9;j++)mesh(lane,boxG,ivory,j*.375,.012,-.015,.145,.016,.26).rotation.y=-.57;
 }
 function target(e){
  const root=new T.Group(),face=new T.Group();root.name='plate-'+e.range.index;
  const guard=e.range.holdFire,arms=[],scars=[];
  mesh(root,boxG,black,0,.105,0,.52,.163,.405);
  if(e.range.drift)for(const sign of [-1,1]){
   mesh(root,boxG,steel,.274*sign,.126,0,.115,.124,.312);
   mesh(root,boxG,blue,.275*sign,.124,.16,.085,.074,.022);
   mesh(root,boxG,hit,.275*sign,.055,0,.085,.027,.207);
  }
  mesh(root,boxG,steel,0,.284,0,.109,.42,.122);
  root.add(face);face.position.y=.38;
  mesh(face,boxG,steel,0,.514,0,.073,.954,.049);
  mesh(face,boxG,black,0,.834,0,.59,.93,.055);
  mesh(face,boxG,ivory,0,.834,.03,.543,.877,.005);
  mesh(face,boxG,black,0,1.33,0,.359,.304,.062);
  const bulbs=[];
  if(guard){
   root.name='protected-'+e.range.index;
   mesh(face,boxG,blue,0,.843,.036,.558,.894,.013);
   mesh(face,boxG,blue,0,1.33,.038,.328,.277,.012);
   for(const a of [0,Math.PI/2])mesh(face,boxG,white,0,.927,.046,.446,.14,.012).rotation.z=a;
   for(const x of [-.21,0,.21])mesh(face,boxG,white,x,.488,.046,.108,.028,.012);
  }else for(const y of [.91,1.349]){
   const radius=y===.91?.26:.141;
   for(let i=0;i<5;i++){
    const r=radius*(1-.19*i);mesh(face,ring,i===4?lit:i%2?ivory:black,0,y,.034+i*.001,r,r);
   }
  }
  for(const x of [-.29,.29])bulbs.push(mesh(face,boxG,lit,x,1.17,.03,.022,.253,.03));
  if(e.range.pursue)for(const s of [-1,1]){
   mesh(root,boxG,gold,.245*s,.125,.02,.128,.21,.468);
   const elbow=mesh(face,boxG,steel,.36*s,1.02,.08,.102,.136,.284);
   const pad=mesh(face,boxG,gold,.36*s,.99,.272,.169,.216,.127);
   mesh(face,boxG,scarlet,.196*s,.31,0,.263,.063,.043).rotation.z=.39*s;
   arms.push({elbow,pad});
  }
  return {root,face,bulbs,arms,scars};
 }
 function plate(e,time){
  const h=actor(e.id,()=>target(e));h.root.position.set(e.x,e.y,e.z);h.root.rotation.y=e.yaw;
  const dead=e.hp<=0,age=time-(e.struck??-1),fall=Math.min(1,(time-e.diedAt)*3.2);
  h.face.rotation.x=dead?-1.5*fall*fall:-.16*Math.sin(Math.PI*Math.min(1,age*5));
  for(const b of h.bulbs)b.material=dead?dark:age<.12?hit:e.range.holdFire?blue:e.hp<e.max/2?scarlet:lit;
  if(h.arms.length){
   // The battering pads extend on the last beat before contact.
   const swing=dead?0:Math.max(0,1-Math.abs(e.cool>1.3?e.cool-1.6:e.cool)/.29);
   for(const {pad,elbow} of h.arms){
    pad.position.z=.272+swing*.452;
    elbow.position.z=.08+swing*.226;elbow.scale.z=.284+swing*.452;
   }
  }
  for(const [i,q] of (e.range.marks??[]).entries()){
   let scar=h.scars[i];
   if(!scar){
    scar=mesh(h.face,ring,lit,q.x,.91+q.y,.044,.019,.019);
    mesh(scar,ring,ink,0,0,.0007,.66,.66);
    h.scars.push(scar);
   }
   scar.material=q.grade===10?hit:lit;
   scar.position.set(q.x,.91+q.y,.044+.00004*i);
  }
 }
 function drop(event,time,w){
  if(!event.drop)return;
  const at=w?.userData.feedAt;
  const m=w?.getObjectByName(event.weapon===w.name?w.userData.container:'paired-tank');
  if(m)m.updateWorldMatrix(true,true);
  const start=m?new T.Box3().setFromObject(m).getCenter(new T.Vector3()):
   at?w.localToWorld(new T.Vector3(...at)):new T.Vector3(event.x,event.y+1.23,event.z);
  falls.set(event.id,{start,time});
 }
 function ground(feeds,time,finish,player,service){
  const list=feeds?.ground??[];
  for(const q of list){
   // Dormant objects retain their serial and remaining fill on the site.
   if(player&&(q.x-player.x)**2+(q.z-player.z)**2>48**2){falls.delete(q.id);continue;}
   const h=actor('dropped-feed-'+q.id,()=>{
    const root=buildFeed(q.weapon,finish(q.weapon),service?.(q.weapon)?.parts);root.rotation.z=-Math.PI*.5;
    root.userData.number=q.id;root.userData.rounds=q.rounds;
    const profile=armProfile(q.weapon);
    const level=q.rounds/(q.capacity??profile.magCapacity);
    setContainerLevel(root,level);
    if(profile.feed==='cell')chargeBars(root,level);
    const floor=-new T.Box3().setFromObject(root).min.y;
    return {root,floor};
   });
   const {root,floor}=h,end=new T.Vector3(q.x,q.y+.005+floor,q.z),f=falls.get(q.id);
   let t=1;
   if(f){
    const age=time-f.time;
    const duration=Math.sqrt(2*Math.max(.02,f.start.y-end.y)/9.81);
    t=Math.min(1,age/duration);
    root.position.copy(f.start).lerp(end,t);root.position.y=f.start.y+(end.y-f.start.y)*t*t;
    const bounce=Math.max(0,age-duration);
    if(bounce<.146)root.position.y+=.023*Math.sin(bounce/.146*Math.PI);
    else falls.delete(q.id);
   }else root.position.copy(end);
   root.rotation.set((1-t)*.38,q.yaw+.48*t,-Math.PI*t*.5,'YXZ');
  }
  if(!list.length)falls.clear();
  else for(const n of falls.keys())if(!list.some(m=>m.id===n))falls.delete(n);
 }
 const dot=mesh(root,ballG,scarlet,0,0,0);dot.visible=false;dot.name='laser-pointer';
 function pointer(p,weapon,active){
  dot.visible=false;if(!active||!weapon?.userData.accessory)return;
  const at=weapon.localToWorld(new T.Vector3(...(weapon.userData.pointerMuzzle??weapon.userData.accessory)));
  const cp=Math.cos(p.pitch),direction=new T.Vector3(Math.sin(p.yaw)*cp,Math.sin(p.pitch),Math.cos(p.yaw)*cp);
  const start=new T.Vector3(p.x,p.y+(p.crouch?1.05:1.6),p.z);
  const d=rayDistance(site,start.toArray(),direction.toArray(),60);
  const to=start.addScaledVector(direction,d).sub(at),length=to.length();to.normalize();
  const obstacle=rayDistance(site,at.toArray(),to.toArray(),length);
  if(obstacle>=59.98)return;
  dot.position.copy(at).addScaledVector(to,Math.max(0,obstacle-.014));
  dot.scale.setScalar(.011+.0018*obstacle);dot.visible=true;
 }
 const shells=[],shellG=keep(new T.CylinderGeometry(.0055,.006,.028,8));
 const brass=paint('brass',0xb68947),red=paint('spent',0x973623);
 function eject(weapon,player,atTime,policy,number=1){
  if(!weapon||!['per-shot','retained-until-reload','pump-cycle'].includes(policy))return;
  const pump=policy==='pump-cycle';
  for(let i=0;i<Math.min(8,number);i++){
   const h=shells.find(q=>!q.live)??(shells.length>=28?shells.shift():{mesh:mesh(root,shellG,brass,0,0,0)});
   if(!shells.includes(h))shells.push(h);
   h.live=true;h.mesh.name='discarded-case';h.mesh.visible=false;h.mesh.material=pump?red:brass;
   h.mesh.scale.setScalar(pump?1.55:1);
   const start=weapon.localToWorld(new T.Vector3(-.044,.051,weapon.userData.pistol?.026:.115));
   const v=1.35+.43*Math.cos(atTime*2+i*11),d=player.yaw+.1*i;
   const dir=new T.Vector3(-Math.cos(d),0,Math.sin(d));
   const max=rayDistance(site,start.toArray(),dir.toArray(),1.72);
   Object.assign(h,{start,dir,d,v,when:atTime+(pump?.24:i*.013),max:Math.max(0,max-.026)});
  }
 }
 function updateCases(time){
  for(const s of shells)if(s.live){
   const age=time-s.when;
   if(age<0)continue;
   if(age>1.92){s.live=s.mesh.visible=false;continue;}
   const m=s.mesh;m.visible=true;
   m.position.copy(s.start).addScaledVector(s.dir,Math.min(s.max,s.v*Math.min(age,.76)));
   const floor=site.ground(m.position.x,m.position.z)+.007*s.mesh.scale.x;
   const height=s.start.y+.95*age-4.905*age*age;
   const bounce=Math.max(0,age-(.95+Math.sqrt(.9025+19.62*Math.max(0,s.start.y-floor)))/9.81);
   m.position.y=Math.max(height,floor)+(bounce<.19?.04*Math.sin(bounce/.19*Math.PI):0);
   m.rotation.set(height>floor?age*27:Math.PI*.5,s.d+Math.min(age,.76)*11,0,'YXZ');
  }
 }
 return {ground,plate,drop,pointer,eject,updateCases};
}
