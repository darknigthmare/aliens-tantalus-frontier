// Dedicated 3D WebGL views for USCM Vehicles (UD-4L/M577/P-5000), Physical Homage Sites (Hadley's Hope & Sevastopol), and 0-G Floating Acid (V178).

export function createVehicleOpsView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,300);
 scene.background=new T.Color(0x0b1219);
 const ambient=new T.HemisphereLight(0x8bb6d4,0x242628,1.5);scene.add(ambient);
 const sun=new T.DirectionalLight(0xeef6ff,1.6);sun.position.set(18,32,14);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x1f2830,roughness:.92}));
 ground.rotation.x=-Math.PI/2;scene.add(ground);
 const pad=new T.Mesh(new T.RingGeometry(6,7.2,32),new T.MeshStandardMaterial({color:0xd8aa44,emissive:0x664411,side:T.DoubleSide}));
 pad.rotation.x=-Math.PI/2;pad.position.y=.03;scene.add(pad);
 const dropship=new T.Mesh(new T.BoxGeometry(6.5,2.6,12),new T.MeshStandardMaterial({color:0x4b5c52,roughness:.7}));
 scene.add(dropship);
 const apc=new T.Mesh(new T.BoxGeometry(2.8,1.8,5.6),new T.MeshStandardMaterial({color:0x435147,emissive:0x142218,emissiveIntensity:.3}));
 scene.add(apc);
 const loader=new T.Mesh(new T.BoxGeometry(1.4,2.6,1.3),new T.MeshStandardMaterial({color:0xe2b222,emissive:0x553d05,emissiveIntensity:.35}));
 scene.add(loader);
 const crate=new T.Mesh(new T.BoxGeometry(1.2,.9,1.0),new T.MeshStandardMaterial({color:0x68725a}));
 scene.add(crate);
 return {
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   const s=session.state;
   scene.background=new T.Color(s.acidRainActive?0x132018:0x0b1219);
   const dropVisualY=Math.min(28,s.altitudeM/45)+1.3;
   dropship.position.set(0,dropVisualY,0);
   apc.position.set(s.apc.position[0],.9,s.apc.position[1]+(s.stage==='ud4l_drop'?0:7));
   apc.rotation.y=-s.apc.heading;
   loader.position.set(s.loader.position[0]+5,1.3,s.loader.position[1]+5);
   loader.rotation.y=-s.loader.heading;
   crate.position.set(s.crateDelivered?10:s.cratePicked?loader.position.x:7,s.cratePicked?1.5:.45,s.crateDelivered?10:s.cratePicked?loader.position.z+1.1:6);
   if(s.stage==='ud4l_drop'){camera.position.set(16,dropVisualY+6,22);camera.lookAt(0,dropVisualY,0);}
   else if(s.stage==='m577_drive'){camera.position.set(apc.position.x+10,8,apc.position.z+12);camera.lookAt(apc.position.x,1,apc.position.z);}
   else{camera.position.set(loader.position.x+7,5.5,loader.position.z+8);camera.lookAt(loader.position.x,1.3,loader.position.z);}
   renderer.render(scene,camera);
  },
  dispose(){for(const m of [ground,pad,dropship,apc,loader,crate]){m.geometry.dispose();m.material.dispose();}renderer.dispose();}
 };
}

export function createHomageSiteView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.1,100);
 const isHadley=session.meta.siteId==='hadleys-hope';
 scene.background=new T.Color(isHadley?0x0c151c:0x1b1713);
 const ambient=new T.HemisphereLight(isHadley?0x7eaac4:0xd8c3a5,0x201d1a,1.3);scene.add(ambient);
 const lamp=new T.PointLight(isHadley?0xddeeff:0xffe2b8,36,24);lamp.position.set(0,2.8,0);scene.add(lamp);
 const wallMat=new T.MeshStandardMaterial({color:isHadley?0x50626c:0x9c8870,roughness:.85});
 const floor=new T.Mesh(new T.BoxGeometry(20,.4,20),wallMat);floor.position.set(0,-.2,0);scene.add(floor);
 const centerProp=new T.Mesh(
  new T.BoxGeometry(isHadley?3.4:2.2,isHadley?1.0:1.6,isHadley?2.4:1.2),
  new T.MeshStandardMaterial({color:isHadley?0x225577:0xcc6622,emissive:isHadley?0x116699:0x552208,emissiveIntensity:.6})
 );
 centerProp.position.set(0,isHadley?.5:.8,0);scene.add(centerProp);
 const threatLight=new T.PointLight(0xff3322,0,16);threatLight.position.set(0,3.0,0);scene.add(threatLight);
 let angle=0.5;
 return {
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   angle+=0.004;
   const s=session.state;
   if(isHadley){
    threatLight.intensity=s.overheadContactsActive?28:0;
    lamp.intensity=s.processorAlert?14:36;
   }else{
    lamp.intensity=s.rewire.lights?34:4;
    threatLight.intensity=s.workingJoe.mode==='emp_stunned'?0:10;
   }
   camera.position.set(Math.sin(angle)*9,3.2,Math.cos(angle)*9);
   camera.lookAt(0,1,0);
   renderer.render(scene,camera);
  },
  dispose(){floor.geometry.dispose();centerProp.geometry.dispose();centerProp.material.dispose();wallMat.dispose();renderer.dispose();}
 };
}

export function createZeroGView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,80);
 scene.background=new T.Color(0x070d12);
 const ambient=new T.HemisphereLight(0x88b4cc,0x1a1e22,1.1);scene.add(ambient);
 const lamp=new T.PointLight(0xeef7ff,32,22);lamp.position.set(0,2.7,0);scene.add(lamp);
 const hullMat=new T.MeshStandardMaterial({color:0x46545c,roughness:.8});
 const shells=[
  new T.Mesh(new T.BoxGeometry(7.2,.3,17),hullMat),
  new T.Mesh(new T.BoxGeometry(7.2,.3,17),hullMat),
  new T.Mesh(new T.BoxGeometry(.3,3.2,17),hullMat),
  new T.Mesh(new T.BoxGeometry(.3,3.2,17),hullMat)
 ];
 [[0,-.15,0],[0,3.15,0],[-3.6,1.5,0],[3.6,1.5,0]].forEach((p,i)=>{shells[i].position.set(...p);scene.add(shells[i]);});
 const acidMat=new T.MeshStandardMaterial({color:0xb8ff33,emissive:0x77cc11,emissiveIntensity:.85,roughness:.2});
 const dropMeshes=[];
 const syncDrops=(drops)=>{
  while(dropMeshes.length<drops.length){
   const m=new T.Mesh(new T.SphereGeometry(.4,12,12),acidMat);scene.add(m);dropMeshes.push(m);
  }
  for(let i=0;i<dropMeshes.length;i++){
   const d=drops[i];
   dropMeshes[i].visible=Boolean(d);
   if(d)dropMeshes[i].position.set(...d.pos);
  }
 };
 return {
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   const s=session.state;
   lamp.color.setHex(s.gravityActive?0xeef7ff:0xff5533);
   syncDrops(s.droplets);
   camera.position.set(s.marinePos[0],s.marinePos[1]+.65,s.marinePos[2]);
   camera.lookAt(s.marinePos[0],s.marinePos[1]+.6,s.marinePos[2]+4);
   renderer.render(scene,camera);
  },
  dispose(){for(const m of shells)m.geometry.dispose();for(const m of dropMeshes)m.geometry.dispose();hullMat.dispose();acidMat.dispose();renderer.dispose();}
 };
}
