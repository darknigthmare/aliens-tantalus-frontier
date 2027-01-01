// Clicks are converted to cockpit commands, queued until the next live
// input sample and discarded on a station change or a long touch.
const positions={
 copilot:['link','bay'],starboard:['repair'],port:['locks'],bench:['brief']
};
export function cabinSwitch(kind,v){
 switch(kind){
  case 'link':return v>.52?'ocComms':'ocTest';
  case 'bay':case 'locks':return v<.55&&v>.365?'ocReload':'ocSecure';
  case 'repair':return v>.58?'ocRepair':v>.388?'ocCool':'ocAid';
  case 'brief':return 'ocAid';
  default:return null;
 }
}
export function attachCabinInput(T,sim,camera,panels,canvas){
 const ray=new T.Raycaster(),uv=new T.Vector2(),c=sim.cabin;
 let pending=null,start=null;
 function pick(x=.5,y=.5){
  const q=c.read();
  if(!camera||!q||q.busy||q.view||q.guide||!sim.s.cockpit.instruments)return null;
  const kinds=positions[q.station];
  if(!kinds)return null;
  ray.near=camera.near;ray.far=1.2;
  ray.setFromCamera(uv.set(x*2-1,1-y*2),camera);
  for(const p of panels){
   if(!p.plane.visible||!kinds.includes(p.kind))continue;
   const hit=ray.intersectObject(p.plane,false)[0];
   if(hit)return cabinSwitch(p.kind,hit.uv.y);
  }
  return null;
 }
 function point(e){
  if(e.button!==0||!e.isPrimary||document.pointerLockElement||!c.active)return;
  if(e.type==='pointerdown'){
   if(e.pointerType==='touch'){
    start={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()};
    return;
   }
  }else if(e.pointerType!=='touch'||e.pointerId!==start?.id||
    Math.hypot(e.clientX-start.x,e.clientY-start.y)>9||performance.now()-start.t>440)return;
  start=null;
  const a=canvas.getBoundingClientRect();
  const id=pick((e.clientX-a.left)/a.width,(e.clientY-a.top)/a.height);
  if(id)pending={id,station:c.read().station,seat:c.read().seat,until:performance.now()+1200};
 }
 function consume(){
  const p=pending;pending=null;
  if(!p||!c.active||performance.now()>p.until)return null;
  const q=c.read();
  return q.station===p.station&&q.seat===p.seat&&!q.busy&&!q.view?p.id:null;
 }
 c.pick=pick;c.consume=consume;
 canvas?.addEventListener?.('pointerdown',point,true);
 canvas?.addEventListener?.('pointerup',point,true);
 return ()=>{
  canvas?.removeEventListener?.('pointerdown',point,true);
  canvas?.removeEventListener?.('pointerup',point,true);
  if(c.pick===pick){delete c.pick;delete c.consume;}
 };
}
