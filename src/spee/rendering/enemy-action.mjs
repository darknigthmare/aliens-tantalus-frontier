// An adversary's body reads the same state as the fight. Never draw unrevealed actors or sensor markers.
import {createEffectBatch,SHAPE} from './effect-batch.mjs';

const cap=n=>Math.max(0,Math.min(1,n));
export function hostilePose(e,time){
 const dead=e.hp<=0,disarmed=!dead&&!!e.surrendered,dazed=!dead&&(e.stun>0||e.net>0||e.blinded>time);
 const reach=!!e.grabbing,throwing=e.throwing?cap(1-(e.throwing.at-time)/.62):null;
 const aim=dead||disarmed||dazed?0:reach?1:e.kind==='joe'?(e.attack>0?.94:.18):e.awake?1:.1;
 return {
  speed:!dead&&e.moving>.05?e.pace??1:0,aim,dead,crouch:!!e.crouch||!dead&&e.net>0,
  hurt:time-(e.hurtAt??-1)<.11,pitch:dazed?-.61:reach?-.074:disarmed?-.28:e.pitch??0,
  talk:!dead&&time-(e.talkingAt??-3)<1.76,shotAge:time-(e.firedAt??-2),
  weaponHandling:{hostile:{disarmed,dazed,reach,throwing}}
 };
}
export function attachToSurface(h,e,site){
 if(!e.climb){h.root.rotation.z=0;h.wallSide=0;return;}
 const wall=e.wall,amount=Math.min(1,e.climb*2);
 if(wall)h.wallSide=wall.side;
 h.root.position.y=site.ground(e.x,e.z)+e.climb*((e.roof??site.height)-.04);
 h.root.rotation.z=(h.wallSide||1)*Math.PI*e.climb;
 if(wall){
  h.root.position.x+=wall.dx*.91*amount;
  h.root.position.z+=wall.dz*.91*amount;
 }
}
export function xenoPose(e,speed,time){
 const waiting=e.ambush>time,leaping=e.leap&&e.leap.until>time;
 const a=e.casteAction,prime=a?.phase==='windup'?cap(1-a.left/a.span):0;
 // The supplied heavy biped's forearms sink into the floor at the generic
 // four-legged gait threshold. Keep the braced bipedal cycle during its rush.
 const charging=e.kind==='queen'&&a?.move==='charge'&&a.phase==='active';
 const brace=charging?.55:e.anchored?.72:a?.move==='release'?(a.phase==='windup'?.72*(1-prime):0):
  prime*(a?.move==='charge'?.67:a?.move==='leap'?.92:.31);
 const pounce=leaping?cap(1-Math.abs(e.leap.at-time)/.54):0;
 const attack=Math.max(cap(e.attack/.45),.62*pounce,prime*.27);
 return {speed:charging?Math.min(speed,6.9):speed,dead:e.hp<=0,attack:Math.min(attack,1-.6*(e.bow??0)),
  alert:waiting?.18:e.awake?1:0,hurt:time-(e.hurtAt??-1)<.105,
  crouched:waiting?1:Math.max(pounce*.7,brace,.72*(e.bow??0)),surface:e.climb};
}

export function createEnemyAction(T,{op,camera,quality,actor,keep}){
 if(!op?.hostiles)return null;
 const root=new T.Group();root.name='enemy-action';
 const batch=createEffectBatch(T,120);batch.mesh.name='contact-plumes';root.add(batch.mesh);
 const requests=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const canvas=keep(new T.PlaneGeometry(2,2));
 const veil=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
  uniforms:{intensity:{value:0},ink:{value:new T.Color()}},
  vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 p;uniform vec3 ink;uniform float intensity;void main(){gl_FragColor=vec4(ink,(.82+.16*dot(p,p))*intensity);}' }));
 const mask=new T.Mesh(canvas,veil),enabled=camera.layers.isEnabled(15);
 mask.renderOrder=17;mask.name='contact-obscuration';mask.visible=false;mask.frustumCulled=false;
 mask.layers.set(15);camera.layers.enable(15);root.add(mask);
 const shell=keep(new T.CylinderGeometry(.035,.035,.15,9)),band=keep(new T.CylinderGeometry(.038,.038,.034,9));
 const grey=keep(new T.MeshStandardMaterial({color:0x555949,metalness:.65,roughness:.5}));
 const smoke=keep(new T.MeshBasicMaterial({color:0xf9a233})),flash=keep(new T.MeshBasicMaterial({color:0xafd9ff}));
 const stripeGeo=keep(new T.BoxGeometry(.012,.065,.132)),stripeMat=keep(new T.MeshStandardMaterial({color:0x9e3529,roughness:.84}));
 const charge=kind=>{
  const root=new T.Mesh(shell,grey),r=new T.Mesh(band,kind==='smoke'?smoke:flash);root.name=kind+'-canister';
  r.position.y=.018;root.add(r);return {root};
 };
 function event(e){
  if(e.type!=='enemyShot'&&e.type!=='enemyCanister')return;
  requests.push({...e,at:op.time});
  if(requests.length>22)requests.shift();
 }
 function pose(h,e){
  if(e.unit==='upp'&&!h.uppPatch){
   const badge=h.uppPatch=new T.Mesh(stripeGeo,stripeMat);
   badge.name='frontier-stripe';h.chest.add(badge);badge.position.set(-.193,.237,.002);
  }
  if(e.surrendered&&h.weapon){
   h.weapon.position.set(-.46,.096,.27);
   h.weapon.rotation.set(.05,.69,Math.PI*.5,'YXZ');
  }
  if(e.throwing&&h.arms?.[1]){
   const hld=h.arms[1],can=actor('arming'+e.id,()=>charge(e.throwing.kind)).root;
   h.root.localToWorld(can.position.copy(hld.end));
   can.rotation.x=.8;
  }
 }
 function update(actors,calm=false){
  const clock=op.time;
  batch.begin();
  let cover=0;
  for(const cloud of op.hostiles.obscurants){
   const t=clock-cloud.at,r=cloud.radius,n=quality<.65?9:19;
   cover=Math.max(cover,cap((r-Math.hypot(camera.position.x-cloud.x,camera.position.z-cloud.z))*.72));
   for(let j=0;j<n;j++){
    const angle=j*2.39996323+.16*t,d=Math.sqrt(j/n)*r*.69;
    a.set(cloud.x+Math.sin(angle)*d,cloud.y+.39+(j%5)*.34+.1*t,cloud.z+Math.cos(angle)*d);
    batch.draw(SHAPE.vapour,a,null,r*(.75+.24*Math.cos(j)),j%2?0x858980:0x636965,cap(cloud.life)*.94,
     angle,j+t*.34,t*.53);
   }
  }
  for(const q of op.hostiles.canisters){
   const h=actor(q.id,()=>charge(q.kind));
   h.root.position.set(q.x,q.y,q.z);
   h.root.rotation.set(q.rest?Math.PI*.5:q.life*15,.31,q.rest?0:q.life*9);
   batch.draw(SHAPE.glow,q,null,.17,q.kind==='flash'?0xaff1ff:0xff9f58,.69);
  }
  for(let i=requests.length;i--;){
   const q=requests[i],t=clock-q.at;
   if(t>(q.type==='enemyShot'?.108:.48)){requests.splice(i,1);continue;}
   if(q.type==='enemyCanister'){
    const gain=1-t/.48;
    batch.draw(SHAPE.glow,q,null,.36+1.6*t,q.kind==='flash'?0xd6e8ed:0xeea66d,gain*(calm?.16:.58));
    continue;
   }
   const source=actors.get(q.id),w=source?.weapon??source?.tools?.[0],muzzle=w?.userData.muzzle;
   if(muzzle&&w.visible)w.localToWorld(a.fromArray(muzzle));else a.fromArray(q.from);
   const length=b.fromArray(q.to).distanceTo(a),k=1-t/.108;
   batch.draw(SHAPE.glow,a,null,.39,0xff6531,k*(calm?.27:.62));
   batch.draw(SHAPE.flash,a,null,.23,0xffcd94,k*(calm?.39:.89),q.at,q.at*13);
   if(length>.2){
    c.copy(a).lerp(b,1-k*k);
    batch.draw(SHAPE.streak,c,b,.016,0xff8468,.74*k);
    if(q.hit)batch.draw(SHAPE.glow,b,null,.137,0xfbc188,.19*k);
   }
  }
  const glare=(op.player.dazzle??0)*(calm?.22:.62),pin=cap(((op.player.pinnedUntil??0)-clock)*1.5);
  const alpha=Math.max(cover*.72,glare,pin*.094);
  mask.visible=alpha>.002;
  veil.uniforms.intensity.value=alpha;
  veil.uniforms.ink.value.set(alpha===glare?0xdfd5c3:alpha===cover*.72?0x938f86:0x592c21);
  batch.end();
 }
 return {root,event,pose,update,batch,mask,dispose(){
  if(!enabled)camera.layers.disable(15);
  requests.length=0;root.removeFromParent();batch.dispose();
 }};
}
