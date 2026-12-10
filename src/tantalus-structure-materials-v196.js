import { getHubDecorServicePlanV194, getHubDecorServiceVisibleRegionsV194 } from './hub-decor-services-v194.js';
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const rect=(x,y,w,h)=>({x,y,w,h});
const valid=b=>b&&['x','y','w','h'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.h>0;
const loop=(ctx,p)=>{ctx.moveTo(p[0].x,p[0].y);p.slice(1).forEach(v=>ctx.lineTo(v.x,v.y));ctx.closePath();};
export const HUB_TANTALUS_STRUCTURE_ASSETS_V196=freeze([{id:'structure-strips',path:'/assets/openai/hub/fidelity-v196/structure-strips.png',
  width:2172,height:724,bytes:2658797,sha256:'94cd8958bee41969a3ecd03b38305ad06f4f68c8f0560d2823d06736c1232182',exact:false,canonExact:false}]);
export const TANTALUS_STRUCTURE_CELLS_V196=freeze({
  armor:{source:rect(32,50,2108,172),moduleHeight:24},
  services:{source:rect(42,298,2090,176),moduleHeight:32},
  capping:{source:rect(42,557,2088,134),moduleHeight:42}
});
const asset=HUB_TANTALUS_STRUCTURE_ASSETS_V196[0];
const loaded=images=>{const im=images?.get?.(asset.path);return im?.complete&&im.naturalWidth===asset.width&&im.naturalHeight===asset.height?im:null;};
function tiles(ctx,image,source,b,scale){
  const tw=source.w*scale,th=source.h*scale;let count=0;
  for(let y=b.y;y<b.y+b.h-1e-7;y+=th)for(let x=b.x;x<b.x+b.w-1e-7;x+=tw){
    const w=Math.min(tw,b.x+b.w-x),h=Math.min(th,b.y+b.h-y);
    ctx.drawImage(image,source.x,source.y,w/scale,h/scale,x,y,w,h);count++;
  }
  return count;
}
function bandParts(inner,outer,id,cameraX,width){
  if(!Array.isArray(inner)||!Array.isArray(outer)||inner.length!==outer.length||inner.length<3)return[];
  return inner.map((a,i)=>{
    const j=(i+1)%inner.length,b=inner[j],polygon=[a,b,outer[j],outer[i]].map(p=>({x:p.x,y:p.y}));
    if(!polygon.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))return null;
    if(Math.max(...polygon.map(p=>p.x))<cameraX-4||Math.min(...polygon.map(p=>p.x))>cameraX+width+4)return null;
    const length=Math.hypot(b.x-a.x,b.y-a.y);if(length<1e-7)return null;
    const tx=(b.x-a.x)/length,ty=(b.y-a.y)/length;
    const local=polygon.map(p=>({x:(p.x-a.x)*tx+(p.y-a.y)*ty,y:-(p.x-a.x)*ty+(p.y-a.y)*tx}));
    const left=Math.min(...local.map(p=>p.x)),right=Math.max(...local.map(p=>p.x)),top=Math.min(...local.map(p=>p.y)),bottom=Math.max(...local.map(p=>p.y));
    return{id,edge:i,polygon,origin:{...a},tangent:{x:tx,y:ty},localBounds:rect(left,top,right-left,bottom-top)};
  }).filter(p=>p&&valid(p.localBounds));
}
/** Texture coordinates rotate with each actual cut face. The two basis axes
 * are orthonormal: no whole-object squeeze, perspective or camera drift. */
export function getTantalusStructurePlanV196(layout,{cameraX=0,width=1280}={}){
  if(!layout||![cameraX,width].every(Number.isFinite)||width<=0)return null;
  const {inner,structure,armor,outer}=layout;
  if(![inner,structure,armor,outer].every(p=>Array.isArray(p)&&p.length>=3&&p.length===inner.length&&p.every(v=>Number.isFinite(v?.x)&&Number.isFinite(v?.y))))return null;
  const bands=[{id:'armor',inner:armor,outer},{id:'services',inner:structure,outer:armor},{id:'capping',inner,outer:structure}];
  const parts=bands.flatMap(b=>bandParts(b.inner,b.outer,b.id,cameraX,width));
  return{schema:196,deckId:layout.deckId,bands,parts,cameraX,width,asset:asset.path,exact:false,canonExact:false,geometryPreserved:true};
}
export function paintTantalusStructureV196(ctx,images,layout,options={}){
  const image=loaded(images),plan=getTantalusStructurePlanV196(layout,options);if(!ctx||!image||!plan)return null;
  let drawn=0;
  for(const part of plan.parts){const cell=TANTALUS_STRUCTURE_CELLS_V196[part.id],band=plan.bands.find(b=>b.id===part.id),s=cell.source;
    ctx.save();try{
      // The exact native ring is the final boundary, even at a concave join.
      ctx.beginPath();loop(ctx,band.outer);loop(ctx,band.inner);ctx.clip('evenodd');
      ctx.beginPath();loop(ctx,part.polygon);ctx.clip();
      const t=part.tangent,o=part.origin;ctx.transform(t.x,t.y,-t.y,t.x,o.x,o.y);
      drawn+=tiles(ctx,image,s,part.localBounds,cell.moduleHeight/s.h);
    }finally{ctx.restore();}
  }
  return{schema:196,deckId:plan.deckId,asset:asset.path,drawn,parts:plan.parts,
    projection:'orthonormal-edge-local-material;native-annulus-clip',exact:false,canonExact:false,physicalGeometryChanged:false};
}
export function paintTantalusCeilingFrameV196(ctx,images,room,spatial){
  const image=loaded(images),p=spatial;if(!ctx||!image||!valid(p?.bounds)||!Number.isFinite(p.planes?.ceilingY))return null;
  const bounds=rect(p.bounds.x,p.planes.ceilingY-54,p.bounds.w,42),cell=TANTALUS_STRUCTURE_CELLS_V196.capping;
  ctx.save();let drawn;try{ctx.beginPath();ctx.rect(bounds.x,bounds.y,bounds.w,bounds.h);ctx.clip();drawn=tiles(ctx,image,cell.source,bounds,42/cell.source.h);}finally{ctx.restore();}
  return{schema:196,roomId:room.id,family:'structural-ceiling',bounds,asset:asset.path,drawn,exact:false,physicalGeometryChanged:false};
}
/** A complete recessed cable tray replaces isolated rods in the same native
 *38px envelope. Portal/sign/human union holes remain authoritative. */
export function paintTantalusCeilingTrayV196(ctx,images,occlusion,holes=[],options={}){
  if(occlusion?.art!=='ceilingCables')return null;
  const image=loaded(images),native=getHubDecorServicePlanV194(occlusion,holes,options);if(!ctx||!image||!native)return null;
  const y=Math.min(...native.parts.map(p=>p.bounds.y)),bottom=Math.max(...native.parts.map(p=>p.bounds.y+p.bounds.h));
  const bounds=rect(occlusion.x,y,occlusion.w,bottom-y),regions=getHubDecorServiceVisibleRegionsV194(bounds,native.holes),cell=TANTALUS_STRUCTURE_CELLS_V196.services;
  ctx.save();let drawn;try{
    ctx.beginPath();for(const b of regions)ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();
    drawn=tiles(ctx,image,cell.source,bounds,bounds.h/cell.source.h);
  }finally{ctx.restore();}
  return{schema:196,id:occlusion.id,family:'complete-ceiling-tray',asset:asset.path,bounds,regions,holes:native.holes,drawn,
    handled:true,phase:options.phase,exact:false,canonExact:false,collidable:false,physicalGeometryChanged:false};
}
