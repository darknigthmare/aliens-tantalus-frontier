// Dedicated 3D WebGL views powered by real decoded GLB 2.0 meshes for Vehicles (UD-4L/M577/P-5000),
// all 6 Physical Homage Sites (V159/V165/V166), 0-G Floating Acid (OR-14), and Marche d'Ophir Ch.01-03 Campaign (V180).
import {instantiateCanonicalGlb,disposeGlbInstance} from './glb-loader.mjs';

export function createVehicleOpsView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,400);
 scene.background=new T.Color(0x0b1219);
 const ambient=new T.HemisphereLight(0x8bb6d4,0x242628,1.5);scene.add(ambient);
 const sun=new T.DirectionalLight(0xeef6ff,1.6);sun.position.set(22,38,18);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0x1f2830,roughness:.92}));
 ground.rotation.x=-Math.PI/2;scene.add(ground);
 const pad=new T.Mesh(new T.RingGeometry(12,13.5,32),new T.MeshStandardMaterial({color:0xd8aa44,emissive:0x664411,side:T.DoubleSide}));
 pad.rotation.x=-Math.PI/2;pad.position.y=.04;scene.add(pad);
 // Real 1:1 metric binary GLB 2.0 vehicles & crate decoded from glb-builder.mjs
 const dropshipGlb=instantiateCanonicalGlb(T,'ud4l-cheyenne-hull');
 const apcGlb=instantiateCanonicalGlb(T,'m577-apc-hull',{emissive:0x102216,emissiveIntensity:.25});
 const loaderGlb=instantiateCanonicalGlb(T,'p5000-power-loader',{emissive:0x443004,emissiveIntensity:.3});
 const crateGlb=instantiateCanonicalGlb(T,'uscm-cargo-crate');
 const glbs=[dropshipGlb,apcGlb,loaderGlb,crateGlb];
 for(const g of glbs)scene.add(g.group);
 return {
  get glbAssetCount(){return glbs.length;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   const s=session.state;
   scene.background=new T.Color(s.acidRainActive?0x132018:0x0b1219);
   const dropVisualY=Math.min(34,s.altitudeM/15);
   dropshipGlb.group.position.set(0,dropVisualY,0);
   apcGlb.group.position.set(s.apc.position[0],0,s.apc.position[1]+(s.stage==='ud4l_drop'?0:16));
   apcGlb.group.rotation.y=-s.apc.heading;
   loaderGlb.group.position.set(s.loader.position[0]+10,0,s.loader.position[1]+10);
   loaderGlb.group.rotation.y=-s.loader.heading;
   crateGlb.group.position.set(s.crateDelivered?16:s.cratePicked?loaderGlb.group.position.x:13,s.cratePicked?1.45:0,s.crateDelivered?16:s.cratePicked?loaderGlb.group.position.z+1.4:11);
   if(s.stage==='ud4l_drop'){camera.position.set(26,dropVisualY+12,32);camera.lookAt(0,dropVisualY+2,0);}
   else if(s.stage==='m577_drive'){camera.position.set(apcGlb.group.position.x+14,9,apcGlb.group.position.z+15);camera.lookAt(apcGlb.group.position.x,1.5,apcGlb.group.position.z);}
   else{camera.position.set(loaderGlb.group.position.x+8,5.5,loaderGlb.group.position.z+9);camera.lookAt(loaderGlb.group.position.x,1.5,loaderGlb.group.position.z);}
   renderer.render(scene,camera);
  },
  dispose(){
   for(const m of [ground,pad]){m.geometry.dispose();m.material.dispose();}
   for(const g of glbs)disposeGlbInstance(g);
   renderer.dispose();
  }
 };
}

const HOMAGE_THEMES=Object.freeze({
 'hadleys-hope':{bg:0x0c151c,hemi:0x7eaac4,lamp:0xddeeff,wall:0x50626c,glbs:[['hh-bulkhead-5m',0,0,-4],['vesta6-crt-console',0,0,0],['m314-motion-tracker',1.4,0.85,0]]},
 'sevastopol-med':{bg:0x1b1713,hemi:0xd8c3a5,lamp:0xffe2b8,wall:0x9c8870,glbs:[['seegson-rewire-panel',0,1.0,-2.5],['medpod-720i',2.6,0,1.2],['vesta6-crt-console',-2.4,0,0]]},
 'fiorina-161':{bg:0x20100a,hemi:0xd48a54,lamp:0xff8833,wall:0x5a463c,glbs:[['uscm-airlock-door',0,0,-4.5],['uscm-cargo-crate',-3,0,2]]},
 'lv-223':{bg:0x15181d,hemi:0x8c96a4,lamp:0x9ec0d8,wall:0x3f454d,glbs:[['uscm-cryotube',0,0,0],['ovomorph-egg',2.2,0,-1.2]]},
 'planet-4':{bg:0x141a16,hemi:0x7ea088,lamp:0xb8d4ba,wall:0x434d44,glbs:[['hh-bulkhead-5m',0,0,-5],['ovomorph-egg',-1.8,0,1.4]]},
 'usm-auriga':{bg:0x0c1922,hemi:0x6ca4be,lamp:0x99e0ff,wall:0x3e5662,glbs:[['medpod-720i',0,0,0],['ovomorph-egg',-2.2,0,-1.4],['uscm-airlock-door',0,0,4.5]]},
 'renaissance-station':{bg:0x0d121a,hemi:0x86a2c0,lamp:0xdde6ff,wall:0x4b5664,glbs:[['uscm-cryotube',-2.2,0,-1.2],['uscm-airlock-door',0,0,4.2],['vesta6-crt-console',2.2,0,0]]},
 'lethe-lv895':{bg:0x16110e,hemi:0xb48a68,lamp:0xffaa66,wall:0x52443a,glbs:[['ua571c-sentry-gun',-2.2,0,1.2],['m577-apc-hull',2.5,0,-4.5],['ovomorph-egg',0,0,2.4]]}
});

export function createHomageSiteView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.1,100);
 const siteId=session.meta.siteId;
 const theme=HOMAGE_THEMES[siteId]??HOMAGE_THEMES['hadleys-hope'];
 scene.background=new T.Color(theme.bg);
 const ambient=new T.HemisphereLight(theme.hemi,0x201d1a,1.3);scene.add(ambient);
 const lamp=new T.PointLight(theme.lamp,36,26);lamp.position.set(0,3.2,0);scene.add(lamp);
 const wallMat=new T.MeshStandardMaterial({color:theme.wall,roughness:.85});
 const floor=new T.Mesh(new T.BoxGeometry(20,.4,20),wallMat);floor.position.set(0,-.2,0);scene.add(floor);
 const glbs=theme.glbs.map(([assetId,x,y,z])=>{
  const inst=instantiateCanonicalGlb(T,assetId,{emissive:theme.lamp,emissiveIntensity:.14});
  inst.group.position.set(x,y,z);scene.add(inst.group);return inst;
 });
 const threatLight=new T.PointLight(0xff3322,0,18);threatLight.position.set(0,3.0,0);scene.add(threatLight);
 let angle=0.5;
 return {
  get glbAssetCount(){return glbs.length;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   angle+=0.004;
   const s=session.state;
   if(siteId==='hadleys-hope'){threatLight.intensity=s.overheadContactsActive?28:0;lamp.intensity=s.processorAlert?14:36;}
   else if(siteId==='sevastopol-med'){lamp.intensity=s.rewire.lights?34:4;threatLight.intensity=s.workingJoe.mode==='emp_stunned'?0:10;}
   else if(siteId==='fiorina-161'){threatLight.color.setHex(s.moltenLeadPoured?0xff6611:0xff2211);threatLight.intensity=s.runnerNeutralized?4:s.moltenLeadPoured?42:16;}
   else if(siteId==='lv-223'){lamp.intensity=s.silicaStormActive?14:34;threatLight.intensity=s.pathogenContainmentAlert?24:0;}
   else if(siteId==='planet-4'){lamp.intensity=s.ionicStormActive?16:36;threatLight.intensity=s.sporeExposure>0?26:0;}
   else if(siteId==='usm-auriga'){lamp.color.setHex(s.deck==='flooded-kitchen'?0x33aadd:0x99e0ff);threatLight.intensity=s.cellsBreached?22:0;}
   else if(siteId==='renaissance-station'){lamp.color.setHex(s.zeroGActive?0xff5533:0xdde6ff);threatLight.intensity=s.ringImpactSec<140?24:8;}
   else if(siteId==='lethe-lv895'){threatLight.intensity=s.cerberusActive?26:4;lamp.intensity=s.hiveTelemetryScanned?22:34;}
   camera.position.set(Math.sin(angle)*9,3.4,Math.cos(angle)*9);
   camera.lookAt(0,1.2,0);
   renderer.render(scene,camera);
  },
  dispose(){floor.geometry.dispose();wallMat.dispose();for(const g of glbs)disposeGlbInstance(g);renderer.dispose();}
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
 const airlockGlb=instantiateCanonicalGlb(T,'uscm-airlock-door',{emissive:0x226644,emissiveIntensity:.35});
 airlockGlb.group.position.set(0,0,7.8);scene.add(airlockGlb.group);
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
  get glbAssetCount(){return 1;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   const s=session.state;
   lamp.color.setHex(s.gravityActive?0xeef7ff:0xff5533);
   syncDrops(s.droplets);
   camera.position.set(s.marinePos[0],s.marinePos[1]+.65,s.marinePos[2]);
   camera.lookAt(s.marinePos[0],s.marinePos[1]+.6,s.marinePos[2]+4);
   renderer.render(scene,camera);
  },
  dispose(){for(const m of shells)m.geometry.dispose();for(const m of dropMeshes)m.geometry.dispose();disposeGlbInstance(airlockGlb);hullMat.dispose();acidMat.dispose();renderer.dispose();}
 };
}

export function createCampaignOphirView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,220);
 scene.background=new T.Color(0x060c12);
 const ambient=new T.HemisphereLight(0x88c0dd,0x14181e,1.4);scene.add(ambient);
 const sun=new T.DirectionalLight(0xeef6ff,1.6);sun.position.set(16,24,18);scene.add(sun);
 const palette=[0x4b92c2,0x7c8e68,0xb55d3e,0x8a7d52,0x4e7aa8,0x7a4f78,0xa65042,0x42a67a];
 const count=session.chapters?.length??3;
 const worlds=Array.from({length:count},(_,idx)=>{
  const x=(idx-(count-1)/2)*4.8;
  const mat=new T.MeshStandardMaterial({color:palette[idx%palette.length],emissive:palette[idx%palette.length],emissiveIntensity:.2,roughness:.7});
  const mesh=new T.Mesh(new T.SphereGeometry(1.4,18,14),mat);
  mesh.position.set(x,0,(idx%2)*2.2-1.1);scene.add(mesh);
  return {ch:idx+1,x,z:mesh.position.z,mesh,mat};
 });
 const shipGlb=instantiateCanonicalGlb(T,'ud4l-cheyenne-hull',{emissive:0x337755,emissiveIntensity:.35});
 shipGlb.group.scale.set(0.11,0.11,0.11);scene.add(shipGlb.group);
 let t=0;
 return {
  get glbAssetCount(){return 1;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   t+=0.015;
   const s=session.state;
   const activeWorld=worlds.find(w=>w.ch===s.activeChapter)??worlds[0];
   for(const w of worlds){
    const done=s.completedChapters.includes(w.ch);
    const active=s.activeChapter===w.ch;
    w.mat.emissiveIntensity=active?.7:done?.38:.12;
    w.mesh.rotation.y=t*0.4;
   }
   shipGlb.group.position.set(activeWorld.x+Math.cos(t)*2.6,1.3,activeWorld.z+Math.sin(t)*2.6);
   shipGlb.group.rotation.y=-t;
   camera.position.set(activeWorld.x*0.45,10,21);
   camera.lookAt(activeWorld.x*0.45,0,0);
   renderer.render(scene,camera);
  },
  dispose(){for(const w of worlds){w.mesh.geometry.dispose();w.mat.dispose();}disposeGlbInstance(shipGlb);renderer.dispose();}
 };
}

export function createFrontierWarView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,200);
 scene.background=new T.Color(0x050a10);
 const ambient=new T.HemisphereLight(0x88b4cc,0x101418,1.3);scene.add(ambient);
 const sun=new T.DirectionalLight(0xeef6ff,1.5);sun.position.set(14,26,18);scene.add(sun);
 const colonyMeshes=session.state.colonies.map((c,i)=>{
  const x=(i-2)*5.6,z=(i%2)*2.6-1.3;
  const mat=new T.MeshStandardMaterial({color:0x4b8a78,emissive:0x1b4438,emissiveIntensity:.35,roughness:.65});
  const mesh=new T.Mesh(new T.SphereGeometry(1.5,18,14),mat);
  mesh.position.set(x,0,z);scene.add(mesh);
  return {worldId:c.worldId,x,z,mesh,mat};
 });
 const fleetGlb=instantiateCanonicalGlb(T,'ud4l-cheyenne-hull',{emissive:0x44aa88,emissiveIntensity:.45});
 fleetGlb.group.scale.set(0.12,0.12,0.12);scene.add(fleetGlb.group);
 let t=0;
 return {
  get glbAssetCount(){return 1;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   t+=0.018;
   const s=session.state;
   for(const cm of colonyMeshes){
    const c=s.colonies.find(x=>x.worldId===cm.worldId);
    const hasCrisis=Boolean(c?.crisis);
    cm.mat.color.setHex(hasCrisis?0xcc4433:0x4b8a78);
    cm.mat.emissive.setHex(hasCrisis?0x992211:0x1b4438);
    cm.mat.emissiveIntensity=hasCrisis?.75:.32;
    cm.mesh.rotation.y=t*0.35;
   }
   const lead=s.fleets[0];
   const host=colonyMeshes.find(cm=>cm.worldId===lead?.worldId)??colonyMeshes[0];
   fleetGlb.group.position.set(host.x+Math.cos(t)*2.5,1.4,host.z+Math.sin(t)*2.5);
   fleetGlb.group.rotation.y=-t;
   camera.position.set(0,11,20);camera.lookAt(0,0,0);
   renderer.render(scene,camera);
  },
  dispose(){for(const cm of colonyMeshes){cm.mesh.geometry.dispose();cm.mat.dispose();}disposeGlbInstance(fleetGlb);renderer.dispose();}
 };
}

