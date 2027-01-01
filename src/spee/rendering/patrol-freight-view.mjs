import {animateHuman,buildForearm} from './figures.mjs';
import {at,distance,clamp} from '../game/patrol-chart.mjs';
import {station,localPlace,onBoard} from '../game/patrol-manifest.mjs';

export function freightModels(K,root,sim,{moving,bridges,passengers,human,look,profile,lang}){
 const {T,box:B,metal:M,node,stencil}=K,{s,freight:f,chart}=sim;
 const black=M(0x171b19),grey=M(0x68706e,.43,.58),gold=M(0xca8428),worn=M(0x5a603f);
 const green=M(0x779868,.4,.25,0x68d88b,1.3),amber=M(0xdca448,.43,.2,0xec7b1d,1.6);
 const marker=(p,m)=>{const a=node(root,'dispatch-point',p.x,p.y+.024,p.z);
  for(const i of [-1,1])for(const j of [-1,1]){
   B(a,m,.32,.014,.032,i*.44,0,j*.57);B(a,m,.032,.014,.29,i*.593,0,j*.44);
  }
  return a;
 };
 const dock=chart.space||chart.rail||chart.ocean;
 const units=sim.spec('main');
 for(const [i,p] of chart.pads.entries()){
  const lot=s.shipments[i],out=station(chart,units,lot);
  marker(out,worn);
  if(!dock)continue;
  const e=at(p,-units.size[0]*.5-.42,chart.ocean?.32:0,out.z-p.z+1.79);
  const mid=(out.x+e.x)/2;
  const stage=node(root,'transfer-pier',mid,e.y-.09,e.z);
  B(stage,grey,Math.abs(out.x-e.x)+2.46,.18,12.8,0,0,0);
  for(const side of [-1,1])B(stage,gold,.12,.028,12.8,side*(Math.abs(out.x-e.x)*.5+1),.101,0);
 }
 const crates=s.shipments.map((lot,i)=>{
  const crate=node(root,lot.id),code=String(i+1).padStart(2,'0');
  B(crate,worn,.61,.366,.382,0,.2,0);B(crate,gold,.635,.056,.405,0,.382,0);
  const belt=node(crate,'straps');
  for(const a of [-1,1]){
   B(crate,black,.038,.39,.39,a*.272,.195,0);
   B(crate,grey,.036,.069,.407,a*.2,.329,0);
   B(belt,black,.048,.42,.421,a*.146,.21,0);
   B(belt,grey,.073,.065,.445,a*.146,.18,0);
   stencil(crate,'C-'+code,.215,.084,0,.205,a*.192,a<0?Math.PI:0);
   K.rod(crate,grey,[a*.345,.246,-.111],[a*.345,.246,.089],.019);
   for(const z of [-.11,.087])B(crate,black,.046,.048,.041,a*.327,.246,z);
  }
  B(crate,black,.166,.018,.13,0,.419,.038);
  const lamp=B(crate,amber,.12,.015,.045,0,.435,.047);
  const label=chart.byId(lot.to)[lang()]?.split(' · ')[0]??lot.to;
  stencil(crate,label.toUpperCase(),.236,.079,0,.413,-.118,Math.PI,Math.PI*.5);
  return {crate,belt,lamp};
 });
 const belts=passengers.map(h=>{
  const buckle=node(h.root,'seat-restraint');
  for(const a of [-1,1]){
   const strap=B(buckle,black,.061,.502,.028,a*.089,.801,.176,-.27,0,-a*.316);
   strap.name='shoulder-strap';
   B(buckle,grey,.072,.054,.037,a*.13,.917,.148,-.27,0,-a*.316);
  }
  B(buckle,black,.37,.056,.042,0,.567,.231);
  B(buckle,grey,.12,.099,.063,0,.567,.238);B(buckle,green,.063,.026,.072,0,.57,.239);
  return buckle;
 });
 const target=marker(chart.pads[0],green);
 const aid=node(target,'receiving-beacon',-.75,0,.39);
 B(aid,black,.094,.92,.09,0,.46,0);B(aid,green,.119,.14,.12,0,.92,0);
 const trolley=node(root,'cargo-lift');
 B(trolley,gold,.72,.126,.52,0,.145,0);
 const ram=B(trolley,grey,.13,.8,.165,0,.46,0),deck=B(trolley,black,.68,.054,.45,0,.85,0);
 for(const side of [-1,1])for(const z of [-.15,.15])K.cyl(trolley,black,.095,.086,.34*side,.095,z,0,0,Math.PI*.5);
 const tray=node(root,'sliding-tray');
 B(tray,grey,.71,.041,.46,0,-.033,0);
 for(const side of [-1,1]){
  B(tray,black,.046,.066,.46,side*.33,-.031,0);
  B(tray,gold,.021,.072,.46,side*.354,-.029,0);
 }
 const liftPost=B(tray,black,.085,.8,.099,0,-.4,0);
 const cuffs=node(root,'freight-grip');
 for(const a of [-1,1]){
  const arm=buildForearm([a*.244,.144,-.52],[a*.344,.226,-.093],{look,skin:profile.tone??1,left:a>0});
  cuffs.add(arm);
 }
 const handles=p=>[-1,1].map(side=>at(p,.343*side,.251,-.066));
 const place=(g,p,where=root)=>{
  if(g.parent!==where)where.add(g);
  g.position.set(p.x,p.y,p.z);g.rotation.set(0,p.yaw,0);
 };
 const rider=(model,position,dt,{speed=0,gripPoint=null,talk=false,crouch=false}={})=>{
  const weapon=model.weapon;
  if(weapon){weapon.visible=false;model.weapon=null;}
  model.root.visible=true;place(model.root,position);
  animateHuman(model,dt,{speed,gripPoint,crouch,talk});
  model.weapon=weapon;
 };
 function bearer(model,m,dt){
  if(m!==f.actor||!f.frame)return false;
  const {item,grip,phase}=f.frame;
  const crouch=(phase==='lift'||phase==='place')&&item.y-m.y<.46;
  rider(model,m,dt,{speed:m.moving,gripPoint:grip>.17&&distance(item,m)<1.36?handles(item):null,crouch});return true;
 }
 function grips(){
  const held=f.carried;
  if(!held)return null;
  const pos=f.locate(held);
  return distance(s.player,pos)<1.38?handles(pos):null;
 }
 function occupants(dt,seated){
  const job=f.book.task,item=f.carried;
  for(const [i,p] of s.evacuees.entries()){
   const h=passengers[i],moving=p.id===job?.id;
   h.root.name=p.id;
   const onSeat=!moving?p.mount:job.fastener||['open','release'].includes(f.frame.phase)?p.mount:
    ['secure','close'].includes(f.frame.phase)&&onBoard(job.to.location)?{unit:job.to.location,index:job.to.slot}:null;
   const tight=moving?f.frame.seal:p.secured?1:0;
   belts[i].visible=!!onSeat&&tight>.01;belts[i].scale.x=.84+.16*tight;
   if(onSeat&&seated(h,{...p,mount:onSeat},dt))continue;
   const a=f.locate(p);
   if(!a){h.root.visible=false;continue;}
   rider(h,a,dt,{speed:moving&&!job.paused&&!job.blocked?f.frame.speed:0,talk:!moving});
  }
  cuffs.visible=!!(item&&s.camera==='cockpit'&&grips());
  if(cuffs.visible)place(cuffs,f.locate(item));
  if(item&&human.root.visible)animateHuman(human,0,{speed:s.player.moving,gripPoint:grips()});
  trolley.visible=tray.visible=false;target.visible=false;
  for(const [i,p] of s.shipments.entries()){
   const {crate,belt,lamp}=crates[i],host=onBoard(p.location)?p.location:null;
   const aim=f.locate(p),active=job?.id===p.id;
   crate.visible=!!aim;if(!aim)continue;
   if(host&&!active){
    const cabin=bridges.get(host)?.root;
    place(crate,localPlace(sim.spec(host),sim.deck.cabs[host],p),cabin?.visible?cabin:moving.get(host).root);
   }else place(crate,aim);
   const sealed=active?f.frame.seal:p.secured?1:0;
   belt.visible=sealed>.005;belt.scale.y=Math.max(.005,sealed);lamp.material=sealed>.98?green:amber;
   if(item===p||host&&f.berth(host)?.id===p.to){
    const goal=f.deliverAt(p);target.position.set(goal.x,goal.y+.025,goal.z);target.visible=true;
   }
   if(active&&f.frame.phase==='rack'){
    place(tray,aim);
    const floor=dock?s[job.hosts[0]]?.y??0:chart.surface(aim);
    const rise=Math.max(.06,aim.y-floor);
    tray.visible=true;liftPost.scale.y=rise;liftPost.position.y=-rise*.5;
   }
   if(active&&!job.agent&&!job.fastener&&['lift','carry','turn','place'].includes(f.frame.phase)){
    const ground=dock?(s[job.hosts[0]]?.y??0)+(chart.ocean?.32:0):chart.surface(aim);
    place(trolley,{...aim,y:ground});trolley.visible=true;
    const h=Math.max(.19,aim.y-ground-.031);
    ram.position.y=.075+h*.5;ram.scale.y=Math.max(.005,h-.17);deck.position.y=h;
   }
  }
 }
 function watch(eye,to,yaw,pitch){
  const job=f.book.task,frame=f.frame;
  if(!job||!frame||job.agent?.id==='player'||job.fastener||sim.loader)return;
  const subject=frame.actor??frame.item;
  // Look at the loading door as the carrier steps into the hold. Do not follow
  // a moving rack through an opaque hull with an outside camera.
  let focus=subject;
  for(const u of job.hosts){
   const access=f.access(u),v=s[u],side=(subject.x-access.x)*Math.cos(v.yaw)-(subject.z-access.z)*Math.sin(v.yaw);
   if(side>.12&&distance(v,subject)<Math.max(...sim.spec(u).size)*.69){focus=access;break;}
  }
  const unit=job.hosts.length===2&&distance(focus,f.access(job.hosts[1]))<distance(focus,f.access(job.hosts[0]))?job.hosts[1]:job.hosts[0];
  const v=s[unit];if(!v)return;
  const floor=chart.space||chart.ocean||chart.rail?v.y:chart.surface(focus);
  const origin={x:focus.x,z:focus.z,y:floor,yaw:v.yaw+clamp(yaw,-.66,.66)};
  const goal=at(origin,-4.53,2.38+pitch*1.7,-3.32);
  if(chart.isHome(v))goal.x=Math.max(goal.x,-12.43);
  const k=clamp(Math.min(job.elapsed,job.duration-job.elapsed)/.8,0,1);
  const mix=k*k*(3-2*k);
  eye.lerp(new T.Vector3(goal.x,goal.y,goal.z),mix);
  to.lerp(new T.Vector3(focus.x,Math.max(floor+.95,focus.y+.56),focus.z),mix);
 }
 return {bearer,grips,occupants,watch,crates,cuffs,trolley};
}
