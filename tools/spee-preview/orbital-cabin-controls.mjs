// The same LB + D-pad-down gesture opens a cabin on a planet and in orbit.
// Submit the desired absolute heading once so substeps cannot replay it.
import {bound,wrap} from '../../src/spee/game/orbital-mechanics.mjs';
export function orbitalCabinInput(sim,i,{hit,H,P},send,dx,dy){
 const d=sim.cabin;
 if(!d)return false;
 const k=hit('KeyK')||P(4)&&H(13);
 function take(id){
  i.use=i.usePressed=i.cycle=i.inspect=i.grenade=i.dropWeapon=i.fire=i.jump=i.secondary=i.reload=false;
  if(id)send(id);
  return true;
 }
 if(!d.active)return k&&d.available?take('ocWalk'):false;
 if(k||hit('KeyP')||P(4)&&H(14))return take('ocPilot');
 if(i.reload||hit('KeyR')||H(3))return take('return');
 if(hit('KeyF')||P(6)&&H(15))return take('ocAlarm');
 const c=d.read();
 if(c.transfer){i.forward=i.side=0;return take();}
 if(c.seat!==-1||c.view||c.job)i.forward=i.side=0;
 if(dx)i.ocYaw=wrap(c.yaw+dx);
 if(dy)i.ocPitch=bound(c.pitch+dy,-1.34,1.34);
 const tapped=d.consume?.();
 if(tapped)return take(tapped);
 if((hit('Mouse0')&&globalThis.document?.pointerLockElement||H(7))&&d.pick){
  const k=d.pick();if(k)return take(k);
 }
 if(i.usePressed||hit('Enter')||hit('NumpadEnter')||H(12))return take('ocUse');
 if(hit('KeyX')){delete i.ocYaw;delete i.ocPitch;return take('ocCentre');}
 if(hit('KeyC')||P(6)&&H(13))return take('ocRear');
 if(hit('KeyL')||P(4)&&H(15))return take('ocBench');
 if(hit('KeyB')||H(11))return take('ocBay');
 if(hit('KeyH')||H(14))return take(c.station==='starboard'?'ocRepair':'ocStarboard');
 if(hit('KeyJ')||H(15))return take(c.station==='port'?'ocSecure':'ocPort');
 if(hit('KeyG')||H(13))return take('ocWalk');
 return take();
}
