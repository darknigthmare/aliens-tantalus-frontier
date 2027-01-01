import {makeYardSet} from './motor-forms.mjs';
import {KEY_ORDER} from '../game/access-control.mjs';
import {panelsOf} from '../game/devices.mjs';
import {leafPose,latchPoint} from '../game/bulkheads.mjs';
import {figuresReady,buildCareArms} from './figures.mjs';

const pi=Math.PI;
const ease=n=>n*n*(3-2*n);
const sat=n=>Math.max(0,Math.min(1,n));
const captions={
 ready:['ACCÈS','ACCESS'],denied:['REFUS','DENIED'],accepted:['VALIDÉ','CLEARED'],locked:['BLOQUÉ','LOCKED'],
 plug:['LIAISON','LINKING'],sequence:['RELAIS','RELAY'],verifying:['CONTRÔLE','CHECKING'],
 incompatible:['ISOLÉ','ISOLATED'],spent:['PILE VIDE','NO CELL'],sealed:['SCELLÉ','SEALED'],dark:['HORS BUS','NO BUS']
};
function createSurface(K,w,h){
 const {T,keep}=K,c=document.createElement('canvas');c.width=w;c.height=h;
 const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const m=keep(new T.MeshBasicMaterial({map:t,toneMapped:false}));
 return {g:c.getContext('2d'),t,m};
}
function label(g,value,x,y,px,colour,width,alignment='left'){
 g.font='bold '+px+'px "DejaVu Sans Mono",monospace';g.fillStyle=colour;g.textAlign=alignment;g.textBaseline='middle';
 g.fillText(String(value),x,y,width);
}
function artwork(surface,pad,c,english,charge,permitted){
 const {g,t}=surface;
 const tr=(a,b)=>english?b:a,amber='#ffbf5d',mint='#99fcba',red='#ff7659';
 g.fillStyle='#061314';g.fillRect(0,0,512,222);
 const mode=c&&c.mode!=='entry'?c.mode:pad.notice,alert=pad.ring<0||pad.lock>0;
 const link=['plug','sequence','verifying'].includes(c?.mode);
 const hue=link?amber:alert?red:pad.ring>0||permitted?mint:amber;
 const text=permitted&&!c?tr('OUVERT','OPEN'):(captions[mode]??captions.ready)[+english];
 label(g,text,17,36,37,hue,274);label(g,pad.label,490,36,31,'#88bdaf',172,'right');
 g.fillStyle=hue;g.fillRect(16,65,476,2);
 const read=c?.mode==='sequence'?pad.sequence.map((s,i)=>c.entry.length>i?'✓':s).join(' '):
  c?.mode==='verifying'||c?.mode==='plug'?Math.round(100*c.progress)+'%':
  pad.lock?Math.ceil(pad.lock)+' s':c?.mode==='accepted'?'OK':c?c.entry.padEnd(4,'_').split('').join(' '):'— — — —';
 label(g,read,256,118,69,hue,450,'center');
 if(c&&['plug','verifying','sequence'].includes(c.mode)){
  g.fillStyle='#25483a';g.fillRect(17,183,478,16);g.fillStyle=hue;g.fillRect(17,183,478*c.progress,16);
 }else{
  label(g,tr('ESSAIS ','TRIES ')+(pad.lock?0:3-pad.errors),17,190,27,'#86b7a3',200);
  label(g,pad.coupler?'DO · '+charge:tr('CONSIGNE','RESTRICTED'),493,190,27,'#86b7a3',217,'right');
 }
 g.fillStyle='#01060833';for(let j=0;j<222;j+=5)g.fillRect(0,j,512,1);t.needsUpdate=true;
}
function makeKey(K,i){
 const {g,m}=createSurface(K,144,122),key=KEY_ORDER[i];
 const dark=key==='accept'||key==='erase',fill=key==='accept'?'#477e5e':key==='erase'?'#9d473c':'#d7d1bb';
 g.fillStyle='#222628';g.fillRect(0,0,144,122);g.fillStyle=fill;g.fillRect(3,3,138,116);
 g.fillStyle='#ffffff57';g.fillRect(4,4,135,4);g.fillStyle='#00000048';g.fillRect(4,109,135,9);
 label(g,key==='accept'?'OK':key==='erase'?'⌫':key,72,61,dark?54:72,dark?'#fff5dc':'#142020',125,'center');
 return m;
}
function badge(K,parent,pad,english){
 const s=createSurface(K,352,458),g=s.g;
 g.fillStyle='#c9c5ab';g.fillRect(0,0,352,458);
 g.fillStyle='#3f5047';g.fillRect(0,0,352,102);
 label(g,'USCM',22,48,57,'#fff6d8',210);label(g,'V6',332,48,33,'#f1cb7e',70,'right');
 label(g,english?'SHIFT CARD':'CARTE DE QUART',19,142,36,'#222e2b',313);
 label(g,pad.label,19,193,35,'#51534a',296);
 g.fillStyle='#ede9d5';g.fillRect(16,227,320,126);
 label(g,pad.number,178,290,104,'#172a21',312,'center');
 for(let i=0;i<56;i++){
  const n=pad.number.charCodeAt(i%4);
  g.fillStyle='#2e3734';g.fillRect(18+i*5.7,384,1+(i*n%4),34);
 }
 const mesh=K.mesh(parent,K.keep(new K.T.PlaneGeometry(.134,.174)),s.m,0,0,.0057);mesh.castShadow=false;
 return mesh;
}
export function createAccessView(T,access,camera,{lang=()=>'fr',look,skin,sex}={}){
 const K=makeYardSet(T),{keep,node,metal:M,box:B,mesh}=K,root=node(null,'ship-access');
 const steel=M(0x727d76,.41,.62),black=M(0x161b1b),khaki=M(0x536257,.48,.37),brass=M(0xbe8f40),lead=M(0x434b47,.62,.56);
 const white=keep(new T.MeshBasicMaterial({color:0xffffff}));
 const green=keep(new T.MeshBasicMaterial({color:0x70ffc2})),red=keep(new T.MeshBasicMaterial({color:0xff5124}));
 const yellow=keep(new T.MeshBasicMaterial({color:0xffbc41}));
 const face=(g,w,h,m,x,y,z)=>{const a=mesh(g,keep(new T.PlaneGeometry(w,h)),m,x,y,z);a.castShadow=false;return a;};
 const keys=access.terminals.length?KEY_ORDER.map((_,i)=>makeKey(K,i)):[];
 const visible=[],handles=[],hinges=[],screens=new Map();
 for(const {pad,owner} of access.terminals){
  const screen=createSurface(K,512,222);
  const rec={screen,pad,owner,signature:''};screens.set(pad,rec);
  const points=pad.kind==='door'?panelsOf(owner):[owner];
  for(const p of points){
   const deck=access.site.ground(p.x,p.z);
   const mount=node(root,'control-'+pad.id,p.x,p.y??deck+1.24,p.z);
   mount.rotation.y=p.yaw??0;
   if(pad.kind==='objective'){
    B(mount,steel,.14,.95,.12,0,-.725,-.046);B(mount,black,.47,.12,.43,0,-1.18,0);
   }
   const inner=node(mount,'housing',0,0,pad.kind==='door'?.018:.064);
   if(pad.kind==='objective')inner.rotation.x=-.19;
   B(inner,black,.262,.44,.066,0,0,-.026);B(inner,lead,.25,.426,.046,0,0,.002);
   B(inner,black,.216,.103,.015,0,.128,.03);
   face(inner,.197,.085,screen.m,0,.128,.038);
   for(const a of [-1,1])for(const b of [-1,1])K.cyl(inner,steel,.007,.012,a*.111,b*.197,.026,pi/2);
   const led=B(inner,yellow,.034,.008,.01,.081,.194,.027);
   const near=node(inner,'key-array');
   const targets=keys.map((m,i)=>{
    const x=(i%3-1)*.067,y=.035-Math.floor(i/3)*.06;
    const base=node(near,'key-'+KEY_ORDER[i],x,y,.039);
    B(base,black,.061,.054,.022,0,0,0);
    const cap=face(base,.058,.049,m,0,0,.012);cap.userData.key=KEY_ORDER[i];
    return cap;
   });
   const plug=B(inner,black,.112,.021,.022,0,-.195,.03);plug.name='opener-socket';
   plug.userData.key='opener';
   if(pad.coupler)B(inner,brass,.085,.006,.003,0,-.194,.042);
   const low=B(inner,black,.204,.236,.014,0,-.058,.026);
   visible.push({rec,p,mount,inner,led,low,near,targets,plug});
  }
 }
 const pointer=B(root,yellow,.057,.006,.007,0,0,0);pointer.visible=false;
 const card=node(root,'shift-card');card.visible=false;
 B(card,black,.153,.209,.01,0,0,0);B(card,brass,.06,.021,.011,0,.102,.008);
 const slips=new Map();
 const tool=node(root,'door-opener');tool.visible=false;
 B(tool,black,.132,.179,.064,0,-.102,.062);B(tool,khaki,.12,.135,.034,0,-.113,.104);
 B(tool,steel,.095,.013,.047,0,-.008,.026);
 for(let i=0;i<6;i++)B(tool,brass,.008,.031,.011,(i-2.5)*.014,-.006,.002);
 const lamps=Array.from({length:3},(_,i)=>B(tool,yellow,.023,.012,.007,(i-1)*.031,-.072,.125));
 for(let n=0;n<5;n++)B(tool,lead,.072,.005,.006,0,-.11-n*.01,.122);
 K.rod(tool,black,[-.043,-.19,.066],[-.077,-.214,.115],.009);K.rod(tool,black,[-.077,-.214,.115],[-.158,-.154,.148],.009);
 K.rod(tool,black,[-.158,-.154,.148],[-.132,-.068,.081],.009);
 for(const d of access.site.doors){
  if(!d.motion)continue;
  const carrier=node(root,'leaf-frame-'+d.id,d.x,0,d.z);carrier.rotation.y=d.axis==='x'?pi/2:0;
  if(d.motion.swing){
   for(const side of [-1,1]){
    const pivot=node(carrier,'hinge-'+side,side*d.width/2,0,0),x=-side*d.width/4;
    B(pivot,khaki,d.width/2-.022,2.4,.136,x,1.22,0);
    for(const k of [.31,1.19,2.08])B(pivot,lead,d.width/2-.085,.133,.16,x,k,0);
    for(const z of [-.082,.082]){
     B(pivot,black,d.width*.32,.3,.03,x,1.74,z);
     B(pivot,brass,d.width*.28,.038,.03,x,1.52,z);
    }
    K.cyl(pivot,steel,.052,2.36,0,1.21,0);
    hinges.push({d,pivot,side});
   }
  }
  for(const face of [-1,1])for(const side of [-1,1]){
   const h=node(root,'grip-'+d.id);
   K.cyl(h,brass,.022,.265,0,0,0);
   for(const a of [-1,1])B(h,steel,.057,.051,.081,0,a*.12,-face*.034);
   handles.push({h,d,side,face});
  }
 }

 const target=new T.Vector3(),position=new T.Vector3(),rot=new T.Quaternion(),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),pi);
 const ray=new T.Raycaster(),ndc=new T.Vector2();
 let arms=null,selected=null;
 function locate(c){
  if(!c)return null;
  return visible.find(q=>q.rec.pad===c.pad&&q.p.side===c.at.side&&q.p.hand===c.at.hand)??null;
 }
 function accessory(c,v){
  const k=c.pad,o=v.inner;
  if(card.parent!==o)o.add(card,tool,pointer);
  let slip=slips.get(k);
  if(!slip){
   const en=badge(K,card,k,true),fr=badge(K,card,k,false);
   slips.set(k,slip={en,fr});
  }
  for(const [key,pair] of slips){
   pair.en.visible=k===key&&lang()==='en';pair.fr.visible=k===key&&lang()!=='en';
  }
  const inView=ease(sat(c.age*3.4));
  card.visible=true;card.position.set(.204,-.02-(1-inView)*.13,.098);card.rotation.set(-.05,-.13,-.073);
  const a=v.targets[c.selected]?.parent;
  pointer.visible=!!a;
  if(a)pointer.position.set(a.position.x,a.position.y-.022,.054);
  const link=['plug','sequence','verifying'].includes(c.mode);
  const n=c.mode==='plug'?ease(c.progress):1;
  tool.visible=link;
  if(link)card.visible=false;
  tool.position.set((1-n)*.032,-.194-(1-n)*.127,.039+(1-n)*.13);tool.rotation.x=(n-1)*.52;
  lamps.forEach((lamp,i)=>lamp.material=c.mode==='sequence'?i<c.entry.length?green:yellow:c.mode==='plug'?red:c.progress*3>i?green:yellow);
 }
 function hands(dt,p,third,c){
  if(arms)arms.root.visible=false;
  if(!figuresReady()||third&&!c||!c&&!p.grip)return;
  if(!arms){
   arms=buildCareArms({look,skin,sex});root.add(arms.root);
  }
  const a=arms.root;
  a.position.copy(camera.position);a.quaternion.copy(camera.quaternion).multiply(turn);a.visible=true;
  a.updateWorldMatrix(true,false);
  const point=(side,where,pose='pinch')=>{
   a.worldToLocal(where);
   const s=side?1:-1;
   arms.hand(side,where.x,where.y,where.z,pose,
    pose==='vertical'?[s*.19,-.27,.063]:null);
  };
  if(c){
   if(c.pad.hold&&c.pad.button){
    const button=selected.targets[KEY_ORDER.indexOf(c.pad.button)];
    button.getWorldPosition(target);
    target.addScaledVector(position.set(0,0,1).applyQuaternion(camera.quaternion),.027+Math.abs(.078-c.pad.hold)*.83);
    point(0,target);
   }else arms.hand(0,-.17,-.37,.22);
   if(tool.visible){
    tool.localToWorld(target.set(-.044,-.15,.084));point(1,target,'fist');
   }else arms.hand(1,.22,-.37,.2);
  }else{
   const h=p.grip;
   point(0,target.set(h.x,h.y-.052,h.z),'vertical');
   point(1,target.set(h.x,h.y+.061,h.z),'vertical');
  }
 }
 function update(dt,p,{third=false,calm=false}={}){
  const c=access.active,eng=lang()==='en';
  selected=locate(c);
  const v=selected;
  tool.visible=pointer.visible=card.visible=false;
  for(const {h,d,side,face} of handles){
   h.visible=(d.motion.jammed||d.open>.025&&!d.welded)&&Math.hypot(p.x-d.x,p.z-d.z)<8;
   if(!h.visible)continue;
   const a=latchPoint(d,side,face);
   h.position.set(a.x,a.y,a.z);h.rotation.y=leafPose(d,side).yaw+(d.axis==='x'?pi/2:0);
  }
  for(const {d,pivot,side} of hinges)pivot.rotation.y=leafPose(d,side).yaw;
  for(const {pad:k,owner,screen} of screens.values()){
   const local=c?.pad===k?c:null,ok=!!(owner.held||owner.picked||k.granted);
   const sig=[local?.mode,local?.entry,Math.floor((local?.progress??0)*100),eng,k.ring,k.notice,k.errors,Math.ceil(k.lock),ok,access.charge].join('/');
   const q=screens.get(k);
   if(q.signature!==sig){artwork(screen,k,local,eng,access.charge,ok);q.signature=sig;}
  }
  for(const q of visible){
   const {pad:k,owner}=q.rec,d=Math.hypot(p.x-q.p.x,p.z-q.p.z);
   q.mount.visible=q===v||d<22;
   q.near.visible=q===v||d<3.6;q.low.visible=!q.near.visible;
   q.led.material=q===v&&['plug','sequence','verifying'].includes(c.mode)?yellow:k.lock||k.ring<0||owner.welded?red:k.ring>0||owner.held>0||owner.picked?green:yellow;
   if(q.near.visible)for(const button of q.targets)button.parent.position.z=k.hold&&button.userData.key===k.button?.032:.039;
  }
  if(v){
   accessory(c,v);
   const t=calm?1:ease(sat(c.age/.32)),fov=54,z=Math.max(.381,.339/camera.aspect)/Math.tan(fov*pi/360);
   const plug=['plug','sequence','verifying'].includes(c.mode)?c.mode==='plug'?ease(c.progress):1:0;
   v.inner.localToWorld(position.set(.068*(1-plug),-.052-.055*plug,z+.058+plug*.045));
   v.inner.getWorldQuaternion(rot);
   camera.position.lerp(position,t);camera.quaternion.slerp(rot,t);
   camera.fov+=(fov-camera.fov)*t;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  hands(dt,p,third,c);
 }
 return {root,update,get selected(){return selected;},get targets(){return selected?[...selected.targets,...(selected.rec.pad.coupler?[selected.plug]:[])]:[];},
  pick(x,y){
   if(!selected)return null;
   ndc.set(x,y);ray.setFromCamera(ndc,camera);
   const hits=ray.intersectObjects(this.targets,false);return hits[0]?.object.userData.key??null;
  },
  dispose(){
   if(arms)arms.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
   root.removeFromParent();K.drop();
  }
 };
}
