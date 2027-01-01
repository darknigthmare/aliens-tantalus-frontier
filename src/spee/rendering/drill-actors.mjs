// Articulated range targets. Shared geometries, no fetched meshes. The rotating
// modules and warning beacons read actual timers from the training controller.
import {ENCOUNTER_PROFILES} from '../game/encounter-profiles.mjs';

const PALETTE={
 human:[0x616e5f,0xacc7c3,0x80e5d7],machine:[0x887976,0xd1c0ac,0x89e1ff],
 automaton:[0x65594b,0xd8a553,0xff963a],mutant:[0xc4bda6,0xc67355,0xfc6940],hive:[0x394751,0x607786,0xc2f764]
};
const cap=n=>Math.min(1,Math.max(0,n));
export function createPracticeModels(T,keep){
 const cube=keep(new T.BoxGeometry()),orb=keep(new T.SphereGeometry(.5,10,7));
 const barrel=keep(new T.CylinderGeometry(.5,.5,1,10)),hex=keep(new T.CylinderGeometry(.42,.5,1,6));
 const mats=new Map(),restBounds=new Map();
 function coat(hex,light=false){
  const key=hex+(light?16777216:0);
  if(!mats.has(key))mats.set(key,keep(light?new T.MeshBasicMaterial({color:hex}):
   new T.MeshStandardMaterial({color:hex,roughness:.48,metalness:.27})));
  return mats.get(key);
 }
 const black=coat(0x1d282c),joint=coat(0x374242),bright=coat(0xff5634,true),light=coat(0xffdc83,true);
 function node(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
 }
 function part(parent,geo,mat,x,y,z,w,h,d){
  const m=new T.Mesh(geo,mat);parent.add(m);m.scale.set(w,h,d);m.position.set(x,y,z);
  m.castShadow=m.receiveShadow=true;return m;
 }
 function build(e){
  const root=new T.Group(),p=ENCOUNTER_PROFILES[e.kind],s=p.spec;
  const [ink,clad,lit]=PALETTE[s.lineage],skin=coat(ink),panel=coat(clad),signal=coat(lit,true);
  root.name='exercise-'+e.kind;root.userData.training=e.kind;
  const axle=node(root,'pose');axle.scale.setScalar(p.height);
  const organic=s.lineage==='hive'||s.lineage==='mutant',bot=s.lineage==='automaton';
  const low=bot||['fold','ball','sac'].includes(s.shape);
  const length=low?.153:.216,hip=.027+(2*length-.018)*.969,chassis=node(axle,'chassis',0,hip,0);
  const pads=[],joints=[],tools=[],beacons=[],limbs=[];
  const shape=s.shape;
  // Feet have their own hinge. Fore and aft legs are out of phase on a crawler.
  for(const z of low?[.19,-.19]:[0])for(const side of [-1,1]){
   const w=low?.23:.077;
   const femur=node(axle,'hip',w*side,hip,z);
   const calf=node(femur,'knee',0,-length,0);
   const foot=node(calf,'foot',0,-length+.018,0);
   part(femur,barrel,joint,0,0,0,.104,.096,.104).rotation.z=Math.PI/2;
   part(femur,hex,skin,0,-length*.5,0,.104,length,.115);
   part(calf,orb,black,0,0,0,.102,.104,.12);
   part(calf,hex,panel,0,-length*.46,0,.081,length*.84,.102);
   part(foot,cube,black,0,0,.041,.09,.054,.165);
   limbs.push({femur,calf,foot,side,rear:z<0});
  }
  const waist=part(chassis,hex,black,0,.025,0,low?.52:.212,.14,low?.62:.177);
  const trunk=node(chassis,'breast',0,low?.1:.12,0);
  if(organic){
   part(trunk,orb,skin,0,.09,0,low?.56:.35,low?.49:.38,low?.74:.33);
   for(let i=0;i<3;i++)part(trunk,hex,panel,0,.11-i*.059,.026,.29+i*.034,.04,.32).rotation.x=.17;
  }else{
   part(trunk,hex,skin,0,.085,0,bot?.48:.29,bot?.41:.31,bot?.46:.208);
   part(trunk,cube,panel,0,.103,bot?.213:.097,bot?.31:.208,.172,.037);
   for(let i=0;i<3;i++)part(trunk,cube,black,0,.084-i*.024,bot?.234:.118,bot?.23:.145,.012,.009);
  }
  const head=node(trunk,'sensor',0,low?.28:.314,organic?.149:.018);
  part(head,organic?orb:hex,skin,0,0,0,low?.31:.148,low?.25:.164,organic?.24:.144);
  part(head,cube,black,0,.005,organic?.098:.06,low?.23:.146,.072,.054);
  const slit=part(head,cube,signal,0,.009,organic?.127:.089,low?.19:.106,.022,.013);
  beacons.push(slit);
  for(const side of [-1,1]){
   const shoulder=node(trunk,'shoulder',side*(low?.28:.174),.167,.02);
   part(shoulder,orb,panel,0,0,0,.117,.127,.124);
   part(shoulder,hex,skin,0,-.099,0,.095,.193,.103);
   const elbow=node(shoulder,'elbow',0,-.18,.014);
   part(elbow,orb,black,0,0,0,.09,.095,.103);
   part(elbow,barrel,panel,0,-.08,0,.087,.156,.095);
   part(elbow,cube,joint,0,-.175,.017,.077,.08,.096);
   if(organic||shape==='fork')for(const s of [-1,1]){
    const talon=part(elbow,hex,organic?panel:skin,.032*s,-.239,.046,.023,.127,.034);
    talon.rotation.x=-.44;talon.rotation.z=.14*s;
   }
   joints.push({shoulder,elbow,side});
  }
  if(shape==='sac'||shape==='shell'||shape==='ball'){
   for(const side of [-1,1]){
    const pod=part(trunk,orb,panel,side*.18,.15,-.17,.264,.436,.416);
    pads.push(pod);
    beacons.push(part(trunk,orb,signal,side*.236,.166,-.018,.096,.106,.08));
   }
  }
  if(shape==='fan'||shape==='spur'||shape==='tower'){
   for(let i=-2;i<=2;i++){
    const blade=part(trunk,hex,panel,i*.114,.282-Math.abs(i)*.041,-.141,.089,.42-Math.abs(i)*.031,.15);
    blade.rotation.z=-i*.268;blade.rotation.x=-.53;pads.push(blade);
   }
  }
  if(shape==='tank'||shape==='coils'||shape==='pack')for(const side of [-1,1]){
   const x=side*.09;
   part(trunk,barrel,panel,x,.114,-.143,.136,.343,.136);
   for(let k=0;k<3;k++)beacons.push(part(trunk,barrel,k===1?signal:joint,x,k*.093,-.143,.148,.029,.148));
  }
  if(shape==='mast'||shape==='scope'){
   part(trunk,barrel,black,-.163,.262,-.109,.035,.368,.035);
   beacons.push(part(trunk,orb,signal,-.163,.464,-.109,.055,.055,.055));
  }
  if(shape==='shield'||shape==='tower'){
   for(const side of [-1,1]){
    const shield=part(trunk,cube,panel,.134*side,.152,.19,.24,.315,.074);
    shield.rotation.y=side*.38;shield.rotation.x=-.23;
    pads.push(shield);
    beacons.push(part(trunk,cube,signal,.189*side,.217,.227,.087,.024,.021));
   }
  }
  if(p.ranged){
   // The simulation's pitch and muzzle axis are independent of thorax recoil.
   const tube=node(axle,'emitter',0,0,.124);tools.push(tube);
   const large=['mortar','barrel','tank'].includes(shape),calibre=large?.107:.055;
   const length=shape==='scope'?.53:large?.343:.319;
   part(tube,cube,joint,0,-.023,.086,.093,.099,.201);
   part(tube,barrel,black,0,0,length*.56,calibre,length,calibre).rotation.x=Math.PI/2;
   beacons.push(part(tube,barrel,signal,0,0,length*1.04,calibre*1.07,.021,calibre*1.07));
   beacons.at(-1).rotation.x=Math.PI/2;
   tube.userData.muzzle=[0,0,length*1.04];
  }
  const h={root,axle,chassis,trunk,head,waist,beacons,signal,pads,tools,joints,limbs,hip,length,low,organic,
   phase:Number(e.id.slice(1)),down:0};
  // Measure each cold build only once. The silhouette and the simulated target
  // have the same standing height, including masts, vanes and folded limbs.
  let bounds=restBounds.get(e.kind);
  if(!bounds){
   pose(h,{kind:e.kind,hp:1,moving:0,attack:0},0,0);
   root.updateMatrixWorld(true);
   bounds=new T.Box3().setFromObject(root,true);
   restBounds.set(e.kind,bounds);
  }
  axle.scale.y*=p.height/bounds.max.y;
  h.fall=-bounds.min.x;
  h.emitterY=s.muzzleY/axle.scale.y;
  for(const tube of tools)tube.position.y=h.emitterY;
  return h;
 }
 function pose(h,e,dt,clock){
  const a=e.casteAction,live=e.hp>0,wind=a?.phase==='windup',active=a?.phase==='active',recovery=a?.phase==='recover';
  const prime=wind?cap(1-a.left/a.span):0,hit=cap(e.attack/.43),shock=e.stun>0||e.net>0;
  const pace=live&&e.moving>.05?e.pace:0;
  h.phase+=dt*pace*3.25;
  h.down+=((live?0:1)-h.down)*Math.min(1,dt*6.8);
  const step=Math.sin(h.phase)*cap(pace/2.5),bend=shock?.15:prime*.063+(e.still?.106:0);
  h.axle.rotation.z=h.down*Math.PI*.5;
  h.axle.position.y=h.down*(h.fall??0);
  h.chassis.position.y=h.hip-.01*Math.abs(step)-bend;
  h.trunk.rotation.set((shock?.48:.06)+prime*.33+(active?.28:0)+hit*.14+(recovery?.075:0),-step*.138,step*.061);
  h.head.rotation.set(-h.trunk.rotation.x*.74-(e.pitch??0),.09*Math.sin(clock*1.5+h.phase),shock?.37:0);
  for(const {femur,calf,foot,side,rear} of h.limbs){
   // Two-link inverse kinematics. In the support half-cycle the foot stays
   // flat against the floor while its opposite swings over the same ground.
   const sign=side*(rear?-1:1),stride=cap(pace/2.5);
   const upper=h.length,lower=upper-.018;
   const lift=Math.max(0,-Math.cos(h.phase)*sign)*stride*.053;
   femur.position.y=h.chassis.position.y;
   const y=femur.position.y-.027-lift,z=-step*sign*(upper+lower)*.234;
   const cosine=(y*y+z*z-upper*upper-lower*lower)/(2*upper*lower);
   const knee=Math.acos(Math.max(-1,Math.min(1,cosine)));
   const angle=Math.atan2(-z,y)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
   femur.rotation.x=angle;calf.rotation.x=knee;foot.rotation.x=-angle-knee;
  }
  for(const {shoulder,elbow,side} of h.joints){
   const braced=!!h.tools.length&&!e.surrendered;
   shoulder.rotation.x=e.surrendered?2.74:braced?-.65:-.22-step*.41*side+prime*.49-hit*.9;
   shoulder.rotation.z=side*(e.surrendered?.62:prime*.56+.12);
   elbow.rotation.x=braced?-1.07:-.44-(active?.8:0);
  }
  for(const p of h.pads){
   p.visible=!e.shed&&e.shell!==0;
   if(p.geometry===orb)p.scale.y=.436+prime*.11;
  }
  for(const tube of h.tools){
   tube.visible=!e.surrendered;
   const pitch=e.pitch??0,scale=h.axle.scale;
   const angle=Math.atan2(Math.sin(pitch)*scale.z,Math.cos(pitch)*scale.y);
   const length=.124-Math.max(0,.1-clock+(e.firedAt??-1))*.42;
   tube.rotation.x=-angle;
   tube.position.set(0,(h.emitterY??.51)+Math.sin(angle)*length,Math.cos(angle)*length);
  }
  for(const lamp of h.beacons)lamp.material=!live||shock?black:wind||active?bright:e.linkUntil>clock?light:h.signal;
 }
 return {build,pose};
}
