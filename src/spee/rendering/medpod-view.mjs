import {MEDPODS,POD_KEYS} from '../game/medpod.mjs';
import {makeYardSet} from './motor-forms.mjs';
import {batchRigid} from './primitive-batch.mjs';
import {buildHuman,animateHuman} from './figures.mjs';
import {createHealthScreen} from './medpod-screen.mjs';
const PI=Math.PI,HALF=PI/2;
const mix=(a,b,k)=>a+(b-a)*k;
function smooth(n){n=Math.min(1,Math.max(0,n));return n*n*(3-2*n);}
const YAW=HALF;

// +Z is the foot of the bed. The military unit still uses its existing
// articulated canopy and monitor. The passenger unit has a split hood.
function housing(K,legacy,corp,root){
 const {T,box,node,metal,cyl,mesh,ball,keep,stencil}=K;
 const id=corp?'podLuxe':'pod',q=MEDPODS[id],base=corp?node(root,id,q.x,0,q.z):legacy.base;
 base.rotation.y=YAW;
 const paint=metal(corp?0xe5e4d8:0x677873,corp?.24:.63,corp?.12:.35),dark=metal(0x243139,.52,.52),
  inset=metal(corp?0x183744:0x131e1e,.67,.23),trim=metal(corp?0xcfa874:0xabad92,.26,.7),
  white=metal(0xdde8e3,.37,.31),glow=metal(corp?0xffdaa1:0x96edcc,.2,.08,corp?0xffdfaa:0x88fada,1.3);
 const skin=node(base,id+'-body'),slab=(g,m,w,h,d,r,...a)=>mesh(g,legacy.slab(w,h,d,r),m,...a);
 const edge=corp?.57:.485,windows=[];
 if(corp){
  for(const z of [-.79,.79]){
   slab(skin,dark,.78,.115,.39,.042,0,.068,z);
   slab(skin,trim,.72,.23,.33,.06,0,.17,z);
  }
  slab(skin,inset,1.01,.36,2.38,.13,0,.349,0);
  slab(skin,paint,1.128,.33,2.46,.136,0,.439,0);
  slab(skin,trim,1.147,.052,2.35,.018,0,.451,0);
  slab(skin,inset,.986,.148,2.244,.065,0,.59,0);
  for(let i=0;i<5;i++)slab(skin,metal(0x9ca9a2,.88,0),.88,.085,.404,.031,0,.66,.42*(i-2));
  slab(skin,white,.502,.087,.33,.036,0,.724,-.804);
  for(const j of [-1,1]){
   slab(skin,paint,.114,.19,2.16,.045,j*.515,.611,0);
   box(skin,glow,.018,.01,1.91,j*.525,.707,0);
   slab(skin,paint,1.03,.22,.21,.076,0,.642,j*1.109);
   cyl(skin,trim,.094,.1,j*.415,.746,-1.052);
   const vane=node(base,'shell-'+j,0,.704,0);windows.push(vane);
   const shell=keep(new T.MeshPhysicalMaterial({color:0xb8e6e9,transparent:true,opacity:.18,roughness:.08,metalness:.3,depthWrite:false,side:T.DoubleSide}));
   const geo=keep(new T.CylinderGeometry(.534,.534,2.174,32,1,true,PI,HALF));geo.rotateX(HALF);
   if(j===1)geo.scale(-1,1,1);
   const o=mesh(vane,geo,shell,0,0,0);o.scale.y=1.285;
   const arc=keep(new T.TorusGeometry(.534,.024,9,36,HALF));
   for(const z of [-1.086,1.084]){
    const b=mesh(vane,arc,paint,0,0,z);b.scale.set(j,1.285,1);
    const c=mesh(vane,arc,trim,0,0,z*.944);c.scale.set(j*.995,1.276,.32);
   }
   box(vane,paint,.011,.029,2.14,j*.006,.684,0);
   box(vane,glow,.006,.009,1.95,j*.004,.664,0);
  }
  const plinth=node(skin,'badge',.0,.457,0);
  for(const sign of [-1,1]){
   const g=node(plinth,'data-plate',sign*.566,0,0);g.rotation.y=sign*HALF;
   slab(g,dark,.566,.155,.032,.011,0,0,0);
   stencil(g,'02   /   LUXE',.486,.077,0,.006,.018,0,0,'#ffdea0',true);
  }
  // The foot console identifies the second machine from across the aisle.
  const mark=node(skin,'call',.458,.78,.881);mark.rotation.y=HALF;
  cyl(mark,trim,.024,.4,0,.128,0);slab(mark,white,.43,.224,.068,.025,0,.379,0);
  slab(mark,dark,.4,.192,.044,.018,0,.379,.022);
  stencil(mark,'MEDPOD  /  02',.35,.062,0,.419,.048,0,0,'#f9d9a9',true);
  stencil(mark,'VESTA   •   B',.26,.048,0,.342,.048,0,0,'#c7ddd5',true);
 }else{
  legacy.lid.scale.y=1.49;
  for(const s of [-1,1]){
   const g=node(skin,'service-side',s*.463,.282,0);g.rotation.y=s*HALF;
   box(g,dark,2.053,.325,.043,0,0,0);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*.49;
    slab(g,paint,.455,.259,.055,.014,x,.005,.028);
    for(const z of [-1,1])cyl(g,inset,.015,.008,x+.192*z,.088,.058,HALF);
    if(j!==1)for(let k=0;k<8;k++)box(g,inset,.017,.106,.009,x-.14+.041*k,-.004,.058,0,0,-.17);
   }
   box(g,white,.061,.17,.011,-.245,.003,.06);
   box(g,white,.167,.061,.013,-.245,.003,.06);
   box(g,glow,1.86,.014,.028,0,.19,.021);
   for(const z of [-.878,.878]){
    box(g,dark,.18,.16,.122,z,.274,.023);
    box(g,trim,.109,.08,.102,z,.268,.044);
    box(g,dark,.192,.136,.092,z,-.205,0);
   }
  }
  for(const z of [-1.016,1.016]){
   slab(skin,paint,.912,.19,.13,.033,0,.577,z);
   box(skin,dark,.74,.12,.028,0,.58,z*1.067);
   stencil(skin,'MED  01    /    VESTA-6',.657,.066,0,.59,z*1.085,z<0?PI:0,0,'#efe0b3',true);
  }
 }
 for(const s of [-1,1]){
  const x=s*(edge-.057);
  cyl(skin,trim,.015,1.9,x,corp?.779:.697,0,HALF);
  for(const z of [-.91,.91]){
   cyl(skin,dark,.038,.115,x,corp?.754:.671,z);
   cyl(skin,glow,.029,.012,x,corp?.813:.734,z);
  }
 }
 batchRigid(T,skin,keep);
 return {id,q,base,skin,paint,dark,inset,trim,white,glow,corp,windows,edge,slab};
}
function carriage(K,station){
 const {T,box,node,metal,cyl,mesh,ball,keep,rod}=K;
 const {base,edge,corp,dark,white,paint,trim,glow,inset,slab}=station;
 const up=corp?.12:0,scanner=node(base,'scan',0,.62+up,0),arms=[];
 const arc=keep(new T.TorusGeometry(edge-.059,.018,8,36,PI));
 const halo=mesh(scanner,arc,trim,0,0,0);halo.scale.y=corp?1.19:1.425;
 const strip=mesh(scanner,arc,glow,0,0,-.021);strip.scale.set(.978,corp?1.166:1.4,.51);
 const veil=keep(new T.MeshBasicMaterial({color:corp?0xffdda2:0x78fbdf,transparent:true,opacity:.145,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
 const screen=mesh(scanner,keep(new T.CircleGeometry(edge-.067,40,0,PI)),veil,0,0,0);
 screen.scale.y=halo.scale.y;
 for(const j of [-1,1]){
  const x=j*(edge-.057),a=node(base,'arm-rail-'+j,x,.694+up,0);
  box(scanner,inset,.096,.117,.086,x,.061,0);
  box(scanner,glow,.102,.016,.048,x,.079,.023);
  const pivot=node(a,'elbow',0,.1,0),b=node(pivot,'forearm',0,.215,0);
  const clamp=node(b,'sensor',0,.194,0);
  slab(a,paint,.115,.138,.176,.025,0,0,0);
  for(const [g,len,mat] of [[pivot,.215,paint],[b,.194,white]]){
   cyl(g,dark,.061,.092,0,0,0,HALF);
   cyl(g,trim,.04,.11,0,0,0,HALF);
   cyl(g,glow,.017,.114,0,0,0,HALF);
   slab(g,mat,.068,len,.085,.023,0,len*.51,0);
   rod(g,trim,[-.048*j,.028,.0],[-.048*j,len-.035,.0],.014);
  }
  ball(clamp,trim,.045,.045,.046,0,0,0);
  cyl(clamp,dark,.032,.083,0,-.039,0);
  cyl(clamp,glow,.023,.02,0,-.087,0);
  for(const s of [-1,1])box(clamp,white,.01,.078,.036,s*.036,-.052,0,0,0,s*.14);
  if(corp){
   for(const g of [pivot,b])ball(g,white,.056,.055,.048,0,0,.052);
   box(clamp,paint,.118,.043,.066,0,-.022,0);
  }
  arms.push({j,a,pivot,b,clamp});
 }
 function update(s,k,calm){
  const closed=smooth(s?.cover??0),scan=s?.phase==='scan';
  if(corp)windowsAt(station.windows,closed);
  scanner.visible=!!s;
  scanner.position.z=scan?-.94+1.86*k:s?.phase==='close'?.91-1.85*closed:.92;
  screen.visible=scan;veil.opacity=calm?.072:.125;
  const tool=smooth(s?.tools??0);
  for(const {j,a,pivot,b,clamp} of arms){
   const work=s?.phase==='treat'&&!calm?Math.sin(k*PI*3.4+j)*tool:0;
   // Keep the full stroke beyond the bridge at z=-.171. Even the
   // closest corner of the tool stays on the patient's side of the keys.
   a.position.z=mix(j<0?.524:.78,j<0?.09:.433,tool)+work*.086;
   pivot.rotation.z=j*(.12+.43*tool);b.rotation.z=j*(3.05-2.07*tool);
   // Counter-rotate the end effector so it always points at the bed.
   clamp.rotation.z=-pivot.rotation.z-b.rotation.z;
   pivot.rotation.x=work*.14;
  }
 }
 return update;
}
function windowsAt(windows,closed){
 const t=(1-closed)*1.44;
 windows[0].rotation.z=t;windows[1].rotation.z=-t;
}
function consoleAt(K,screen,station){
 const {T,node,mesh,box,cyl,keep}=K;
 const {base,slab,paint,dark,inset,trim,corp}=station;
 const bridge=node(base,'instrument-bridge',0,1.052+(corp?.116:0),-.171);
 bridge.rotation.set(.198,PI,0,'YXZ');
 // A single atlas keeps the legends and the four moving switches aligned.
 function face(g,x,y,w,h,top,l,r,b){
  const geo=keep(new T.PlaneGeometry(w,h)),uv=geo.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,mix(l,r,uv.getX(i)),1-mix(b,top,uv.getY(i)));
  const o=mesh(g,geo,screen.mat,x,y,.0001);o.renderOrder=5;o.castShadow=o.receiveShadow=false;return o;
 }
 const frame=node(bridge,'physical');
 slab(frame,corp?paint:dark,.536,.363,.041,.018,0,.003,-.03);
 box(frame,inset,.503,.338,.013,0,0,-.008);
 for(const side of [-1,1]){
  box(frame,trim,.019,.082,.053,side*.269,.027,-.026);
  cyl(frame,dark,.023,.069,side*.286,.027,-.032,0,0,HALF);
  box(frame,paint,.036,.205,.046,side*.306,-.07,-.046);
  cyl(frame,trim,.028,.055,side*.306,-.158,-.048,HALF);
 }
 const display=face(bridge,0,.034,.486,.249,0,0,1,527/666);
 const keys=POD_KEYS.map((key,i)=>{
  const g=node(bridge,'switch-'+key,(i-1.5)*.122,-.126,0);
  const shell=box(g,dark,.119,.065,.016,0,0,-.007),o=face(g,0,0,.118,.063,536/666,i/4,(i+1)/4,1);
  o.position.z=.002;o.userData.action=key;
  return {shell,g,o};
 });
 const pickers=keys.map(b=>b.o);
 return {bridge,display,pickers,
  show(s,visor,press,k,calm,time){
   bridge.visible=!!s&&s.body>.84;
   if(!s)return;
   frame.visible=!visor;
   const shift=1-smooth(s.cover);
   bridge.position.z=(visor?-.27:-.171)+shift*.892;
   bridge.position.y=(corp?1.168:1.052)-(visor?.024:0);
   bridge.rotation.z=!calm&&visor?Math.sin(time*1.6)*.011:0;
   for(const b of keys){
    b.shell.visible=!visor;
    b.g.position.z=(visor?0:.006)-(b.o.userData.action===press?.006*k:0);
   }
  }};
}

export function createMedPodView(T,camera,deck,pods,{lang=()=>'fr',sex='male',look=null,skin=1,hair=1}={}){
 const K=makeYardSet(T),screen=createHealthScreen(K),root=K.node(deck.root,'clinic'),legacy=deck.pod;
 const stations={};
 for(const corp of [false,true]){
  const body=housing(K,legacy,corp,root),mech=carriage(K,body),controls=consoleAt(K,screen,body);
  stations[body.id]={...body,mech,controls};
 }
 const m=new T.Matrix4(),v=new T.Vector3(),v2=new T.Vector3(),dest=new T.Quaternion(),ray=new T.Raycaster();
 const under=new T.PointLight(0x9afdda,0,1.3,1.9);root.add(under);
 let patient=null,was=false,external=0,press=null,pad=false,age=0;
 function person(){
  // The back pack, plate and harness stay off the couch. Cloth, coloration
  // and the selected sight are still the player's.
  const dress=look?{...look,armor:null,vest:null,harness:false,pack:null,kit:look.kit?.filter?.(k=>['irsight','eyepiece'].includes(k)),lamp:false}:null;
  const h=buildHuman({outfit:'marine',look:dress,sex,skin,hair,weapon:null,seed:1});
  h.root.name='patient';
  // Keep the marine's uniform and limbs in the first-person view. Only the
  // meshes at eye level disappear when looking through their eyes.
  const head=new Set();
  h.head.traverse(o=>{if(o.isMesh)head.add(o);});
  h.root.traverse(o=>{
   if(o.isMesh&&/^(head|eyes|lashes|hair|bun|tail|bob|curls|side|swept|scalp|bandana|m10|markHelm|cap|flight|headset|irsight|eyepiece|aviators|cigar)$/.test(o.name))head.add(o);
  });
  h.facePieces=head;return h;
 }
 function position(unit,out,x,y,z){
  const q=unit.q;
  return out.set(q.x+z,y,q.z-x);
 }
 function update(dt,time,calm){
  const s=pods?.active,k=s?pods.progress:0;
  if(!s&&!was){
   if(root.userData.idle)return false;
   root.userData.idle=true;
  }
  age=Math.max(0,age-dt);
  const visor=s&&!s.external?pods.visor:null;
  for(const a of Object.values(stations)){
   const active=s?.id===a.id?s:null;
   a.mech(active,k,calm);
   a.controls.show(active,visor,press,Math.sin(PI*age/.26),calm,time);
   if(active&&!a.corp){
    legacy.lid.rotation.z=1.25*(1-smooth(s.cover));legacy.beam.visible=false;
   }
  }
  if(!s){
   if(patient)patient.root.visible=false;
   under.intensity=external=0;was=false;press=null;return false;
  }
  root.userData.idle=false;
  screen.paint(pods,lang()==='en',visor,time,calm,pad);
  const a=stations[s.id],back=s.back,body=smooth(s.body),dy=a.corp?.116:0,dim=pods.stopped();
  was=true;
  // Cut between two camera feeds. A travelling camera would cross the canopy.
  external=Number(s.external);
  // The head moves from the aisle to the pillow along a shallow arc. Tracking
  // is locked to the actual in-capsule display once the patient settles.
  const inside=position(a,v,0,.93+dy,-.787);
  inside.x=mix(back.x,inside.x,body);inside.z=mix(back.z,inside.z,body);
  inside.y=mix(1.66,inside.y,body)+Math.sin(body*PI)*.104;
  const foot=position(a,v2,a.corp?2.06:-2.16,2.26,a.corp?-1.27:1.28);
  camera.position.copy(inside).lerp(foot,external);
  const bridge=a.controls.bridge;
  const at=position(a,v,0,bridge.position.y,bridge.position.z);
  at.y=mix(.706,at.y,smooth(s.body*1.72));
  at.lerp(position(a,v2,0,.842+dy,0),external);
  m.lookAt(camera.position,at,camera.up);dest.setFromRotationMatrix(m);
  camera.quaternion.copy(dest);
  const aspect=camera.aspect,d=visor?.506:.635;
  const fov=mix(Math.max(38,Math.min(98,2*Math.atan(.298/(d*aspect))*180/PI)),Math.max(48,2*Math.atan(1.34/aspect/2.6)*180/PI),external);
  camera.fov=mix(68,fov,body);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  if(!patient)patient=person();
  const o=patient.root;if(o.parent!==a.base)a.base.add(o);
  o.visible=body>.9||!!external&&body>.08;
  for(const part of patient.facePieces)part.visible=!!external;
  if(o.visible){
   o.position.set(mix(a.corp?.68:-.68,0,body),.714+dy,.887);
   o.rotation.set(-body*HALF,0,0);
   animateHuman(patient,dt,{pitch:-.04});
  }
  const moving=s.phase==='scan'?-.93+1.86*k:s.phase==='treat'?.21:-.44;
  position(a,under.position,0,1.14+dy,moving);
  under.color.setHex(dim?0xff6542:a.corp?0xffdca3:0x9ff4e3);
  under.intensity=(dim?.07:s.phase==='scan'?.485:.164)*body;
  return true;
 }
 function pick(x,y){
  const s=pods?.active;if(!s)return null;
  if(s.external)return 'view';
  const c=stations[s.id].controls;
  if(!c.bridge.visible)return null;
  c.bridge.updateWorldMatrix(true,true);
  ray.setFromCamera({x,y},camera);
  return ray.intersectObjects(c.pickers,false)[0]?.object.userData.action??null;
 }
 function feedback(key,byPad=false){press=key;age=.26;pad=byPad;}
 function dispose(){
  patient?.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
  if(patient)patient.root.removeFromParent();
  root.removeFromParent();K.drop();
 }
 return {root,stations,update,pick,feedback,dispose};
}
