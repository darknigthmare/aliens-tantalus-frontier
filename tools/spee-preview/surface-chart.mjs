import {terrainKey} from '../../src/spee/game/planet-terrain.mjs';
import {mapRevision} from '../../src/spee/game/planet-maps.mjs';
import {longitudeRad as wrap} from '../../src/spee/game/solar-geodesy.mjs';
import {chartRaster,rasterLayer,paintRaster,dayNight} from './surface-raster.mjs';
import {coordinates,project,chartInk,siteLabel,surfaceHit} from './surface-ink.mjs';

const PI=Math.PI,TAU=2*PI;
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const point=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)?
 {lat:clamp(p.lat,-PI/2,PI/2),lon:wrap(p.lon)}:null;
const worldView=()=>({lat:0,lon:0,zoom:1});
const drop=item=>{
 if(item)for(const layer of [item.base,item.night])if(layer)layer.width=layer.height=1;
};
const sameView=(a,b)=>a&&b&&a.zoom===b.zoom&&a.lat===b.lat&&a.lon===b.lon;

export function createSurfaceChart(canvas,{onSelect=()=>{},fr=true}={}){
 const g=canvas.getContext('2d',{alpha:false});
 if(!g)throw Error('Missing chart context');
 const window=canvas.ownerDocument.defaultView;
 const pointers=new Map(),layers=dayNight(canvas),handlers=[];
 const attrs=['tabindex','aria-label','role','aria-keyshortcuts'].map(k=>[k,canvas.getAttribute(k)]);
 const styles=[canvas.style.touchAction,canvas.style.cursor];
 const instruction=fr?'Carte du sol. Flèches pour viser, Entrée pour choisir, plus et moins pour zoomer, Origine pour revenir au véhicule.':
  'Surface chart. Aim with arrows, Enter to select, plus and minus to zoom, Home to return to the craft.';
 canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-label',instruction);
 canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space Home + -');
 canvas.style.touchAction='none';canvas.style.cursor='crosshair';

 let state=null,view=worldView(),anchor=null,cursor=null,gesture=null,hits=[];
 let quality=1,w=0,h=0,ratio=1,world=null,detail=null,work=null;
 let request=0,changed=false,closed=false,key='',last='',due=0;
 const listen=(name,fn,opts=false)=>{
  canvas.addEventListener(name,fn,opts);handlers.push(()=>canvas.removeEventListener(name,fn,opts));
 };
 function wake(dirty=true){
  if(closed)return;
  if(dirty)changed=true;
  if(!request)request=window.requestAnimationFrame(frame);
 }
 const resolution=()=>{
  const measured=mapRevision(state.body)>0;
  const max=(measured?[512,768,1024]:[256,416,640])[quality];
  return Math.min(max,Math.max(160,2*Math.ceil(w*ratio/2)));
 };
 function resize(){
  const rect=canvas.getBoundingClientRect(),width=canvas.clientWidth||rect.width,height=canvas.clientHeight||rect.height;
  if(closed)return;
  if(!width||!height){w=h=0;work=null;return;}
  const r=Math.max(1,Math.min(window.devicePixelRatio||1,[1,1.5,2][quality],2048/width));
  if(w===width&&h===height&&r===ratio)return;
  w=width;h=height;ratio=r;
  canvas.width=Math.round(width*r);canvas.height=Math.round(height*r);
  g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  work=null;wake();
 }
 const observer=window.ResizeObserver?new window.ResizeObserver(resize):null;
 observer?.observe(canvas);
 function releaseCaptures(){
  for(const id of pointers.keys())if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
  pointers.clear();gesture=null;canvas.style.cursor='crosshair';
 }
 function release(){
  work=null;drop(world);drop(detail);world=detail=null;
 }
 function desired(){
  if(!state||!w||!h)return false;
  const width=resolution();
  if(view.zoom===1)return !world||world.base.width!==width;
  return !detail||detail.base.width!==width||!sameView(detail.view,view);
 }
 function refine(now){
  if(!work&&!world)work=chartRaster(state.body,worldView(),96,48);
  if(!work&&now>=due&&!pointers.size&&desired()){
   const width=resolution();
   work=chartRaster(state.body,view.zoom===1?worldView():{...view},width,width/2);
  }
  if(work&&work.step(performance.now()+4)){
   const layer=rasterLayer(canvas,work);
   if(work.view.zoom===1){drop(world);world=layer;}
   else{drop(detail);detail=layer;}
   work=null;changed=true;
  }
 }
 function paint(){
  g.fillStyle='#061d20';g.fillRect(0,0,w,h);
  if(world){
   paintRaster(g,world,view,w,h);
   if(view.zoom!==1)paintRaster(g,detail,view,w,h);
   layers.draw(g,view,w,h,state.body.kind==='star'?null:state.sun,world,view.zoom!==1?detail:null);
  }
  hits=chartInk(g,state,view,w,h,fr,cursor);
 }
 function frame(){
  request=0;
  if(closed||!state||!w||!h)return;
  refine(performance.now());
  if(changed){changed=false;paint();}
  if(work||(!pointers.size&&desired()))wake(false);
 }
 function update(data){
  if(closed||!data?.body||!(data.body.radiusM>0)||!point(data))return;
  const next=terrainKey(data.body),q=Number.isFinite(data.quality)?clamp(Math.round(data.quality),0,2):1;
  if(next!==key){
   if(data.body.id!==state?.body.id){
    view=worldView();anchor=cursor=null;releaseCaptures();
   }
   hits=[];release();key=next;last='';due=0;
  }
  if(q!==quality){quality=q;work=null;last='';}
  if(!w||!observer||ratio!==Math.max(1,Math.min(window.devicePixelRatio||1,[1,1.5,2][quality],2048/w)))resize();
  const target=point(data.target),sun=point(data.sun);
  if(target)target.ok=data.target.ok!==false;
  const history=Array.isArray(data.history)?data.history:[];
  const marks=Array.isArray(data.marks)?data.marks.filter(point).slice(0,128):[];
  state={body:data.body,...point(data),yaw:Number.isFinite(data.yaw)?data.yaw:0,target,sun,history,marks};
  const end=history.at(-1),first=history[0],middle=history[Math.floor(history.length/2)];
  const signature=[state.lat,state.lon,state.yaw,target?.lat,target?.lon,target?.ok,sun?.lat,sun?.lon,
   marks.map(k=>[k.kind,k.id,k.fr,k.en,k.lat,k.lon].join(':')).join('|'),history.length,first?.lat,first?.lon,middle?.lat,middle?.lon,end?.lat,end?.lon].join('/');
  if(signature!==last){last=signature;wake();}
 }
 function zoomLimit(){
  const local=state.marks.length>0;
  return clamp(TAU*state.body.radiusM/(Math.max(1,w)*(local?.12:1.25)),64,local?1048576:131072);
 }
 function setView(lat,lon,level){
  if(closed||!state||![lat,lon,level].every(Number.isFinite))return;
  const max=zoomLimit();
  const zoom=clamp(level,1,max),limit=PI/2*(1-1/zoom);
  const next={zoom,lat:clamp(lat,-limit,limit),lon:wrap(lon)};
  if(sameView(next,view))return;
  view=next;hits=[];
  // The world preview remains useful even if a gesture begins before
  // its first frame. Supersede detailed work as soon as the view changes.
  if(work&&work.view.zoom!==1)work=null;
  due=performance.now()+70;
  wake();
 }
 function center(lat,lon){
  if(!state||closed||!point({lat,lon}))return;
  anchor=point({lat,lon});cursor=null;
  setView(anchor.lat,anchor.lon,view.zoom);wake();
 }
 function zoom(factor){
  if(!state||closed||!Number.isFinite(factor)||factor<=0)return;
  const c=anchor??view;
  setView(c.lat,c.lon,view.zoom*factor);
 }
 function reframe(a,u,v,z){
  const max=zoomLimit();
  z=clamp(z,1,max);
  anchor=null;
  setView(a.lat+(v-.5)*PI/z,a.lon+(.5-u)*TAU/z,z);
 }
 function pointer(e){
  const rect=canvas.getBoundingClientRect();
  return {u:(e.clientX-rect.left)/rect.width,v:(e.clientY-rect.top)/rect.height};
 }
 function fingers(){
  const [a,b]=pointers.values();
  return {u:(a.u+b.u)*.5,v:(a.v+b.v)*.5,gap:Math.max(2,Math.hypot((b.u-a.u)*w,(b.v-a.v)*h))};
 }
 function begin(moved){
  const a=pointers.size===1?[...pointers.values()][0]:fingers();
  gesture={...a,moved,origin:coordinates(view,a.u,a.v),zoom:view.zoom};
 }
 function announce(p){
  if(p&&state)canvas.setAttribute('aria-label',instruction+' '+siteLabel(state.body,p,fr,view.zoom));
 }
 function choose(p,mark=null){
  if(!p||closed||!state)return;
  cursor=null;
  const value=point(p);
  state.target={...value,ok:true};last='';announce(value);wake();
  onSelect(value,mark);
 }
 function start(e){
  if(!state||!w||!h||e.button!==0||pointers.has(e.pointerId)||pointers.size>1)return;
  e.preventDefault();canvas.focus({preventScroll:true});
  if(e.isTrusted&&canvas.hasPointerCapture?.(e.pointerId)===false)canvas.setPointerCapture?.(e.pointerId);
  pointers.set(e.pointerId,pointer(e));cursor=null;
  begin(pointers.size>1);wake();
 }
 function move(e){
  if(!state||!w||!h)return;
  const p=pointer(e);
  if(!pointers.has(e.pointerId)){
   if(!pointers.size&&e.pointerType!=='touch'){cursor=coordinates(view,p.u,p.v);wake();}
   return;
  }
  pointers.set(e.pointerId,p);
  if(pointers.size>1){
   const f=fingers();
   reframe(gesture.origin,f.u,f.v,gesture.zoom*f.gap/gesture.gap);
  }else{
   const distance=Math.hypot((p.u-gesture.u)*w,(p.v-gesture.v)*h);
   if(!gesture.moved&&distance<(e.pointerType==='touch'?8:4))return;
   gesture.moved=true;canvas.style.cursor='grabbing';
   reframe(gesture.origin,p.u,p.v,gesture.zoom);
  }
 }
 function end(e,cancel=false){
  if(!pointers.has(e.pointerId))return;
  const p=pointer(e);
  const tap=!cancel&&gesture&&!gesture.moved&&pointers.size===1&&p.u>=0&&p.v>=0&&p.u<=1&&p.v<=1&&
   Math.hypot((p.u-gesture.u)*w,(p.v-gesture.v)*h)<(e.pointerType==='touch'?8:4);
  pointers.delete(e.pointerId);
  if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  if(pointers.size)begin(true);
  else{gesture=null;canvas.style.cursor='crosshair';wake();}
  if(tap){
   const mark=surfaceHit(hits,p.u*w,p.v*h,e.pointerType==='touch'?7:2);
   choose(mark??coordinates(view,p.u,p.v),mark);
  }
 }
 function wheel(e){
  if(!state||!w||!h||pointers.size)return;
  e.preventDefault();
  const {u,v}=pointer(e),a=coordinates(view,u,v),distance=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?h:1);
  reframe(a,u,v,view.zoom*Math.exp(clamp(-distance*(e.ctrlKey ? .009 : .002),-1,1)));
  cursor=coordinates(view,u,v);wake();
 }
 function keydown(e){
  if(!state||!w||!h||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' ','+','=','-','_','Home'].includes(k))return;
  e.preventDefault();e.stopPropagation();
  if(k==='Home'){
   center(state.lat,state.lon);cursor=point(state);
  }else if(k==='Enter'||k===' '){
   if(!e.repeat)choose(cursor??view);
   return;
  }else if(k==='+'||k==='='||k==='-'||k==='_'){
   const factor=(k==='-'||k==='_') ? .5 : 2;
   if(cursor){
    const at=project(view,cursor,w,h);reframe(cursor,at.x/w,at.y/h,view.zoom*factor);
   }else zoom(factor);
  }else{
   const pos=cursor?project(view,cursor,w,h):{x:w/2,y:h/2},step=e.shiftKey?1:Math.max(6,w*.018);
   const u=(pos.x+(k==='ArrowLeft'?-step:k==='ArrowRight'?step:0))/w;
   const v=(pos.y+(k==='ArrowDown'?step:k==='ArrowUp'?-step:0))/h;
   cursor=coordinates(view,u,v);
   if(u<.04||u>.96||v<.05||v>.95)reframe(cursor,clamp(u,.04,.96),clamp(v,.05,.95),view.zoom);
  }
  announce(cursor);wake();
 }
 listen('pointerdown',start);
 listen('pointermove',move);
 listen('pointerup',e=>end(e));
 listen('pointercancel',e=>end(e,true));
 listen('lostpointercapture',e=>end(e,true));
 listen('pointerleave',()=>{if(!pointers.size){cursor=null;wake();}});
 listen('blur',()=>{cursor=null;wake();});
 listen('wheel',wheel,{passive:false});
 listen('keydown',keydown);
 function dispose(){
  if(closed)return;
  closed=true;observer?.disconnect();
  if(request)window.cancelAnimationFrame(request);
  for(const off of handlers)off();
  releaseCaptures();release();layers.dispose();
  for(const [k,v] of attrs){if(v===null)canvas.removeAttribute(k);else canvas.setAttribute(k,v);}
  [canvas.style.touchAction,canvas.style.cursor]=styles;
  state=null;gesture=cursor=anchor=null;
 }
 function status(){
  return {...view,width:w,height:h,marks:state?.marks.length??0,measured:!!world?.measured,ready:!!world&&!work&&!desired(),closed};
 }
 return {update,center,zoom,dispose,status};
}
