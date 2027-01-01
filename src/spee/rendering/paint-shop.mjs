// VESTA's paint bench. Object-space masks follow each moving mesh. A
// material is shared only within the same finish and wear band, so an
// inspected rifle cannot repaint a squad mate, a hand or an LCD.
import {enhance} from './surface-maps.mjs';
import {stampById} from '../game/armory-paint.mjs';
import {applyStencil} from './arm-stencil.mjs';

const PATTERNS=['plain','splinter','patina','racer','digital','marble','geode','caution','iridescent','edge',
 'aurora','contour','volcanic','fade','filigree','fleck','tiger','stars','matrix','mesh','screen','warped'];
const liveryTime={value:0};
export function tickPaint(time,calm){liveryTime.value=calm?0:time%180;}

// Grain and scratches stay stable in motion. No flashes, speed-based
// pulsation or changes to emission and shadow casting.
const colour=`
{
 vec3 pt=vO*uLiveryScale;
 vec2 v=vec2(pt.z+pt.x*.65,pt.y+pt.x*.28);
 float a=0.,b=0.,grain=vn(pt*vec3(19.,24.,16.));
 float tone=1.-smoothstep(.85,1.35,length(fwidth(v*82.)));
 vec2 xy=v*vec2(12.,17.);
 if(utility==1){
  float n=h31(floor(vec3(xy.x+xy.y*.76,xy.y*1.7,xy.x*.6-xy.y*.8)));
  a=step(.49,n);b=step(.78,n);
 }else if(utility==2){
  a=smoothstep(.57,.84,grain);b=.42*smoothstep(.56,.8,1.-grain);
 }else if(utility==3){
  float lane=abs(fract(xy.y*.52+xy.x*.24)-.5);
  a=1.-smoothstep(.046,.068,lane);b=1.-smoothstep(.008,.025,abs(lane-.11));
 }else if(utility==4){
  float n=h31(floor(pt*vec3(62.,115.,55.)))*.34+h31(floor(pt*vec3(22.,44.,29.)))*.66;
  a=smoothstep(.47,.54,n);b=smoothstep(.64,.74,n);
 }else if(utility==5){
  float vein=abs(sin(grain*17.+xy.x*4.+xy.y*2.+vn(pt*53.)*1.4));
  a=(1.-smoothstep(.02,.19,vein))*.95;b=(1.-smoothstep(.03,.085,vein))*.84;
 }else if(utility==6){
  float n=fract((grain+vn(pt*37.)*.25)*7.5);
  a=.12+.54*n;b=(1.-smoothstep(.015,.05,n))*.89;
 }else if(utility==7){
  float stripe=step(.49,fract(xy.x*1.27+xy.y*.68));
  float belt=1.-smoothstep(.185,.2,abs(fract(xy.x*.18)-.35));
  a=belt*stripe;b=belt*(1.-stripe);
 }else if(utility==8){
  float grazing=1.-saturate(abs(dot(normalize(vNormal),normalize(vViewPosition))));
  a=grazing;b=smoothstep(.33,.9,grazing);
 }else if(utility==9){
  float line=max(fwidth(vNormal.x),max(fwidth(vNormal.y),fwidth(vNormal.z)));
  a=smoothstep(.06,.27,line);b=.16*(1.-tone);
 }else if(utility==10){
  float streak=sin(xy.x*1.03+grain*5.+sin(xy.y*1.32)+uLiveryTime*.54);
  a=smoothstep(-.31,.45,streak);b=.72*smoothstep(.38,.93,streak);
 }else if(utility==11){
  float h=(vn(pt*9.)*.72+grain*.28)*14.;
  a=1.-smoothstep(.025,.094,abs(fract(h)-.5));b=.36*step(1.,mod(h,2.));
 }else if(utility==12){
  float seam=abs(grain+vn(pt*42.)*.28-.64);
  a=(1.-smoothstep(.008,.047,seam))*(.76+.18*sin(xy.x*1.6+uLiveryTime*.91));
  b=(1.-smoothstep(.002,.012,seam))*.8;
 }else if(utility==13){
  a=(cos(pt.z*9.+pt.y*3.)*.45+.55);b=.38*smoothstep(0.,.11,pt.y);
 }else if(utility==14){
  float knot=cos(xy.y*9.+sin(xy.x*4.)*2.)*cos(xy.x*5.-sin(xy.y*3.));
  a=smoothstep(.7,.82,abs(knot));b=smoothstep(.85,.96,abs(knot))*.36;
 }else if(utility==15){
  float n=vn(pt*46.)*.66+grain*.34;
  a=smoothstep(.46,.51,n);b=smoothstep(.63,.67,n);
 }else if(utility==16){
  float n=sin((xy.y+xy.x*.51)*6.8+grain*8.);
  a=smoothstep(-.27,.1,n);b=smoothstep(.45,.7,n);
 }else if(utility==17){
  a=smoothstep(.19,.88,grain);b=step(.987,h31(floor(pt*220.)))*tone;
 }else if(utility==18){
  vec2 box=abs(fract(xy*5.)-.5);
  a=smoothstep(.38,.47,max(box.x,box.y));b=.42*step(.61,h31(vec3(floor(xy*5.),2.)));
 }else if(utility==19||utility==21){
  vec2 net=xy;
  if(utility==21)net+=.22*sin(net.yx*vec2(2.4,1.3)+grain*3.);
  float line=max(sin((net.x-net.y*.78)*23.),sin((net.x+net.y*.78)*23.));
  a=smoothstep(.35,.68,line);b=smoothstep(.97,.994,line)*.53;
 }else if(utility==20){
  vec2 cell=fract(xy*5.)-.5;
  a=1.-smoothstep(.16+.32*grain,.21+.32*grain,length(cell));b=.26*step(.74,grain);
 }
 vec3 livery=mix(mix(diffuseColor.rgb,uMotifA,a),uMotifB,b);
 diffuseColor.rgb=mix(diffuseColor.rgb,livery,.47+.51*tone);
 if(uPatina>0.){
  float pit=vn(pt*vec3(81.,135.,41.))*.54+grain*.46;
  float scuff=vn(pt*vec3(184.,297.,16.));
  float marked=clamp(smoothstep(.95-uPatina*.4,.986-uPatina*.4,pit)+.75*smoothstep(1.-uPatina*.29,1.08-uPatina*.28,scuff),0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.16,.134)*(.57+.87*scuff),marked*.92);
  diffuseColor.rgb*=1.-uPatina*(.08+grain*.31);
 }
}
`;
const cache=new WeakMap(),registry=new WeakMap();
const marker=(mat,slot)=>slot??mat.userData.surface;
function painted(T,src,recipe,wear=0,size=1,metal=false){
 const look=recipe.look,mode=PATTERNS.indexOf(look.pattern??'plain');
 const base=recipe.base??recipe.id;
 if(!mode&&!wear)return src;
 if(!cache.has(src))cache.set(src,new Map());
 const map=cache.get(src),key=[base,wear,size,metal].join(':');
 if(!map.has(key)){
  const mat=src.clone();
  delete mat.userData.kind;
  mat.userData.uniforms={...src.userData.uniforms,
   uLiveryTime:liveryTime,
   uMotifA:{value:new T.Color(look.accent??look.body).multiplyScalar(metal?.54:1)},
   uMotifB:{value:new T.Color(look.detail??look.metal).multiplyScalar(metal?.5:1)},
   uPatina:{value:wear},utility:{value:Math.max(0,mode)},uLiveryScale:{value:size}
  };
  mat.userData.paint=base;
  enhance(mat,src.userData.kind??'arms');
  const use=mat.onBeforeCompile,prior=mat.customProgramCacheKey;
  mat.onBeforeCompile=s=>{
   use(s);
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uMotifA,uMotifB;
uniform float uLiveryTime,uLiveryScale,uPatina;
uniform int utility;`).replace('#include <roughnessmap_fragment>',colour+'\n#include <roughnessmap_fragment>');
  };
  mat.customProgramCacheKey=()=>prior()+'-finish';
  map.set(key,mat);
 }
 return map.get(key);
}
// Passive marks and a mechanical wear reading are deliberately independent.
export function setArmWear(weapon,wear=0){
 const q=registry.get(weapon);
 if(!q)return;
 const step=Number.isFinite(wear)?Math.max(0,Math.min(5,Math.round(wear*.05))):0;
 if(q.step===step)return;
 q.step=step;weapon.userData.wearBand=step;
 const ratio=Math.min(1,step*.17+q.fixed);
 for(const {mesh,src,metal} of q.surfaces)mesh.material=painted(q.T,src,q.paint,ratio,1,metal);
}
export function armPaint(T,g,p,paint,parts){
 const surfaces=[];
 const base=paint.base??paint.id;
 const fixed=parts.cosmetic==='skin-uscm-worn'?.53:base==='acid'?.55:base==='veteran'||base==='worn'?.3:0;
 g.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.material.emissiveIntensity>0&&o.material.emissive?.getHex())return;
  const src=o.material,slot=marker(src,o.userData.surface);
  const primary=['wbody','hull','hull2','p5','imark'].includes(slot);
  const steel=slot==='gun'||slot==='steel';
  if(!primary&&!steel)return;
  surfaces.push({mesh:o,src,metal:!primary});
 });
 registry.set(g,{T,surfaces,paint,fixed});g.userData.finish=paint.id;
 setArmWear(g);
 const stamp=stampById(paint.stamp);
 if(stamp)applyStencil(T,g,p,stamp);
 return g;
}
export {painted as paintSurface};
