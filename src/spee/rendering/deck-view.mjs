import {createDeckNetwork,setCircuit,roomLighting} from '../core/compartments.mjs';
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
 let network=createDeckNetwork();
 function refreshLighting(){const modes=['aft','fore'].map(id=>roomLighting(network,id));ambient.intensity=modes.every(m=>m==='normal')?2:modes.every(m=>m==='dark')?.02:.15;for(const [i,lamp] of [light,light2].entries()){const mode=modes[i];lamp.color.setHex(mode==='emergency'?0xff3322:0xffffff);lamp.intensity=mode==='normal'?35:mode==='emergency'?12:0;}}
 function setLighting(mode){if(!['normal','emergency','dark'].includes(mode))throw Error('Invalid lighting');network={...network,emergency:mode!=='dark',circuits:{a:mode==='normal',b:mode==='normal'}};refreshLighting();}
 return {session,get lighting(){const a=roomLighting(network,'aft'),b=roomLighting(network,'fore');return a===b?a:'mixed';},get power(){return structuredClone(network);},setLighting,setSectorPower(id,on){network=setCircuit(network,id,on);refreshLighting();},toggleDoor(){session.toggleDoor();},resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},render(){const s=session.state,p=session.camera();const doorVisual=s.doorPosition??Number(s.open);for(const {side,mesh} of panels)mesh.position.set(side*(.5+doorVisual),1.5,0);indicator.material.color.setHex(s.open?0x33aa66:0xaa3333);indicator.material.emissive.copy(indicator.material.color);camera.position.set(...p.position);camera.lookAt(...p.target);const height=({standing:1.8,crouched:1.2,prone:.65}[s.posture]??1.8);avatar.scale.set(1,height/1.7,1);avatar.position.set(s.marine.x,s.marine.y+height/2,s.marine.z);avatar.rotation.y=s.marine.yaw;avatar.visible=s.mode==='tps';if(mission){const w=mission.operation.world;for(const {mesh,kind} of markers){mesh.visible=w.phase==='surface'&&(kind==='contact'?w.contact.health>0:kind==='survey'?w.mission.objectives[0].status==='pending':true);}}renderer.render(scene,camera);},dispose(){for(const {mesh} of panels)mesh.geometry.dispose();indicator.geometry.dispose();indicator.material.dispose();for(const {mesh} of markers){mesh.geometry.dispose();mesh.material.dispose();}for(const m of meshes)m.geometry.dispose();avatar.geometry.dispose();avatar.material.dispose();mat.dispose();doorMat.dispose();renderer.dispose();}};
}
