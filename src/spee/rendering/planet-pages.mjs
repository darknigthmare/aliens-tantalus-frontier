import {mapTextureLand,mapTextureRelief} from '../game/planet-maps.mjs';
import {PAGE,EDGE,SLOPE,RIM,slotBytes,readDay,readSlopes,localSlopes,pageOverview} from './planet-pages-source.mjs';
import {pageRequests} from './planet-pages-demand.mjs';

export function mipBytes(texture){
 if(!texture)return 0;
 let {width:w,height:h,data}=texture.image;
 const n=data.byteLength/(w*h);
 let total=w*h*n;
 if(texture.generateMipmaps)while(w>1||h>1){
  w=Math.max(1,w>>1);h=Math.max(1,h>>1);total+=w*h*n;
 }
 return total;
}
function inactive(reason){return {active:false,stats:()=>({active:false,reason,bytes:0,resident:0,pending:0}),dispose(){}};}
export function createPlanetPages(T,body,image,{quality=0,renderer,texturePages=true}={}){
 if(!image||image.width<2048||image.width%512)return inactive('atlas');
 if(!texturePages||quality<1||globalThis.matchMedia?.('(pointer:coarse)').matches)return inactive('tier');
 const count=quality>1?88:40,rate=quality>1?4:2;
 const gl=renderer?.getContext?.();
 if(!gl||!renderer?.initTexture||renderer.capabilities?.maxTextures<12||!gl.texStorage3D||
  gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS)<count||!T.DataArrayTexture?.prototype.addLayerUpdate)return inactive('capability');
 const cols=image.width/PAGE,rows=cols/2,land=mapTextureLand(body),topo=mapTextureRelief(body);
 if(!topo||!land||!Number.isInteger(topo.width/(cols*SLOPE)))return inactive('grid');
 const start=performance.now(),source={cols,topo,land,radiusM:body.radiusM};
 const fallback=pageOverview(image),local=localSlopes(body),scratch=new Float32Array((RIM+2)**2);
 const table=new Uint8Array(cols*rows*64),colour=new Uint8Array(EDGE**2*4*count),slope=new Uint8Array(RIM**2*2*count);
 const make=(data,w,h,format,array=false)=>{
  const t=array?new T.DataArrayTexture(data,w,h,count):new T.DataTexture(data,w,h);
  t.format=format;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;
  if(!array)t.needsUpdate=true;
  return t;
 };
 const day=make(colour,EDGE,EDGE,T.RGBAFormat,true),hill=make(slope,RIM,RIM,T.RGFormat,true);
 const lookup=make(table,cols*4,rows*4,T.RGBAFormat);
 const patch=local?make(local.data,local.width,local.height,T.RGFormat):null;
 lookup.wrapS=T.RepeatWrapping;day.colorSpace=T.SRGBColorSpace;
 const uniforms={surveyColour:{value:day},surveySlope:{value:hill},surveyTable:{value:lookup}};
 if(patch)Object.assign(uniforms,{surveyLocal:{value:patch},localEast:{value:new T.Vector4()},localSouth:{value:new T.Vector4()}});
 const slots=Array.from({length:count},(_,index)=>({index,request:null,last:0,age:0}));
 const live=new Map(),demand=pageRequests(cols),canvas=renderer.domElement;
 const bytes=colour.byteLength+slope.byteLength+table.byteLength+(local?.data.byteLength??0);
 const stats={active:true,slots:count,resident:0,requested:0,pending:0,evictions:0,uploads:0,prefetched:0,
  usedAhead:0,blocked:0,fading:0,frame:0,uploadBytes:0,maxUploadBytes:rate*slotBytes+table.byteLength,
  bytes,restores:0,losses:0,patch:!!patch,cpuMs:0,setupMs:performance.now()-start};
 let dirty=true,lost=false,closed=false,empty=true;
 function loss(){lost=true;stats.losses++;}
 function restore(){
  // Three creates a new GL object. Invalidate indirection before any draw
  // and repopulate at the normal rate. Never resend the complete array.
  lost=false;dirty=true;empty=true;stats.restores++;stats.resident=0;
  live.clear();demand.reset();table.fill(0);lookup.needsUpdate=true;
  for(const s of slots){s.request=null;s.age=s.last=0;}
  for(const texture of [day,hill]){
   texture.clearLayerUpdates();texture.addLayerUpdate(0);texture.needsUpdate=true;
  }
 }
 canvas?.addEventListener('webglcontextlost',loss);canvas?.addEventListener('webglcontextrestored',restore);
 function address(slot,remove=false){
  const {x,y,level}=slot.request,n=4<<level,a=x*n,b=y*n;
  const layer=remove?0:slot.index+1,confidence=remove?0:191+slot.age*8;
  for(let j=b;j<b+n;j++){
   let k=(j*cols*4+a)*4+2*level;
   for(let i=0;i<n;i++,k+=4){table[k]=layer;table[k+1]=confidence;}
  }
  dirty=true;
 }
 function claim(p){
  let s;
  for(const a of slots){
   if(a.last===stats.frame)continue;
   if(!a.request){s=a;break;}
   if(!s||a.last<s.last)s=a;
  }
  if(!s)return;
  if(s.request){live.delete(s.request.id);address(s,true);stats.evictions++;}
  const index=s.index;
  readDay(image,p.level,p.x,p.y,colour,index*EDGE*EDGE*4);
  readSlopes(source,p.level,p.x,p.y,slope,index*RIM*RIM*2,scratch);
  day.addLayerUpdate(index);hill.addLayerUpdate(index);
  s.request=p;s.last=stats.frame;s.age=0;s.predicted=!p.visible;
  if(s.predicted)stats.prefetched++;
  live.set(p.id,s);stats.uploads++;
 }
 function update(f,eye,packets){
  if(closed||lost)return;
  const now=performance.now();
  stats.frame++;stats.uploadBytes=0;stats.fading=0;
  if(patch){
   for(const [u,v] of [[uniforms.localEast,local.west],[uniforms.localSouth,local.north]])
    u.value.set(...v,.5+eye[0]*v[0]+eye[1]*v[1]+eye[2]*v[2]);
  }
  const wants=demand.sample(f,packets,eye,live),n=Math.min(wants.length,count);
  stats.requested=wants.length;stats.blocked=wants.length-n;stats.pending=n;
  // Protect all requested residents before selecting any LRU victim.
  for(let i=0;i<n;i++){
   const p=wants[i],s=live.get(p.id);
   if(!s)continue;
   stats.pending--;s.last=stats.frame;
   if(s.predicted&&p.visible){s.predicted=false;stats.usedAhead++;}
  }
  let loads=0;
  for(let i=0;i<n&&loads<rate;i++){
   const p=wants[i];if(live.has(p.id))continue;
   if(loads&&performance.now()-now>2.25)break;
   claim(p);stats.pending--;loads++;
  }
  for(const s of slots)if(s.request&&s.age<8){
   s.age++;address(s);if(s.age<8)stats.fading++;
  }
  if(empty&&!loads){day.addLayerUpdate(0);hill.addLayerUpdate(0);}
  if(loads||empty){
   // initTexture sends only marked layers even when several simulation
   // frames elapse between draws. Publish addresses after both uploads.
   day.needsUpdate=hill.needsUpdate=true;
   renderer.initTexture(day);renderer.initTexture(hill);
   stats.uploadBytes=Math.max(1,loads)*slotBytes;empty=false;
  }
  if(dirty){lookup.needsUpdate=true;stats.uploadBytes+=table.byteLength;dirty=false;}
  stats.resident=live.size;stats.cpuMs=performance.now()-now;
 }
 function dispose(){
  if(closed)return;
  closed=true;live.clear();stats.resident=stats.pending=stats.bytes=0;
  canvas?.removeEventListener('webglcontextlost',loss);canvas?.removeEventListener('webglcontextrestored',restore);
  lookup.dispose();day.dispose();hill.dispose();patch?.dispose();
 }
 return {active:true,fallback,uniforms,patch:!!patch,bytes,update,dispose,stats:()=>({...stats})};
}
