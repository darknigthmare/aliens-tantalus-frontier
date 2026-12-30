// V216 — From the guard orbit to the clouds. The air pushes the nose out of its corridor; outside it, the shield burns.
import {rng} from './site.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const ENTRY_TIME=15;
export function createEntry({seed=2179,wind=.4,tough=1}={}){
 if(!Number.isFinite(wind)||wind<0)throw Error('Invalid entry');const r=rng('entry'+seed),a=r()*6.283,b=r()*6.283;
 // x and y are the angles of the nose from the corridor, 1 being its edge.
 const s={time:0,k:0,x:(r()-.5)*.7,y:(r()-.5)*.5,vx:0,vy:0,heat:0,shield:100,done:false,result:null,auto:false};
 return {state:s,setAuto(v=true){s.auto=v;},
  step(dt,{side=0,up=0}={}){
   if(s.done)return s;if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error('Invalid entry step');s.time+=dt;s.k=Math.min(1,s.time/ENTRY_TIME);
   if(s.auto){side=clamp(-(s.x*2.6+s.vx*1.6),-1,1);up=clamp(-(s.y*2.6+s.vy*1.6),-1,1);}
   // Thin air, then the peak of the fire, then the drag eases above the clouds.
   const air=Math.sin(Math.PI*clamp((s.k-.12)/.84,0,1)),push=air*(1.1+wind*1.7);s.heat=air;
   s.vx+=(clamp(side,-1,1)*3.4+push*(Math.sin(s.time*1.3+a)+.5*Math.sin(s.time*2.9+b))-s.vx*1.5+s.x*air*.5)*dt;s.vy+=(clamp(up,-1,1)*3.4+push*.8*(Math.sin(s.time*1.1+b)+.5*Math.sin(s.time*3.3+a))-s.vy*1.5+s.y*air*.5)*dt;
   s.x=clamp(s.x+s.vx*dt,-2.2,2.2);s.y=clamp(s.y+s.vy*dt,-1.8,1.8);s.off=Math.hypot(s.x,s.y);if(s.off>1)s.shield=Math.max(0,s.shield-(s.off-1+.25)*air*13*dt/tough);
   if(s.k>=1){s.done=true;s.result={shield:Math.round(s.shield),drift:clamp(s.x/2.2,-1,1),scorched:s.shield<55};}return s;}
 };
}
