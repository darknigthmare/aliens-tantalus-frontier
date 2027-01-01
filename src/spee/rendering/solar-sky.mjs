// Opaque celestial vault. Each sphere subtends asin(radius / distance), independently
// of the flight camera's clipping planes. All SI position differences are doubles here.
import {terrainProfile} from '../game/planet-terrain.mjs';
import {RING_PROFILES} from '../game/planet-rings.mjs';
import {solarVisibility,apparentRadius} from '../game/solar-visibility.mjs';
import {earthTextures} from './globe-view.mjs';
import {makeSkyNoise} from './sky-noise.mjs';
import {discVertex,discFragment} from './solar-disc.mjs';

const norm=v=>Math.hypot(v.x,v.y,v.z);
const distance=o=>o.distanceM??norm(o.vector);
const slot=value=>({value});
const axes={x:0,y:1,z:0},prime={x:0,y:0,z:1};
const fields=['Centre','Axis','Prime','Source','Shadow','Lower','Upper','Measure'];
const digits={star:0,rock:1,ice:2,mars:3,venus:4,titan:5,jupiter:6,saturn:7,uranus:8,neptune:9,earth:10,ocean:11};
function appearance(body){
 const p=terrainProfile(body),id=body.id;
 const style=digits[id]??(p.star?0:p.gas?6:p.water?11:p.ice?2:1);
 const palette=style===6?[0x894a32,0xffe6c6]:style===7?[0x947349,0xffe6c6]
  :style===8?[0x4796ad,0x9ee5e4]:style===9?[0x142778,0x5589de]:p.palette;
 const air=style===3?.22:p.air||p.gas||p.water||style===4||style===5?1:0;
 return {style,palette,air,seed:(p.hash>>>0)/4294967296};
}
// The largest intersecting umbra on a remote globe. The observer uses the full
// union of overlapping eclipses in solarVisibility instead of this approximation.
function shadowAt(target,objects,star,sourceDistance,sourceSize,light){
 const c=target.vector,r=target.body.radiusM;
 let best=0,shadow;
 for(const other of objects){
  if(other===target||other===star)continue;
  const v=other.vector,x=v.x-c.x,y=v.y-c.y,z=v.z-c.z,behind=x*light.x+y*light.y+z*light.z;
  if(behind<=0||behind>=sourceDistance)continue;
  const rad=other.body.radiusM,pen=behind*sourceSize;
  const off2=(x-behind*light.x)**2+(y-behind*light.y)**2+(z-behind*light.z)**2;
  if(off2>=(r+rad+pen)**2)continue;
  const weight=Math.min(rad,rad+pen+r-Math.sqrt(off2))/(pen+r);
  if(weight>best){
   shadow={id:other.body.id,x:x/r,y:y/r,z:z/r,w:rad/r};best=weight;
  }
 }
 return shadow;
}

export function createSolarSky(T,scene,options={}){
 const u={uNoise:slot(null),uDay:slot(null),uNight:slot(null),uData:slot(null),uEarth:slot(0),
  uTint:slot(new T.Vector3(1,1,1)),uTier:slot(1),uDrift:slot(new T.Vector2()),uPixel:slot(.002)};
 const viewport=new T.Vector2(),tint=new T.Color(),direction=new T.Vector3();
 function useMaps(maps){
  u.uDay.value=maps?.day??null;u.uNight.value=maps?.night??null;u.uData.value=maps?.data??null;
  u.uEarth.value=maps?1:0;
 }
 function selectEarth(camera){
  // The geophysical maps are already owned by the globe. Avoid uploading
  // them here if Earth is off-screen or a fraction of a single pixel.
  if(!earth){useMaps(null);return;}
  const d=distance(earth),s=earth.body.radiusM/d;
  direction.copy(earth.vector).transformDirection(camera.matrixWorldInverse);
  const x=Math.abs(direction.x),y=Math.abs(direction.y),z=-direction.z,p=camera.projectionMatrix.elements;
  const seen=z>-s&&x<(z+s)/p[0]+s&&y<(z+s)/p[5]+s;
  useMaps(seen&&s>u.uPixel.value*Math.max(.01,z)**1.5?earthTextures():null);
 }
 function geometry(count){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;
  for(const field of fields){
   g.setAttribute('i'+field,new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage));
  }
  return g;
 }
 function batch(local){
  const name=local?'primary-ring':'solar-discs';
  const material=new T.ShaderMaterial({name,uniforms:u,vertexShader:discVertex,fragmentShader:discFragment,
   defines:local?{PRIMARY_RING:1}:{},depthWrite:false,depthTest:local,transparent:local,
   // Custom blending preserves subpixel coverage in the opaque queue, after the fixed stars.
   blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
   blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
  const m=new T.Mesh(geometry(local?1:64),material);
  m.frustumCulled=false;m.visible=false;m.name=name;m.renderOrder=local?-1001:-4200;
  m.onBeforeRender=(renderer,_scene,camera)=>{
   const height=renderer.getRenderTarget()?.height??renderer.getDrawingBufferSize(viewport).y;
   u.uPixel.value=2/(camera.projectionMatrix.elements[5]*Math.max(1,height));
   if(!local)selectEarth(camera);
  };
  scene.add(m);return m;
 }
 const root=batch(false),ring=batch(true);
 let disposed=false,earth=null,eclipse=null;
 const records=[];
 function write(mesh,o,frame,star){
  const g=mesh.geometry,a=g.attributes,i=g.instanceCount++,body=o.body;
  const d=distance(o),r=body.radiusM,s=Math.min(1,r/d),local=mesh===ring;
  const {style,palette,air,seed}=appearance(body);
  const profile=RING_PROFILES[body.id],axis=o.axis??axes,p=o.prime??prime;
  const v=o.vector,light=o.light??frame.sun??eclipse.sun;
  const sourceDistance=star&&star!==o?Math.hypot(star.vector.x-v.x,star.vector.y-v.y,star.vector.z-v.z):Infinity;
  const sourceSize=star?(star.body.radiusM/sourceDistance):Math.sin(eclipse.alpha);
  const shadow=star&&star!==o&&!local&&s>.00001?shadowAt(o,frame.objects,star,sourceDistance,sourceSize,light):null;
  const outer=profile?profile.outerKm*1000/r:style===0?1.8:1+air*.035;
  a.iCentre.setXYZW(i,v.x/d,v.y/d,v.z/d,s);
  a.iAxis.setXYZW(i,axis.x,axis.y,axis.z,style);
  a.iPrime.setXYZW(i,p.x,p.y,p.z,seed);
  a.iSource.setXYZW(i,light.x,light.y,light.z,sourceSize);
  if(shadow)a.iShadow.setXYZW(i,shadow.x,shadow.y,shadow.z,shadow.w);
  else a.iShadow.setXYZW(i,0,0,0,0);
  tint.setHex(palette[0]);
  if(style===0)tint.fromArray(eclipse.tint);
  a.iLower.setXYZW(i,tint.r,tint.g,tint.b,air);
  tint.setHex(palette[1]);a.iUpper.setXYZW(i,tint.r,tint.g,tint.b,profile?.index??0);
  a.iMeasure.setXYZW(i,outer,r*.001,d,local?1:0);
  if(!local&&style===10)earth=o;
  records.push({id:body.id,distanceM:d,angularRadius:apparentRadius(r,d),outerRadius:apparentRadius(outer*r,d),
   primaryRing:local,ring:profile?.index??0,shadow:shadow?.id??null});
 }
 function updateSurface(f,star,target){
  const r=target.body.radiusM,v=target.vector;
  const sourceDistance=Math.hypot(star.vector.x-v.x,star.vector.y-v.y,star.vector.z-v.z);
  const sourceSize=star.body.radiusM/sourceDistance,light=target.light??eclipse.sun;
  const caster=shadowAt(target,f.objects,star,sourceDistance,sourceSize,light);
  if(!caster&&!RING_PROFILES[target.body.id]&&eclipse.flux===1)return;
  // At ground level the eye sees essentially the local light field. High
  // above it, move the shadow to the actual points hit on the spherical tiles.
  const blend=Math.max(0,Math.min(1,(distance(target)/r-1.001)/.035));
  f.surfaceShadow={caster,sourceSize,light,weight:blend*blend*(3-2*blend)};
 }
 function update(f){
  if(disposed)return;
  eclipse=solarVisibility(f);
  f.eclipse=eclipse;f.sunFlux=eclipse.flux;f.sunVisible=eclipse.visible;
  u.uTint.value.fromArray(eclipse.tint);
  const objects=f.objects??[],star=objects.find(o=>o.body.kind==='star');
  records.length=0;earth=null;
  f.surfaceShadow=null;
  if(root.geometry.attributes.iCentre.count<objects.length){
   root.geometry.dispose();root.geometry=geometry(2**Math.ceil(Math.log2(objects.length)));
  }
  root.geometry.instanceCount=0;ring.geometry.instanceCount=0;
  // Do not reorder the simulation's catalogue. Painter's order also resolves an
  // occulting moon in front of the Sun at distances far beyond the depth range.
  const sorted=objects.filter(o=>o?.body?.radiusM>0&&distance(o)>0).sort((a,b)=>distance(b)-distance(a));
  for(const o of sorted){
   if(!f.skipPrimary&&o.body.id===f.body?.id){
    if(star&&o!==star)updateSurface(f,star,o);
    if(RING_PROFILES[o.body.id])write(ring,o,f,star);
   }else write(root,o,f,star);
  }
  if(!earth)useMaps(null);
  u.uTier.value=Math.min(2,Math.max(0,Math.round(f.quality??options.quality??1)));
  const t=f.time??0;
  u.uDrift.value.set(t*.000015%1,t*.000002%1);
  if(!u.uNoise.value&&root.geometry.instanceCount)u.uNoise.value=makeSkyNoise(T,48);
  for(const m of [root,ring]){
   m.visible=m.geometry.instanceCount>0;
   if(m.visible)for(const field of fields)m.geometry.attributes['i'+field].needsUpdate=true;
  }
  return eclipse;
 }
 function stats(){
  return {count:root.geometry.instanceCount,primaryRing:ring.visible,earthMaps:!!u.uEarth.value,tier:u.uTier.value,
   noiseBytes:u.uNoise.value?.image?.data?.byteLength??0,flux:eclipse?.flux??1,visible:eclipse?.visible??1,
   discs:records.map(x=>({...x}))};
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  for(const m of [root,ring]){
   m.removeFromParent();m.visible=false;m.geometry.instanceCount=0;m.geometry.dispose();m.material.dispose();
  }
  u.uNoise.value?.dispose();u.uNoise.value=null;
  earth=null;useMaps(null);
  records.length=0;
 }
 return {root,ring,update,stats,dispose};
}
