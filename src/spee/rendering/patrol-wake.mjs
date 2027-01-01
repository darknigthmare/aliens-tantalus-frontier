import {treadAt} from '../game/apc-ground.mjs';
import {rng} from '../game/site.mjs';
import {clamp} from '../game/patrol-chart.mjs';
import {createEffectBatch,SHAPE as S} from './effect-batch.mjs';
import {createRibbons,RIBBON as R} from './patrol-ribbons.mjs';
import {createCanopy} from './patrol-atmosphere.mjs';
import {sampleMotor,sat} from './patrol-signals.mjs';

const sides=[-1,1],warm=0xffdea3,blue=0x65b3ff,ice=0xd4f2ff;
const zone=(v,a)=>v.systems[a>0?'port':'starboard'];
const strength=(v,a)=>sat((zone(v,a)-6)/94);

// Locations are in the same +Z forward / +X port frame as buildMotor.
// The paired swivels, intake clusters and main slots use build_dropship.py's
// XZ scale, side shifts and roof rise. Other moving nozzles use live pivots.
export function createPatrolWake(K,root,sim,moving,stage,lamps,quality,nearby=null){
 const {T,keep}=K,{chart,s}=sim,random=rng('plumes'+s.seed);
 const ribbons=createRibbons(K,root,stage,quality),canopy=createCanopy(K,root);
 const high=quality>.85,mid=quality>.6,density=high?1:mid?.73:.51;
 const batch=createEffectBatch(T,high?388:mid?260:162),{draw}=batch;
 batch.mesh.name='motor-particles';root.add(batch.mesh);
 const spill=mid?keep(new T.PointLight(blue,0,24,1.66)):null;
 if(spill)root.add(spill);
 const p=new T.Vector3(),q=new T.Vector3(),dir=new T.Vector3(),normal=new T.Vector3(0,1,0);
 const motion=new T.Vector3(),end=new T.Vector3(),events=[],tokens=new Map(),particles=[],rounds=[];
 const pool=Math.floor(batch.capacity*.76);
 let cursor=0,lastTime=s.time,dt=0,t=0,frame=0,calm=false,shake=0;
 const signed=()=>random()*2-1;
 const local=(out,o,x,y,z)=>out.set(x,y,z).applyMatrix4(o.matrixWorld);
 const orient=(o,x,y,z)=>dir.set(x,y,z).transformDirection(o.matrixWorld);
 function light(point,colour,power,reach,tag=null){
  if(tag)nearby?.jet(point,colour,power,reach,tag);
  if(!spill||power<=spill.intensity)return;
  spill.position.copy(point);spill.color.setHex(colour);spill.intensity=power;spill.distance=reach;
 }
 function countFor(key,rate){
  const token=tokens.get(key)??{n:.98,frame:-1};
  if(token.frame<frame-1)token.n=.98;
  token.frame=frame;token.n+=dt*rate*density*(calm?.45:1);
  const n=Math.min(12,Math.floor(token.n));token.n-=Math.floor(token.n);tokens.set(key,token);
  return n;
 }
 function emit(shape,point,vx,vy,vz,size,colour,alpha,life,grow=0,gravity=0){
  const o=particles[cursor]??={};
  cursor=(cursor+1)%pool;
  Object.assign(o,{t,shape,x:point.x,y:point.y,z:point.z,vx,vy,vz,size,colour,alpha,life,grow,gravity,seed:random()*27});
 }
 function displayParticles(){
  for(let i=1;i<=particles.length&&batch.count<batch.capacity;i++){
   const o=particles[(cursor-i+pool)%pool],a=t-o.t;
   if(a<0||a>=o.life)continue;
   const f=a/o.life,r=o.size*(1+o.grow*f);
   motion.set(o.x+o.vx*a,o.y+o.vy*a-o.gravity*a*a*.5,o.z+o.vz*a);
   if(o.shape===S.streak)end.set(motion.x+o.vx*.028,motion.y+(o.vy-o.gravity*a)*.028,motion.z+o.vz*.028);
   const opacity=o.alpha*(1-f*f)*(1-f*.47);
   draw(o.shape,motion,o.shape===S.streak?end:null,r,o.colour,opacity,o.shape===S.vapour?o.seed+a*.39:0,o.seed,a);
  }
 }
 function sparks(point,n,speed=6){
  if(calm)return;
  for(let i=0;i<Math.ceil(density*n);i++)emit(S.streak,point,signed()*speed,random()*speed,signed()*speed,
   .018+.031*random(),random()>.6?0xff833c:0xffdd94,.97,.18+.31*random(),-.53,12);
 }
 function jet(origin,axis,radius,length,output,colour=blue,widen=1.44){
  if(output<.012)return;
  const pulse=calm?1:1+.044*Math.sin(t*37+origin.x)+.026*Math.cos(t*22+origin.z);
  end.copy(origin).addScaledVector(axis,length*(.15+.85*output)*pulse);
  const k=(.22+.78*output)*(calm?.69:1);
  if(nearby?.active)nearby.jet(origin,colour,Math.min(52,68*radius)*output*(calm?.69:1),clamp(length*1.6,3,18),'jet');
  ribbons.send(R.jet,origin,end,radius,radius*widen,colour,k,0,1,(calm?0:t*14)+origin.x*.1);
  draw(S.glow,origin,null,radius*2.85,colour,.79*k);
  draw(S.glow,origin,null,radius*1.1,0xfffbdb,.9*k);
 }
 function dropship(m,o){
  const {v,thrust,entry,lift,launch}=m;
  for(const a of sides){
   const drive=strength(v,a),power=thrust*drive;
   if(!drive)continue;
   const hot=entry>.29?0xff9446:0x72adff;
   // Paired louvres on the dorsal engine.
   local(p,o,a*1.455,5.95,-5.22);
   jet(p,orient(o,0,-.021,-1),.52,6.6,power,hot,1.86);
   // Seven tubes per nacelle feed a common hot stream.
   local(p,o,a*2.925,4.53,1.22);
   jet(p,orient(o,a*.038,-.051,-1),.32,4.9,power,hot);
   if(mid&&!calm)for(let i=0;i<6;i++){
    const angle=Math.PI*i/3;
    local(p,o,a*(2.925+.217*Math.cos(angle)),4.53+.145*Math.sin(angle),1.22);
    draw(S.glow,p,null,.12,ice,power);
   }
   for(const z of [-2.43,-4.08]){
    local(p,o,a*2.497,4.15,z-.264);
    const vertical=lift*drive;
    jet(p,orient(o,a*.71,-.54,-.48),.236,3.8,vertical,0x9ecfff,2.18);
   }
   if(launch||v.airborne){
    // Downward component of vectored thrust below the sponsons.
    local(p,o,a*3.13,2.99,4.65);
    jet(p,orient(o,a*.18,-1,-.12),.34,Math.min(m.clearance+2.55,5.5),lift*drive*.91,0x82c4ff,2.85);
   }
  }
  local(p,o,0,4.95,-6.04);
  light(p,entry>.29?0xff7c39:blue,thrust*34*Math.max(strength(v,-1),strength(v,1)),16);
 }
 function propulsion(m,{root:o,parts}){
  const {v,spec,shape,sky,ship,entry,thrust}=m,[w,h,l]=spec.size;
  if(!o.visible||(!sky&&!ship))return;
  if(m.on&&shape==='drop')dropship(m,o);
  else if(m.on&&parts.jets.length){
   for(const nozzle of parts.jets){
    nozzle.getWorldPosition(p);
    const a=motion.subVectors(p,o.position).dot(orient(o,1,0,0));
    const r=nozzle.scale.x;
    const vector=shape==='probe'?orient(o,0,-1,0):orient(o,0,0,-1);
    p.addScaledVector(vector,.5*nozzle.scale.y);
    jet(p,vector,r,ship?r*8:r*7,thrust*strength(v,a),ship?0x70e2ff:blue,ship?1.7:1.39);
   }
  }else if(m.on&&spec.key==='sulaco'){
   const k=l/386.91;
   local(p,o,0,53.97*k,-186*k);jet(p,orient(o,0,0,-1),15*k,91*k,thrust,0x889dff);
  }else if(m.on&&spec.key==='nostromo'){
   const k=l/265.44;
   for(const a of [-1,0,1]){
    local(p,o,a*62.5*k,(a?30.8:34.5)*k,(a?-117.6:-127.6)*k);
    jet(p,orient(o,0,0,-1),13*k,84*k,thrust*(a?strength(v,a):1),0xffb069);
   }
  }else if(m.on&&shape==='arc'){
   for(let i=0;i<17;i+=2){
    const arm=o.getObjectByName('frame-'+i);if(!arm)continue;
    arm.updateWorldMatrix(true,false);local(p,arm,w*.101,0,0);
    draw(S.glow,p,null,w*.09,0x6bfdc8,thrust*.8);
   }
  }
  if(!sky||!v.airborne)return;
  const vapour=m.air*sat(m.bank*.77+m.gust*.27+m.ratio*.74+m.v.stress*.35-.23);
  if(vapour>.03){
   for(const {o:wing,a} of parts.wings){
    wing.updateWorldMatrix(true,false);
    if(shape==='drop')local(p,wing,a*1.34,-.29,-1.34);
    else local(p,wing,a*w*.295,0,-l*.158);
    ribbons.trace('tip'+a,R.vortex,p,v.yaw,.073*w/10,0xeefbff,vapour*.86,
     {life:1.55+vapour*1.65,spacing:1.48,spread:.52,x:m.wind.x*.37,y:.28,z:m.wind.z*.37});
   }
  }
  if(entry>.025){
   for(const a of sides){
    const x=shape==='drop'?3.26:w*.24;
    local(p,o,x*a,h*.62,shape==='drop'?7.34:l*.32);
    draw(S.glow,p,null,h*.68,0xff6327,entry*(calm?.22:.51));
    ribbons.trace('entry'+a,R.vortex,p,v.yaw,w*.055,0xff7548,entry*(calm?.26:.67),
     {life:.77,spacing:1.3,spread:1.25});
    const n=countFor('shear'+a,18*entry);
    for(let i=0;i<n;i++)emit(S.streak,p,signed()*7-v.vx*.14,signed()*3-v.vy*.14,signed()*5-v.vz*.43,
     .09,0xffb65d,.78,.26+random()*.23,-.52);
   }
   local(p,o,0,h*.66,l*.34);light(p,0xff673a,entry*135,22,'plasma');
  }
 }
 function wash(m,o){
  const {v,spec,ground,shape,lift,clearance,hangar,wet,pad}=m;
  if(!m.on||!lift||clearance>=15||!ground&&!m.sky)return;
  const [w,,l]=spec.size,pressure=lift*(1-clearance/15);
  const radius=(shape==='drop'?4.1:w*.42)*(1+clearance*.06);
  const intensity=hangar?.23:pad?.47:1;
  const tint=hangar?0xccdeec:wet?0x9eaead:pad?0xb7b8ac:0xc2a07e;
  for(const a of sides){
   if(shape==='hover'){
    local(p,o,a*w*.425,.13*spec.size[1],-l*.39);local(q,o,a*w*.425,.13*spec.size[1],l*.39);
    ribbons.send(R.light,p,q,.28,.41,0x68e4ff,.64*m.thrust);
   }
   const n=countFor('wash'+m.unit+a,(32+pressure*52)*intensity);
   for(let i=0;i<n;i++){
    const angle=signed()*1.23,r=radius*(.37+random()*.72),x=a*Math.cos(angle),z=Math.sin(angle);
    local(p,o,x*r,0,z*r+l*.024);
    p.y=(hangar?chart.surface(v):stage.surfaceHeight(p.x,p.z))+.22;
    const spread=(ground?2:6)*pressure*(1+random());
    orient(o,x,0,z);
    emit(S.vapour,p,dir.x*spread,.46+random(),dir.z*spread,.53+random()*.88,tint,
     .58*pressure,1.1+random()*.87,1.79);
    if(wet)emit(S.drops,p,dir.x*spread,1.8+random()*1.6,dir.z*spread,.74,ice,.87,.43,1,7.61);
   }
  }
 }
 const dirt=new Map();
 function soilOnWheel(m,o,axis,key,side,mud,water){
  const was=dirt.get(key)??0;
  const amount=sat(was+dt*(mud&&m.rolling?2.45:water&&m.rolling?-1.42:-.033));
  if(!amount){dirt.delete(key);return;}
  dirt.set(key,amount);
  if(!o.visible)return;
  // Follow the rolling tyre face. Lower splash on the hull stays in body space.
  orient(axis,side,0,0);
  for(let i=0;i<3;i++){
   const angle=i*2.08;
   local(motion,axis,side*.305,.51*Math.sin(angle),.51*Math.cos(angle));
   draw(S.film,motion,dir,.145,0x563e27,.86*amount,i,axis.position.z);
  }
  if(m.v.door>.01&&side<0)return;
  const z=Math.sign(axis.position.z);
  orient(o,side,0,0);
  for(let i=0;i<3;i++){
   local(motion,o,side*1.508,.46+.11*i,z*(1.12-.165*i));
   draw(S.film,motion,dir,.193-.034*i,0x64472c,amount*(.84-.11*i),i,i+z);
  }
 }
 function tyre(m,o,index,contact,width,side,mark,axis){
  const {v,shape,slip,ratio,tracked,unit,brake}=m;
  const key=unit+index,ground=treadAt(chart,contact.x,contact.z);
  const mud=ground.kind==='mud',water=ground.kind==='water',depth=ground.depth/.17;
  if(shape==='apc')soilOnWheel(m,o,axis,key,side,mud,water);
  if(!m.rolling)return;
  const under=stage.surfaceHeight(contact.x,contact.z);
  contact.y=under+.055;
  const pad=chart.landPads.some(p=>Math.hypot(contact.x-p.x,contact.z-p.z)<20);
  if(mark&&!pad){
   if(water){
    ribbons.trace(key,R.foam,contact,v.yaw,width*1.43,ice,.28+depth*.39,{spacing:.46,life:1.04,spread:.23});
   }else{
    const kind=tracked?R.tread:slip>.5?R.skid:R.tyre;
    ribbons.trace(key,kind,contact,v.yaw,width,mud?0x241d17:0x49352b,mud?.87:.65+slip*.26,
     {spacing:tracked?.52:shape==='bike'?.34:.59,life:mud?14:8});
   }
  }
  if(water&&ratio>.034){
   const splash=(.19+.57*ratio)*(.65+.37*Math.sin(t*31+index));
   motion.copy(contact);motion.y=under+.041;
   draw(S.ring,motion,normal,width*(1.71+splash+depth),ice,splash*.76);
  }
  const scrub=sat(ratio+slip*.53);
  const h=tracked?1.12:shape==='bike'?.58:.93;
  const n=countFor('tyre'+key,(water?35:mud?29:19)*(pad?slip*.42:1)*(.13+.87*scrub)*h);
  for(let i=0;i<n;i++){
   orient(o,side*(.35+random()),0,v.speed>0?-1:1);
   const shove=(.65+2*scrub+depth)*random();
   motion.copy(contact);motion.x+=width*signed();motion.z+=width*signed();
   if(mud||water){
    emit(S.drops,motion,dir.x*shove,1.14+random()*(2.45+depth*2.44),dir.z*shove,.92*h,
     mud?0x62401c:0xabccd9,.98,.48+ratio*.28,.84,10);
    emit(S.drops,motion,dir.x*shove*.71,1.5+random(),dir.z*shove*.8,.58*h,
     mud?0x9e7a56:0xe9f9ff,.86,.46,1.43,7);
   }
   emit(S.vapour,motion,dir.x*shove,.41+random()*.76,dir.z*shove,
    h*(.47+scrub*.41),mud?0x9d8161:water?0xb7d8ec:pad?0x8e9293:0xc8a783,
    mud?.24:water?.31:.48+scrub*.26,.91+random()*.71,1.43);
  }
  if(v.wheels[index%4]<26&&(brake||ratio>.16)&&countFor('shred'+key,ratio*9))sparks(contact,4,4);
 }
 function groundMotion(m,{root:o,parts}){
  if(m.held||!m.rolling&&!dirt.size||m.hangar||m.shape==='hover')return;
  const {v,spec,shape,tracked}=m,[w,,l]=spec.size;
  if(shape==='loader'){
   const step=Math.floor(Math.abs(v.rotor)*1.6);
   if(lastFoot!==step){
    lastFoot=step;local(p,o,(step%2?1:-1)*.34,.075,.29);
    for(let i=0;i<4;i++)emit(m.wet?S.drops:S.vapour,p,signed(),.51+random(),signed(),.47,
     m.wet?ice:0xbba889,.56,.47,.42,m.wet?5:0);
   }
   return;
  }
  const axles=o.userData.wheels??parts.wheels;
  for(const [i,wheel] of axles.entries()){
   const axis=wheel.ax??wheel,x=axis.position.x,z=axis.position.z;
   const rear=v.speed>0?z<0:z>0;
   if(tracked&&Math.abs(z)<l*.36)continue;
   axis.getWorldPosition(p);
   const width=shape==='apc'?.29:w*(tracked?.117:shape==='bike'?.15:.102);
   tyre(m,o,i,p,width,Math.sign(x)||1,rear&&Math.abs(z)>l*.21,axis);
  }
 }
 let lastFoot=-1;
 function seaMotion(m,o){
  const {v,spec,ratio,submerged,shape,rolling}=m,[w,h,l]=spec.size;
  if(!rolling)return;
  for(const a of sides){
   if(submerged){
    local(p,o,a*w*.42,h*.26,-l*.5);
    const n=countFor('prop'+a,10+ratio*26);
    for(let i=0;i<n;i++)emit(S.bubbles,p,signed()*.31-v.vx*.12,.58+random()*.73,signed()*.51-v.vz*.15,
     .37+random()*.32,0xc0fbff,.88,.79+random()*1.28,1.12);
   }else{
    const bow=shape==='hydrofoil'?.48:.35;
    local(p,o,a*w*.31,0,l*bow);
    p.y=stage.surfaceHeight(p.x,p.z)+.08;
    orient(o,a,0,0);
    const n=countFor('bow'+a,ratio*47);
    for(let i=0;i<n;i++)emit(S.drops,p,dir.x*(1+random()*2),.9+random()*2.6,dir.z*(1+random()*2),
     .63+random()*.57,ice,.88,.65,1.12,8.35);
    const scale=ratio*(shape==='hydrofoil'?1.5:1);
    ribbons.trace('surf'+a,R.foam,p,v.yaw,.42,ice,.09+scale*.65,
     {life:3.71,spacing:.55,spread:.79,x:dir.x*2.15*scale,z:dir.z*2.15*scale});
   }
  }
  if(!submerged){
   local(p,o,0,0,-l*.46);
   ribbons.trace('surf',R.foam,p,v.yaw,w*.31,ice,ratio*.88,{spacing:.63,spread:.52,life:5.2});
  }
 }
 function railMotion(m,o){
  if(!m.rolling)return;
  const {v,spec,shape,ratio,brake}=m,[w,h,l]=spec.size;
  for(const a of sides){
   if(chart.shaft)local(p,o,a*w*.48,h*.16,0);
   else local(p,o,a*w*.32,.128,-l*.37);
   if(shape==='maglev'){
    local(q,o,a*w*.32,.128,l*.37);ribbons.send(R.light,p,q,.29,.26,0x79aaff,.29+.57*ratio);
   }else if(brake||v.systems.gear<44){
    if(countFor('rail'+a,ratio*9))sparks(p,6);
    draw(S.glow,p,null,.39,warm,ratio*.72);
   }
  }
 }
 function casualties(m,o){
  const {v,spec,unit,shape,ship,submerged,water}=m,[w,h,l]=spec.size;
  if(!v.hit&&!m.damage&&!v.lost)return;
  for(const area of ['port','starboard','hull','sensors','glass','gear']){
   const side=area==='port'?1:area==='starboard'?-1:0;
   const hit=v.hit>.01&&v.damaged===area;
   const bad=sat((72-v.systems[area])/72);
   if(!hit&&(!bad||!side&&area!=='hull'))continue;
   if(area==='gear')local(p,o,(v.steer<0?-1:1)*w*.36,.34,l*.31);
   else if(area==='glass')local(p,o,0,h*.72,l*.39);
   else if(area==='sensors')local(p,o,0,h*.96,l*.12);
   else if(shape==='drop')local(p,o,side*2.9,side?4.51:6.11,side?1.15:-1.6);
   else local(p,o,w*.37*side,h*(side?.66:.83),-l*(side?.35:.27));
   const scale=clamp(w*.24,.49,ship?8:1.75);
   if(hit&&v.hit>.45){
    if(countFor('spark'+unit,32))sparks(p,6);
    draw(S.glow,p,null,scale*1.76,0xff6821,v.hit*(calm?.22:.78));
   }
   if(!bad||!side&&area!=='hull')continue;
   const n=countFor('smoke'+unit+area,(v.lost?26:14)*bad);
   const floating=water&&submerged;
   const vacuum=m.air<.075&&!m.hangar;
   for(let i=0;i<n;i++){
    const dx=signed()*.62+m.wind.x*m.air-v.vx*.052;
    const dz=signed()*.62+m.wind.z*m.air-v.vz*.052;
    emit(floating?S.bubbles:S.vapour,p,dx,1.43+m.air*random(),dz,
     scale*(.83+random()*.52),floating?ice:vacuum?0xabadbf:0x2c292b,
     .48+bad*.46,(vacuum?.64:1.53)+random()*.61,1.64);
   }
   if(floating||bad<.6||vacuum)continue;
   const out=calm?.84:.88+.12*Math.sin(t*23+side);
   end.copy(p);end.y+=scale*(1+bad)*out;end.x+=.16*m.wind.x;end.z+=.13*m.wind.z;
   ribbons.send(R.fire,p,end,.82*scale,.55*scale,0xffc936,bad*out,0,1,calm?0:t*8);
   draw(S.glow,p,null,scale*1.46,0xff6617,bad*.56);
   light(p,0xff5425,scale*21*bad*out,scale*9,'fire');
  }
 }
 function lighting(m,{root:o,parts}){
  const {v,shape,spec,sky,ship,ground,submerged,entry,inside}=m,[w,h,l]=spec.size;
  if(v.lost||!v.lights||shape==='loader')return;
  const drop=shape==='drop',apc=shape==='apc',on=sim.active()===m.unit;
  if(!ship&&shape!=='probe'&&shape!=='lift')for(const [i,a] of sides.entries()){
   const lamp=parts.lights[m.rail?i+2:i];
   if(drop)local(p,o,a*2.985,3.58,7.708);
   else if(apc)local(p,o,a*.82,.446,4.039);
   else if(lamp){
    lamp.getWorldPosition(p);p.addScaledVector(orient(o,0,0,1),.072);
   }else if(parts.lights.length)continue;
   else local(p,o,a*w*.26,h*.47,l*.48);
   const reach=submerged?16:sky?42:25;
   q.copy(p).addScaledVector(orient(o,a*.032,sky?-.132:-.043,1),reach);
   if(on){
    const L=lamps[i];L.position.copy(p);L.target.position.copy(q);
    L.angle=sky?.28:.39;L.distance=reach*1.9;L.intensity=submerged?137:sky?290:189;
   }
   if(!inside)draw(S.glow,p,null,sky?.86:.47,warm,calm?.43:.88);
   if(!inside||submerged)ribbons.send(R.light,p,q,sky?.34:.156,reach*.16,submerged?ice:warm,
    (submerged?.32:sky?.027+m.bank*.13:.059+m.wet*.046)*(on&&nearby?.active ? .74:1));
  }
  if(!o.visible)return;
  if(sky||ship)for(const a of sides){
   if(drop&&parts.lights.length>=2)parts.lights[a<0?0:1].getWorldPosition(p);
   else if(shape==='arc'||shape==='probe')continue;
   else if(spec.key==='nostromo')local(p,o,a*80.3*l/265.44,42*l/265.44,-46*l/265.44);
   else if(spec.key==='sulaco')local(p,o,a*23.4*l/386.91,54*l/386.91,-142*l/386.91);
   else if(parts.wings.length){
    const hinge=parts.wings.find(wing=>wing.a===a)?.o;if(!hinge)continue;
    const width=w*(shape==='crane'?.31:shape==='shuttle'||shape==='lifeboat'?.54:.226);
    hinge.updateWorldMatrix(true,false);local(p,hinge,a*(w-width)*.4595,.068*h,-l*.062);
   }else if(ship)local(p,o,a*w*.506,h*.474,-l*.35);
   else continue;
   const pulse=calm?.61:.56+.33*Math.pow(Math.max(0,Math.sin(t*3.2)),6);
   draw(S.glow,p,null,ship?w*.042:1.04,a>0?0xff3e29:0x44f0b4,pulse);
   if(drop){
    local(p,o,a*.45,5.2,-12);draw(S.glow,p,null,.39,a>0?0xff5541:ice,.44+entry*.3);
   }
  }
  if(drop&&v.gear>0&&v.gear<1)for(const leg of o.userData.gear??[]){
   const pad=leg.getObjectByName(leg.name.replace('gear','pad'))??leg;
   pad.getWorldPosition(p);draw(S.glow,p,null,.53,m.gear?0xffa036:0xff2814,.61);
  }
  if(m.rail&&shape!=='lift')for(let i=0;i<2;i++){
   parts.lights[i]?.getWorldPosition(p);p.addScaledVector(orient(o,0,0,-1),.106);
   draw(S.glow,p,null,.66,0xff3316,m.brake?.98:.31);
  }
  if(ground&&(m.brake||apc))for(const a of sides){
   if(apc)local(p,o,a*1.28,1.494,-3.046);
   else local(p,o,a*w*.33,h*.49,-l*.47);
   draw(S.glow,p,null,m.brake?.59:.31,m.brake||a<0?0xff3316:0xffd5a5,m.brake?.91:.39);
  }
 }
 // The M577 sends each barrel's actual world socket, not the midpoint of
 // its hull. Preserve the previous tracer briefly during paired discharges.
 function mounted(e){
  p.copy(e.from);q.copy(e.end);
  const span=p.distanceTo(q);
  if(!(span>.002))return;
  if(rounds.length>=12)rounds.shift();
  const roof=e.turret==='roof';
  rounds.push({t,span,roof,o:p.clone(),d:dir.subVectors(q,p).normalize().clone()});
  shake=Math.max(shake,roof?.177:.119);
  const angle=e.barrel?1:-1;
  for(let i=0;i<(calm?1:roof?5:3);i++)emit(S.vapour,p,
   dir.x*(1+random())+angle*random(),.47+random(),dir.z*(1+random())+signed(),roof?.48:.29,
   0xadc2bb,calm?.046:.23,.36+.13*random(),1.42);
  if(e.hit){sparks(q,roof?14:7,9);return;}
  if(!e.wall)return;
  const wet=treadAt(chart,q.x,q.z).kind!=='dry';
  for(let i=0;i<(calm?2:roof?12:7);i++)emit(wet?S.drops:S.vapour,q,
   signed()*3,random()*(wet?6:2),signed()*3,wet?.25:.63,wet?ice:0xbda387,
   calm?.19:.54,wet?.62:.87,.87,wet?9.8:1);
 }
 function salvos(){
  for(let i=rounds.length-1;i>=0;i--){
   const {t:start,span,roof,o,d}=rounds[i],age=t-start;
   if(age>.112||age<0){rounds.splice(i,1);continue;}
   const k=Math.max(0,1-age/(roof?.098:.067)),r=roof?.217:.141;
   const glow=k*(calm?.19:.96);
   if(k>.01){
    end.copy(o).addScaledVector(d,Math.min(span,r*(2.5+1.6*k)));
    draw(S.cone,o,end,r,0xffd697,glow,0,t);
    draw(S.glow,o,null,r*3.65,0xff9a47,glow);
    draw(S.glow,end,null,r*1.76,0xfff0b5,glow*.85);
    // Place the reflected light in front of the bore. Lighting the roof
    // directly at the socket would wash out the plates under the tubes.
    motion.copy(o).addScaledVector(d,r*2.7);motion.y+=r*.74;
    light(motion,0xffb064,(roof?42:27)*glow,roof?4.95:4.1,'turret');
   }
   const head=Math.min(span,age*860+(roof?12:8)),tail=Math.max(.08,head-(roof?12:8));
   if(head>tail){
    p.copy(o).addScaledVector(d,tail);q.copy(o).addScaledVector(d,head);
    draw(S.line,p,q,roof?.032:.019,0xffc674,(1-age/.112)*(calm?.19:.89));
    if(!calm)draw(S.glow,q,null,r*.89,0xffd992,.67*(1-age/.112));
   }
  }
 }
 function processEvents(){
  for(const e of events){
   if(e.key==='crewShot'){
    p.copy(e.from);q.copy(e.end);
    if(p.distanceToSquared(q)<.001)continue;
    dir.subVectors(q,p).normalize();motion.copy(p).addScaledVector(dir,.58);
    end.copy(motion).addScaledVector(dir,.37);
    draw(S.cone,motion,end,.113,warm,calm?.26:.87,0,t);
    draw(S.glow,motion,null,.32,0xffb345,calm?.26:.75);
    draw(S.line,end,q,.015,0xffad48,calm?.14:.44);
    if(e.hit)sparks(q,5);
   }else if(e.key==='contact'){
    const v=s.main,home=chart.isHome(v),struts=moving.get('main').root.userData.gear??[];
    shake=.29;
    for(const leg of struts){
     const pad=leg.getObjectByName(leg.name.replace('gear','pad'))??leg;
     pad.getWorldPosition(p);p.y=home?v.y+.22:stage.surfaceHeight(p.x,p.z)+.21;
     for(let i=0;i<(calm?2:9);i++)emit(S.vapour,p,signed()*2,.37+random(),signed()*2,
      .39,home?0xcde3e6:0xbdae9d,.49,1.23,1.32);
    }
   }else if(e.key==='flight')shake=.16;
   else if(e.key==='impact'||e.key==='lost')shake=.32;
   else if(e.key==='mountShot'){if(e.from&&e.end)mounted(e);else shake=.065;}
  }
  events.length=0;
 }
 function buffet(m,camera,{shakeOn=true}){
  if(!shakeOn||calm||!m.pilot||m.shape==='loader'||s.transfer||s.camera==='overhead')return;
  const r=m.rumble*(m.inside?.0022:.00095),j=shake*shake*(m.inside?.078:.027);
  camera.rotateX(r*(Math.sin(t*26)+.56*Math.cos(t*38))+j*Math.sin(t*43));
  camera.rotateY(r*.71*Math.sin(t*31)+j*.34*Math.sin(t*52));
 }
 function update(delta,camera,options={}){
  t=s.time;dt=clamp(t-lastTime,0,.24);lastTime=t;frame++;
  calm=!!options.calmOn;shake=Math.max(0,shake-delta);
  batch.begin();ribbons.begin(t);
  if(spill)spill.intensity=0;
  if(!sim.loader)for(const L of lamps)L.intensity=0;
  processEvents();salvos();
  for(const [unit,motor] of moving){
   const m=nearby?.sample?.unit===unit?nearby.sample:sampleMotor(sim,unit),o=motor.root;
   if(unit===sim.active()){
    canopy.update(m,camera,dt,calm);
    buffet(m,camera,options);
   }
   if(m.held||camera.position.distanceTo(m.v)>Math.max(218,m.spec.size[2]*4.3))continue;
   o.updateWorldMatrix(true,false);
   lighting(m,motor);propulsion(m,motor);wash(m,o);
   if(m.ground)groundMotion(m,motor);
   if(m.water)seaMotion(m,o);
   if(m.rail)railMotion(m,o);
   casualties(m,o);
  }
  displayParticles();ribbons.end();batch.end();
 }
 return {batch,ribbons,canopy,spill,update,
  event(e){if(events.length<64)events.push(e);},
  dispose(){batch.dispose();ribbons.dispose();canopy.mesh.removeFromParent();spill?.removeFromParent();
   dirt.clear();tokens.clear();rounds.length=events.length=particles.length=0;}
 };
}
