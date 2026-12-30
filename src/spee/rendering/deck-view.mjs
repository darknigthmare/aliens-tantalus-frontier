import {roomLighting} from '../core/compartments.mjs';
import {createDeckSession} from './deck-session.mjs';
import {instantiateCanonicalGlb,disposeGlbInstance} from './glb-loader.mjs';
export function createDeckView(T,canvas,session=createDeckSession(),mission=null){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,100);
 scene.background=new T.Color(0x101820);const ambient=new T.HemisphereLight(0xb9d7ef,0x35312b,2);scene.add(ambient);
 const light=new T.PointLight(0xffffff,35,20);light.position.set(0,2.7,-5);scene.add(light);
 const light2=new T.PointLight(0xffffff,35,20);light2.position.set(0,2.7,5);scene.add(light2);
 const mat=new T.MeshStandardMaterial({color:0x68777c,roughness:.8}),doorMat=new T.MeshStandardMaterial({color:0x9b713c});const meshes=[];
 function rebuild(){for(const m of meshes){scene.remove(m);m.geometry.dispose();}meshes.length=0;for(const b of session.deck.obstacles){if(b.id==='door')continue;const m=new T.Mesh(new T.BoxGeometry(...b.max.map((v,i)=>v-b.min[i])),b.id==='door'?doorMat:mat);m.position.set(...b.max.map((v,i)=>(v+b.min[i])/2));scene.add(m);meshes.push(m);}}
 rebuild();
 const panels=[-1,1].map(side=>{const mesh=new T.Mesh(new T.BoxGeometry(1,3,.3),doorMat);scene.add(mesh);return {side,mesh};});
 const indicator=new T.Mesh(new T.BoxGeometry(.2,.15,.08),new T.MeshStandardMaterial({color:0xaa3333,emissive:0xaa3333,emissiveIntensity:.7}));indicator.position.set(1.15,2.6,-.2);scene.add(indicator);
 const avatar=new T.Mesh(new T.CapsuleGeometry(.3,1.1,4,8),new T.MeshStandardMaterial({color:0x465b42}));scene.add(avatar);
 const markers=[];
 if(mission){
  for(const [z,color,kind] of [[3,0x55bbff,'survey'],[7,0xcc7755,'contact'],[-5,0x55cc88,'extract']]){
   const geometry=kind==='contact'?new T.CapsuleGeometry(.35,1.2,4,8):kind==='survey'?new T.BoxGeometry(.6,1,.4):new T.RingGeometry(.65,.85,32);
   const material=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.3,side:T.DoubleSide});
   const mesh=new T.Mesh(geometry,material);mesh.position.set(kind==='survey'?.9:0,kind==='contact'?1:kind==='survey'?.5:.03,z);if(kind==='extract')mesh.rotation.x=-Math.PI/2;scene.add(mesh);markers.push({mesh,kind});
  }
 }
 let network=session.power;
 function refreshLighting(){network=session.power;const modes=['aft','fore'].map(id=>roomLighting(network,id));ambient.intensity=modes.every(m=>m==='normal')?2:modes.every(m=>m==='dark')?.02:.15;for(const [i,lamp] of [light,light2].entries()){const mode=modes[i];lamp.color.setHex(mode==='emergency'?0xff3322:0xffffff);lamp.intensity=mode==='normal'?35:mode==='emergency'?12:0;}}
 function setLighting(mode){if(!['normal','emergency','dark'].includes(mode))throw Error('Invalid lighting');session.setLighting(mode);refreshLighting();}
 refreshLighting();
 return {session,get lighting(){const a=roomLighting(network,'aft'),b=roomLighting(network,'fore');return a===b?a:'mixed';},get power(){return structuredClone(network);},setLighting,setSectorPower(id,on){session.setSectorPower(id,on);refreshLighting();},toggleDoor(){session.toggleDoor();},resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},render(){const s=session.state,p=session.camera();const doorVisual=s.doorPosition??Number(s.open);for(const {side,mesh} of panels)mesh.position.set(side*(.5+doorVisual),1.5,0);indicator.material.color.setHex(s.open?0x33aa66:0xaa3333);indicator.material.emissive.copy(indicator.material.color);camera.position.set(...p.position);camera.lookAt(...p.target);const height=({standing:1.8,crouched:1.2,prone:.65}[s.posture]??1.8);avatar.scale.set(1,height/1.7,1);avatar.position.set(s.marine.x,s.marine.y+height/2,s.marine.z);avatar.rotation.y=s.marine.yaw;avatar.visible=s.mode==='tps';if(mission){const w=mission.operation.world;for(const {mesh,kind} of markers){mesh.visible=w.phase==='surface'&&(kind==='contact'?w.contact.health>0:kind==='survey'?w.mission.objectives[0].status==='pending':true);}}renderer.render(scene,camera);},dispose(){for(const {mesh} of panels)mesh.geometry.dispose();indicator.geometry.dispose();indicator.material.dispose();for(const {mesh} of markers){mesh.geometry.dispose();mesh.material.dispose();}for(const m of meshes)m.geometry.dispose();avatar.geometry.dispose();avatar.material.dispose();mat.dispose();doorMat.dispose();renderer.dispose();}};
}

// 3D browser view for 6-sector Silent Colony (V163/V170/V175/V180) with real decoded binary GLB 2.0 props.
export function createSixSectorDeckView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,120);
 scene.background=new T.Color(0x090f14);
 const ambient=new T.HemisphereLight(0x88b4c8,0x1d1f21,1.2);scene.add(ambient);
 const sectorCenters=[['S1',0,-14],['S2',-5.5,-5],['S3',5.5,-5],['S4',-5.5,5],['S5',5.5,5],['S6',0,14]];
 const sectorLights=sectorCenters.map(([id,x,z])=>{const l=new T.PointLight(0xffffff,30,18);l.position.set(x,2.65,z);scene.add(l);return {id,light:l};});
 const torchLight=T.SpotLight?new T.SpotLight(0xfff0cc,0,22,Math.PI/5,0.45):new T.PointLight(0xfff0cc,0,16);
 scene.add(torchLight);
 if(torchLight.target)scene.add(torchLight.target);
 const wallMat=new T.MeshStandardMaterial({color:0x586870,roughness:.85});
 const ductMat=new T.MeshStandardMaterial({color:0x3f4e52,roughness:.7});
 const staticMeshes=[];
 for(const b of session.deck.obstacles){
  if(b.id.startsWith('door:'))continue;
  const m=new T.Mesh(new T.BoxGeometry(...b.max.map((v,i)=>v-b.min[i])),b.id.includes('duct')?ductMat:wallMat);
  m.position.set(...b.max.map((v,i)=>(v+b.min[i])/2));
  scene.add(m);staticMeshes.push(m);
 }
 // Ceiling vent hatch markers showing Adaptive Stalker Isolation-style vent reroute path (V175/V184)
 const ventHatchMat=new T.MeshStandardMaterial({color:0x2a3338,emissive:0xaa4411,emissiveIntensity:0});
 const ventHatches=[[-5,2.95,4.5],[-5,2.95,-9.5],[5.5,2.95,5]].map(([vx,vy,vz])=>{
  const m=new T.Mesh(new T.BoxGeometry(1.1,0.14,1.1),ventHatchMat);m.position.set(vx,vy,vz);scene.add(m);return m;
 });
 // 3D M314 Motion Tracker diegetic blip ring (pulses ONLY for moving contacts + false positives — V170)
 const trackerBlipMat=new T.MeshStandardMaterial({color:0x44ff99,emissive:0x22dd77,emissiveIntensity:.85});
 const trackerBlips=[0,1,2,3].map(()=>{
  const m=new T.Mesh(new T.SphereGeometry(.14,8,8),trackerBlipMat);m.visible=false;scene.add(m);return m;
 });
 const doorSpecs=[
  ['airlock-north-outer','airlock-north',-5,-10,2,3,.3],
  ['admin-habitat','admin-habitat',0,-5,.3,3,2],
  ['admin-service','admin-service',-5,0,2,3,.3],
  ['habitat-research','habitat-research',5,0,2,3,.3],
  ['service-research','service-research',0,5,.3,3,2],
  ['extract-west','extract-west',-5,10,2,3,.3],
  ['extract-east','extract-east',5,10,2,3,.3]
 ];
 const doorMeshes=doorSpecs.map(([portalId,doorId,x,z,w,h,d])=>{
  const material=new T.MeshStandardMaterial({color:0x9b713c,emissive:0x331111,emissiveIntensity:.35});
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
  mesh.position.set(x,h/2,z);scene.add(mesh);
  return {portalId,doorId,mesh,material,baseY:h/2};
 });
 // Real GLB 2.0 consoles, sentry guns, Working Joe, welder prop & ovomorph decoded from glb-builder.mjs
 const glbInstances=[];
 const terminalMeshes=session.terminals.map(t=>{
  const color=t.action==='extract'?0x44cc88:t.action==='survey'?0x55bbff:0xd8aa44;
  const glb=instantiateCanonicalGlb(T,'vesta6-crt-console',{emissive:color,emissiveIntensity:.35});
  glb.group.position.set(t.x,0,t.z);
  scene.add(glb.group);glbInstances.push(glb);
  return {id:t.id,glb};
 });
 const ovomorphGlb=instantiateCanonicalGlb(T,'ovomorph-egg',{emissive:0x224418,emissiveIntensity:.25,weathering:'acid_etch'});
 ovomorphGlb.group.position.set(7.6,0,7.8);scene.add(ovomorphGlb.group);glbInstances.push(ovomorphGlb);
 const joeGlb=instantiateCanonicalGlb(T,'working-joe-frame',{emissive:0x8a4b18,emissiveIntensity:.35});
 scene.add(joeGlb.group);glbInstances.push(joeGlb);
 const stalkerMesh=new T.Mesh(new T.CapsuleGeometry(.34,1.35,4,8),new T.MeshStandardMaterial({color:0x1b2226,emissive:0x662211,emissiveIntensity:.4}));
 scene.add(stalkerMesh);
 const enemyMeshes={
  'working-joe-s4':{mesh:joeGlb.group,mat:joeGlb.materials[0],yOffset:0,isGlb:true},
  'wy-merc-s3':{mesh:new T.Mesh(new T.CapsuleGeometry(.3,1.15,4,8),new T.MeshStandardMaterial({color:0x2b3640,emissive:0xb88628,emissiveIntensity:.35})),yOffset:.95,isGlb:false}
 };
 scene.add(enemyMeshes['wy-merc-s3'].mesh);
 const turretSlots=[0,1].map(()=>{
  const glb=instantiateCanonicalGlb(T,'ua571c-sentry-gun',{emissive:0x22aa44,emissiveIntensity:.45});
  glb.group.visible=false;scene.add(glb.group);glbInstances.push(glb);
  return {mesh:glb.group,mat:glb.materials[0]};
 });
 const squadMeshes={
  lindholm:new T.Mesh(new T.CapsuleGeometry(.28,1.1,4,8),new T.MeshStandardMaterial({color:0x4a6646,emissive:0x1b3a1d,emissiveIntensity:.35})),
  zielinski:new T.Mesh(new T.CapsuleGeometry(.28,1.1,4,8),new T.MeshStandardMaterial({color:0x666a4d,emissive:0x2b321d,emissiveIntensity:.35})),
  alden3:new T.Mesh(new T.CapsuleGeometry(.28,1.1,4,8),new T.MeshStandardMaterial({color:0xcad6dc,emissive:0x336688,emissiveIntensity:.4}))
 };
 for(const m of Object.values(squadMeshes))scene.add(m);
 const avatar=new T.Mesh(new T.CapsuleGeometry(.3,1.1,4,8),new T.MeshStandardMaterial({color:0x465b42}));
 scene.add(avatar);
 function refreshLighting(){
  const s=session.state,modes=Object.values(s.lighting);
  const empDim=s.environment.kind==='emp_storm'?0.55:1;
  ambient.intensity=(modes.every(m=>m==='normal')?1.3:modes.every(m=>m==='dark')?.03:.18)*empDim;
  for(const {id,light} of sectorLights){
   const mode=s.lighting[id];
   light.color.setHex(mode==='emergency'?0xff3322:0xeef7ff);
   light.intensity=(mode==='normal'?30:mode==='emergency'?10:0)*empDim;
  }
 }
 refreshLighting();
 return {
  session,
  get glbAssetCount(){return glbInstances.length;},
  get lighting(){const vals=Object.values(session.state.lighting);return vals.every(v=>v===vals[0])?vals[0]:'mixed';},
  get power(){return session.power;},
  setLighting(mode){session.setLighting(mode);refreshLighting();},
  setSectorPower(id,on){session.setSectorPower(id,on);refreshLighting();},
  toggleDoor(){return session.toggleNearbyDoor();},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   refreshLighting();
   const s=session.state,p=session.camera();
   camera.position.set(...p.position);camera.lookAt(...p.target);
   torchLight.position.set(...p.position);
   if(torchLight.target){torchLight.target.position.set(...p.target);torchLight.target.updateMatrixWorld?.();}
   torchLight.intensity=s.gear.torchOn&&s.gear.torchBattery>0?(s.gear.torchBattery<15||s.environment.empInterference>=0.5?18:45):0;
   const ventActive=s.stalker.mode.includes('vent')||Boolean(s.stalkerRoute?.usedVent);
   ventHatchMat.emissiveIntensity=ventActive?0.75:0.05;
   const movingContacts=s.tracker?.jammed?[]:(s.tracker?.contacts??[]);
   for(let i=0;i<trackerBlips.length;i++){
    const c=movingContacts[i],b=trackerBlips[i];
    b.visible=Boolean(c);
    if(c){
     const dist=Math.min(5,c.distanceM*0.25);
     b.position.set(s.marine.x+Math.sin(c.bearingRad)*dist,1.3,s.marine.z+Math.cos(c.bearingRad)*dist);
    }
   }
   const portalById=new Map(s.network.portals.map(pt=>[pt.id,pt]));
   for(const d of doorMeshes){
    const pt=portalById.get(d.portalId);
    const openPos=pt?.position??0;
    const welded=(s.gear.doorSeals[d.portalId]??0)>=25;
    d.mesh.position.y=d.baseY+openPos*2.6;
    d.material.color.setHex(welded?0xd97724:pt?.open?0x339966:0x8c6334);
    d.material.emissive.setHex(welded?0xaa4400:pt?.open?0x114422:0x331111);
   }
   for(const e of s.enemies){
    const entry=enemyMeshes[e.id];
    if(!entry)continue;
    entry.mesh.visible=e.hp>0;
    entry.mesh.position.set(e.position[0],entry.yOffset,e.position[2]);
    const mat=entry.isGlb?entry.mat:entry.mesh.material;
    mat.emissive.setHex(e.mode==='emp_stunned'?0x33aaff:e.archetype==='working_joe'?0x8a4b18:0xb88628);
   }
   for(let i=0;i<turretSlots.length;i++){
    const t=s.turrets[i],slot=turretSlots[i];
    slot.mesh.visible=Boolean(t);
    if(t){slot.mesh.position.set(t.position[0],0,t.position[2]);slot.mat.emissive.setHex(t.disrupted?0xaa3322:0x22aa44);}
   }
   for(const [id,mesh] of Object.entries(squadMeshes)){
    const pos=s.squadPositions?.[id];
    mesh.visible=Boolean(pos);
    if(pos)mesh.position.set(pos[0],.92,pos[2]);
   }
   const height=({standing:1.8,crouched:1.2,prone:.65}[s.posture]??1.8);
   avatar.scale.set(1,height/1.7,1);
   avatar.position.set(s.marine.x,s.marine.y+height/2,s.marine.z);
   avatar.rotation.y=s.marine.yaw;
   avatar.visible=s.mode==='tps';
   const hiddenInVent=s.stalker.mode.includes('vent')||session.operation.world.contact.health<=0;
   stalkerMesh.visible=!hiddenInVent;
   stalkerMesh.position.set(s.stalkerPos[0],1,s.stalkerPos[2]);
   renderer.render(scene,camera);
  },
  dispose(){
   for(const m of staticMeshes)m.geometry.dispose();
   for(const m of ventHatches)m.geometry.dispose();
   for(const m of trackerBlips)m.geometry.dispose();
   ventHatchMat.dispose();trackerBlipMat.dispose();
   for(const d of doorMeshes){d.mesh.geometry.dispose();d.material.dispose();}
   for(const g of glbInstances)disposeGlbInstance(g);
   enemyMeshes['wy-merc-s3'].mesh.geometry.dispose();enemyMeshes['wy-merc-s3'].mesh.material.dispose();
   for(const m of Object.values(squadMeshes)){m.geometry.dispose();m.material.dispose();}
   stalkerMesh.geometry.dispose();stalkerMesh.material.dispose();
   avatar.geometry.dispose();avatar.material.dispose();
   wallMat.dispose();ductMat.dispose();renderer.dispose();
  }
 };
}

// 3D browser view for 4-deck modular USCM Hub VESTA-6 (V171/V180) using real GLB 2.0 stations, cryotube & MedPod.
export function createVesta6HubView(T,canvas,hub){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,80);
 const deckColors={A:0x10202b,B:0x142228,C:0x1e1d18,D:0x221512};
 const ambient=new T.HemisphereLight(0xaacbe0,0x22262a,1.5);scene.add(ambient);
 const lamp=new T.PointLight(0xffffff,38,24);lamp.position.set(0,2.8,0);scene.add(lamp);
 const roomMat=new T.MeshStandardMaterial({color:0x526570,roughness:.82});
 const shellMeshes=[
  new T.Mesh(new T.BoxGeometry(20,.4,20),roomMat),
  new T.Mesh(new T.BoxGeometry(20,.4,20),roomMat),
  new T.Mesh(new T.BoxGeometry(.4,3.4,20),roomMat),
  new T.Mesh(new T.BoxGeometry(.4,3.4,20),roomMat),
  new T.Mesh(new T.BoxGeometry(20,3.4,.4),roomMat),
  new T.Mesh(new T.BoxGeometry(20,3.4,.4),roomMat)
 ];
 const shellPos=[[0,-.2,0],[0,3.4,0],[-9.8,1.6,0],[9.8,1.6,0],[0,1.6,-9.8],[0,1.6,9.8]];
 shellMeshes.forEach((m,i)=>{m.position.set(...shellPos[i]);scene.add(m);});
 const elevatorMesh=new T.Mesh(new T.BoxGeometry(3.2,3.1,2.2),new T.MeshStandardMaterial({color:0x364a56,emissive:0x163242,emissiveIntensity:.4}));
 elevatorMesh.position.set(0,1.55,0);scene.add(elevatorMesh);
 const glbInstances=[];
 const stationMeshes=[0,1,2,3].map(i=>{
  const glb=instantiateCanonicalGlb(T,'vesta6-crt-console',{emissive:0x3377aa,emissiveIntensity:.45});
  glb.group.position.set(-5+i*3.3,0,5.5);scene.add(glb.group);glbInstances.push(glb);
  return {mesh:glb.group,mat:glb.materials[0]};
 });
 const cryoGlb=instantiateCanonicalGlb(T,'uscm-cryotube',{emissive:0x183444,emissiveIntensity:.25});
 cryoGlb.group.position.set(-6.5,0,-4.5);scene.add(cryoGlb.group);glbInstances.push(cryoGlb);
 const medGlb=instantiateCanonicalGlb(T,'medpod-720i',{emissive:0x224438,emissiveIntensity:.25});
 medGlb.group.position.set(6.5,0,-4.5);scene.add(medGlb.group);glbInstances.push(medGlb);
 let yaw=0;
 return {
  get glbAssetCount(){return glbInstances.length;},
  turn(delta){yaw+=delta;},
  move(forward,side,dt){hub.move((Math.sin(yaw)*forward+Math.cos(yaw)*side)*dt*4,(Math.cos(yaw)*forward-Math.sin(yaw)*side)*dt*4);},
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   const s=hub.state;
   scene.background=new T.Color(deckColors[s.deck]??0x101820);
   const lightMode=s.lighting[s.deck];
   lamp.color.setHex(lightMode==='emergency'?0xff3322:0xeef7ff);
   lamp.intensity=lightMode==='normal'?38:lightMode==='emergency'?12:0;
   for(let i=0;i<stationMeshes.length;i++){
    const st=s.stations[i];
    stationMeshes[i].mesh.visible=Boolean(st);
    const visited=st&&s.stationsVisited.includes(st);
    stationMeshes[i].mat.emissive.setHex(visited?0x22aa66:0x3377aa);
   }
   cryoGlb.group.visible=s.deck==='A'||s.deck==='B';
   medGlb.group.visible=s.deck==='B';
   camera.position.set(s.marine.x,1.65,s.marine.z);
   camera.lookAt(s.marine.x+Math.sin(yaw),1.6,s.marine.z+Math.cos(yaw));
   renderer.render(scene,camera);
  },
  dispose(){
   for(const m of shellMeshes)m.geometry.dispose();
   roomMat.dispose();
   elevatorMesh.geometry.dispose();elevatorMesh.material.dispose();
   for(const g of glbInstances)disposeGlbInstance(g);
   renderer.dispose();
  }
 };
}



