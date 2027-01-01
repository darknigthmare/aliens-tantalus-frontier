// An orthographic plot of the stellar vector field through the current
// system. Rotation, not perspective size, reveals the third dimension.
import {vectorLy,distanceLy,randomAddress,randomSky,addressOf,UNIVERSE_RADIUS_LY} from '../../src/spee/core/cosmic-grid.mjs';
import {lightYears,asName} from './navigation-labels.mjs';

const PI=Math.PI,TAU=PI*2;
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
const origin=pt=>pt.id==='sol'?'Sol':pt.id==='OR-11'?'Kaldor-B':pt.name;
const gain=pt=>pt.source==='procedural'?1:1.55;
const tone=pt=>pt.star.temperatureK<3700?'#ffbf90':pt.star.temperatureK<6100?'#fbf5dd':pt.star.temperatureK<8100?'#d7f0ff':'#8ab8ff';
export function createSectorChart(canvas,{onSelect=()=>{},fr=true}={}){
 const ctx=canvas.getContext('2d',{alpha:false}),win=canvas.ownerDocument.defaultView;
 let itinerary=[],refused=false;
 let radius=17,yaw=-.48,pitch=.68,atlas,home,target,quality=1,selected=null,hover=null;
 let dirty=false,closed=false,buffer=null,request=0,labels=[],entries=[],ids=new Set(),cosmos=false,serial=0;
 let width=0,height=0,midX=0,midY=0,X=0,Y=0,scale=1,spots=[],cursor=null;
 const listeners=[],fingers=new Map();
 function listen(key,fn,opts){
  canvas.addEventListener(key,fn,opts);listeners.push(()=>canvas.removeEventListener(key,fn,opts));
 }
 function wake(change=true){
  if(closed)return;
  dirty=dirty||change;
  if(!request)request=win.requestAnimationFrame(render);
 }
 function push(p,galaxy){
  if(ids.has(p.id))return;
  ids.add(p.id);
  const local=vectorLy(home,p),d=Math.hypot(...local);
  entries.push({p,local,d,galaxy,label:galaxy?asName(galaxy,fr):origin(p)});
 }
 function* sources(){
  if(!cosmos){
   yield*atlas.visible(home.id,quality);
  }else{
   // Far field uses the same deterministic, visitable addresses as the
   // helmsman. No star marker is painted from a random screen position.
   for(const g of atlas.landmarks)yield {point:atlas.glimpse(addressOf([0,0,0],g.id)),galaxy:g};
   const rand=randomSky('navigation-v1/'+home.id);
   for(let j=0;j<[450,800,1250][quality];j++){
    const seed=rand().toString(36);
    yield {point:atlas.glimpse(randomAddress(seed,{cosmic:true}))};
   }
  }
 }
 function populate(){
  entries=[];ids.clear();hover=null;serial++;
  push(home);if(target)push(target,atlas.landmarks.find(g=>target.id===addressOf([0,0,0],g.id)));
  buffer=sources();wake();
 }
 function setRadius(r){
  radius=clamp(r,.02,UNIVERSE_RADIUS_LY*2.7);
  const far=radius>1.3e8;
  if(far!==cosmos){cosmos=far;populate();}
  else wake();
 }
 function zoom(mult){if(Number.isFinite(mult)&&mult>0)setRadius(radius/mult);}
 function center(p=target){
  if(!p||p.id===home.id){yaw=-.48;pitch=.68;setRadius(17);return;}
  const [x,y,z]=vectorLy(home,p),d=distanceLy(home,p);
  // Align this vector in the plane of the chart, above the reference ring.
  yaw=Math.atan2(x,z);
  const local=Math.abs(y)<d*.19;
  // Tilting the orbital plane keeps Ophir stops readable, instead of
  // projecting all authored systems onto the same horizontal line.
  pitch=local?.84:.2;
  if(local&&itinerary.length>2)yaw+=.42;
  setRadius(Math.max(.02,d*(local?.78:1.25)));wake();
 }
 function update(data){
  const reset=home?.id!==data.home.id||quality!==data.quality||atlas!==data.atlas;
  home=data.home;target=data.target??null;quality=data.quality??1;atlas=data.atlas;
  selected=target?.id??null;
  itinerary=(data.route?.systems??[]).map(id=>atlas.glimpse(id));
  refused=!!data.route&&!data.route.ok;
  if(reset){populate();center();}
  else{
   if(target)push(target,atlas.landmarks.find(g=>target.id===addressOf([0,0,0],g.id)));
   wake();
  }
  for(const p of itinerary)push(p);
 }
 function line(x,y,a,b,color,dashed=false){
  ctx.strokeStyle=color;if(dashed)ctx.setLineDash([3,5]);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();if(dashed)ctx.setLineDash([]);
 }
 function disc(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
 }
 function tag(x,y,label,ink,primary,below=false){
  const size=ctx.measureText(label).width+8,lh=15;
  if(size>width-12)return;
  const r=below?[0,1,2]:[1,0,2];
  for(const k of r){
   const left=clamp(k===2?x-size-8:x+7,5,width-size-5);
   const top=clamp(y+(k===1?-20:k===0?6:-9),23,height-36);
   const rect={left,top,right:left+size,bottom:top+lh};
   if(labels.some(q=>q.left<rect.right&&q.right>left&&q.top<rect.bottom&&q.bottom>top))continue;
   labels.push(rect);
   ctx.fillStyle=primary?'#020e17eb':'#061720ce';ctx.fillRect(left,top,size,lh);
   ctx.fillStyle=ink;ctx.fillText(label,left+4,top+11);return;
  }
 }
 function project(v){
  const [x,y,z]=v,h=z*Math.cos(yaw)+x*Math.sin(yaw),a=x*Math.cos(yaw)-z*Math.sin(yaw);
  const depth=a*Math.cos(pitch)+y*Math.sin(pitch),p=y*Math.cos(pitch)-a*Math.sin(pitch);
  return {x:midX+h*scale,y:midY-p*scale,floor:midY+a*Math.sin(pitch)*scale,depth};
 }
 function draw(){
  const ratio=Math.min(win.devicePixelRatio||1,quality===0?1:2);
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
  if(width<32||height<32)return;
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  midX=width*.5;midY=height*.5;X=width*.425;Y=height*.39;
  scale=Y/radius;labels=[];spots=[];
  const compact=width<420;
  ctx.font=(compact?'10':'11')+'px ui-monospace,monospace';ctx.lineWidth=1;
  const bg=ctx.createRadialGradient(midX,midY,0,midX,midY,width*.58);
  bg.addColorStop(0,'#0c2935');bg.addColorStop(.64,'#05141d');bg.addColorStop(1,'#02080e');
  ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='#224756';
  const power=Math.pow(10,Math.floor(Math.log10(radius*.65)));
  const unit=power*([5,2,1].find(k=>power*k<radius*.73)??1);
  ctx.save();ctx.beginPath();ctx.rect(0,19,width,height-39);ctx.clip();
  const sy=Math.max(.035,Math.abs(Math.sin(pitch)));
  for(let k=1;k<=Math.min(16,Math.ceil(X/(unit*scale)));k++){
   const r=k*unit*scale;
   ctx.beginPath();ctx.ellipse(midX,midY,r,r*sy,0,0,TAU);ctx.stroke();
   if(k<=2&&!compact){
    ctx.fillStyle='#82aeb6';ctx.fillText(lightYears(k*unit,fr),midX+r+4,midY+12);
   }
  }
  for(let i=0;i<12;i++){
   const a=TAU*i/12+yaw;
   line(midX,midY,midX+Math.cos(a)*X,midY+Math.sin(a)*sy*X,'#1b3c48',true);
  }
  const significant=[],stops=new Set(itinerary.slice(1,-1).map(q=>q.id));
  if(itinerary.length>1){
   const c=refused?'#ff8b6a':'#ffc374';
   const pts=itinerary.map(p=>project(vectorLy(home,p)));
   ctx.lineWidth=1.5;
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];
    line(a.x,a.y,b.x,b.y,c,true);
    if(i===pts.length-1||b.x<15||b.x>width-15||b.y<25||b.y>height-27)continue;
    ctx.strokeStyle=c;ctx.strokeRect(b.x-6,b.y-6,12,12);
   }
   ctx.lineWidth=1;
  }
  let best=16*16;hover=null;
  for(const q of entries){
   if(q.d>radius*3&&q.p.id!==selected)continue;
   const near=q.p.id===home.id,chosen=q.p.id===selected&&!near;
   const p=project(q.local);
   if(p.x<1||p.x>width-1||p.y<20||p.y>height-21)continue;
   const d=q.d/radius,alpha=clamp(.85+.29*p.depth/radius-.16*d,.18,1);
   const layover=stops.has(q.p.id),bright=q.galaxy||chosen||near||layover;
   const size=bright?2.8:clamp(gain(q.p)*(1.33-.3*d),.52,2.1);
   const color=near?'#77ffc2':chosen||layover?'#ffbf60':q.galaxy?'#b8e4f9':tone(q.p);
   const pick={...p,q,color,near,chosen,layover};
   spots.push(pick);
   if(cursor){
    const dist=(p.x-cursor.x)**2+(p.y-cursor.y)**2;
    if(dist<best){best=dist;hover=pick;}
   }
   if(chosen){
    if(!itinerary.length&&!refused)line(midX,midY,p.x,p.y,'#ffb04a',true);
    line(p.x,p.y,p.x,p.floor,'#b5864d');
   }
   ctx.globalAlpha=bright?1:alpha;
   if(bright||size>1.65)disc(p.x,p.y,size*2.6,color+'30');
   disc(p.x,p.y,size,color);ctx.globalAlpha=1;
   if(!bright&&q.p.source==='procedural'&&d>.45)continue;
   if(chosen||near){
    ctx.strokeStyle=color;ctx.lineWidth=1.5;
    ctx.beginPath();
    if(near)ctx.arc(p.x,p.y,7,0,TAU);
    else{ctx.moveTo(p.x,p.y-8);ctx.lineTo(p.x+8,p.y);ctx.lineTo(p.x,p.y+8);ctx.lineTo(p.x-8,p.y);ctx.closePath();}
    ctx.stroke();ctx.lineWidth=1;
   }
   significant.push(pick);
  }
  if(hover){
   const {x,y,q}=hover;
   ctx.strokeStyle='#e2feff';ctx.strokeRect(x-8,y-8,16,16);
   tag(x,y,q.label+' · '+lightYears(q.d,fr),'#e3ffff',true);
  }
  const weight=p=>p.chosen?-6:p.near?-5:p.layover?-4:p.q.galaxy?-3:p.q.d;
  significant.sort((a,b)=>weight(a)-weight(b));
  for(const p of significant){
   if(labels.length>=(compact?4:11)||p===hover)continue;
   if(!p.chosen&&!p.near&&p.q.d<radius*.065)continue;
   tag(p.x,p.y,p.q.label,p.chosen||p.near||p.layover?p.color:'#cedee1',p.near||p.chosen||p.layover,p.near);
  }
  ctx.restore();ctx.fillStyle='#081c25';ctx.fillRect(0,0,width,19);ctx.fillRect(0,height-20,width,20);
  ctx.fillStyle='#81d2d1';ctx.fillText('/// '+(cosmos?(fr?'UNIVERS':'UNIVERSE'):asName(atlas.sector(home.id),fr).toUpperCase()),9,13);
  ctx.textAlign='right';ctx.fillStyle='#add3d9';
  ctx.fillText((buffer?'◌ ':'')+entries.length+' '+(fr?'REPÈRES':'MARKS'),width-9,13);
  ctx.fillText('∠ '+Math.round(pitch*180/PI)+'°',width-9,height-6);
  ctx.textAlign='left';
  line(8,height-10,8+unit*scale,height-10,'#b3e1e3');
  for(const x of [8,8+unit*scale])line(x,height-13,x,height-7,'#b3e1e3');
  ctx.fillStyle='#98dee6';ctx.fillText(lightYears(unit,fr),16+unit*scale,height-6);
 }
 function render(){
  request=0;
  if(closed||!home)return;
  if(buffer){
   const start=performance.now();
   for(let n=0;n<200;n++){
    const item=buffer.next();
    if(item.done){buffer=null;dirty=true;break;}
    push(item.value.point,item.value.galaxy);
    if(n%14===13&&performance.now()-start>2.2)break;
   }
   if(entries.length<380||++serial%4===0)dirty=true;
   if(buffer)wake(false);
  }
  if(dirty){dirty=false;draw();}
 }
 function turn(dx,dy){yaw+=dx*.009;pitch=clamp(pitch+dy*.009,-1.56,1.56);wake();}
 const coord=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
 const span=()=>{const [a,b]=fingers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
 const pick=xy=>spots.reduce((a,p)=>{
  const d=Math.hypot(p.x-xy.x,p.y-xy.y);
  return d<a.d?{p,d}:a;
 },{d:18}).p;
 listen('pointerdown',e=>{
  canvas.focus({preventScroll:true});canvas.setPointerCapture?.(e.pointerId);
  fingers.set(e.pointerId,{...coord(e),drag:0});
  if(fingers.size>1)for(const p of fingers.values())p.drag=10;
 });
 listen('pointermove',e=>{
  const b=coord(e),a=fingers.get(e.pointerId);
  if(!a){cursor=b;wake();return;}
  cursor=null;
  const dx=b.x-a.x,dy=b.y-a.y,prev=span();
  a.drag+=Math.hypot(dx,dy);Object.assign(a,b);
  if(prev>4&&fingers.size===2)zoom(span()/prev);
  else if(fingers.size===1&&a.drag>3)turn(dx,dy);
 });
 listen('pointerleave',()=>{cursor=null;wake();});
 listen('pointercancel',e=>fingers.delete(e.pointerId));
 listen('pointerup',e=>{
  const a=fingers.get(e.pointerId);fingers.delete(e.pointerId);
  if(a&&a.drag<=5){
   const item=pick(a);if(item)onSelect(item.q.p.id);
  }
 });
 listen('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0025,-2,2)));},{passive:false});
 listen('keydown',e=>{
  const k=e.key;
  if(k==='Home')center(null);
  else if(k==='+'||k==='=')zoom(1.7);
  else if(k==='-')zoom(1/1.7);
  else if(k==='ArrowLeft'||k==='ArrowRight')turn(k==='ArrowLeft'?-15:15,0);
  else if(k==='ArrowUp'||k==='ArrowDown')turn(0,k==='ArrowUp'?-15:15);
  else return;
  e.preventDefault();e.stopPropagation();
 });
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label',fr?'Carte stellaire. Flèches pour tourner, plus ou moins pour zoomer.':'Star chart. Use arrows to rotate, plus or minus to zoom.');
 const observer=new ResizeObserver(()=>wake());
 observer.observe(canvas);
 return {update,center,zoom,setRadius,status:()=>({ready:!buffer,radius,stars:entries.length,cosmos,course:itinerary.map(q=>q.id),refused,
  marks:spots.map(o=>({x:o.x,y:o.y,id:o.q.p.id}))}),
  dispose(){closed=true;buffer=null;entries=[];fingers.clear();listeners.forEach(f=>f());observer.disconnect();win.cancelAnimationFrame(request);}};
}
