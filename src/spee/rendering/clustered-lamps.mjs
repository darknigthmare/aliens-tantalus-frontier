import {buildLampCells,GRID_STEP,ATLAS_WIDTH,MAX_LAMPS} from './lamp-cells.mjs';
import {ROOM_LIGHTS,insertLampShader} from './clustered-material.mjs';

const red=0xff3b22;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const nearer=(a,b)=>a.d-b.d||a.id-b.id;
const source=(lamp,id)=>({lamp,id,d:0,x:lamp.x,y:lamp.y,z:lamp.z});
const stable=(s,l)=>s.lamp===l&&s.x===l.x&&s.y===l.y&&s.z===l.z;

// Static topology, dynamic power. Only the original ceiling/yard pool belongs
// to this controller. Torch shadows, portable lamps, flashes and flares stay
// native Three lights, with their own position, colour and attenuation.
export function createRoomLights(T,scene,renderer,site,pool,{tone,lived}){
 const c=renderer?.capabilities,lamps=site.lamps;
 let reason=!site.indoor?'outside':lamps.length<=7?'pool':
  !c?.isWebGL2||!(c.maxTextures>=16&&c.maxTextureSize>=ATLAS_WIDTH&&c.maxFragmentUniforms>=256)?'device':null;
 const scale=site.height>4?1.7:1;
 const counts=new WeakMap();
 let rows=lamps.map(source),near=rows.slice();
 let grid=null,uniforms=null,active=false,disposed=false,saved=null,compiled=0,misses=0;
 let eyeX=0,eyeZ=0,lighting={},time=0;
 function available(){
  if(reason||disposed)return false;
  if(grid)return true;
  grid=buildLampCells(lamps,c.maxTextureSize);
  if(grid.reason){reason=grid.reason;grid=null;return false;}
  const atlas=new T.DataTexture(grid.data,grid.width,grid.height,T.RGBAFormat,T.FloatType);
  atlas.name='SPEE · fixed lamp cells';
  atlas.minFilter=atlas.magFilter=T.NearestFilter;atlas.generateMipmaps=false;atlas.needsUpdate=true;
  uniforms={uSPEELampAtlas:{value:atlas},uSPEELampOrigin:{value:new T.Vector4(...grid.min,0)},
   uSPEELampDims:{value:new T.Vector3(...grid.dims)},uSPEELampDrive:{value:new Float32Array(MAX_LAMPS)},
   uSPEELampTone:{value:new T.Color(tone)},uSPEELampAlarm:{value:new T.Color(red)}};
  return true;
 }
 function fits(material){
  // Reserve slots for the environment, two shadow maps, planar or transmission
  // samples, both detail maps and the atlas. A feature-heavy imported material
  // on a smaller device must keep the original native light path.
  if(c.maxTextures>=32&&!material.isMeshPhysicalMaterial)return true;
  let record=counts.get(material);
  if(!record||record.version!==material.version){
   let count=0;
   for(const name in material)if(material[name]?.isTexture)count++;
   counts.set(material,record={count,version:material.version});
  }
  if(record.count<=c.maxTextures-8)return true;
  reason='samplers';return false;
 }
 function refresh(x,z){
  const {alarm=0,dark=false,off=false}=lighting;
  for(const s of near)s.d=Math.sqrt((s.x-x)**2+(s.z-z)**2);
  near.sort(nearer);
  // A blackout leaves one emergency lamp's worth of power. Blend between
  // neighbours at their bisector instead of moving a red light instantly.
  let share=0;
  if(active&&off)for(const s of near)share+=1-smooth((s.d-near[0].d)/2);
  const boundary=active?near[pool.length]?.d:null;
  for(let i=0,n=active?near.length:Math.min(pool.length,near.length);i<n;i++){
   const {lamp:l,id,d}=near[i];
   // The high tier wires phase and alarm to the fixture. The three- and
   // five-slot camera feeds keep their established circuit per pool slot.
   const circuit=active||pool.length>=7?id:i;
   const flicker=l.flicker?(Math.sin(time*23+circuit)+Math.sin(time*7.3+l.x)>.35?1:.12):1;
   const powered=off&&!l.outdoor?(active?.1*(1-smooth((d-near[0].d)/2))/share:i===0?.1:0):1;
   const intensity=(l.outdoor?26:lived?34:21)*flicker*Math.max(0,1-d/34)*(dark?.05:1)*powered*scale;
   const emergency=off||alarm>0&&circuit%2===1;
   if(active)uniforms.uSPEELampDrive.value[id]=emergency?-intensity:intensity;
   if(i>=pool.length)continue;
   const p=pool[i];
   p.position.set(l.x,l.y-.35,l.z);p.color.set(emergency?red:tone);
   // The volumetric pass still has a maximum of eight sources. In extended
   // mode the pool is only its proxy. Fade the last neighbours at handover.
   p.intensity=intensity*(boundary==null?1:smooth((boundary-d)/2.4));
  }
  for(let i=near.length;i<pool.length;i++)pool[i].intensity=0;
 }
 function enable(on){
  const next=!!on&&available();
  if(next===active)return active;
  active=next;
  // Camera layers remove the duplicate punctual contribution even for
  // mirrors and helmet cameras. Atmospheric sampling uses world positions.
  uniforms.uSPEELampOrigin.value.w=active?1/GRID_STEP:0;
  if(active)saved=pool.map(p=>p.layers.mask);
  pool.forEach((p,i)=>{p.layers.mask=active?0:saved[i];});
  refresh(eyeX,eyeZ);return active;
 }
 function update(eye,status,t){
  eyeX=eye.x;eyeZ=eye.z;lighting=status;time=t;
  if(rows.length!==site.lamps.length||!rows.every((s,i)=>stable(s,site.lamps[i]))){
   // No stale topology for a moving or replaced fixture. Leave the regular
   // nearest-light selection in charge for the rest of this site.
   reason='moving';rows=site.lamps.map(source);near=rows.slice();enable(false);
  }
  refresh(eyeX,eyeZ);
 }
 function withCamera(eye,draw){
  const before=pool.map(p=>({p,position:p.position.clone(),color:p.color.clone(),intensity:p.intensity}));
  const drive=active?uniforms.uSPEELampDrive.value.slice():null;
  try{refresh(eye.x,eye.z);return draw();}
  finally{
   if(drive)uniforms.uSPEELampDrive.value.set(drive);
   for(const {p,position,color,intensity} of before){
    p.position.copy(position);p.color.copy(color);p.intensity=intensity;p.updateMatrixWorld(true);
   }
  }
 }
 function patch(shader){
  if(disposed||!active)return;
  if(insertLampShader(shader,uniforms))compiled++;else{misses++;reason='shader';}
 }
 function stats(){
  return {active,reason,lamps:rows.length,pool:pool.length,bytes:grid?.bytes??0,cells:grid?.cells??0,
   peak:grid?.peak??0,occupied:grid?.occupied??0,total:grid?.total??0,compiled,misses};
 }
 function dispose(){
  if(disposed)return;
  enable(false);disposed=true;
  if(scene[ROOM_LIGHTS]===api)delete scene[ROOM_LIGHTS];
  if(uniforms){uniforms.uSPEELampAtlas.value.dispose();uniforms.uSPEELampAtlas.value=null;}
  grid=null;
 }
 const api={available,fits,enable,update,withCamera,patch,stats,dispose};
 if(!reason)scene[ROOM_LIGHTS]=api;
 return api;
}
