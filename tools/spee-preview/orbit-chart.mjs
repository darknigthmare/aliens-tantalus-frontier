import {orbitModel,updateOrbits,chartPanels,fitSystem,fitBody,detailCamera,
 viewOf,project,worldPoint,distanceM,inBox,clamp,nameOf} from './orbit-plane.mjs';
import {drawOrbitChart,hitChart} from './orbit-ink.mjs';

const isBody=(model,id)=>!!id&&model?.byId.has(id)&&id!==model.star.id;
export function createOrbitChart(canvas,{onSelect=()=>{},onPort=()=>{},fr=true}={}){
 const window=canvas.ownerDocument.defaultView,g=canvas.getContext('2d',{alpha:false});
 if(!g)throw Error('Missing orbit chart context');
 const base=fr?'Carte orbitale. Flèches ou crochets pour viser, Entrée pour choisir, F pour centrer, D pour le détail, plus et moins pour le zoom, Origine pour le système.':
  'Orbit chart. Arrows or brackets to aim, Enter to select, F to center, D for detail, plus and minus to zoom, Home for system view.';
 const attrs=['tabindex','aria-label','role','aria-keyshortcuts'].map(k=>[k,canvas.getAttribute(k)]);
 const styles=[canvas.style.touchAction,canvas.style.cursor];
 canvas.setAttribute('role','application');canvas.setAttribute('aria-label',base);
 canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space Home F D + -');
 canvas.tabIndex=0;canvas.style.touchAction='none';canvas.style.cursor='grab';

 const state={fr,bodyId:null,targetId:null,quality:1,detailId:null,hoverId:null,focusId:null,
  panels:null,camera:null,model:null};
 const pointers=new Map(),handlers=[];
 let width=0,height=0,ratio=1,scene=null,closed=false,request=0,stamp=0;
 let home=null,gesture=null,tapped=null,pendingCenter,pendingZoom=1;
 function listen(key,fn,opts=false){
  canvas.addEventListener(key,fn,opts);handlers.push(()=>canvas.removeEventListener(key,fn,opts));
 }
 function wake(){
  if(!request&&!closed)request=window.requestAnimationFrame(render);
 }
 function setup(){
  if(!state.model||!state.panels)return;
  updateOrbits(state.model,stamp);
  home=fitSystem(state.model,state.panels.main);
  if(!state.camera||state.camera.mode==='system')state.camera=home;
 }
 function clearPointers(){
  for(const id of pointers.keys())if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
  pointers.clear();gesture=tapped=null;canvas.style.cursor='grab';
 }
 function resize(){
  if(closed)return;
  const rect=canvas.getBoundingClientRect();
  const w=Math.round(canvas.clientWidth||rect.width),h=Math.round(canvas.clientHeight||rect.height);
  const r=Math.max(1,Math.min(window.devicePixelRatio||1,[1,1.5,2][state.quality],2048/Math.max(1,w)));
  if(width===w&&height===h&&ratio===r)return;
  const previous=state.panels;
  width=w;height=h;ratio=r;scene=null;clearPointers();
  if(w<80||h<64){state.panels=null;return;}
  canvas.width=Math.round(width*r);canvas.height=Math.round(height*r);
  g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  state.panels=chartPanels(w,h);
  setup();
  if(state.camera&&state.camera.mode!=='system'&&previous){
   state.camera={...state.camera,scale:Math.min(home.scale,state.camera.scale*previous.main.h/state.panels.main.h)};
  }
  if(state.model&&pendingCenter!==undefined){const id=pendingCenter;pendingCenter=undefined;center(id);}
  if(state.model&&pendingZoom!==1){const factor=pendingZoom;pendingZoom=1;zoom(factor);}
  wake();
 }
 const observer=window.ResizeObserver?new window.ResizeObserver(resize):null;
 observer?.observe(canvas);
 function render(){
  request=0;
  if(closed||!state.model||!state.panels)return;
  if(!state.camera)setup();
  updateOrbits(state.model,stamp);
  scene=drawOrbitChart(g,state);
 }
 function update(data){
  const sys=data?.system;
  if(closed||!sys?.star||!Array.isArray(sys.bodies)||!Number.isFinite(data.stamp))return;
  const changed=state.model?.system!==sys,quality=Number.isFinite(data.quality)?clamp(Math.round(data.quality),0,2):1;
  let dirty=changed||stamp!==data.stamp||quality!==state.quality;
  stamp=data.stamp;
  if(changed){
   clearPointers();state.model=orbitModel(sys);scene=home=state.camera=null;pendingCenter=undefined;pendingZoom=1;
   state.detailId=state.focusId=state.hoverId=null;canvas.setAttribute('aria-label',base);
  }
  for(const k of ['bodyId','targetId']){
   const value=isBody(state.model,data[k])?data[k]:null;
   if(value!==state[k]){
    if(k==='targetId')state.detailId=null;
    state[k]=value;dirty=true;
   }
  }
  if(state.port!==data.port){state.port=data.port;dirty=true;}
  state.quality=quality;
  if(!state.panels||!observer||ratio!==Math.max(1,Math.min(window.devicePixelRatio||1,[1,1.5,2][quality],2048/width)))resize();
  if(changed)setup();
  if(dirty)wake();
 }
 function center(id){
  if(closed||!state.model)return;
  if(!state.panels){pendingCenter=id??null;pendingZoom=1;return;}
  const m=state.model,r=id==null?m.star:m.byId.get(id);
  if(!r)return;
  updateOrbits(m,stamp);
  home=fitSystem(m,state.panels.main);
  state.camera=r.star?home:fitBody(m,r,state.panels.main);
  state.detailId=r.star?null:r.id;
  state.hoverId=state.focusId=null;
  wake();
 }
 function expand(){
  if(!scene)return;
  const m=state.model;
  const id=state.detailId??state.targetId??state.bodyId??m.system.home?.id;
  const r=m.byId.get(id)??m.primary[0]??m.star;
  const next=detailCamera(m,r,scene.main,state.panels.main);
  if(next.mode==='system')center(null);
  else{
   state.camera=next;state.hoverId=state.focusId=null;wake();
  }
 }
 function reframe(anchor,point,px,py,scale){
  if(!state.model||closed||!home||!state.panels)return;
  const view=state.panels.main;
  if(scale>home.scale||scale===home.scale&&state.camera.scale<home.scale){
   state.camera=home;wake();return;
  }
  const at=state.model.byId.get(anchor)??state.model.star;
  const minimum=at.star ? .1 : at.body.radiusM/(Math.min(view.w,view.h)*.425);
  const level=clamp(scale,minimum,home.scale);
  const rangeX=(home.scale-level*.68)*view.w*.5,rangeY=(home.scale-level*.68)*view.h*.5;
  const x=clamp(point.u+(view.x+view.w/2-px)*level,home.dx-rangeX,home.dx+rangeX);
  const y=clamp(point.v+(view.y+view.h/2-py)*level,home.dy-rangeY,home.dy+rangeY);
  state.camera={anchor:at.id,dx:x-at.pos.z,dy:y+at.pos.x,scale:level,mode:'free'};
  wake();
 }
 function zoom(factor){
  if(closed||!state.model||factor===1||!(factor>0&&Number.isFinite(factor)))return;
  if(!state.panels){pendingZoom*=factor;return;}
  const view=viewOf(state.model,state.panels.main,state.camera);
  reframe(view.anchor,view,view.x+view.w/2,view.y+view.h/2,view.scale/factor);
 }
 function select(id){
  if(closed||!isBody(state.model,id))return;
  state.targetId=id;state.detailId=null;
  canvas.setAttribute('aria-label',base+' Destination '+nameOf(state.model.byId.get(id),fr));
  wake();onSelect(id);
 }
 const pos=e=>{
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height};
 };
 function panelAt(p){
  return scene?.inset&&inBox(scene.inset,p.x,p.y)?scene.inset:scene?.main;
 }
 function fingers(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,gap:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}:a;
 }
 function begin(moved,touch){
  const p=fingers(),view=panelAt(p);
  gesture={...p,touch,moved,view,origin:worldPoint(view,p.x,p.y),hit:hitChart(scene,p.x,p.y,touch)};
 }
 function pointerStart(e){
  if(!scene||closed||e.button!==0||pointers.has(e.pointerId)||pointers.size>=2)return;
  e.preventDefault();canvas.focus({preventScroll:true});
  if(e.isTrusted&&canvas.hasPointerCapture?.(e.pointerId)===false)canvas.setPointerCapture?.(e.pointerId);
  pointers.set(e.pointerId,pos(e));state.focusId=null;
  begin(pointers.size>1,e.pointerType==='touch');
 }
 function gestureZoom(p,view,origin,scale){
  if(view===scene.inset||view.x!==scene.main.x){
   const b=scene.main;
   reframe(view.anchor,origin,b.x+b.w*.5,b.y+b.h*.5,scale);
  }else reframe(view.anchor,origin,p.x,p.y,scale);
 }
 function pointerMove(e){
  if(!scene||closed)return;
  const p=pos(e);
  if(!pointers.has(e.pointerId)){
   if(pointers.size||e.pointerType==='touch')return;
   const hit=hitChart(scene,p.x,p.y),id=hit?.id??null;
   if(id!==state.hoverId||state.focusId){
    state.hoverId=id;state.focusId=null;wake();
   }
   canvas.style.cursor=hit?.action||isBody(state.model,id)?'pointer':'grab';
   return;
  }
  pointers.set(e.pointerId,p);
  const f=fingers(),a=gesture;
  if(!a.moved&&Math.hypot(a.x-f.x,a.y-f.y)<(a.touch?8:4))return;
  a.moved=true;tapped=null;state.hoverId=null;canvas.style.cursor='grabbing';
  gestureZoom(f,a.view,a.origin,a.gap&&f.gap?a.view.scale*a.gap/f.gap:a.view.scale);
 }
 function pointerEnd(e,cancel=false){
  if(!pointers.has(e.pointerId))return;
  const a=gesture,p=pos(e);
  pointers.delete(e.pointerId);
  if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  if(pointers.size){begin(true,a.touch);return;}
  gesture=null;canvas.style.cursor='grab';
  if(cancel||!a||a.moved||Math.hypot(a.x-p.x,a.y-p.y)>=(a.touch?8:4))return;
  const hit=a.hit;
  if(hit?.action==='port'){onPort();return;}
  if(hit?.action==='home'){center(null);return;}
  if(hit?.action==='detail'){expand();return;}
  const now=performance.now();
  const twice=tapped&&tapped.id===hit?.id&&now-tapped.time<385&&Math.hypot(p.x-tapped.x,p.y-tapped.y)<14;
  tapped=twice?null:{...p,id:hit?.id,time:now};
  if(twice){
   if(hit?.id)center(hit.id);
   else gestureZoom(p,a.view,a.origin,a.view.scale*.25);
  }else if(hit?.id)select(hit.id);
  else if(a.view===scene?.inset)expand();
 }
 function wheel(e){
  if(!scene||closed||pointers.size)return;
  e.preventDefault();
  const p=pos(e),view=panelAt(p),origin=worldPoint(view,p.x,p.y);
  const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?height:1);
  const factor=Math.exp(clamp(-delta*(e.ctrlKey ? .009 : .0025),-1.6,1.6));
  state.hoverId=state.focusId=null;
  gestureZoom(p,view,origin,view.scale/factor);
 }
 function chooseFocus(dx,dy,cycle){
  const m=state.model;
  const from=state.focusId??state.hoverId??state.targetId??state.bodyId??m.system.home?.id;
  const current=m.byId.get(from)??m.star;
  const all=m.rows.slice(1);
  if(!all.length)return;
  let next=null;
  if(!cycle){
   const start=project(scene.main,current);
   let score=Infinity;
   for(const to of all){
    if(to===current)continue;
    const p=project(scene.main,to);
    if(!inBox(scene.main,p.x,p.y))continue;
    const x=p.x-start.x,y=p.y-start.y,along=x*dx+y*dy,side=Math.abs(y*dx-x*dy);
    if(along<=0)continue;
    const cost=Math.hypot(x,y)+2*side+5*side/Math.max(1,along);
    if(cost<score){score=cost;next=to;}
   }
  }
  if(!next){
   const i=all.indexOf(current);
   next=all[(i+(dx+dy<0?-1:1)+all.length)%all.length];
  }
  const p=project(scene.main,next);
  if(!inBox(scene.main,p.x,p.y,5))center(next.id);
  state.focusId=state.hoverId=state.detailId=next.id;
  canvas.setAttribute('aria-label',base+' '+nameOf(next,fr));
  wake();
 }
 function keydown(e){
  if(closed||!scene||e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.key.toLowerCase(),arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]};
  if(!Object.hasOwn(arrows,key)&&!['home','f','d','+','-','=','_','[',']','enter',' '].includes(key))return;
  e.preventDefault();e.stopPropagation();
  const id=state.focusId??state.hoverId??state.targetId??state.bodyId??state.model.system.home?.id;
  if(key==='home')center(null);
  else if(key==='f')center(id);
  else if(key==='+'||key==='=')zoom(2);
  else if(key==='-'||key==='_')zoom(.5);
  else if(key==='['||key===']')chooseFocus(key==='['?-1:1,0,true);
  else if(key==='d'){if(!e.repeat)expand();}
  else if(key==='enter'||key===' '){if(!e.repeat)select(id);}
  else{
   const [dx,dy]=arrows[key];
   if(e.shiftKey){
    const v=viewOf(state.model,state.panels.main,state.camera);
    reframe(v.anchor,v,v.x+v.w*(.5-dx*.12),v.y+v.h*(.5-dy*.12),v.scale);
   }else chooseFocus(dx,dy,false);
  }
 }
 listen('pointerdown',pointerStart);listen('pointermove',pointerMove);
 listen('pointerup',e=>pointerEnd(e));
 listen('lostpointercapture',e=>pointerEnd(e,true));listen('pointercancel',e=>pointerEnd(e,true));
 listen('pointerleave',()=>{if(!pointers.size&&!state.focusId){state.hoverId=null;wake();}});
 listen('blur',()=>{state.hoverId=state.focusId=null;wake();});
 listen('wheel',wheel,{passive:false});listen('keydown',keydown);
 function dispose(){
  if(closed)return;
  closed=true;observer?.disconnect();
  if(request)window.cancelAnimationFrame(request);
  for(const off of handlers)off();
  clearPointers();
  for(const [k,v] of attrs){if(v===null)canvas.removeAttribute(k);else canvas.setAttribute(k,v);}
  [canvas.style.touchAction,canvas.style.cursor]=styles;
  scene=home=state.camera=state.model=state.panels=null;
 }
 function status(){
  const m=state.model;
  return {ready:!!scene&&!request,closed,width,height,systemId:m?.system.id??null,stamp:m?.stamp??null,
   bodyId:state.bodyId,targetId:state.targetId,focusId:state.focusId??state.hoverId,
   zoom:home&&scene?home.scale/scene.main.scale:1,scaleMpx:scene?.main.scale??null,
   distanceM:m?distanceM(m.byId.get(state.bodyId),m.byId.get(state.targetId)):null,
   main:scene?{...scene.main}:null,inset:scene?.inset?{...scene.inset}:null,
   markers:scene?.marks.map(p=>({...p}))??[],labels:scene?.labels.map(p=>({...p}))??[],
   controls:scene?.controls.map(p=>({...p}))??[],bearings:scene?.bearings.map(p=>({...p}))??[]};
 }
 return {update,center,zoom,dispose,status};
}
