// V225 — One of the ship's machines, brought down with the craft: the same rules as in the field (V217), on real streets.
import {RIDES,createRig,fit,localOf} from '../game/vehicles.mjs';
export function parkBeside(zone,id,{yaw=0,solids=null}={}){
 const R=RIDES[id],half=R.size[1]/2+.7,wide=R.size[0]/2+.35;let best=null;
 for(let d=11.5;d<=36;d+=2.5)for(let k=0;k<24;k++){const a=k/24*6.283,x=Math.sin(a)*d,z=Math.cos(a)*d,g=zone.land(x,z);if(zone.wetAt(x,z)||Math.abs(g-zone.land(0,0))>3)continue;for(let n=0;n<8;n++){const h=yaw+n*Math.PI/4,s=Math.sin(h),c=Math.cos(h);let ok=true;for(let t=-half;t<=half&&ok;t+=1.2){const px=x+s*t,pz=z+c*t,o={x:px,z:pz,y:g};if(zone.blocked(px,pz,wide)||zone.wetAt(px,pz)||Math.abs(zone.land(px,pz)-g)>.9)ok=false;else{solids?.settle(o,wide);if(Math.hypot(o.x-px,o.z-pz)>.05)ok=false;}}if(!ok)continue;
  let run=0;while(run<24&&!zone.blocked(x+s*(half+run),z+c*(half+run),wide)&&!zone.wetAt(x+s*(half+run),z+c*(half+run)))run+=2;const street=zone.onRoad(x,z,-1.2)?-7:0,score=run*.5-d*.6+street;if(!best||score>best.score)best={x,z,yaw:h,score};}}
 return best;
}
export function createEarthRide(zone,{unit,player,site,solids,ground,deckAt,yaw=0,rand=Math.random,exit={x:0,z:0},step=.05}){
 if(!unit||!fit(unit))return null;const at=parkBeside(zone,unit.id,{yaw,solids});if(!at)return null;
 const events=[],emit=(type,e={})=>events.push({type,...e});let rig=null,now=0,traffic=null,harm=0;
 const high=()=>rig?rig.ride.y:zone.land(at.x,at.z),floor=(x,z)=>ground(x,z,high()+.35);
 const wet=o=>zone.wetAt(o.x,o.z)&&deckAt(o.x,o.z,(o.y??high())+1.1)===null;
 // Among real walls, other vehicles and water. Long moves are cut so that nothing is jumped over.
 const slide=(o,dx,dz,r=.36)=>{const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3));let hit=false;for(let i=0;i<n;i++){const x=o.x,z=o.z,g=ground(x,z,(o.y??high())+.5);o.x+=dx/n;o.z+=dz/n;solids.settle(o,r);if(traffic?.push(o,r))hit=true;const q=ground(o.x,o.z,(o.y??high())+.5),m=Math.hypot(o.x-x,o.z-z);if(zone.blocked(o.x,o.z,r*.5)||wet(o)||m>1e-4&&q-g>.45&&(q-g)/m>1.1||g-q>1.6){o.x=x;o.z=z;return true;}}return hit;};
 const nav={snap:(x,z)=>({x,z}),center:q=>{for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){const o={x:q.x+a,z:q.z+b,y:high()};solids.settle(o,.36);if(!zone.blocked(o.x,o.z,.2)&&!wet(o))return{x:o.x,z:o.z};}return{x:q.x,z:q.z};}};
 rig=createRig({...unit,pallets:[]},at,{site:{...site,exit,boxes:[],points:[]},player,mates:[],enemies:[],emit,slide,floor,nav,makeNoise(){},hitEnemy(){},shootFrom:()=>null,sees:()=>false,wet:false,rand,ray:(o,d,max)=>solids.ray(o,d,max),shaken:k=>{harm+=k*3;},tall:()=>1.8,now:()=>now});
 const discs=[];
 const op={rig,player,site,mates:[],enemies:[],events,target:exit,over:false,tracker:()=>[],hazards:[]};
 return{op,rig,events,get driving(){return Boolean(player.vehicle);},
  bind(t){traffic=t;},hurt(){const h=harm;harm=0;return h;},
  // Where the machine is, for traffic and people around it.
  discs(){const v=rig.ride,R=rig.spec,s=Math.sin(v.yaw),c=Math.cos(v.yaw),n=Math.round(R.size[1]/R.size[0])+1,r=R.size[0]/2;for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*(R.size[1]-2*r),d=discs[i]??={};d.x=v.x+s*t;d.z=v.z+c*t;d.r=r;d.vx=s*v.speed;d.vz=c*v.speed;}return discs;},
  move(dt,input){now+=dt;if(player.vehicle&&input.seat)rig.nextSeat();return rig.move(dt,input);},
  work(dt,input){player.prompt=null;player.point=null;if(!rig.climb&&!player.vehicle&&!player.carry&&Math.hypot(rig.ride.x-player.x,rig.ride.z-player.z)>9)return false;return rig.work(dt,input);},
  // Solid for whoever walks.
  push(o,r=.34){if(rig.climb||player.vehicle)return false;const v=rig.ride,[w,l]=rig.spec.size,[x,z]=localOf(v,o),px=w/2+r-Math.abs(x),pz=l/2+r-Math.abs(z);if(px<=0||pz<=0||Math.abs((o.y??v.y)-v.y)>2.4)return false;const d=px<pz?[Math.sign(x||1)*px,0]:[0,Math.sign(z||1)*pz],s=Math.sin(v.yaw),c=Math.cos(v.yaw);o.x+=d[0]*c+d[1]*s;o.z+=-d[0]*s+d[1]*c;return true;}};
}
