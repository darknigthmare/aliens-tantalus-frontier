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
export function ringPortDistance(point,time=0){
 const [x,y,z]=point,R=RING_PORT,phase=time*R.wheelRate,c=Math.cos(phase),s=Math.sin(phase),wy=y*c+z*s,wz=-y*s+z*c,radial=Math.hypot(y,z);
 let d=Math.min(cylinder(radial,x,R.coreRadius,R.coreLength/2),cylinder(radial,x,R.hubRadius,R.hubLength/2),section(radial-R.ringRadius,x,R.ringTube,R.ringSegments));
 // The olive reinforcement is a partial torus rotating with the spokes.
 d=Math.min(d,Math.max(section(radial-R.ringRadius,x,R.reinforcedTube,R.reinforcedSegments),-wy,Math.cos(R.reinforcedArc)*wy+Math.sin(R.reinforcedArc)*wz));
 for(let i=0;i<R.spokes;i++){const a=i/R.spokes*TAU,along=wy*Math.cos(a)+wz*Math.sin(a),across=-wy*Math.sin(a)+wz*Math.cos(a);d=Math.min(d,cylinder(Math.hypot(x,across),along-R.spokeCentre,R.spokeRadius,R.spokeLength/2));}
 for(const side of [-1,1]){
  d=Math.min(d,cone(radial,side*x-R.collarCentre,R.collarInnerRadius,R.collarOuterRadius,R.collarLength/2),section(radial-R.collarRimRadius,x-side*R.collarRimX,R.collarRimTube,R.collarRimSegments));
  for(const end of [-1,1]){
   // Exact native slab outer bounds include its .072 m bevel, half on X/Y.
   d=Math.min(d,box(x-side*26,y,z-end*36,6.036,.336,23));
   for(let i=0;i<8;i++)d=Math.min(d,box(x-side*26,y,z-end*(16+i*5.8),6.124,.424,.2));
  }
 }
 return d;
}
export function ringPortContact(contact,point,time=0){
 if(contact.kind!=='port'||contact.skin)return null;
 const c=Math.cos(contact.yaw),s=Math.sin(contact.yaw),dx=point[0]-contact.pos[0],dz=point[2]-contact.pos[2],p=[dx*c-dz*s,point[1]-contact.pos[1],dx*s+dz*c],distance=ringPortDistance(p,time),epsilon=.0001;
 if(distance>=3.2)return {distance,normal:null};
 const normal=[0,1,2].map(axis=>{const a=[...p],b=[...p];a[axis]+=epsilon;b[axis]-=epsilon;return ringPortDistance(a,time)-ringPortDistance(b,time);});let length=Math.hypot(...normal);
 if(length<1e-10){normal.splice(0,3,1,0,0);length=1;}
 const [nx,ny,nz]=normal.map(v=>v/length);return {distance,normal:[nx*c+nz*s,ny,-nx*s+nz*c]};
}
