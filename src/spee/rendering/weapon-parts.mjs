// Primitive replacements for missing meshes. Coordinates in the grip frame (+X left, +Z forward).
// A feed, pump, bolt or attachment can be addressed independently of the furniture.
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
  for(let i=0;i<4;i++)tag(add(g,boxG(.049,.009,.034),c,0,-.01-i*.017),'charge-'+(3-i));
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
 }else if(pistol){
  const slide=tag(group(g,0,.042,.016),'slide');
  add(slide,plateG(.038,.046,muzzle+.039,.17),b,0,0,muzzle*.5-.041);
  add(g,boxG(.035,.031,.135),k,0,.012,.021);tube(g,k,.012,.073,muzzle,y);tube(g,d,.007,muzzle,muzzle+.002,y);
  if(p.role==='Revolver')tube(g,k,.033,.004,.076,.031,0,8);
  else for(let j=0;j<5;j++)add(slide,boxG(.04,.023,.003),d,0,.006,-.057+j*.008,-.25);
  add(slide,boxG(.007,.009,.012),hi,0,.025,muzzle-.056);mark(.019,.065);
 }else{
  const w=big?.085:industrial?.08:.056,len=short?.213:compact?.108:big?.39:.304+extra;
  const rear=compact?-.058:short?-.08:-.121;
  add(g,plateG(w,big?.142:.104,len-rear,.21),industrial?hi:b,0,y-.012,(len+rear)*.5);
  add(g,boxG(w+.002,.019,len*.84),k,0,y-.04,len*.44);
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
   tube(g,k,.006,.02,muzzle+.092,y+.046);tube(g,d,.015,muzzle+.076,muzzle+.124,y+.046,0,8,.001);
   u.muzzle=[0,y+.046,muzzle+.124];
   if(isBow)for(const s of [-1,1]){add(g,plateG(.362,.019,.036),b,s*.162,y,.411,0,s*.51);add(g,boxG(.004,.004,.357),k,s*.158,y,.239,0,s*1.12);}
  }
  if(p.kind==='rotary')for(let j=0;j<6;j++)tube(g,k,.012,muzzle-.027,muzzle+.103,y+.034*Math.sin(j*Math.PI/3),.034*Math.cos(j*Math.PI/3));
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
 const {T,mat,boxG,cylG,plateG,add,group,steel,dark,body,tube,scopeOn,railOn,lens}=E;
 const k=steel(),d=dark(),b=body(),u=g.userData,id=p.id;
 const amber=mat('imark',0xe1a334),red=mat('led',0xd52b1a,{emissive:0xff2211,glow:1.9}),blue=mat('led',0x699ea1,{emissive:0x91ffef,glow:1.2});
 const fore=u.fore[2],top=u.top??new T.Box3().setFromObject(g).max.y,short=u.pistol;
 u.parts={...parts};u.kind=p.kind;u.feed=p.feed;u.role=p.role;u.feedCapacity=p.magCapacity;
 const role=p.feed==='tank'?'tank':p.feed==='belt'?'drum':'magazine';
 let m=g.getObjectByName(role);
 if(!m&&DETACHABLE.has(p.feed)){
  m=feedMesh(E,p);m.position.set(0,short?-.114:0,short?-.021:.146);g.add(m);
 }
 if(m){
  u.container=role;
  const bb=new T.Box3().setFromObject(m),ctr=bb.getCenter(new T.Vector3());
  u.feedAt=ctr.divideScalar(g.scale.x).toArray();
  u.feedAt[1]=Math.max(-.171,u.feedAt[1]-.027);
 }
 if(p.hasLedCounter){
  const frame=tag(group(g,.041,-.006,.125),'left-counter');
  frame.rotation.y=Math.PI*.629;
  add(frame,plateG(.064,.035,.018,.19),k);
  add(frame,boxG(.058,.029,.004),d,0,0,.008);
  add(frame,boxG(.048,.021,.002),mat('led',0x390400,{emissive:0x9a1807,glow:.6}),0,0,.01);
  const pos=new T.Vector3(0,0,.0111).applyQuaternion(frame.quaternion).add(frame.position);
  u.led=[...pos.toArray(),.049,.023,frame.rotation.y];
 }else if(u.led)delete u.led;
 for(const [slot,part] of Object.entries(parts)){
  const a=tag(group(g),'socket-'+slot);a.userData.module=part;
  switch(slot){
   case 'optic':{
    const y=top+.016;
    if(part==='opt-m41a-counter'){
     add(a,boxG(.055,.032,.034),k,0,y,-.031);
     u.ledMirror=[0,y,-.0482,.047,.024,Math.PI];
    }else if(['optic-8x','optic-4x'].includes(part))scopeOn(a,-.045,y+.021,part==='optic-8x'?.27:.181,part==='optic-8x'?.026:.019);
    else if(part==='optic-iron'){
     for(const z of [-.027,short?.095:.233])add(a,boxG(.008,.015,.013),k,0,top+.006,z);
    }else{
     add(a,boxG(.053,.015,.063),k,0,y-.014,.066);
     for(const x of [-.02,.02])add(a,boxG(.005,.04,.028),k,x,y+.012,.066);
     add(a,boxG(.044,.004,.028),k,0,y+.032,.066);
     add(a,boxG(.003,.003,.003),part==='optic-ir-smartgun'?blue:red,0,y+.011,.066);
    }
    u.top=new T.Box3().setFromObject(a).max.y;break;
   }
   case 'side_rail':{
    const z=Math.max(.107,fore-.089);
    add(a,boxG(.023,.037,.113),k,.035,.034,z);
    if(part==='tantalus-m41a-rail'){for(let i=0;i<6;i++)add(a,boxG(.013,.041,.009),d,.047,.034,z-.045+i*.018);break;}
    const r=part==='rail-light'?.021:.011;
    tube(a,d,r,z-.06,z+.089,.038,.06);tube(a,k,r+.005,z+.055,z+.084,.038,.06);
    tube(a,part==='rail-light'?blue:red,r-.003,z+.089,z+.091,.038,.06);
    u.accessory=[.06,.038,z+.092];break;
   }
   case 'muzzle':{
    const [x,y,z]=u.muzzle,length=part==='muzzle-flashguard'?.051:part==='sound-suppressed'?.098:.168;
    tube(a,d,.022,z-.021,z+length,y,x);tube(a,k,.023,z+length-.014,z+length-.003,y,x);
    tube(a,mat('hole',0x030403),.011,z+length,z+length+.001,y,x);
    u.muzzle=[x,y,z+length];break;
   }
   case 'grip':{
    const y=u.fore[1];
    add(a,plateG(.035,.146,.039),k,0,y-.041,fore,-.06);
    for(let i=0;i<5;i++)add(a,boxG(.036,.006,.041),d,0,y-.04-i*.015,fore+.004);
    u.fore=[0,y-.064,fore+.004];u.left='vertical';break;
   }
   case 'stock':{
    if(part==='stock-fold'){
     const original=g.getObjectByName('stock');if(original)original.visible=false;
     add(a,boxG(.017,.024,.265),b,.041,.057,.042);add(a,boxG(.023,.107,.019),d,.042,.061,.181);
    }else add(a,plateG(.054,.128,.037),d,...u.butt);
    break;
   }
   case 'underbarrel':{
    if(part==='ub-u1'){tube(a,k,.031,.257,.324,-.016);add(a,boxG(.066,.008,.02),amber,0,.009,.263);break;}
    break;
   }
   case 'cosmetic':{
    const tone=part==='skin-uscm-worn'?mat('scuff',0x8e8477):part==='skin-prop-authentic'?amber:mat('stencil',0xe4e5cf);
    for(let i=0;i<3;i++)add(a,boxG(short?.043:.064,.02,.005),tone,0,.032,(short?.021:.092)+i*.012,.39);
    break;
   }
   case 'projectile_head':{
    const [x,y,z]=u.muzzle;tube(a,part==='projectile-shock'?blue:red,.019,z-.03,z+.021,y,x,8,.001);break;
   }
   case 'shield_arm':add(a,plateG(.222,.32,.022),k,.12,-.06,.096,0,.56);break;
   case 'fire_control':{
    const state=['fc-single','fc-auto','fc-safe','fc-burst'].indexOf(part);
    add(a,cylG(.013,.013,short?.045:.073),d,0,.01,.018,0,0,Math.PI/2);
    add(a,boxG(.004,.027,.007),state===2?red:amber,short?.024:.039,.01,.018,state*.74);break;
   }
   case 'belt_harness':{
    for(const s of [-1,1])add(a,plateG(.017,.117,.086),b,s*.05,-.055,.236,-.28);
    add(a,boxG(.102,.013,.065),k,0,-.111,.252);break;
   }
   case 'tank_mount':case 'cell_port':case 'magwell':case 'chamber':{
    if(m){
     const x=p.feed==='tank'?.058:.025,ctr=u.feedAt;
     m.add(a);a.position.set(ctr[0]-m.position.x,ctr[1]-m.position.y,ctr[2]-m.position.z);
     add(a,boxG(x*2,.011,p.feed==='tank'?.085:.064),part==='mag-fastdrop'?amber:k);
     add(a,boxG(.01,.029,.019),part==='port-overcharge'?blue:amber,x,.009);
    }else add(a,boxG(.052,.021,.057),k,0,.018,.063);
    break;
   }
  }
 }
 if(parts.underbarrel==='ub-m240-tape'||p.base===266){
  const a=g.getObjectByName('socket-underbarrel')??tag(group(g),'paired-m240');
  tube(a,k,.023,.196,.644,-.049,-.048);tube(a,b,.032,.198,.428,-.049,-.048);
  for(const z of [.212,.296])add(a,plateG(.119,.136,.028),d,-.023,-.003,z);
  tube(a,amber,.032,.604,.642,-.049,-.048);u.flameMuzzle=[-.048,-.049,.645];
  const t=tag(group(a,-.051,-.071,.153),'paired-tank');
  add(t,cylG(.043,.043,.147,16),b,0,-.042);add(t,cylG(.048,.048,.019,16),k,0,-.112);
 }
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

export function serviceArm(g,age,{action,absent=false,pairedAbsent=false,fraction=1}={}){
 const u=g.userData;if(!u.kind)return;
 const t=action?.progress??0,loading=action?.action==='reload',check=action?.action==='check';
 const paired=g.getObjectByName('paired-tank'),own=u.container&&g.getObjectByName(u.container);
 if(paired)paired.visible=!pairedAbsent;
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
 let pull=check?.27*inspect:windowAt(t,.17,.42,.49,.71);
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

export function viewHandling(group,pose,{mass=4,pistol=false,hip=false,profile=null,calm=false,aim=0,speed=0,clock=0,delta=0,yaw=0,pitch=0,grounded=true,crouch=false,vy=0,tired=0,strafe=0,constrained=false,swing=Infinity}={}){
 const cache=group.userData;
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
 }
 // Positive local yaw turns the physical left face toward the eye.
 // Work from an absolute hand position to avoid accumulating sprint,
 // recoil or aim offsets during a two-handed action.
 const position=(x,y,z,amount)=>{
  group.position.x+=(x-group.position.x)*amount;
  group.position.y+=(y-group.position.y)*amount;
  group.position.z+=(z-group.position.z)*amount;
 };
 if(a==='inspect'||a==='check'){
  const full=a==='inspect',rise=windowAt(t,0,.225,.788,1);
  const led=profile?.hasLedCounter,tank=profile?.feed==='tank';
  const pan=full?windowAt(t,.372,.58,.687,.84):0;
  const tilt=full?windowAt(t,.2,.39,.57,.72):0;
  const side=full?.953-pan*1.684:led?1.073:tank?.81:pistol?.79:hip?.54:.827;
  const x=pistol?.032:hip?.217:tank?.146:.111;
  const y=full?-.031:led?-.066:tank?.061:hip?-.055:.015;
  const z=full?pistol?-.34:hip?-.49:-.45:led?-.304:hip?-.522:tank?-.475:-.372;
  position(x-(pistol?.094:hip?.24:.194)*pan,y-.032*tilt,z-.029*tilt,rise);
  group.rotateY(side*rise);
  group.rotateX((full?-.043-.106*pan:led?-.053:.041)*rise);
  group.rotateZ((full?.16-.64*tilt+.094*pan:led?.17:tank?.53:.46)*rise);
 }else if(a==='switch'||a==='holster'){
  const v=stowAmount(pose);
  group.position.y-=v*(hip?.92:.74);group.position.z+=v*.168;group.rotateX(v*1.12);group.rotateZ(-.35*v);
 }else if(a==='reload'){
  const lift=windowAt(t,0,.18,.81,1);
  const tank=profile?.feed==='tank'||pose.weapon==='m240_incinerator',tube=pose.single,wide=hip&&!tank;
  position(pistol?.089:wide?.182:.133,tank?.096:wide?-.031:pistol?.014:.055,
   tank?-.522:wide?-.483:pistol?-.377:-.409,lift);
  group.rotateY(lift*(tube?.596:wide?.61:tank?.83:.874));
  group.rotateX(lift*(tank?.124:wide?.04:.07));
  group.rotateZ(lift*(tube?.91:wide?.23:tank?.41:.502));
 }
 if(swing>=0&&swing<.365){
  const arc=Math.sin(swing/.365*Math.PI);
  group.rotateX(arc*.79);group.rotateY(-arc*.66);group.position.z-=arc*.206;group.position.x-=arc*.22;
 }
}
