// Original VESTA-6 design, game metres. The clear room corresponds to the
// existing deck-C working bay X[-15,25], Z[5,45], Y[0,10]. No film metric claim.
const f=Object.freeze,FLOOR_Y=-16.8,PILOT_EYE_Y=4.660000324249268; // current decoded ud4l cockpit_frame marker, not a film measurement
export const VESTA_BAY=f({width:40,depth:40,height:10,floorY:FLOOR_Y,centreZ:48,wall:.6,interiorOffset:f([-5,-16.8,23]),opening:f([0,-11.8,68]),sourceEyeHeight:PILOT_EYE_Y,berth:f([0,FLOOR_Y+PILOT_EYE_Y,76]),departure:f([0,FLOOR_Y+PILOT_EYE_Y,90])});
export const VESTA_HOME_BAY=VESTA_BAY.berth;
const part=(id,size,at,material,solid=true)=>f({id,size:f(size),at:f(at),material,solid});
export const VESTA_BAY_PARTS=f([
 part('floor',[41.2,.6,41.2],[0,-17.1,48],'deep'),part('roof',[41.2,.6,40.6],[0,-6.5,47.7],'hull'),
 part('wall-l',[.6,10,40.6],[-20.3,-11.8,47.7],'hull'),part('wall-r',[.6,10,40.6],[20.3,-11.8,47.7],'hull'),part('back',[40,10,.6],[0,-11.8,27.7],'deep'),
 ...[-1,1].flatMap(s=>[part('jamb-'+s,[.45,10,.5],[s*20.225,-11.8,68.25],'orange'),part('rail-'+s,[.18,.05,38],[s*18.9,-16.775,48],'orange',false),part('light-'+s,[.15,9.5,.15],[s*20.15,-11.8,68.55],'amber',false),...[35,58].map(z=>part('mount-'+s+'-'+z,[1.2,3.8,1.6],[s*13,-4.4,z],'hull'))]),
 part('lintel',[40.9,.45,.5],[0,-6.575,68.25],'orange'),part('sill',[40.9,.45,.5],[0,-17.025,68.25],'orange'),part('header-light',[39.6,.12,.15],[0,-6.6,68.55],'amber',false)
]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function box(p,size,at=[0,0,0],angle=0){let[x,y,z]=p.map((v,i)=>v-at[i]);if(angle){const c=Math.cos(angle),s=Math.sin(angle);[x,y]=[x*c+y*s,-x*s+y*c];}const q=[Math.abs(x)-size[0]/2,Math.abs(y)-size[1]/2,Math.abs(z)-size[2]/2];return Math.min(Math.max(...q),0)+Math.hypot(...q.map(v=>Math.max(v,0)));}
function slab(p,size,at,angle=0){const bevel=Math.min(...size)*.12;return box(p,[size[0]+bevel,size[1]+bevel,size[2]],at,angle);}
function cylinder(radial,along,r,h){const a=radial-r,b=Math.abs(along)-h;return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0));}
function cone(radial,along,r1,r2,h){const bx=r2-r1,by=2*h,qx=radial-r1,qy=along+h,t=clamp((qx*bx+qy*by)/(bx*bx+by*by),0,1),ax=radial-Math.min(radial,along<0?r1:r2),ay=Math.abs(along)-h,cx=qx-bx*t,cy=qy-by*t;return (cx<0&&ay<0?-1:1)*Math.sqrt(Math.min(ax*ax+ay*ay,cx*cx+cy*cy));}
// Primary existing hull solids, read from buildVesta. Decorative windows,
// tiny greebles and lights are not expanded into invisible stopping volumes.
const surfaces=[];
{
 const add=(distance,convex=true,supports=null)=>surfaces.push({distance,convex,supports,maxSurfaceSpeed:0});
 for(const s of[-1,1]){
  for(const[size,at]of[[[7,10,150],[s*13,2,4]],[[3,3,164],[s*17.6,2,2]],[[5,4,46],[s*13,9,38]],[[9,7,22],[s*13,2,84]],[[6,5,10],[s*13,1.5,98]]])add(p=>slab(p,size,at));
  for(let i=0;i<3;i++){add(p=>slab(p,[24,.7,13],[s*33,7,-58+i*16],s*.22));for(let k=0;k<6;k++)add(p=>slab(p,[23,.2,.3],[s*33,7.5,-63+i*16+k*2],s*.22));}
  for(let i=0;i<3;i++){add(p=>Math.hypot(p[0]-s*5.4,p[1]-2,p[2]-(-14-i*14))-6.2);add(p=>Math.hypot(Math.hypot(p[1]-2,p[2]-(-14-i*14))-6.3,p[0]-s*5.4)-.35,false,p=>Math.hypot(p[1]-2,p[2]-(-14-i*14))>=6.3);}
 }
 for(let i=0;i<9;i++){const Z=-62+i*17;for(const Y of[6.4,-2.6])add(p=>slab(p,[20,2.2,3],[0,Y,Z]));for(const s of[-1,1])add(p=>slab(p,[1.4,12,2],[s*8.4,2,Z]));}
 add(p=>cylinder(Math.hypot(p[0],p[1]-2),p[2]-26,7.6,21));for(let i=0;i<5;i++)add(p=>Math.hypot(Math.hypot(p[0],p[1]-2)-7.8,p[2]-(6+i*10))-.45,false,p=>Math.hypot(p[0],p[1]-2)>=7.8);
 add(p=>slab(p,[34,16,20],[0,2,-70]));for(const[X,Y]of[[-11,6],[11,6],[-11,-3],[11,-3]]){add(p=>cone(Math.hypot(p[0]-X,p[1]-Y),p[2]+84,4.8,3.4,6));add(p=>cylinder(Math.hypot(p[0]-X,p[1]-Y),p[2]+90,4.1,.2));}
 add(p=>slab(p,[18,6,16],[0,12,52]));add(p=>slab(p,[12,4,9],[0,16.6,55]));add(p=>cone(Math.hypot(p[0]-4,p[2]-48),p[1]-27,.5,.25,11));add(p=>cone(Math.hypot(p[0]+5,p[2]-46),p[1]-24,.4,.2,7.5));
 for(const q of VESTA_BAY_PARTS)if(q.solid)add(p=>box(p,q.size,q.at));
}
export function vestaHullDistance(p){let d=Infinity;for(const surface of surfaces)d=Math.min(d,surface.distance(p));return d;}
export function vestaSweepSurfaces(contact){if(contact.kind!=='home')return [];const c=Math.cos(contact.yaw),s=Math.sin(contact.yaw),local=p=>{const x=p[0]-contact.pos[0],z=p[2]-contact.pos[2];return[x*c-z*s,p[1]-contact.pos[1],x*s+z*c];};return surfaces.map((q,id)=>({id:'home:'+id,convex:q.convex,maxSurfaceSpeed:0,supports:q.supports?(p)=>q.supports(local(p)):null,distance:(p)=>q.distance(local(p))}));}
export function vestaHullContact(contact,point){
 if(contact.kind!=='home')return null;const c=Math.cos(contact.yaw),s=Math.sin(contact.yaw),dx=point[0]-contact.pos[0],dz=point[2]-contact.pos[2],p=[dx*c-dz*s,point[1]-contact.pos[1],dx*s+dz*c],distance=vestaHullDistance(p);if(distance>=3.2)return{distance,normal:null};
 const epsilon=.0001,n=[0,1,2].map(axis=>{const a=[...p],b=[...p];a[axis]+=epsilon;b[axis]-=epsilon;return vestaHullDistance(a)-vestaHullDistance(b);});let length=Math.hypot(...n);if(length<1e-10){n.splice(0,3,1,0,0);length=1;}const[nx,ny,nz]=n.map(v=>v/length);return{distance,normal:[nx*c+nz*s,ny,-nx*s+nz*c]};
}
export function deckCToVesta(point){return point.map((v,i)=>v+VESTA_BAY.interiorOffset[i]);}
