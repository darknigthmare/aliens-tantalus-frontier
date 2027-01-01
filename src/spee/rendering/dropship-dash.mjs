// A 12-key physical bank at each station. Knobs and instruments remain in the
// cockpit's own reference frame, including when the airframe pitches or banks.
import {figuresReady,buildCareArms} from './figures.mjs';
import {clamp} from '../game/patrol-chart.mjs';
const DEG=180/Math.PI;
const short={
 flight:'NAV',helm:'MODE',height:'ALT',gear:'GEAR',lights:'LTS',destination:'DEST',go:'AUTO',home:'HOME',scan:'SCAN',
 check:'BIT',launch:'LIFT',power:'PWR',more:'AUX',manualStart:'MAN',bus:'BUS',port:'PORT',starboard:'STBD',
 instruments:'INST',radio:'COMM',both:'SYNC',test:'TEST',rally:'RTB',hatch:'DOOR',cargo:'BAY',secure:'LOCK',wing:'FOIL',
 suspension:'BRK',weather:'WIND',handling:'PROF',watch:'NITE',relief:'XFER',range:'RNG',display:'DISP',night:'NITE',
 dock:'DOCK',align:'ALGN',safe:'SAFE',warp:'TIME',portCue:'VSTA',padCue:'LZ',targets:'DRIL',reload:'LOAD',evac:'EVAC',cover:'COV',hold:'HOLD',service:'SVC',observer:'OBS'
};
function status(key,d,v,s){
 switch(key){
  case 'gear':return v.gearDown;
  case 'height':return d.height!==null;
  case 'lights':return v.lights;
  case 'hatch':return v.doorOpen;
  case 'suspension':return s.brake;
  case 'test':return d.powerTest>0;
  case 'check':return s.checked||s.checks>0;
  case 'go':return v.helm==='auto';
  case 'watch':return d.night;
  case 'launch':return v.airborne||s.launch>0;
  case 'both':return d.port&&d.starboard;
  case 'targets':return s.drill;
  default:return d[key]===true;
 }
}
export function flightLens(deck,aspect){
 const rear=deck.atRear,face=deck.state.face;
 const {x,y,z}=rear?{x:face==='link'?-.104:face==='scope'?.104:0,y:face==='front'?-.431:-.375,z:face==='front'?.251:.31}:
  {x:face==='nav'?.221:face==='machinery'?-.221:0,y:face==='front'?-.514:face==='radar'?-.533:-.51,z:face==='radar'?.494:.512};
 const width=face==='front'?(rear?.53:.778):.265,depth=Math.hypot(x,y,z);
 const v=face==='front'?(rear?43:36):rear?26:21;
 return {zoom:true,yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z)),
  fov:Math.min(126,Math.max(v,2*DEG*Math.atan(width/(2*depth*Math.max(.27,aspect)))))};
}
export function createDropshipDash(K,sim,root,panels,controls,appearance,seats=sim.deck.cabs.main.seats){
 const {T,mesh,node,keep,metal:M,box:B}=K,{flightDeck:deck,s}=sim,{state:d}=deck;
 const ray=new T.Raycaster(),switches=[],board=[],targets=[],pilots=seats.slice(0,2);
 const housing=M(0x252928,.58,.6),rim=M(0x11151a,.48,.41),spindle=M(0x6a705f,.36,.78);
 const tube=kind=>panels.find(x=>x.kind===kind);
 const station=node(root,'control-bank');
 // Close the forward footwell just below the sculpted sill. The scene
 // behind the cockpit may be the sky or the void between two planets.
 const base=pilots[0],shield=node(station,'front-fascia',base.x,base.y-.805,base.z+.837);
 B(shield,rim,.937,.655,.035,0,0,0);
 B(shield,rim,.939,.049,.815,0,-.339,-.397);
 for(const side of [-1,1]){
  B(shield,housing,.032,.716,.815,side*.457,.01,-.397);
  B(shield,rim,.026,.041,.818,side*.433,.108,-.394);
  B(shield,housing,.285,.44,.017,side*.26,-.04,-.024);
  for(let i=0;i<5;i++)B(shield,spindle,.164,.009,.012,side*.26,.086-i*.035,-.037);
 }
 const backlight=keep(new T.PointLight(0xffcc98,.43,1.52,1.45));station.add(backlight);
 let belt;
 if(pilots[1]){
  belt=node(station,'rear-bank',0,pilots[1].y-.54,pilots[1].z+.21);
  belt.rotation.set(-.83,Math.PI,0,'YXZ');
  B(belt,housing,.403,.148,.024,0,0,-.013);
  for(const side of [-1,1])B(belt,spindle,.009,.138,.016,side*.195,0,0);
 }
 const pad=(frame,i,w,x,y,seat)=>{
  const k=node(frame,'switch-'+seat+'-'+i,x,y,.011);
  B(k,rim,w+.0035,.032,.011,0,0,-.008);
  const c=document.createElement('canvas');c.width=128;c.height=76;
  const map=keep(new T.CanvasTexture(c));map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  const material=keep(new T.MeshBasicMaterial({map,toneMapped:false,fog:false}));
  const face=mesh(k,keep(new T.PlaneGeometry(w,.027)),material);
  face.name='key-'+seat+'-'+i;face.castShadow=face.receiveShadow=false;
  face.userData.flight={seat,key:i};
  targets.push(face);switches.push({i,k,seat,face,ctx:c.getContext('2d'),map,last:''});
 };
 for(const [j,id] of ['nav','radar','machinery'].entries()){
  const plane=tube(id).plane,{width:w,height:h}=plane.geometry.parameters;
  const g=node(station,'selector-'+id);
  g.position.copy(plane.position);g.quaternion.copy(plane.quaternion);
  B(g,housing,w+.009,h+.047,.023,0,-.019,-.0125);
  for(const a of [-1,1]){
   B(g,rim,.006,h+.008,.009,a*(w+.006)/2,0,.001);
   B(g,spindle,.0024,h*.73,.003,a*(w+.008)/2,0,.005);
  }
  for(let n=0;n<4;n++){
   pad(g,j*4+n,w/4-.005,(n-1.5)*w/4,-h*.5-.02,0);
   if(belt)pad(belt,j*4+n,.084,(n-1.5)*.094,(1-j)*.041,1);
  }
  board.push(plane);
 }
 for(const id of ['link','scope']){
  const plane=tube(id)?.plane;if(!plane)continue;
  const g=node(station,'observer-'+id);
  g.position.copy(plane.position);g.quaternion.copy(plane.quaternion);
  B(g,rim,.2,.153,.022,0,0,-.012);board.push(plane);
 }
 for(const face of board){
  face.userData.flight={seat:+['tube-link','tube-scope'].includes(face.name),face:face.name.slice(5)};targets.push(face);
 }
 const inv=new T.Matrix4(),localRay=new T.Ray(),hitPoint=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,0,1),0);
 function pick(camera,x,y){
  if(!deck.active)return null;
  ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
  // Physical switch caps are planes. Test their continuous rectangle:
  // a ray down the diagonal can miss both triangles after a large bank.
  let nearest=Infinity,hit=null;
  for(const o of targets){
   const q=o.userData.flight;if(q.seat!==+deck.atRear)continue;
   localRay.copy(ray.ray).applyMatrix4(inv.copy(o.matrixWorld).invert());
   if(localRay.direction.z>=0||!localRay.intersectPlane(plane,hitPoint))continue;
   const {width,height}=o.geometry.parameters;
   if(Math.abs(hitPoint.x)>width*.5||Math.abs(hitPoint.y)>height*.5)continue;
   const r=hitPoint.applyMatrix4(o.matrixWorld).distanceToSquared(ray.ray.origin);
   if(r<nearest){nearest=r;hit=q;}
  }
  if(!hit)return null;
  const {face,key}=hit;
  return face?{face}:{key};
 }
 let arms=null;
 const point=new T.Vector3(),hand=new T.Vector3();
 function grip(rear,visible){
  if(arms)arms.root.visible=visible;
  if(!visible||!figuresReady())return;
  if(!arms){
   arms=buildCareArms(appearance);arms.root.name='hands-flight';root.add(arms.root);
  }
  const seat=pilots[+rear];arms.root.position.copy(seat);root.updateWorldMatrix(true,true);
  for(const side of [0,1]){
   const sign=side?1:-1,stick=side?controls.lever:rear?controls.rear:controls.stick;
   if(!stick||side&&rear)hand.set(sign*.255,-.477,.19);
   else{
    point.set(0,side?.112:.211,0);root.worldToLocal(stick.localToWorld(point));hand.copy(point).sub(seat);
   }
   const key=switches.find(o=>o.seat===+rear&&o.i===(d.tapped??d.cursor));
   const touch=key&&d.arm>0&&deck.active&&side===+(rear?key.i%4<2:key.i<4);
   if(touch){
    key.face.localToWorld(point.set(0,0,.041));root.worldToLocal(point);point.sub(seat);
    hand.lerp(point,Math.sin(d.arm*Math.PI));
   }
   arms.hand(side,hand.x,hand.y,hand.z,touch?'pinch':side?'fist':'vertical',
    [sign*.194,-.275,touch?.125:.018],[sign*.75,-1,-.28]);
  }
 }
 function update(data){
  const v=s.main,{observer:rear,modes}=data;
  const live=deck.available&&(s.camera==='cockpit'||s.camera===1);
  backlight.position.copy(pilots[+rear]);backlight.position.y-=.03;backlight.position.z+=.24;
  backlight.color.set(d.night?0xe96035:0xffe0bb);backlight.intensity=(d.night?.065:.33)*d.light;
  for(const sw of switches){
   const {i,k,seat,ctx:c,map}=sw,key=modes[i];
   k.visible=seat===+rear;if(!k.visible)continue;
   const lit=data.indicators?.[key]??status(key,d,v,s),marked=i===d.cursor&&deck.active,held=deck.active&&i===(d.tapped??d.cursor)&&d.arm>.12;
   k.position.z=.011-(held?.005:0);
   const hash=key+lit+marked+d.night+d.light+(d.powerTest>0);
   if(hash===sw.last)continue;sw.last=hash;
   c.fillStyle=marked?'#ffc372':d.night?'#431907':'#29322f';c.fillRect(0,0,128,76);
   c.fillStyle=marked?'#211a11':d.night?'#fc967a':'#d7e3ce';c.font='bold 43px monospace';c.textAlign='center';c.fillText(short[key]??'·',64,59,119);
   c.fillStyle=lit||d.powerTest>0?'#64ffa4':marked?'#7c4220':'#121b1c';c.fillRect(21,3,86,9);map.needsUpdate=true;
   sw.face.material.color.setScalar(.43+d.light*.57);
  }
  for(const o of panels){
   const display=o.plane.material.color;
   display.setHex(d.night?0xffb68d:0xffffff).multiplyScalar((d.instruments?1:.007)*d.light);
   if(o.kind==='combiner')o.plane.visible=d.instruments&&v.systems.sensors>0&&(!data.indicators||!deck.active);
  }
  const {stick,lever,rear:turret}=controls;
  if(stick)stick.rotation.set(.24*d.stick,0,-.26*d.turn);
  if(lever)lever.rotation.x=.15-.64*d.thrust;
  if(turret)turret.rotation.set(-v.aim*.48,0,Math.sin(v.gun)*.31);
  grip(rear,live);
 }
 return {switches,board,pick,update,get arms(){return arms;}};
}
