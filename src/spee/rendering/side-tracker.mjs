import {buildWeapon,buildHeldArms,figuresReady} from './figures.mjs';
import {release} from './site-view.mjs';
import {TRACKER} from '../game/offhand.mjs';
import {TRACKER_LEFT} from './trigger-contact.mjs';

// The same hand unit travels from first-person grip to full-body grip.
// The belt holster is a separate, empty retainer while it is in use.
export function createSideTracker(T,camera,person){
 const root=new T.Group();root.name='left-hand-receiver';camera.add(root);
 const reader=buildWeapon(TRACKER),u=reader.userData;
 u.grip=TRACKER_LEFT.grip.slice();u.left=TRACKER_LEFT;
 const arms=figuresReady()?buildHeldArms({...u,fore:u.grip},person):null;
 if(arms){arms.children[0].visible=false;root.add(arms);}
 const set={reader,level:0};
 function move(third,presentation,bob,pace){
  const active=presentation?.aux===TRACKER;
  root.visible=active&&!third;
  reader.visible=active;
  if(!active)return null;
  const k=set.level=presentation.reach,low=1-k;
  if(!third){
   if(reader.parent!==root)root.add(reader);
   reader.position.set(0,0,0);reader.quaternion.identity();
   const span=camera.aspect*Math.tan(camera.fov*Math.PI/360);
   const w=Math.min(1,span*1.25),inset=Math.max(.053,Math.min(.154,span*.14));
   const idle=Math.min(1,pace)*.004;
   root.position.set(-.098-inset+.015*low+idle*Math.cos(bob),
    -.029-low*.44+idle*Math.sin(2*bob),-Math.max(.269,Math.min(.416,.103/span-.056))+low*.18);
   root.rotation.set(low*.87,Math.PI-.18*w,-.24*low,'YXZ');
   arms?.userData.follow(root,1);
  }
  return set;
 }
 return {root,move,dispose(){
  root.removeFromParent();reader.removeFromParent();reader.userData.dispose?.();
  if(arms)release(arms);
 }};
}
