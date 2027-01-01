// The forward seat uses the existing UD-4L model, in its measured frame.
// Depth precision for these metres is independent of the range to a moon.
import {makeYardSet,buildMotor} from './motor-forms.mjs';
import {buildCockpit} from './approach-view.mjs';
import {buildVesta,clear} from './orbit-view.mjs';
import {createGasPlumes} from './orbital-plumes.mjs';
import {flightLens} from './dropship-dash.mjs';
import {createOrbitalTubes} from './orbital-tubes.mjs';
import {dropshipCockpitFrame} from './dropship-flight-view.mjs';
import {transitCradle,createTransitDrive} from './transit-drive.mjs';
import {add,mul,bound,wrap,attitude} from '../game/orbital-mechanics.mjs';
import {BERTH} from '../game/carrier-route.mjs';

const PI=Math.PI;
function makeExhaust(K,scene,ship){
 const {T,keep,mesh}=K,ports=[];
 const material=keep(new T.MeshBasicMaterial({color:0x84b7ff,transparent:true,opacity:.36,blending:T.AdditiveBlending,depthWrite:false}));
 const geo=keep(new T.ConeGeometry(1,1,16).translate(0,.5,0).rotateX(-PI/2));
 for(const side of [-1,1])for(const [x,y,z,w] of [[1.455,5.95,-5.22,.47],[2.925,4.53,1.22,.29]]){
  const object=mesh(ship,geo,material,x*side,y,z);
  object.castShadow=object.receiveShadow=false;ports.push({object,w,side});
 }
 const gas=createGasPlumes(T,scene,1),p=new T.Vector3(),v=new T.Vector3();
 function update(cam,clock,amount,air,carrier,push){
  const on=gas.begin(cam,clock);
  material.color.set(air.heating>.24?0xff8024:0x8ac7ff);
  material.opacity=(on?.22:.49)*Math.min(1,amount*7);
  for(const {object,w,side} of ports){
   object.visible=ship.visible&&amount>.024;
   if(!object.visible)continue;
   object.scale.set(w,w,w*(1.7+amount*6));object.getWorldPosition(p);
   v.set(side*.012,-.026,-1).transformDirection(ship.matrixWorld);
   if(on)gas.send(p,v,w*1.72,w*(3+15*amount),air.heating>.24?0xff7626:0x6dafff,.17+amount,false,side+2);
  }
  if(carrier.visible&&on)gas.nozzles(carrier.userData.eng,push,0x5386ff,21);
  if(on)gas.end();
 }
 return {update,volumeLevel:gas.volumeLevel,dispose:gas.dispose};
}
export function createFlightDeck(T,sim,options={}){
 const K=makeYardSet(T),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.022,18000);
 scene.name='near-flight';scene.add(camera);
 const ambient=new T.HemisphereLight(0xc5d5ff,0x898077,.48),lamp=new T.DirectionalLight(0xffefd7,3.55);
 const fill=new T.DirectionalLight(0x6399c1,.42);fill.position.set(-7,-3,-9);
 scene.add(ambient,lamp,lamp.target,fill);
 const s=sim.s,ship=buildMotor(K,sim.spec,null,options.paint),pilot=K.node(scene,'ud4l-flight-deck');
 const carrier=buildVesta(T),exhaust=makeExhaust(K,scene,ship.root);
 scene.add(ship.root,carrier);
 const eye=dropshipCockpitFrame().eye,cab=buildCockpit(T);cab.position.set(...eye);cab.rotation.y=PI;pilot.add(cab);
 const screens=createOrbitalTubes(K,sim,pilot,eye,options);
 const outside=new T.Color(0x6399c1),dusk=new T.Color(0xaddcff),under=new T.Color(0x739ab0);
 const axesForTransfer=transitCradle(T),drive=createTransitDrive(T,carrier);
 const cameraLocal=new T.Quaternion(),orientation=new T.Quaternion(),cameraAngles=new T.Euler(0,0,0,'YXZ');
 const temp=new T.Matrix4(),v=()=>new T.Vector3(),offset=v(),anchor=v(),direction=v(),target=v(),basis=[v(),v(),v()];
 const placeAxes=(g,axes)=>{
  temp.makeBasis(basis[0].copy(axes.x),basis[1].copy(axes.y),basis[2].copy(axes.z));
  g.quaternion.setFromRotationMatrix(temp);
 };
 let stopped=false;
 function prepare(f,{lookYaw=0,lookPitch=0,zoom=1,fov=74,clock=0,dt=.016}={}){
  if(stopped)return;
  const cockpit=s.camera===1&&!f.traveling,ground=!f.airborne;
  const stowed=f.moored||s.mode==='undock'||s.mode==='dock';
  const display=stowed&&!cockpit,travel=f.traveling;
  const axes=travel?axesForTransfer(f,s.plan):f.carrier?.axes;
  const far=travel?0:f.carrier?.rangeM??Infinity;
  const beside=s.camera===2,aspect=f.camera.aspect;
  const matrix=axes?temp.makeBasis(basis[0].copy(axes.x),basis[1].copy(axes.y),basis[2].copy(axes.z)):null;
  if(travel||ground)anchor.set(0,0,0);else anchor.copy(f.carrier.vector);
  const tilt=travel?0:f.pitch,heading=travel?Math.atan2(axes.z.x,axes.z.z):f.yaw;
  const shake=(!f.calm&&f.air.turbulence||0)*.0075;
  let yaw=heading,pitch=tilt,roll=-s.roll*.64,angle=62;
  if(display){
   // Eye, carrier and launch point share a local metre-scale frame.
   const widening=Math.max(.94,1.42/Math.max(.4,aspect));
   if(travel&&s.camera===1)offset.set(1,46,-215).multiplyScalar(widening);
   else offset.set(beside?-137:136,beside?118:48,beside?185:-143).multiplyScalar(widening);
   if(travel){
    const view=attitude(mul(offset,-1));
    cameraAngles.set(view.pitch-.058,PI+view.yaw,0,'YXZ');
    cameraLocal.setFromRotationMatrix(matrix).multiply(orientation.setFromEuler(cameraAngles));
   }
   offset.applyMatrix4(matrix).add(anchor);
   const p=1-(s.mode==='dock'?1-s.plan.elapsed/s.plan.durationS:s.mode==='undock'?s.plan.elapsed/s.plan.durationS:0);
   if(p<1)offset.lerp(target.set(8,10,-29).applyMatrix4(matrix),1-p);
   direction.copy(anchor).multiplyScalar(p).sub(offset);
   const face=attitude(direction);
   yaw=face.yaw;pitch=face.pitch-.058;roll=0;angle=55;
  }else if(cockpit){
   offset.set(...eye).applyEuler(cameraAngles.set(-tilt,heading,s.roll,'YXZ'));
   angle=bound(fov+13,77,102);pitch-=.155;roll=-s.roll;
  }else{
   const range=beside?39:28;
   const lift=beside?18:9.1;
   const widen=Math.max(1,1.16/Math.max(.45,aspect));
   const a=beside?-.98:0;
   offset.set(Math.sin(a)*range,lift,-Math.cos(a)*range).multiplyScalar(widen);
   offset.applyEuler(new T.Euler(-Math.min(.066,s.pitch),s.yaw,0,'YXZ'));
   if(beside){
    const face=attitude(mul(offset,-1));yaw=face.yaw;pitch=face.pitch+.09;
   }else pitch-=.055;
   offset.y=Math.max(2.4-f.heightM,offset.y);
  }
  let pitchLook=bound(pitch+lookPitch+shake*Math.sin(clock*31),-1.566,1.566);
  let yawLook=wrap(yaw+lookYaw+shake*Math.sin(clock*22));
  roll+=shake*Math.cos(clock*17);
  if(cockpit){
   // A selected tube is fixed in the cabin, including during a bank.
   // In free look the head follows the same axes as the seat.
   const lens=sim.flightDeck.active?flightLens(sim.flightDeck,aspect):null;
   const localPitch=lens?.pitch??(lookPitch-.155+shake*Math.sin(clock*31));
   const localYaw=lens?.yaw??(lookYaw+shake*Math.sin(clock*22));
   cameraLocal.setFromEuler(cameraAngles.set(-tilt,heading,s.roll,'YXZ'));
   cameraLocal.multiply(orientation.setFromEuler(cameraAngles.set(localPitch,PI+localYaw,lens?0:shake*Math.cos(clock*17),'YXZ')));
   cameraAngles.setFromQuaternion(cameraLocal,'YXZ');
   pitchLook=cameraAngles.x;yawLook=wrap(cameraAngles.y-PI);roll=cameraAngles.z;
   if(lens){zoom=1;angle=lens.fov;}
  }else if(travel){
   // During a transfer 'up' follows the hull. The tangent at the nearest
   // body can turn by half a revolution when the reference body changes.
   cameraAngles.set(lookPitch,lookYaw,0,'YXZ');
   cameraLocal.multiply(orientation.setFromEuler(cameraAngles));
   cameraAngles.setFromQuaternion(cameraLocal,'YXZ');
   pitchLook=cameraAngles.x;yawLook=wrap(cameraAngles.y-PI);roll=cameraAngles.z;
  }
  f.eyeOffset=ground?anchor:offset;f.viewYaw=yawLook;f.viewPitch=pitchLook;f.viewRoll=roll;
  f.viewFov=bound(angle/Math.max(.5,zoom),12,126);
  camera.position.set(0,0,0);camera.rotation.set(pitchLook,PI+yawLook,roll,'YXZ');
  camera.fov=f.viewFov;camera.aspect=aspect;
  camera.near=cockpit?.019:.35;camera.far=18000;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  carrier.visible=far<17400;
  if(carrier.visible){
   carrier.position.copy(anchor).sub(offset);placeAxes(carrier,axes);
   carrier.userData.drum.rotation.z=(clock*.12)%(2*PI);
   for(const e of carrier.userData.eng)e.material.emissiveIntensity=travel?5.5:1.55;
  }
  drive.update(f,s.plan);
  ship.root.visible=!cockpit;pilot.visible=cockpit;
  const current=ship.root.visible?ship.root:pilot;
  if(ship.root.visible)ship.update(s.main,dt,clock,{turntable:true,wing:display?.13:1});
  if(travel)placeAxes(current,axes);else current.rotation.set(-tilt,heading,s.roll,'YXZ');
  current.position.copy(offset).negate();
  if(travel)current.position.add(globalOffset(axes,BERTH));
  if(pilot.visible){f.spec=sim.spec;screens?.update(f,clock);}
  scene.updateMatrixWorld(true);
  exhaust.update(camera,clock,s.main.burn,f.air,carrier,travel?.88:0);
 }
 function light(f,key){
  const dir=f.sun;
  lamp.color.copy(key.color);
  const facing=bound(f.sunVisible??((dir.y+.08)*4),0,1);
  lamp.intensity=Math.min(5.1,key.intensity*facing);
  // A soft contribution from the dark sky and the landing lights on
  // nearby terrain. Keep the scene in shadow without lifting deep space.
  const night=(1-facing)*(1-bound(f.heightM/4500,0,1));
  const bounce=night*(f.lights?1:0)*bound(1-f.heightM/110,0,1);
  ambient.intensity=.18+.49*facing+(f.traveling?.31:0)+.29*night+.11*bounce;
  fill.intensity=f.mode==='fold'?2.4:f.traveling?.88:.42+1.23*night;
  fill.color.copy(outside).lerp(dusk,night);
  fill.position.set(-7,-3,-9);
  if(night)fill.position.lerp(direction.set(-4,5,1.3).applyQuaternion(ship.root.quaternion).normalize().multiplyScalar(12),night);
  ambient.groundColor.set(f.body.id==='earth'?0x497eac:0x897262).lerp(under,bounce);
  lamp.position.copy(dir).multiplyScalar(260);
  if(scene.environment!==f.environment)scene.environment=f.environment??null;
  scene.environmentIntensity=.38;
 }
 function dispose(){
  stopped=true;drive.dispose();exhaust.dispose();clear(carrier);K.drop();
  const materials=new Set();
  carrier.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)materials.add(o.material);});
  for(const m of materials)m.dispose();
  for(const l of [lamp,ambient,fill])l.dispose();
  scene.clear();
 }
 return {scene,camera,prepare,light,dispose,volumeLevel:exhaust.volumeLevel,ship,carrier,pilot,drive,screens,eye,
  pick:(x,y)=>screens?.dash.pick(camera,x,y)??null};
}
function globalOffset(axes,p){return add(add(mul(axes.x,p.x),axes.y,p.y),axes.z,p.z);}
