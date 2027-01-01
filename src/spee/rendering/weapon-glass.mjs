// A field of view shared by the world and the reticle. The glass is a
// camera child, so it is absent from helmet feeds, the bench and reflections.
const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const some=(v,a,b)=>clamp((v-a)/(b-a));
const colors={ice:'#96edca',red:'#f25027',amber:'#ffc876',ink:'#080d0c'};
function disc(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function arc(c,x,y,r,color,n=1,lo=0,hi=TAU){
 c.strokeStyle=color;c.lineWidth=n;c.beginPath();c.arc(x,y,r,lo,hi);c.stroke();
}
function line(c,x,y,a,b,color,n=1){
 c.strokeStyle=color;c.lineWidth=n;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
}
function code(c,x,y,text,color,size=17,align='center'){
 c.textAlign=align;c.font='600 '+size+'px monospace';c.fillStyle=color;
 c.fillText(text,x,y);
}
function face(c,q,live){
 c.clearRect(-513,-513,1026,1026);
 const {ink,ice,red,amber}=colors,reticle=live&&q.illuminated?q.ir?ice:red:ink;
 if(q.tube){
  const ring=c.createRadialGradient(0,0,0,0,0,512);
  for(const [x,color] of [[0,'#00000000'],[.56,q.ir&&live?'#30926925':'#13262206'],[.77,'#0e201f19'],
   [.812,'#040d0ec2'],[.818,'#080c0dfc'],[.86,'#202423'],[.88,'#101313'],[.93,'#0d1010'],[1,'#040505f9']])
   ring.addColorStop(x,color);
  c.fillStyle=ring;c.fillRect(-512,-512,1024,1024);
  arc(c,0,0,422,'#070909',9);arc(c,0,0,417,'#7f909444',2);arc(c,0,0,435,'#59605d',1.2);
  arc(c,0,0,450,'#a5a59833',3,.97,2.38);arc(c,0,0,448,'#c7cdbc38',3,4,5.45);
  for(let i=0;i<120;i++){
   c.save();c.rotate(i*TAU/120);
   line(c,0,455,0,i%5?462:468,'#30342f',i%5?1:3);
   c.restore();
  }
  for(const s of [-1,1]){
   line(c,12*s,0,402*s,0,ink,2.3);line(c,184*s,0,412*s,0,ink,7);
   line(c,0,s*13,0,s*410,ink,2.2);
   for(let i=1;i<=5;i++){
    const x=i*31*s;
    line(c,x,-(i%2?7:13),x,i%2?7:13,ink,2.2);disc(c,x,0,3.8,ink);
   }
  }
  for(let i=1;i<=6;i++){
   const w=i%2?11:i*7;
   line(c,-w,31*i,w,31*i,ink,2.8);
   if(!(i%2))code(c,w+9,31*i+5,i,ink,15,'left');
  }
  if(live&&q.illuminated){arc(c,0,0,23,reticle,2.2);arc(c,0,0,25,'#271d184d',1.4);}
  line(c,0,205,0,416,ink,6);
  code(c,-275,320,q.zoom.toFixed(q.zoom%1?1:0)+'×','#b6c4b8',17);
 }else if(q.variant!=='open'){
  const bright=live?reticle:'#191d1b';
  if(q.variant==='halo'||q.variant==='reflex'){
   const r=q.variant==='halo'?24:16;
   for(let i=0;i<4;i++){const a=i*TAU*.25;arc(c,0,0,r,bright,2.6,a+.19,a+1.38);}
   if(q.variant==='halo'){
    for(let i=0;i<4;i++){
     c.save();c.rotate(i*TAU*.25);line(c,0,21,0,34,bright,2.8);c.restore();
    }
   }
  }
 }
 if(q.variant!=='open'){
  disc(c,0,0,5,'#0305049f');disc(c,0,0,3.2,reticle);
 }
}

export function createWeaponGlass(T,camera){
 let layer=null,data=null,active=false,last='',time=-1,power=1,factor=0;
 const v=new T.Vector3(),uv=new T.Vector3(),fix=new T.Quaternion(),offset=new T.Quaternion(),straight=new T.Quaternion(0,1,0,0);
 function build(n,name,order){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
  const c=canvas.getContext('2d');c.scale(n/1024,n/1024);c.translate(512,512);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const material=new T.MeshBasicMaterial({map:texture,fog:false,depthTest:false,depthWrite:false,transparent:true,toneMapped:false});
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),material);
  mesh.name=name;mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=order;
  camera.add(mesh);
  function show(a){
   mesh.visible=a>.001;material.opacity=a;
   if(!mesh.visible)return;
   const near=Math.max(.08,camera.near*1.4),h=2*near*Math.tan(camera.fov*Math.PI/360);
   mesh.position.z=-near;
   mesh.scale.set(h*camera.aspect,h,1);
   const ratio=camera.aspect;
   texture.repeat.set(Math.max(1,ratio),Math.max(1,1/ratio));
   texture.offset.set(.5-.5*texture.repeat.x,.5-.5*texture.repeat.y);
  }
  return {c,show,refresh(){texture.needsUpdate=true;},
   dispose(){mesh.removeFromParent();texture.dispose();material.dispose();mesh.geometry.dispose();}};
 }
 function telemetry(q,reading,light){
  data??=build(768,'optic-reading',9801);
  const c=data.c;
  c.clearRect(-512,-512,1024,1024);
  const color=light.interference?colors.amber:q.ir?colors.ice:'#f7e1bc';
  const unit=q.ir?'IR':q.digital?'D':'T';
  const label=light.interference?'SIGNAL':!light.charge?'CELL':reading?.range!=null?reading.range.toFixed(1)+' m':'—.— m';
  const y=q.tube?-264:86;
  c.fillStyle='rgba(5,14,12,.76)';c.fillRect(-99,y-21,198,33);
  line(c,-98,y-22,-72,y-22,color,2);
  line(c,71,y+11,97,y+11,color,2);
  code(c,-84,y+3,unit,color,19,'left');code(c,81,y+3,label,color,23,'right');
  if(q.ir&&reading){
   for(const at of reading.tracks){
    uv.set(at.x,at.y,at.z).project(camera);
    if(uv.z>1||uv.z< -1)continue;
    const x=uv.x*512*Math.max(1,camera.aspect),y=-uv.y*512*Math.max(1,1/camera.aspect);
    if(x*x+y*y>366**2)continue;
    const r=Math.max(16,Math.min(52,680/at.distance));
    for(const a of [-1,1])for(const b of [-1,1]){
     const w=x+r*a,h=y+r*b;
     line(c,w,h,w-a*11,h,color,3);line(c,w,h,w,h-b*11,color,3);
    }
   }
  }
  data.refresh();
 }
 function align(held,w,q,k){
  if(!w||!q||!k)return;
  // Follow the centre of the physical offset lens on the sight bridge.
  if(q.tube){
   held.position.y-=some(k,.39,.83)*.22;
   return;
  }
  const u=w.userData;
  if(u.top==null)return;
  const weight=some(k,.29,.995);
  const z=w.getObjectByName('socket-optic')?.position.z??.05;
  if(q.offset&&u.offsetSight)v.fromArray(u.offsetSight);
  else v.set(0,u.top+.008+(q.variant==='open'?.003:0),z);
  // Settle the two posts onto the same line at full aim. Keep a little
  // angular movement to register recoil through the shooter's hands.
  if(q.variant==='open')held.quaternion.slerp(straight,.94*weight);
  if(q.offset){
   fix.copy(held.quaternion).multiply(offset.setFromAxisAngle(uv.set(0,0,1),.213*weight));
   held.quaternion.copy(fix);
  }
  v.applyQuaternion(held.quaternion);
  held.position.x+=(-v.x-held.position.x)*weight;
  held.position.y+=(-v.y-held.position.y)*weight;
  held.position.z+=(Math.min(-.20,-.313-v.z)-held.position.z)*weight;
 }
 function update(q,k,op,clock){
  const opacity=q?some(k,q.tube?.45:.60,.92):0;
  power=1+((q?.zoom??1)-1)*k;
  factor=opacity;
  active=opacity>.5;
  if(opacity===0){layer?.show(0);data?.show(0);return;}
  layer??=build(1024,'optic-glass',9800);
  const light=op.light,live=light.charge>0&&!light.interference;
  const signature=[q.id,q.variant,q.zoom,live].join();
  if(last!==signature){face(layer.c,q,live);layer.refresh();last=signature;time=-1;}
  layer.show(opacity);
  if(q.ranging){
   if(clock>=time||time-clock>.12){camera.updateMatrixWorld(true);telemetry(q,op.glassReading,light);time=clock+.057;}
   data?.show(opacity);
  }else data?.show(0);
 }
 function dispose(){layer?.dispose();data?.dispose();}
 return {align,update,dispose,get active(){return active;},get power(){return power;},get opacity(){return factor;}};
}
