import {ARM,SIDES,sense} from '../game/loader-arms.mjs';
import {loaderPaint} from '../core/loader-kit.mjs';
import {batchRigid} from './primitive-batch.mjs';

// The supplied P-5000 bakes the moving teeth, stripe decals and wrist into
// each forearm. Split connected shells on the authored guides. Geometry in the
// asset cache remains intact, including the copies in the hangar.
function shells(g){
 const p=g.attributes.position,I=g.index.array;
 const lead=Array.from({length:p.count},(_,i)=>i),by=new Map();
 function find(i){while(i!==lead[i])i=lead[i]=lead[lead[i]];return i;}
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*50000)).join('/');
  if(by.has(key))lead[i]=by.get(key);else by.set(key,i);
 }
 for(let i=0;i<I.length;i+=3){const a=find(I[i]);lead[find(I[i+1])]=a;lead[find(I[i+2])]=a;}
 const set=new Map();
 for(let i=0;i<I.length;i++){
  const id=find(I[i]);
  if(!set.has(id))set.set(id,{lo:Infinity,hi:-Infinity,start:Infinity,end:-Infinity,index:[]});
  const t=set.get(id),y=p.getY(I[i]),z=p.getZ(I[i]);
  t.lo=Math.min(y,t.lo);t.hi=Math.max(y,t.hi);t.start=Math.min(z,t.start);t.end=Math.max(z,t.end);t.index.push(I[i]);
 }
 return [...set.values()];
}
function segment({T,keep},source,index){
 const g=keep(new T.BufferGeometry()),local=new Map(),vertices=[];
 g.setIndex(index.map(i=>{
  if(!local.has(i)){local.set(i,vertices.length);vertices.push(i);}
  return local.get(i);
 }));
 for(const [name,a] of Object.entries(source.attributes)){
  const data=new Float32Array(vertices.length*a.itemSize);
  let k=0;
  for(const id of vertices)for(let i=0;i<a.itemSize;i++)data[k++]=a.getComponent(id,i);
  g.setAttribute(name,new T.BufferAttribute(data,a.itemSize));
 }
 g.computeBoundingSphere();g.computeBoundingBox();
 return g;
}
function split(K,g,side,paint){
 const {T,node,box:B,cyl:C}=K;
 const sign=sense(side),x=sign*ARM.x;
 const arm=g.getObjectByName('arm_'+side)??node(g,'arm_'+side,x,ARM.y,ARM.z);
 const original=arm.children.filter(c=>c.isMesh&&c.geometry.index);
 const wrist=node(arm,'swivel_'+side,0,ARM.offset,ARM.shaft),frame=node(wrist,'frame_'+side,0,-ARM.offset,-ARM.shaft);
 const top=node(frame,'claw_top_'+side),bottom=node(frame,'claw_bottom_'+side);
 let indexCount=0,splitCount=0;
 for(const mesh of original){
  const source=mesh.geometry,sections=[[],[],[],[]];
  indexCount+=source.index.count;
  for(const q of shells(source)){
   const upper=q.start>1.10&&q.lo>.207&&q.hi<.396,lower=q.start>1.10&&q.hi<-.225&&q.lo>-.424;
   const dest=upper?2:lower?3:q.start>.895&&q.end>.94?1:0;
   for(const i of q.index)sections[dest].push(i);
  }
  for(const [i,index] of sections.entries())if(index.length){
   const dst=[arm,frame,top,bottom][i];
   const handle=mesh.clone();handle.geometry=segment(K,source,index);dst.add(handle);splitCount+=index.length;
  }
  mesh.removeFromParent();
 }
 if(!top.children.length||!bottom.children.length){
  // Procedural fallback when the optional model is unavailable.
  B(arm,paint,.21,.23,ARM.shaft,0,0,ARM.shaft/2);
  B(frame,paint,.27,.87,.27,0,ARM.offset,ARM.shaft+.12);
  for(const [i,n] of [top,bottom].entries())B(n,paint,.21,.067,.78,0,ARM.offset+(i?-1:1)*(ARM.gap/2+.033),ARM.shaft+.553);
 }
 const grip=node(frame,'load_lug_'+side,0,ARM.offset,ARM.shaft+ARM.grip);
 const sensor=C(frame,0x151c1c,.048,.045,0,.2,ARM.shaft+.295,Math.PI/2);
 const diode=B(frame,0x41bac0,.093,.017,.02,0,.199,ARM.shaft+.321);
 return {side,arm,frame,top,bottom,wrist,grip,sensor,diode,indexCount,splitCount};
}
// Animated cylinders and a single dynamic hose run along each telescoping carriage.
function cylinder(K,g,m,r){
 const {T}=K,mesh=K.cyl(g,m,r,1,0,0,0),up=new T.Vector3(0,1,0),d=new T.Vector3();
 return (a,b)=>{
  d.subVectors(b,a);mesh.scale.y=d.length();mesh.position.lerpVectors(a,b,.5);mesh.quaternion.setFromUnitVectors(up,d.normalize());
 };
}
function hose(K,g,m,sign){
 const {T,keep}=K,curve=new T.CubicBezierCurve3(new T.Vector3(),new T.Vector3(0,0,.2),new T.Vector3(0,0,.4),new T.Vector3(0,0,.6)),geom=keep(new T.TubeGeometry(curve,14,.014,6,false));
 const pos=geom.attributes.position,normal=geom.attributes.normal,mesh=new T.Mesh(geom,m);mesh.frustumCulled=false;g.add(mesh);
 const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),t=new T.Vector3(),v=new T.Vector3(),across=new T.Vector3(sign,0,0);
 return (start,end)=>{
  curve.v0.copy(start);curve.v1.copy(start);curve.v1.x+=sign*.15;curve.v1.z+=.41;
  curve.v2.copy(end);curve.v2.y+=.21;curve.v2.x+=sign*.14;curve.v3.copy(end);
  let k=0;
  for(let i=0;i<=14;i++){
   curve.getPoint(i/14,p);curve.getTangent(i/14,t);
   a.crossVectors(t,across).normalize();b.crossVectors(a,t).normalize();
   for(let j=0;j<=6;j++,k++){
    const u=j*Math.PI/3;
    v.copy(a).multiplyScalar(Math.cos(u)).addScaledVector(b,Math.sin(u));
    normal.setXYZ(k,v.x,v.y,v.z);pos.setXYZ(k,p.x+.014*v.x,p.y+.014*v.y,p.z+.014*v.z);
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
 };
}

export function createLoaderMechanism(K,g,arms,{base=7,serial='07'}={}){
 const {T,keep,node,metal:M,box:B,cyl:C,rod,stencil}=K,fit=arms.fit,colors=loaderPaint(fit.paint);
 const paint=M(colors.body,.54,.31),metal=M(0x686b65,.37,.77),rim=M(colors.trim,.55,.49),dark=M(0x161b1a,.72,.24);
 const button=M(0xcfd4be,.39,.2,0xdfffff,1.3),blue=M(0x3e9ba8,.39,.16,0x68e4ed,1.85);
 const warn=M(0x7d3929,.39,.19,0xff502b,2.1),ready=M(0x2b704a,.5,.21,0x76ffc6,2.1),off=M(0x152122);
 const frame=node(g,'loader-fittings'),head=node(frame,'roof',0,2.86,-.14);
 B(frame,dark,.44,.37,.095,0,1.96,-.051);
 B(frame,rim,.48,.085,.29,0,1.44,.024);
 for(const side of [-1,1]){
  B(frame,metal,.049,.245,.21,side*.206,1.48,.028);
  B(frame,dark,.1,.036,.16,side*.187,1.625,.05);
  C(frame,rim,.048,.045,side*.195,1.45,.148,Math.PI/2);
  B(frame,rim,.18,.56,.05,side*.425,1.82,-.63);
  B(frame,paint,.134,.456,.07,side*.425,1.82,-.641);
  rod(frame,metal,[side*.6,2.05,-.431],[side*.61,1.88,.21],.046);
  if(base!==7){
   B(frame,rim,.35,.32,.49,side*.654,2.21,-.19);
   B(frame,paint,.37,.215,.5,side*.654,2.214,-.18);
   for(let j=0;j<4;j++)B(frame,dark,.013,.112,.04,side*.847,2.214,-.303+j*.075,-.28);
  }
  for(let i=0;i<4;i++)B(frame,i===1?rim:metal,.033,.014+.011*i,.005,side*.437,1.695+i*.042,-.678);
 }
 if(fit.paint!=='issue'){
  const pigments=new Map();
  g.traverse(o=>{
   if(!o.isMesh||o.material===paint)return;
   const source=o.material,c=source.color?.getHex();
   if(c!==0xc4931f&&c!==0xb98a1e)return;
   if(!pigments.has(source)){
    const m=keep(source.clone());m.color.set(c===0xc4931f?colors.body:colors.trim);
    pigments.set(source,m);
   }
   o.material=pigments.get(source);
  });
 }
 // Actual sockets on the cage or the moving wrist. A lens with no power stays dark.
 const rotor=node(g,'sensor-head',0,2.985,.105),lamps=[];
 if(fit.sensor){
  B(head,rim,.39,.086,.14,0,.033,.243);
  if(fit.sensor==='echo'){
   B(rotor,dark,.342,.082,.14,0,0,0);
   for(const i of [-1,1]){C(rotor,metal,.044,.09,i*.121,0,.052,Math.PI/2);C(rotor,blue,.032,.011,i*.121,0,.105,Math.PI/2);}
  }else{
   C(rotor,rim,.154,.08,0,0,0);C(rotor,dark,.136,.083,0,.051,0);
   B(rotor,blue,.186,.033,.015,0,.055,.121);
  }
 }
 if(fit.guard==='mesh'){
  for(const a of [-1,1]){
   const x=a*.225;rod(frame,rim,[x,2.19,.416],[x,2.64,.416],.012);
   for(let i=0;i<6;i++)B(frame,metal,.064,.012,.016,x,2.23+i*.077,.417);
  }
  for(const h of [2.2,2.636])B(frame,paint,.46,.014,.028,0,h,.415);
 }
 if(fit.light==='flood')for(const i of [-1,1]){
  B(head,rim,.405,.148,.14,i*.29,-.08,.24);
  for(const x of [-.117,-.039,.039,.117])lamps.push(B(head,button,.068,.084,.016,i*.29+x,-.08,.319));
 }
 const flame={};
 if(fit.tool==='jet'){
  C(frame,rim,.145,.565,-.29,1.953,-.717);C(frame,0x995231,.15,.418,-.29,1.953,-.717);
  for(const y of [1.745,2.15])C(frame,metal,.158,.036,-.29,y,-.717);
  rod(frame,dark,[-.29,2.23,-.717],[-.83,2.075,-.46],.028);
  rod(frame,dark,[-.83,2.075,-.46],[-.89,1.955,.26],.03);
  B(frame,rim,.18,.161,.31,-.849,1.967,.17);
  for(const [z,r,d,m] of [[.49,.102,.545,metal],[.69,.086,.34,dark],[.852,.112,.125,rim],[.914,.087,.014,dark]]){
   C(frame,m,r,d,-.89,1.97,z,Math.PI/2);
  }
  flame.spark=C(g,warn,.06,.02,-.89,1.97,.934,Math.PI/2);
  flame.marker=node(g,'hot-nozzle',-.89,1.97,.938);
 }
 stencil(frame,'P-'+serial,.316,.084,0,1.862,-.78,Math.PI);
 for(const lamp of lamps)lamp.visible=false;
 batchRigid(T,frame,keep);
 for(const lamp of lamps)lamp.visible=true;
 const linkage=SIDES.map(side=>{
  const sign=sense(side),link=split(K,g,side,paint),x=sign*ARM.x;
  const {arm,wrist}=link;
  if(fit.guard==='apron'){
   B(arm,rim,.085,.44,.766,sign*.166,.02,.37);
   B(arm,paint,.021,.387,.741,sign*.213,.02,.37);
   for(let i=0;i<5;i++)B(arm,dark,.016,.28,.066,sign*.229,.02,.1+i*.141,.28);
  }
  if(fit.pump){
   const m=fit.pump==='torque'?rim:metal;
   C(arm,m,.071,.549,sign*.161,-.152,.428,Math.PI/2);
   for(const z of [.203,.68])C(arm,paint,.079,.049,sign*.161,-.152,z,Math.PI/2);
  }
  if(fit.light==='spot'){
   B(wrist,rim,.14,.12,.19,sign*.182,.284,.142);
   C(wrist,dark,.067,.141,sign*.186,.289,.293,Math.PI/2);
   lamps.push(C(wrist,button,.057,.019,sign*.186,.289,.371,Math.PI/2));
  }
  if(fit.tool==='ram'){
   B(wrist,rim,.116,.68,.177,sign*.178,0,.279);
   for(let j=0;j<4;j++)B(wrist,metal,.11,.053,.044,sign*.178,-.24+j*.16,.37);
  }
  const ram=cylinder(K,g,metal,.042),barrel=cylinder(K,g,rim,.067);
  const a=new T.Vector3(x,1.79,-.425),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3();
  const pipe=hose(K,g,dark,sign);
  const socket=node(g,'socket_'+side,sign*.77,2.055,-.353);
  const sleeve=K.ball(g,metal,.066,.066,.066,0,0,0);
  return {...link,actuate(h,p){
   arm.position.set(x+h.slide,ARM.y,ARM.z+h.extension);
   arm.rotation.set(-h.tilt,0,0);wrist.rotation.x=h.tilt;
   link.top.position.y=(p.gap-ARM.gap)*.5;link.bottom.position.y=-link.top.position.y;
   link.diode.material=h.fault||h.blocked?warn:h.locked?ready:h.shut?button:blue;
   b.set(0,-.196,.243).applyQuaternion(arm.quaternion).add(arm.position);
   c.lerpVectors(a,b,.55);barrel(a,c);ram(c,b);sleeve.position.copy(b);
   d.set(sign*.127,.158,.295).applyQuaternion(arm.quaternion).add(arm.position);pipe(socket.position,d);
  }};
 });
 function update(time=0,{powered=true,lights=true,jet=false}={}){
  for(const m of linkage)m.actuate(arms.s[m.side],arms.pose(m.side));
  if(fit.sensor==='sentry-eye'&&powered)rotor.rotation.y=time*2.4;
  for(const lamp of lamps)lamp.material=powered&&lights?button:off;
  if(flame.spark)flame.spark.visible=jet;
 }
 update();
 return {linkage,frame,flame,rotor,update};
}
