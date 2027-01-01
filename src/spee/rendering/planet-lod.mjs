import {direction,tile,children} from '../core/terrain.mjs';
import {projectedError} from '../core/visibility.mjs';
import {preloadDistance} from '../core/streaming.mjs';
import {dot} from '../core/spatial.mjs';
import {terrainProfile,terrainFrame} from '../game/planet-terrain.mjs';

export const ROOTS=['px','nx','py','ny','pz','nz'].map(f=>tile(f,0,0,0));
const unit=x=>Math.max(-1,Math.min(1,x));

export function surfaceLimits(quality){
 const q=quality===0?0:quality===1?1:2;
 return {quality:q,n:[8,10,12][q],leaves:[172,224,300][q],slots:[370,500,680][q],queue:[20,36,60][q],concurrency:[3,4,6][q]};
}
export function cubeCoordinates(face,[x,y,z]){
 switch(face){
  case 'px':return [x,-z,y];
  case 'nx':return [-x,z,y];
  case 'py':return [y,x,-z];
  case 'ny':return [-y,x,z];
  case 'pz':return [z,x,y];
  case 'nz':return [-z,-x,y];
 }
 throw Error('Invalid cube face');
}
// Angular test against the guaranteed opaque inner radius. Unlike a sea
// level sphere this cannot hide distant peaks or a camera inside a crater.
export function horizonAngle(cameraRadius,inner,outer){
 return Math.acos(unit(inner/Math.max(inner,cameraRadius)))+Math.acos(unit(inner/outer));
}

export function createSurfacePlanner(T){
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),center=new T.Vector3(),radial=new T.Vector3();
 const inside=(frustum,radius,thickness)=>{
  for(const plane of frustum.planes){
   if(plane.distanceToPoint(center)<-radius-Math.abs(plane.normal.dot(radial))*thickness-.03)return false;
  }
  return true;
 };
 let prior=new Set();
 function plan(f,limits){
  const {body,lat,lon,camera}=f,r=body.radiusM,{quality:q,leaves,n}=limits,p=terrainProfile(body),a=f.altitudeM,alt=Math.max(0,f.heightM);
  const basis=terrainFrame(lat,lon),eye=Array.from(basis.up,t=>t*(r+a)),speed=Math.abs(f.speedMps||0);
  const horizon=horizonAngle(r+a,r+p.minM,r+p.maxM),guard=.000000001;
  const budget=Math.min(1450,Math.max(300,f.viewportHeight||globalThis.innerHeight||720)),fov=(camera?.fov||64)*Math.PI/180;
  const stride=preloadDistance(speed,.28);
  // Along-track demand gets a small priority lead. No collision ever waits
  // on this hint, including a reverse turn or a paused frame.
  const heading=f.heading??f.yaw??0,dx=Math.sin(heading),dz=Math.cos(heading);
  const travel=Math.min(stride,Math.max(130,alt*.8));
  const footprint=alt/(r+alt);
  const orbital=Math.min(1,Math.sqrt(footprint*4));
  const threshold=[64,46,34][q]*(1-.79*orbital);
  const precision=r<150000?.042:.16;
  const minCell=Math.max(precision,alt/(r<150000?75:[18,24,32][q]),Math.min(alt*.26,speed*.002));
  const maxLevel=(p.gas||p.star)?11:Math.max(0,Math.min(24,Math.ceil(Math.log2(2*r/(n*minCell)))));
  if(camera){
   matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   frustum.setFromProjectionMatrix(matrix);
  }
  const counts={horizon:0,frustum:0,visited:0,split:0,hot:0,maxLevel:0,relayed:0};
  const candidates=[],split=new Set(),tiles=new Set(),bounds=new Map();
  for(const root of ROOTS){
   const [w,x,y]=cubeCoordinates(root.face,basis.up);
   if(w>0)bounds.set(root.face,[.5+.5*x/w,.5+.5*y/w]);
  }
  function visit(t){
   counts.visited++;
   const {face,x,y,level}=t,m=2**level,u=(2*x+1)/m-1,v=(2*y+1)/m-1;
   const d=direction(face,u,v),ny=dot(d,basis.up);
   // Normalizing a point on a unit cube face is 1-Lipschitz. The sine
   // of the cone is bounded by the corner diagonal divided by its length.
   const cornerR=Math.sqrt(1+Math.max(0,Math.abs(u)-1/m)**2+Math.max(0,Math.abs(v)-1/m)**2);
   const cone=level===0?.955316619:Math.asin(Math.min(1,Math.SQRT2/(m*cornerR)));
   if(cone+horizon<Math.PI&&ny<Math.cos(cone+horizon+guard)){counts.horizon++;return null;}
   const b=bounds.get(face);
   const hot=!!b&&alt<30000&&b[0]*m>=x-guard&&b[0]*m<=x+1+guard&&b[1]*m>=y-guard&&b[1]*m<=y+1+guard;
   const nx=dot(d,basis.west),nz=dot(d,basis.north);
   const radius=(r+p.maxM)*2*Math.sin(cone*.5);
   let primary=true,lensError=0;
   if(camera&&!hot){
    const mid=r+(p.maxM+p.minM)*.5,thickness=(p.maxM-p.minM)*.5;
    radial.set(nx,ny,nz);center.set(mid*nx,mid*ny-r,mid*nz);
    primary=inside(frustum,radius,thickness);
    if(f.relayViews?.length)for(const lens of f.relayViews){
     const eye=lens.camera.position;
     const near=Math.hypot(nx*r-eye.x,nz*r-eye.z);
     if(near>radius+lens.camera.far+2||!inside(lens.frustum,radius,thickness))continue;
     // Resolve the ground by the eye on this particular helmet or reversing
     // camera, at the resolution of its display, inside the existing quota.
     lensError=Math.max(lensError,projectedError(2*radius/n,Math.max(1.4,near),lens.height,lens.camera.fov*Math.PI/180));
    }
    if(!primary){
     if(!lensError){counts.frustum++;return null;}
     counts.relayed++;
    }
   }
   const span=2*r/(m*Math.sqrt(1+u*u+v*v)),cx=nx*r,cz=nz*r;
   const lateral=Math.sqrt(cx*cx+cz*cz),near=Math.hypot(lateral,alt+(1-ny)*r);
   // A screen-space threshold plus two unequal split/merge thresholds keep
   // stable LODs around the boundary during minor attitude corrections.
   const error=Math.max(lensError,primary?projectedError(span/n,Math.max(.05,near),budget,fov):0);
   const ratio=error/threshold*(prior.has(t.id)?1.16:1);
   const along=Math.max(0,1-Math.hypot(cx-dx*travel,cz-dz*travel)/Math.max(span,travel));
   const score=hot?10000-level:ratio*(1+.34*along);
   const node={t,hot,score,children:null};
   if(level<maxLevel&&(ratio>1||hot))candidates.push(node);
   tiles.add(t.id);
   return node;
  }
  const roots=ROOTS.map(visit).filter(Boolean);
  let size=roots.length;
  while(candidates.length&&size+3<=leaves){
   let best=0;
   for(let i=1;i<candidates.length;i++)if(candidates[i].score>candidates[best].score)best=i;
   const parent=candidates[best];candidates[best]=candidates.at(-1);candidates.pop();
   const list=children(parent.t).map(visit).filter(Boolean);
   if(!list.length)continue;
   parent.children=list;size+=list.length-1;split.add(parent.t.id);counts.split++;
   counts.maxLevel=Math.max(counts.maxLevel,parent.t.level+1);
   if(parent.hot)counts.hot++;
  }
  prior=split;
  return {roots,basis,eye,tiles,counts,horizon,target:size,maxLevel};
 }
 return {plan,clear(){prior.clear();}};
}
