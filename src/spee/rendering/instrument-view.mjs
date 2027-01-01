import {batchRigid} from './primitive-batch.mjs';
import {rayDistance} from '../game/site.mjs';

// Provisional blockouts in local metres. Every position, active state and scan
// sector belongs to the field gear simulation, including a resuming patrol.
export function createInstrumentView(T,{op,site,root,keep}){
 if(!op?.instrumentRig)return null;
 const models=new Map();
 let shapes;
 function build(id){
  const rigid=(color,metalness=.3)=>keep(new T.MeshStandardMaterial({color,roughness:.65,metalness}));
  const bright=color=>keep(new T.MeshBasicMaterial({color,toneMapped:false}));
  if(!shapes)shapes={box:keep(new T.BoxGeometry()),cyl:keep(new T.CylinderGeometry(.5,.5,1,16)),ball:keep(new T.SphereGeometry(.5,16,12)),
   rubber:rigid(0x151b1c,.04),steel:rigid(0x697577,.72),ivory:rigid(0xb2b1a3),orange:rigid(0xb66c2c)};
  const {box,cyl,ball,rubber,steel,ivory,orange}=shapes;
  const g=new T.Group();g.name='instrument-'+id;
  const part=(parent,geometry,m,x,y,z,w,h,d)=>{
   const o=new T.Mesh(geometry,m);o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o;
  };
  const beamColor=id==='pups'?0xff4a37:id==='tecker'?0xffb346:id==='jammer'?0xcb89ff:0x9dfaaf;
  const lamp=bright(beamColor),spin=new T.Group();let beam;
  if(id==='tecker'){
   part(g,box,rubber,0,0,0,.24,.093,.34);
   part(g,box,ivory,0,.045,-.02,.216,.047,.29);
   part(g,box,orange,0,.066,.013,.067,.015,.25);
   part(g,ball,steel,0,-.045,.14,.127,.124,.131);
   part(g,ball,lamp,0,-.052,.193,.078,.073,.03);
   for(const a of [-1,1])for(const b of [-1,1]){
    part(g,box,steel,a*.137,.015,b*.109,.218,.033,.059).rotation.y=-a*b*.486;
    part(g,cyl,rubber,a*.22,.032,b*.15,.202,.048,.202);
    part(g,cyl,steel,a*.22,.055,b*.15,.169,.019,.169);
    part(g,cyl,orange,a*.22,.065,b*.15,.042,.024,.042);
   }
   for(const a of [-1,1])part(g,box,rubber,a*.084,-.057,0,.019,.069,.29);
   part(spin,box,rubber,0,.078,0,.012,.013,.141);
  }else if(id==='pups'){
   part(g,ball,ivory,0,0,0,.32,.32,.32);
   part(g,cyl,rubber,0,.0,0,.327,.089,.327);
   for(const s of [-1,1]){
    part(g,cyl,steel,0,s*.119,0,.208,.035,.208);
    part(g,cyl,lamp,0,s*.144,0,.094,.014,.094);
   }
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    part(g,box,orange,.157*Math.sin(a),.018,.157*Math.cos(a),.048,.022,.017).rotation.y=a;
   }
   part(spin,ball,lamp,0,-.011,.168,.058,.033,.038);
   const laser=keep(new T.MeshBasicMaterial({color:beamColor,transparent:true,opacity:.61,depthWrite:false,toneMapped:false}));
   beam=part(spin,box,laser,0,0,0,.008,.008,1);
  }else{
   const sensor=id==='detector';
   part(g,box,rubber,0,-.077,0,.334,.12,.231);
   part(g,box,sensor?ivory:orange,0,-.015,0,.283,.074,.204);
   part(g,cyl,steel,0,.04,0,.157,.058,.157);
   for(const a of [-1,1])for(const b of [-1,1]){
    part(g,box,rubber,a*.148,-.139,b*.121,.037,.075,.069);
    part(g,cyl,steel,a*.148,-.082,b*.112,.019,.067,.019);
    part(g,box,lamp,a*.11,-.006,b*.105,.036,.014,.009);
   }
   if(sensor){
    part(spin,cyl,rubber,0,.078,0,.121,.042,.121);
    part(spin,box,steel,0,.119,0,.207,.043,.039);
    part(spin,box,lamp,0,.121,.024,.141,.023,.012);
   }else{
    for(let i=-1;i<=1;i++){
     part(g,cyl,rubber,i*.069,.134,0,.027,.245,.027);
     part(g,cyl,lamp,i*.069,.256,0,.029,.031,.029);
     for(const y of [.088,.122,.153])part(g,cyl,steel,i*.069,y,0,.034,.008,.034);
    }
    part(spin,box,lamp,0,-.074,.12,.27,.021,.013);
   }
  }
  batchRigid(T,g,keep);
  const rotors=[];
  if(id==='tecker'){
   for(const a of [-1,1])for(const b of [-1,1]){
    const rotor=spin.clone();rotor.position.set(a*.22,0,b*.15);rotors.push(rotor);g.add(rotor);
   }
  }else g.add(spin);
  root.add(g);return {g,spin,rotors,lamp,beam,beamColor};
 }
 let scan;
 function reading(calm){
  const q=op.instrumentRig.scan;
  if(!q){if(scan)scan.visible=false;return;}
  if(!scan){
   const ring=keep(new T.RingGeometry(.91,1,36));
   const mat=keep(new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}));
   scan=new T.Mesh(ring,mat);scan.name='instrument-reading';root.add(scan);
  }
  const p=op.player,eye=p.y+(p.crouch?1.05:1.6),[x,y,z]=q.at,dx=p.x-x,dy=eye-y,dz=p.z-z;
  const span=Math.hypot(dx,dy,dz),progress=Math.min(1,(4-q.left)/1.3);
  scan.visible=span>.25;if(!scan.visible)return;
  scan.position.set(x+dx*.06/span,y+dy*.06/span,z+dz*.06/span);
  scan.lookAt(p.x,eye,p.z);
  scan.scale.setScalar(Math.min(.47,.06*span)*(calm?.65:.5+.5*progress));
  scan.material.color.setHex(q.id==='xray'?0xa9d6fc:0x9fe0b0);
  scan.material.opacity=.87*(1-progress);
 }
 return {models,update(calm){
  reading(calm);
  for(const q of op.instrumentRig.items){
   let m=models.get(q.id);
   if(!q.point){if(m)m.g.visible=false;continue;}
   if(!m){m=build(q.id);models.set(q.id,m);}
   const {g,spin,beam,lamp,beamColor,rotors}=m,t=op.time,a=q.point;
   g.visible=!site.deckAt||site.deckAt(a.x)===site.deckAt(op.player.x);
   if(!g.visible)continue;
   const live=!q.offline&&q.charge>0;
   lamp.color.setHex(!q.charge?0x3f3430:q.offline?0xc1462b:beamColor);
   if(live&&!calm)lamp.color.multiplyScalar(.7+Math.sin(t*5)*.24);
   g.position.set(a.x,a.y+(q.flying&&q.charge&&!calm?.018*Math.sin(t*3.4):0),a.z);
   if(beam){
    beam.visible=live;
    if(live){
     const phase=(q.sector+35)%36+(calm?0:Math.min(1,Math.max(0,1-q.timer/.08)));
     const yaw=phase*Math.PI/18;spin.rotation.y=yaw;
     const length=rayDistance(site,g.position.toArray(),[Math.sin(yaw),0,Math.cos(yaw)],q.range);
     beam.position.z=length*.5;beam.scale.z=Math.max(.001,length);
    }
   }else if(rotors.length){
    const target=q.detected[0]??(q.phase==='returning'?op.player:q.goal);
    if(target&&Math.hypot(target.x-a.x,target.z-a.z)>.1)g.rotation.y=Math.atan2(target.x-a.x,target.z-a.z);
    if(q.charge&&!calm)for(const rotor of rotors)rotor.rotation.y=t*27;
   }else if(q.id==='detector'&&live&&!calm)spin.rotation.y=t*2.35;
  }
 }};
}
