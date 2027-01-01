// Metres of the existing original ring port. These are SPEE design dimensions,
// shared by its renderer and contact query; they are not a film-station survey.
const f=Object.freeze,TAU=Math.PI*2;
export const RING_PORT=f({coreRadius:9,coreLength:74,hubRadius:11.5,hubLength:16,ringRadius:46,ringTube:4.4,ringSegments:20,reinforcedTube:4.8,reinforcedSegments:8,reinforcedArc:Math.PI*.55,spokes:6,spokeRadius:1.7,spokeLength:36,spokeCentre:27,wheelRate:.05,collarCentre:42,collarLength:10,collarInnerRadius:8,collarOuterRadius:5,collarRimX:47,collarRimRadius:4.6,collarRimTube:.5,collarRimSegments:12});
// Broad phase for the radar and route pilot. Physical contact uses the local
// cylinder, polygon-section torus, spoke and panel surfaces below instead.
export const RING_PORT_SHELLS=f([f([0,0,0,11.5]),...[-30,-20,-10,10,20,30].map(x=>f([x,0,0,10])),...[-1,1].map(s=>f([s*42,0,0,8])),...Array.from({length:64},(_,i)=>f([0,Math.sin(i/64*TAU)*46,Math.cos(i/64*TAU)*46,5.4])),...Array.from({length:6},(_,i)=>[18,30,40].map(r=>f([0,Math.cos(i/6*TAU)*r,Math.sin(i/6*TAU)*r,3]))).flat(),...[-1,1].flatMap(s=>[-1,1].flatMap(q=>[18,28,38,48,57].map(z=>f([s*26,0,q*z,6.5]))))]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function cylinder(radial,along,r,h){const a=radial-r,b=Math.abs(along)-h;return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0));}
function box(x,y,z,hx,hy,hz){const q=[Math.abs(x)-hx,Math.abs(y)-hy,Math.abs(z)-hz];return Math.min(Math.max(...q),0)+Math.hypot(...q.map(v=>Math.max(0,v)));}
function cone(radial,along,r1,r2,h){const bx=r2-r1,by=2*h,qx=radial-r1,qy=along+h,t=clamp((qx*bx+qy*by)/(bx*bx+by*by),0,1),ax=radial-Math.min(radial,along<0?r1:r2),ay=Math.abs(along)-h,cx=qx-bx*t,cy=qy-by*t;return (cx<0&&ay<0?-1:1)*Math.sqrt(Math.min(ax*ax+ay*ay,cx*cx+cy*cy));}
function section(x,y,r,n){let d=Infinity,inside=true;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,ax=r*Math.cos(a),ay=r*Math.sin(a),dx=r*Math.cos(b)-ax,dy=r*Math.sin(b)-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);d=Math.min(d,Math.hypot(x-ax-t*dx,y-ay-t*dy));if(dx*(y-ay)-dy*(x-ax)<0)inside=false;}return inside?-d:d;}
const surfaces=[];
{
 const R=RING_PORT,add=(distance,convex=true,maxSurfaceSpeed=0,supports=null)=>surfaces.push({distance,convex,maxSurfaceSpeed,supports}),wheel=(p,time)=>{const a=time*R.wheelRate,c=Math.cos(a),s=Math.sin(a);return[p[0],p[1]*c+p[2]*s,-p[1]*s+p[2]*c];};
 add(p=>cylinder(Math.hypot(p[1],p[2]),p[0],R.coreRadius,R.coreLength/2));add(p=>cylinder(Math.hypot(p[1],p[2]),p[0],R.hubRadius,R.hubLength/2));
 add(p=>section(Math.hypot(p[1],p[2])-R.ringRadius,p[0],R.ringTube,R.ringSegments),false,0,p=>Math.hypot(p[1],p[2])>=R.ringRadius);
 add((p,time)=>{const[x,y,z]=wheel(p,time);return Math.max(section(Math.hypot(y,z)-R.ringRadius,x,R.reinforcedTube,R.reinforcedSegments),-y,Math.cos(R.reinforcedArc)*y+Math.sin(R.reinforcedArc)*z);},false,(R.ringRadius+R.reinforcedTube)*R.wheelRate,p=>Math.hypot(p[1],p[2])>=R.ringRadius);
 for(let i=0;i<R.spokes;i++){const a=i/R.spokes*Math.PI*2;add((p,time)=>{const[x,y,z]=wheel(p,time),along=y*Math.cos(a)+z*Math.sin(a),across=-y*Math.sin(a)+z*Math.cos(a);return cylinder(Math.hypot(x,across),along-R.spokeCentre,R.spokeRadius,R.spokeLength/2);},true,(R.spokeCentre+R.spokeLength/2+R.spokeRadius)*R.wheelRate);}
 for(const side of[-1,1]){
  add(p=>cone(Math.hypot(p[1],p[2]),side*p[0]-R.collarCentre,R.collarInnerRadius,R.collarOuterRadius,R.collarLength/2));add(p=>section(Math.hypot(p[1],p[2])-R.collarRimRadius,p[0]-side*R.collarRimX,R.collarRimTube,R.collarRimSegments),false,0,p=>Math.hypot(p[1],p[2])>=R.collarRimRadius);
  for(const end of[-1,1]){add(p=>box(p[0]-side*26,p[1],p[2]-end*36,6.036,.336,23));for(let i=0;i<8;i++)add(p=>box(p[0]-side*26,p[1],p[2]-end*(16+i*5.8),6.124,.424,.2));}
 }
}
export function ringPortDistance(point,time=0){let d=Infinity;for(const s of surfaces)d=Math.min(d,s.distance(point,time));return d;}
export function ringPortSweepSurfaces(contact){if(contact.kind!=='port'||contact.skin)return [];const c=Math.cos(contact.yaw),s=Math.sin(contact.yaw),local=p=>{const x=p[0]-contact.pos[0],z=p[2]-contact.pos[2];return[x*c-z*s,p[1]-contact.pos[1],x*s+z*c];};return surfaces.map((q,id)=>({id:'port:'+id,convex:q.convex,maxSurfaceSpeed:q.maxSurfaceSpeed,supports:q.supports?(p,time)=>q.supports(local(p),time):null,distance:(p,time)=>q.distance(local(p),time)}));}
export function ringPortContact(contact,point,time=0){
 if(contact.kind!=='port'||contact.skin)return null;
 const c=Math.cos(contact.yaw),s=Math.sin(contact.yaw),dx=point[0]-contact.pos[0],dz=point[2]-contact.pos[2],p=[dx*c-dz*s,point[1]-contact.pos[1],dx*s+dz*c],distance=ringPortDistance(p,time),epsilon=.0001;
 if(distance>=3.2)return {distance,normal:null};
 const normal=[0,1,2].map(axis=>{const a=[...p],b=[...p];a[axis]+=epsilon;b[axis]-=epsilon;return ringPortDistance(a,time)-ringPortDistance(b,time);});let length=Math.hypot(...normal);
 if(length<1e-10){normal.splice(0,3,1,0,0);length=1;}
 const [nx,ny,nz]=normal.map(v=>v/length);return {distance,normal:[nx*c+nz*s,ny,-nx*s+nz*c]};
}
