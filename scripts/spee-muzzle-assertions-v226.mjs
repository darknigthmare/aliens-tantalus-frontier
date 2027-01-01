// Verify the actual WebGL instance stream after one event flush. Width and
// colour vary by family. Shotgun streaks start part way down each pellet ray.
import assert from 'node:assert/strict';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {SHAPE} from '../src/spee/rendering/effect-batch.mjs';
import {armProfile} from '../src/spee/core/armory.mjs';
import {signatureOf,SIGNATURES} from '../src/spee/rendering/weapon-signatures.mjs';

export function checkMuzzle(view,shot,origin){
 const fx=view.weaponFX,before=fx.frame.emissions,accepted=fx.frame.accepted;
 view.event(shot);
 // Keep recoil time and the weapon matrix fixed while flushing accepted events.
 fx.update(0,false,true);
 const sig=SIGNATURES[signatureOf(armProfile(shot.weapon))];
 assert.equal(fx.frame.accepted,accepted+1,shot.weapon+' event consumed exactly once');
 // DV303 is a driven bolt with a pressure streak. A spring does not
 // produce the powder flash of a pulse cartridge.
 const powder=sig.muzzle==='powder';
 assert.equal(fx.frame.emissions,before+Number(powder),shot.weapon+' accepted emission');
 const flash=view.root.children.find(o=>o.isPointLight&&o.color.getHex()===sig.colour&&o.intensity>0);
 assert.equal(!!flash,powder,shot.weapon+' muzzle light colour and energy');
 const near=(p,msg)=>assert.ok(p.distanceTo(origin)<2e-5,shot.weapon+' '+msg+' '+p.distanceTo(origin));
 if(powder)near(flash.position,'light aligned to muzzle');
 const {attributes:a,instanceCount:n}=fx.mesh.geometry;
 assert.ok(n>0&&fx.mesh.visible);
 const trails=[],pellets=['pellet','dart'].includes(sig.trail);
 let flares=0;
 for(let j=0;j<n;j++){
  const shape=a.aEnd.getW(j);
  const from=new T.Vector3().fromBufferAttribute(a.aStart,j);
  if(shape===SHAPE.flash){near(from,'flash aligned to muzzle');flares++;}
  if(shape!==(sig.trail==='smart'?SHAPE.line:SHAPE.streak))continue;
  const to=new T.Vector3().fromBufferAttribute(a.aEnd,j);
  assert.ok(a.aStart.getW(j)>0&&a.aColour.getW(j)>0);
  trails.push({from,to});
 }
 assert.equal(flares,Number(powder));
 if(shot.flight)return; // A physical round has a mesh instead of a hitscan tracer.
 const rays=shot.pellets??[shot];
 assert.equal(trails.length,rays.length,shot.weapon+' one trail per ray');
 for(let i=0;i<rays.length;i++){
  const {from,to}=trails[i],end=new T.Vector3(...rays[i].end);
  const ray=new T.Line3(origin,end);
  if(!pellets)near(from,'trace starts at muzzle');
  for(const p of [from,to]){
   const gap=ray.closestPointToPoint(p,true,new T.Vector3()).distanceTo(p);
   assert.ok(gap<2e-5,shot.weapon+' streak is on the muzzle-to-impact ray, '+gap);
  }
  assert.ok(to.distanceTo(origin)>from.distanceTo(origin),'outward streak');
 }
}

export function posedGun(scene,camera,view,op,id,third,aim){
 // Looking through a magnifying tube from the external camera physically
 // aligns the eye with the bore. Test both that transition and true TPS.
 const held=camera.getObjectByName('player-held');
 const tube=aim&&op.optic?.tube;
 const body=scene.getObjectByName('player-body');
 if(third&&!tube){assert.ok(body,'visible third-person Marine');assert.equal(held.visible,false);}
 if(tube){assert.ok(view.opticView.active);assert.equal(held.visible,false);}
 const weapon=(third&&!tube?body:held).getObjectByName(id);
 assert.ok(weapon?.visible,id+' active model on the chosen rig');
 return weapon;
}
