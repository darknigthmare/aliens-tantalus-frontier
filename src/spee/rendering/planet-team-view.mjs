// A field roster uses the same identities, clothing and walk cycles as
// the patrol. A Marine leaves the seat model only during the hatch motion.
import {createCareView} from './survival-view.mjs';
import {buildHuman,animateHuman,initFigures,figuresReady} from './figures.mjs';
import {CREW} from '../game/crew.mjs';
import {crewLook} from '../game/marine-kit.mjs';
import {VACUUM_LOOK,readWardrobe,outfitById} from '../game/wardrobe.mjs';
import {aperture,compartments} from '../game/patrol-surface.mjs';
import {at,planar} from '../game/patrol-chart.mjs';
const colors={leader:0xc9a338,medic:0xc66046,technician:0xda7239,scout:0x639f76,synthetic:0x808d9a,pilot:0xc39f80};
function insignia(K,g,m){
 const {T,keep,mesh}=K,canvas=document.createElement('canvas');
 canvas.width=384;canvas.height=90;
 const ctx=canvas.getContext('2d'),texture=keep(new T.CanvasTexture(canvas));
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const mat=keep(new T.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false,depthWrite:false}));
 const label=mesh(g,keep(new T.PlaneGeometry(1.13,.265)),mat);
 label.name='team-link-'+m.id;label.visible=false;
 let last='';
 return (show,observer,selected)=>{
  if(!(label.visible=show))return;
  const hp=Math.ceil(m.hp),badge=[hp,+selected,+m.down].join('/');
  if(last!==badge){
   last=badge;
   const hue=m.down?'#ff8b67':selected?'#ffd477':'#a2eed6';
   ctx.clearRect(0,0,384,90);ctx.fillStyle='#06110fd8';ctx.fillRect(0,0,384,90);
   ctx.font='bold 38px monospace';ctx.fillStyle=hue;ctx.textAlign='left';
   ctx.fillText(m.name.split(' ').at(-1).toUpperCase(),14,52,244);
   ctx.textAlign='right';ctx.fillText(m.down?'+':hp+'%',368,52,94);
   ctx.fillStyle='#495459';ctx.fillRect(14,68,354,8);
   ctx.fillStyle=hue;ctx.fillRect(14,68,354*hp/100,8);texture.needsUpdate=true;
  }
  label.position.set(m.x,m.y+(m.down?.82:2.22),m.z);
  label.rotation.y=Math.atan2(observer.x-m.x,observer.z-m.z);
  label.scale.setScalar(Math.min(2,Math.max(.67,planar(m,observer)/7)));
 };
}
function ladder(K,root,site){
 if(site.ship.shape!=='drop')return ()=>{};
 const {box,metal,node,rod}=K,q=site.state.main;
 const hatch=aperture(site.ship),edge=site.motors.door('ship'),top=compartments(site.ship).deck;
 const bottom=site.land.ground(edge.x,edge.z)-q.y;
 const g=node(root,'passenger-ladder',q.x,q.y,q.z);g.rotation.y=q.yaw;
 const dark=metal(0x343a38),yellow=metal(0xddaa4a);
 const rows=Array.from({length:8},(_,i)=>{
  const t=(i+1)/8,a=node(g,'step',hatch.x*(.36+.64*t),top+(bottom-top)*t,hatch.z);
  box(a,dark,.31,.061,.9,0,0,0);box(a,yellow,.034,.009,.87,-.126,.04,0);
  const stepX=-hatch.x*.64/8,stepY=(top-bottom)/8;
  for(const z of [-.395,.395]){
   rod(a,dark,[0,-.054,z],[stepX,stepY-.054,z],.05);
   rod(a,dark,[0,.76,z],[stepX,stepY+.76,z],.021);
   if(i%2||!i)rod(a,yellow,[0,.01,z],[0,.76,z],.022);
  }
  return a;
 });
 return ()=>{
  g.visible=q.door>.01&&site.state.transfer?.unit!=='main';
  for(let i=0;i<rows.length;i++)rows[i].visible=i<Math.ceil(q.door*rows.length);
 };
}
function carryView(K,eye,site,wear){
 const {node,box,rod,metal}=K,s=site.state;
 let arms=null,standIn=null,held=null;
 function grip(){
  const o=node(eye,'evacuation-harness',-.121,-.16,-.355);
  const glove=metal(0x47473b),kit=metal(0x625d49),strap=metal(0x9c692d),buckle=metal(0x9da098);
  rod(o,kit,[-.09,-.22,.21],[-.018,-.044,.02],.041);
  box(o,glove,.081,.079,.062,-.01,-.015,.009,.32,.16);
  for(let i=0;i<4;i++)box(o,glove,.015,.045,.028,-.032+.019*i,.008,-.025);
  box(o,glove,.027,.049,.027,.038,.007,-.004,.34,.19,.63);
  box(o,buckle,.156,.016,.018,0,.026,-.008);
  for(const sign of [-1,1]){
   box(o,strap,.025,.32,.013,sign*.091,-.125,.003,.07,0,sign*.17);
   box(o,buckle,.032,.019,.019,sign*.06,.015,-.007);
  }
  return o;
 }
 return {update(dt){
  const active=!!s.team.carry||s.team.work?.action==='crewCarry'||s.team.work?.action==='crewExtract';
  if(!active&&!arms&&!standIn)return;
  if(active){
   held??=eye.getObjectByName('player-held');
   if(held)held.visible=false;
   if(!arms&&figuresReady()){
    const look=site.chart.site.airless?VACUUM_LOOK:outfitById(wear.outfit).look;
    arms=createCareView(K.T,eye,{look,skin:(site.profile.tone??1)%5,sex:site.profile.body==='f'?'female':'male'});
    arms.rig.name='evacuation-harness';
   }
   if(!arms&&!standIn)standIn=grip();
  }
  if(standIn){
   standIn.visible=active&&!arms;
   standIn.position.y=-.16+Math.min(s.player.moving,2)*.003*Math.sin(s.time*6);
  }
  arms?.update(dt,s.time,{drag:active,hide:!active});
 },dispose(){arms?.dispose();standIn?.removeFromParent();}};
}
export function createSurfaceTeamView(K,root,site,contact,eye){
 const s=site.state;if(!s.crew.length)return null;
 initFigures(K.T);
 const group=K.node(root,'landed-marines'),bridge=ladder(K,group,site);
 const wear=readWardrobe(site.wardrobe),harness=carryView(K,eye,site,wear);
 const rows=s.crew.map((m,i)=>{
  const data=CREW[m.id]??{},airless=site.chart.site.airless;
  const look=airless?{...VACUUM_LOOK,armor:colors[m.cls]??VACUUM_LOOK.armor}:
   crewLook(outfitById(wear.squad).look,{cls:m.cls,name:m.name},wear.parts);
  const options={outfit:'marine',look,sex:data.sex??'male',skin:data.skin??i,hair:data.hair??0,
   seed:data.seed??i,weapon:'m41a_pulse_rifle'};
  return {m,options,actor:null,label:insignia(K,group,m),shadow:contact(K,group,site,.96,1.1)};
 });
 function update(dt,cabin=null){
  bridge();harness.update(dt);
  const observer=s.role==='ship'?at(s.main,0,4.52,10.7):s.role==='apc'?at(s.apc,0,4,-7):site.field.player;
  for(const row of rows){
   const {m,label,shadow}=row;
   const d=planar(m,observer),selected=s.team.selected===m.id;
   const seat=cabin&&m.mount?.unit===site.cabin?.unit()&&!m.crossing?site.cabin.deck.cabs[m.mount.unit].seats[m.mount.index]:null;
   const aboard=seat&&Math.hypot(s.player.local.x-seat.x,s.player.local.z-seat.z)>.53;
   const show=(!m.aboard||m.crossing)&&d<137&&s.team.carry!==m.id;
   label(show&&!m.crossing&&d<39&&(s.team.open||m.down||selected),observer,selected);
   shadow(m,!!show&&d<38&&!m.crossing);
   if(!show&&!aboard){if(row.actor)row.actor.root.visible=false;continue;}
   if(!row.actor){
    row.actor=buildHuman(row.options);group.add(row.actor.root);
    // A resumed casualty has already fallen before the first visible frame.
    if(m.down)row.actor.fall=1;
    row.actor.root.name='team-member-'+m.id;
   }
   const h=row.actor;h.root.visible=true;
   const mount=aboard?cabin:group;
   if(h.root.parent!==mount)mount.add(h.root);
   if(aboard){
    h.root.position.set(seat.x,site.cabin.deck.cabs[m.mount.unit].deck,seat.z);h.root.rotation.y=seat.yaw;
    const rifle=h.weapon;
    if(rifle){rifle.visible=false;h.weapon=null;}
    animateHuman(h,dt,{sit:true,speed:0,hurt:m.down});h.weapon=rifle;
    continue;
   }
   h.root.position.set(m.x,m.y,m.z);
   h.root.rotation.y=m.yaw;
   if(h.weapon)h.weapon.visible=!m.down&&!m.crossing&&!m.aid;
   animateHuman(h,dt,{speed:m.moving,aim:m.firing>0?1:m.order==='cover'?.83:m.order==='sweep'?.46:.16,
    shotAge:m.firing>0?.85-m.firing:Infinity,weaponReload:m.rifle.reloading,
    crouch:m.aid>0||m.order==='cover'&&m.travel==='arrived',hurt:m.hp<36,dead:m.down});
  }
 }
 function dispose(){
  for(const {actor:h} of rows){
   if(!h)continue;
   h.hms?.dispose();h.weapon?.userData.dispose?.();
   h.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
  }
  harness.dispose();group.removeFromParent();
 }
 return {update,dispose};
}
