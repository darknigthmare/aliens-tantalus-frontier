import {batchRigid} from './primitive-batch.mjs';
import {jetMaterials} from './fuel-jet.mjs';
import {LUG} from '../game/loader-yard.mjs';
import {ARM} from '../game/loader-arms.mjs';
const pi=Math.PI;
function markings(K,root,pad,p){
 const {node,box:B,stencil}=K,out=node(root,'reception-'+pad.id,pad.x,.027,pad.z);
 const w=pad.w*.5,d=.62;
 B(out,p.dark,w*2,.03,1.28,0,0,0);
 for(const a of [-1,1]){
  B(out,p.amber,.056,.03,1.27,w*a,.021,0);
  B(out,p.amber,w*2,.03,.046,0,.021,d*a);
  for(let i=0;i<5;i++)B(out,p.steel,.12,.02,.045,a*w*.78,.024,(i-2)*.2);
 }
 stencil(out,pad.id,.46,.54,0,.031,0,pi,pi*.5,'#ffde81',true);
}
function payload(K,t,p){
 const {T,box:B,cyl:C,rod,node,stencil,keep}=K;
 const g=node(null,'pallet-'+t.id),body=node(g,'shell'),w=t.w;
 const base=t.pair?p.sage:p.blue;
 B(body,p.dark,w,.184,t.d,0,.133,0);
 B(body,base,w-.047,.626,t.d-.034,0,.544,0);
 B(body,p.rim,w-.011,.084,t.d-.01,0,.893,0);
 for(const a of [-1,1]){
  for(const k of [-1,1]){
   const x=(w/2-.068)*k,z=(t.d/2-.058)*a;
   B(body,p.dark,.12,.843,.113,x,.481,z);
   B(body,p.steel,.1,.132,.122,x,.262,z);
   B(body,p.rim,.082,.107,.116,x,.718,z);
  }
  B(body,p.dark,w*.67,.192,.032,0,.571,a*(t.d/2-.005));
  stencil(body,t.id+'  '+t.mass+' kg',w*.63,.132,0,.574,a*(t.d/2+.014),a>0?0:pi);
  for(const k of [-1,1])B(body,p.black,.236,.102,.016,w*.241*k,.154,a*t.d/2);
 }
 for(const x of t.pair?[-ARM.x,ARM.x]:[0]){
  for(const a of [-1,1]){
   rod(body,p.steel,[x+a*.298,.885,.11],[x+a*.206,LUG,.021],.041);
   rod(body,p.dark,[x+a*.205,LUG,.015],[x+a*.216,.889,-.14],.032);
   C(body,p.black,.098,.058,x+a*.221,LUG,0,0,0,pi/2);
  }
  const grip=B(body,p.amber,.43,.21,.174,x,LUG,0);grip.name='handle';
  B(body,p.orange,.213,.096,.178,x,LUG,0);
 }
 const led=B(g,p.live,.173,.042,.024,0,.832,-t.d/2);
 batchRigid(T,body,keep);
 return {g,update(){
  g.visible=!t.done||t.shock>0;if(!g.visible)return;
  g.position.set(t.x,t.y-(t.done?1.54*(1-t.shock/.94):0),t.z);g.rotation.y=t.yaw;
  led.material=t.held?p.green:t.shock>0?p.red:p.live;
 }};
}
function drone(K,t,p){
 const {T,box:B,cyl:C,rod,ball,node,keep,stencil}=K,g=node(null,'training-'+t.id),body=node(g,'drive');
 for(const k of [-1,1]){
  B(body,p.black,.212,.43,1,k*.39,.253,0);
  for(const z of [-.311,0,.311]){
   C(body,p.dark,.202,.215,.39*k,.243,z,0,0,pi/2);
   C(body,p.steel,.124,.229,.39*k,.243,z,0,0,pi/2);
   C(body,p.rim,.085,.244,.39*k,.243,z,0,0,pi/2);
  }
 }
 B(body,p.orange,.738,.308,.926,0,.541,0);
 B(body,p.rim,.97,.18,.26,0,.426,.46);
 C(body,p.dark,.237,.56,0,.941,0);
 for(const a of [-1,1]){
  rod(body,p.steel,[a*.25,.646,.13],[a*.217,1.428,0],.042);
  rod(body,p.dark,[a*.31,.726,-.243],[a*.217,1.41,.03],.031);
  B(body,p.amber,.167,.246,.38,a*.36,.806,.058);
 }
 B(body,p.dark,.67,.316,.514,0,1.094,0);
 B(body,p.amber,.48,.21,.174,0,LUG,0);
 B(body,p.dark,.533,.023,.174,0,1.513,0);
 C(body,p.steel,.072,.16,0,1.552,0);
 C(body,p.rim,.204,.128,0,1.683,0);
 const eye=ball(g,p.red,.164,.057,.086,0,1.695,.123);
 stencil(body,t.id,.281,.152,0,1.107,.259,0,0,'#ffbca8',true);
 batchRigid(T,body,keep);
 return {g,update(){
  g.visible=!t.done||t.shock>0;if(!g.visible)return;
  g.position.set(t.x,t.y,t.z);g.rotation.set(t.shock*-.25,t.yaw,t.done?(1-t.shock/.27)*pi*.39:0,'YXZ');
  eye.material=t.stun>0?p.live:t.timer<.54?p.amber:p.red;
 }};
}
function gantry(K,root,Y,p){
 const {T,box:B,cyl:C,node,stencil,keep}=K,g=node(root,'gantry',Y.gate.x,0,Y.gate.z);
 const base=node(g,'static'),door=node(g,'shutter');
 for(const i of [-1,1]){
  B(base,p.dark,.52,4.38,.95,i*2.321,2.19,0);
  B(base,p.sage,.421,3.8,1.014,i*2.341,2.09,0);
  B(base,p.rim,.707,.74,1.162,i*2.32,.37,0);
  B(base,p.amber,.24,1.193,.043,i*2.341,1.81,-.521);
  for(let j=0;j<4;j++)B(base,p.black,.24,.093,.045,i*2.341,1.437+j*.24,-.523,0,0,i*.351);
  B(base,p.live,.12,.65,.028,i*2.341,3.31,-.53);
  C(base,p.steel,.07,4.38,i*2.06,2.19,-.318);
  for(const z of [-.31,.31])B(base,p.dark,.197,3.93,.196,i*2.157,6.42,z);
 }
 B(base,p.rim,5.142,.669,1.09,0,4.386,0);
 B(base,p.black,2.961,.492,.022,0,4.362,-.554);
 stencil(base,'C-07   /   LIFT',2.62,.31,0,4.375,-.572,pi,0,'#f1e4c0',true);
 B(door,p.sage,4.032,4.218,.298,0,2.11,0);
 for(let i=0;i<12;i++){
  B(door,p.dark,4.017,.041,.333,0,.286+i*.332,0);
  B(door,p.steel,4.017,.023,.341,0,.324+i*.332,0);
 }
 B(door,p.rim,4.041,.214,.411,0,.108,0);
 for(const a of [-1,1]){
  B(door,p.dark,.89,.941,.127,a*.67,1.713,-.195);
  B(door,p.amber,.752,.807,.132,a*.67,1.713,-.21);
  for(const z of [-1,1])B(door,p.dark,.342,.071,.053,a*.67+z*.112,1.711,-.258,0,0,-z*.682);
 }
 const amber=B(g,p.red,.593,.118,.145,0,4.802,0);
 batchRigid(T,base,keep);batchRigid(T,door,keep);
 return ()=>{door.position.y=Y.s.gate*4.23;amber.material=Y.s.gate>=1?p.green:Y.workStep()==='gate'?p.amber:p.red;};
}

function exhaust(K,root,Y){
 const {T,keep,ball,node}=K,jet=jetMaterials(T,keep),g=node(root,'tool-jet');
 const cloud=Array.from({length:11},()=>[jet.inner,jet.shell].map(m=>ball(g,m,.1,.1,.1,0,0,0)));
 const lamp=keep(new T.PointLight(0xff872c,0,6,1.52));root.add(lamp);
 const src=new T.Vector3(),axis=new T.Vector3(),end=new T.Vector3(),along=new T.Vector3(0,0,1);
 return time=>{
  const j=Y.jet;g.visible=!!j;
  if(!j){lamp.intensity=0;return;}
  src.fromArray(j.from);axis.fromArray(j.direction);end.fromArray(j.end);
  const length=end.distanceTo(src),step=length/cloud.length;
  jet.update(src,axis,length,time,Y.s.pressure);
  lamp.intensity=72*Y.s.pressure;lamp.position.lerpVectors(src,end,.43);
  for(const [i,pair] of cloud.entries()){
   const d=(i+.5)*step,r=Math.min(.025+d*.15,(length-d)*1.25);
   for(const [j,o] of pair.entries()){
    const k=j?.96:.61;
    o.scale.set(r*k,r*k,Math.min(step*.83,d,length-d));
    o.position.copy(src).addScaledVector(axis,d);o.quaternion.setFromUnitVectors(along,axis);
   }
  }
 };
}
export function loaderYardView(K,scene,Y){
 const {T,node,metal:M,box:B,keep,stencil}=K,{x,z}=Y.station;
 const root=node(scene,'loader-yard'),plinth=node(root,'workmarks',x,0,z);
 const p={dark:M(0x282f2e),black:M(0x121615),rim:M(0x545e5d),blue:M(0x395756),
  sage:M(0x636e59),steel:M(0x909188,.48,.7),orange:M(0x934626),
  green:M(0x2d594a,.56,.14,0x68ffaf,1.8),live:M(0x3e7781,.36,.19,0xa9f3ff,2.1),
  amber:M(0xe4ac36,.49,.21,0xc17b18,.28),red:M(0x99432e,.51,.28,0xff361b,1.91)};
 for(const a of [-1,1]){
  B(plinth,p.amber,.065,.022,14.4,a*1.72,.013,7.44);
  B(plinth,p.rim,.115,.026,14.4,a*1.98,.014,7.44);
  for(let i=0;i<41;i++){
   const major=i%5===0;
   B(plinth,major?p.amber:p.steel,major?.22:.1,.023,.049,a*(major?1.57:1.63),.016,.26+i*.344);
  }
  for(const i of [3.47,6.73,10.3,12.88]){
   B(plinth,p.live,.549,.024,.094,a*1.236,.015,i);
   for(const k of [-1,1])B(plinth,p.live,.274,.021,.047,a*1.152,.018,i+k*.1,0,k*a*.715);
  }
 }
 for(const i of [3.47,6.73,10.3,12.88])B(plinth,p.steel,2.08,.026,.037,0,.013,i);
 const padLamps=[];
 for(const point of Y.pads){
  const t=Y.s.items.find(t=>t.id===point.id);
  markings(K,plinth,{...point,x:point.x-x,z:point.z-z,w:t.w},p);
  padLamps.push({lamp:B(root,p.live,t.w,.046,.054,point.x,.036,point.z+.706),id:t.id});
 }
 for(const [label,h] of [['01',3.3],['02',10.18],['03',13.16]]){
  stencil(plinth,label,.687,.49,2.734,.029,h,pi,pi*.5,'#ffb950',true);
 }
 batchRigid(T,plinth,keep);
 const rollers=Y.s.items.map(t=>{
  const model=t.drone?drone(K,t,p):payload(K,t,p);root.add(model.g);
  return model;
 });
 const lift=gantry(K,root,Y,p),flame=Y.arms.stats.flame?exhaust(K,root,Y):null;
 return {root,update(time){
  for(const m of rollers)m.update();
  for(const a of padLamps)a.lamp.material=Y.s.items.find(t=>t.id===a.id).done?p.green:p.live;
  lift();flame?.(time);
 }};
}

export function createLoaderReadout(K,root,Y,lang){
 if(typeof document==='undefined')return null;
 const {T,keep,box:B,node}=K,screen=document.createElement('canvas'),p=screen.getContext('2d');
 screen.width=720;screen.height=152;
 const map=keep(new T.CanvasTexture(screen));map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const material=keep(new T.MeshBasicMaterial({map,toneMapped:false}));
 const frame=node(root,'gauge',0,2.227,.401);
 for(const a of [-1,1])B(root,0x353934,.016,.083,.012,.057*a,2.187,.422);
 frame.rotation.set(.834,Math.PI,0,'XYZ');
 B(frame,0x101514,.178,.043,.012,0,0,-.008);
 const mask=new T.Mesh(keep(new T.PlaneGeometry(.164,.0346)),material);
 mask.name='load-meter';frame.add(mask);
 for(const a of [-1,1])B(frame,0x42494a,.003,.039,.013,.087*a,0,-.007);
 let last=-1,phase=0;
 const t=(s,x,y,sz,c='#c8f9ea',align='center')=>{
  p.font='bold '+sz+'px monospace';p.fillStyle=c;p.textAlign=align;p.fillText(s,x,y);
 };
 return function update(time,visible){
  frame.position.y=2.227-(root.userData.loaderRig?.blend??0)*.05;
  if(!visible||time-last<.054)return;last=time;
  p.fillStyle='#061618';p.fillRect(0,0,720,152);
  const c='#69decb',gold='#ffc166';
  for(let i=0;i<2;i++){
   const k=i?'r':'l',h=Y.arms.s[k],a=Y.arms.pose(k),x=i?558:12;
   const color=h.fault?'#ff7b55':h.locked?c:gold;
   t(lang()==='en'?(i?'R':'L'):(i?'D':'G'),x+18,44,32,color);
   t(h.locked?h.job.id:h.fault?'!':(a.gap*100).toFixed(0)+'cm',x+98,46,34);
   for(let j=0;j<12;j++){p.fillStyle=h.jaw*12>j?color:'#203535';p.fillRect(x+j*12,60,9,16);}
   t(a.y.toFixed(2)+' m',x+71,126,29);
  }
  p.strokeStyle='#224943';p.lineWidth=1;
  for(let i=0;i<9;i++){p.beginPath();p.moveTo(184,13+i*8);p.lineTo(536,13+i*8);p.stroke();}
  for(const [i,k] of ['l','r'].entries()){
   const h=Y.arms.s[k];
   p.beginPath();p.strokeStyle=i?c:gold;p.lineWidth=2.8;
   const load=(h.locked?8:0)+h.contact*39+h.wind*6+Math.abs(h.velocity)*7;
   for(let j=0;j<=352;j++)p.lineTo(184+j,28+i*29+(3+load)*Math.sin(j*.1+phase+i)*(.67+.29*Math.cos(j*.15)));
   p.stroke();
  }
  phase+=.48;
  t(String(Y.arms.mass())+' kg',360,126,41,gold);
  map.needsUpdate=true;
 };
}
