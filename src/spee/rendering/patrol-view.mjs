import {makeYardSet,buildMotor} from './motor-forms.mjs';
import {createPatrolWake} from './patrol-wake.mjs';
import {createPatrolAir} from './patrol-air.mjs';
import {freightModels} from './patrol-freight-view.mjs';
import {patrolLandscape} from './patrol-landscape.mjs';
import {flightLens} from './dropship-dash.mjs';
import {createBridge} from './patrol-instruments.mjs';
import {attachBoardingSkin,testRestraint} from './patrol-boarding.mjs';
import {buildInterior} from './vehicle-interior.mjs';
import {postLens} from './apc-command-display.mjs';
import {suspension,driverLens} from './apc-dashboard.mjs';
import {rigApcTurrets} from './apc-turret-rig.mjs';
import {createDropshipCargoView} from './dropship-cargo-view.mjs';
import {loaderYardView,createLoaderReadout} from './loader-yard-view.mjs';
import {rayDistance} from '../game/site.mjs';
import {buildHuman,animateHuman,animateLoaderPilot} from './figures.mjs';
import {createGameView} from './game-view.mjs';
import {createSpray} from './spray.mjs';
import {CREW} from '../game/crew.mjs';
import {composeLook} from '../game/marine-kit.mjs';
import {readWardrobe,outfitById} from '../game/wardrobe.mjs';
import {at,planar,clamp,wrap,CARRIER} from '../game/patrol-chart.mjs';
import {hatchOf} from '../game/patrol-surface.mjs';

export function createPatrolView(T,scene,camera,sim,{renderer,quality=.6,lang=()=>'fr',profile={},wardrobe=null}={}){
 const K=makeYardSet(T),{keep,node,box:B,metal:M}=K,{chart,s,cargo,field}=sim;
 const root=node(scene,'patrol'),initial={far:camera.far,near:camera.near,fov:camera.fov};
 camera.near=.04;camera.far=4600;camera.updateProjectionMatrix();
 const stage=patrolLandscape(K,scene,root,sim,quality,renderer),main=buildMotor(K,sim.spec('main'),sim.loader?.arms,sim.paint?.('main')),apc=cargo?buildMotor(K,sim.spec('apc'),null,sim.paint?.('apc')):null;
 root.add(main.root);if(apc)root.add(apc.root);
 const work=sim.loader?loaderYardView(K,root,sim.loader):null;
 const readout=work?createLoaderReadout(K,main.root,sim.loader,lang):null;
 const initialHead=camera.layers.mask&4;
 const stores=cargo?createDropshipCargoView(T,{dropship:main.root,apc:apc.root}):null;
 if(stores)sim.attachSupports((data,ground)=>stores.supportCheck(data,ground));
 const skin=sim.spec('main').shape==='drop'?attachBoardingSkin(K,main.root):null;
 const moving=new Map([['main',main]]);if(apc)moving.set('apc',apc);
 const turretRig=sim.turret?rigApcTurrets(K,moving.get(sim.turret.unit).root,sim.turret):null;
 for(const f of moving.values())f.root.userData.outside=true;
 // Reuse the mission renderer for the player's body, tracker, recoil, lights, casings,
 // loose magazines and targets. Only the terrain provider changes.
 const isolated={ambient:stage.ambient,sun:stage.sun,air:{lights:[]},update(){},reflect(){},dispose(){}};
 const prior=new Set(camera.children);
 const foot=field?createGameView(T,scene,camera,field.site,{stage:isolated,quality,profile,wardrobe,op:field,renderer,lang}):null;
 const hands=camera.children.filter(c=>!prior.has(c));
 const dress=readWardrobe(wardrobe),look=composeLook(outfitById(dress.outfit).look,dress.parts,{name:wardrobe?.name,rank:wardrobe?.rank});
 const human=buildHuman({outfit:'marine',look,skin:profile.tone??1,hair:profile.hair??1,sex:profile.body==='f'?'female':'male'});
 root.add(human.root);
 if(work){
  human.head.traverse(o=>o.layers.set(2));
  human.root.traverse(o=>{if(/^(head|eyes|lashes|hair|bun|tail|bob|curls|side|swept|flight|headset|irsight|eyepiece|aviators|cigar)$/.test(o.name))o.layers.set(2);});
 }
 const mates=new Map(s.crew.map((m,i)=>{
  const data=CREW[m.id]??{},h=buildHuman({outfit:'marine',seed:data.seed??i,skin:data.skin??i,hair:data.hair??0,sex:data.sex??'male',weapon:'m41a_pulse_rifle'});
  h.root.name='crew-'+m.id;root.add(h.root);return [m.id,h];
 }));
 const bridges=new Map();
 for(const [unit] of moving){
  const q=sim.spec(unit);
  if(q.shape==='apc'){
   const v=buildInterior(T,{renderer,scene,quality,station:!!sim.post,kitCount:q.kits,transmitter:id=>mates.get(id)?.root});
   for(const seat of sim.deck.cabs[unit].seats.slice(3)){
    const pad=M(0x232521);
    B(v.group,pad,.46,.12,.58,seat.x,.94,seat.z);
    if(seat.yaw)B(v.group,pad,.105,.69,.57,seat.x+Math.sign(seat.x)*.225,1.31,seat.z);
    else B(v.group,pad,.57,.69,.105,seat.x,1.31,seat.z-.225);
    B(v.group,stage.colors.steel,.24,.31,.16,seat.x,.72,seat.z);
   }
   root.add(v.group);bridges.set(unit,{...v,root:v.group,apc:true});
  }else if(!q.remote&&q.shape!=='loader'){
   const v=createBridge(K,sim,unit,{look,lang,skin:profile.tone??1,sex:profile.body==='f'?'female':'male'});root.add(v.root);bridges.set(unit,v);
  }
 }
 const lamps=[0,1].map(k=>{
  const light=keep(new T.SpotLight(0xffeed9,0,66,.42,.6,1.52));root.add(light,light.target);return light;
 });
 const nearby=createPatrolAir(T,sim,stage,lamps,bridges,stores,main,quality);
 const wake=createPatrolWake(K,root,sim,moving,stage,lamps,quality,nearby);
 const spray=createSpray(T,{capacity:quality>.6?520:224,scale:quality>.63?1:.53});root.add(spray.mesh);
 const passengers=s.evacuees.map((p,i)=>{
  const h=buildHuman({outfit:'tech',seed:22+i,skin:2+i,sex:i%2?'male':'female',helmet:false});
  root.add(h.root);return h;
 });
 const freight=freightModels(K,root,sim,{moving,bridges,passengers,human,look,profile,lang});
 const plates=field?.site.lanes.map((lane,i)=>{
  const g=node(root,'mobile-target-'+i,lane[0],0,lane[1]);
  B(g,stage.colors.dark,.13,1.16,.11,0,.55,0);
  B(g,stage.colors.white,.54,.91,.085,0,1.18,0);B(g,stage.colors.dark,.47,.77,.1,0,1.18,0);
  K.cyl(g,stage.colors.ochre,.184,.16,0,1.285,0,Math.PI*.5);return g;
 })??[];
 const drones=s.drones.map(d=>{
  const g=node(root,d.id);K.ball(g,stage.colors.dark,.71,.43,.45,0,0,0);
  B(g,stage.colors.red,1.26,.11,.73,0,.08,0);B(g,stage.colors.steel,2,.09,.27,0,0,0);return g;
 });
 const muzzle=keep(new T.PointLight(0xffbf4f,0,12,1.6));root.add(muzzle);
 const streak=B(root,M(0xffd18a,.2,.1,0xff9832,3),.02,.02,1,0,0,0);streak.visible=false;
 const q0=new T.Quaternion(),e=new T.Euler(),eye=new T.Vector3(),to=new T.Vector3(),prevEye=new T.Vector3();
 let shot=0,previousMode='',fromEye=null,transition=1;
 function rider(h,m,dt){
  const u=m.mount?.unit,bridge=bridges.get(u),cab=sim.deck.cabs[u],seat=sim.drive?.riderSeat(m)??sim.flightDeck?.riderSeat(m)??cab?.seats[m.mount?.index];
  if(!seat){
   if(h.root.parent!==root)root.add(h.root);
   if(h.weapon)h.weapon.visible=true;
   return false;
  }
  // An occupied seat is in its parent's moving frame, outside the capture of helmet cameras.
  h.root.visible=!!(bridge?.root.visible&&!cab.slim&&(['apc','drop'].includes(sim.spec(u).shape)||
   sim.ship&&!sim.ship.state.deck&&!sim.ship.read().transit)&&
   s.player.local&&Math.hypot(s.player.local.x-seat.x,s.player.local.z-seat.z)>.53);
  if(!h.root.visible)return true;
  if(h.root.parent!==bridge.root)bridge.root.add(h.root);
  const onSteps=u==='main'&&sim.flightDeck&&seat.y>cab.deck+1.17;
  h.root.position.set(seat.x,onSteps?seat.y-1.16:cab.deck,seat.z);h.root.rotation.y=seat.yaw;
  const weapon=h.weapon;
  if(weapon){weapon.visible=false;h.weapon=null;}
  animateHuman(h,dt,{sit:!(seat.standing>.47),speed:(seat.standing??0)*1.5,talk:m.order==='rally'});h.weapon=weapon;
  return true;
 }
 function occupants(dt){
  for(const m of s.crew){
   const h=mates.get(m.id);if(freight.bearer(h,m,dt)||rider(h,m,dt))continue;h.root.visible=!m.aboard;
   if(!m.aboard){h.root.position.set(m.x,m.y,m.z);h.root.rotation.y=m.yaw;animateHuman(h,dt,{speed:m.moving,aim:m.firing>0?1:.25,dead:m.down,shotAge:.86-m.firing});}
  }
  freight.occupants(dt,rider);
  for(const [i,d] of s.drones.entries()){
   const g=drones[i];g.visible=s.drill&&d.hp>0;g.position.set(d.x,d.y+Math.cos(s.time*3)*.075,d.z);g.rotation.y=s.time*1.6;
  }
 }
 function updateModels(dt){
  skin?.restore();
  main.update(s.main,dt,s.time,{cargo:!!(cargo?.present||cargo?.state.locked),wing:sim.flightDeck?.state.wingPosition});
  if(sim.drive?.unit==='main')suspension(main.root,s.main,chart);
  if(work){
   work.update(s.time);readout?.(s.time,s.seat&&s.camera==='cockpit');
   if(main.parts.linkage.flame.spark)main.parts.linkage.flame.spark.visible=!!sim.loader.jet;
  }
  if(apc){
   const c=cargo.state,loose=c.phase==='deployed';
   if(cargo.present||c.locked){
    stores.update({...c,world:s.apc});
    testRestraint(stores,sim.boarding);
   }else if(c.phase==='parked'){
    apc.root.position.set(s.apc.x,s.apc.y,s.apc.z);apc.root.rotation.y=s.apc.yaw;
   }
   if(loose)apc.update(s.apc,dt,s.time);
   suspension(apc.root,s.apc,chart,loose);
   if(!c.locked&&!loose)apc.root.position.set(s.apc.x,s.apc.y,s.apc.z);
   apc.root.visible=cargo.visible;
   main.root.userData.ramp.visible=true;
  }
  turretRig?.update(!cargo||cargo.state.phase==='deployed');
  for(const [i,p] of plates.entries()){
   const plate=field.enemies.find(q=>q.range?.index===i);
   p.visible=!sim.deck.exposed()&&!!plate?.hp;
   if(p.visible)p.position.set(plate.x,plate.y,plate.z);
  }
 }

 function chooseCamera(dt,{third=false,aim=false,viewYaw=0,viewPitch=0,shakeOn=true,calmOn=false,fov=74,goreOn=true}){
  const u=s.transfer?.unit??s.seat?.unit,p=s.player,q=sim.spec(u),v=s[u],a=s.transfer,position=s.camera;
  const exposed=sim.deck.exposed(),interior=!!u&&position==='cockpit'&&!q.remote;
  const role=sim.role(),turret=!a&&role==='gunner'&&q?.shape==='apc';
  const cockpit=interior&&!turret;
  for(const [name,bridge] of bridges)bridge.root.visible=name===u&&cockpit;
  const inLoader=work&&s.seat&&!a;
  if(work)camera.layers.mask=(camera.layers.mask&~4)|(inLoader&&interior?0:4);
  const insideDrop=!!skin&&interior&&u==='main';
  main.root.visible=!!work||insideDrop||!(interior&&u==='main');
  skin?.update(insideDrop,apc?.root,u==='main'?p.local:null,a?.unit==='main'&&a.kind!=='seat',s.main.door);
  if(apc&&interior&&u==='apc')apc.root.visible=false;
  if(foot){
   foot.root.visible=exposed;
   if(!exposed)hands.forEach(o=>o.visible=false);
  }
  if(work){const frame=inLoader?main.root:root;if(human.root.parent!==frame)frame.add(human.root);}
  human.root.visible=!!inLoader||!exposed&&!!(!u?position!=='cockpit':a&&!interior);
  if(inLoader){
   human.root.rotation.set(0,0,0);
   main.root.userData.operatorEye=animateLoaderPilot(human,main.root,dt,{pitch:clamp(viewPitch,-.6,.6)});
  }else if(human.root.visible){
   human.root.position.set(p.x,p.y,p.z);human.root.rotation.y=p.yaw;
   const stoop=a&&q.shape==='apc'&&p.local?.y<1.6;
   if(stoop)human.root.position.y=Math.max(v.y,p.y+.29);
   animateHuman(human,dt,{speed:a?2:p.moving,aim:0,crouch:stoop});
  }
  const mode=exposed?'foot':(u??'deck')+position+(a?'transfer':role)+(sim.flightDeck?.active?'console':'');
  if(mode!==previousMode){
   fromEye=previousMode&&a&&!sim.boarding?.supports(u)?prevEye.clone():null;transition=fromEye?0:1;previousMode=mode;
   camera.fov=fov;camera.updateProjectionMatrix();camera.up.set(0,1,0);
  }
  if(exposed){
   foot.update(dt,{aim,carrying:freight.grips(),third:position!=='cockpit',shakeOn,calmOn,goreOn,fov,time:s.time});
   prevEye.copy(camera.position);return;
  }
  if(!u){
   eye.set(p.x,p.y+1.62,p.z);
   if(position==='overhead')eye.add(new T.Vector3(0,chart.isHome(p)?8:17,-.55));
   else if(position!=='cockpit'){
    const follow=sim.freight.carried?at(p,-2.62,1.14,-2.16):at(p,0,1.19,-3.56);
    eye.set(follow.x,follow.y+1.62,follow.z);
   }
   if(chart.isHome(p)){eye.x=clamp(eye.x,-13,13);eye.z=clamp(eye.z,CARRIER.z-13,CARRIER.z+27);}
   camera.position.copy(eye);
   if(position==='overhead')camera.lookAt(p.x,p.y,p.z);
   else if(sim.freight.carried&&position==='chase')camera.lookAt(p.x,p.y+1.04,p.z);
   else camera.rotation.set(p.pitch-(position==='cockpit'?0:.18),Math.PI+p.yaw,0,'YXZ');
  }else if(inLoader&&interior){
   camera.position.copy(main.root.userData.operatorEye);
   // Lean into the headrest opening, clear of the lower crossbar and the radio boom.
   const eyeOffset=new T.Vector3(-.032,.038,.049).applyQuaternion(main.root.quaternion);
   camera.position.add(eyeOffset);
   camera.rotation.set(v.pitch+clamp(viewPitch,-.92,.88)-.462,Math.PI+v.yaw+clamp(viewYaw,-1.23,1.23),
    shakeOn&&!calmOn?(v.hit+sim.loader.arms.s.blink)*.023:0,'YXZ');
  }else if(turret&&interior&&sim.turret?.active){
   const o=sim.turret.optics();
   eye.copy(o.eye);to.copy(o.direction).add(eye);
   camera.position.copy(eye);camera.up.copy(o.up);camera.lookAt(to);
   if(camera.fov!==o.fov){camera.fov=o.fov;camera.updateProjectionMatrix();}
  }else if(interior){
   q0.setFromEuler(e.set(v.pitch,v.yaw,v.roll,'YXZ'));
   const local=p.local??a?.path[0]??sim.deck.cabs[u].seats[0],x=local.x,y=local.y,z=local.z;
   const lens=sim.flightDeck?.active?flightLens(sim.flightDeck,camera.aspect):sim.post?.active?postLens(sim.post.state,local,camera.aspect):sim.drive?.active?driverLens(camera.aspect,fov):null;
   eye.set(x,y,z+(lens?.lean??0)).applyQuaternion(q0);eye.x+=v.x;eye.y+=v.y;eye.z+=v.z;
   if(lens&&lens.fov!==camera.fov){camera.fov=lens.fov;camera.updateProjectionMatrix();}
   const offset=role==='cabin'||a||lens?.zoom?0:clamp(viewYaw,-1.25,1.25);
   const roll=shakeOn&&!calmOn?v.hit*.018+Math.sin(s.time*47)*v.stress*.009:0;
   const pitch=a&&sim.boarding?.supports(u)?0:role==='gunner'?v.aim:role==='cabin'?p.pitch:clamp(viewPitch,-1.1,.94)-(role==='driver'&&q.shape==='drop'?.37:role==='driver'&&!lens?.wheel ? .092:0);
   camera.position.copy(eye);
   const yaw=a&&sim.boarding?.supports(u)?local.yaw:lens?.zoom?lens.yaw:role==='gunner'?v.gun+(sim.ship?.plan.arc?Math.PI*.5:0):(lens?.yaw??local.yaw)+offset;
   camera.quaternion.copy(q0).multiply(new T.Quaternion().setFromEuler(e.set(lens?lens.pitch+(lens.zoom?0:pitch):pitch,Math.PI+yaw,roll,'YXZ')));
  }else{
   const [w,h,l]=q.size,back=Math.max(4.4,Math.max(w,l)*1.23,h*1.6);
   const home=chart.isHome(v),moving=s.main.airborne&&home,apcWork=cargo?.state.controlled||cargo?.state.phase==='parked'&&home&&!s.launch;
   const yaw=v.yaw+(role==='gunner'?v.gun:0)+viewYaw;
   const lift=clamp(viewPitch,-.8,1);
   const around=at({...v,yaw},0,h*(q.family==='ship'?1.31:.99)+back*(.17+.55*lift),-back*Math.cos(lift*.7));
   eye.set(around.x,Math.max(chart.ground(around.x,around.z)+.68,around.y),around.z);
   to.set(v.x,v.y+h*.45,v.z);
   if(home&&!moving&&position!=='overhead'){
    eye.set(-12.7,CARRIER.y+(apcWork?7.53:6.16),CARRIER.z+(apcWork?18.92:12.42));
    to.set(v.x,v.y+2.23,v.z+(apcWork?5.9:.54));
   }else if(moving){
    eye.set(-10,CARRIER.y+8.88,CARRIER.z-12);to.set(v.x,v.y+1.94,v.z);
   }else if(position==='chase'&&chart.nested&&u==='main'&&!v.airborne&&cargo.present&&Math.abs(viewYaw)<.01){
    const showRamp=cargo.state.controlled||cargo.ready,from=at(v,-16.3,showRamp?6.7:5.7,showRamp?16.25:11.2),center=at(v,0,2.1,showRamp?5.3:0);
    eye.set(from.x,from.y,from.z);to.set(center.x,center.y,center.z);
   }else if(position==='overhead'){
    eye.set(v.x,v.y+(home?11.8:Math.max(14.5,back*1.51)),v.z-.38);
   }else if(q.shape==='lift'){
    eye.set(v.x-6,v.y+8,v.z-7.9);
   }
   if(!chart.space&&!chart.nested&&!chart.rail&&v.y<20&&v.y>=0&&q.family!=='submersible')eye.y=Math.max(eye.y,.5);
   if(chart.rail&&!chart.shaft)eye.x=clamp(eye.x,-5.7,5.7);
   if(inLoader){
    if(position==='chase'){
     const follow=at({...v,yaw},-1.42,4.14+lift*2.7,-3.95);
     const target=at(v,0,1.23,1.46);
     eye.set(follow.x,follow.y,follow.z);to.set(target.x,target.y,target.z);
    }
    const start=new T.Vector3(v.x,v.y+2.55,v.z),ray=eye.clone().sub(start),d=ray.length();
    const free=rayDistance(field.site,start.toArray(),ray.normalize().toArray(),d+.26)-.23;
    if(free<d)eye.copy(start).addScaledVector(ray,Math.max(.5,free));
   }
   if(position==='chase')freight.watch(eye,to,viewYaw,lift);
   camera.position.copy(eye);camera.lookAt(to);
  }
  if(transition<1){
   transition=Math.min(1,transition+dt*2.35);camera.position.lerpVectors(fromEye,camera.position,transition*transition*(3-2*transition));
  }
  prevEye.copy(camera.position);
 }
 function instruments(dt){
  for(const [unit,b] of bridges){
   if(!b.root.visible)continue;
   if(!b.apc){b.update(s[unit],s.time);continue;}
   const post=sim.post?.read()??null;
   const feeds={vehicle:s[unit],site:chart.site,mates:s.crew,target:sim.destination(),contacts:post?.contacts??sim.contacts,time:s.time,
    post,tracks:post?.crew,drive:sim.drive?.read(),atWheel:sim.drive?.active,lang:lang(),mission:{hazard:s[unit].systems.sensors<34?'emp':''}};
   b.update(dt,feeds,sim.role()==='commander'?'command':'drive',[camera,moving.get(unit).root]);
  }
 }
 function visuals(dt){
  if(work)for(let i=0;i<lamps.length;i++){
    const L=lamps[i],v=sim.body();
    const type=sim.loader.light,p=sim.loader.arms.pose(i?'r':'l'),spot=type==='spot';
    const a=spot?at(v,p.x+(i?-.186:.186),p.y+.289,p.wrist+.375):at(v,i?-.29:.29,2.78,.2);
    const target=at(v,spot?p.x*2:i?-1.6:1.6,spot?p.y-.7:0,spot?10:4);
    L.position.set(a.x,a.y,a.z);L.target.position.set(target.x,target.y,target.z);
    L.angle=spot?.28:.65;L.distance=spot?38:14;L.intensity=type?(spot?130:79):0;
  }
  spray.update(dt,stage.ambient.color);
  shot=Math.max(0,shot-dt);streak.visible=shot>0;muzzle.intensity=shot*1280;
 }
 return {root,main:main.root,apc:apc?.root??null,bridges,stores,foot,stage,wake,turretRig,freight,
  get air(){return nearby.current;},volumeLevel:nearby.volumeLevel,
  pickFlight(x,y){return bridges.get('main')?.dash?.pick(camera,x,y)??null;},
  pickDrive(x,y){
   if(!sim.drive?.active||s.camera!=='cockpit')return null;
   return bridges.get(sim.drive.unit)?.dash?.pick(camera,x,y)??null;
  },
  pickPost(x,y){
   if(!sim.post?.active||s.camera!=='cockpit')return null;
   return bridges.get(sim.post.unit)?.pick?.(camera,x,y)??null;
  },
  event(event){
   if(event.type){foot?.event(event);return;}
   wake.event(event);
   if(event.key!=='mountShot'||event.from&&event.end)return;
   const v=s[event.unit],m=sim.spec(event.unit),o=at({...v,yaw:v.yaw+v.gun},0,m.size[1]*.92,m.size[2]*.42);
   const end=event.end??at({...v,yaw:v.yaw+v.gun},0,m.size[1]+v.aim*110,110);
   eye.set(o.x,o.y,o.z);to.set(end.x,end.y,end.z);
   muzzle.position.copy(eye);streak.position.copy(eye).lerp(to,.5);streak.scale.z=eye.distanceTo(to);streak.lookAt(to);shot=.09;
   if(event.hit)spray.emit('spark',[end.x,end.y,end.z]);
  },
  update(dt,options={}){
   const focus=s.seat?sim.body():s.player;
   stage.update(dt,focus);updateModels(dt);visuals(dt);chooseCamera(dt,options);
   nearby.begin(camera,focus);wake.update(dt,camera,options);occupants(dt);instruments(dt);nearby.finish(foot,muzzle,wake.spill);
  },
  dispose(){
   sim.attachSupports(null);nearby.reset();stores?.dispose();foot?.dispose();wake.dispose();stage.dispose();spray.dispose();
   for(const bridge of bridges.values())bridge.dispose?.();
   for(const h of [human,...mates.values(),...passengers]){
    h.hms?.dispose();h.weapon?.userData.dispose?.();h.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});
   }
   camera.layers.mask=(camera.layers.mask&~4)|initialHead;
   camera.near=initial.near;camera.far=initial.far;camera.fov=initial.fov;camera.updateProjectionMatrix();
   root.removeFromParent();K.drop();
  }
 };
}
