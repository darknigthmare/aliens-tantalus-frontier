// V192 — Draws the living part of a play space: people, creatures, vehicles, shots, pools, flares and the weapon in hand.
import {initFigures,buildHuman,animateHuman,buildXeno,animateXeno,buildFacehugger,animateFacehugger,buildApc,buildSentry,buildWeapon,buildForearm,buildLoader,mat} from './figures.mjs';
import {createSiteView} from './site-view.mjs';
import {CREW} from '../game/crew.mjs';
import {readWardrobe,outfitById} from '../game/wardrobe.mjs';
const UNITS={joe:'joe',merc:'merc',pirate:'pirate',yautja:'yautja'};
const turn=(o,yaw,k)=>{o.rotation.y+=Math.atan2(Math.sin(yaw-o.rotation.y),Math.cos(yaw-o.rotation.y))*Math.min(1,k);};

export function createGameView(T,scene,camera,site,{sky=null,hazard=null,quality=1,profile={},wardrobe=null,op=null,walker=null,renderer=null}={}){
 initFigures(T);const view=createSiteView(T,scene,site,{sky,hazard,quality,renderer}),root=new T.Group();scene.add(root);
 const wear=readWardrobe(wardrobe),myLook=outfitById(wear.outfit).look,squadLook=outfitById(wear.squad).look;
 const actors=new Map(),fx=[],own=[];const keep=o=>{own.push(o);return o;};
 const torch=new T.SpotLight(0xf3f6ff,0,38,.46,.55,1.25),torchTarget=new T.Object3D();torch.castShadow=quality>.5&&site.indoor;if(torch.castShadow){torch.shadow.mapSize.set(quality>.8?1024:512,quality>.8?1024:512);torch.shadow.bias=-.002;torch.shadow.normalBias=.04;torch.shadow.camera.near=.5;}root.add(torch,torchTarget);torch.target=torchTarget;
 const flash=new T.PointLight(0xffc98a,0,14,1.8),flareLights=[0,1].map(()=>{const l=new T.PointLight(0xff4a35,0,16,1.5);root.add(l);return l;});root.add(flash);
 const basic=(c,o=1,add=true)=>keep(new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false,fog:false}));
 const tracerMat=basic(0xffd9a0,.85),enemyTracer=basic(0xff8f70,.8),fireMat=basic(0xff8a30,.5),fireCore=basic(0xffe0a0,.55),smokeMat=basic(0x6b6660,.35,false),acidMat=basic(0xb8c24a,.5,false),beaconMat=basic(0x9fe8c8,.5);
 const boxG=keep(new T.BoxGeometry(1,1,1)),ballG=keep(new T.IcosahedronGeometry(1,1)),discG=keep(new T.CircleGeometry(1,24));discG.rotateX(-Math.PI/2);
 const sparkG=keep(new T.BufferGeometry());{const p=[];for(let i=0;i<14;i++)p.push(Math.sin(i*2.4)*.5,Math.cos(i*1.7)*.5,Math.sin(i*3.9)*.5);sparkG.setAttribute('position',new T.Float32BufferAttribute(p,3));}
 const sparkMat=c=>keep(new T.PointsMaterial({color:c,size:.05,transparent:true,depthWrite:false})),sparks={wall:sparkMat(0xffd28a),blood:sparkMat(0xc9d24a)};
 const later=(o,life,step)=>{root.add(o);fx.push({o,life,max:life,step});if(fx.length>90){const k=fx.shift();root.remove(k.o);}};
 const tracer=(a,b,m)=>{const o=new T.Mesh(boxG,m);const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B);if(L<.4)return;o.position.copy(A).lerp(B,.5);o.scale.set(.014,.014,L);o.lookAt(B);later(o,.05,()=>{});};
 const burst=(p,m)=>{const o=new T.Points(sparkG,m);o.position.set(...p);later(o,.22,(k)=>{o.scale.setScalar(.3+(1-k)*1.4);});};
 // The weapon in hand, with the marine's own forearms.
 const held=new T.Group();camera.add(held);let heldId=null,gun=null,ledTex=null,ledCtx=null,ledText='';let reload=0,bob=0,aimK=0;
 function hold(id){
  if(heldId===id)return;heldId=id;held.clear();gun=null;ledTex?.dispose();ledTex=null;ledText='';if(!id)return;
  gun=id==='loader'?null:buildWeapon(id,wear.finish);
  if(id==='loader'){const l=buildLoader();l.position.set(0,-2.55,.25);l.rotation.y=Math.PI;held.add(l);return;}
  const k=gun.scale.x,u=gun.userData;gun.traverse(o=>{o.castShadow=false;});
  const tone=(profile.tone??1)%5,pi=u.pistol;held.add(gun);held.add(buildForearm([-.2,-.36,-.42],[-.008,-.07*k,-.045],{look:myLook,skin:tone}));held.add(buildForearm([.27,-.36,-.02],pi?[.03,-.075,-.02]:[u.fore[0]*k+.022,u.fore[1]*k-.045,u.fore[2]*k-.03],{look:myLook,skin:tone,left:true}));
  if(u.led){const [x,y,z,w,h]=u.led,c=document.createElement('canvas');c.width=128;c.height=64;ledCtx=c.getContext('2d');ledTex=new T.CanvasTexture(c);ledTex.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(keep(new T.PlaneGeometry(w,h)),keep(new T.MeshBasicMaterial({map:ledTex,toneMapped:false})));p.material.color.setScalar(2.2);p.position.set(x,y,z);p.rotation.y=Math.PI;gun.add(p);const led=gun.getObjectByName('led');if(led)led.visible=false;}
 }
 function led(text){if(!ledTex||text===ledText)return;ledText=text;ledCtx.fillStyle='#140202';ledCtx.fillRect(0,0,128,64);ledCtx.fillStyle='#ff3a20';ledCtx.font='bold 58px monospace';ledCtx.textAlign='center';ledCtx.fillText(text,64,51);ledTex.needsUpdate=true;}
 const cloakMat=keep(new T.MeshStandardMaterial({color:0xbfd8d8,transparent:true,opacity:.1,roughness:.05,metalness:.6}));
 function actor(key,make){let a=actors.get(key);if(!a){a=make();actors.set(key,a);root.add(a.root);a.seen=true;}a.seen=true;return a;}
 const place=(h,o,k)=>{h.root.position.set(o.x,(o.y??0),o.z);if(h.first===undefined){h.root.rotation.y=o.yaw??0;h.first=1;}else turn(h.root,o.yaw??0,k);};
 const beacon=new T.Mesh(keep(new T.CylinderGeometry(.62,.62,.03,28,1,true)),beaconMat);root.add(beacon);
 const apc=op?.vehicle?buildApc():null;if(apc)root.add(apc);
 const crewFigure=(id,o,seed)=>{const c=CREW[id];return buildHuman({outfit:o??c.outfit,skin:c.skin,hair:c.hair,seed:c.seed??seed,helmet:c.helmet,weapon:o?undefined:c.outfit==='marine'?null:undefined,look:(o??c.outfit)==='marine'?squadLook:null,finish:wear.finish});};
 let shake=0;
 return {root,site:view,air:{...view.air,lights:[flash,...view.air.lights],torch},reflect(c){view.reflect(c,[held,torch]);},
  event(e){
   const p=op?.player;
   if(e.type==='shot'){const m=new T.Vector3(.12,-.12,-.9).applyMatrix4(camera.matrixWorld);if(e.weapon==='m240_incinerator'){for(let i=0;i<2;i++){const o=new T.Mesh(ballG,i?fireCore:fireMat);const a=m.clone(),b=new T.Vector3(...e.end);later(o,.34,k=>{const q=1-k;o.position.copy(a).lerp(b,q);o.position.y+=Math.sin(q*3)*.15;o.scale.setScalar((.06+q*.62)*(i?.6:1));});}flash.color.set(0xff8a3a);}
     else{tracer([m.x,m.y,m.z],e.end,tracerMat);burst(e.end,e.hit?sparks.blood:sparks.wall);flash.color.set(0xffc98a);}
     flash.position.copy(m);flash.intensity=26;shake=Math.max(shake,e.weapon==='m37a2_shotgun'?.5:.16);}
   else if(e.type==='rocket'){const o=new T.Mesh(ballG,fireCore),a=new T.Vector3(.12,-.08,-.8).applyMatrix4(camera.matrixWorld),b=new T.Vector3(...e.end);later(o,.16,k=>{o.position.copy(a).lerp(b,1-k);o.scale.set(.09,.09,.09);});for(let i=1;i<7;i++){const s=new T.Mesh(ballG,smokeMat);later(s,.5+i*.12,k=>{s.position.copy(a).lerp(b,i/7);s.position.y+=(1-k)*.4;s.scale.setScalar(.12+(1-k)*.5);});}flash.color.set(0xffb070);flash.position.copy(a);flash.intensity=60;shake=1;}
   else if(e.type==='allyShot'){tracer(e.from,e.to,tracerMat);flash.position.set(...e.from);flash.intensity=12;}
   else if(e.type==='enemyShot')tracer(e.from,e.to,enemyTracer);
   else if(e.type==='blast'){for(let i=0;i<7;i++){const o=new T.Mesh(ballG,i<3?fireCore:i<5?fireMat:smokeMat),a=i*2.4,g=site.ground(e.x,e.z);later(o,i<5?.42:1.1,k=>{const q=1-k;o.position.set(e.x+Math.sin(a)*q*e.radius*.4,g+.5+q*1.6,e.z+Math.cos(a)*q*e.radius*.4);o.scale.setScalar(.3+q*e.radius*.34);});}flash.position.set(e.x,1.4,e.z);flash.color.set(0xffa050);flash.intensity=140;shake=1;}
   else if(e.type==='kill')burst([e.x,1,e.z],sparks.blood);
   else if(e.type==='hurt')shake=Math.max(shake,.35);
   else if(e.type==='reload')reload=1;
   else if(e.type==='punch')shake=.6;
   return p;
  },
  update(dt,{aim=false,shakeOn=true,fov=74,talking=null,time=0,marker=null}={}){
   const p=op?op.player:walker.player;
   // Camera
   const moving=p.moving||0;bob+=dt*(op?3.5*moving:moving)*2.1;const eyeH=p.vehicle?2.95:p.loader?2.5:p.down>0?.35:p.crouch?1.05:1.66,step=p.vehicle||site.zeroG?0:Math.min(1,op?moving:moving/3.5);
   camera.userData.h=(camera.userData.h??eyeH)+(eyeH-(camera.userData.h??eyeH))*Math.min(1,dt*9);shake=Math.max(0,shake-dt*3);const sh=shakeOn?shake:0;
   camera.position.set(p.x,(p.y??0)+camera.userData.h+Math.sin(bob*2)*.022*step,p.z);
   if(p.vehicle){const v=op.vehicle;camera.position.x-=Math.sin(p.yaw)*5.2;camera.position.z-=Math.cos(p.yaw)*5.2;camera.position.y+=1.6;}
   camera.rotation.set(p.pitch+Math.sin(time*61)*.008*sh+(p.recoil??0)*.012,p.yaw+Math.PI+Math.sin(time*47)*.007*sh,Math.sin(bob)*.003*step+(p.down>0?.5:0)+(site.zeroG?Math.sin(time*.5)*.03:0),'YXZ');
   aimK+=((aim&&heldId&&heldId!=='loader'?1:0)-aimK)*Math.min(1,dt*10);const f=fov*(1-.28*aimK);if(Math.abs(camera.fov-f)>.05){camera.fov=f;camera.updateProjectionMatrix();}
   // Weapon
   if(op){hold(p.vehicle||p.down>0||p.latched?null:p.loader?'loader':op.armed?op.arsenal.state.activeWeapon:null);led(op.arsenal.state.activeLed);}
   reload=op&&p.reloading>0?Math.min(1,reload+dt*5):Math.max(0,reload-dt*5);
   if(gun){const sg=heldId==='m56_smartgun',pi=Boolean(gun.userData.pistol),rec=(p.recoil??0)*.022,sp=op.player.moving>1.35?1:0;held.userData.s=(held.userData.s??0)+(sp-(held.userData.s??0))*Math.min(1,dt*7);const s=held.userData.s*(1-aimK);
    held.position.set((sg?.25:pi?.15:.17)*(1-aimK)+Math.cos(bob)*.008*step*(1-aimK),(sg?-.27:pi?-.17:-.2)*(1-aimK)+aimK*(sg?-.2:pi?-.115:-.137)+Math.sin(bob*2)*.007*step-reload*.13-s*.07,-(pi?.46:.4)+rec);held.rotation.set(rec*1.4+reload*.55+s*.32,Math.PI+(sg?.02:.035)*(1-aimK)+s*.62,reload*.35);}
   // Lights
   const on=op?(p.torch&&op.arsenal.state.torchBatteryPct>0):false,dir=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion);torch.position.copy(camera.position).addScaledVector(dir,.72);torch.position.y-=.05;torchTarget.position.copy(camera.position).addScaledVector(dir,8);torch.intensity=on?(site.indoor?38:44):0;flash.intensity*=Math.exp(-dt*22);
   view.update(dt,camera.position,{alarm:op&&(op.holdLeft>0&&op.player.holding)?1:0,dark:op?.mission.hazard==='emp_storm'||op?.mission.id?.includes('emp_outage')});
   for(const a of actors.values())a.seen=false;
   if(op){
    for(const e of op.enemies){
     if(e.hidden&&!(p.latched&&p.latched.id===e.id))continue;if(e.hp<=0&&op.time-e.diedAt>16)continue;
     const h=actor(e.id,()=>e.kind==='facehugger'?buildFacehugger(e.id.length):UNITS[e.kind]?buildHuman({outfit:UNITS[e.kind],seed:Number(e.id.slice(1)),skin:Number(e.id.slice(1))%5,hair:Number(e.id.slice(1))%6,scale:e.kind==='yautja'?1.18:e.kind==='joe'?1.03:1}):buildXeno(e.kind,Number(e.id.slice(1))));
     place(h,e,dt*9);const dead=e.hp<=0,sp=dead?0:(e.moving>.05?e.pace??1:0);
     if(e.kind==='facehugger')animateFacehugger(h,dt,{speed:sp,attack:e.attack*2,dead});
     else if(UNITS[e.kind]){animateHuman(h,dt,{speed:sp,aim:e.surrendered?0:e.awake?1:.1,dead,pitch:0});
      if(e.kind==='yautja'){const c=!dead&&e.cloak>.5;if(h.cloaked!==c){h.cloaked=c;h.root.traverse(o=>{if(o.isMesh){o.userData.m??=o.material;o.material=c?cloakMat:o.userData.m;o.castShadow=!c;}});}}}
     else animateXeno(h,dt,{speed:sp,attack:Math.min(1,e.attack/.45),dead,alert:e.awake?1:0});
    }
    op.mates.forEach((m,i)=>{if(m.aboard)return;const h=actor('m'+m.id,()=>crewFigure(m.id,'marine',i));place(h,m,dt*8);animateHuman(h,dt,{speed:m.moving>.05?m.pace??1:0,aim:m.firing>0?1:.25,dead:Boolean(m.down),float:site.zeroG});});
    op.civilians.forEach(c=>{if(c.safe)return;const h=actor(c.id,()=>buildHuman({outfit:'civil',seed:c.look+3,skin:c.look%5,hair:(c.look*2)%6,weapon:null,scale:c.look%4===3?.93:1}));place(h,c,dt*8);animateHuman(h,dt,{speed:c.moving>.05?c.pace??1:0,dead:c.hp<=0,crouch:!c.follow});});
    op.turrets.forEach(q=>{const h=actor(q.id,()=>({root:buildSentry()}));h.root.position.set(q.x,q.y??0,q.z);turn(h.root,q.yaw,dt*9);});
    op.pools.forEach((q,i)=>{const h=actor('p'+q.x.toFixed(2)+q.z.toFixed(2),()=>{const o=new T.Mesh(discG,acidMat);return{root:o};});h.root.position.set(q.x,site.ground(q.x,q.z)+.03+i*.0006,q.z);h.root.scale.setScalar(q.r*Math.min(1,(q.until-op.time)/2));});
    op.flares.forEach((q,i)=>{if(q.until<op.time)return;const h=actor('f'+q.until,()=>({root:new T.Mesh(ballG,basic(0xff6a50,1))}));h.root.position.set(q.x,site.ground(q.x,q.z)+.06,q.z);h.root.scale.setScalar(.05);const l=flareLights[i%2];l.position.set(q.x,site.ground(q.x,q.z)+.5,q.z);l.intensity=26*(.85+Math.sin(time*31)*.15);});
    if(!op.flares.some(q=>q.until>op.time))flareLights.forEach(l=>l.intensity=0);
    if(apc){const v=op.vehicle;apc.visible=v.hp>0||true;apc.position.set(v.x,site.ground(v.x,v.z),v.z);apc.rotation.y=v.yaw;apc.userData.wheels.forEach(w=>w.rotation.x+=v.speed*dt/.62);apc.userData.turret.rotation.y=p.vehicle?p.yaw-v.yaw:0;}
   }else for(const n of walker.npcs){const h=actor('n'+n.id,()=>n.look!==undefined?buildHuman({outfit:n.look%5===0?'tech':'civil',seed:n.look,skin:n.look%5,hair:n.look%6,weapon:null,scale:n.look%6===5?.93:1}):crewFigure(n.id,null,n.i));place(h,n,dt*7);animateHuman(h,dt,{speed:n.moving,talk:talking===n.id});}
   beacon.visible=Boolean(marker);if(marker){beacon.position.set(marker.x,site.ground(marker.x,marker.z)+.03+Math.abs(Math.sin(time*1.6))*.06,marker.z);beaconMat.opacity=.25+.2*Math.sin(time*3.2);}
   for(const [k,a] of actors)if(!a.seen){root.remove(a.root);actors.delete(k);}
   for(let i=fx.length;i--;){const q=fx[i];q.life-=dt;if(q.life<=0){root.remove(q.o);fx.splice(i,1);}else q.step(q.life/q.max);}
  },
  dispose(){camera.remove(held);scene.remove(root);view.dispose();for(const o of own)o.dispose?.();ledTex?.dispose();torch.dispose?.();}
 };
}
