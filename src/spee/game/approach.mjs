// V192 — Piloted approaches: atmospheric descent with the UD-4L, or docking on a hull. Offsets in metres from the target axis.
import {rng,SURFACE_LANDING} from './site.mjs';
// The approach and the landed exterior share the same world anchor.
export function approachLandingPoint(site){
 if(site.landingPose)return {...site.landingPose};
 if(site.ship?.full)return {x:site.ship.x,y:site.ground(site.ship.x,site.ship.z),z:site.ship.z};
 const x=site.env==='surface'?SURFACE_LANDING.x:site.rooms[0].x,z=site.env==='surface'?SURFACE_LANDING.z:site.rooms[0].z-13.5;
 return {x,y:site.ground(x,z),z};
}
export function createApproach({mode='descent',seed=2179,wind=.4,drift=null}={}){
 if(!['descent','dock'].includes(mode))throw Error('Invalid approach');
 const r=rng('approach'+mode+seed),phase=r()*6,start=mode==='descent'?1400:320;
 const s={mode,range:start,start,speed:mode==='descent'?62:16,x:(r()-.5)*160*(mode==='dock'?.25:1),y:mode==='dock'?(r()-.5)*24:0,vx:0,vy:0,time:0,heat:0,done:false,result:null,auto:false};
 if(Number.isFinite(drift)&&mode==='descent')s.x=Math.max(-1,Math.min(1,drift))*130;
 return {state:s,setAuto(on=true){s.auto=on;},
  step(dt,{side=0,up=0,brake=0}={}){
   if(s.done)return s;if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error('Invalid approach step');s.time+=dt;
   if(s.auto){side=Math.max(-1,Math.min(1,-(s.x*.06+s.vx*.28)));up=Math.max(-1,Math.min(1,-(s.y*.12+s.vy*.5)));const safe=mode==='descent'?7+s.range*.055:.7+s.range*.05;brake=s.speed>safe?1:0;}
   const k=mode==='descent'?1:.28,gust=mode==='descent'?Math.sin(s.time*.9+phase)*wind*14+Math.sin(s.time*2.3+phase*2)*wind*7:Math.sin(s.time*.35+phase)*.5;
   s.vx+=(side*34*k+gust-s.vx*.55)*dt;s.x+=s.vx*dt;if(mode==='dock'){s.vy+=(up*9-s.vy*.6)*dt;s.y+=s.vy*dt;}
   // Falling gains speed; the retros give it back.
   s.speed=Math.max(mode==='descent'?4:.6,Math.min(mode==='descent'?95:22,s.speed+(brake>0?-(mode==='descent'?21:4.2)*brake:(mode==='descent'?6.5:1.1))*dt));s.range=Math.max(0,s.range-s.speed*dt);
   if(s.range<=0){s.done=true;const off=Math.hypot(s.x,s.y),okV=mode==='descent'?12:2.2,okO=mode==='descent'?22:3.2,hard=Math.max(0,s.speed/okV-1)+Math.max(0,off/okO-1);s.result={offset:Math.round(off*10)/10,speed:Math.round(s.speed*10)/10,quality:hard<=0?'clean':hard<1.4?'rough':'hard',damage:hard<=0?0:Math.min(30,Math.round(hard*12))};}
   return s;}
 };
}
