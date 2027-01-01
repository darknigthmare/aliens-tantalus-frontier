// The site, sky and cockpit share a single floating origin. Build stations
// only after the player boards. Their instruments read the live site.
import {buildInterior} from './vehicle-interior.mjs';
import {createBridge} from './patrol-instruments.mjs';
import {attachBoardingSkin,testRestraint} from './patrol-boarding.mjs';
import {driverLens} from './apc-dashboard.mjs';
import {postLens} from './apc-command-display.mjs';
import {clamp} from '../game/patrol-chart.mjs';
import {PLANET_SWITCHES} from '../game/planet-cabin-stations.mjs';

function createTransport(K,site,lang){
 const state=site.state,c=site.cabin;
 const bay={...site.motors.door('ship'),id:'UD-4L'};
 const car=()=>site.motors.present()?{...state.apc,id:'M577'}:bay;
 const s=Object.create(state,{
  effects:{value:{}},drones:{value:[]},radio:{get:()=>state.commandPost?.history.map(h=>({key:h.kind}))??[]},
  order:{get:()=>state.crew.find(m=>m.dest)?.order??'hold'}
 });
 const chart={get pads(){const v=car();return v===bay?[bay]:[bay,v];},get probes(){return state.survey.beacons;}};
 return createBridge(K,{s,spec:c.spec,deck:c.deck,cargo:site.cargo,boarding:c.boarding,chart,destination:car},'main',{lang});
}
function seats(K,interior,c){
 const pad=K.metal(0x232521),leg=K.metal(0x747f7c);
 for(const t of c.deck.cabs.apc.seats.slice(3)){
  K.box(interior,pad,.46,.12,.58,t.x,.94,t.z);
  if(t.yaw)K.box(interior,pad,.105,.69,.57,t.x+Math.sign(t.x)*.225,1.31,t.z);
  else K.box(interior,pad,.57,.69,.105,t.x,1.31,t.z-.225);
  K.box(interior,leg,.24,.31,.16,t.x,.72,t.z);
 }
}
export function createPlanetCabinView(K,scene,root,site,{renderer,quality,lang,main,apc,stores}){
 const c=site.cabin;if(!c)return null;
 const {T}=K,s=site.state,skin=attachBoardingSkin(K,main.root);
 if(apc)apc.root.userData.outside=true;
 let ship=null,car=null,current=null,camera=null;
 const angles=new T.Euler(0,0,0,'YXZ'),q0=new T.Quaternion(),offset=new T.Quaternion();
 const lensPoint=new T.Vector3(),lensQ=new T.Quaternion(),forward=new T.Vector3();
 // Helmet sources are tangent-local. The reversing lens already uses the
 // interior's matrixWorld. Transform each camera once, then restore it.
 function relay(position,draw,cam){
  if(cam?.name!=='apc-helmet-optics')return draw();
  lensPoint.copy(position);lensQ.copy(cam.quaternion);
  try{
   cam.position.applyMatrix4(root.matrixWorld);
   cam.quaternion.premultiply(q0.setFromRotationMatrix(root.matrixWorld));cam.updateMatrixWorld(true);
   return draw();
  }finally{
   cam.position.copy(lensPoint);cam.quaternion.copy(lensQ);cam.updateMatrixWorld(true);
  }
 }
 function begin(){
  current=c.active?c.unit():null;
  if(current==='main'&&!ship){
   ship=createTransport(K,site,lang);ship.root.name='ud4l-site-bridge';root.add(ship.root);
  }
  if(current==='apc'&&!car){
   car=buildInterior(T,{renderer,scene,quality,station:true,kitCount:site.apc.kits,
    transmitter:id=>root.getObjectByName('team-member-'+id),withCameraLighting:relay});
   car.group.name='m577-site-interior';seats(K,car.group,c);root.add(car.group);
  }
  if(ship)ship.root.visible=current==='main';
  if(car)car.group.visible=current==='apc';
  skin.update(current==='main',apc?.root,current==='main'?s.player.local:null,
   s.transfer?.unit==='main'&&s.transfer.kind!=='seat',s.main.door);
  if(current==='main'){
   ship.update(s.main,s.time);testRestraint(stores,c.boarding);return ship.root;
  }
  if(current==='apc'){
   apc.root.visible=false;return car.group;
  }
  camera=null;return null;
 }
 function instruments(f,dt){
  if(!current)return;
  camera=f.camera;
  const k=c.station,local=s.player.local;
  if(current==='apc'){
   const post=c.stations.read(),drive=c.stations.driver.read();
   drive.siteDeck=true;drive.heading=(360-drive.heading)%360;
   const feeds={vehicle:s.apc,site:site.chart.site,mates:s.crew,target:drive.target,contacts:post.contacts,time:s.time,
    post,tracks:post.crew,drive,atWheel:k==='driver',lang:lang(),mission:{hazard:s.apc.systems.sensors<34?'emp':''}};
   car.update(dt,feeds,k==='command'?'command':'drive',[camera,apc.root]);
   car.group.updateMatrixWorld(true);
  }
  const lens=k==='driver'?driverLens(camera.aspect,79):k==='command'?postLens(c.stations.post.state,local,camera.aspect):null;
  const mount=current==='apc'?car.group:ship.root;
  const pitch=(lens?.pitch??(k==='copilot'?-.5:0))+(lens?.zoom?0:c.pitch);
  const yaw=(lens?.yaw??local.yaw)+(lens?.zoom||k==='cabin'?0:c.ride.yaw);
  camera.position.set(local.x,local.y,local.z+(lens?.lean??0)).applyMatrix4(mount.matrixWorld);
  camera.quaternion.copy(q0.setFromRotationMatrix(mount.matrixWorld))
   .multiply(offset.setFromEuler(angles.set(clamp(pitch,-1.54,1.54),Math.PI+yaw,0,'YXZ')));
  camera.fov=lens?.fov??f.fov??74;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  camera.getWorldDirection(forward);
  f.viewYaw=Math.atan2(forward.x,forward.z);f.viewPitch=Math.asin(clamp(forward.y,-1,1));f.viewFov=camera.fov;
 }
 function pick(x=.5,y=.5){
  if(current!=='apc'||!camera)return null;
  if(c.station==='driver'){
   const id=car.dash.pick(camera,x,y);
   if(id==='cabWalk'||id==='cabCommand')return id;
   return PLANET_SWITCHES.includes(id)?'cabDrive:'+id:null;
  }
  if(c.station==='command'){
   const hit=car.pick(camera,x,y);
   return hit?hit.index===4?'cabPage':'cabFeed:'+hit.index:null;
  }
  return null;
 }
 // A tap is queued for the normal input/command path. Do not steal a drag
 // from the virtual stick or fire a pending switch after a station change.
 const canvas=renderer?.domElement;
 let start=null,tap=null;
 function point(event){
  if(current!=='apc'||event.button!==0||document.pointerLockElement||!event.isPrimary)return;
  if(event.pointerType==='touch'&&event.type==='pointerdown'){
   start={x:event.clientX,y:event.clientY,id:event.pointerId,t:performance.now()};return;
  }
  if(event.type==='pointerup'){
   if(event.pointerType!=='touch'||start?.id!==event.pointerId||
    Math.hypot(start.x-event.clientX,start.y-event.clientY)>9||performance.now()-start.t>440)return;
   start=null;
  }
  const r=canvas.getBoundingClientRect();
  const id=pick((event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height);
  if(id)tap={id,station:c.station,until:performance.now()+1200};
 }
 canvas?.addEventListener?.('pointerdown',point,true);
 canvas?.addEventListener?.('pointerup',point,true);
 function consume(){
  const item=tap;tap=null;
  if(item&&item.station===c.station&&item.until>=performance.now())return item.id;
  return null;
 }
 c.pick=pick;c.consume=consume;
 function dispose(){
  canvas?.removeEventListener?.('pointerdown',point,true);
  canvas?.removeEventListener?.('pointerup',point,true);
  if(c.pick===pick){delete c.pick;delete c.consume;}
  car?.dispose();skin.restore();camera=null;current=null;
 }
 return {get ship(){return ship;},get car(){return car;},get unit(){return current;},restore:skin.restore,skin,begin,instruments,pick,dispose};
}
