// Coordinate the one live field session. Nothing in a datum change
// respawns the squad, restocks an actor or reissues a vehicle.
import {checkAnchors,shiftAnchors} from './planet-anchors.mjs';
import {createSurfaceRoute} from './planet-route.mjs';
import {createRegionSurvey} from './planet-region.mjs';

export function createSurfaceTraverse(ctx){
 const {s,domain,actor,plan,scatter,blueprint,refresh,renew,team}=ctx;
 const route=createSurfaceRoute(ctx),regions=createRegionSurvey(s,domain),tracked=domain.t;
 let last=null;
 checkAnchors(ctx);
 function reset(next){
  shiftAnchors(ctx,next);
  plan.activate();
  scatter.update(actor());
  blueprint.resolve(scatter);
  team?.terrainChanged?.();
  refresh();renew();
 }
 function step(dt){
  const q=actor(),next=domain.nextFrame(q);
  if(last&&last.role===s.role&&s.role!=='ship'&&!s.rescue){
   const d=Math.hypot(q.x-last.x,q.z-last.z);
   if(d<100*dt+.15)tracked.metres+=d;
  }
  if(next)reset(next);
  regions.step(q);
  last={x:q.x,z:q.z,role:s.role};
 }
 function relative(q,b){
  if(domain.active(q)&&domain.active(b)&&Math.hypot(q.x-b.x,q.z-b.z)<64){
   return {...b,distance:Math.hypot(q.x-b.x,q.z-b.z),yaw:Math.atan2(b.x-q.x,b.z-q.z)};
  }
  const r=domain.route(q,domain.where(b));
  return {...b,distance:r.distance,yaw:r.yaw,localYaw:r.localYaw};
 }
 return {step,relative,route,regions};
}
