// V192 — Draws the living part of a play space: people, creatures, vehicles, shots, pools, flares and the weapon in hand.
import {armProfile,editionFor} from '../core/armory.mjs';
import {makeYardSet} from './motor-forms.mjs';
import {createLoaderMechanism} from './loader-mechanics.mjs';
import {createBlastClouds} from './blast-cloud.mjs';
import {createFieldWeatherView} from './field-weather.mjs';
import {createEnemyAction,hostilePose,xenoPose,attachToSurface} from './enemy-action.mjs';
import {createCasteView,setAttackPose} from './caste-motion.mjs';
import {createWeaponFX,toolGesture} from './weapon-fx.mjs';
import {jetMaterials} from './fuel-jet.mjs';
import {createDispatchGuidance} from './dispatch-guidance.mjs';
import {createGroundArmView} from './ground-arm-view.mjs';
import {createWeaponGlass} from './weapon-glass.mjs';
import {magnifiedFov} from '../game/weapon-optics.mjs';
import {createBeltSupport} from './smartgun-support.mjs';
import {viewHandling} from './weapon-parts.mjs';
import {createSlings} from './slings.mjs';
import {createInstrumentView} from './instrument-view.mjs';
import {marineShield} from './marine-shield.mjs';
import {createFireteamView} from './fireteam-view.mjs';
import {createWatchPosture} from './weapon-drills.mjs';
import {createStoresView} from './stores-view.mjs';
import {fieldLook} from '../game/ballistic-plates.mjs';
import {composeLook,crewLook} from '../game/marine-kit.mjs';
import {setArmWear,tickPaint,initFigures,buildHuman,animateHuman,buildXeno,animateXeno,buildFacehugger,animateFacehugger,buildApc,animateApc,buildSentry,buildWeapon,animateWeapon,buildForearm,buildHeldArms,figuresReady,buildLoader,animateLoader,animateLoaderPilot,buildEgg,animateEgg,buildChestburster,animateChestburster,buildCocoon,animateCocoon,mat} from './figures.mjs';
import {createRevivalRig} from './first-watch-cryo.mjs';
import {paintIssued} from './fleet-paint.mjs';
import {release,createSiteView} from './site-view.mjs';
import {buildInterior,SEATS} from './vehicle-interior.mjs';
import {createRideView} from './vehicle-view.mjs';
import {shared} from './surface-maps.mjs';
import {rayDistance} from '../game/site.mjs';
import {createSpray} from './spray.mjs';
import {GRID_NAMES} from '../game/text.mjs';
import {createMedPodView} from './medpod-view.mjs';
import {createAirlockView} from './airlock-view.mjs';
import {createLiftView} from './lift-view.mjs';
import {createAccessView} from './access-view.mjs';
import {doorSolids} from '../game/bulkheads.mjs';
import {createDevicesView} from './devices-view.mjs';
import {createAboardView} from './aboard-view.mjs';
import {createSettlementView} from './settlement-view.mjs';
import {CREW} from '../game/crew.mjs';
import {createCareView,careParts,wearDressings} from './survival-view.mjs';
import {VACUUM_LOOK,readWardrobe,outfitById} from '../game/wardrobe.mjs';
import {createWellsView} from './wells-view.mjs';
import {createCameraMonitorView} from './camera-view.mjs';
import {createSideTracker} from './side-tracker.mjs';
import {motionEquipment} from './motion-equipment.mjs';
import {drawMotionTracker} from './tracker-view.mjs';
const UNITS={joe:'joe',merc:'merc',pirate:'pirate',yautja:'yautja'};
const turn=(o,yaw,k)=>{o.rotation.y+=Math.atan2(Math.sin(yaw-o.rotation.y),Math.cos(yaw-o.rotation.y))*Math.min(1,k);};

export function createGameView(T,scene,camera,site,{sky=null,hazard=null,quality=1,profile={},wardrobe=null,op=null,walker=null,renderer=null,lang=()=>'fr',aboard=null,settlement=null,stage=null,devices=[]}={}){
 const bed=site.deck==='B'&&walker?.systems?site.props.find(p=>p.kind==='cryopod'&&p.x===0):null;
 if(bed)bed.live=true;
 initFigures(T);const view=stage??createSiteView(T,scene,site,{sky,hazard,quality,renderer,motorPaint:wardrobe?.motorPaint}),root=new T.Group();scene.add(root);
 const cameraLighting=(eye,draw)=>view.withCameraLighting?view.withCameraLighting(eye,draw):draw();
 const wear=readWardrobe(wardrobe),airless=Boolean(op&&!op.mission.archiveIsolated&&(op.environment?.pressureRig||site.airless||site.underwater)),chosen=op?.protection?fieldLook(outfitById(wear.outfit).look,wear.parts,wardrobe??{},op.protection):composeLook(outfitById(wear.outfit).look,wear.parts,{name:wardrobe?.name,rank:wardrobe?.rank}),myLook=airless&&!chosen.sealed?VACUUM_LOOK:op?.environment?.hasHelmet?{...chosen,bioSeal:true}:chosen,squadBase=outfitById(wear.squad).look,squadLook=id=>crewLook(squadBase,wardrobe?.crew?.[id]);
 const actors=new Map(),fx=[],own=[],decked=Boolean(site.deckBounds&&typeof site.deckAt==='function');const keep=o=>{own.push(o);return o;};
 let glare=1; // Close to a surface the eye closes down: the beam must not burn what is being looked at.
 view.visibility?.follow(actors);
 const torch=new T.SpotLight(0xf3f6ff,0,38,.46,.55,1.25),torchTarget=new T.Object3D();torch.castShadow=quality>.5&&site.indoor;if(torch.castShadow){torch.shadow.mapSize.set(quality>.8?1024:512,quality>.8?1024:512);torch.shadow.bias=-.002;torch.shadow.normalBias=.04;torch.shadow.camera.near=.5;}root.add(torch,torchTarget);torch.target=torchTarget;
 // Close, short-range bounce off the working side of the kit. The same
 // exposure follows the hands and receiver under bright and dim lamps.
 const bounce=op?new T.PointLight(0xffefda,0,1.39,1.32):null;
 if(bounce){bounce.name='work-light';root.add(bounce);}
 const flash=new T.PointLight(0xffc98a,0,14,1.8),flareLights=[0,1].map(()=>{const l=new T.PointLight(0xff4a35,0,16,1.5);root.add(l);return l;});root.add(flash);
 const basic=(c,o=1,add=true)=>keep(new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false,fog:false}));
 const tracerMat=basic(0xffd9a0,.85),enemyTracer=basic(0xff8f70,.8),fireCore=basic(0xffe0a0,.55),beaconMat=basic(0x9fe8c8,.5);
 const grenadeMat=keep(new T.MeshStandardMaterial({color:0x5d624b,roughness:.7,metalness:.3}));
 const boxG=keep(new T.BoxGeometry(1,1,1)),ballG=keep(new T.IcosahedronGeometry(1,1)),discG=keep(new T.CircleGeometry(1,24));discG.rotateX(-Math.PI/2);const beadG=keep(new T.SphereGeometry(1,24,18)),wet=(color,opacity,glow)=>keep(new T.MeshStandardMaterial({color,roughness:.06,metalness:0,transparent:true,opacity,depthWrite:false,emissive:0x5c6a10,emissiveIntensity:glow})),beadMat=wet(0x6f7a1c,.62,.35),acidMat=wet(0x59621a,.6,.22);
 // A splash has fingers and holes in its edge, and lies almost flat.
 const poolG=[1,2,3].map(k=>{const g=keep(new T.CircleGeometry(1,64)),a=g.attributes.position;for(let i=1;i<a.count;i++){const w=(i-1)/64*Math.PI*2,q=.74+.13*Math.sin(w*3+k*2)+.09*Math.sin(w*7+k*5)+.06*Math.sin(w*13+k);a.setXY(i,Math.cos(w)*q,Math.sin(w)*q);}g.rotateX(-Math.PI/2);return g;});
 const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.45,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return keep(new T.CanvasTexture(c));})();
 const spray=createSpray(T,{scale:quality>.8?1:quality>.5?.7:.4});root.add(spray.mesh);const sprayLight=new T.Color();let drops=0,wheel=0;
 const scorch=keep(new T.MeshBasicMaterial({color:0x07080a,map:dot,transparent:true,opacity:.75,depthWrite:false})),redMat=basic(0x3a0806,.75,false),marks=[];
 const stain=(x,z,s,m=scorch)=>{const o=new T.Mesh(flatG,m);o.position.set(x,site.ground(x,z)+.012+marks.length%9*.0007,z);o.rotation.y=x*3;o.scale.setScalar(s);root.add(o);marks.push(o);if(marks.length>34)root.remove(marks.shift());};
 const flatG=keep(new T.PlaneGeometry(2,2));flatG.rotateX(-Math.PI/2);
 const later=(o,life,step)=>{root.add(o);fx.push({o,life,max:life,step});if(fx.length>90){const k=fx.shift();root.remove(k.o);}};
 const tracer=(a,b,m)=>{const o=new T.Mesh(boxG,m);const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B);if(L<.4)return;o.position.copy(A).lerp(B,.5);o.scale.set(.014,.014,L);o.lookAt(B);later(o,.05,()=>{});};
 const burst=(p,kind,dir,k)=>spray.emit(kind,p,dir,k);
 // A connected, freshly clipped fuel jet: no old particles continue through a closing door or a moved muzzle.
 const flameJet=new T.Group();flameJet.name='m240-flame-jet';flameJet.visible=false;root.add(flameJet);
 const fuel=jetMaterials(T,keep),flamePieces=Array.from({length:quality>.8?23:quality>.4?18:13},()=>[fuel.shell,fuel.inner].map((m,i)=>{const q=new T.Mesh(ballG,m);q.name=i?'m240-flame-core':'m240-flame-outer';flameJet.add(q);return q;}));
 const flameLight=new T.PointLight(0xff8a36,0,14,1.8);flameLight.name='m240-flame-light';root.add(flameLight);let flamePacket=null,flameK=0,lastEmber=-1;
 const heated={a:new T.Vector3(),b:new T.Vector3(),amount:0};
 const flameRay=(from,direction,max)=>op?.flameDistance?.(from,direction,max)??rayDistance(site,from,direction,max);
 let flameStops=[];
 const flameClearance=(at,max,axis)=>{let d=max;const box=(min,b)=>{d=Math.min(d,Math.hypot(Math.max(min[0]-at.x,0,at.x-b[0]),Math.max(min[1]-at.y,0,at.y-b[1]),Math.max(min[2]-at.z,0,at.z-b[2])));};for(const b of site.boxes)box(b.min,b.max);for(const b of flameStops)box(b.min,b.max);
  // Probe the lobe's footprint as well as its centre before choosing a whole-sphere clearance.
  const radius=Math.max(0,d-.018);d=radius;for(const [x,z] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[.707,-.707],[-.707,.707],[-.707,-.707],[axis.x,axis.z],[-axis.x,-axis.z]]){const X=at.x+x*radius,Z=at.z+z*radius;d=Math.min(d,at.y-site.ground(X,Z)-.018,flameRay([X,at.y,Z],[0,1,0],max)-.018);}return Math.max(0,d);
 };
 function updateFlame(){
  flameJet.visible=false;flameLight.intensity=0;heated.amount=0;if(!flamePacket||flameK<=0)return;
  const w=visibleWeapon();
  const muzzle=w?.userData.flameMuzzle??(w?.name===flamePacket.weapon?w?.userData.muzzle:null);if(!muzzle)return;
  w.updateWorldMatrix(true,false);const at=new T.Vector3(...muzzle).applyMatrix4(w.matrixWorld),axis=new T.Vector3(...flamePacket.direction).normalize(),from=new T.Vector3(...flamePacket.from),offset=at.clone().sub(from),distance=offset.length();
  if(distance>.001&&flameRay(from.toArray(),offset.multiplyScalar(1/distance).toArray(),distance)<distance-.001)return;
  const remaining=Math.max(0,new T.Vector3(...flamePacket.end).sub(at).dot(axis)),length=Math.max(0,flameRay(at.toArray(),axis.toArray(),remaining)-.025);if(length<.025)return;
  flameJet.position.copy(at);flameJet.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis);flameJet.userData.from=at.toArray();flameJet.userData.direction=axis.toArray();flameJet.userData.range=length;flameJet.visible=true;
  const step=length/flamePieces.length,spread=Math.tan(flamePacket.halfAngle??.12);
  flamePieces.forEach((pair,i)=>{const along=(i+.5)*step,center=at.clone().addScaledVector(axis,along),axial=Math.min(step*.72,along,length-along),radius=.025+along*spread,clear=flameClearance(center,Math.max(axial,radius),axis),flicker=.9+.1*Math.sin((op?.time??0)*47-i*2.7),r=Math.min(radius*flicker,clear),z=Math.min(axial,clear);for(const [j,q] of pair.entries()){q.visible=r>.003&&z>.003;q.position.set(0,0,along);q.scale.set(r*(j?.47:1),r*(j?.47:1),z*(j?.96:1));}});
  const clock=op.time??0;
  fuel.update(at,axis,length,clock,flameK);
  heated.amount=calm?0:flameK;heated.a.copy(at);heated.b.copy(at).addScaledVector(axis,length);
  flameLight.position.copy(at).addScaledVector(axis,Math.min(1.45,length*.45));
  flameLight.intensity=flameK*(calm?10:29)*(.84+.16*Math.sin(clock*49));
  if(flamePacket.wall&&clock-lastEmber>(quality>.6?.08:.18)){
   lastEmber=clock;const hit=heated.b.clone().addScaledVector(axis,-Math.min(.12,length*.2));
   const normal=axis.clone().negate().toArray();
   burst(hit.toArray(),'soot',normal);if(!calm)burst(hit.toArray(),'weldspark',normal);
   if(hit.y-site.ground(hit.x,hit.z)<.29)stain(hit.x,hit.z,.18);
  }
 }

 const bloodOf=k=>op?.chamber?'white':k==='joe'?'white':UNITS[k]?'red':'blood';let last='drone';
 for(const d of op?.devices??[]){if(d.gravity){d.free=true;d.state=()=>site.zeroG?'next':'done';continue;}if(d.circuit){if(d.first&&op.dock)d.dock=()=>op.dock;d.free=true;d.on=()=>op.grid.circuits[d.circuit];d.state=()=>d.on()?'done':'next';d.name=()=>GRID_NAMES[d.circuit][lang()==='en'?1:0];continue;}const o=op.mission.objectives[d.index];d.label=()=>lang()==='en'?o.en:o.fr;}
 const deckView=aboard?createAboardView(T,site.deck,{...aboard,finish:wear.finish,quality}):null;if(deckView)root.add(deckView.root);
 const landView=settlement?createSettlementView(T,camera,{...settlement,look:myLook,skin:(profile.tone??1)%5,sex:profile.body==='f'?'female':'male',quality}):null;if(landView)root.add(landView.root);
 const lockView=walker?.airlock?createAirlockView(T,scene,camera,walker.airlock,{lang,worldId:aboard?.worldId}):null;
 const liftView=walker?.lift?createLiftView(T,scene,site,walker.lift,{lang}):null;
 const handles=createDevicesView(T,site,{devices:op?.devices??aboard?.devices??devices,lang,liftDeck:liftView||site.deck==='P'?null:site.deck??null});root.add(handles.root);let work=0,touch=0;
 const mySex=profile.body==='f'?'female':'male';
 const cryo=bed?createRevivalRig(T,root,camera,bed,{profile,look:myLook,lang}):null;
 const podView=deckView?.pod?createMedPodView(T,camera,deckView,walker?.pods,{lang,look:myLook,sex:mySex,skin:(profile.tone??1)%5,hair:profile.hair??1}):null;
 const access=op?.access??walker?.access,panels=access?.present?createAccessView(T,access,camera,{lang,look:myLook,skin:(profile.tone??1)%5,sex:mySex}):null;
 if(panels)root.add(panels.root);
 const wells=site.wells?createWellsView(T,site,{lang}):null;if(wells)root.add(wells.root);
 // The weapon in hand, with the marine's own forearms.
 const opticView=op?createWeaponGlass(T,camera):null;
 const equipmentView=motionEquipment(T,root,op?.movers);
 const held=new T.Group();held.name='player-held';camera.add(held);
 const reachArm=new T.Group();reachArm.name='player-reach-arm';reachArm.rotation.y=Math.PI;reachArm.visible=false;camera.add(reachArm);let armReady=false,offHand=null;
 const nurse=op?createCareView(T,camera,{look:myLook,skin:(profile.tone??1)%5,sex:mySex}):null,bands=op?careParts(T):null;let nursing=0;
 let heldId=null,gun=null,ledTex=null,ledCtx=null,ledText='',ledPlane=null,trackerDisplay=null;let reload=0,bob=0,aimK=0,pumpShotAt=-Infinity,grenadeShotAt=-Infinity,grenadeAim=null,heldArms=null,loader=null,loaderPunchAt=-Infinity,loaderFallStart=null,loaderPilot=null;const initialHeadLayer=camera.layers.mask&4;const smartQ=new T.Quaternion(),smartEuler=new T.Euler(0,0,0,'YXZ');
 const weldArc=new T.Mesh(ballG,fireCore),weldLight=new T.PointLight(0xb8d8ff,0,.8,2);weldArc.name='uscm-welder-arc';weldLight.name='uscm-welder-arc-light';weldArc.visible=false;root.add(weldArc,weldLight);
 function trackerScreen(w,pressure=1){
  if(!w?.userData.tracker)return;const u=w.userData.screen;if(!u)return;
  // Squeeze the hinged trigger into the cavity while the receiver is raised.
  const key=w.getObjectByName('trigger');if(key)key.rotation.x=.37*pressure;
  if(!trackerDisplay){const canvas=document.createElement('canvas');canvas.width=300;canvas.height=224;const texture=keep(new T.CanvasTexture(canvas));texture.colorSpace=T.SRGBColorSpace;const plane=new T.Mesh(keep(new T.PlaneGeometry(1,1)),keep(new T.MeshBasicMaterial({map:texture,toneMapped:false})));plane.name='m314-live-display';trackerDisplay={canvas,texture,plane};}
  const {plane}=trackerDisplay;w.getObjectByName('screen')?.traverse(o=>o.visible=false);if(plane.parent!==w)w.add(plane);plane.position.set(...u.position);plane.rotation.set(...u.rotation);plane.scale.set(u.width,u.height,1);plane.visible=true;
 }
 let loadKit=null,loaderHands=null;
 function updateLoader(dt,p,time=0){
   if(p.loader||site.airlock?.loader==='falling'){
    if(!loader){loader=paintIssued(T,buildLoader(),'p5000',wardrobe?.motorPaint);loader.userData.controlledLoader=true;loader.userData.floorOffset=-new T.Box3().setFromObject(loader).min.y;root.add(loader);loaderPilot=buildHuman({outfit:'marine',sex:mySex,look:myLook,skin:(profile.tone??1)%5,hair:profile.hair??1,helmet:false,weapon:null,seed:1});loaderPilot.root.name='p5000-operator';loader.add(loaderPilot.root);loaderPilot.head.traverse(o=>o.layers.set(2));loaderPilot.root.traverse(o=>{if(/^(head|eyes|lashes|hair|bun|tail|bob|curls|side|swept|flight|headset|irsight|eyepiece|aviators|cigar)$/.test(o.name))o.layers.set(2);});}
    if(!loaderHands&&op?.claws){
     loadKit=makeYardSet(T);loaderHands=createLoaderMechanism(loadKit,loader,op.claws);
    }
    loader.visible=true;
    if(p.loader){loaderFallStart=null;loader.position.set(p.x-Math.sin(p.yaw)*.25,(p.y??0)+loader.userData.floorOffset,p.z-Math.cos(p.yaw)*.25);loader.rotation.set(0,p.yaw,0);loader.userData.hasPilotPose=true;}
    else{const pit=site.airlock,age=pit.eject??0,k=Math.min(1,age/.4);loaderFallStart??=loader.userData.hasPilotPose?loader.position.clone():new T.Vector3(pit.x,0,pit.z);loader.position.set(loaderFallStart.x+(pit.x-loaderFallStart.x)*k,loaderFallStart.y-Math.max(0,age-.35)*6,loaderFallStart.z+(pit.z-loaderFallStart.z)*k);loader.rotation.x=Math.min(.65,age*.35);}
    const last=loader.userData.motion??={x:p.x,z:p.z},dx=p.x-last.x,dz=p.z-last.z,s=Math.sin(p.yaw),c=Math.cos(p.yaw);last.x=p.x;last.z=p.z;
    const stepping=p.loader&&!site.zeroG&&p.grounded;animateLoader(loader,dt,{speed:stepping?(p.moving??0)*3.5:0,distance:stepping?Math.hypot(dx,dz):0,velocity:[c*dx-s*dz,s*dx+c*dz],punchAge:(op?.time??time)-loaderPunchAt,grapple:Boolean(op?.sulaco?.queenPinned&&!op.sulaco.airlockFlushed)});
    if(loaderHands&&!op.sulaco?.queenPinned)loaderHands.update(time);
    loaderPilot.root.visible=Boolean(p.loader);const eye=animateLoaderPilot(loaderPilot,loader,dt,{pitch:p.pitch});loader.userData.operatorEye=eye;if(p.loader)return eye;
   }else if(loader)loader.visible=false;return null;
 }
 // The hidden first-person barrel stays active behind the aligned scope.
 let tubeAligned=false;
 const visibleWeapon=()=>held.visible||tubeAligned?gun:actors.get('me'+heldId)?.weapon;
 const weaponFX=op?createWeaponFX(T,{op,site,camera,quality,weapon:visibleWeapon,plate:id=>actors.get(id)?.face,actor,keep,flash,burst,bloodOf}):null;
 if(weaponFX)root.add(weaponFX.mesh);
 const blastClouds=op?createBlastClouds(T,{site,keep,later,geometry:ballG}):null;
 const instruments=createInstrumentView(T,{op,site,root,keep});
 const guardView=marineShield(T,{op,keep,root,camera});
 const squadView=createFireteamView(T,{op,site,root,keep,buildWeapon,burst,arrival:view.root?.userData.arrivalDropship});
 const stores=createStoresView(T,{site,root,keep,actor,boxG,ballG});
 const dispatchGuide=createDispatchGuidance(T,{op,root,keep,boxG});
 const finishFor=id=>op?.arsenal.service?.(id)?.finish??(armProfile(id)?.finish?editionFor(armProfile(id)):wear.finish);
 const looseArms=createGroundArmView(T,{actor,op,finishFor,wear:setArmWear});
 const slings=op?.armed&&op.arsenal?.active&&op.allowed?createSlings(T,op,finishFor):null;
 const holdPosture=createWatchPosture();
 let loadout=null,support=null,leftTracker=null;
 function hold(id){
  if(heldId===id)return;pumpShotAt=-Infinity;if(heldId===grenadeAim?.weapon)grenadeShotAt=-Infinity;gun?.userData.dispose?.();if(heldArms)release(heldArms);heldId=id;held.clear();support=null;gun=null;heldArms=null;offHand=null;ledPlane?.removeFromParent();if(trackerDisplay){trackerDisplay.plane.removeFromParent();trackerDisplay.plane.visible=false;}ledText='';if(!id)return;
  loadout={parts:op?.arsenal.service?.(id)?.parts,finish:finishFor(id),hmsEnabled:op?.sight?.equipped??op?.hms!==false};
  gun=id==='loader'?null:buildWeapon(id,loadout.finish,loadout.parts);
  if(id==='loader')return;
  const k=gun.scale.x,u=gun.userData;gun.traverse(o=>{o.castShadow=false;});
  const tone=(profile.tone??1)%5,pi=u.pistol;held.add(gun);offHand=null;if(figuresReady()){const pair=buildHeldArms(u,{look:myLook,skin:tone,sex:mySex});offHand=pair.children[1];heldArms=pair;held.add(pair);}else{held.add(buildForearm([-.2,-.36,-.42],[-.008,-.07*k,-.045],{look:myLook,skin:tone}));held.add(offHand=buildForearm([.27,-.36,-.02],pi?[.03,-.075,-.02]:[u.fore[0]*k+.022,u.fore[1]*k-.045,u.fore[2]*k-.03],{look:myLook,skin:tone,left:true}));}
  if(u.single&&offHand)offHand.visible=false;
  if(u.mount)support=createBeltSupport(T,held,u);
  if(u.led){const [x,y,z,w,h,side]=u.led;if(!ledPlane){const c=document.createElement('canvas');c.width=128;c.height=64;ledCtx=c.getContext('2d');ledTex=new T.CanvasTexture(c);ledTex.colorSpace=T.SRGBColorSpace;ledPlane=new T.Mesh(keep(new T.PlaneGeometry(1,1)),keep(new T.MeshBasicMaterial({map:ledTex,toneMapped:false})));ledPlane.material.color.setScalar(2.2);}ledPlane.position.set(x,y,z);ledPlane.scale.set(w,h,1);ledPlane.rotation.y=typeof side==='number'?side:Math.PI;ledPlane.name='player-rounds';gun.add(ledPlane);
   if(u.ledMirror){const [x,y,z,w,h,angle]=u.ledMirror,repeat=ledPlane.clone();repeat.name='rail-rounds';repeat.position.set(x,y,z);repeat.rotation.y=angle;repeat.scale.set(w,h,1);gun.add(repeat);}const led=gun.getObjectByName('led');if(led)led.visible=false;}
 }

 function led(text){if(!ledTex||text===ledText)return;ledText=text;ledCtx.fillStyle='#140202';ledCtx.fillRect(0,0,128,64);ledCtx.fillStyle='#ff3a20';ledCtx.font='bold 58px monospace';ledCtx.textAlign='center';ledCtx.fillText(text,64,51);ledTex.needsUpdate=true;}
 const cloakMat=keep(new T.MeshStandardMaterial({color:0xbfd8d8,transparent:true,opacity:.1,roughness:.05,metalness:.6}));
 function actor(key,make){let a=actors.get(key);if(!a){a=make();actors.set(key,a);root.add(a.root);a.seen=true;}a.seen=true;return a;}
 const place=(h,o,k)=>{h.root.position.set(o.x,(o.y??0),o.z);if(h.first===undefined){h.root.rotation.y=o.yaw??0;h.first=1;}else turn(h.root,o.yaw??0,k);
  if(h.detail){const d=Math.hypot(o.x-camera.position.x,o.z-camera.position.z)*camera.fov/74;h.detail(quality<.5||d>(h.far?5:6));}};
 // Three shapes of trace, each with the numbered marker the squad sets down beside it.
 const traceModel=k=>{const g=new T.Group(),A=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(keep(geo),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},dk=mat('gund',0x1d2022,{rough:.5,metal:.6}),st=mat('steel',0x8b9294,{rough:.34,metal:.8}),cl=keep(new T.MeshLambertMaterial({color:0x2b3122})),cd=mat('trcard',0x8d8b7e,{rough:.5,metal:0}),rd=mat('trstripe',0xa8301c,{rough:.6,metal:0});
  if(k==='badge'){for(let i=0;i<4;i++)A(new T.BoxGeometry(.13-i*.018,.006,.1-i*.012),cl,-.05+i*.018,.004+i*.005,(i%2-.5)*.02,(i%2-.5)*.09,i*.45,(i%3-1)*.07);A(new T.BoxGeometry(.088,.004,.056),cd,.02,.026,.01,.06,.5,.05);A(new T.BoxGeometry(.088,.005,.012),rd,.012,.0268,-.006,.06,.5,.05);A(new T.TorusGeometry(.09,.004,8,28,4.2),dk,-.05,.02,-.05,Math.PI/2);}
  else if(k==='burn'){const blot=(R,n,q)=>{const h=new T.Shape();for(let i=0;i<=n;i++){const a=i/n*6.2832,r=R*(.62+.24*Math.sin(a*3+q)+.2*Math.sin(a*7+q*2.3)+.1*Math.sin(a*13+q));i?h.lineTo(Math.cos(a)*r,Math.sin(a)*r):h.moveTo(Math.cos(a)*r,Math.sin(a)*r);}return new T.ShapeGeometry(h);},soot=c=>keep(new T.MeshLambertMaterial({color:c}));A(blot(.36,90,1),soot(0x15120f),0,.004,0,-Math.PI/2);A(blot(.25,70,2.4),soot(0x050404),.02,.006,.01,-Math.PI/2);for(let i=0;i<7;i++)A(blot(.05,26,i),soot(0x0a0807),Math.sin(i*2.4)*.4,.004,Math.cos(i*2.4)*.36,-Math.PI/2);for(let i=0;i<6;i++)A(new T.SphereGeometry(.011+i%2*.006,12,10),st,Math.sin(i*2.1)*.25,.01,Math.cos(i*1.7)*.23);A(new T.BoxGeometry(.24,.012,.16),dk,.05,.022,.02,.12,.6,.1);}
  else{A(new T.BoxGeometry(.2,.045,.125),dk,0,.024,0);A(new T.BoxGeometry(.1,.006,.062),mat('trglass',0x15201c,{rough:.15,metal:.2}),-.03,.048,-.012);for(const x of [-.052,-.008])A(new T.CylinderGeometry(.014,.014,.004,18),cd,x,.053,-.012);for(let i=0;i<4;i++)A(new T.BoxGeometry(.018,.01,.02),i?st:rd,-.066+i*.025,.05,.043);A(new T.CylinderGeometry(.028,.028,.006,20),st,.066,.048,-.01);}
  const yl=mat('trmark',0xd9a520,{rough:.6,metal:0});A(new T.CylinderGeometry(.002,.055,.13,4),yl,.3,.065,.12,0,Math.PI/4);const lamp=A(new T.SphereGeometry(.013,12,10),keep(new T.MeshStandardMaterial({color:0x100a02,emissive:0xffb340,emissiveIntensity:2})),.3,.138,.12);g.userData.lamp=lamp;return g;};
 const lootBox=k=>{const g=new T.Group(),B=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(keep(new T.BoxGeometry(w,h,d)),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);},ol=mat('crate',0x4d5340,{rough:.7,metal:.3}),dk=mat('gund',0x1d2022,{rough:.5,metal:.6}),lamp=mat('lt'+k,0x05100c,{emissive:k==='ammo'?0xffb340:k==='med'?0xff5a4a:0x7fe0ff,glow:2.2});
  if(k==='intel'){B(.3,.02,.22,dk,0,.03,0);B(.25,.012,.17,lamp,0,.045,0);}else{B(.46,.24,.3,k==='med'?mat('white',0xb9bdb8,{rough:.6}):ol,0,.12,0);B(.48,.03,.32,dk,0,.25,0);B(.12,.05,.012,lamp,0,.17,.156);}return g;};
 const beacon=new T.Mesh(keep(new T.CylinderGeometry(.62,.62,.03,28,1,true)),beaconMat);root.add(beacon);
 const apc=op?.vehicle&&!op.rig?paintIssued(T,buildApc(),'m577',wardrobe?.motorPaint):null;if(apc){root.add(apc);apc.userData.outside=true;}let cabin=null;
 const flags=(op?.site.flags??[]).map(q=>buildFlag(q));
 const crewFigure=(id,o,seed,face=null,bare=false,tool=null)=>{if(airless){const c=CREW[id]??{skin:face?.skin??1,hair:face?.hair??1};return buildHuman({outfit:'marine',sex:c.sex,skin:c.skin,hair:c.hair,seed:c.seed??seed,look:VACUUM_LOOK,finish:wear.finish,...(bare?{weapon:null}:tool?{weapon:tool}:{})});}const c=CREW[id]??{outfit:'marine',skin:face?.skin??1,hair:face?.hair??1,seed:Number(id.slice(3))+4};return buildHuman({outfit:o??c.outfit,sex:c.sex,skin:c.skin,hair:c.hair,seed:c.seed??seed,helmet:c.helmet,weapon:bare?null:tool??(o?undefined:c.outfit==='marine'?null:undefined),look:(o??c.outfit)==='marine'?squadLook(id):null,finish:wear.finish});};
 // A zone's mast: the holder's colours come down, ours go up.
 function buildFlag(q){const g=new T.Group(),y=site.ground(q.x,q.z),steel=mat('steel',0x6c7375,{rough:.4,metal:.7});g.position.set(q.x+2.2,y,q.z+1.2);const add=(geo,m,yy)=>{const o=new T.Mesh(keep(geo),m);o.position.y=yy;o.castShadow=true;g.add(o);return o;};add(new T.CylinderGeometry(.05,.08,7.4,14),steel,3.7);add(new T.CylinderGeometry(.4,.55,.3,20),mat('conc',0x7a786f,{rough:.95}),.1);add(new T.SphereGeometry(.09,16,10),steel,7.42);
  const cloth=ours=>{const c=document.createElement('canvas');c.width=384;c.height=230;const x=c.getContext('2d');x.fillStyle=ours?'#38402c':'#5e2f1c';x.fillRect(0,0,384,230);x.textAlign='center';if(ours){x.strokeStyle=x.fillStyle='#c9c29a';x.lineWidth=7;x.strokeRect(14,14,356,202);x.font='bold 84px sans-serif';x.fillText('USCM',192,146);}else{x.fillStyle='#1c1512';for(let i=0;i<4;i++){x.beginPath();x.moveTo(i*110-60,230);x.lineTo(i*110+60,0);x.lineTo(i*110+100,0);x.lineTo(i*110-20,230);x.fill();}}const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;return t;},tex=[cloth(false),cloth(true)],geo=keep(new T.PlaneGeometry(1.9,1.15,18,6)),m=keep(new T.MeshStandardMaterial({map:tex[0],side:T.DoubleSide,roughness:.95})),f=new T.Mesh(geo,m);geo.translate(.98,0,0);f.castShadow=true;g.add(f);
  const ring=new T.Mesh(keep(new T.RingGeometry(8.86,9,72)),beaconMat);ring.rotation.x=-Math.PI/2;ring.position.set(-2.2,.06,-1.2);g.add(ring);root.add(g);const base=geo.attributes.position.array.slice();
  return{update(dt,o,time){const k=o.objectiveIndex>q.index?1:o.objectiveIndex===q.index?o.seized/100:0,ours=k>=.5;m.map=tex[ours?1:0];f.position.y=1.2+Math.abs(k-.5)*2*5.4;ring.visible=o.objectiveIndex===q.index;const a=geo.attributes.position;for(let i=0;i<a.count;i++){const x=base[i*3];a.setZ(i,Math.sin(x*3.4-time*5.5+base[i*3+1])*.1*x);}a.needsUpdate=true;geo.computeVertexNormals();}};}
 const host=op??walker?.op??null,rideView=host?.rig?createRideView(T,{root,camera,rig:host.rig,site,quality,burst:(...a)=>burst(...a),wetGround:()=>view.rainy,person:()=>buildHuman({outfit:'marine',sex:mySex,look:myLook,skin:(profile.tone??1)%5,hair:profile.hair??1,seed:1,weapon:null,finish:wear.finish}),mate:m=>crewFigure(m.id,'marine',host.mates.indexOf(m),m.face,true)}):null;
 const cameras=op?.grid?createCameraMonitorView(T,{site,devices:op.devices,op,scene,renderer,quality,lang,withCameraLighting:cameraLighting,hide:id=>[camera,beacon,actors.get('m'+id)?.root]}):null;if(cameras)root.add(cameras.root);
 const air={...view.air,heated,lights:[flash,flameLight,...(squadView?.lights??[]),...view.air.lights],torch};
 const weatherFX=createFieldWeatherView(T,{op,scene,camera,quality,air,view});
 if(weatherFX)root.add(weatherFX.root);
 const enemyAction=createEnemyAction(T,{op,camera,quality,actor,keep});
 if(enemyAction)root.add(enemyAction.root);
 const castes=createCasteView(T,{op,keep});
 if(castes)root.add(castes.root);
 let shake=0,gore=true,calm=false;
 return {root,apc,weaponFX,weatherFX,enemyAction,opticView,get sealed(){return !!myLook.sealed||!!myLook.bioSeal&&op.environment.sealed;},cameras,panels,liftView,lockView,podView,cryo,shower:s=>deckView?.shower(s),site:view,air,reflect(c,policy){if(view.root.visible)view.reflect(c,[held,torch],policy);},
  event(e){
   const p=op?.player;
   if(e.type==='hatch'){wells?.hatch(e.id);return;}
   if(rideView&&e.type.startsWith('ride')){rideView.event(e);if(e.type==='rideShot'){tracer(e.from,e.end,tracerMat);if(e.hit&&gore)burst(e.end,bloodOf(e.kind),[0,1,0]);else if(e.wall){burst(e.end,'grit',[0,1,0]);burst(e.end,'dust',[0,1,0],.6);}flash.color.set(0xffc98a);flash.position.set(...e.from);flash.intensity=calm?5:24;shake=Math.max(shake,.14);}else if(e.type==='rideCrash')shake=Math.min(1,e.speed*.09);else if(e.type==='rideHurt'||e.type==='rideHit')shake=Math.max(shake,.4);return p;}
   if(p)holdPosture.event(e,p,op.time);
   weaponFX?.event(e);
   if(e.type==='weaponDrop'){looseArms.release(e,visibleWeapon());return p;}
   if(e.type==='magOut'){stores.drop(e,op.time,visibleWeapon());return p;}
   if(e.type==='reload'&&armProfile(e.weapon)?.eject==='retained-until-reload'){
    const p0=armProfile(e.weapon);
    stores.eject(visibleWeapon(),p,op.time,p0.eject,(op.arsenal.capacity?.(e.weapon)??p0.magCapacity)-op.arsenal.rounds(e.weapon));
   }
   if(e.type==='shot'){
     const profile=armProfile(e.weapon),w=visibleWeapon();
     if(profile?.kind==='stream'||e.secondary===313||profile?.base===298)return p;
     pumpShotAt=op.time;
     if(profile?.kind==='disc')return p;
     if(profile?.eject!=='retained-until-reload')stores.eject(w,p,op.time,profile?.eject);
     if(!['melee','shield'].includes(profile?.kind))shake=Math.max(shake,profile?.kind==='scatter'?.5:.16);
   }
   else if(e.type==='grenadeLaunch'){
    const profile=armProfile(e.weapon);
    if(profile?.mode==='grenade')return p;
    grenadeShotAt=op.time;grenadeAim={weapon:e.weapon,yaw:Math.atan2(e.direction[0],e.direction[2]),pitch:Math.atan2(e.direction[1],Math.hypot(e.direction[0],e.direction[2]))};
    if(profile?.kind==='explosive'){shake=Math.max(shake,.31);return p;}
    const o=new T.Mesh(ballG,fireCore);o.name='m40-launch-flash';
    const pose=k=>{const w=visibleWeapon(),at=new T.Vector3(...e.from),to=new T.Vector3(e.from[0]+e.direction[0],e.from[1]+e.direction[1],e.from[2]+e.direction[2]);if(w?.name===e.weapon&&w.userData.glMuzzle){w.updateWorldMatrix(true,false);at.set(...w.userData.glMuzzle).applyMatrix4(w.matrixWorld);to.set(...w.userData.glMuzzle);to.z+=1;to.applyMatrix4(w.matrixWorld);}o.position.copy(at);o.lookAt(to);o.scale.set(.035*k,.035*k,.09*k);if(flash.color.getHex()===0xffc98a)flash.position.copy(at);};
    pose(1);flash.position.copy(o.position);later(o,.06,pose);flash.color.set(0xffc98a);flash.intensity=calm?3:12;shake=Math.max(shake,.3);}
   else if(e.type==='rocket'){shake=1;}
   else if(e.type==='allyShot'&&e.source!=='sentry'){tracer(e.from,e.to,tracerMat);{const dx=e.to[0]-e.from[0],dz=e.to[2]-e.from[2],L=Math.hypot(dx,dz)||1;flash.position.set(e.from[0]+dx/L*1.1,e.from[1]+.12,e.from[2]+dz/L*1.1);}flash.intensity=calm?3:8;}
   else if(e.type==='enemyShot')enemyAction&&e.id?enemyAction.event(e):tracer(e.from,e.to,enemyTracer);
   else if(e.type==='enemyCanister')enemyAction?.event(e);
   else if(e.type==='ceilingRush'&&!calm)burst([e.x,site.ground(e.x,e.z)+site.height-.14,e.z],'dust',[0,-1,0],.72);
   else if(e.type==='blast'&&(!e.effect||e.effect==='blast'||e.effect==='incendiary')){
    const at=[e.x,e.y??site.ground(e.x,e.z)+.3,e.z];
    if(!site.underwater)blastClouds?.(e,calm);
    if(!site.underwater&&!calm&&e.effect!=='incendiary')burst(at,'ember',[0,1,0]);
    burst(at,'grit',[0,1,0],3);
    if(!site.airless&&!site.underwater)burst(at,'dust',[0,1,0],3);
    shake=1;
   }
   else if(e.type==='kill'){if(e.target)return p;if(op?.chamber){burst([e.x,.79,e.z],'grit',[0,1,0],.72);return p;}if(gore){burst([e.x,.9,e.z],bloodOf(e.kind),[0,1,0],1.6);if(!UNITS[e.kind]&&e.kind!=='neomorph')stain(e.x,e.z,.9);else if(e.kind!=='joe')stain(e.x,e.z,.55,redMat);}}
   else if(e.type==='eggDead'){if(gore)burst([e.x,.5,e.z],'blood',[0,1,0],1.8);stain(e.x,e.z,.7);}
   else if(e.type==='birth'){if(gore){burst([e.x,1.2,e.z],'red',[0,1,0],1.6);stain(e.x,e.z,.7,redMat);}shake=.4;}
   else if(e.type==='drop')burst([e.x,site.ground(e.x,e.z)+.08,e.z],'dust',[0,.3,0],1.6);
   else if(e.type==='hurt')shake=Math.max(shake,.35);
   else if(e.type==='reload')reload=1;
   else if(e.type==='punch'){shake=.6;loaderPunchAt=op.time;}
   return p;
  },
  update(dt,{aim=false,carrying=null,shakeOn=true,fov=74,talking=null,time=0,marker=null,deck=null,goalDeck=null,route=null,goalStar=null,token=null,third=false,goreOn=true,calmOn=false,watch=null}={}){
   gore=goreOn;calm=calmOn;tickPaint(time,calm);equipmentView?.update(camera);sprayLight.copy(view.ambient.color).multiplyScalar(view.ambient.intensity*.8+(view.sun?.intensity??0)*.3+.1);spray.update(dt,sprayLight);
   // Rain that reaches the ground breaks on it; wheels throw up what they roll over.
   if(view.rainy&&view.air.sky?.open&&!op?.environment?.sheltered){drops+=dt*(quality>.8?70:quality>.5?40:14);for(;drops>=1;drops--){const a=Math.random()*6.283,q=1.2+Math.sqrt(Math.random())*9,x=camera.position.x+Math.sin(a)*q,z=camera.position.z+Math.cos(a)*q;spray.emit('splash',[x,site.ground(x,z)+.02,z]);}}
   if(apc&&Math.abs(op.vehicle.speed)>2){wheel+=dt*Math.abs(op.vehicle.speed)*1.4;for(;wheel>=1;wheel--){const v=op.vehicle,k=Math.random()<.5?-1:1,x=v.x+Math.cos(v.yaw)*k*1.2-Math.sin(v.yaw)*2.4,z=v.z-Math.sin(v.yaw)*k*1.2-Math.cos(v.yaw)*2.4;spray.emit(view.rainy?'splash':'dust',[x,site.ground(x,z)+.15,z],[-Math.sin(v.yaw)*Math.sign(v.speed),.5,-Math.cos(v.yaw)*Math.sign(v.speed)],view.rainy?3:.5);}}
   const p=op?op.player:walker.player,activeWeapon=op?.arsenal.active??op?.arsenal.state.activeWeapon,action=op?.handling,
    profileArm=armProfile(activeWeapon),mods=op?.arsenal.mods,presentation=op?.presentation,
    reading=op?.ammoReading,
    cast=weaponFX?.cast(profileArm),job=toolGesture(op?.tool,profileArm),weaponHandling={action,cast,job,arm:op?.smartMount,pairedOff:op?.arsenal.isDropped?.('m240_incinerator'),count:reading?.count,reserve:op?.arsenal.state.reserve?.[activeWeapon],capacity:reading?.capacity,fraction:reading?.fraction??1,absent:op?.arsenal.feeds?.absent(activeWeapon),pairedAbsent:op?.arsenal.feeds?.absent('m240_incinerator')},
    contact=op?.flameContact,welding=p.welding??null,handId=op?(carrying||p.grip||access?.active||p.vehicle||op.rig&&(op.rig.climb||p.carry||p.fixing)||p.down>0||p.latched?null:p.loader?'loader':presentation?(op.armed||presentation.tool?presentation.id:null):welding?'uscm_hand_welder':p.tracker?'m314_motion_tracker':op.armed&&!p.holstered?activeWeapon:null):null;
   if(contact)flamePacket=contact;flameK=contact&&p.firing?1:Math.max(0,flameK-dt/.06);
   const flameAim=handId===activeWeapon&&flameK>0&&flamePacket?{yaw:Math.atan2(flamePacket.direction[0],flamePacket.direction[2]),pitch:Math.atan2(flamePacket.direction[1],Math.hypot(flamePacket.direction[0],flamePacket.direction[2]))}:null,autoAim=profileArm?.smart&&handId===activeWeapon?op.smartgunAim():null,grenadeAge=op?op.time-grenadeShotAt:Infinity,launchAim=handId===grenadeAim?.weapon&&grenadeAge>=0&&grenadeAge<.12?grenadeAim:null,acceptedAim=launchAim??flameAim;
   const loaderEye=updateLoader(dt,p,time);
   // Camera
   // In the field the active sight and reticle are 1.60 m above the
   // player's feet. Stand at full height again for unarmed interactions.
   const sightHeight=op?.armed&&!p.unarmed&&!p.welding&&!access?.active&&!p.grip?1.60:1.66;
   const moving=p.moving||0;bob+=dt*(op?3.5*moving:moving)*2.1;const eyeH=p.lying?.82:p.vehicle&&!rideView?2.95:p.loader?2.5:p.down>0?.35:p.crouch?1.05:sightHeight,step=p.vehicle||site.zeroG?0:Math.min(1,op?moving:moving/3.5);
   camera.userData.h=(camera.userData.h??eyeH)+(eyeH-(camera.userData.h??eyeH))*Math.min(1,dt*9);shake=Math.max(0,shake-dt*3);const sh=shakeOn?shake:0;
   camera.position.set(p.x,(p.y??0)+camera.userData.h+Math.sin(bob*2)*.022*step,p.z);
   const seat=p.vehicle&&!rideView?SEATS[p.seat]:null;shared.dry.value=seat?4.2:0;
   if(seat){const v=op.vehicle,s=Math.sin(v.yaw),c=Math.cos(v.yaw),[x,y,z]=seat.eye,b=Math.sin(time*23)*.0025*Math.min(1,Math.abs(v.speed)/3);camera.position.set(v.x+x*c+z*s,site.ground(v.x,v.z)+y+b,v.z-x*s+z*c);}
   else if(p.vehicle&&!rideView){const v=op.vehicle;camera.position.x-=Math.sin(p.yaw)*5.2;camera.position.z-=Math.cos(p.yaw)*5.2;camera.position.y+=1.6;}
   if(loaderEye)camera.position.copy(loaderEye);
   camera.rotation.set(p.pitch+Math.sin(time*61)*.008*sh+(p.recoil??0)*.012,p.yaw+Math.PI+Math.sin(time*47)*.007*sh,Math.sin(bob)*.003*step+(p.down>0?.5:0)+(site.zeroG?Math.sin(time*.5)*.03:0),'YXZ');
   if(rideView&&!op)rideView.update(dt,{op:host,time});if(rideView){rideView.eye(p,{calm,time});if(rideView.inside(p))shared.dry.value=3.4;}
   if(presentation?.aux||handId==='m314_motion_tracker'||handId==='uscm_hand_welder')aimK=0;else aimK+=((aim&&handId&&handId!=='loader'&&!action&&!presentation?.down?1:0)-aimK)*Math.min(1,dt*10);
   const optical=handId&&handId===activeWeapon&&!presentation?.aux&&!action&&!presentation?.down&&
    (!profileArm?.smart||op.smartMount?.ready)?op.optic:null;
   const zoom=magnifiedFov(fov,optical?.zoom??1),eye=optical?.tube?Math.min(1,aimK*1.35):0;
   const f=fov+(zoom-fov)*aimK;if(Math.abs(camera.fov-f)>.05){camera.fov=f;camera.updateProjectionMatrix();}
   // Over the shoulder: the camera backs off until something solid stops it, and still looks exactly where the shot will land.
   const out=third&&eye<.64&&!walker?.pods?.active&&!walker?.airlock?.s.suited&&!walker?.lift?.inside(site.deck,p)&&!access?.active&&!p.vehicle&&!op?.rig?.climb&&!(p.down>0)&&!p.latched;tubeAligned=eye>=.83;held.visible=!out&&!tubeAligned;camera.layers.mask=(camera.layers.mask&~4)|(p.loader?(out?4:0):initialHeadLayer);
   if(out){const cp=Math.cos(p.pitch),d=[Math.sin(p.yaw)*cp,Math.sin(p.pitch),Math.cos(p.yaw)*cp],e=[p.x,camera.position.y,p.z],side=p.loader?-.85:-.48*(1-aimK*.25),back=p.loader?4.6:1.95-aimK*.75,to=[-d[0]*back+Math.cos(p.yaw)*side,-d[1]*back+.16,-d[2]*back-Math.sin(p.yaw)*side],L=Math.hypot(...to),u=to.map(q=>q/L),free=Math.max(.35,Math.min(L,rayDistance(site,e,u,L+.35)-.3))*(1-eye),far=Math.max(3.5,rayDistance(site,e,d,40));
    camera.position.set(e[0]+u[0]*free,Math.max((p.y??0)+.25,e[1]+u[1]*free),e[2]+u[2]*free);camera.lookAt(e[0]+d[0]*far,e[1]+d[1]*far,e[2]+d[2]*far);camera.rotation.z+=0;}
   guardView?.update(dt,out,calm);
   // Weapon
   if(presentation?.aux&&!leftTracker)leftTracker=createSideTracker(T,camera,{look:myLook,skin:(profile.tone??1)%5,sex:mySex});
   const receiver=leftTracker?.move(out,presentation,bob,step);
   if(receiver)weaponHandling.receiver=receiver;
   if(op){hold(handId);led(op.arsenal.activeLed??op.arsenal.state.activeLed);}
   weaponHandling.posture=holdPosture.step(gun?.userData.drill,handId,dt,p,op?.time??time,
    {action,aim:aimK,blocked:!!(acceptedAim||autoAim||receiver||job||cast||p.welding||presentation?.down),
     tired:Math.min(1,(op?.body?.s.breath??0)*.28),calm});
   reload=action?.action==='reload'?0:op&&p.reloading>0?Math.min(1,reload+dt*5):Math.max(0,reload-dt*5);
   if(gun){setArmWear(gun,handId===activeWeapon?op.arsenal.wear:0);const shift=animateWeapon(gun,op.time-pumpShotAt,op.time-grenadeShotAt,{remaining:p.reloading,duration:4.2,...weaponHandling});if(heldArms){heldArms.userData.pump?.(shift);heldArms.userData.smartgunService?.(gun.userData.serviceGrip??null);}else if(offHand){offHand.userData.pumpRestZ??=offHand.position.z;offHand.position.z=offHand.userData.pumpRestZ+shift;}const sg=!!gun.userData.hip,pi=Boolean(gun.userData.pistol),rec=(p.recoil??0)*.022,sp=op.player.moving>1.35?1:0;held.userData.s=(held.userData.s??0)+(sp-(held.userData.s??0))*Math.min(1,dt*7);const s=held.userData.s*(1-aimK);
    held.position.set((sg?.25:pi?.15:.17)*(1-aimK)+Math.cos(bob)*.008*step*(1-aimK),(sg?-.27:pi?-.17:-.2)*(1-aimK)+aimK*(sg?-.2:gun.userData.top?-gun.userData.top-.008:pi?-.115:-.137)+Math.sin(bob*2)*.007*step-reload*(sg?.03:.13)-s*.07,-(pi?.46:.4)+rec);held.rotation.set(rec*1.4+reload*(sg?.18:.55)+s*.32,Math.PI+(sg?.02:.035)*(1-aimK)+s*.62,reload*(sg?.08:.35));if(sg&&autoAim){held.quaternion.copy(camera.quaternion).invert().multiply(smartQ.setFromEuler(smartEuler.set(-autoAim.pitch,autoAim.yaw,0,'YXZ')));held.rotateX(rec*1.4+reload*(sg?.18:.55)+s*.32);held.rotateZ(reload*.08);}}
   if(gun&&handId===activeWeapon&&profileArm){
    viewHandling(held,action,{profile:profileArm,drill:gun.userData.drill,posture:weaponHandling.posture,mass:gun.userData.drill?.mass??profileArm.weightKg+(mods?.weight??0),hip:gun.userData.hip,pistol:gun.userData.pistol,
     clock:op.time,delta:dt,yaw:p.yaw,pitch:p.pitch,aim:aimK,speed:moving,calm,
     tired:Math.min(1,(op.body?.s.breath??0)*.28),grounded:p.grounded,crouch:p.crouch,vy:p.vy,
     strafe:((p.vx??0)*Math.cos(p.yaw)-(p.vz??0)*Math.sin(p.yaw))*.18,constrained:!!(autoAim||acceptedAim),
     swing:['melee','shield'].includes(profileArm.kind)?op.time-pumpShotAt:Infinity});
    if(cast){
     const {extend:e,lower:k,disc}=cast;
     held.position.x+=k*.082-e*(disc?.19:.071);
     held.position.y+=e*.079-k*.32;held.position.z+=k*.108-e*.167;
     held.rotateX(.48*k-.34*e);held.rotateZ((disc?-.87:-.43)*e+.24*k);
    }
    if(job){
     held.position.z-=(job.close?.127:.052)*job.power;
     held.position.y+=job.close?.058*job.stroke:.036*job.power;
     if(job.close){held.rotateX(-.48*job.stroke);held.rotateZ(.21*job.stroke);}
    }
    if(!out&&!tubeAligned&&!gun.userData.mount)opticView?.align(held,gun,optical,aimK);
   }
   if(gun?.userData.tracker){held.position.set(-.09+Math.cos(bob)*.003*step,-.015+Math.sin(bob*2)*.003*step,-.26);held.rotation.set(0,Math.PI,0);}
   if(gun&&presentation?.down){
    const k=presentation.down;
    held.position.y-=k*(gun.userData.hip?.93:.79);held.position.z+=k*.118;
    held.rotateX(k*.97);held.rotateZ(k*(presentation.tool?.35:-.35));
   }
   // The hand that works: it leaves the weapon, goes to the thing, and moves with it.
   const separateHand=!(gun?.userData.single||gun?.userData.tracker),busy=!p.vehicle&&!p.loader&&separateHand&&(p.reach??0)>0?1:0;touch+=(busy-touch)*Math.min(1,dt*(busy?11:7));if(busy&&!armReady){armReady=true;const tone=(profile.tone??1)%5;if(figuresReady()){const pair=buildHeldArms({grip:[-.07,-.1,.05],fore:[.03,-.07,.5]},{look:myLook,skin:tone,sex:mySex});reachArm.add(pair.children[1]);}else reachArm.add(buildForearm([.2,-.3,-.1],[.03,-.03,.42],{look:myLook,skin:tone,left:true}));}
   reachArm.visible=touch>.02&&!out&&!p.loader&&separateHand;if(reachArm.visible){const q=1-touch,w=p.device?.kind==='wheel'||p.panel?.door.mode==='crank'?1:p.device?.kind==='terminal'||p.device?.kind==='keypad'?.35:0;reachArm.position.set(Math.cos(time*7)*.045*w-q*.1,-.05-q*.34+Math.sin(time*(w<.5?13:7))*.045*w,q*.2);}
   // One left hand: off the weapon while it works.
   if(offHand)offHand.visible=touch<.12&&!gun?.userData.single&&!receiver;
   if(p.grabbedBy&&!out&&held.visible){held.position.y-=.113*(1-aimK);held.position.z+=.128*(1-aimK);}
   if(separateHand){held.position.y-=touch*.09;held.position.x+=touch*.05;}
   // The hands leave the weapon for the wound, or for the harness of whoever is down.
   if(nurse){const b=op.body.s;nursing=nurse.update(dt,time,{care:b.care,drag:Boolean(b.drag),hide:Boolean(p.vehicle||p.loader||p.latched||p.down>0),third:out,gore});held.position.y-=nursing*(b.drag?.05:.42);held.rotation.x+=nursing*(b.drag?.12:.5);if(offHand&&nursing>.1)offHand.visible=false;const sway=b.breath*.006+b.shaking*.004+b.chill*.003;held.position.x+=Math.sin(time*(1.6+b.breath*2.2))*sway+Math.sin(time*23)*b.shaking*.0016+Math.sin(time*17)*b.chill*.0016;held.position.y+=Math.sin(time*(3.2+b.breath*4.4))*sway;}
   if(acceptedAim)held.quaternion.copy(camera.quaternion).invert().multiply(smartQ.setFromEuler(smartEuler.set(-acceptedAim.pitch,acceptedAim.yaw,0,'YXZ')));
   const seam=welding&&gun?.userData.tool?welding:job&&!job.close?job:null;
   if(seam){const at=new T.Vector3(...seam.at),from=(seam===welding?new T.Vector3(.15,-.17,-.46):held.position.clone()).applyQuaternion(camera.quaternion).add(camera.position),d=at.sub(from);held.quaternion.copy(camera.quaternion).invert().multiply(smartQ.setFromEuler(smartEuler.set(-Math.atan2(d.y,Math.hypot(d.x,d.z)),Math.atan2(d.x,d.z),0,'YXZ')));}
   if(support&&!out)support.pose(weaponHandling.arm,action,aimK,calm);
   if(heldArms&&!out){
    const working=action?.action==='inspect'||action?.action==='check'||action?.action==='reload';
    const k=working?Math.min(1,action.progress*6,(1-action.progress)*6):receiver?.98:gun?.userData.tracker?.8:
     (weaponHandling.posture?.grip??0)*.49;
    const toss=cast?.id===handId?cast:null;
    heldArms.userData.follow(held,support?Math.max(.85,k):toss?Math.max(k,toss.extend,toss.lower):Math.max(k,job?.power??0),toss?.open);
   }
   wells?.update(dt,time,{aimed:op?.player.prompt==='wellUp'||op?.player.prompt==='wellDown'?op.player.well:null,use:op?.player.use??0,deck:op?.player?site.deckAt(op.player.x):null});handles.update(dt,time,{index:op?op.objectiveIndex:-1,aimed:p.device??null,use:p.device&&p.useNeed?Math.min(1,p.use/p.useNeed):0,deck,goal:goalDeck});landView?.update(dt,time,{aimed:p.device??null,use:p.use??0,moving:p.moving??0,third:out,working:touch>.3});deckView?.update(dt,time,{aimed:p.device??null,use:p.use??0,lying:p.lying?1:0,route,goal:goalStar,token});
   weldArc.visible=Boolean(welding);weldLight.intensity=0;
   if(welding){const glow=calm?.8:.8+.2*Math.sin(time*71);work+=dt*(calm?8:55);for(;work>=1;work--)burst(welding.at,'weldspark',[0,.2,1],1);weldArc.position.set(...welding.at);weldArc.scale.setScalar(.004*glow);weldLight.position.copy(weldArc.position);weldLight.intensity=(calm?.22:.5)*glow;}
   else if(op&&p.device?.kind==='wheel'&&p.use>0&&(p.reach??0)>0){work+=dt*9;for(;work>=1;work--){const q=handles.source(p.device);if(q)burst(q.at,'dust',q.dir,.6);}}
   // Lights
   opticView?.update(out&&!optical?.tube?null:optical,aimK,op,time);
   const torchState=op?.light;
   const on=op?(p.torch&&!(rideView&&p.vehicle)&&op.arsenal.state.torchBatteryPct>0):false,dir=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion);torch.position.copy(camera.position).addScaledVector(dir,.72);torch.position.y-=.05;torchTarget.position.copy(camera.position).addScaledVector(dir,8);if(out){torch.position.set(p.x+Math.sin(p.yaw)*.45,(p.y??0)+(p.crouch?1:1.5),p.z+Math.cos(p.yaw)*.45);torchTarget.position.copy(torch.position).addScaledVector(dir,8);}if(on){const near=Math.min(4,rayDistance(site,[camera.position.x,camera.position.y,camera.position.z],[dir.x,dir.y,dir.z],4),dir.y<-.05?(camera.position.y-(p.y??0))/-dir.y:4);glare+=((.12+.88*Math.pow(near/4,1.5))-glare)*Math.min(1,dt*6);}const rail=handId===activeWeapon&&mods?.light;
   if(rail&&on&&gun?.userData.accessory&&!out)torch.position.copy(gun.localToWorld(new T.Vector3(...gun.userData.accessory)));
   torch.angle=torchState?.cone??(rail?.31:.46);
   const gain=torchState?(calm&&torchState.charge>0?Math.max(.63,torchState.brightness):torchState.brightness)*torchState.lumens:rail?1.38:1;
   torch.intensity=on?(site.indoor?38:44)*glare*gain:0;flash.intensity*=Math.exp(-dt*22);
   if(bounce){
    const working=['inspect','check','reload'].includes(action?.action),level=working?Math.min(1,action.progress*6,(1-action.progress)*6):0;
    bounce.position.set(-.157,.208,.089).applyQuaternion(camera.quaternion).add(camera.position);
    bounce.intensity=gun&&!out?(on?.39:Math.min(.18,view.ambient.intensity*.095))+level*(on?1.24:.45):0;
   }
   if(weatherFX)shared.dry.value=Math.max(shared.dry.value,weatherFX.dry);
   view.update(dt,camera.position,{alarm:op&&(op.holdLeft>0&&op.player.holding)?1:0,dark:!calm&&op?.environment?.lightsOut,off:Boolean(site.dark),sentryCommandContext:op?.sentryCommandContext?.(),chartPoint:site.deckBounds?p:null});
   for(const a of actors.values()){if(a.deckHidden){a.root.visible=true;a.deckHidden=false;}a.seen=false;}
   if(out&&!p.loader){const id=handId,h=actor('me'+id+(receiver?'/tracker':''),()=>buildHuman({receiver:!!receiver,outfit:'marine',sex:mySex,look:myLook,skin:(profile.tone??1)%5,hair:profile.hair??1,seed:1,weapon:id,finish:wear.finish,...loadout})),fw=Math.min(6,op?moving*3.5:moving);h.root.name='player-body';if(h.bioSeal)h.bioSeal.visible=op.environment.sealed;if(h.weapon)setArmWear(h.weapon,handId===activeWeapon?op?.arsenal.wear:0);place(h,p,dt*14);animateHuman(h,dt,{speed:fw,gripPoint:p.grip??carrying,aim:op?(p.firing||aim?1:.35):.1,pitch:p.pitch,crouch:p.crouch,float:site.zeroG,shotAge:op?op.time-pumpShotAt:Infinity,grenadeAge:op?op.time-grenadeShotAt:Infinity,weaponReload:p.reloading??0,weaponHandling,weaponYaw:acceptedAim?Math.atan2(Math.sin(acceptedAim.yaw-h.root.rotation.y),Math.cos(acceptedAim.yaw-h.root.rotation.y)):autoAim?Math.atan2(Math.sin(autoAim.yaw-h.root.rotation.y),Math.cos(autoAim.yaw-h.root.rotation.y)):0,weaponPitch:acceptedAim?.pitch??autoAim?.pitch??null});h.hms?.signal(op?.sight?.state??'online');if(op)wearDressings(T,bands,h,op.body.s.dressed);slings?.update(h,presentation,time,moving);if(h.weapon?.userData.tracker)trackerScreen(h.weapon);}
   else if(gun?.userData.tracker)trackerScreen(gun);
   if(receiver)trackerScreen(receiver.reader,Math.min(1,receiver.level*1.6));
   if(trackerDisplay){trackerDisplay.plane.visible=!!receiver||handId==='m314_motion_tracker';if(trackerDisplay.plane.visible){const b=op.sensor;drawMotionTracker(trackerDisplay.canvas,b?.contacts??op.tracker(30),p.yaw,op.time??time,b?.rangeM??30,b,calm);trackerDisplay.texture.needsUpdate=true;}}
   if(op){
    stores.updateCases(op.time);
    stores.ground(op.arsenal.feeds,op.time,finishFor,p,op.arsenal.service);looseArms.update();
    stores.pointer(p,visibleWeapon(),handId===activeWeapon&&mods?.pointer&&!action);
    for(const e of op.enemies){
     if(site.planetary&&e.post)continue;
     if(e.range){stores.plate(e,op.time);continue;}
     if(e.hidden&&!(p.latched&&p.latched.id===e.id))continue;if(e.hp<=0&&op.time-e.diedAt>16)continue;
     if(e.spec&&castes?.models){
      const target=actor(e.id,()=>castes.models.build(e));place(target,e,dt*11);
      castes.models.pose(target,e,dt,op.time);continue;
     }
     const h=actor(e.id,()=>e.kind==='facehugger'?buildFacehugger(e.id.length):e.kind==='chestburster'?buildChestburster(e.id.length):UNITS[e.kind]?buildHuman({outfit:e.unit==='upp'?'merc':UNITS[e.kind],seed:Number(e.id.slice(1)),skin:Number(e.id.slice(1))%5,hair:Number(e.id.slice(1))%6,scale:e.kind==='yautja'?1.18:e.kind==='joe'?1.03:1}):buildXeno(e.kind,Number(e.id.slice(1))));
     place(h,e,dt*9);const dead=e.hp<=0,sp=dead?0:(e.moving>.05?e.pace??1:0);
     attachToSurface(h,e,site);
     if(e.kind==='chestburster')animateChestburster(h,dt,{speed:sp,dead});else if(e.kind==='facehugger')animateFacehugger(h,dt,{speed:sp,attack:e.attack*2,dead});
     else if(UNITS[e.kind]){animateHuman(h,dt,hostilePose(e,op.time));enemyAction?.pose(h,e);
      if(e.kind==='yautja'){const c=!dead&&e.cloak>.5;if(h.cloaked!==c){h.cloaked=c;h.root.traverse(o=>{if(o.isMesh){o.userData.m??=o.material;o.material=c?cloakMat:o.userData.m;o.castShadow=!c;}});}}}
     else animateXeno(h,dt,xenoPose(e,sp,op.time));
     if(e.casteAction||e.bow)setAttackPose(h,e);
    }
    enemyAction?.update(actors,calm);castes?.update(calm);
    squadView?.reset(dt);
    op.mates.forEach((m,i)=>{
     if(m.aboard||m.extracted)return;
     const tool=m.welding?'uscm_hand_welder':null,key=tool??(m.deploying?'tripod':'');
     const h=actor('m'+m.id+key,()=>crewFigure(m.id,'marine',i,m.face,!!m.deploying,tool));
     place(h,m,dt*8);
     animateHuman(h,dt,squadView?.pose(m,dt)??{speed:m.moving>.05?m.pace??1:0,aim:m.firing>0?1:.25,dead:Boolean(m.down),float:site.zeroG});
     squadView?.tool(m,h,dt,calm);
    });
    op.civilians.forEach(c=>{if(c.safe)return;const h=actor(c.id,()=>buildHuman({outfit:'civil',look:airless?VACUUM_LOOK:null,seed:c.look+3,skin:c.look%5,hair:(c.look*2)%6,weapon:null,scale:c.look%4===3?.93:1}));place(h,c,dt*8);animateHuman(h,dt,{speed:c.moving>.05?c.pace??1:0,dead:c.hp<=0,crouch:!c.follow});});
    op.eggs.forEach(g=>{const h=actor(g.id,()=>buildEgg(g.seed));h.root.position.set(g.x,g.y,g.z);animateEgg(h,dt,g.state,g.state==='dead'&&!g.loose?{now:op.time,diedAt:g.diedAt}:null);});
    op.cocoons.forEach(c=>{const h=actor(c.id,()=>buildCocoon(c.look));place(h,c,1);animateCocoon(h,dt,c.state);});
    op.traces.forEach(q=>{const h=actor('trace'+q.id,()=>({root:traceModel(q.shape)}));h.root.position.set(q.x,q.y,q.z);h.root.rotation.y=q.yaw;const l=h.root.userData.lamp;l.visible=!q.read;l.material.emissiveIntensity=1.2+Math.sin(time*3+q.index)*.7;});
    op.loot.forEach(q=>{if(q.taken)return;const h=actor(q.id,()=>({root:lootBox(q.kind)}));h.root.position.set(q.x,q.y,q.z);});
    op.turrets.forEach(q=>{const h=actor(q.id,()=>{const root=buildSentry(),flash=new T.Mesh(ballG,fireCore);flash.name='ua571-muzzle-flash';flash.scale.set(.035,.035,.075);flash.visible=false;(root.userData.muzzle??root).add(flash);return {root,flash};});h.root.position.set(q.x,q.y??0,q.z);h.root.rotation.y=q.yaw;const head=h.root.userData.head;if(head)head.rotation.set(-(q.aimPitch??0),Math.atan2(Math.sin((q.aimYaw??q.yaw)-q.yaw),Math.cos((q.aimYaw??q.yaw)-q.yaw)),0,'YXZ');h.flash.visible=q.firing>0;});
    for(const q of op.projectiles??[]){if(q.kind==='ordnance')continue;const h=actor('projectile'+q.id,()=>{const mesh=new T.Mesh(ballG,grenadeMat);mesh.name='m40-projectile';mesh.userData.projectileId=q.id;mesh.scale.set(.015,.015,.045);return {root:mesh};});h.root.position.set(q.x,q.y,q.z);h.root.lookAt(q.x+q.vx,q.y+q.vy,q.z+q.vz);}
    op.pools.forEach((q,i)=>{if(q.float){const h=actor('p'+q.id,()=>({root:new T.Mesh(beadG,beadMat)})),w=op.time*5+i;h.root.position.set(q.x,q.y,q.z);h.root.scale.set(q.r*(1+Math.sin(w)*.13),q.r*(1+Math.sin(w+2.1)*.13),q.r*(1+Math.sin(w+4.2)*.13));return;}const h=actor('p'+q.x.toFixed(2)+q.z.toFixed(2),()=>{const o=new T.Mesh(poolG[Math.abs(Math.round(q.x*31+q.z*17))%3],q.blood?redMat:acidMat);return{root:o};});h.root.position.set(q.x,site.ground(q.x,q.z)+.03+i*.0006,q.z);h.root.scale.setScalar(q.r*Math.min(1,(q.until-op.time)/2));});
    op.flares.forEach((q,i)=>{if(q.until<op.time)return;const h=actor('f'+q.until,()=>({root:new T.Mesh(ballG,basic(0xff6a50,1))}));h.root.position.set(q.x,site.ground(q.x,q.z)+.06,q.z);h.root.scale.setScalar(.05);const l=flareLights[i%2];l.position.set(q.x,site.ground(q.x,q.z)+.5,q.z);l.intensity=26*(.85+Math.sin(time*31)*.15);});
    if(!op.flares.some(q=>q.until>op.time))flareLights.forEach(l=>l.intensity=0);
    if(apc){const v=op.vehicle;apc.visible=!seat;apc.position.set(v.x,v.y??site.ground(v.x,v.z),v.z);apc.rotation.set(v.pitch??0,v.yaw,v.roll??0,'YXZ');animateApc(apc,dt,{doorOpen:Math.abs(v.speed)<.1&&!p.vehicle});apc.userData.wheels.forEach(w=>w.rotation.x+=v.speed*dt/(apc.userData.radius??.62));apc.userData.turret.rotation.y=p.vehicle?(p.seat==='turret'?p.yaw:v.gun??v.yaw)-v.yaw:0;
     if(seat){cabin??=(()=>{const q=buildInterior(T,{renderer,scene,quality,withCameraLighting:cameraLighting,transmitter:id=>actors.get('m'+id)?.root});root.add(q.group);return q;})();cabin.group.visible=true;cabin.update(dt,op,p.seat,[apc,held,beacon]);}else if(cabin)cabin.group.visible=false;}
    rideView?.update(dt,{op:host,time});
    flags.forEach(f=>f.update(dt,op,time));
   }else for(const n of walker.npcs){if(n.hidden){const h=actors.get('n'+n.id);if(h){h.seen=true;h.root.visible=false;}continue;}const h=actor('n'+n.id,()=>n.outfit?buildHuman({outfit:n.outfit,seed:n.i+3,skin:n.i%5,hair:n.i%6}):n.look!==undefined?buildHuman({outfit:n.job==='child_family'?'civil':n.job==='maintenance_synth'?'joe':n.job==='miner_tech'||n.look%5===0?'tech':'civil',sex:n.sex,child:n.child,seed:n.look,skin:n.look%5,hair:n.look%6,weapon:null,scale:n.child?.72:n.look%6===5?.93:1}):crewFigure(n.id,null,n.i));if(n.crowd){h.root.visible=true;if(n.snap){h.first=undefined;n.snap=false;}}place(h,n,dt*7);if(n.bed){h.root.position.set(n.x+Math.sin(n.yaw)*.62,n.bed,n.z+Math.cos(n.yaw)*.62);for(let i=h.laid?0:8;i>0;i--)animateHuman(h,.25,{dead:true});h.laid=true;animateHuman(h,dt,{dead:true});continue;}animateHuman(h,dt,{speed:n.moving,sit:n.sit,talk:talking===n.id||n.chat});}
   instruments?.update(calm);
   weaponFX?.update(dt,calm,gore);
   beacon.visible=Boolean(marker);if(marker){beacon.position.set(marker.x,site.ground(marker.x,marker.z)+.03+Math.abs(Math.sin(time*1.6))*.06,marker.z);beaconMat.opacity=.25+.2*Math.sin(time*3.2);}
   // Only chart-backed sites need this mask; FPS arms and the held weapon are
   // camera children, outside this actor map. Restore on the next update before
   // normal NPC visibility is evaluated, so a hidden NPC stays hidden.
   if(decked){const active=site.deckAt(p.x);for(const a of actors.values())if(a.seen&&a.root.visible&&site.deckAt(a.root.position.x)!==active){a.root.visible=false;a.deckHidden=true;}}
   for(const [k,a] of actors)if(!a.seen){a.hms?.dispose();a.weapon?.userData.dispose?.();a.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});root.remove(a.root);actors.delete(k);}
   for(let i=fx.length;i--;){const q=fx[i];q.life-=dt;if(q.life<=0){root.remove(q.o);fx.splice(i,1);}else q.step(q.life/q.max);}
   if(flameK>0)flameStops=site.doors.flatMap(q=>doorSolids(q));
   updateFlame();
   weatherFX?.update(dt,{third:out,calm});
   dispatchGuide?.update();
   cameras?.update(dt);
   if(liftView){
    const riding=liftView.update(p,camera,goalDeck,calm);
    const isolated=lockView?.update(p,time,calm)??false;
    if(isolated)liftView.root.visible=false;
    root.visible=view.root.visible=!(riding||isolated);
   }
   panels?.update(dt,p,{third:out,calm});
   if(cryo?.update(dt,watch,calm)||podView?.update(dt,time,calm)||p.grip||access?.active)held.visible=reachArm.visible=false;
  },
  dispose(){castes?.dispose();enemyAction?.dispose();weatherFX?.dispose();leftTracker?.dispose();guardView?.dispose();squadView?.dispose();equipmentView?.dispose();opticView?.dispose();bounce?.dispose();slings?.dispose();loadKit?.drop();camera.layers.mask=(camera.layers.mask&~4)|initialHeadLayer;cryo?.dispose();podView?.dispose();lockView?.dispose();liftView?.dispose();panels?.dispose();cameras?.dispose();rideView?.dispose();landView?.dispose();shared.dry.value=0;weaponFX?.dispose();spray.dispose();cabin?.dispose();nurse?.dispose();bands?.dispose();gun?.userData.dispose?.();if(heldArms)release(heldArms);for(const a of actors.values()){a.hms?.dispose();a.weapon?.userData.dispose?.();if(a.root.name==='ua571c'&&a.root.userData.shapeStatus==='APPROXIMATE_FALLBACK')root.remove(a.root);}trackerDisplay?.plane.removeFromParent();camera.remove(held);camera.remove(reachArm);wells?.dispose();handles.dispose();deckView?.dispose();release(root);scene.remove(root);view.dispose();for(const o of own)o.dispose?.();ledTex?.dispose();torch.dispose?.();weldLight.dispose?.();}
 };
}
