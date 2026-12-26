// Dedicated 3D WebGL views powered by real decoded GLB 2.0 meshes for Vehicles (UD-4L/M577/P-5000),
// all 8 Physical Homage Sites, 0-G Floating Acid, Marche d'Ophir, 3D Tactical Ecology, Archives, AVP, 21 Expeditions & 1:1 Review Studio (V188).
import {instantiateCanonicalGlb,disposeGlbInstance,stepGlbProceduralAnimation} from './glb-loader.mjs';
import {CANONICAL_ASSET_SPECS_V184} from '../core/glb-builder.mjs';
import {getExpedition3dProfile} from '../core/expeditions.mjs';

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
 // Multi-room interior shell (VESTA-6 Bay D / EVA Airlock / UD-4L Hold / M577 Tactical Compartment)
 const bayShellMat=new T.MeshStandardMaterial({color:0x2b3640,roughness:.78,metalness:.45,side:T.BackSide});
 const bayShell=new T.Mesh(new T.BoxGeometry(34,12,38),bayShellMat);
 bayShell.position.set(0,6,0);bayShell.visible=false;scene.add(bayShell);
 const airlockLamp=new T.PointLight(0x66ccff,0,28);airlockLamp.position.set(0,9,0);scene.add(airlockLamp);
 return {
  get glbAssetCount(){return glbs.length;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   const s=session.state;
   const inBayOrHold=s.interiorZone==='vesta6_bay_d'||s.interiorZone==='eva_airlock'||s.interiorZone==='ud4l_hold';
   bayShell.visible=inBayOrHold||s.dockedInVesta6Bay;
   airlockLamp.intensity=inBayOrHold?32:0;
   airlockLamp.color.setHex(s.bayPressureKpa===0?0xff4422:0x66ccff);
   scene.background=new T.Color(inBayOrHold?0x081018:s.acidRainActive?0x132018:0x0b1219);
   const dropVisualY=s.dockedInVesta6Bay?0:Math.min(34,s.altitudeM/15);
   dropshipGlb.group.position.set(0,dropVisualY,0);
   apcGlb.group.position.set(s.m577ClampedInHold?0:s.apc.position[0],s.m577ClampedInHold?dropVisualY+0.4:0,s.m577ClampedInHold?0:s.apc.position[1]+(s.stage==='ud4l_drop'?0:16));
   apcGlb.group.rotation.y=-s.apc.heading;
   loaderGlb.group.position.set(s.loader.position[0]+10,0,s.loader.position[1]+10);
   loaderGlb.group.rotation.y=-s.loader.heading;
   crateGlb.group.position.set(s.crateDelivered?16:s.cratePicked?loaderGlb.group.position.x:13,s.cratePicked?1.45:0,s.crateDelivered?16:s.cratePicked?loaderGlb.group.position.z+1.4:11);
   if(s.interiorZone==='vesta6_bay_d'||s.interiorZone==='eva_airlock'){camera.position.set(14,5.5,14);camera.lookAt(0,2.5,0);}
   else if(s.interiorZone==='ud4l_hold'){camera.position.set(0,dropVisualY+3.2,8.5);camera.lookAt(0,dropVisualY+1.6,0);}
   else if(s.interiorZone==='m577_interior'&&s.stage==='m577_drive'){camera.position.set(apcGlb.group.position.x+6,3.4,apcGlb.group.position.z+7.5);camera.lookAt(apcGlb.group.position.x,1.5,apcGlb.group.position.z);}
   else if(s.stage==='ud4l_drop'){camera.position.set(26,dropVisualY+12,32);camera.lookAt(0,dropVisualY+2,0);}
   else if(s.stage==='m577_drive'){camera.position.set(apcGlb.group.position.x+14,9,apcGlb.group.position.z+15);camera.lookAt(apcGlb.group.position.x,1.5,apcGlb.group.position.z);}
   else{camera.position.set(loaderGlb.group.position.x+8,5.5,loaderGlb.group.position.z+9);camera.lookAt(loaderGlb.group.position.x,1.5,loaderGlb.group.position.z);}
   renderer.render(scene,camera);
  },
  dispose(){
   for(const m of [ground,pad,bayShell]){m.geometry.dispose();m.material.dispose();}
   for(const g of glbs)disposeGlbInstance(g);
   renderer.dispose();
  }
 };
}

const HOMAGE_THEMES=Object.freeze({
 'hadleys-hope':{bg:0x0c151c,hemi:0x7eaac4,lamp:0xddeeff,wall:0x50626c,glbs:[['hh-bulkhead-5m',0,0,-4,'soot_scorch'],['vesta6-crt-console',0,0,0,'none'],['m314-motion-tracker',1.4,0.85,0,'none'],['arc-welder-torch',-1.4,0.85,0,'soot_scorch']]},
 'sevastopol-med':{bg:0x1b1713,hemi:0xd8c3a5,lamp:0xffe2b8,wall:0x9c8870,glbs:[['seegson-rewire-panel',0,1.0,-2.5,'none'],['sevastopol-airlock',0,0,-4.5,'soot_scorch'],['working-joe-frame',-2.4,0,1.2,'none'],['medpod-720i',2.6,0,1.2,'none']]},
 'fiorina-161':{bg:0x20100a,hemi:0xd48a54,lamp:0xff8833,wall:0x5a463c,glbs:[['uscm-airlock-door',0,0,-4.5,'soot_scorch'],['uscm-cargo-crate',-3,0,2,'soot_scorch']]},
 'lv-223':{bg:0x15181d,hemi:0x8c96a4,lamp:0x9ec0d8,wall:0x3f454d,glbs:[['uscm-cryotube',0,0,0,'cryo_frost'],['engineer-juggernaut-urn',2.2,0,-1.2,'acid_etch']]},
 'planet-4':{bg:0x141a16,hemi:0x7ea088,lamp:0xb8d4ba,wall:0x434d44,glbs:[['hh-bulkhead-5m',0,0,-5,'none'],['engineer-juggernaut-urn',-1.8,0,1.4,'acid_etch']]},
 'usm-auriga':{bg:0x0c1922,hemi:0x6ca4be,lamp:0x99e0ff,wall:0x3e5662,glbs:[['medpod-720i',0,0,0,'none'],['ovomorph-egg',-2.2,0,-1.4,'acid_etch'],['uscm-airlock-door',0,0,4.5,'none']]},
 'renaissance-station':{bg:0x0d121a,hemi:0x86a2c0,lamp:0xdde6ff,wall:0x4b5664,glbs:[['uscm-cryotube',-2.2,0,-1.2,'cryo_frost'],['uscm-airlock-door',0,0,4.2,'acid_etch'],['vesta6-crt-console',2.2,0,0,'none']]},
 'lethe-lv895':{bg:0x16110e,hemi:0xb48a68,lamp:0xffaa66,wall:0x52443a,glbs:[['ua571c-sentry-gun',-2.2,0,1.2,'soot_scorch'],['m577-apc-hull',2.5,0,-4.5,'soot_scorch'],['ovomorph-egg',0,0,2.4,'acid_etch']]}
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
 const glbs=theme.glbs.map(([assetId,x,y,z,weathering='none'])=>{
  const inst=instantiateCanonicalGlb(T,assetId,{emissive:theme.lamp,emissiveIntensity:.14,weathering});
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
 const airlockGlb=instantiateCanonicalGlb(T,'uscm-airlock-door',{emissive:0x226644,emissiveIntensity:.35,weathering:'acid_etch'});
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
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,260);
 scene.background=new T.Color(0x060c12);
 const ambient=new T.HemisphereLight(0x88c0dd,0x14181e,1.4);scene.add(ambient);
 const sun=new T.DirectionalLight(0xeef6ff,1.6);sun.position.set(16,24,18);scene.add(sun);
 const palette=[0x4b92c2,0x7c8e68,0xb55d3e,0x8a7d52,0x4e7aa8,0x7a4f78,0xa65042,0x42a67a,0x5cb892,0xd49a4a,0x6a8bd4,0x46d4a4];
 const count=session.chapters?.length??3;
 const worlds=Array.from({length:count},(_,idx)=>{
  const x=(idx-(count-1)/2)*4.2;
  const mat=new T.MeshStandardMaterial({color:palette[idx%palette.length],emissive:palette[idx%palette.length],emissiveIntensity:.2,roughness:.7});
  const mesh=new T.Mesh(new T.SphereGeometry(1.3,18,14),mat);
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
    w.mat.emissiveIntensity=active?.72:done?.38:.12;
    w.mesh.rotation.y=t*0.4;
   }
   shipGlb.group.position.set(activeWorld.x+Math.cos(t)*2.5,1.3,activeWorld.z+Math.sin(t)*2.5);
   shipGlb.group.rotation.y=-t;
   camera.position.set(activeWorld.x*0.55,10,22);
   camera.lookAt(activeWorld.x*0.55,0,0);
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
 const fleetGlb=instantiateCanonicalGlb(T,'uss-sulaco-conestoga',{emissive:0x44aa88,emissiveIntensity:.45});
 fleetGlb.group.scale.set(0.012,0.012,0.012);scene.add(fleetGlb.group);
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
    const terraformed=(c?.terraformingPct??0)>=75;
    cm.mat.color.setHex(hasCrisis?0xcc4433:terraformed?0x55bb77:0x4b8a78);
    cm.mat.emissive.setHex(hasCrisis?0x992211:terraformed?0x226633:0x1b4438);
    cm.mat.emissiveIntensity=hasCrisis?.75:.34;
    cm.mesh.rotation.y=t*0.35;
   }
   const lead=s.fleets[0];
   const host=colonyMeshes.find(cm=>cm.worldId===lead?.worldId)??colonyMeshes[0];
   fleetGlb.group.position.set(host.x+Math.cos(t)*2.6,1.4,host.z+Math.sin(t)*2.6);
   fleetGlb.group.rotation.y=-t;
   camera.position.set(0,11,20);camera.lookAt(0,0,0);
   renderer.render(scene,camera);
  },
  dispose(){for(const cm of colonyMeshes){cm.mesh.geometry.dispose();cm.mat.dispose();}disposeGlbInstance(fleetGlb);renderer.dispose();}
 };
}

// 3D Tactical Ecology & Multi-Faction Combat View (3D Stalker Vents, 5-Member USCM Fireteam, Rigged GLBs, Working Joe, Mercs, Acid/EMP) (V184/V190)
export function createTacticalEcologyView(T,canvas,session,getSquadState=null){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,120);
 scene.background=new T.Color(0x091116);
 const ambient=new T.HemisphereLight(0x88b4cc,0x1d2022,1.25);scene.add(ambient);
 const keyLight=new T.PointLight(0xeef7ff,34,26);keyLight.position.set(0,4.5,0);scene.add(keyLight);
 const floorMat=new T.MeshStandardMaterial({color:0x36424a,roughness:.88});
 const floor=new T.Mesh(new T.BoxGeometry(22,.4,22),floorMat);floor.position.set(0,-.2,0);scene.add(floor);
 const glbs=[
  {key:'queen',inst:instantiateCanonicalGlb(T,'queen-xx121',{emissive:0x223818,emissiveIntensity:.35,weathering:'acid_etch',rigged:true}),pos:[0,0,5.2]},
  {key:'facehugger',inst:instantiateCanonicalGlb(T,'facehugger-xx121',{emissive:0x443318,emissiveIntensity:.35}),pos:[1.6,0,2.4]},
  {key:'urn',inst:instantiateCanonicalGlb(T,'engineer-juggernaut-urn',{emissive:0x2a1838,emissiveIntensity:.4,weathering:'cryo_frost'}),pos:[-3.4,0,4.8]},
  {key:'joe',inst:instantiateCanonicalGlb(T,'working-joe-frame',{emissive:0x8a4b18,emissiveIntensity:.35,rigged:true}),pos:[-4.5,0,2.5]},
  {key:'sentry',inst:instantiateCanonicalGlb(T,'ua571c-sentry-gun',{emissive:0x22aa44,emissiveIntensity:.45,weathering:'soot_scorch',rigged:true}),pos:[0,0,-2.6]},
  {key:'rifle',inst:instantiateCanonicalGlb(T,'m41a-pulse-rifle',{emissive:0x224433,emissiveIntensity:.35}),pos:[1.2,1.1,-4.2]}
 ];
 for(const g of glbs){g.inst.group.position.set(...g.pos);scene.add(g.inst.group);}
 const mercMesh=new T.Mesh(new T.CapsuleGeometry(.32,1.2,4,8),new T.MeshStandardMaterial({color:0x364652,emissive:0xc89228,emissiveIntensity:.4}));
 mercMesh.position.set(4.5,0.95,-2.0);scene.add(mercMesh);
 // 3D Ceiling Vent Shaft Network & Adaptive Stalker (Alien: Isolation doctrine — y=3.2m vents)
 const ventMat=new T.MeshStandardMaterial({color:0x2b363e,metalness:.55,roughness:.65});
 const ventDuct=new T.Mesh(new T.BoxGeometry(10,.45,1.1),ventMat);
 ventDuct.position.set(-1.5,3.55,1.5);scene.add(ventDuct);
 const stalkerMat=new T.MeshStandardMaterial({color:0x171d1b,emissive:0x336644,emissiveIntensity:.55,roughness:.35});
 const stalkerMesh=new T.Mesh(new T.CapsuleGeometry(.28,1.35,4,8),stalkerMat);
 stalkerMesh.position.set(0,1.0,5.2);scene.add(stalkerMesh);
 // 5-Member USCM Fireteam (4 Marines + ALDEN-3 Synthetic) rendered live at formation coordinates
 const squadMeshes=[];
 const squadGeo=new T.CapsuleGeometry(.26,1.15,4,8);
 for(let i=0;i<5;i++){
  const mat=new T.MeshStandardMaterial({color:i===4?0x42b8d4:0x3f7a56,emissive:i===4?0x115566:0x142a1c,emissiveIntensity:.45,roughness:.55});
  const m=new T.Mesh(squadGeo,mat);
  m.visible=false;scene.add(m);squadMeshes.push({mesh:m,mat});
 }
 let a=0.4,elapsed=0;
 return {
  get glbAssetCount(){return glbs.length;},
  get visibleSquadCount(){return squadMeshes.filter(x=>x.mesh.visible).length;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   a+=0.005;elapsed+=0.016;
   const s=session.state;
   scene.background=new T.Color(s.environment.kind==='acid_rain'?0x112012:s.environment.kind==='emp_storm'?0x0a1426:0x091116);
   keyLight.color.setHex(s.environment.kind==='acid_rain'?0x99ee55:s.environment.kind==='emp_storm'?0x66bbff:0xeef7ff);
   keyLight.intensity=s.environment.kind==='emp_storm'?16:34;
   const joe=s.hostiles.find(h=>h.id==='joe-unit-7');
   const joeEntry=glbs.find(g=>g.key==='joe');
   if(joe&&joeEntry){
    joeEntry.inst.group.visible=joe.hp>0;
    joeEntry.inst.materials[0].emissive.setHex(joe.mode==='emp_stunned'?0x33aaff:0x8a4b18);
    if(joe.mode!=='emp_stunned')stepGlbProceduralAnimation(joeEntry.inst,elapsed,'marine_walk');
   }
   const sentryEntry=glbs.find(g=>g.key==='sentry');
   if(sentryEntry){
    sentryEntry.inst.group.visible=s.turretsActive>0;
    if(s.turretsActive>0)stepGlbProceduralAnimation(sentryEntry.inst,elapsed,'turret_sweep');
   }
   const queenEntry=glbs.find(g=>g.key==='queen');
   if(queenEntry)stepGlbProceduralAnimation(queenEntry.inst,elapsed,'xeno_climb');
   const merc=s.hostiles.find(h=>h.id==='wy-merc-1');
   mercMesh.visible=Boolean(merc&&merc.hp>0);
   // Physically move 3D Stalker between floor and ceiling vent shaft (y=3.2m) and tint on thermal recoil
   const [sx,sy,sz]=s.stalkerPos??[0,0,5.2];
   stalkerMesh.position.set(sx,sy+(s.stalkerSurface==='vent'?0.1:0.95),sz);
   stalkerMesh.rotation.x=s.stalkerSurface==='vent'?Math.PI/2:0;
   stalkerMat.emissive.setHex(s.stalker.mode==='retreat'?0xff6622:s.stalkerSurface==='vent'?0x55ff99:0x336644);
   // Sync 3D USCM Fireteam members live
   const sq=getSquadState?.();
   if(sq&&Array.isArray(sq.members)){
    sq.members.forEach((mem,idx)=>{
     const entry=squadMeshes[idx];
     if(!entry)return;
     entry.mesh.visible=mem.status==='active'&&mem.health>0;
     entry.mesh.position.set(mem.position[0],0.9,mem.position[2]);
     entry.mat.color.setHex(mem.colorHex);
     entry.mat.emissive.setHex(mem.synthetic?0x1188aa:mem.stressState==='panicked'?0xcc4422:mem.stressState==='shaken'?0xaa7722:0x1b442a);
    });
   }
   camera.position.set(Math.sin(a)*11.5,5.0,Math.cos(a)*11.5);camera.lookAt(0,1.6,0.2);
   renderer.render(scene,camera);
  },
  dispose(){
   floor.geometry.dispose();floorMat.dispose();
   mercMesh.geometry.dispose();mercMesh.material.dispose();
   ventDuct.geometry.dispose();ventMat.dispose();
   stalkerMesh.geometry.dispose();stalkerMat.dispose();
   squadGeo.dispose();for(const sm of squadMeshes)sm.mat.dispose();
   for(const g of glbs)disposeGlbInstance(g.inst);
   renderer.dispose();
  }
 };
}

// 3D Historical Archives View (Nostromo 2122, Sulaco 2179, Otago 2198 — CanonLockRule isolated) (V184)
const ARCHIVE_SCENES=Object.freeze({
 'archive-nostromo':{bg:0x0b1014,lamp:0x88ffaa,glbs:[['muthur-interface-core',0,0,-2.5,1,'none'],['narcissus-shuttle',4.2,0,3.2,0.18,'soot_scorch'],['uscss-nostromo-tug',-4.5,1.2,4.0,0.015,'soot_scorch']]},
 'archive-sulaco':{bg:0x0b121b,lamp:0xaad6ff,glbs:[['queen-xx121',0,0,2.8,1,'acid_etch'],['p5000-power-loader',-2.4,0,-1.8,1,'soot_scorch'],['uss-sulaco-conestoga',3.5,2.2,-4.5,0.012,'none']]},
 'archive-otago':{bg:0x17100c,lamp:0xffaa66,glbs:[['uss-otago-hull',0,1.5,-5.2,0.014,'soot_scorch'],['m577-apc-hull',-2.8,0,1.6,0.5,'soot_scorch'],['ua571c-sentry-gun',2.6,0,1.4,1,'none']]}
});

export function createHistoricalArchiveView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,120);
 const cfg=ARCHIVE_SCENES[session.meta.archiveId]??ARCHIVE_SCENES['archive-nostromo'];
 scene.background=new T.Color(cfg.bg);
 const ambient=new T.HemisphereLight(cfg.lamp,0x181c20,1.3);scene.add(ambient);
 const lamp=new T.PointLight(cfg.lamp,36,26);lamp.position.set(0,4,0);scene.add(lamp);
 const floorMat=new T.MeshStandardMaterial({color:0x3f4a52,roughness:.84});
 const floor=new T.Mesh(new T.BoxGeometry(20,.4,20),floorMat);floor.position.set(0,-.2,0);scene.add(floor);
 const glbs=cfg.glbs.map(([assetId,x,y,z,scale,weathering])=>{
  const inst=instantiateCanonicalGlb(T,assetId,{emissive:cfg.lamp,emissiveIntensity:.18,weathering,rigged:true});
  inst.group.position.set(x,y,z);inst.group.scale.set(scale,scale,scale);scene.add(inst.group);return inst;
 });
 let a=0.35;
 return {
  get glbAssetCount(){return glbs.length;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   a+=0.005;
   const s=session.state;
   lamp.color.setHex(s.selfDestructArmed||s.queenPinned?0xff4422:cfg.lamp);
   camera.position.set(Math.sin(a)*10,3.8,Math.cos(a)*10);camera.lookAt(0,1.2,0);
   renderer.render(scene,camera);
  },
  dispose(){floor.geometry.dispose();floorMat.dispose();for(const g of glbs)disposeGlbInstance(g);renderer.dispose();}
 };
}

// 3D Opt-In AVP Skirmish View (STRICTLY DISABLED BY DEFAULT; thermal vision + cloak disruption) (V158/V184)
export function createAvpSkirmishView(T,canvas,session,getThermalVision){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,100);
 scene.background=new T.Color(0x0a0d12);
 const ambient=new T.HemisphereLight(0x8899bb,0x1a1a22,1.2);scene.add(ambient);
 const lamp=new T.PointLight(0xddeeff,32,24);lamp.position.set(0,4,0);scene.add(lamp);
 const floorMat=new T.MeshStandardMaterial({color:0x384048,roughness:.85});
 const floor=new T.Mesh(new T.BoxGeometry(20,.4,20),floorMat);floor.position.set(0,-.2,0);scene.add(floor);
 const xenoGlb=instantiateCanonicalGlb(T,'queen-xx121',{emissive:0x224418,emissiveIntensity:.3,weathering:'acid_etch',rigged:true});
 xenoGlb.group.scale.set(0.55,0.55,0.55);xenoGlb.group.position.set(3.4,0,2.2);scene.add(xenoGlb.group);
 const turretGlb=instantiateCanonicalGlb(T,'ua571c-sentry-gun',{emissive:0x22aa44,emissiveIntensity:.35,rigged:true});
 turretGlb.group.position.set(-3.4,0,-2.4);scene.add(turretGlb.group);
 const yautjaMat=new T.MeshStandardMaterial({color:0x778866,emissive:0x224455,emissiveIntensity:.5,transparent:true,opacity:0.25});
 const yautjaMesh=new T.Mesh(new T.CapsuleGeometry(.38,1.55,4,8),yautjaMat);
 yautjaMesh.position.set(0,1.15,0);scene.add(yautjaMesh);
 let a=0.6;
 return {
  get glbAssetCount(){return 2;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   a+=0.006;
   const s=session.state,thermal=Boolean(getThermalVision?.());
   scene.background=new T.Color(thermal?0x060b33:0x0a0d12);
   lamp.color.setHex(thermal?0xff5511:0xddeeff);
   yautjaMesh.visible=s.enabled;
   yautjaMat.opacity=s.yautjaCloaked?0.22:0.96;
   yautjaMat.emissive.setHex(thermal?0xff3300:s.yautjaCloaked?0x226688:0x88aa44);
   camera.position.set(Math.sin(a)*9.5,3.8,Math.cos(a)*9.5);camera.lookAt(0,1.1,0);
   renderer.render(scene,camera);
  },
  dispose(){floor.geometry.dispose();floorMat.dispose();yautjaMesh.geometry.dispose();yautjaMat.dispose();disposeGlbInstance(xenoGlb);disposeGlbInstance(turretGlb);renderer.dispose();}
 };
}

// 4-Angle Metric 1:1 Visual Review Studio for all 30 Canonical GLB 2.0 Assets with 256x256 PBR & Multi-Joint Rigs (V85/V188/V190)
const STUDIO_ANGLES=Object.freeze({
 front:{az:0,el:8},
 side:{az:90,el:8},
 top:{az:0,el:85},
 iso34:{az:45,el:28}
});

export function createGlbReviewStudioView(T,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.02,1600);
 scene.background=new T.Color(0x091117);
 const ambient=new T.HemisphereLight(0xaad6e8,0x1f2830,1.65);scene.add(ambient);
 const key=new T.DirectionalLight(0xffffff,1.85);key.position.set(25,40,30);scene.add(key);
 const rim=new T.DirectionalLight(0x66ccaa,0.85);rim.position.set(-25,18,-25);scene.add(rim);
 let grid=new T.GridHelper(20,20,0x49c98a,0x1f4033);scene.add(grid);
 let currentInst=null,currentAssetId='m41a-pulse-rifle',currentAngle='iso34',currentLod=0,currentWeathering='none',currentAnim=null,elapsed=0;

 function applyCamera(){
  const spec=CANONICAL_ASSET_SPECS_V184[currentAssetId];
  const [w,h,d]=spec.sizeM;
  const radius=Math.max(0.15,Math.hypot(w,h,d)*0.5);
  const dist=(radius/Math.sin((45*Math.PI)/360))*1.35;
  const ang=STUDIO_ANGLES[currentAngle]??STUDIO_ANGLES.iso34;
  const az=(ang.az*Math.PI)/180,el=(ang.el*Math.PI)/180;
  const ty=h*0.5;
  camera.near=Math.max(0.02,dist/500);camera.far=Math.max(200,dist*12);camera.updateProjectionMatrix();
  camera.position.set(Math.sin(az)*Math.cos(el)*dist,ty+Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist);
  camera.lookAt(0,ty,0);
 }

 function setSubject(assetId,{angle=currentAngle,lod=currentLod,weathering=currentWeathering,animation=currentAnim,textureSize=256}={}){
  if(!CANONICAL_ASSET_SPECS_V184[assetId])throw Error('Unknown studio asset: '+assetId);
  if(currentInst){scene.remove(currentInst.group);disposeGlbInstance(currentInst);currentInst=null;}
  currentAssetId=assetId;currentAngle=STUDIO_ANGLES[angle]?angle:'iso34';currentLod=lod;currentWeathering=weathering;currentAnim=animation;
  currentInst=instantiateCanonicalGlb(T,assetId,{lod,weathering,animation,rigged:true,textureSize});
  scene.add(currentInst.group);
  scene.remove(grid);grid.geometry?.dispose?.();grid.material?.dispose?.();
  const maxSpan=Math.max(...CANONICAL_ASSET_SPECS_V184[assetId].sizeM,2);
  const gridSpan=Math.min(500,Math.max(4,Math.ceil(maxSpan*1.5)));
  const divs=Math.min(40,Math.max(8,Math.round(gridSpan/(maxSpan>40?20:maxSpan>8?2:0.5))));
  grid=new T.GridHelper(gridSpan,divs,0x49c98a,0x1f4033);scene.add(grid);
  applyCamera();
  return {assetId:currentAssetId,angle:currentAngle,lod:currentLod,sizeM:CANONICAL_ASSET_SPECS_V184[assetId].sizeM,triangles:currentInst.meta.triangles,rigged:currentInst.meta.rigged,joints:currentInst.meta.jointNames.length};
 }

 setSubject(currentAssetId,{angle:'iso34',lod:0});
 return {
  get glbAssetCount(){return currentInst?1:0;},
  get subject(){return {assetId:currentAssetId,angle:currentAngle,lod:currentLod,weathering:currentWeathering,animation:currentAnim,sizeM:CANONICAL_ASSET_SPECS_V184[currentAssetId].sizeM};},
  setSubject,
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(dt=0.016){
   elapsed+=dt;
   if(currentInst&&(currentAnim||currentInst.meta.animationName))stepGlbProceduralAnimation(currentInst,elapsed,currentAnim);
   renderer.render(scene,camera);
  },
  dispose(){
   if(currentInst)disposeGlbInstance(currentInst);
   grid.geometry?.dispose?.();grid.material?.dispose?.();
   renderer.dispose();
  }
 };
}

// Dynamic 3D Expedition Runner View for ALL 21 USCM Expeditions (E01-E21) & Planetary Hazards (V168/V188)
export function createExpeditionRunnerView(T,canvas,board){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,180);
 const ambient=new T.HemisphereLight(0x88b4cc,0x181c20,1.3);scene.add(ambient);
 const lamp=new T.PointLight(0xeef7ff,36,28);lamp.position.set(0,4.5,0);scene.add(lamp);
 const floorMat=new T.MeshStandardMaterial({color:0x36424a,roughness:.85});
 const floor=new T.Mesh(new T.BoxGeometry(24,.4,24),floorMat);floor.position.set(0,-.2,0);scene.add(floor);
 let loadedExpId=null,glbs=[],angle=0.45;

 function syncExpeditionProps(expId){
  if(loadedExpId===expId)return;
  for(const g of glbs){scene.remove(g.group);disposeGlbInstance(g);}
  glbs=[];loadedExpId=expId;
  const prof=getExpedition3dProfile(expId);
  scene.background=new T.Color(prof.theme.bg);
  ambient.color.setHex(prof.theme.hemi);
  lamp.color.setHex(prof.theme.lamp);
  floorMat.color.setHex(prof.theme.floor);
  const offsets=[[-3.4,0,-1.5],[0,0,1.6],[3.4,0,-1.5]];
  prof.glbs.forEach((assetId,i)=>{
   const spec=CANONICAL_ASSET_SPECS_V184[assetId];
   const maxD=Math.max(...spec.sizeM);
   const s=maxD>30?0.02:maxD>10?0.22:1;
   const inst=instantiateCanonicalGlb(T,assetId,{emissive:prof.theme.lamp,emissiveIntensity:.2,weathering:prof.hazard==='acid_rain'?'acid_etch':prof.hazard==='cryo_squall'?'cryo_frost':'none'});
   inst.group.position.set(...offsets[i%offsets.length]);
   inst.group.scale.set(s,s,s);
   scene.add(inst.group);
   glbs.push(inst);
  });
 }

 syncExpeditionProps(board.state.activeRun?.id??'E04');
 return {
  get glbAssetCount(){return glbs.length;},
  get loadedExpId(){return loadedExpId;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   angle+=0.005;
   const run=board.state.activeRun;
   if(run&&run.id!==loadedExpId)syncExpeditionProps(run.id);
   lamp.intensity=run&&!run.hazardMitigated&&run.hazard==='emp_storm'?14:36;
   camera.position.set(Math.sin(angle)*10.5,4.2,Math.cos(angle)*10.5);camera.lookAt(0,1.2,0);
   renderer.render(scene,camera);
  },
  dispose(){floor.geometry.dispose();floorMat.dispose();for(const g of glbs)disposeGlbInstance(g);renderer.dispose();}
 };
}

// Seamless Continuous 4-Phase Distress Mission 3D Stage (Signal -> Orbital Drop -> Complex -> Extraction) (V172/V190)
export function createDistressLoopView(T,canvas,loop){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,220);
 scene.background=new T.Color(0x071018);
 const ambient=new T.HemisphereLight(0x88c0dd,0x181c20,1.35);scene.add(ambient);
 const lamp=new T.PointLight(0xeef7ff,38,32);lamp.position.set(0,6,0);scene.add(lamp);
 const floorMat=new T.MeshStandardMaterial({color:0x2b3640,roughness:.86});
 const floor=new T.Mesh(new T.BoxGeometry(36,.4,36),floorMat);floor.position.set(0,-.2,0);scene.add(floor);
 const dropship=instantiateCanonicalGlb(T,'ud4l-cheyenne-hull',{emissive:0x1b3a2c,emissiveIntensity:.25});
 dropship.group.scale.set(0.35,0.35,0.35);scene.add(dropship.group);
 const turret=instantiateCanonicalGlb(T,'ua571c-sentry-gun',{emissive:0x22aa44,emissiveIntensity:.4,rigged:true});
 turret.group.position.set(-2.5,0,1.5);scene.add(turret.group);
 const queen=instantiateCanonicalGlb(T,'queen-xx121',{emissive:0x224418,emissiveIntensity:.35,weathering:'acid_etch',rigged:true});
 queen.group.scale.set(0.6,0.6,0.6);queen.group.position.set(3.2,0,4.5);scene.add(queen.group);
 const glbs=[dropship,turret,queen];
 let a=0.35,elapsed=0;
 return {
  get glbAssetCount(){return glbs.length;},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   a+=0.005;elapsed+=0.016;
   const s=loop.state;
   const dropY=s.phase==='signal_received'?8:s.phase==='orbital_drop'?Math.max(1.5,s.altitudeM/45):s.phase==='debrief_complete'?6:0;
   dropship.group.position.set(0,dropY,-6);
   turret.group.visible=s.phase==='complex_exploration'||s.phase==='pressure_extraction';
   queen.group.visible=s.phase==='complex_exploration'||s.phase==='pressure_extraction';
   stepGlbProceduralAnimation(turret,elapsed,'turret_sweep');
   stepGlbProceduralAnimation(queen,elapsed,'xeno_climb');
   lamp.color.setHex(s.phase==='pressure_extraction'?0xff4422:s.phase==='signal_received'?0x66ffaa:0xeef7ff);
   camera.position.set(Math.sin(a)*13,5.2,Math.cos(a)*13);camera.lookAt(0,1.8,-1);
   renderer.render(scene,camera);
  },
  dispose(){floor.geometry.dispose();floorMat.dispose();for(const g of glbs)disposeGlbInstance(g);renderer.dispose();}
 };
}


