// M56 support arm. Positive X is the Marine's left, positive Z forward.
// The two stops, spring speeds and clearance envelope are game settings.
// The assistance selector (AUTO/MANUAL) and the carriage are independent.
import {rayDistance} from './site.mjs';

export const SUPPORT_TIME=Object.freeze({extend:.385,fold:.32,clear:.18});
const ease=u=>u*u*(3-2*u);
const step=(u,up,dt)=>Math.min(1,Math.max(0,u+dt/(up?SUPPORT_TIME.extend:-SUPPORT_TIME.fold)));
const sane=n=>Number.isFinite(n)&&n>=0&&n<=1;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function createSmartMount(site,player,emit,saved){
 if(saved!==undefined&&(saved?.version!==1||typeof saved.tight!=='boolean'||!sane(saved.extension)))
  throw Error('Invalid smartgun support');
 let tight=saved?.tight??false,extension=saved?.extension??1;
 let obstructed=false,linger=0,advance=!tight,lastYaw=null,lastPitch=null,side=0,pitch=0;
 function clearance(p){
  const co=Math.cos(p.yaw),si=Math.sin(p.yaw),cp=Math.cos(p.pitch);
  const dir=[si*cp,Math.sin(p.pitch),co*cp];
  const y=p.y+(p.crouch?.79:1.115);
  let length=obstructed?1.32:1.17;
  for(const x of [-.26,-.16]){
   const origin=[p.x+co*x,y,p.z-si*x];
   if(rayDistance(site,origin,dir,length)<length-.002)return false;
  }
  return true;
 }
 function pulse(){
  const moving=extension<1&&extension>0;
  return {tight,extension,fold:1-ease(extension),ready:extension===1&&!obstructed&&advance,obstructed,
   state:obstructed?'obstructed':moving?advance?'extending':'folding':extension===1?'extended':'tight',
   side,pitch};
 }
 return {
  get ready(){return extension===1&&!obstructed&&advance;},
  get fold(){return 1-ease(extension);},
  read:pulse,
  step(dt,input,active,free){
   if(!active){
    lastYaw=lastPitch=null;side=pitch=linger=0;obstructed=false;
    extension=tight?0:1;advance=!tight;return;
   }
   if(free&&input.smartgunBrace){
    tight=!tight;linger=0;
    emit('brace',{tight});emit('checkpoint',{reason:'smartgun'});
   }
   // Pull the weapon in at a bulkhead. Separate clear/blocked thresholds
   // avoid pumping the arm along a wall. Never queue a trigger edge.
   obstructed=free&&!clearance(player);
   if(!free||obstructed||input.smartgunBrace)linger=0;
   else if(input.aim||input.fire)linger=SUPPORT_TIME.clear;
   else linger=Math.max(0,linger-dt);
   advance=!obstructed&&(!tight||linger>0);
   extension=step(extension,advance,dt);
   const roll=lastYaw===null?0:wrap(player.yaw-lastYaw),tilt=lastPitch===null?0:player.pitch-lastPitch;
   const clamp=v=>Math.min(.15,Math.max(-.15,v));
   side=clamp(side-roll*.42)*Math.exp(-dt*7.8);
   pitch=clamp(pitch-tilt*.35)*Math.exp(-dt*8.6);
   lastYaw=player.yaw;lastPitch=player.pitch;
  },
  checkpoint(){return tight||extension<1?{version:1,tight,extension}:undefined;}
 };
}
