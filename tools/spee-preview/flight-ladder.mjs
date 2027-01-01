// A conformal glass overlay for manual modes. Distances are never passed
// to the GPU. Project directions in the same orientation as both scenes.
import {DEG,distance,heading} from './navigation-labels.mjs';
import {unit,V,mul,sub,wrap,bound} from '../../src/spee/game/orbital-mechanics.mjs';
export function createFlightLadder(T,canvas){
 const ctx=canvas.getContext('2d'),ray=new T.Vector3(),inv=new T.Quaternion();
 const mint='#9fffea',gold='#ffd581',quiet='#daf8f4';
 let w=0,h=0,x=0,y=0,focal=1,compact=false;
 let roof=0,floor=0;
 const marks=[];
 function line(a,b,c,d,ink=quiet,alpha=1){
  ctx.strokeStyle=ink;ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();ctx.globalAlpha=1;
 }
 function text(label,a,b,ink=mint,align='center',size=11){
  ctx.textAlign=align;ctx.fillStyle=ink;ctx.font='600 '+size+'px ui-monospace, monospace';ctx.fillText(label,a,b);
 }
 function drawCompass(f,flying,fr){
  const edge=Math.min(128,x*.3),span=compact?5:3.4,course=-f.viewYaw*DEG;
  const cy=compact?85:29;
  const track=angle=>-wrap(angle-f.viewYaw)*DEG*span;
  for(let n=Math.floor(course/5)-9;n<=Math.round(course/5)+9;n++){
   const k=(n*5+360)%360,t=(n*5-course)*span;
   if(Math.abs(t)>edge||Math.abs(t)<24)continue;
   const a=x+t;
   line(a,cy,a,cy+(k%15?4:8),mint,.85);
   if(k%30===0)text(({0:'N',90:'E',180:'S',270:fr?'O':'W'})[k]??k,a,cy-5,quiet,'center',10);
  }
  ctx.fillStyle='#06171dc4';ctx.fillRect(x-22,cy-14,44,21);
  line(x-22,cy-14,x+22,cy-14);text(heading(f.viewYaw),x,cy+1,quiet,'center',13);
  if(flying&&f.target){
   const a=x+bound(track(f.target.bearing),-edge,edge);
   line(a-4,cy+13,a,cy+9,gold);line(a,cy+9,a+4,cy+13,gold);
  }
 }
 function ladder(f){
  ctx.save();ctx.translate(x,y);ctx.rotate(-f.viewRoll);
  const a=f.viewPitch*DEG,span=compact?52:94;
  for(let i=Math.ceil((a-20)/5);i<=Math.floor((a+20)/5);i++){
   const n=i*5;if(Math.abs(n)>90)continue;
   const dy=Math.tan((a-n)/DEG)*focal;
   if(Math.abs(dy)>h*.28)continue;
   if(n<0)ctx.setLineDash([6,4]);
   for(const side of [-1,1]){
    const x0=side*(span+(n===0?18:0));
    line(side*31,dy,x0,dy,mint,n===0?.97:.59);
    ctx.setLineDash([]);line(x0,dy,x0,dy+(n>=0?5:-5),mint,.7);
    if(!(n%10)&&!compact)text(Math.abs(n)+'°',x0+side*7,dy+3,mint,side>0?'left':'right',10);
   }
  }
  ctx.restore();
 }
 function pointer(vec,label,ink,symbol,edge=true){
  ray.copy(vec).applyQuaternion(inv);
  if(!edge&&ray.z>=-.00001)return;
  const k=focal/Math.max(.0000001,-ray.z),u=ray.x*k,v=-ray.y*k;
  // Match the lower clearance to the height of the landing instruction,
  // not to a constant fraction of the display. This also covers short
  // landscape viewports, where the deck instruments consume more space.
  const up=Math.min(h*.257,Math.max(28,y-roof-12));
  const down=Math.min(h*.257,Math.max(28,floor-y-12));
  const scale=Math.max(1,Math.abs(u)/(w*.356),Math.abs(v)/(v>0?down:up));
  if(!edge&&scale>1)return;
  const a=x+u/scale,b=y+v/scale;
  ctx.lineWidth=1.4;
  if(scale>1){
   const theta=Math.atan2(v,u);
   ctx.save();ctx.translate(a,b);ctx.rotate(theta);
   line(-8,-5,0,0,ink);line(0,0,-8,5,ink);ctx.restore();
  }else if(symbol==='circle'){
   ctx.strokeStyle=ink;ctx.beginPath();ctx.arc(a,b,5.3,0,Math.PI*2);ctx.stroke();
   line(a-13,b,a-5,b,ink);line(a+5,b,a+13,b,ink);line(a,b-11,a,b-5,ink);
  }else{
   const r=7;
   line(a,b-r,a+r,b,ink);line(a+r,b,a,b+r,ink);line(a,b+r,a-r,b,ink);line(a-r,b,a,b-r,ink);
  }
  if(label){
   const size=compact?10:11;
   ctx.font='600 '+size+'px ui-monospace, monospace';
   const half=ctx.measureText(label).width*.5+4;
   if(half*2<w-12){
    const px=bound(a,half+6,w-half-6);
    const bottom=Math.min(floor,Math.abs(px-x)+half>w*.25?h-(compact?195:158):floor);
    for(const dy of [22,-15,37,-30]){
     const py=b+dy;
     if(py>bottom||py<roof+12||Math.abs(py-y)<17&&Math.abs(px-x)<half+13)continue;
     if(marks.some(q=>Math.abs(q.x-px)<half+q.half&&Math.abs(q.y-py)<16))continue;
     text(label,px,py,ink,'center',size);marks.push({x:px,y:py,half});break;
    }
   }
  }
  ctx.lineWidth=1;
 }
 function update(f,s,sim,fr){
  const dpr=Math.min(window.devicePixelRatio||1,f.quality===0?1:1.75);
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  x=w*.5;y=h*.5;compact=w<680;
  marks.length=0;roof=compact&&h>420?108:62;
  floor=h-(h<=490?89:compact?114:130);
  const camera=f.camera;
  focal=h*.5/Math.tan(camera.fov*.5/DEG);inv.copy(camera.quaternion).invert();
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  ctx.lineWidth=1;ctx.shadowColor='#000f';ctx.shadowBlur=3;
  const flying=f.airborne&&!f.moored,manual=s.mode==='manual'||s.mode==='assist';
  const foot=f.role==='marine',turret=f.station==='turret';
  if(!f.traveling&&(!compact||h>420))drawCompass(f,flying,fr);
  if(manual&&s.camera!==2){
   ladder(f);
   if(f.speedMps>1.8)pointer(unit(f.velocity),'',mint,'circle',false);
  }
  if(!f.traveling&&f.airborne){
   line(x-10,y,x-5,y,quiet,.79);line(x+5,y,x+10,y,quiet,.79);
   line(x,y-9,x,y-5,quiet,.79);line(x,y+5,x,y+9,quiet,.79);
  }else if(foot||turret){
   const k=turret?11:4;
   if(!sim.site?.state.aim||turret)for(const d of [-1,1]){
    line(x+d*k,y,x+d*(k+5),y);line(x,y+d*k,x,y+d*(k+5));
   }
   if(!sim.site?.state.aim)line(x-1,y,x+1,y,quiet);
  }
  if(flying&&f.carrier){
   const far=f.carrier.rangeM>250;
   if(manual||f.mode==='station'){
    const vec=sub(f.carrier.port,f.eyeOffset??V());
    pointer(vec,'V6  '+distance(f.carrier.rangeM,fr),mint,'port',!far||!f.target||f.heightM>1200);
   }
   const goal=f.target;
   if(goal?.ok&&f.heightM<60000&&goal.angle<.48&&s.mode!=='ascent'){
    const r=f.body.radiusM+goal.groundM,horizontal=Math.sin(goal.angle)*r;
    const dh=-2*r*Math.sin(goal.angle*.5)**2+goal.groundM-f.altitudeM;
    const dir=V(Math.sin(goal.bearing)*horizontal,dh,Math.cos(goal.bearing)*horizontal);
    pointer(sub(dir,f.eyeOffset??V()),'LZ  '+distance(goal.distanceM,fr),gold,'landing',true);
   }
  }
  if(foot||f.role==='apc'&&!turret){
   const info=sim.site.nearby(),a=info.facility;
   for(const [q,label] of [[info.home,'UD-4L'],[f.role!=='apc'?info.vehicle:null,'M577'],[a,a?.[fr?'fr':'en']],[info.probeContact,'PUPS']]){
    if(!q||!Number.isFinite(q.yaw)||q.distance<2.1||q===a&&a.recorded)continue;
    const dy=(q.y??0)-(sim.site.state.player?.y??0);
    const dir=V(q.distance*Math.sin(q.yaw),dy,q.distance*Math.cos(q.yaw));
    pointer(dir,label+'  '+distance(q.distance,fr),q===a?gold:mint,'landing',false);
   }
  }
 }
 return {update};
}
