// Primitive replacements for missing meshes. Coordinates in the grip frame (+X left, +Z forward).
// A feed, pump, bolt or attachment can be addressed independently of the furniture.
import {buildReadout,revolver} from './weapon-feeds.mjs';
import {describeArm,inspectPose,posturalOffset} from './weapon-drills.mjs';
import {magazineCapacity,weaponSpec} from '../core/arsenal-1to1.mjs';
import {modifiers} from '../core/armory.mjs';
import {attachParts} from './arm-sockets.mjs';
import {stowAmount} from '../game/offhand.mjs';
import {transferAt,POCKET_TIME,DRAW_TIME} from '../game/handling.mjs';
const DETACHABLE=new Set(['box','drum','cell','tank']);
const tag=(node,name)=>{node.name=name;return node;};
const sCurve=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const windowAt=(x,a,b,c,d)=>sCurve((x-a)/(b-a))*sCurve((d-x)/(d-c));
export function feedMesh(E,p){
 const {T,boxG,cylG,plateG,mat,add,dark,steel,body}=E;
 const k=steel(),d=dark(),b=body(),band=mat('feed-latch',0xc69b4e,{rough:.5,metal:.45}),g=new T.Group();
 if(p.feed==='tank'){
  const r=p.role==='Tool'?.034:.052;
  add(g,cylG(r,r,.187,18),b,0,-.074);
  for(const y of [-.152,-.007])add(g,cylG(r+.004,r+.004,.014,18),d,0,y);
  add(g,cylG(r+.001,r+.001,.021,18),band,0,-.038);add(g,cylG(.022,.035,.038),k,0,.026);
 }else if(p.feed==='drum'||p.feed==='belt'){
  add(g,cylG(.084,.084,.085,18),b,0,0,0,0,0,Math.PI/2);
  add(g,cylG(.069,.069,.089,18),k,0,0,0,0,0,Math.PI/2);
  add(g,cylG(.024,.024,.094),d,0,0,0,0,0,Math.PI/2);
 }else if(p.feed==='cell'){
  add(g,plateG(.047,.132,.068),k,0,-.044);
  const c=mat('led',0x398986,{emissive:0x5cffff,glow:1.5});
  for(let i=0;i<4;i++)tag(add(g,boxG(.053,.009,.034),c,0,-.01-i*.017),'charge-'+(3-i));
  add(g,boxG(.051,.012,.072),b,0,-.104);
 }else{
  const sidearm=p.role==='Pistol',len=sidearm?.099:p.role==='SMG'?.2:p.sniper?.117:.158;
  const w=sidearm?.018:.034,z=sidearm?.026:p.role==='SMG'?.034:.065;
  const base=sidearm?len-.013:.018;
  add(g,boxG(w,len,z),k,0,base-len/2);
  add(g,boxG(w+.007,.012,z+.008),d,0,base-len);
  for(const s of [-1,1])add(g,boxG(w+.002,len*.72,.006),d,0,base-len/2,z*s*.26);
 }
 return tag(g,p.feed==='tank'?'tank':p.feed==='belt'?'drum':'magazine');
}

export function primitiveArm(E,g,p){
 const {mat,boxG,cylG,plateG,ballG,slab,add,group,body,steel,dark,gripOn,tube,ringsOn,scopeOn,screws,vents}=E;
 const b=body(),k=steel(),d=dark(),hi=mat('imark',0xe1a334),cold=mat('led',0x36b1d0,{emissive:0x5cf4ff,glow:1.9});
 const n=p.base||p.name.length,shape=n%4,extra=(n%5)*.012;
 const pistol=['Pistol','Revolver'].includes(p.role),throwing=['Grenade','Thrown device','Thrown'].includes(p.role);
 const short=p.role==='SMG',big=p.heavy||p.kind==='sentry',industrial=p.role==='Industrial'||p.role==='Tool';
 const tubeGun=p.role==='Launcher'||p.role==='Grenade launcher',isBow=p.role==='Bow',bolt=isBow||p.role==='Harpoon';
 const compact=pistol||p.kind==='torch',cell=p.feed==='cell',flame=p.feed==='tank',tank=flame||cell;
 const y=pistol?.046:big?.078:.059;
 const muzzle=compact?.163+extra:short?.383+extra:p.sniper?.927+extra:big?.872+extra:bolt?.805:tubeGun?.57+extra:.61+extra;
 const fore=compact?[.025,-.048,-.008]:[0,.01,short?.245:tubeGun?.289:big?.395:.36];
 const u=g.userData={fore,butt:[0,.035,compact?-.04:short?-.16:-.244],muzzle:[0,y,muzzle],pistol:compact,hip:big,grip:[0,-.044,-.006]};
 const mark=(x,z)=>{for(let i=0;i<1+shape;i++)add(g,boxG(x*2+.002,.011,.006),hi,0,y,z+i*.013,.23);};
 if(throwing){
  const disc=p.kind==='disc'||[260,290,293].includes(p.base);
  Object.assign(u,{single:true,pistol:true,muzzle:[0,.03,.096]});
  if(disc){
   add(g,cylG(.102,.104,.037,16),k);add(g,cylG(.077,.086,.02,16),b,0,.023);
   for(let j=0;j<6;j++){const a=j*Math.PI/3;add(g,boxG(.026,.017,.041),j%2?d:hi,.074*Math.sin(a),.024,.074*Math.cos(a),0,a);}
   add(g,cylG(.022,.022,.031,16),cold,0,.025);add(g,boxG(.028,.114,.032),d,0,-.065);
  }else{
   add(g,cylG(.034,.034,.105,12),b,0,-.045);add(g,cylG(.035,.035,.016,12),hi,0,-.014);
   for(const at of [.005,-.09])add(g,cylG(.036,.036,.008,12),k,0,at);
   add(g,boxG(.028,.035,.04),d,0,.022);add(g,boxG(.014,.093,.016),k,0,-.003,.036,.36);
  }
  return;
 }
 if(p.kind==='melee'||p.kind==='shield'){
  const axe=/axe|jack|scythe/i.test(p.name),edge=axe||/knife|blade|sword|glaive/i.test(p.name);
  const len=axe?.427:edge?.24:.358+extra;
  Object.assign(u,{single:true,pistol:true,muzzle:[0,len,.06]});
  add(g,cylG(.016,.017,.2),d,0,-.038);
  for(let i=0;i<6;i++)add(g,cylG(.018,.018,.006),k,0,-.105+i*.024);
  if(p.kind==='shield'){
   for(let i=-2;i<=2;i++)add(g,plateG(.102,.48,.023),i?b:k,.09*i,.014,.134-.014*i*i,0,i*.22);
   add(g,boxG(.42,.019,.016),cold,0,.094,.155);add(g,boxG(.024,.014,.122),k,0,.05,.058);
  }else if(edge&&!axe){
   add(g,boxG(.025,.018,.116),k,0,.048);
   add(g,slab('blade-'+n,[[-.024,.051],[-.017,len-.07],[.016,len],[.021,.051]],.01,.002),k);
  }else{
   add(g,cylG(.014,.014,len),k,0,len/2);
   if(axe)add(g,slab('axe-'+n,[[-.05,len-.05],[-.052,len+.023],[.13,len+.032],[.141,len-.102],[.038,len-.051]],.025),b);
   else {add(g,cylG(.024,.021,.157,12),b,0,len-.05);add(g,cylG(.025,.026,.014,12),cell?cold:hi,0,len+.029);}
  }
  if(cell){const a=feedMesh(E,p);a.position.y=-.117;g.add(a);}
  return;
 }
 gripOn(g);
 if(p.kind==='sentry'){
  add(g,plateG(.178,.208,.332),b,0,.082,.182);
  for(const s of [-1,1])add(g,boxG(.036,.043,.406),k,s*.097,-.02,.198);
  add(g,boxG(.112,.034,.152),d,0,.195,.16);tube(g,k,.032,.24,.49,y);
  add(g,boxG(.083,.068,.091),k,0,.218,.204);tube(g,cold,.018,.25,.256,.218);
  u.fore=[0,.203,.149];u.left='across';u.muzzle[2]=.495;
 }else if(tubeGun){
  const r=p.role==='Grenade launcher'?.046:.066;
  tube(g,b,r,-.298,muzzle,y,0,20);ringsOn(g,k,r+.007,-.277,muzzle-.03,4,y,.029);
  tube(g,d,r-.007,muzzle,muzzle+.002,y);tube(g,d,r-.01,-.302,-.298,y);
  add(g,plateG(.05,.14,.059),d,0,-.025,.282,.1);u.fore=[0,-.041,.277];u.left='vertical';
  add(g,plateG(.064,.061,.092),k,.055,.126,.069);tube(g,cold,.013,.114,.121,.129,.054);
 }else if(pistol&&p.feed==='cylinder'){
  // Open frame. The ejector and all six chambers swing clear of the bridge.
  add(g,plateG(.035,.063,.045,.15),b,0,.026,-.021);
  add(g,boxG(.026,.011,.094),k,0,.065,.037);
  add(g,boxG(.026,.009,.083),k,0,-.013,.037);
  add(g,plateG(.032,.039,muzzle-.083,.15),b,0,.037,(muzzle+.066)*.5);
  tube(g,k,.013,.072,muzzle,y);tube(g,d,.008,muzzle,muzzle+.002,y);
  tube(g,k,.006,.071,muzzle-.018,.015);
  add(g,boxG(.008,.01,.014),hi,0,.064,muzzle-.018);
  revolver(E,g,y);mark(.016,muzzle-.062);
 }else if(pistol){
  const slide=tag(group(g,0,.042,.016),'slide');
  add(slide,plateG(.038,.046,muzzle+.039,.17),b,0,0,muzzle*.5-.041);
  add(g,boxG(.035,.031,.135),k,0,.012,.021);tube(g,k,.012,.073,muzzle,y);tube(g,d,.007,muzzle,muzzle+.002,y);
  for(let j=0;j<5;j++)add(slide,boxG(.04,.023,.003),d,0,.006,-.057+j*.008,-.25);
  add(slide,boxG(.007,.009,.012),hi,0,.025,muzzle-.056);mark(.019,.065);
 }else{
  const w=big?.085:industrial?.08:.056,len=short?.213:compact?.108:big?.39:.304+extra;
  const rear=compact?-.058:short?-.08:-.121;
  if(p.feed==='cylinder'){
   add(g,plateG(w,.1,-rear,.14),b,0,y-.012,rear*.5);
   add(g,plateG(w,.1,len-.074,.1),b,0,y-.012,(len+.074)*.5);
   add(g,boxG(.039,.015,.096),k,0,y+.024,.037);
   add(g,boxG(.038,.012,.097),d,0,y-.063,.037);
   revolver(E,g,y);
  }else{
   add(g,plateG(w,big?.142:.104,len-rear,.21),industrial?hi:b,0,y-.012,(len+rear)*.5);
   add(g,boxG(w+.002,.019,len*.84),k,0,y-.04,len*.44);
  }
  const boltNode=tag(group(g,w*.5,y+.022,.083),'bolt');add(boltNode,boxG(.017,.017,.043),d);
  if(!compact){
   const stock=tag(group(g,0,.033,rear),'stock');
   add(stock,plateG(w*.8,.051,short?.078:.155,.2),shape===3?d:b,0,0,short?-.041:-.072);
   add(stock,boxG(w*.86,.114,.02),d,0,-.015,short?-.084:-.149);u.butt[2]=rear-(short?.09:.154);
  }
  const r=p.kind==='rotary'?.052:p.sniper?.012:flame?.02:industrial?.029:.017;
  tube(g,k,r,len*.88,muzzle,y);tube(g,d,r*.68,muzzle,muzzle+.003,y);
  if(!compact){
   const support=tag(group(g,0,.029,fore[2]),p.feed==='tube'?'pump':'guard');
   add(support,plateG(.061,.067,short?.095:.162),k);
   for(let i=-3;i<=3;i++)add(support,boxG(.062,.04,.007),d,0,-.01,i*(short?.01:.018));
   if(!short)ringsOn(g,flame?hi:k,r+.009,len+.051,muzzle-.025,5+shape,y,.013);
   if(p.feed==='tube')tube(g,k,.013,len-.08,muzzle-.06,.017);
  }
  if(p.smart||big){add(g,boxG(.068,.063,.149),k,.041,.134,.125);tube(g,cold,.017,.198,.208,.144,.041);}
  if(p.sniper)scopeOn(g,-.055,.151,.239,.019);
  if(cell||flame){
   add(g,boxG(w+.006,.032,.102),d,0,y+.021,.107);
   for(let j=0;j<4;j++)add(g,boxG(w+.008,.016,.009),cell?cold:hi,0,y+.021,.077+j*.018);
   tube(g,b,r+.014,muzzle-.091,muzzle-.014,y);
   if(p.kind==='stream')tube(g,mat('pilot',0xfe6d22,{emissive:0xffae38,glow:2}),.006,muzzle-.038,muzzle+.008,y+.032);
  }else if(!compact){
   vents(g,w*.5+.001,len-.096,4,y+.016,.019);mark(w*.5,len-.101);
  }
  if(bolt){
   const nocked=tag(group(g),'nocked-bolt');
   tube(nocked,k,.006,.02,muzzle+.092,y+.046);tube(nocked,d,.015,muzzle+.076,muzzle+.124,y+.046,0,8,.001);
   u.muzzle=[0,y+.046,muzzle+.124];
   if(isBow)for(const s of [-1,1]){add(g,plateG(.362,.019,.036),b,s*.162,y,.411,0,s*.51);add(g,boxG(.004,.004,.357),k,s*.158,y,.239,0,s*1.12);}
  }
  if(p.kind==='rotary'){
   const mount=tag(group(g,0,y,muzzle+.103),'rotary-barrels');
   for(let j=0;j<6;j++){
    const x=.034*Math.cos(j*Math.PI/3),h=.034*Math.sin(j*Math.PI/3);
    tube(mount,k,.012,-.13,0,h,x);tube(mount,d,.007,-.001,.001,h,x);
   }
   tube(mount,k,.048,-.059,-.042);tube(mount,hi,.047,-.044,-.039);
   u.muzzle=[0,y,muzzle+.103];
  }
  if(!compact)screws(g,w*.5,[[rear+.04,y-.026],[len-.025,y-.018]]);
 }
 if(DETACHABLE.has(p.feed)||p.feed==='belt'){
  const m=feedMesh(E,p),side=p.feed==='belt';
  m.position.set(side?.069:0,side?-.032:flame?-.019:pistol?-.113:p.feed==='drum'?-.062:-.005,pistol?-.015:side?.144:tank?.145:.136);
  if(!side&&!tank)m.rotation.x=pistol?-.147:-.09;
  g.add(m);
 }
}

// A display canted toward the eye remains on the left face in the world and while inspecting.
export function finishArm(E,g,p,parts={}){
 const {T,mat,boxG,cylG,plateG,add,group,steel,dark,body,tube}=E;
 const k=steel(),d=dark(),b=body(),u=g.userData,id=p.id;
 const amber=mat('imark',0xe1a334);
 const fore=u.fore[2],short=u.pistol;
 u.parts={...parts};u.kind=p.kind;u.feed=p.feed;u.role=p.role;const mods=modifiers(parts);u.feedCapacity=magazineCapacity(id,mods);
 const role=p.feed==='tank'?'tank':p.feed==='belt'?'drum':'magazine';
 let m=g.getObjectByName(role);
 if(!m&&DETACHABLE.has(p.feed)){
  m=feedMesh(E,p);m.position.set(0,short?-.114:0,short?-.021:.146);
  if(u.shapeStatus==='APPROXIMATE_FALLBACK'&&short){
   m.scale.set(.79,.695,.91);m.position.y=-.07;
  }
  g.add(m);
 }
 if(m){
  u.container=role;
  const bb=new T.Box3().setFromObject(m),ctr=bb.getCenter(new T.Vector3());
  u.feedAt=ctr.divideScalar(g.scale.x).toArray();
  u.feedAt[1]=Math.max(-.171,u.feedAt[1]-.027);
 }
 // Dedicated secondary receivers follow the primary barrel. The feed and
 // support hand remain behind the mount, and the bore owns its own FX socket.
 if([202,212,227,308,310,312,313].includes(p.base)){
  const fire=p.base===313,r=fire?.017:.024,start=p.base===202?.243:.236;
  const z=u.muzzle[2]-(fire?.013:.044),y=u.muzzle[1]-.061;
  const block=tag(group(g,0,y,0),fire?'aux-burner':'aux-launcher');
  tube(block,k,r,start,z);
  tube(block,b,r+.006,start+.006,z-.057);
  for(const at of [start+.024,z-.083])add(block,plateG(r*2+.009,.067,.028),k,0,.026,at);
  tube(block,d,r+.003,z-.046,z);
  tube(block,fire?amber:k,r+.004,z-.043,z-.032);
  tube(block,mat('hole',0x050604),r-.005,z,z+.001);
  u[fire?'flameMuzzle':'glMuzzle']=[0,y,z+.004];
  u.fore=[0,y-r-.024,Math.min(z-.139,fore)];
 }
 if(p.hasLedCounter){
  // Inside the carry handle gap, on the operator-facing edge of the
  // receiver. Both digits clear the lower housing and the gloved palm.
  const frame=tag(group(g,.021,.065,.114),'left-counter');
  frame.rotation.y=Math.PI*.594;
  add(frame,plateG(.046,.032,.006,.19),k);
  add(frame,boxG(.043,.027,.0018),d,0,0,.0029);
  add(frame,boxG(.039,.021,.001),mat('led',0x390400,{emissive:0x9a1807,glow:.6}),0,0,.004);
  const pos=new T.Vector3(0,0,.0046).applyQuaternion(frame.quaternion).add(frame.position);
  u.led=[...pos.toArray(),.0385,.021,frame.rotation.y];
 }else if(u.led)delete u.led;
 attachParts(E,g,p,parts,m);
 if(parts.underbarrel==='ub-m240-tape'||p.base===266){
  const a=g.getObjectByName('socket-underbarrel')??tag(group(g),'paired-m240');
  tube(a,k,.023,.196,.644,-.049,-.048);tube(a,b,.032,.198,.428,-.049,-.048);
  for(const z of [.212,.296])add(a,plateG(.119,.136,.028),d,-.023,-.003,z);
  tube(a,amber,.032,.604,.642,-.049,-.048);u.flameMuzzle=[-.048,-.049,.645];
  const t=tag(group(a,-.051,-.071,.153),'paired-tank');
  add(t,cylG(.043,.043,.147,16),b,0,-.042);add(t,cylG(.048,.048,.019,16),k,0,-.112);
 }
 u.drill=describeArm(p,u,weaponSpec(id).weightKg+(mods.weight??0));
 buildReadout(E,g,p,m);
 return g;
}

// All poses sample a normalized game clock. Rewinding, interruption and resume cannot create drift.
function restore(part){
 if(!part)return;
 const r=part.userData.restPose??={p:part.position.toArray(),q:part.quaternion.toArray()};
 part.position.fromArray(r.p);part.quaternion.fromArray(r.q);
}
export function chargeBars(cell,fraction){
 const n=Math.max(0,Math.min(4,Math.ceil(fraction*4)));
 for(let i=0;i<4;i++){
  const lamp=cell.getObjectByName('charge-'+i);
  if(lamp)lamp.visible=i<n;
 }
}

export function serviceArm(g,age,{action,absent=false,pairedAbsent=false,pairedOff=false,fraction=1}={}){
 const u=g.userData;if(!u.kind)return;
 const t=action?.progress??0,loading=action?.action==='reload',check=action?.action==='check';
 const paired=g.getObjectByName('paired-tank'),own=u.container&&g.getObjectByName(u.container);
 if(paired){paired.visible=!pairedAbsent;paired.parent.visible=!pairedOff;}
 if(own)own.visible=!absent;
 u.serviceGrip=null;u.serviceWeight=0;
 const secondary=paired&&action?.weapon==='m240_incinerator',m=secondary?paired:own,missing=secondary?pairedAbsent:absent;
 const tank=m&&(secondary||u.container==='tank'),weaponTop=Math.min(.09,u.top??.067);
 const bolt=g.getObjectByName('bolt')??g.getObjectByName('slide'),trigger=g.getObjectByName('trigger');
 for(const part of [own,paired,bolt,trigger])restore(part);
 const phase=transferAt(action,missing);
 if(m){
  m.userData.placement=phase;
  m.userData.number=phase==='pocket'?action.retained.id:phase==='draw'?action.incoming?.id??null:null;
  if(u.feed==='cell')chargeBars(m,phase==='pocket'?action.retained.rounds/u.feedCapacity:
   phase==='draw'?(action.incoming?.rounds??u.feedCapacity)/u.feedCapacity:fraction);
 }
 const snap=Math.max(0,1-age/.068);
 if(trigger)trigger.rotation.x-=.08*snap;
 if(bolt)bolt.position.z-=.026*snap;
 if(!loading&&!check||check&&u.led&&!missing)return;
 const start=secondary?[-.051,-.157,.153]:u.feedAt??[0,-.052,.128];
 const inspect=check?windowAt(t,.06,.36,.63,.94):0;
 const slideOut=u.pistol&&u.feed==='box'?.82:u.feed==='cell'?.46:.27;
 let pull=check?slideOut*inspect:windowAt(t,.17,.42,.49,.71);
 const drop=action.drop&&!check;
 if(missing&&check)pull=0;
 // An exchange passes below the belt line. The departing and incoming
 // container never occupy the same instant, even with a retained magazine.
 const dip=m&&loading?windowAt(t,.292,POCKET_TIME,DRAW_TIME,.65):0;
 const down=(tank?.197:.172)*pull+.159*dip;
 const across=.027*pull+.064*dip;
 if(m){
  m.visible=phase!=='empty';
  m.position.y-=down;m.position.x+=across;m.position.z-=.036*dip;
  m.rotation.y+=(tank?1.12:.17)*pull;
  m.rotation.z+=.24*dip;
 }
 const hand=check?windowAt(t,.015,.24,.79,.984):windowAt(t,.018,.149,.71,.815);
 const charge=loading&&!action.single?windowAt(t,.713,.817,.862,.997):0;
 if(bolt)bolt.position.z-=.073*windowAt(t,.79,.853,.867,.923);
 const loc=start.slice();
 loc[0]+=(tank?.057:.022)+across;
 loc[1]-=down;loc[2]-=.036*dip;
 if(drop)loc[1]-=.052*windowAt(t,.29,.41,.445,.53);
 if(action.single){loc[0]+=.032;loc[1]-=.137*windowAt(t,0,.28,.31,.7);loc[2]+=.041;}
 u.serviceWeight=Math.min(1,hand+charge);
 const normal=1/Math.max(1,hand+charge);
 u.serviceGrip=u.fore.map((v,i)=>v+normal*((loc[i]-v)*hand+([.026,weaponTop,(bolt?.position.z??.09)][i]-v)*charge));
}

export function viewHandling(group,pose,{mass=4,pistol=false,hip=false,profile=null,drill=null,posture=null,calm=false,aim=0,speed=0,clock=0,delta=0,yaw=0,pitch=0,grounded=true,crouch=false,vy=0,tired=0,strafe=0,constrained=false,swing=Infinity}={}){
 const cache=group.userData,q=drill??(profile?describeArm(profile,{hip,pistol},mass):null);
 const k=Math.max(.6,Math.min(1.7,Math.sqrt(mass/4))),t=pose?.progress??0,a=pose?.action;
 const yawSpeed=Math.sin(yaw-(cache.yaw??yaw)),pitchSpeed=pitch-(cache.pitch??pitch);
 cache.yaw=yaw;cache.pitch=pitch;
 const smooth=1-Math.exp(-delta*(hip?7:13));
 const sway=(1-aim*.86)*(calm?.26:1)*(crouch?.65:1)*(1+tired*.65);
 const acceleration=Math.max(-1,Math.min(1,speed-(cache.speed??speed)));
 cache.speed=speed;
 cache.side=((cache.side??0)-strafe)*Math.exp(-delta*7)+strafe;
 cache.lag=((cache.lag??0)+acceleration*.027*k)*Math.exp(-delta*5.7);
 cache.land=grounded&&cache.air?Math.min(.066,Math.max(0,-cache.air*.007))*k:(cache.land??0)*Math.exp(-delta*10);
 cache.air=grounded?0:vy;
 cache.dx=((cache.dx??0)-Math.max(-.08,Math.min(.08,yawSpeed))*.35*k)*(1-smooth);
 cache.dy=((cache.dy??0)+Math.max(-.08,Math.min(.08,pitchSpeed))*.34*k)*(1-smooth);
 if(!constrained){
  const breath=clock*(1.71/k+tired*.67),rest=.0035*(1-Math.min(1,speed))*sway;
  group.position.x+=(cache.dx*sway+Math.sin(breath*.53)*rest);
  group.position.y+=cache.dy*sway+Math.sin(breath)*rest;
  group.position.z+=cache.lag*sway;
  group.position.y-=cache.land*sway;
  group.rotateZ((cache.side*.052-cache.lag)*sway);
  group.rotateY(cache.dx*sway*.75);group.rotateX(cache.dy*sway*.75);
  posturalOffset(group,posture);
 }
 // Positive local yaw turns the physical left face toward the eye.
 // Work from an absolute hand position to avoid accumulating sprint,
 // recoil or aim offsets during a two-handed action.
 const position=(x,y,z,amount)=>{
  group.position.x+=(x-group.position.x)*amount;
  group.position.y+=(y-group.position.y)*amount;
  group.position.z+=(z-group.position.z)*amount;
 };
 if(a==='inspect'){
  const frame=inspectPose(q??describeArm({kind:'',weightKg:mass},{hip,pistol}),t);
  const {rise}=frame;
  position(frame.x,frame.y,frame.z,rise);
  group.rotateY(frame.yaw*rise);group.rotateX(frame.pitch*rise);group.rotateZ(frame.roll*rise);
 }else if(a==='check'){
  const rise=windowAt(t,0,.225,.788,1);
  const led=profile?.hasLedCounter,tank=profile?.feed==='tank';
  const pivot=windowAt(t,.24,.43,.63,.89);
  const look=q?.reading,belt=look==='links';
  const under=look==='gate'||look==='channel'||look==='breech'||look==='valve';
  const side=belt?1.227:led?1.073:look==='cylinder'?.337:tank?1.134:pistol?.79:hip?.882:under?.63:1.04;
  const x=belt?.334:pistol?.075:hip?.251:tank?.146:.111;
  const y=belt?.015:led?-.066:tank?.109:hip?-.038:pistol&&look!=='cylinder'?.131:.028;
  const z=belt?-.488:led?-.304:look==='cylinder'?pistol?-.315:-.389:hip?-.518:tank?-.466:-.372;
  position(x,y,z-(q?.turn??0)*.32*pivot,rise);
  group.rotateY(side*rise);
  group.rotateX((belt?-.062:led?-.053:look==='charge'?-.19:.041)*rise);
  group.rotateZ((belt?.204:led?.17:under?.72:look==='cylinder'?-.18:tank?.53:.46)*rise);
 }else if(a==='switch'||a==='holster'){
  const v=stowAmount(pose);
  group.position.y-=v*(hip?.92:q?.stow??.74);
  group.position.z+=v*(pistol?.14:.168);
  group.rotateX(v*(pistol?.97:hip?.72:1.12));
  group.rotateZ((pistol?.29:-.35)*v);
 }else if(a==='reload'){
  const lift=windowAt(t,0,.18,.81,1);
  const tank=profile?.feed==='tank'||pose.weapon==='m240_incinerator',tube=pose.single,wide=hip&&!tank;
  const breech=profile?.feed==='single'&&q?.form==='ordnance';
  const arrow=profile?.feed==='single'&&!breech&&['dart','string'].includes(q?.form);
  const wheel=profile?.feed==='cylinder';
  if(breech||arrow||wheel){
   position(breech?-.12:arrow?.068:.061,breech?-.087:arrow?-.076:-.026,
    breech?-.523:arrow?-.467:pistol?-.369:-.455,lift);
   group.rotateY(lift*(breech?.86:arrow?.49:.407));
   group.rotateX(lift*(arrow?.157:.069));
   group.rotateZ(lift*(breech?.31:arrow?.184:-.128));
  }else{
   position(pistol?.089:wide?.182:.133,tank?.096:wide?-.031:pistol?.014:.055,
    tank?-.522:wide?-.483:pistol?-.377:-.409,lift);
   group.rotateY(lift*(tube?.596:wide?.61:tank?.83:.874));
   group.rotateX(lift*(tank?.124:wide?.04:.07));
   group.rotateZ(lift*(tube?.91:wide?.23:tank?.41:.502));
  }
 }
 if(swing>=0&&swing<.365){
  const arc=Math.sin(swing/.365*Math.PI);
  group.rotateX(arc*.79);group.rotateY(-arc*.66);group.position.z-=arc*.206;group.position.x-=arc*.22;
 }
}
