// The forward aim point, gallery and hold all use metres in the same frame.
// The outside vehicle is temporarily parented to the seat frame. On leaving
// the cabin its own graph (including the original bulkhead) is returned.
import {attachCabinInput} from './orbital-cabin-input.mjs';
import {JAWS} from '../game/patrol-cabins.mjs';
import {makeYardSet,buildMotor} from './motor-forms.mjs';
import {MOTOR_BY_ID} from '../core/motor-pool.mjs';
import {CREW} from '../game/crew.mjs';
import {localPlace} from '../game/patrol-manifest.mjs';
import {buildHuman,animateHuman,animateDropship} from './figures.mjs';
import {createBoardingView,attachBoardingSkin} from './patrol-boarding.mjs';
import {createDropshipCargoView} from './dropship-cargo-view.mjs';
import {tubeFactory} from './pilot-tubes.mjs';

const PI=Math.PI;
// A camera mounted to the overhead beam. The Marine stays at the panel,
// away from the closed ramp and the APC's tightly constrained roof space.
const inspection=Object.freeze({x:1.25,y:4.86,z:3.98,pitch:-.38,yaw:-2.76});
const clampEyes=JAWS.map(({x,z})=>({x:x*1.058,y:3.26,z:z+.65,pitch:-.94,yaw:Math.sign(x)*(-PI+.142)}));
export const cabinEye=c=>clampEyes[c.scan]??(c.view?inspection:{...c.local,pitch:c.pitch,yaw:c.yaw});
function cabinTubes(K,root,sim,lang){
 const panels=[];
 if(typeof document==='undefined')return {panels,update(){}};
 const face=tubeFactory(K,root,panels),aft=sim.cabin.cab.seats[1];
 for(const d of [-1,1])face(d<0?'link':'bay',.185,.14,aft.x+d*.104,aft.y-.375,aft.z+.31,-.67,PI+d*.08);
 for(const d of [-1,1]){
  const x=d*1.491;
  K.box(root,0x293736,.386,.319,.046,x,4.289,4.958);
  K.box(root,0x091110,.353,.276,.018,x,4.289,4.934);
  face(d<0?'repair':'locks',.336,.252,x,4.289,4.924);
 }
 // A folding status board sits below eye height, clear of the seat ahead.
 face('brief',.227,.17,0,0,0,-.726);
 const tablet=panels.at(-1).plane,frame=K.box(root,0x293736,.258,.195,.017,0,0,0,-.726,PI);
 frame.name='bench-reader';frame.rotation.copy(tablet.rotation);
 let at=-1,previous;
 function update(c,t){
  const seated=c.seat>1&&!c.transfer;
  frame.visible=seated;
  if(seated){
   const {x,y,z}=c.local;
   tablet.position.set(x,y-.22,z+.244);
   frame.position.set(x,y-.228,z+.253);
  }
  const key=[c.seat,c.transfer,lang(),sim.s.cockpit.instruments,sim.s.cockpit.radio,c.job,c.linked,c.verified,c.alarm].join('/');
  if(previous===key&&t>=at&&t-at<.086)return;
  at=t;previous=key;
  const {s,spec}=sim,v=s.main,d=s.cockpit,fr=lang()==='fr',l=(a,b)=>fr?a:b;
  const pct=(n,total=100)=>Math.round(n*100/total)+'%';
  const secured=c.cargo?.locked;
  for(const {ctx:g,kind,map,plane} of panels){
   const repair=kind==='repair',bay=kind==='bay'||kind==='locks',link=kind==='link';
   const tone=repair||link?'#ffcd79':'#9dffcd',warn='#ff6444';
   plane.visible=d.instruments&&(kind!=='brief'||seated);
   if(!plane.visible)continue;
   const line=(n,str,color=tone)=>{
    g.font='bold 31px monospace';g.fillStyle=color;g.fillText(str,18,42+43*n,342);
   };
   g.fillStyle='#061413';g.fillRect(0,0,384,288);
   g.fillStyle='#1f3830';g.fillRect(8,9,368,45);
   if(kind==='brief'){
    line(0,(l('SIÈGE  ','SEAT  ')+String(c.seat+1).padStart(2,'0'))+'  /  UD4');
    line(1,l('ÉQUIPE','CREW')+' '+c.crew.length+'   '+l('SOINS','MED')+' '+(s.kit.perks.medkits??0));
    c.crew.slice(0,4).forEach((m,i)=>{
     line(i+2,m.name.slice(0,10).toUpperCase().padEnd(11,' ')+pct(m.hp),m.hp<70?warn:m.relief?'#ffcd79':tone);
    });
    if(!c.crew.length)line(3,l('VOL AUTONOME','SOLO FLIGHT'));
   }else if(bay){
    line(0,'03  /  '+l('SOUTE','HOLD'));
    line(1,c.apc?'M577     '+pct(c.apc.hp,300):l('VIDE','EMPTY'));
    line(2,l('FRET     ','CARGO    ')+c.freight.length);
    line(3,l('BANDE    ','BELT     ')+v.rounds+' / '+v.belts);
    line(4,secured?l('VERROUILLÉ','LOCKED'):l('PLATEAU HAUT','DECK UP'));
    for(let i=0;i<4;i++){g.fillStyle=secured&&(c.verified||c.job==='ocSecure'&&c.progress*4>=i)?tone:'#98632d';g.fillRect(20+i*88,238,77,24);}
   }else if(repair){
    line(0,'02  /  '+l('ATELIER','WORKSHOP'));
    line(1,l('COQUE    ','HULL     ')+pct(v.hp,spec.hull));
    line(2,'P / S    '+[v.systems.port,v.systems.starboard].map(x=>pct(x)).join(' '));
    line(3,l('THERM.   ','HEAT     ')+pct(s.thermal,1));
    line(4,l('KITS     ','SPARES   ')+v.kits);
    line(5,l('SOINS    ','MEDICAL  ')+(s.kit.perks.medkits??0));
   }else{
    line(0,'01  /  '+l('LIAISON','UPLINK'));
    line(1,'COM   '+(d.radio&&v.systems.sensors?'RX':'OFF'),d.radio?tone:warn);
    line(2,'UD4   '+(c.pilot??'AUTO').toUpperCase());
    line(3,l('ÉQUIPE   ','CREW     ')+c.crew.length);
    line(4,l('CIVILS   ','GUESTS   ')+c.guests.length);
    line(5,c.linked?'TX   ACK':d.radio?'RX   '+s.mode.toUpperCase():' ---');
   }
   if(c.job){g.fillStyle='#baffe4';g.fillRect(8,274,368*c.progress,5);}
   g.fillStyle='#0003';for(let j=0;j<288;j+=4)g.fillRect(0,j,384,1);
   g.fillStyle='#dbffe616';g.fillRect(1,Math.floor(t*75)%288,383,5);
   map.needsUpdate=true;
  }
 }
 return {panels,update};
}

export function createOrbitalCabinView(T,sim,pilot,cockpit,ship,{lang=()=>'fr',renderer,camera}={}){
 const K=makeYardSet(T),{node,box:B}=K,{cab}=sim.cabin,head=cab.seats[0],hull=ship.root;
 const parent=hull.parent,parts=new Set(hull.children),original=[],eye=cockpit.position.clone();
 const root=node(pilot,'orbital-cabin');
 // The portal is cut in local coordinates once, outside the rotating frame.
 pilot.position.set(0,0,0);pilot.quaternion.identity();pilot.updateMatrixWorld(true);
 cockpit.position.copy(head);
 cockpit.traverse(o=>{if(o.isMesh)original.push([o,o.geometry]);});
 const gallery=createBoardingView(K,root,{cab,cockpit,language:lang,restraints:sim.s.hasAPC});
 const skin=attachBoardingSkin(K,hull),tubes=cabinTubes(K,root,sim,lang);
 const detach=attachCabinInput(T,sim,camera,tubes.panels,renderer?.domElement);
 pilot.add(hull);hull.position.set(0,0,0);hull.quaternion.identity();
 const apc=sim.s.hasAPC?buildMotor(K,MOTOR_BY_ID[sim.s.apcId],null,sim.apcPaint):null;
 const lift=apc?createDropshipCargoView(T,{dropship:hull,apc:apc.root}):null;
 const front=new T.PointLight(0xc5e0dc,3.8,5.7,1.52);
 root.add(front);front.position.set(0,4.88,4.5);
 const team=new Map();
 function passenger(m,i,isGuest,c,dt){
  if(!m.local)return;
  const key=isGuest?'guest-'+i:m.id;
  let h=team.get(key);
  if(!h){
   const a=CREW[m.id]??{};
   const outfit=isGuest?'tech':a.outfit??(m.cls==='synthetic'?'synth':m.cls==='pilot'?'pilot':'marine');
   h=buildHuman({outfit,weapon:null,seed:a.seed??i,skin:a.skin??i%5,hair:a.hair??0,sex:a.sex??'male',
    helmet:a.helmet??(outfit==='marine'||outfit==='pilot')});
   h.root.name='orbital-'+key;root.add(h.root);team.set(key,h);
  }
  const p=m.local,k=m.stride??0;
  h.root.visible=c.view||Math.hypot(p.x-c.local.x,p.z-c.local.z)>.52;
  if(!h.root.visible)return;
  h.root.position.set(p.x,Math.max(cab.deck,p.y-1.16),p.z);h.root.rotation.y=p.yaw;
  animateHuman(h,dt,{sit:k<.47,crouch:k>=.47,speed:k*1.35,talk:m.relief&&c.job==='ocComms',back:c.transfer==='recall'});
 }
 function freight(a){
  const pos=localPlace(sim.spec,cab,a),p=node(root,'orbital-'+a.id,pos.x,pos.y,pos.z);
  B(p,0x627057,.61,.366,.382,0,.2,0);B(p,0xb59a50,.635,.056,.405,0,.382,0);
  for(const d of [-1,1]){
   B(p,0x212321,.034,.42,.421,d*.146,.21,0);
   B(p,0x73706a,.073,.065,.445,d*.146,.18,0);
  }
  K.stencil(p,String(a.slot+1).padStart(2,'0'),.19,.078,0,.2,.194,0);
 }
 for(const a of sim.cabin.read().freight)if(a.location==='main')freight(a);
 function update(c,clock,dt){
  hull.visible=true;
  if(lift)lift.update(c.cargo);
  else{hull.userData.landed=0;animateDropship(hull,0);}
  skin.update(true,apc?.root,c.local,false,0);
  gallery.update({vehicle:sim.s.main,local:c.moving??c.local,cargo:c.cargo,transfer:c.transfer,time:clock});
  const red=c.alarm||sim.s.main.systems.hull<35;
  front.color.setHex(red?0xff6339:0xccfff5);
  front.intensity=red?5+Math.sin(clock*4)*1.41:3.26;
  if(red)gallery.lamp.color.setHex(0xff4924);
  for(const h of team.values())h.root.visible=false;
  c.crew.forEach((m,i)=>passenger(m,i,false,c,dt));
  c.guests.forEach((m,i)=>passenger(m,i,true,c,dt));
  tubes.update(c,clock);
 }
 function dispose(){
  detach();skin.restore();lift?.dispose();apc?.root.removeFromParent();
  for(const o of [...hull.children])if(!parts.has(o))o.removeFromParent();
  parent.add(hull);hull.visible=false;
  for(const [o,source] of original)o.geometry=source;
  cockpit.position.copy(eye);
  for(const h of team.values()){
   h.hms?.dispose();h.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
  }
  front.dispose();gallery.lamp.dispose();root.removeFromParent();K.drop();
 }
 return {update,dispose,apc,lift,gallery,root,tubes,team};
}
