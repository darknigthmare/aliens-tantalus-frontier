// The same coat is used on the bench, the piloted hull and its mounted
// parts. The cargo APC has a separate plate and keeps its own colours.
import {loaderPaint} from '../core/loader-kit.mjs';
import {finishById} from '../game/wardrobe.mjs';
import {stampById} from '../game/armory-paint.mjs';
import {enhance} from './surface-maps.mjs';
import {paintSurface} from './paint-shop.mjs';
import {markSurface} from './arm-stencil.mjs';

export const FIT_COLOR={Recon:0x557c7b,Assault:0x524f3e,Rescue:0x9d5537,Frontier:0x918467,Colonial:0xbda667,Prototype:0x665a53,Apex:0x48475b,Study:0x497886};
export const FIT_ACCENT={Recon:0xb1cebf,Assault:0xd8b855,Rescue:0xedebdf,Frontier:0x393e3b,Colonial:0xaf5124,Prototype:0x74b7bd,Apex:0xffac33,Study:0xf8c161};
const pattern={Recon:'contour',Assault:'splinter',Rescue:'racer',Frontier:'fleck',Colonial:'racer',Prototype:'mesh',Apex:'edge',Study:'screen'};
const cache=new WeakMap();
function scheme(q,finish,loader){
 if(finish&&finishById(finish).id===finish)return finishById(finish);
 const kit=loader&&loader!=='issue'?loaderPaint(loader):null;
 if(kit)return {id:'loader-'+loader,look:{body:kit.body,accent:kit.trim,bodyRough:.56,bodyMetal:.3}};
 if(!Object.hasOwn(FIT_COLOR,q.fit))return null;
 return {id:'pool-'+q.fit,look:{body:FIT_COLOR[q.fit],accent:FIT_ACCENT[q.fit],detail:0x3e4543,
  bodyRough:.64,bodyMetal:.31,pattern:pattern[q.fit]}};
}
function enamel(T,original,paint,size,trim,local){
 const palette=paint.look,base=paint.base??paint.id;
 const tag=[base,trim,size].join('/');
 const table=cache.get(original)??new Map();
 if(table.has(tag))return table.get(tag);
 cache.set(original,table);
 const src=original.clone();
 delete src.userData.kind;enhance(src,original.userData.kind??'vehicle');
 src.color.set(trim?palette.accent??palette.metal:palette.body);
 src.roughness=palette.bodyRough??.64;src.metalness=palette.bodyMetal??.29;
 const mat=paintSurface(T,src,paint,base==='acid'?.58:['worn','veteran'].includes(base)?.31:0,size);
 mat.userData.paint=base;
 table.set(tag,mat);if(local?.own.has(original))local.keep(mat);
 return mat;
}
// Fit a side plate to the actual cladding. Specified envelopes can be much
// larger than the skin (wings, antennae, rings or a derelict's arch).
function emblems(T,g,skins,stamp){
 g.updateMatrixWorld(true);
 const hull=new T.Box3(),box=new T.Box3();
 let largest=-1,centre=new T.Vector3();
 for(const mesh of skins){
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  const a=box.getSize(new T.Vector3()),area=a.z*a.y;
  if(area>largest){largest=area;box.getCenter(centre);}
  hull.union(box);
 }
 if(hull.isEmpty())return;
 const [w,h,l]=hull.getSize(new T.Vector3()).toArray();
 const span=Math.min(h*.238,l*.173);
 const ray=new T.Raycaster(),normal=new T.Vector3(),matrix=new T.Matrix3(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 for(const side of [-1,1]){
  let hit,quality=-1;
  for(const [dy,dz] of [[0,0],[.12,.06],[-.12,.06],[0,-.2],[0,.24],[.24,0],[-.24,0]]){
   const from=centre.clone();from.x=side<0?hull.min.x-w:hull.max.x+w;from.y+=dy*h;from.z+=dz*l;
   ray.set(from,dir.set(-side,0,0));
   const h0=ray.intersectObjects(skins,false)[0];
   if(!h0)continue;
   normal.copy(h0.face.normal).applyNormalMatrix(matrix.getNormalMatrix(h0.object.matrixWorld));
   const score=normal.x*side;
   if(score>quality){quality=score;hit=h0;}
   if(score>.985)break;
  }
  if(!hit)continue;
  const panel=markSurface(T,new T.Group(),stamp,.072);
  panel.name='unit-mark-'+(side===1?'port':'starboard');
  panel.scale.set(span/.072*.23,span/.072,span/.072);
  panel.position.copy(hit.point);
  normal.copy(hit.face.normal).applyNormalMatrix(matrix.getNormalMatrix(hit.object.matrixWorld));
  const z=new T.Vector3().crossVectors(normal,up).normalize(),y=new T.Vector3().crossVectors(z,normal).normalize();
  panel.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(normal,y,z));
  hit.object.parent.attach(panel);
 }
}

export function paintHull(T,g,q,finish,{K=null,M=null,loader=null}={}){
 const choice=scheme(q,finish,loader);
 if(!choice)return g;
 const skins=[],sections=[];
 const stamp=stampById(choice.stamp);
 const std=loaderPaint(loader??'issue');
 g.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.material.emissive?.getHex()||o.material.isMeshBasicMaterial)return;
  const src=o.material,slot=o.userData.surface??src.userData.surface;
  const trim=src===M?.trim;
  const panel=src===M?.paint||['hull','hull2','ud4','m577','p5','fossil'].includes(slot)||
   q.shape==='loader'&&(slot==='yellow'||src.color.getHex()===std?.body);
  if(!panel&&!trim)return;
  const size=src===M?.paint||trim?.47:q.family==='ship'?.016:q.shape==='loader'?.25:.12;
  sections.push({o,src,size,trim});
  if(panel)skins.push(o);
 });
 for(const {o,src,size,trim} of sections)o.material=enamel(T,src,choice,size,trim,K);
 if(stamp&&skins.length)emblems(T,g,skins,stamp);
 g.userData.livery=choice.id;g.userData.coated=skins.length;
 return g;
}
export function paintIssued(T,g,kind,colours){
 const loader=kind==='p5000'?colours?.loader:null;
 if(!colours?.[kind]&&(!loader||loader==='issue'))return g;
 return paintHull(T,g,{shape:kind==='p5000'?'loader':kind==='m577'?'apc':'drop'},colours[kind],{loader});
}
