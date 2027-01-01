import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {loadHumans,loadMachines,initFigures,buildHuman,animateHuman,buildWeapon,animateWeapon,buildHeldArms} from '../../src/spee/rendering/figures.mjs';
initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
await loadMachines(T,{urls:Object.fromEntries(['m83_sadar','m56_smartgun','m56_harness','m41a_pulse_rifle','m240_incinerator','m4a3_service_pistol','vp70_pistol','m314_motion_tracker','m37a2_shotgun'].map(id=>[id,id])),parse});

await loadHumans(T,{urls:{male:'human-male',female:'human-female'},parse,image:async()=>new T.Texture()});
const options={profile:{body:'m'},look:{top:'camo',legs:'camo',armor:0x5b6049,rolled:true,camo:'olive',boots:0x1b1a18}};
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};

import {ARMORY} from '../../src/spee/core/armory.mjs';
import {weaponSpec,magazineCapacity} from '../../src/spee/core/arsenal-1to1.mjs';
const fetchArm=n=>ARMORY.find(p=>p.base===n);


import {describeArm,inspectPose,createWatchPosture} from '../../src/spee/rendering/weapon-drills.mjs';
import {viewHandling} from '../../src/spee/rendering/weapon-parts.mjs';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
import {magazineReading} from '../../src/spee/game/handling.mjs';

const distance=(w,hand,i,grip,pump)=>{
 const at=w.userData;
 const pt=i?[...(at.serviceGrip??at.fore)]:[...(at.grip??[0,-.045,-.005])];
 if(i)pt[2]+=pump;
 const model=new T.Vector3((i?-1:1)*Math.abs(grip[0]),grip[1],grip[2]).applyMatrix4(hand.matrixWorld);
 return model.distanceTo(new T.Vector3(...pt).applyMatrix4(w.matrixWorld))*1000;
};
const movements=[
 {label:'idle'},
 {label:'walk',speed:2},
 {label:'run',speed:3.5,pitch:-.53},
 {label:'sprint',speed:5.85,pitch:.42,strafe:1},
 {label:'land',speed:3,grounded:false,vy:-3.5},
 {label:'crouch',crouch:true,pitch:-.57},
 {label:'ADS',aim:1,pitch:.56},
 {label:'shot',shotAge:.016,aim:1},
 {label:'pump',shotAge:.38,grenadeAge:.38,aim:.85},
 {label:'ready',crouch:true,aim:.55,speed:1.75,strafe:-1}
];
const actions={inspect:[.19,.318,.57,.72,.92],check:[.39,.58,.82],reload:[.23,.419,.51,.77,.94],
 holster:[.21,.64,.92],switch:[.16,.41,.69,.97]};
function poses(p){
 const list=movements.slice();
 for(const [name,frames] of Object.entries(actions)){
  if((name==='reload'||name==='check')&&!p.ranged)continue;
  for(const progress of frames)list.push({label:name,action:{action:name,progress,weapon:p.id,
    single:p.feed==='cylinder'||p.feed==='tube',swapped:progress>=.47}});
 }
 return list;
}
function series(p,sex){
 const person={sex,look:options.look};
 const h=buildHuman({...person,outfit:'marine',weapon:p.id});
 const w=buildWeapon(p.id),u=w.userData,g=new T.Group();
 const pair=buildHeldArms(u,person),F=h.fit.grip;g.add(pair,w);
 const hand=pair.children.map((o,i)=>o.getObjectByName(i?'handL':'handR'));
 const result={id:p.id,name:p.name,sex,form:u.drill.form,gesture:inspectPose(u.drill,.34),feed:p.feed,frames:0,states:{},max:0};
 for(const test of poses(p)){
  const {action=null,speed=0,aim=0,pitch=0,shotAge=Infinity,grenadeAge=Infinity}=test;
  const handling={action,fraction:.4,count:2};
  const shift=animateWeapon(w,shotAge,grenadeAge,handling);
  g.position.set(.17,-.2,-.4);g.rotation.set(0,Math.PI+.035,0);
  viewHandling(g,action,{...test,speed:speed/3.5,delta:.028,clock:result.frames*.028,yaw:result.frames*.012,
   profile:p,drill:u.drill,pistol:u.pistol,hip:u.hip,mass:u.drill.mass});
  assert.ok(g.position.toArray().every(Number.isFinite));
  assert.ok(Math.abs(g.quaternion.length()-1)<1e-6);
  pair.userData.pump(shift);
  pair.userData.smartgunService(u.serviceGrip??null);
  const a=action?.progress;
  pair.userData.follow(g,action?Math.min(1,a*6,(1-a)*6):u.mount?.85:0);
  animateHuman(h,.03,{speed,aim,pitch,crouch:!!test.crouch,shotAge,grenadeAge,weaponHandling:handling});
  g.updateMatrixWorld(true);h.root.updateMatrixWorld(true);
  for(const i of [0,1]){
   if(i&&u.single)continue;
   const fps=distance(w,hand[i],i,F,shift);
   const tps=distance(h.weapon,h.arms[i].hand,i,F,shift);
   for(const [view,error] of [['fps',fps],['tps',tps]]){
    assert.ok(Number.isFinite(error));
    if(error>result.max){result.max=error;result.at=[test.label,a,view,i];}
   }
   result.states[test.label]=Math.max(result.states[test.label]??0,fps,tps);
  }
  result.frames++;
 }
 w.userData.dispose?.();h.weapon.userData.dispose?.();
 return result;
}
test('Both hands meet each carried arm throughout movement, service and inspection on both Marine skeletons',()=>{
 const rows=ARMORY.flatMap(p=>['male','female'].map(sex=>series(p,sex)));
 const bad=rows.filter(q=>q.max>1);
 if(process.env.SPEE_DRILL_REPORT)writeFileSync(process.env.SPEE_DRILL_REPORT,JSON.stringify(rows));
 const display=bad.slice().sort((a,b)=>b.max-a.max).slice(0,10).map(q=>[q.name,q.sex,q.at,+q.max.toFixed(2)]);
 assert.equal(bad.length,0,JSON.stringify(display));
 assert.equal(rows.length,684);
 // Test the production grip, reach and balance of each actual rig.
 assert.ok(new Set(rows.map(q=>JSON.stringify(q.gesture))).size>40);
});

const frame=(o,w)=>{
 const gun=o.arsenal;
 const loading={...magazineReading(gun),action:o.handling,reserve:gun.state.reserve[gun.active]};
 animateWeapon(w,Infinity,Infinity,loading);
 return loading;
};
function wait(op,seconds){
 for(let left=seconds;left>1e-8;left-=.025)op.step(Math.min(left,.025),{});
}
function before(p,parts={},take=1){
 const a=loanGun(p.id,{parts},{crossover:true});
 if(take)assert.ok(a.fireWeapon(p.id,take).ok);
 const op=createFieldOperation(rangeOptions(a,{}));
 const w=buildWeapon(p.id,0,parts);
 return {op,w};
}
const inventory=o=>{
 const a=o.arsenal;
 return JSON.stringify([a.rounds(a.active),a.state.reserve[a.active],a.feeds.inspect(a.active),a.feeds.ground]);
};
const countRounds=g=>Array.from({length:6},(_,i)=>g.getObjectByName('round-'+i)).filter(r=>r.visible).length;
const near=(x,y,n=1e-6)=>assert.ok(Math.abs(x-y)<=n,x+' vs '+y);

test('Service windows follow the actual feeding device, including a retained and incoming magazine',()=>{
 for(const id of [2,5,6,9,13,39,150]){
  const p=fetchArm(id),{w,op}=before(p,{},Math.floor(magazineCapacity(p.id)*.57));
  const read=w.getObjectByName('supply-window'),a=op.arsenal;
  assert.ok(read,p.name);
  const old=inventory(op);
  const mounted=frame(op,w);
  const gauge=level=>{
   const dial=read.getObjectByName('pressure-needle');
   near(read.userData.level,level);
   if(dial)near(dial.rotation.z,(.5-level)*Math.PI*1.14);
   else assert.equal(read.children.slice(1).filter(t=>t.visible).length,Math.ceil(level*4));
  };
  gauge(mounted.fraction);
  op.step(.012,{checkAmmo:true});wait(op,op.handling.duration*.42);
  frame(op,w);
  gauge(mounted.fraction);
  op.step(.016,{aim:true});frame(op,w);
  assert.equal(op.handling,null);assert.equal(inventory(op),old);
  op.step(.02,{reload:true});
  const total=op.player.reloading;
  wait(op,total*.34);const u=frame(op,w);
  if(a.feeds.detachable(p.id)){
   assert.equal(read.parent.userData.placement,'pocket',p.name);
   gauge(u.action.retained.rounds/u.capacity);
   wait(op,total*.24);const v=frame(op,w);
   assert.equal(read.parent.userData.placement,'draw',p.name);
   gauge((v.action.incoming?.rounds??v.capacity)/v.capacity);
  }
  wait(op,total+.1);
  const full=frame(op,w);
  gauge(full.fraction);
  near(full.fraction,1);
 }
});
test('Every revolver and the rifle expose live chambers, feed by one or by clip and preserve counts on cancellation',()=>{
 for(const p of ARMORY.filter(p=>p.feed==='cylinder'))for(const quick of [false,true]){
  const parts=quick?{magwell:'mag-speedloader'}:{};
  const {w,op}=before(p,parts,3),pivot=w.getObjectByName('swing-out');
  const held=inventory(op);
  assert.ok(pivot,p.name);
  op.step(.016,{checkAmmo:true});wait(op,.63);frame(op,w);
  assert.equal(countRounds(w),3);near(pivot.position.x,.061);
  op.step(.025,{sprint:true});frame(op,w);
  near(pivot.position.x,0);assert.equal(inventory(op),held);
  op.step(.016,{reload:true});
  const dt=op.player.reloading;
  assert.equal(op.handling.single,!quick);
  wait(op,.43*dt);frame(op,w);
  const push=pivot.getObjectByName(quick?'speedloader':'single-cartridge');
  assert.ok(push.visible);
  assert.equal(push.children.filter(x=>x.name.startsWith('insert-')&&x.visible).length,quick?3:1);
  assert.equal(countRounds(w),3);
  assert.equal(inventory(op),held);
  wait(op,.58*dt);frame(op,w);
  assert.equal(countRounds(w),quick?6:4);
  assert.equal(!!op.handling,!quick);
  if(!quick)op.step(.012,{holster:true});
  const u=frame(op,w);
  assert.equal(u.count,quick?6:4);
  assert.equal(push.visible,false);
  near(pivot.position.x,0);
 }
});
test('A single round, shell, bolt or arrow is only visible en route to the receiver',()=>{
 for(const base of [7,10,11,22,23]){
  const {op,w}=before(fetchArm(base));
  const extra=w.getObjectByName('loading-round');frame(op,w);
  assert.ok(extra&&!extra.visible);
  op.step(.022,{reload:true});
  const seconds=op.player.reloading;
  wait(op,seconds*.28);frame(op,w);
  assert.ok(extra.visible);
  const at=extra.position.clone();
  wait(op,seconds*.44);frame(op,w);
  assert.ok(at.distanceTo(extra.position)>.066);
  op.step(.02,{holster:true});const v=frame(op,w);
  assert.equal(extra.visible,false);
  assert.equal(v.count,v.capacity-1);
 }
});
test('Low ready varies by mass and phase, blends out in motion and listens for nearby threats only',()=>{
 const forms=new Set();
 for(const p of ARMORY){
  const q=describeArm(p,{},weaponSpec(p.id).weightKg);
  forms.add(q.form);
  const f=inspectPose(q,.34);
  assert.equal(f.rise,1);assert.equal(inspectPose(q,1).rise,0);assert.equal(inspectPose(q,0).rise,0);
  assert.ok(f.yaw>0&&inspectPose(q,.71).yaw<0);
 }
 assert.equal(forms.size,21);
 const state=createWatchPosture(),p={x:1,z:2},a=fetchArm(1),q=describeArm(a);
 const tick=(t,opt={},player=p)=>state.step(q,a.id,1/60,player,t,opt);
 let frame=tick(0),max=0,min=1;
 for(let f=1;f<=24*60;f++){
  frame=tick(f/60);
  if(f>8*60){max=Math.max(max,frame.grip);min=Math.min(min,frame.grip);}
 }
 assert.ok(frame.relax>.999&&max>.9&&min<.02);
 state.event({type:'blast',x:-32,z:0},p,24);
 assert.equal(tick(24.03).impact,0);
 state.event({type:'blast',x:3,z:0},p,24.04);
 const reaction=tick(24.09);
 assert.ok(reaction.impact>.44&&reaction.relax<1&&reaction.relax>.6);
 assert.equal(tick(24.11,{aim:1}).drop,0);
 for(let i=1;i<=180;i++)frame=tick(24.11+i/60,{}, {...p,moving:1});
 assert.ok(frame.relax<.01);
 const next=state.step(q,'other',.016,p,2,{});
 near(next.relax,0);
});

function serviceRig(n,sex='male',parts={}){
 const p=fetchArm(n),w=buildWeapon(p.id,0,parts),u=w.userData;
 const root=new T.Group(),arms=buildHeldArms(u,{look:options.look,sex});root.add(w,arms);
 const action=(act,t,count=4)=>{
  const pi=u.pistol,sg=u.hip;
  const op={action:act,progress:t,weapon:p.id,single:(p.feed==='tube'||p.feed==='cylinder'&&parts.magwell!=='mag-speedloader')};
  root.position.set(sg?.25:pi?.15:.17,sg?-.27:pi?-.17:-.2,pi?-.46:-.4);
  root.rotation.set(0,Math.PI+(sg?.02:.035),0);
  viewHandling(root,op,{profile:p,hip:u.hip,pistol:pi,drill:u.drill,mass:u.drill.mass,clock:2});
  animateWeapon(w,Infinity,Infinity,{action:op,count,fraction:.4,reserve:6});
  arms.userData.smartgunService(u.serviceGrip);
  arms.userData.follow(root,Math.min(1,t*6,(1-t)*6));
  if(u.single)arms.children[1].visible=false;
  root.updateMatrixWorld(true);
  arms.traverse(m=>{if(m.skeleton){m.skeleton.update();m.computeBoundingSphere();}});
 };
 function ray(point,skip){
  const c=new T.PerspectiveCamera(74,1.64,.04,5);
  const sp=point.clone().project(c);
  if(Math.abs(sp.x)>.84||Math.abs(sp.y)>.84||sp.z>1||sp.z<-1)return 'out';
  const beam=new T.Raycaster(new T.Vector3(),point.clone().normalize(),.04,point.length()-.00025);
  const hit=beam.intersectObject(root,true).find(r=>{
   for(let p=r.object;p;p=p.parent)if(!p.visible||p===skip)return false;
   return true;
  });
  const a=hit?.object;return !a?'':a.isSkinnedMesh?'hand':a.name||a.parent?.name||'other';
 }
 function watch(){
  const dial=w.getObjectByName('supply-window'),d=w.getObjectByName('cylinder');
  let pts=[],skip;
  if(d){skip=d;pts=Array.from({length:6},(_,i)=>d.getObjectByName('round-'+i).getWorldPosition(new T.Vector3()));}
  else if(dial){
   skip=dial;
   if(dial.getObjectByName('pressure-needle'))pts=[[-.012,0],[.012,0],[0,.013],[0,-.013],[0,0]].map(([x,y])=>dial.localToWorld(new T.Vector3(x,y,.007)));
   else pts=dial.children.slice(1).map(a=>a.getWorldPosition(new T.Vector3()));
  }else if(w.getObjectByName('charge-0')){
   skip=null;
   pts=Array.from({length:4},(_,i)=>w.getObjectByName('charge-'+i).localToWorld(new T.Vector3(.0266,0,0)));
  }else if(w.getObjectByName('loading-round')){
   skip=w.getObjectByName('loading-round');
   pts=(p.feed==='tube'?[-.026,0,.027]:[-.054,.015,.07,.115,.139]).map(z=>skip.localToWorld(new T.Vector3(0,0,z)));
  }
  return pts.map((point,i)=>ray(point,skip??w.getObjectByName('charge-'+i)));
 }
 return{action,watch,w,u};
}

test('Reading the weapon leaves the dial, the loaded chambers or the LEDs in direct view at the eye',()=>{
 for(const n of [2,3,4,5,6,8,9,13,20,21,25,29,33,39,150,170,270])for(const sex of ['male','female']){
  const {action,watch,u,w}=serviceRig(n,sex);
  for(const [t,count] of [[.29,1],[.51,3],[.682,5]]){
   action('check',t,count);
   const hits=watch();
   assert.ok(hits.length>=4,w.name);
   assert.ok(hits.every(x=>!x),[n,w.name,u.feed,t,sex,JSON.stringify(hits)].join(' '));
  }
 }
});
test('The service round approaches the breech within the camera frustum',()=>{
 for(const n of [7,10,11,22,23])for(const sex of ['male','female']){
  const {action,watch,w}=serviceRig(n,sex);
  for(const t of [.29,.42,.55]){
   action('reload',t,0);
   const hits=watch();
   assert.ok(hits.filter(x=>!x).length>=2,w.name+' '+sex+' '+t+' '+hits.join(','));
  }
 }
});
