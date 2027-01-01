// The site passes one absolute aim for the whole physics step. Never replay a
// look delta in the substeps or fire a weapon on the last frame of a transfer.
import {bound,wrap} from '../../src/spee/game/orbital-mechanics.mjs';
export function cabinInput(site,i,{hit,down,H,P},send,dx,dy){
 const c=site.cabin;if(!c||site.stranded())return false;
 const s=site.state,k=c.station,apc=c.unit()==='apc',walk=P(4)&&H(13);
 const trigger=i.usePressed||hit('Enter')||hit('NumpadEnter')||H(12);
 function take(id){
  i.use=i.usePressed=i.cycle=i.inspect=i.grenade=i.dropWeapon=i.fire=i.jump=i.secondary=i.reload=false;
  if(id)send(id);
  return true;
 }
 if(!k){
  if(s.role==='marine'){
   if((hit('KeyY')||walk)&&site.motors.access())return take('cabWalkIn');
   return false;
  }
  if(hit('KeyX')||walk)return take('cabWalk');
  if(apc){
   if(s.seat.index===0&&(hit('KeyI')||H(11)))return take('cabCamera');
   if(hit('KeyC')||P(6)&&H(13))return take('cabCommand');
  }
  return false;
 }
 i.brake=i.aim;
 if(dx)i.cabYaw=wrap(c.yaw+dx);
 if(dy)i.cabPitch=bound(c.pitch+dy,-1.34,1.34);
 if(k==='transfer'){i.forward=i.side=0;return take();}
 if(k!=='cabin'&&k!=='driver')i.forward=i.side=0;
 if(trigger)return take('use');
 const tap=c.consume?.();if(tap)return take(tap);
 if((hit('Mouse0')&&globalThis.document?.pointerLockElement||H(7))&&c.pick)return take(c.pick());
 if(hit('KeyX')||walk)return take(k==='cabin'?'cabLeave':'cabWalk');
 if(hit('KeyF')||P(6)&&H(15))return take('lights');
 if(hit('KeyK'))return take(site.cargo?.state.controlled?'pause':site.cargo?.state.phase==='deployed'?'load':'deploy');
 if(hit('KeyL')||P(4)&&H(15))return take('cabPassenger');
 if(hit('KeyP')||P(4)&&H(14))return take(apc?'cabDriver':'cabPilot');
 if(hit('KeyC')||P(6)&&H(13))return take(apc?'cabCommand':'cabRear');
 if(apc&&(hit('KeyT')||H(3)&&k!=='command'))return take('cabTurret');
 if(k==='driver'){
  if(hit('KeyI')||hit('KeyB')||H(11))return take('cabCamera');
  if(hit('KeyG')||H(5))return take('cabDrive:ignition');
  if(down('ArrowRight')||down('ArrowLeft'))i.side=0;
  if(hit('ArrowRight')||H(15))return take('cabNext');
  if(hit('ArrowLeft')||H(14))return take('cabPrevious');
 }
 if(k==='command'){
  if(hit('KeyU')||H(13))return take('cabMember');
  if(hit('KeyV')||H(3))return take('cabView');
  if(hit('ArrowLeft')||H(14))return take('cabPage');
  if(hit('ArrowRight')||H(15))return take('cabOrder');
 }
 if(hit('KeyB')||H(11))return take('cabCentre');
 return take();
}
