import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {initFigures,loadMachines,buildWeapon,animateWeapon} from '../../src/spee/rendering/figures.mjs';
import {createWeaponFX,toolGesture} from '../../src/spee/rendering/weapon-fx.mjs';
import {signatureOf,SIGNATURES,impactSurface} from '../../src/spee/rendering/weapon-signatures.mjs';
import {SHAPE as S} from '../../src/spee/rendering/effect-batch.mjs';

const id=n=>ARMORY.find(p=>p.n===n).id;
const models=[1,3,4,5,6,7,11].map(id),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
initFigures(T);
await loadMachines(T,{urls:Object.fromEntries(models.map(s=>[s,s])),parse:async s=>{
 const b=readFileSync(new URL('../spee-assets/models/'+s+'.glb',import.meta.url));
 return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});

function world(weapon=id(1),parts={},quality=.45,resume){
 const gun=loanGun(weapon,{parts},{crossover:true}),op=createFieldOperation({...rangeOptions(gun,{}),resume});
 const {site}=op,model=buildWeapon(weapon,'issue',parts),shell=new T.Group();
 const camera=new T.PerspectiveCamera(74,1.66,.018,130),flash=new T.PointLight(0xffc98a,0);
 const actorMap=new Map(),spray=[],own=[];
 const actor=(key,make)=>{
  let h=actorMap.get(key);if(!h)actorMap.set(key,h=make());
  return h;
 };
 const sink={op,site,camera,quality,weapon:()=>model,actor,plate:key=>actorMap.get(key)?.face,keep:a=>{own.push(a);return a;},flash,
  burst:(at,kind,axis,magnitude)=>spray.push({at,kind,axis,magnitude}),bloodOf:k=>k==='joe'?'white':k==='merc'?'red':'blood'};
 const fx=createWeaponFX(T,sink),attrs=fx.mesh.geometry.attributes;
 shell.add(model);model.position.set(.13,-.19,.41);
 shell.position.set(op.player.x,1.58,op.player.z);camera.position.copy(shell.position);
 const update=(dt=.016,calm=false,gore=true)=>fx.update(dt,calm,gore);
 const advance=(dt,input={})=>{op.step(dt,input);const events=op.drain();for(const e of events)fx.event(e);return events;};
 const verify=()=>{
  const count=fx.mesh.geometry.instanceCount;
  assert.ok(count>=0&&count<=fx.capacity,weapon);
  assert.equal(fx.mesh.visible,count>0);
  for(const name of ['aStart','aEnd','aColour','aShape']){
   const a=attrs[name].array.subarray(0,count*4);
   assert.ok(a.every(Number.isFinite),weapon+' '+name);
  }
  for(const {root} of actorMap.values()){
   root.updateMatrixWorld(true);
   assert.ok(root.matrixWorld.elements.every(Number.isFinite),root.name);
  }
 };
 const shapes=type=>{
  const result=[];
  for(let i=0;i<fx.mesh.geometry.instanceCount;i++)if(attrs.aEnd.getW(i)===type){
   result.push({from:new T.Vector3().fromBufferAttribute(attrs.aStart,i),to:new T.Vector3().fromBufferAttribute(attrs.aEnd,i),
    radius:attrs.aStart.getW(i),alpha:attrs.aColour.getW(i)});
  }
  return result;
 };
 const dispose=()=>{fx.dispose();for(const a of own)a.dispose();};
 return {op,model,site,camera,flash,shell,actorMap,spray,fx,attrs,advance,update,verify,shapes,dispose};
}

test('All SPEE models resolve to an effect and the field owns each accepted event',()=>{
 const families=new Set();
 for(const p of ARMORY){
  const family=signatureOf(p);assert.ok(SIGNATURES[family],p.id);families.add(family);
  const f=world(p.id);
  const events=f.advance(.027,{fire:true});
  assert.ok(events.some(e=>['shot','turret','grenadeLaunch'].includes(e.type)),p.id);
  const before=JSON.stringify(f.op.checkpoint());
  f.update();f.verify();
  assert.equal(before,JSON.stringify(f.op.checkpoint()),p.id);
  if(p.kind==='stream'){
   assert.equal(f.fx.frame.emissions,0);assert.ok(f.op.flameContact,p.id);
  }else if(p.kind==='sentry'){
   assert.equal(f.fx.frame.emissions,0);assert.ok(f.shapes(S.ring).length,p.id);
  }else{
   assert.equal(f.fx.frame.accepted,1,p.id);
   assert.equal(f.fx.frame.last,family,p.id);
   if(SIGNATURES[family].muzzle==='powder')assert.ok(f.shapes(S.flash).length,p.id);
  }
  for(let i=0;i<3;i++){f.advance(.031);f.update(.031);f.verify();}
  f.dispose();
 }
 assert.deepEqual([...families].sort(),Object.keys(SIGNATURES).sort());
});

test('Moving muzzles, flash guards, cool smoke and attachment length share the posed socket',()=>{
 const brightness=[];
 for(const parts of [{},{muzzle:'muzzle-flashguard'},{muzzle:'muzzle-suppressor'}]){
  const f=world(id(3),parts);
  f.advance(.025,{fire:true});f.update();
  brightness.push(f.flash.intensity);
  for(const yaw of [-.04,.02,.08]){
   f.shell.rotation.y=yaw;f.shell.position.y+=.018;
   f.update(.008);
   const v=f.model.localToWorld(new T.Vector3(...f.model.userData.muzzle));
   assert.ok(f.shapes(S.flash).some(m=>m.from.distanceTo(v)<1e-5),String(yaw));
  }
  f.update(.18);
  assert.equal(f.shapes(S.flash).length,0);
  assert.ok(f.shapes(S.vapour).length);
  f.update(26);assert.equal(f.fx.mesh.visible,false);f.dispose();
 }
 assert.ok(brightness[0]>brightness[1]&&brightness[1]>brightness[2],brightness.join(','));
});

test('No shots from safety, dry trigger, holster, wall penetration or a restored charge',()=>{
 const f=world(id(1),{fire_control:'fc-safe'});
 f.advance(.04,{fire:true});f.update();
 for(const type of ['weaponBlocked','empty','holster','reload','inspect','turretRefused'])f.fx.event({type});
 f.update();assert.equal(f.fx.mesh.visible,false);assert.equal(f.fx.frame.accepted,0);f.dispose();
 const w=world();
 w.site.boxes.push({mat:'wall',min:[-2,0,w.shell.position.z+.16],max:[2,3,w.shell.position.z+.21]});
 w.advance(.02,{fire:true});w.update();
 assert.equal(w.fx.frame.emissions,0);
 assert.equal(w.shapes(S.line).length,0);
 assert.equal(w.flash.intensity,0);
 w.dispose();
});

test('Pellet contact count, dynamic plate sparks and gore follow hit materials',()=>{
 const f=world(id(7));
 const events=f.advance(.035,{fire:true}),shot=events.find(e=>e.type==='shot');
 f.update();
 assert.equal(shot.pellets.length,8);
 assert.equal(f.fx.frame.impacts,shot.pellets.filter(p=>p.hit||p.wall).length);
 assert.ok(f.spray.some(q=>q.kind==='spark'));
 assert.ok(!f.spray.some(q=>['red','white','blood'].includes(q.kind)));
 assert.equal(f.shapes(S.mark).length,0);
 const hit={type:'shot',weapon:id(7),end:[0,1.55,3],hit:true,kind:'joe'};
 f.fx.event(hit);f.update(.034,false,false);assert.ok(!f.spray.some(q=>q.kind==='white'));
 f.fx.event(hit);f.update(.034,false,true);assert.ok(f.spray.some(q=>q.kind==='white'));
 f.dispose();
});

test('Controlled surface probes separate boundaries, reactive resin, metal, soil and water',()=>{
 const wall={mat:'wall',min:[-2,0,4],max:[2,2,4.2]};
 const site={boxes:[wall],ground:()=>0,props:[{kind:'resin',x:0,z:4.1}]};
 const normal=new T.Vector3(),spot=new T.Vector3();
 for(const [mat,expected] of [['wall','metal'],['prop','resin'],['bound','boundary'],['fence','loose']]){
  wall.mat=mat;
  assert.equal(impactSurface(site,spot.set(0,1.2,4),normal),expected);
  assert.deepEqual(normal.toArray(),[0,0,-1]);
  assert.ok(spot.z<4&&spot.z>3.98);
 }
 assert.equal(impactSurface(site,spot.set(3,0,2),normal),'soil');
 site.underwater=true;
 assert.equal(impactSurface(site,spot.set(-2,0,1),normal),'water');
 assert.equal(impactSurface(site,spot.set(1,1.4,6),normal),'loose');
});

test('Reduced flashes and the queue budget survive rapid repeated scatter and EMP',()=>{
 const lit=world(),soft=world();
 for(const [f,reduced] of [[lit,false],[soft,true]]){
  f.advance(.03,{fire:true});f.update(.03,reduced);f.verify();
 }
 assert.ok(lit.flash.intensity>soft.flash.intensity*6);
 assert.ok(lit.shapes(S.flash)[0].alpha>soft.shapes(S.flash)[0].alpha*2);
 assert.ok(!soft.spray.some(q=>q.kind==='spark'));
 lit.dispose();
 for(let i=0;i<500;i++)soft.fx.event({type:'blast',x:.4,y:1,z:4,effect:'emp',radius:2.5});
 soft.update(.03,true);soft.verify();
 assert.ok(soft.fx.mesh.geometry.instanceCount<=soft.fx.capacity);
 assert.ok(soft.shapes(S.line).length);
 const g=soft.fx.mesh.geometry,m=soft.fx.mesh.material;
 soft.update(2,true);assert.equal(soft.fx.mesh.visible,false);
 let disposed=0;for(const o of [g,m])o.addEventListener('dispose',()=>disposed++);
 soft.dispose();assert.equal(disposed,2);
});

test('The contact follows a rotating range face and ends when its support is removed',()=>{
 const f=world(),target=f.op.enemies[0],root=new T.Group(),face=new T.Group(),scene=new T.Scene();
 root.add(face);scene.add(root);face.position.y=.38;
 root.position.set(target.x,target.y,target.z);root.rotation.y=target.yaw;
 f.actorMap.set(target.id,{root,face});
 const at=face.localToWorld(new T.Vector3(.05,.81,.23));
 f.fx.event({type:'shot',weapon:id(1),target:true,targetId:target.id,hit:true,end:at.toArray()});
 f.update();f.verify();
 const pin=new T.Vector3(.05,.81,.04);
 for(const angle of [0,-.14,-1.47,0]){
  root.position.x+=.21;face.rotation.x=angle;f.update(.05);
  const hits=f.shapes(S.mark);
  assert.equal(hits.length,1);
  assert.ok(hits[0].from.distanceTo(face.localToWorld(pin.clone()))<1e-5);
 }
 root.removeFromParent();f.update();assert.equal(f.shapes(S.mark).length,0);f.dispose();
});

test('The seven launch tubes and the auxiliary burner each use their own socket',()=>{
 for(const n of [1,202,212,227,308,310,312,313]){
  const f=world(id(n)),data=f.model.userData;
  const events=f.advance(.03,{grenade:true,secondary:true});f.update();
  if(n===313){
   assert.ok(events.some(e=>e.type==='shot'&&e.secondary===313));
   assert.ok(data.flameMuzzle);assert.equal(f.fx.frame.emissions,0);
   assert.equal(f.shapes(S.flash).length,0);assert.ok(f.shapes(S.line).length);
  }else{
   assert.ok(events.some(e=>e.type==='grenadeLaunch'),String(n));
   assert.equal(f.fx.frame.last,'launcher');assert.ok(data.glMuzzle,String(n));
   assert.notDeepEqual(data.muzzle,data.glMuzzle);
   const p=f.model.localToWorld(new T.Vector3(...data.glMuzzle));
   assert.ok(f.shapes(S.flash).some(r=>r.from.distanceTo(p)<1e-5));
  }
  f.verify();f.dispose();
 }
});

test('A restored bolt, tether, mine, fuse or cloud is present without replaying the launch',()=>{
 for(const n of [23,24,27,36,39,40,171,260,285,290]){
  const f=world(id(n)),p=f.op.player;
  if(n===24){p.yaw=.38;p.pitch=-.4;}
  if(n>=260)p.pitch=-.81;
  f.advance(.03,{fire:true});f.update();
  if([23,24,27,36,39,40].includes(n)){
   assert.equal(f.fx.frame.impacts,0);
   assert.ok(f.actorMap.has('bolt-1'));
   // A slow bolt starts at the simulation eye. A trail is drawn only once
   // the head is beyond the actual tip of the arm.
   if(!f.shapes(S.streak).length){f.advance(.05);f.update(.05);}
   assert.ok(f.shapes(S.streak).length,'trail '+n);
  }
  for(let i=0;i<18;i++){f.advance(.03);f.update(.03);}
  const cp=f.op.checkpoint(),resumed=world(id(n),{},1,cp);
  const before=JSON.stringify(resumed.op.checkpoint());
  resumed.update();resumed.verify();
  assert.equal(before,JSON.stringify(resumed.op.checkpoint()));
  assert.equal(resumed.fx.frame.accepted,0);assert.equal(resumed.shapes(S.flash).length,0);
  if(n===23||n===24){
   assert.ok(resumed.actorMap.has('anchor-1'));
   if(n===24)assert.ok(resumed.actorMap.has('tether-1'));
  }else if(n===27){
   assert.ok(resumed.actorMap.has('bolt-1'));
   assert.equal(resumed.fx.cast(ARMORY.find(p=>p.n===n)).hidden,true);
  }else if(n>=260){
   assert.ok(resumed.actorMap.has('shell-1'));assert.ok(resumed.shapes(S.glow).length);
   assert.ok(n===285?resumed.op.projectiles[0].resting:resumed.op.projectiles[0].planted);
  }else{
   const kind=({36:S.drops,39:S.crystals,40:S.bubbles,171:S.cone})[n];
   assert.ok(resumed.shapes(kind).length,String(n));
  }
  f.dispose();resumed.dispose();
 }
});

test('A cast opens the hand, conceals the projectile and reveals only available replacements',()=>{
 for(const n of [14,27,260,326]){
  const p=ARMORY.find(q=>q.n===n),f=world(p.id);
  const apply=()=>{
   const cast=f.fx.cast(p);animateWeapon(f.model,Infinity,Infinity,{cast});return cast;
  };
  assert.equal(apply().hidden,false);
  f.advance(.02,{fire:true});f.update();
  const cast=apply();assert.ok(cast.open>.85&&cast.extend>.8);
  assert.equal(f.model.visible,false);
  for(let i=0;i<56;i++){f.advance(.03);f.update(.03);apply();}
  if(n===326)assert.equal(f.model.visible,false);
  else if(n===27)assert.equal(f.model.visible,!f.op.ordnance.out(p.id));
  else assert.equal(f.model.visible,true);
  f.dispose();
 }
});

test('Rotary pre-spin and HEL/rail charge follow controls without invented fire or contact',()=>{
 for(const n of [235,166,271,323]){
  const f=world(id(n));
  const rounds=f.op.arsenal.rounds();
  for(let i=0;i<20;i++){f.advance(.03,n===235?{secondary:true}:{aim:true});f.update(.03);}
  assert.equal(f.fx.frame.accepted,0);assert.equal(f.op.arsenal.rounds(),rounds);
  if(n===235){
   const group=f.model.getObjectByName('rotary-barrels');
   assert.ok(Math.abs(group.rotation.z)>.02);
   assert.equal(f.fx.mesh.visible,false);
  }else{
   assert.equal(f.op.weaponFocus,1);
   assert.ok(f.shapes(S.glow).length);assert.equal(f.shapes(S.flash).length,0);
  }
  f.verify();f.dispose();
 }
});

test('A containment tool is silent on hover and sustained only during actual work',()=>{
 for(const n of [39,40]){
  const f=world(id(n)),p=f.op.player,weapon=ARMORY.find(q=>q.n===n);
  f.op.eggs.push({id:'egg',state:'closed',x:p.x,y:0,z:p.z+1.6,hp:3});p.pitch=-.62;
  f.advance(.03);f.update(.03);
  assert.equal(f.op.tool.active,false);assert.equal(toolGesture(f.op.tool,weapon),null);
  assert.equal(f.fx.mesh.visible,false);
  const events=f.advance(.03,{fire:true});f.update(.03);
  assert.equal(f.op.tool.active,true);assert.ok(toolGesture(f.op.tool,weapon));
  assert.ok(events.some(e=>e.type==='tool'));assert.equal(f.fx.frame.accepted,0);
  const shape=n===39?S.crystals:S.bubbles;assert.ok(f.shapes(shape).length);
  f.advance(.03);f.update(.03);assert.equal(f.shapes(shape).length,0);
  f.verify();f.dispose();
 }
});

test('Only a pressure wave is emitted by Sound Cannon, with neither flame nor recoil',()=>{
 const f=world(id(298));
 f.advance(.023,{fire:true});f.update(.023);
 assert.equal(f.op.player.recoil,0);assert.ok(f.shapes(S.ring).length);
 assert.equal(f.shapes(S.flash).length,0);assert.equal(f.flash.intensity,0);
 assert.equal(f.spray.length,0);f.dispose();
});

test('Actual door and rescue contacts drive separate gestures, with no free firing while working',()=>{
 for(const [n,kind,cue] of [[29,'cut',S.line],[30,'jack',S.streak],[31,'breach',S.arc],[38,'brace',S.streak],
                           [32,'free',S.arc],[165,'breach',null]]){
  const f=world(id(n)),p=f.op.player;
  if(n===32){
   f.op.cocoons.push({id:'cocoon',x:p.x,y:0,z:p.z+1.5,state:'held',left:99});p.pitch=-.21;
  }else{
   f.op.site.doors.push({id:'fx-gate',x:p.x,z:p.z+1.65,width:2.5,axis:'z',mode:n===30?'crank':'auto',
    open:0,crank:0,held:0,welded:n!==30&&n!==38});
  }
  const action=f.advance(.04,{fire:true});f.update(.04);
  assert.ok(action.some(e=>e.type==='tool'&&!e.done));
  assert.equal(f.fx.frame.accepted,0);assert.equal(f.op.tool.kind,kind);
  assert.ok(toolGesture(f.op.tool,ARMORY.find(p=>p.n===n)).power>0);
  if(cue!==null)assert.ok(f.shapes(cue).length,'cue '+n);
  if(n===165){
   assert.equal(f.shapes(S.flash).length,0);
   let done=false;
   for(let i=0;i<24&&!done;i++){
    done=f.advance(.04,{fire:true}).some(e=>e.type==='tool'&&e.done);f.update(.04);
   }
   assert.ok(done);assert.ok(f.shapes(S.flash).length);
  }
  f.verify();f.dispose();
 }
});

test('A penetrating volley leaves one mark per crossing, up to the accepted final target',()=>{
 const f=world(id(241)),p=f.op.player,scene=new T.Scene();
 for(let i=0;i<4;i++){
  const e=f.op.enemies[i],root=new T.Group(),face=new T.Group();
  Object.assign(e,{x:p.x,z:p.z+3+i*2,mid:1.55,hp:5000,range:{...e.range,x:p.x,travel:0,index:i}});
  root.position.set(e.x,0,e.z);face.position.y=.38;root.add(face);scene.add(root);
  f.actorMap.set(e.id,{root,face});
 }
 const shot=f.advance(.04,{fire:true}).find(e=>e.type==='shot');f.update(.04);
 assert.equal(shot.impacts.length,3);assert.equal(f.fx.frame.impacts,3);
 assert.deepEqual(f.shapes(S.mark).map(m=>Math.round(m.from.z-p.z)),[3,5,7]);
 f.verify();f.dispose();
});

test('A blocking panel excludes samples on the far side of the chemical cloud',()=>{
 const f=world(id(40),{},1),{x,z}=f.op.player;
 f.site.boxes.push({mat:'wall',min:[x+.05,0,z-2],max:[x+.14,4,z+3]});
 f.op.ordnance.makeZone(ARMORY.find(p=>p.n===40),x,.09,z+.4);
 f.update();
 for(const type of [S.bubbles,S.vapour,S.film]){
  assert.ok(f.shapes(type).length);assert.ok(f.shapes(type).every(q=>q.from.x<x+.05));
 }
 f.verify();f.dispose();
});

test('Meter bands follow the two harpoon winches only during a successful reel',()=>{
 for(const n of [24,287]){
  const f=world(id(n)),p=f.op.player;
  p.yaw=.38;p.pitch=-.4;
  f.advance(.03,{fire:true});
  for(let i=0;i<80;i++)f.advance(.03);
  f.update();const still=f.shapes(S.line);
  assert.equal(still.length,1);assert.ok(f.actorMap.has('tether-1'));
  const events=f.advance(.03,{secondary:true});f.update();
  assert.ok(events.some(e=>e.type==='reel'));assert.ok(f.shapes(S.line).length>still.length);
  for(let i=0;i<5;i++)f.advance(.03);
  f.update(.15);assert.equal(f.shapes(S.line).length,still.length);
  f.dispose();
 }
});
