import {roomLighting} from '../core/compartments.mjs';
import {createDeckSession} from './deck-session.mjs';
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

// 3D browser view for 6-sector Silent Colony (V163/V170/V175): S1..S6, prone duct S1<->S4, 7 doors, torch, terminals & adaptive Stalker.
export function createSixSectorDeckView(T,canvas,session){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,120);
 scene.background=new T.Color(0x090f14);
 const ambient=new T.HemisphereLight(0x88b4c8,0x1d1f21,1.2);scene.add(ambient);
 const sectorCenters=[['S1',0,-14],['S2',-5.5,-5],['S3',5.5,-5],['S4',-5.5,5],['S5',5.5,5],['S6',0,14]];
 const sectorLights=sectorCenters.map(([id,x,z])=>{const l=new T.PointLight(0xffffff,30,18);l.position.set(x,2.65,z);scene.add(l);return {id,light:l};});
 const torchLight=new T.PointLight(0xfff0cc,0,16);scene.add(torchLight);
 const wallMat=new T.MeshStandardMaterial({color:0x586870,roughness:.85});
 const ductMat=new T.MeshStandardMaterial({color:0x3f4e52,roughness:.7});
 const staticMeshes=[];
 for(const b of session.deck.obstacles){
  if(b.id.startsWith('door:'))continue;
  const m=new T.Mesh(new T.BoxGeometry(...b.max.map((v,i)=>v-b.min[i])),b.id.includes('duct')?ductMat:wallMat);
  m.position.set(...b.max.map((v,i)=>(v+b.min[i])/2));
  scene.add(m);staticMeshes.push(m);
 }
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
 const terminalMeshes=session.terminals.map(t=>{
  const color=t.action==='extract'?0x44cc88:t.action==='survey'?0x55bbff:0xd8aa44;
  const material=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.45});
  const mesh=new T.Mesh(new T.BoxGeometry(.55,1.1,.4),material);
  mesh.position.set(t.x,.55,t.z);scene.add(mesh);
  return {id:t.id,mesh,material};
 });
 const stalkerMesh=new T.Mesh(new T.CapsuleGeometry(.34,1.35,4,8),new T.MeshStandardMaterial({color:0x1b2226,emissive:0x662211,emissiveIntensity:.4}));
 scene.add(stalkerMesh);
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
   torchLight.intensity=s.gear.torchOn&&s.gear.torchBattery>0?(s.gear.torchBattery<15||s.environment.empInterference>=0.5?14:32):0;
   const portalById=new Map(s.network.portals.map(pt=>[pt.id,pt]));
   for(const d of doorMeshes){
    const pt=portalById.get(d.portalId);
    const openPos=pt?.position??0;
    const welded=(s.gear.doorSeals[d.portalId]??0)>=25;
    d.mesh.position.y=d.baseY+openPos*2.6;
    d.material.color.setHex(welded?0xd97724:pt?.open?0x339966:0x8c6334);
    d.material.emissive.setHex(welded?0xaa4400:pt?.open?0x114422:0x331111);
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
   for(const d of doorMeshes){d.mesh.geometry.dispose();d.material.dispose();}
   for(const t of terminalMeshes){t.mesh.geometry.dispose();t.material.dispose();}
   stalkerMesh.geometry.dispose();stalkerMesh.material.dispose();
   avatar.geometry.dispose();avatar.material.dispose();
   wallMat.dispose();ductMat.dispose();renderer.dispose();
  }
 };
}

