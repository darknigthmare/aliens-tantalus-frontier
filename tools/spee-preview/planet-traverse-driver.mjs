// Deterministic test driver shared by the Node and WebGL traversals.
// The only writes use the public controls. No pose, vehicle or fuel edits.
export function testDrive({active,resume,command:c,step}){
 const aim=(current,wanted)=>Math.atan2(Math.sin(wanted-current),Math.cos(wanted-current));
 const clamp=v=>Math.max(-1,Math.min(1,v));
 const halt=()=>step(1.35,{brake:true});
 function deploy(){
  c('deploy');step(21);c('crewAPC');step(16);resume();
  c('leave');step(2.7,{yaw:0,forward:1});step(.5,{yaw:0});
  c('board');step(.25);
 }
 function drive(south=false,stopAt=null){
  let idle=0;
  for(let i=0;i<13000;i++){
   const site=active(),v=site.state.apc,t=site.state.traverse;
   const shift=t.shift,{track,current}=site.land;
   const road=track.relative(current.lift(v));
   if(stopAt!==null&&(south?road.d>=stopAt:road.d<=stopAt))return;
   const stop=south?7465-road.d:site.destination.distance;
   const follow=south?Math.min(Math.abs(road.x)>2?8:17,Math.max(7,stop*.54)):-34;
   const delta=current.route(v,track.location(road.d+follow)).localYaw;
   const side=clamp(aim(v.yaw,delta)*(south?6:5.5));
   const speed=Math.abs(v.speed),brake=stop<Math.max(south?2:3,(south?1.3:2)+speed*speed*.061);
   const forward=!brake&&speed<(south&&Math.abs(road.x)>4?6:15)?1:0;
   site.step(.1,{forward,side,brake});
   if(brake&&speed<.1){halt();return;}
   if(speed<.15)idle++;else idle=0;
   if(shift!==t.shift)resume();
   if(idle>55)throw Error('M577 stalled at '+road.d+' m');
  }
  throw Error('M577 did not reach its target');
 }
 function turn(){
  const site=active(),v=site.state.apc,first=v.yaw;
  for(let i=0;i<200;i++){
   if(Math.abs(aim(v.yaw,first))>3.055)break;
   site.step(.1,{side:1,forward:v.speed<3.25?.8:0});
  }
  halt();
 }
 function park(){
  const site=active(),v=site.state.apc;
  // Three-point turn on the shoulder, then reverse to the alignment bars.
  for(const [target,sign] of [[-2*Math.PI/3,1],[-Math.PI/3,-1],[0,1]]){
   for(let i=0;i<200&&aim(v.yaw,target)>=.064;i++)
    site.step(.1,{side:sign,forward:(Math.abs(v.speed)<2.57?.66:0)*sign});
   halt();
  }
  for(let i=0;i<250;i++){
   const stop=v.z-10.5,delta=Math.atan2(v.x,Math.max(3,Math.min(7,stop*.66)));
   const side=clamp(aim(0,v.yaw-delta)*5);
   const speed=Math.abs(v.speed),brake=stop<Math.max(.4,.1+speed*speed*.061);
   const forward=!brake&&speed<2.82?-1:0;
   site.step(.1,{forward,side,brake});if(brake&&speed<.1)break;
  }
  halt();
 }
 function board(){
  const site=active();
  c('routeMenu');c('routeFollow');
  for(let i=0;i<200&&!site.motors.access();i++)site.step(.05,{forward:1,yaw:site.destination.localYaw});
  step(.33);c('board');step(1.7);resume();
 }
 return {deploy,drive,turn,park,board};
}
