// The centre pod on deck B shares its collision hull with the sleeping bay.
// Opening the real lid keeps the sight line continuous through both glass panes.
import {machineReady,buildMachine} from './machine-models.mjs';
import {buildHuman,animateHuman} from './figures.mjs';
import {makeYardSet} from './motor-forms.mjs';
import {WAKE_POINT} from '../game/first-watch.mjs';

const PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
function ramp(a,b,t){const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n);}

function basicCradle(K){
 const {T,box,node,keep}=K,base=node(null,'cradle');
 box(base,0x353b3a,.84,.77,2.52,0,.385,-.17);
 box(base,0xb7bcb3,.92,.16,2.44,0,.91,-.16,.2);
 for(const sign of [-1,1])box(base,0x70777a,.11,.44,2.4,sign*.494,1,-.18,.2);
 box(base,0x666d6b,.8,.99,.6,0,.495,1.31);
 const lid=node(base,'lid',0,1.42,-1.32),glass=node(base,'lid_glass',0,1.42,-1.32);
 for(const s of [-1,1])box(lid,0x818e8d,.055,.06,2.18,s*.427,.084,1.058,.2);
 box(lid,0x818e8d,.86,.06,.12,0,.1,1.04,.2);
 const window=keep(new T.MeshPhysicalMaterial({color:0xb7e3dd,transparent:true,opacity:.25,roughness:.2,depthWrite:false,side:T.DoubleSide}));
 box(glass,window,.83,.03,2.17,0,.1,1.06,.2);
 return base;
}

function display(K,lid,profile,lang){
 const {T,box,node,mesh,keep}=K;
 const body=node(lid,'B03-reader',0,.106,1.059);body.rotation.x=-.24;
 box(body,0x2d3536,.393,.156,.068,0,0,0);
 for(const s of [-1,1]){
  box(body,0x70787a,.028,.12,.064,.175*s,.068,0);
  box(body,0x161b1f,.016,.045,.02,.181*s,0,-.031);
 }
 if(typeof document==='undefined')return ()=>{};
 const c=document.createElement('canvas');c.width=640;c.height=220;
 const ctx=c.getContext('2d'),map=keep(new T.CanvasTexture(c));
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const m=keep(new T.MeshBasicMaterial({map,toneMapped:false}));
 mesh(body,keep(new T.PlaneGeometry(.332,.114)),m,0,0,-.035,0,PI);
 const call=String(profile.callsign||profile.name||'03').toUpperCase();
 let last;
 return frame=>{
  const en=lang()==='en',t=frame?.t??0;
  const key=en+' '+Math.floor(20*t)+' '+frame?.accept;if(last===key)return;
  last=key;
  const color=frame?.accept?'#96efbc':'#ffce94';
  const label=!frame?'STBY':frame.status==='check'?frame.accept?'OK':en?'EYES':'YEUX':en?'OPEN':'OUVERT';
  ctx.fillStyle='#061617';ctx.fillRect(0,0,640,220);
  ctx.strokeStyle='#1b3c3b';ctx.lineWidth=2;ctx.beginPath();
  for(let i=0;i<640;i+=24){ctx.moveTo(i,0);ctx.lineTo(i,220);ctx.moveTo(0,i);ctx.lineTo(640,i);}
  ctx.stroke();
  function write(txt,x,y,font,w,ink=color){
   ctx.fillStyle=ink;ctx.font='bold '+font+'px monospace';ctx.fillText(txt,x,y,w);
  }
  write('B–03',16,51,43,118,'#bbd8ce');write(call,166,51,45,450,'#f1f5e8');
  write(label,13,142,71,247);
  const k=ramp(.1,6.6,t);
  write((34.1+2.7*k).toFixed(1)+' °C',19,206,43,200,'#bbd8ce');
  if(!frame){map.needsUpdate=true;return;}
  ctx.strokeStyle='#a5e8ca';ctx.lineWidth=5;ctx.beginPath();
  for(let x=282;x<631;++x){
   const f=((x+480-t*185)%164+164)%164;
   const bell=(a,d)=>Math.exp(-((f-a)**2)/d);
   const v=9*bell(35,51)-8*bell(52,21)+59*bell(60,12)-29*bell(68,18)+17*bell(105,220);
   ctx.lineTo(x,149-v);
  }
  ctx.stroke();map.needsUpdate=true;
 };
}

function vent(K,base){
 const {T,keep}=K,geo=keep(new T.BufferGeometry()),pts=new T.BufferAttribute(new Float32Array(66*3),3);
 geo.setAttribute('position',pts);
 const mat=keep(new T.ShaderMaterial({
  uniforms:{density:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(128./max(.1,-v.z),12.,210.);
  }`,
  fragmentShader:`uniform float density;
  void main(){
   float k=max(0.,1.-length(gl_PointCoord-.5)*2.);
   gl_FragColor=vec4(.55,.78,.85,k*k*density*.19);
  }`
 }));
 const mist=new T.Points(geo,mat);mist.frustumCulled=false;mist.name='defrost';base.add(mist);
 return (time,opacity)=>{
  mist.visible=opacity>.001;if(!mist.visible)return;
  mat.uniforms.density.value=opacity;
  for(let i=0;i<pts.count;i++){
   const k=(time*.69+i*.68)%1;
   pts.setXYZ(i,(i%2?-1:1)*(.33+.34*k+Math.sin(k*2+i)*.086),1.2+.67*k+.16*Math.cos(i),-.3+.68*Math.sin(i*37)+k*.65);
  }
  pts.needsUpdate=true;
 };
}

function passenger(T,base,profile,look){
 const dress={...look,armor:null,vest:null,harness:false,pack:null,kit:[],lamp:false,helmet:null,head:null};
 const h=buildHuman({outfit:'marine',look:dress,sex:profile.body==='f'?'female':'male',
  skin:(profile.tone??1)%5,hair:profile.hair??1,weapon:null,seed:1,helmet:false});
 const upper=[h.spine,h.chest,h.neck,h.head,...h.arms.flatMap(a=>[a.a,a.b])].filter(b=>b&&b.parent===h.body);
 const front=new T.Vector3(1,0,0),q=new T.Quaternion(),face=[];
 h.head.traverse(o=>{if(o.isMesh)face.push(o);});
 h.root.traverse(o=>{
  if(o.isMesh&&/^(head|eyes|lashes|hair|bun|tail|bob|curls|side|swept|scalp|bandana|m10|markHelm|cap|flight|headset|irsight|eyepiece|aviators|cigar)$/.test(o.name))face.push(o);
 });
 h.root.name='relief';base.add(h.root);
 h.root.position.set(0,.962,.718);h.root.rotation.x=-PI/2+.198;
 function pose(f){
  h.root.visible=f.out<.21;
  for(const part of face)part.visible=f.camera==='aisle';
  if(!h.root.visible)return;
  h.t=f.t;
  animateHuman(h,0,{pitch:-.11*f.sit});
  // Rotate all driven upper bones about the pelvis. The thighs stay on the
  // pad. Transforms are rebuilt every frame, also when seeking after a load.
  q.setFromAxisAngle(front,1.19*f.sit);
  for(const b of upper){
   b.position.sub(h.pelvis.position).applyQuaternion(q).add(h.pelvis.position);
   b.quaternion.premultiply(q);
  }
 }
 return {h,pose};
}

export function createRevivalRig(T,root,camera,bed,{profile={},look,lang=()=>'fr'}={}){
 const K=makeYardSet(T);
 const base=machineReady('sulaco_cryopod')?buildMachine('sulaco_cryopod'):basicCradle(K);
 base.name='cryo-B03';base.position.set(bed.x,bed.y??0,bed.z);base.rotation.y=bed.yaw;root.add(base);
 const lid=base.getObjectByName('lid'),glass=base.getObjectByName('lid_glass');
 const read=display(K,lid,profile,lang),vapor=vent(K,base);
 const lamp=new T.PointLight(0xbde7ef,0,3.8,1.82);base.add(lamp);
 const focus=new T.Vector3(),eye=new T.Vector3();
 let actor,open=0;
 function update(dt,f,calm=false){
  if(f)open=f.cover;else open=Math.max(0,open-.23*dt);
  lid.rotation.x=glass.rotation.x=-.912*open;
  read(f);vapor(f?.t??0,f?f.mist*(calm?.22:1):0);
  if(!f){if(actor)actor.h.root.visible=false;lamp.intensity=0;return false;}
  actor??=passenger(T,base,profile,look);actor.pose(f);
  lamp.position.set(.13,1.55+f.cover*.75,-.53+f.cover*.46);
  lamp.intensity=(.152+f.cover*1.52)*(1-f.out);
  const t=f.t,portrait=camera.aspect<.82;
  let fov=portrait?82:62;
  if(f.camera==='aisle'){
   const k=calm?.5:ramp(9.43,17.35,t);
   eye.set(mix(.51,.28,k),mix(2.12,1.96,k),mix(6.41,6.98,k)-(portrait?.57:0));
   focus.set(-.54,1.39+f.sit*.27,11.67);fov=portrait?91:44;
  }else{
   const sit=f.sit,exit=f.out;
   const rise=ramp(18.48,21.82,t),land=ramp(21.86,24.89,t);
   const bob=calm?0:Math.sin(t*2.15)*.004*(1-exit);
   eye.set(-.012+Math.sin(exit*PI)*.18,1.423+sit*.45+rise*.55-land*.763+bob,bed.z+.864-.604*sit-3.33*exit);
   const turn=ramp(16.74,18.4,t)*(1-ramp(21.1,24.68,t));
   focus.set((f.guide?.x??0)*turn,1.549+f.cover*.14+.3*sit-.62*turn+f.clear*.003,bed.z+.26-3.32*ramp(7.88,18.77,t)-4.5*exit);
   if(f.clear>0){
    eye.x=mix(eye.x,WAKE_POINT.x,f.clear);eye.y=mix(eye.y,1.66,f.clear);eye.z=mix(eye.z,WAKE_POINT.z,f.clear);
    focus.y=mix(focus.y,1.66,f.clear);focus.x*=1-f.clear;
   }
   fov=mix(fov,74,f.clear);
  }
  camera.fov=fov;camera.position.copy(eye);camera.lookAt(focus);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  return true;
 }
 function dispose(){
  actor?.h.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
  base.removeFromParent();lamp.dispose();K.drop();
 }
 return {update,base,lid,glass,dispose,get occupant(){return actor?.h??null;}};
}
