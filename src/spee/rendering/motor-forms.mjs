// Primitive machinery for the temporary pool. All poses share the simulation's +Z
// forward, +X port frame. Measured mounts on the existing M577 and UD-4L stay intact.
import {buildApc,buildDropship,buildLoader,animateApc,animateDropship,animateLoader,initFigures} from './figures.mjs';
import {createLoaderMechanism} from './loader-mechanics.mjs';
import {paintHull,FIT_COLOR,FIT_ACCENT} from './fleet-paint.mjs';
import {machineReady,buildMachine} from './machine-models.mjs';

export function makeYardSet(T){
 const own=new Set(),keep=o=>(own.add(o),o);
 const unit=keep(new T.BoxGeometry()),tube=keep(new T.CylinderGeometry(1,1,1,16)),orb=keep(new T.SphereGeometry(1,18,12));
 const cache=new Map();
 function metal(c,roughness=.74,metalness=.31,emissive=0,gain=1){
  const k=[c,roughness,metalness,emissive,gain].join('/');
  if(!cache.has(k))cache.set(k,keep(new T.MeshStandardMaterial({color:c,roughness,metalness,emissive,emissiveIntensity:gain})));
  return cache.get(k);
 }
 function node(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g;
 }
 function mesh(g,geometry,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const o=new T.Mesh(geometry,typeof m==='number'?metal(m):m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);
  o.castShadow=!o.material.transparent&&!o.material.emissive?.getHex();o.receiveShadow=true;g.add(o);return o;
 }
 function box(g,m,w,h,d,x,y,z,...r){const o=mesh(g,unit,m,x,y,z,...r);o.scale.set(w,h,d);return o;}
 function cyl(g,m,r,h,x,y,z,...a){const o=mesh(g,tube,m,x,y,z,...a);o.scale.set(r,h,r);return o;}
 function ball(g,m,w,h,d,x,y,z,...a){const o=mesh(g,orb,m,x,y,z,...a);o.scale.set(w,h,d);return o;}
 function rod(g,m,a,b,r){
  const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),o=cyl(g,m,r,d.length(),0,0,0);
  o.position.copy(v).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
 }
 function stencil(g,text,w,h,x,y,z,ry=0,rx=0,color='#f2e7c4',matchAspect=false){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=matchAspect?Math.max(98,Math.min(896,Math.round(128*w/h))):512;c.height=128;
  const p=c.getContext('2d');p.fillStyle=color;p.textAlign='center';p.textBaseline='middle';p.font='bold 97px monospace';p.fillText(text,c.width/2,66,c.width-8);
  const map=keep(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=keep(new T.MeshBasicMaterial({map,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  const face=mesh(g,keep(new T.PlaneGeometry(w,h)),m,x,y,z,rx,ry);face.name='stencil-'+text;
  return face;
 }
 function drop(){for(const o of own)o.dispose?.();own.clear();cache.clear();}
 return {T,unit,tube,own,keep,metal,node,mesh,box,cyl,ball,rod,stencil,drop};
}
const BASE_COLOR={ground:0x66715a,space:0xd9d3b9,air:0x626e63,rail:0xb68037,submersible:0xc78728,maritime:0x465964,ship:0x8e9795};
const PI=Math.PI,half=PI*.5;
function baseColors(K,q){
 const M=K.metal;
 return {
  paint:M(FIT_COLOR[q.fit]??BASE_COLOR[q.family]??0x858d87,.66,.35),trim:M(FIT_ACCENT[q.fit]??0xe7a345,.53,.27),
  steel:M(0x758282,.47,.71),snow:M(0xd0cec0,.68,.33),rubber:M(0x121619,.92,.05),hard:M(0x252c2c,.69,.5),
  glass:M(0x0d2931,.19,.58,0x0d2128,.47),black:M(0x080c0f,.59,.22),teal:M(0x1e665f,.28,.21,0x71ebd7,1.8),
  head:M(0xdfddc2,.24,.14,0xfffbdb,2.4),red:M(0x733727,.32,.19,0xff4c28,2.2)
 };
}
function terrainBody(K,q,g,M,parts){
 const {node,box:B,cyl:C,rod,ball,stencil}=K,[w,h,l]=q.size,s=q.shape;
 const tracked=['tank','battery','drill','crawler'].includes(s),small=['bike','remote'].includes(s),industrial=['drill','truck','tractor','rig','crawler'].includes(s),hover=s==='hover';
 const axles=s==='bike'?2:tracked?6:['truck','bus','rig','tractor','rover'].includes(s)?3:2;
 const r=Math.min(l/(axles*2.35),h*(tracked?.17:small?.25:.221)),chassis=node(g,'frame');
 B(chassis,M.hard,w*.82,h*.23,l*.86,0,h*.36,0);
 B(chassis,M.paint,w*.91,h*.24,l*.92,0,h*.485,0);
 if(s==='bike'){
  B(g,M.rubber,w*.57,h*.21,l*.5,0,h*.69,-.12);B(g,M.glass,w*.64,h*.3,l*.07,0,h*.82,l*.25,-.41);
  for(const a of [-1,1])rod(g,M.steel,[a*.115,h*.8,l*.2],[a*.14,r,l*.32],.04);
 }else if(!tracked||industrial){
  const front=industrial?.315:.22,glassH=small?.14:.18;
  B(g,M.paint,w*.82,h*.28,l*(industrial?.24:.42),0,h*.67,l*front);
  B(g,M.glass,w*.84,h*glassH,l*(industrial?.252:.434),0,h*.734,l*front);
  B(g,M.paint,w*.87,h*.052,l*(industrial?.27:.45),0,h*.846,l*front);
  B(g,M.hard,w*.04,h*.18,.05,0,h*.727,l*(front+(industrial?.126:.217)));
  for(const a of [-1,1])B(g,M.hard,w*.043,h*.2,l*(industrial?.25:.43),a*w*.407,h*.726,l*front);
  if(!small){
   B(g,industrial?M.steel:M.paint,w*.81,h*.26,l*.44,0,h*.66,-l*.221);
   for(let j=0;j<7;j++)B(g,M.hard,w*.83,.038,l*.02,0,h*.79,-l*(.04+j*.056));
   for(const a of [-1,1]){
    B(g,M.trim,w*.031,h*.043,l*.65,a*w*.46,h*.453,0);
    stencil(g,q.serialLabel,w*.46,h*.118,a*w*.411,h*.655,-l*.208,a*half);
   }
  }
 }else{
  B(g,M.paint,w*.72,h*.28,l*.43,0,h*.61,-l*.051);
  B(g,M.hard,w*.74,h*.039,l*.34,0,h*.71,-l*.05);
  for(let n=0;n<6;n++)B(g,M.steel,w*.46,h*.045,l*.017,0,h*.61,-l*(.28+n*.03));
 }
 if(s==='drill'){
  const tool=node(g,'cutter',0,h*.32,l*.47);
  C(tool,M.steel,h*.28,w*.94,0,0,0,0,0,half);
  for(let j=0;j<12;j++){const a=j*PI/6;B(tool,M.trim,w*.82,.19,.21,0,h*.287*Math.cos(a),h*.287*Math.sin(a),a);}
  parts.tool=tool;
 }
 for(const a of [-1,1]){
  const x=a*w*.425;
  if(tracked)B(g,M.rubber,w*.232,r*1.95,l*.884,x,r+.03,0);
  if(!hover&&(s!=='bike'||a===1))for(let j=0;j<axles;j++){
   const k=j/(axles-1)-.5,z=k*l*(tracked?.74:.67),ax=node(g,'axle_'+a+'_'+j,s==='bike'?0:x,r,z),o=node(ax,'wheel');
   const wid=w*(tracked?.25:small?.31:.21);
   C(o,M.rubber,r,wid,0,0,0,0,0,half);C(o,M.steel,r*.58,wid*1.08,0,0,0,0,0,half);
   C(o,M.hard,r*.34,wid*1.12,0,0,0,0,0,half);
   B(o,M.trim,wid*1.135,r*.137,r*.66,0,r*.17,0);
   parts.wheels.push({o,ax,front:k>.08});
  }
  if(hover){
   B(g,M.steel,w*.28,h*.4,l*.88,x,h*.31,0);
   B(g,M.teal,w*.24,.07,l*.8,x,h*.12,0);
  }
  parts.lights.push(B(g,M.head,w*.135,h*.07,.04,a*w*.29,h*.52,l*.464));
  B(g,M.red,w*.125,h*.05,.04,a*w*.34,h*.49,-l*.464);
 }
 if(s==='remote'){
  C(g,M.steel,.046,h*.42,0,h*.86,0);ball(g,M.glass,.146,.11,.14,0,h*1.065,0);B(g,M.teal,.12,.025,.02,0,h*1.06,.139);
 }
 if(q.charge&&!small&&!industrial){
  const t=node(g,'turret',0,h*(tracked?.76:.81),-l*.121);parts.turret=t;
  C(t,M.hard,w*.22,h*.089,0,0,0);
  B(t,M.paint,w*.48,h*.176,l*.23,0,h*.115,0);
  B(t,M.glass,w*.174,h*.065,l*.11,0,h*.223,0);
  const barrel=node(t,'elevation',0,h*.115,l*.103);parts.barrel=barrel;
  if(s==='battery')for(const a of [-1,1])B(barrel,M.hard,w*.19,h*.13,l*.54,a*w*.116,h*.135,0,-.32);
  else C(barrel,M.hard,w*.034,l*.39,0,0,l*.195,half);
 }
}

function seaRail(K,q,g,M,parts){
 const {node,box:B,cyl:C,ball,rod,stencil}=K,[w,h,l]=q.size,s=q.shape;
 if(q.family==='rail'){
  const open=s==='lift';
  B(g,M.hard,w,h*.16,l,0,h*.12,0);
  for(const a of [-1,1]){
   B(g,M.trim,w*.05,h*.12,l,a*w*.48,h*.24,0);
   B(g,M.paint,w*.05,h*.13,l,a*w*.48,h*.82,0);
   if(!open)B(g,M.glass,w*.04,h*.48,l*.94,a*w*.48,h*.54,0);
   for(let j=0;j<=8;j++)B(g,M.snow,w*.064,h*.58,l*.027,a*w*.48,h*.55,l*(j/8-.5));
   if(open)for(let y of [.35,.48])B(g,M.trim,.07,h*.017,l,a*w*.48,h*y,0);
   B(g,open?M.hard:M.paint,w*.9,h*.31,.22,0,h*.35,a*l*.49);
   B(g,M.glass,w*.9,h*.27,.2,0,h*.65,a*l*.49);
   for(const k of [-1,1])parts.lights.push(B(g,a>0?M.head:M.red,.4,.18,.18,k*w*.31,h*.32,a*l*.501));
  }
  B(g,M.steel,w,.24,l,0,h*.9,0);
  for(const x of [-.26,.26])B(g,M.paint,w*.26,.25,l*.63,x*w,h*.94,0);
  if(open)for(const x of [-.4,.4])C(g,M.trim,.136,l*.75,w*x,h*.2,0,half);
  stencil(g,q.serialLabel,w*.46,h*.13,0,h*.42,l*.51);
  return;
 }
 if(q.family==='submersible'){
  ball(g,M.paint,w*.48,h*.42,l*.5,0,h*.43,0);
  ball(g,M.glass,w*.38,h*.34,l*.31,0,h*.47,l*.211);
  for(const n of [-1,1]){
   const x=n*w*.42;
   C(g,M.hard,.4,l*.74,x,h*.26,-l*.1,half);
   C(g,M.teal,.255,.25,x,h*.26,-l*.48,half);
   rod(g,M.steel,[x,h*.52,l*.08],[x*1.14,h*.12,l*.55],.11);
   parts.lights.push(ball(g,M.head,.17,.15,.23,x*.7,h*.52,l*.397));
  }
  C(g,M.steel,.12,1,0,h*.84,0);B(g,M.trim,.63,.24,.31,0,h*.984,0);
  return;
 }
 ball(g,M.hard,w*.48,h*.22,l*.55,0,.06,0);
 B(g,M.paint,w*.87,h*.13,l*.763,0,h*.1,-l*.04);
 B(g,M.paint,w*.63,h*.38,l*.28,0,h*.32,l*.042);
 B(g,M.glass,w*.65,h*.2,l*.288,0,h*.426,l*.041);
 B(g,M.snow,w*.7,h*.037,l*.34,0,h*.549,l*.034);
 C(g,M.steel,.066,h*.36,0,h*.73,0);B(g,M.steel,w*.61,.075,.22,0,h*.804,0);
 parts.lights.push(B(g,M.head,w*.28,.14,.132,0,h*.62,l*.17));
 for(const a of [-1,1]){
  const x=a*w*.398;
  B(g,M.trim,.13,.12,l*.71,x,h*.188,-l*.04);
  for(let n=0;n<6;n++)C(g,M.steel,.021,.5,x,h*.252,l*(n/7-.39));
  rod(g,M.steel,[x,h*.31,-l*.39],[x,h*.31,l*.32],.023);
  if(s==='hydrofoil')for(const z of [-l*.34,l*.32]){
   B(g,M.steel,.12,1.32,.4,x,-.34,z,0,0,a*.33);B(g,M.hard,1.64,.15,.44,x,-.92,z);
  }
  B(g,a===1?M.red:M.teal,.16,.13,.21,a*w*.294,h*.57,l*.17);
 }
}
function flyBody(K,q,g,M,parts){
 const {node,box:B,cyl:C,ball,stencil}=K,[w,h,l]=q.size,s=q.shape;
 if(s==='probe'){
  ball(g,M.steel,.24*w,.37*h,.42*l,0,.43*h,0);ball(g,M.glass,.18*w,.21*h,.15*l,0,.45*h,.33*l);
  for(const a of [-1,1]){
   B(g,M.paint,w*.35,h*.14,l*.34,a*w*.28,h*.4,0);
   C(g,M.hard,.161*w,h*.15,a*w*.37,h*.44,0);
   parts.jets.push(C(g,M.teal,.11*w,h*.06,a*w*.37,h*.38,0));
  }
  return;
 }
 const heavy=s==='crane',shuttle=['shuttle','lifeboat'].includes(s);
 const width=w*(heavy?.31:shuttle?.54:.226);
 B(g,M.paint,width,h*.64,l*.765,0,h*.493,-.055*l);
 B(g,M.hard,width*1.04,h*.23,l*.55,0,h*.35,-.056*l);
 ball(g,M.paint,width*.575,h*.315,l*.287,0,h*.45,l*.225);
 ball(g,M.glass,width*.51,h*.235,l*.212,0,h*.613,l*.271);
 B(g,M.steel,.08,h*.27,l*.396,0,h*.707,l*.256);
 for(const a of [-1,1]){
  const hinge=node(g,'wing-'+a,a*width*.42,h*.55,-l*.057),span=(w-width)*.5;
  parts.wings.push({o:hinge,a});
  B(hinge,M.paint,span,h*.112,l*.263,a*span*.45,0,0,0,a*.28,a*.04);
  B(hinge,M.trim,.08*span,h*.112,l*.236,a*span*.857,.025*h,-.07*l,0,0,0);
  C(hinge,M.hard,h*.172,l*.551,a*span*.54,0,-.076*l,half);
  C(hinge,M.steel,h*.216,l*.337,a*span*.54,.17*h,-.058*l,half);
  parts.jets.push(C(hinge,M.teal,h*.128,.078,a*span*.54,0,-.353*l,half));
  B(g,M.paint,width*.2,h*.54,l*.16,a*width*.37,h*.747,-l*.357,-.35,0,-a*.18);
  const strut=node(g,'gear-'+a,a*width*.415,h*.24,l*.05);parts.gear.push({o:strut,a});
  C(strut,M.steel,.05*width,.27*h,0,-.1*h,0);B(strut,M.hard,.16*width,h*.065,l*.311,0,-.212*h,0);
  parts.lights.push(B(g,M.head,width*.131,h*.034,l*.097,a*width*.33,h*.36,l*.423));
  B(hinge,a>0?M.red:M.teal,.17,.14,.164,a*span*.919,h*.068,-l*.062);
  stencil(g,q.serialLabel,l*.18,h*.14,a*width*.509,h*.711,-l*.111,a*half);
  if(heavy){
   B(g,M.trim,.21,h*.86,.25,a*w*.26,h*.39,0);B(g,M.hard,w*.31,h*.065,l*.49,a*w*.204,.1*h,0);
  }
 }
}

function hullBody(K,q,g,M,parts){
 const {T,keep,mesh,node,box:B,cyl:C,rod,stencil}=K,[w,h,l]=q.size,s=q.shape;
 if(s==='station'){
  C(g,M.hard,w*.11,h,0,h*.5,0);
  for(let n=0;n<6;n++){
   const height=h*(n+.65)/6.7,R=(n===1||n===4?.418:.25)*w;
   C(g,M.steel,R*.9,h*.077,0,height,0);C(g,M.paint,R,h*.061,0,height,0);
   C(g,n%2?M.teal:M.trim,R*1.013,h*.007,0,height,0);
   const spokes=node(g,'habitat-'+n,0,height,0);parts.rings.push(spokes);
   for(let j=0;j<8;j++){
    const ring=node(spokes,'arm');ring.rotation.y=j*PI/4;
    B(ring,M.hard,w*.047,h*.014,R*.53,0,h*.047,R*.55);B(ring,M.paint,w*.093,h*.079,w*.135,0,h*.02,R);
    B(ring,M.head,w*.071,h*.006,.33,0,h*.041,R+.068*w);
   }
  }
  return;
 }
 if(s==='wreck'||s==='arc'){
  const arch=mesh(g,keep(new T.TorusGeometry(w*.39,w*.091,10,40,PI*1.57)),M.paint,0,h*.5,0,-half,0,-.224*PI);
  const nose=arch.rotation.z;arch.rotation.order='XYZ';
  for(let i=0;i<17;i++){
   const a=nose+i*.098*PI;
   const o=node(g,'frame-'+i,Math.cos(a)*w*.39,h*.5,-Math.sin(a)*w*.39);
   o.rotation.y=a;
   B(o,M.hard,w*.196,h*(.18+i*.003),w*.042,0,0,0);
   B(o,s==='arc'?M.teal:M.steel,.24,h*.065,w*.025,w*.1,0,0);
  }
  return;
 }
 const freight=['tug','freight','ark'].includes(s),ring=s==='survey'||s==='ark';
 B(g,M.hard,w*.37,h*.45,l*.95,0,h*.48,0);
 B(g,M.paint,w*.42,h*.55,l*.63,0,h*.52,-l*.045);
 for(let i=0;i<11;i++){
  const z=(i/11-.47)*l;
  B(g,i%3===0?M.steel:M.paint,w*(i<4?.538:.41),h*(i%2?.62:.592),l*.071,0,h*.51,z);
  if(i<8)B(g,M.hard,w*.316,h*.073,l*.032,0,h*.822,z);
 }
 B(g,M.hard,w*.36,h*.45,l*.164,0,h*.54,l*.377);
 B(g,M.paint,w*.484,h*.18,l*.1,0,h*.758,l*.401);
 B(g,M.glass,w*.461,h*.074,l*.11,0,h*.742,l*.411);
 for(let i=0;i<13;i++)B(g,M.head,w*.016,h*.012,.4,(i-6)*w*.033,h*.75,l*.467);
 for(const a of [-1,1]){
  const d=a*w*.342;
  B(g,M.steel,w*.315,h*.22,l*.19,d*.781,h*.47,-l*.322);
  C(g,M.hard,w*.135,l*.276,d,h*.474,-l*.36,half);C(g,M.paint,w*.167,l*.18,d,h*.474,-l*.351,half);
  parts.jets.push(C(g,M.teal,w*.11,l*.012,d,h*.474,-l*.498,half));
  if(freight){
   for(let j=0;j<5;j++){
    B(g,j%2?M.steel:M.paint,w*.243,h*.417,l*.094,d,h*.407,l*(.235-j*.111));
    B(g,M.trim,w*.011,h*.215,l*.025,d+a*w*.124,h*.453,l*(.235-j*.111));
   }
  }else{
   B(g,M.hard,w*.134,h*.211,l*.618,a*w*.251,h*.343,l*.04);
   for(let n=0;n<4;n++){
    const z=l*(.23-n*.156);
    B(g,M.paint,w*.131,h*.23,l*.11,a*w*.26,h*.412,z);B(g,M.trim,.36,h*.034,l*.063,a*w*.327,h*.426,z);
   }
   for(let i=0;i<4;i++)rod(g,M.steel,[a*(w*.14-i),h*.51,l*.371],[a*(w*.15-i),h*(.5+.044*i),l*(.507+.029*i)],w*.0045);
  }
  stencil(g,q.serialLabel,l*.114,h*.08,d+a*w*.169,h*.49,-l*.333,half*a);
 }
 if(ring){
  const ring=node(g,'spin-habitat',0,h*.49,l*.197);
  parts.rings.push(ring);
  mesh(ring,keep(new T.TorusGeometry(h*.492,h*.065,8,36)),M.snow);
  for(let a=0;a<6;a++)B(ring,M.steel,h*.033,h,.052*l,0,0,0,0,0,a*PI/6);
 }
}
function edition(K,q,g,M,parts){
 const {box:B,cyl:C}=K,[w,h,l]=q.size;
 if(!q.fit||q.fit==='Standard'||q.shape==='loader'||q.shape==='drop'||q.shape==='apc')return;
 const y=h*.898;
 if(['Recon','Prototype','Study'].includes(q.fit)){
  C(g,M.hard,w*.021,h*.34,0,y,0);
  C(g,M.steel,w*.152,h*.027,0,h*1.08,0);
  parts.lights.push(B(g,M.teal,.085,w*.018,.082,0,h*1.12,0));
 }else for(const a of [-1,1]){
  B(g,M.trim,w*.18,h*.19,l*.151,a*w*.23,y,-l*.29);
  if(q.fit==='Rescue')for(const [x,z] of [[.11,.02],[.025,.074]])B(g,0xad2d18,w*x,.038,l*z,a*w*.23,h*.999,-l*.29);
 }
}
// The supplied aircraft packs both forward headlights and the rear marker
// into the same shared emissive primitive. Split its tiny index list on this
// instance only, so F never turns off the cabin or a second aircraft.
function steerableLamps(K,root,parts){
 const lamps=root.getObjectByName('hull')?.children.find(m=>m.isMesh&&m.userData.surface==='lamp');
 if(!lamps)return;
 const source=lamps.geometry,idx=source.index,pos=source.attributes.position;
 const front=[],rear=[];
 for(let i=0;i<(idx?.count??pos.count);i+=3){
  const k=idx?idx.getX(i):i;
  (pos.getZ(k)>0?front:rear).push(k,idx?idx.getX(i+1):i+1,idx?idx.getX(i+2):i+2);
 }
 if(!front.length||!rear.length)return;
 const half=ids=>{
  const g=K.keep(source.clone());g.setIndex(ids);return g;
 };
 lamps.geometry=half(rear);
 const light=lamps.clone();
 light.name='nose-lamps';light.geometry=half(front);light.material=K.keep(lamps.material.clone());
 lamps.parent.add(light);parts.headlight=light;
}
export function buildMotor(K,q,arms=null,finish=null){
 const {T,node,box:B}=K;initFigures(T);
 const M=baseColors(K,q),[w,h,l]=q.size,parts={wheels:[],wings:[],lights:[],gear:[],jets:[],rings:[]};
 const asset=q.shape!=='probe'&&({sulaco:'uss_sulaco',nostromo:'uscss_nostromo',lv426:'derelict_hull'})[q.key];
 const body=q.shape==='apc'?buildApc():q.shape==='drop'?buildDropship():q.shape==='loader'?buildLoader():null;
 const g=body??node(null,q.id);g.name=q.id;
 if(asset&&machineReady(asset)){
  const model=buildMachine(asset),bounds=new T.Box3().setFromObject(model),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
  const scale=Math.max(w,h,l)/Math.max(s.x,s.y,s.z);model.scale.setScalar(scale);model.position.set(-c.x*scale,-bounds.min.y*scale,-c.z*scale);g.add(model);
 }else if(!body){
  if(q.family==='ship'&&!['skiff','lifeboat','probe'].includes(q.shape))hullBody(K,q,g,M,parts);
  else if(q.family==='ground')terrainBody(K,q,g,M,parts);
  else if(['maritime','submersible','rail'].includes(q.family))seaRail(K,q,g,M,parts);
  else flyBody(K,q,g,M,parts);
  parts.door=B(g,M.hard,w*.048,h*.315,l*.173,-w*.468,h*.485,l*.071);parts.door.name='access';
 }else if(q.shape==='drop'){
  for(const a of [-1,1]){
   const wing=g.getObjectByName(a>0?'wing_l':'wing_r');if(wing)parts.wings.push({o:wing,a});
   if(wing){
    // Local contact on the outboard skin, measured in the two models.
    const real=Math.abs(wing.position.x)>4;
    const beacon=B(wing,a===1?M.red:M.teal,.095,.116,.242,a*(real?1.392:.937),real?-.48:-.54,real?.545:.364);
    beacon.name=a>0?'port-light':'starboard-light';parts.lights.push(beacon);
   }
  }
 }else if(q.shape==='apc'){
  parts.turret=g.userData.turret;
  for(const a of [-1,1])parts.lights.push(B(g,M.head,.198,.046,.09,a*.82,.446,3.98));
 }
 if(q.shape==='loader'&&arms){
  const base=q.base,serial=q.serialLabel;
  parts.linkage=createLoaderMechanism(K,g,arms,{base,serial});
 }
 edition(K,q,g,M,parts);
 if(q.shape!=='loader'&&q.shape!=='probe'&&!['station','wreck','arc'].includes(q.shape)){
  for(const a of [-1,1]){
   const z=q.shape==='apc'?-1.005:q.shape==='drop'?3.2:l*.084;
   const x=q.shape==='apc'?1.532:q.shape==='drop'?2.234:.481*w;
   const y=q.shape==='apc'?1.275:q.shape==='drop'?3.52:.48*h;
   if(q.fit&&q.fit!=='Standard'&&body)B(g,M.trim,.052,.11,.62,x*a,y-.22,z);
   if(body)K.stencil(g,q.serialLabel,1.08,.29,x*a,y,z,a*half);
  }
 }
 paintHull(T,g,q,finish,{K,M,loader:arms?.fit?.paint});
 if(q.shape==='drop')steerableLamps(K,g,parts);
 const update=(v,dt,time=0,{cargo=false,turntable=false,wing=v.flaps}={})=>{
  if(!turntable){
   g.position.set(v.x,v.y,v.z);g.rotation.set(v.pitch,v.yaw,v.roll,'YXZ');
  }
  if(q.shape==='drop'){
   if(!cargo)g.userData.landed=1-(v.ramp??+v.airborne);
   g.userData.gearDown=v.gear;animateDropship(g,0);
  }else if(q.shape==='apc'){
   g.userData.doorOpen=v.door;animateApc(g,0);
   if(!cargo)for(const wheel of g.userData.wheels??[]){wheel.rotation.x=v.rotor;wheel.rotation.y=wheel.name.includes('_f')?v.steer*.47:0;}
  }else if(q.shape==='loader'){
   animateLoader(g,dt,{speed:Math.abs(v.speed),distance:Math.abs(v.speed)*dt,velocity:[0,v.speed]});
   parts.linkage?.update(time,{powered:!v.lost&&v.fuel>0&&v.systems.sensors>7,lights:v.lights,jet:!!v.jet});
  }
  for(const {o,ax,front} of parts.wheels){o.rotation.x=v.rotor;ax.rotation.y=front?v.steer:0;}
  for(const {o,a} of parts.wings)o.rotation.z=a*(wing*.3-.04);
  for(const {o,a} of parts.gear)o.rotation.z=a*(1-v.gear)*1.32;
  const light=v.lights&&!v.lost;
  for(const lamp of parts.lights)lamp.visible=light;
  if(parts.headlight)parts.headlight.material.emissiveIntensity=light?3.2:0;
  for(const jet of parts.jets){jet.visible=v.on;jet.scale.y=.12+v.burn*1.1;}
  for(const o of parts.rings)o.rotation[q.shape==='station'?'y':'z']=time*.11;
  if(parts.door)parts.door.position.z=l*(.071-v.door*.221);
  if(parts.tool)parts.tool.rotation.x=v.rotor;
  if(parts.turret)parts.turret.rotation.y=v.gun;
  if(parts.barrel)parts.barrel.rotation.x=-v.aim;
 };
 return {root:g,parts,update};
}
