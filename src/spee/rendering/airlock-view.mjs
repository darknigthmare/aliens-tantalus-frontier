import {LOCK,LOCK_PANELS,nearLock} from '../game/airlock.mjs';
import {eased} from '../game/bulkheads.mjs';
import {WORLDS} from '../game/catalog.mjs';
import {makeYardSet} from './motor-forms.mjs';
import {batchRigid} from './primitive-batch.mjs';
import {sky,clear} from './orbit-view.mjs';
const PI=Math.PI;
const statuses={
 rest:['À BORD','INBOARD'],closeIn:['FERMETURE A','SEAL A'],seal:['CONTRÔLE','CHECKING'],
 vent:['VIDANGE','EVACUATING'],openOut:['OUVERTURE B','OPEN B'],vacuum:['SEUIL LIBRE','EGRESS'],
 exterior:['EVA','EVA'],closeOut:['FERMETURE B','SEAL B'],fill:['REMPLISSAGE','FILLING'],
 openIn:['OUVERTURE A','OPEN A'],blocked:['OBSTACLE','OBSTRUCTED'],halt:['SECOURS / RST','HOLD / RST']
};
const labels={
 in:['RETOUR','RETURN'],out:['SORTIE','OUTER'],suit:['SCAPHANDRE','SUIT'],drill:['EXERCICE','DRILL'],abort:['ARRÊT','STOP'],reset:['SECOURS','RESET']
};
function display(K){
 const {T,keep}=K;
 if(typeof document==='undefined')return {mat:K.metal(0x000000),paint(){}};
 const c=document.createElement('canvas'),g=c.getContext('2d');c.width=640;c.height=224;
 const map=keep(new T.CanvasTexture(c));map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
 const mat=keep(new T.MeshBasicMaterial({map,toneMapped:false}));
 let signature='';
 function paint(lock,en){
  const s=lock.s;
  const code=lock.on()?s.obstacle?'blocked':s.phase:'halt';
  const id=[code,en,s.suited,s.p|0,s.oxygen|0,s.inside*16|0,s.outside*16|0,s.training,s.backup].join('/');
  if(id===signature)return;
  signature=id;
  const mint='#9ff2cd',amber='#ffc87e',red='#ff7652';
  const draw=(text,x,y,px,w,hue=mint)=>{
   g.fillStyle=hue;g.font='bold '+px+'px monospace';g.fillText(text,x,y,w);
  };
  const accent=code==='halt'||code==='blocked'?red:code==='rest'?mint:amber;
  g.fillStyle='#041514';g.fillRect(0,0,640,224);
  draw('D / 02',17,39,32,158,amber);draw(statuses[code][+en],196,40,40,435,accent);
  g.fillStyle='#365953';g.fillRect(15,57,610,3);
  draw(String(Math.ceil(s.p)).padStart(3,'0'),20,149,96,238);draw('kPa',198,147,40,118);
  for(const [i,n] of [s.inside,s.outside].entries()){
   const x=355+i*134;draw(i?'B':'A',x,123,36,48);
   g.fillStyle=n===0?red:mint;
   for(const k of [-1,1])g.fillRect(x+69+k*(16+n*16)-13,84,26,47);
  }
  const low=s.oxygen<20;
  draw(s.suited?(s.training?en?'SIMULATION':'EXERCICE':'EVA'):(en?'SUIT REQUIRED':'SCAPHANDRE REQUIS'),18,202,31,348,s.suited?mint:amber);
  if(s.suited)draw('O₂   '+Math.round(s.oxygen)+'%',398,202,30,225,low?red:mint);
  g.fillStyle='#00030423';for(let j=2;j<224;j+=5)g.fillRect(0,j,640,1);
  map.needsUpdate=true;
 }
 return {mat,paint};
}

export function createAirlockView(T,scene,camera,lock,{lang=()=>'fr',worldId='OR-11'}={}){
 const K=makeYardSet(T),{keep,box:B,node,metal:M,cyl:C}=K;
 const label=(g,text,w,h,x,y,z,ry=0,rx=0,c)=>K.stencil(g,text,w,h,x,y,z,ry,rx,c,true);
 const root=node(scene,'bay-D02'),room=node(root,'compression-chamber');
 const steel=M(0x667074,.46,.39),frame=M(0x31393c,.59,.56),white=M(0xbab9a6),black=M(0x14181a),
  yellow=M(0xd89625),brass=M(0xc29e4a),orange=M(0xa04326,.56,.45),ivory=M(0xc4c4ae),
  glow=color=>keep(new T.MeshBasicMaterial({color,toneMapped:false})),
  amber=glow(0xfca531),red=glow(0xff4432),green=glow(0x8afaac),blue=glow(0x80caf1),tube=glow(0xd6e8ed);
 const {inner:a,outer:b,half:h,gate:w}=LOCK,mid=(a+b)*.5,L=a-b;
 const screen=display(K),leaves=[],plates=[],chase=[],rods=[];
 const displayAt=(g,x,y,z,width,yaw)=>{
  const post=node(g,'pressure',x,y,z);post.rotation.y=yaw;
  B(post,black,width+.092,width*.35+.061,.063,0,0,0);
  K.mesh(post,keep(new T.PlaneGeometry(width,width*.35)),screen.mat,0,0,.033);
 };
 B(room,frame,L+.54,.11,h*2+.16,mid,-.037,0);
 B(room,frame,L+.54,.19,h*2+.21,mid,2.89,0);
 for(let i=0;i<31;i++)B(room,black,.022,.008,h*1.84,b+.15+.13*i,.022,0);
 for(const side of [-1,1]){
  B(room,steel,L+.08,2.76,.142,mid,1.395,h*side);
  B(room,white,L-.54,.061,.031,mid,1.827,(h-.079)*side);
  B(room,frame,L,.326,.153,mid,.186,(h-.12)*side);
  B(room,black,L,.193,.112,mid,2.457,(h-.1)*side);
  for(let n=0;n<12;n++){
   const x=b+.35+n*.309;
   B(room,steel,.067,.268,.035,x,.2,(h-.2)*side);
   B(room,n%2===0?yellow:black,.211,.009,.087,x,.027,side*.88);
  }
  C(room,yellow,.034,L-.2,mid,.732,(h-.215)*side,0,0,PI/2);
  for(const x of [a-.42,mid,b+.42])C(room,pipe(),.024,.191,x,.732,(h-.18)*side,PI/2);
  C(room,brass,.085,L,mid,2.52,1.73*side,0,0,PI/2);
  B(room,black,L-.48,.16,.286,mid,2.714,.94*side);
  B(room,tube,L-.6,.038,.181,mid,2.623,.94*side);
  for(let n=0;n<4;n++){
   const x=mid+(n-1.5)*.903;
   B(room,black,.7,.25,.081,x,1.984,1.936*side);
   for(let j=0;j<7;j++)B(room,frame,.022,.232,.04,x-.298+j*.098,1.984,1.886*side);
  }
 }
 function pipe(){return M(0x5d5a50,.46,.54);}
 for(const [x,name] of [[a,'A'],[b,'B']]){
  B(room,steel,.356,.47,h*2.08,x,2.624,0);
  B(room,black,.399,.062,2.42,x,2.385,0);
  B(room,black,.336,.024,h*2,x,.02,0);
  for(let n=0;n<12;n++)B(room,n%2?black:yellow,.233,.014,.194,x,.034,(n-5.5)*.193);
  for(const side of [-1,1]){
   const z=side*(h*.5+w*.25);
   B(room,steel,.346,2.42,h-w*.5,x,1.195,z);
   B(room,frame,.412,2.387,.093,x,1.193,side*1.137);
   B(room,yellow,.42,.089,.092,x,.24,side*1.136);
   for(const face of [-1,1]){
    B(room,frame,.049,.635,.83,x+.177*face,.407,z);
    for(let n=0;n<6;n++)B(room,black,.067,.039,.612,x+.177*face,.251+.072*n,z);
    label(room,'D-'+name,.346,.155,x+.186*face,2.147,z,face*PI/2);
    for(let n=0;n<4;n++)B(room,black,.067,.04,.47,x+.161*face,1.882+n*.063,z);
   }
   const g=node(root,name+'-'+side,x,1.195,0);
   B(g,steel,.129,2.376,w/2-.012,0,0,0);
   for(const face of [-1,1]){
    B(g,frame,.059,1.997,.88,.084*face,0,0);
    B(g,white,.035,1.846,.766,.116*face,0,0);
    B(g,black,.027,.297,.797,.146*face,.34,0);
    for(let i=0;i<4;i++)B(g,yellow,.031,.326,.087,.163*face,.34,(i-1.5)*.183,.441);
    label(g,name,.526,.467,.14*face,-.228,0,face*PI/2,0,'#383e38');
    for(let j=0;j<4;j++)B(g,frame,.051,.035,.61,.126*face,-.587-j*.066,0);
   }
   batchRigid(T,g,keep);
   leaves.push({g,side,name});
  }
  displayAt(room,x+.239,2.623,0,.976,PI/2);
  displayAt(room,x-.239,2.623,0,.976,-PI/2);
 }
 // Bay actuators. Short linear throw on the outer lever, guarded emergency switch,
 // status lights wired to both release mechanisms and to the suit detector.
 for(const q of LOCK_PANELS){
  const g=node(root,'control-'+q.id,q.x,q.y,q.z);g.rotation.y=q.yaw;
  const outer=q.id==='out',stop=q.id==='abort',inside=q.x<a;
  B(g,black,.603,.776,.079,0,0,-.021);
  B(g,frame,.565,.746,.055,0,0,.032);
  B(g,black,.291,.43,.032,-.094,-.04,.076);
  B(g,orange,.17,.546,.116,.172,-.039,.094);
  for(const s of [-1,1]){
   C(g,pipe(),.024,.366,-.094+.11*s,-.043,.115);
   C(g,white,.014,.025,-.235*s,.326,.065,PI/2);
  }
  for(const [x,m] of [[.132,red],[.208,blue]])B(g,m,.052,.045,.099,x,.076,.124);
  for(let n=0;n<10;n++)B(g,black,.123,.009,.041,.17,-.135+.0165*n,.14);
  const carriage=node(g,'lever',-.094,.082,.144);
  for(const s of [-1,1])B(carriage,steel,.037,.057,.127,s*.104,0,.024);
  C(carriage,black,.033,.28,0,0,.086,0,0,PI/2);
  for(let n=0;n<4;n++)C(carriage,stop?orange:outer?yellow:ivory,.034,.032,(n-1.5)*.064,0,.086,0,0,PI/2);
  for(const sign of [-1,1])B(g,white,.019,.082,.009,-.094+.024*sign,-.143,.106,0,0,-sign*.627);
  B(g,white,.018,.118,.008,-.094,-.079,.106);
  const text=labels[q.id].map(t=>label(g,t,.404,.119,0,.287,.071));
  const status=Array.from({length:3},(_,n)=>C(g,amber,.016,.029,.119+n*.05,-.229,.151,PI/2));
  if(inside)label(g,outer?'D  /  02   ◀':'D  /  02',.304,.063,-.108,-.317,.076);
  plates.push({q,g,carriage,text,status});
 }
 displayAt(room,mid,1.396,1.877,.846,PI);
 for(let n=0;n<7;n++)for(const side of [-1,1]){
  const lamp=B(root,amber,.336,.042,.07,b+.5+n*.52,.06,side*1.728);
  chase.push({lamp,n});
 }
 batchRigid(T,room,keep);
 const signal=new T.PointLight(0xff8234,0,5.3,1.7);signal.position.set(mid,2.38,.63);root.add(signal);
 const base=new T.HemisphereLight(0xe4f0f3,0x596062,1.247);root.add(base);
 // The helmet rim is physically attached to the eye while the suit is worn.
 const visor=node(camera,'service-helmet');
 const ring=K.mesh(visor,keep(new T.TorusGeometry(.212,.029,12,84)),black,0,0,-.221);
 ring.castShadow=false;ring.receiveShadow=false;
 for(const i of [-1,1]){
  const bar=B(visor,steel,.078,.026,.067,i*.119,-.163,-.226,.34,0,i*.32);
  rods.push({bar,side:i});
 }
 const exterior=node(root,'orbital-light');
 const world=WORLDS[worldId]??WORLDS['OR-11'];
 let air=null;
 function space(time){
  if(typeof document==='undefined')return;
  if(!air){
   air=sky(T,exterior,world.color,(world.x*7+world.y*3)%23,{gas:world.sky==='gas',radius:world.sky==='gas'?1900:1500});
   air.g.scale.setScalar(Math.min(.024,camera.far/7500));
   air.g.traverse(o=>{if(o.isLight)o.visible=false;if(o.material)o.material.fog=false;});
  }
  air.g.position.copy(camera.position);air.time(time);
 }
 const bg=scene.background,spaceBG=new T.Color(0x020407);
 let away=false;
 function update(p,time,calm=false){
  const s=lock.s,en=lang()==='en',t=s.phase;
  const near=nearLock(p);
  visor.visible=!!(s.suited&&near);
  if(visor.visible){
   const k=Math.tan(camera.fov*PI/360)/.767;
   ring.scale.set(1.055*camera.aspect*k,1.083*k,k);
   rods.forEach(({bar,side})=>bar.position.set(.118*side*camera.aspect*k,-.163*k,-.226));
  }
  root.visible=Math.hypot(p.x-mid,p.z)<17;
  if(!root.visible)return false;
  const alone=lock.isolated&&near&&p.x<a-.09;
  if(away!==alone){away=alone;scene.background=away?spaceBG:bg;}
  base.visible=away;exterior.visible=away&&s.outside>0;
  if(exterior.visible)space(time);
  const warning=!lock.on()||s.obstacle||s.oxygen<10;
  const blink=calm?.65:.47+.53*Math.cos(8*time);
  signal.color.setHex(warning?0xff4425:0xff9f33);
  signal.intensity=near?(warning?8+4*blink:t==='vent'||t==='fill'?5+4*blink:t==='vacuum'?3:.1):0;
  for(const {g,name,side} of leaves){
   g.position.z=side*w/2*(.5+.95*eased(name==='A'?s.inside:s.outside));
  }
  for(const {q,carriage,text,status} of plates){
   text[0].visible=!en;text[1].visible=en;
   carriage.position.y=.082-.219*(lock.handle===q.id?eased(lock.progress):0);
   const accent=warning?red:amber;
   status[0].material=s.inside===1?green:s.inside>0?accent:red;
   status[1].material=s.suited?green:amber;
   status[2].material=s.outside===1?green:s.outside>0?accent:red;
  }
  const motion=t==='vent'||t==='fill'||t==='closeIn'||t==='openOut'||t==='openIn'||t==='closeOut';
  const backwards=['fill','openIn','closeOut','rest'].includes(t);
  const idx=Math.floor(time*6)%7;
  for(const {lamp,n} of chase)lamp.material=warning?red:motion&&(!calm&&(backwards?n:6-n)===idx)?white:(t==='vacuum'||t==='rest')?green:amber;
  screen.paint(lock,en);return away;
 }
 return {root,visor,leaves,plates,update,dispose(){
  if(away)scene.background=bg;
  if(air){clear(air.g);air.g.traverse(o=>{if(o.material&&!o.isSprite)o.material.dispose();});}
  root.removeFromParent();visor.removeFromParent();K.drop();
 }};
}
