// A local operating area at the current port. Lengths are metres. The distance between
// the orbital and atmospheric sectors is compressed, actor and cargo coordinates remain continuous.
import {rng} from './site.mjs';
import {HANGAR_C} from './aboard-plan.mjs';
import {cargoWorldPose,cargoLocalPose} from './dropship-cargo.mjs';
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const planar=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export const CARRIER=Object.freeze({x:0,y:780,z:-780,yaw:0});
export const STAGE=13,FLAT_RADIUS=42;
export const HOME_SITE='vesta6-C';
export const at=(body,x,y,z,yaw=0)=>cargoWorldPose({x,y,z,yaw},body);
export const fromC=p=>cargoWorldPose(cargoLocalPose(p,{...HANGAR_C.ship,y:0}),CARRIER);
export const toC=p=>cargoWorldPose(cargoLocalPose(p,CARRIER),{...HANGAR_C.ship,y:0});
export const place=(id,fr,en,x,y,z,yaw=0)=>({id,fr,en,x,y,z,yaw});
export const homePad=()=>place('home','VESTA-6 · pont C','VESTA-6 · deck C',CARRIER.x,CARRIER.y,CARRIER.z);
const disk=(x,z,r,min,max)=>clamp((Math.hypot(x,z)-r)/Math.max(1,max-min),0,1);
const blend=t=>t*t*(3-2*t);
const A=(id,x,y,z,w,h,d,mat='alloy')=>({id,mat,min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]});
export const overlaps=(a,b,margin=.001)=>a.min.every((v,i)=>v<b.max[i]-margin&&a.max[i]>b.min[i]+margin);
export function obstruction(boxes,p,r=.42,h=1.8){
 for(const b of boxes){
  if(p.y>b.max[1]||p.y+h<b.min[1])continue;
  const dx=clamp(p.x,b.min[0],b.max[0])-p.x,dz=clamp(p.z,b.min[2],b.max[2])-p.z;
  if(dx*dx+dz*dz<r*r)return b;
 }
 return null;
}
export function sideOf(v,t){const p=cargoLocalPose(t,v);return Math.atan2(p.x,p.z);}
export const windAt=(p,t)=>({x:Math.sin(t*.72+p.x*.018+p.z*.052),z:Math.cos(t*1.35+p.z*.025),y:Math.cos(t*2.7+p.x*.05)});
export const waveAt=(x,z,t)=>.24*Math.sin(z*.34+t*1.5)+.1*Math.cos(x*.7-t*1.2-z*.22);
export function createChart(spec,{nested=false,seed=2179,world='OR-11'}={}){
 const env=nested?'shuttle':spec.envelope,r=rng('patrol:'+seed+':'+world),boxes=[],pads=[],probes=[],rocks=[],hills=[];
 const air=env==='sky'||nested,space=env==='orbit'||env==='mooring',ocean=env==='ocean',rail=['track','shaft'].includes(env),shaft=env==='shaft',landed=!space&&!rail&&!ocean;
 const R=space?2300:air?610:400,depth=spec.family==='submersible',length=spec.size[2];
 const span=rail?220:spec.family==='exosuit'?68:spec.shape==='remote'?104:188;
 if(nested)pads.push(homePad());
 if(space){
  const k=clamp(length*1.8,170,490);
  pads.push(place('dock','Quai de service','Service dock',0,0,-k*1.4),
   place('spindle','Relais du Fuseau','Spindle relay',0,32,k),
   place('bell','Plateforme de la Cloche','Bell platform',k*1.45,-175,0),
   place('chain','Chaîne minière','Mining chain',-k*1.3,172,40));
 }else if(ocean){
  pads.push(place('pier','Jetée Est','East Pier',0,0,-120),place('ferry','Terminal des marées','Tide terminal',0,0,143),
   place('reef',depth?'Faille des Coraux':'Balise du récif',depth?'Coral trench':'Reef beacon',135,depth?-37:0,74),
   place('pass','Passe Sud','South Channel',-175,0,-52));
 }else if(rail){
  for(const [i,fr,en] of [[0,'Dépôt','Depot'],[1,'Chaîne 4','Line 4'],[2,'Réacteur','Reactor'],[3,'Quais','Docks']]){
   const z=shaft?0:-span+i*span*.66;
   pads.push(place('halt'+i,fr,en,0,shaft?i*14:0,z));
  }
 }else{
  pads.push(place('haven','Havre · 01','Haven · 01',0,0,0),place('quarry','Carrière · 02','Quarry · 02',0,0,span),
   place('silo','Les Silos · 03','The Silos · 03',span,0,span),place('observatory','Vigie · 04','Lookout · 04',-span,0,0));
 }
 const landPads=pads.filter(p=>p.id!=='home');
 const theta=r()*6.28,ground=landed?(x,z)=>{
  let falloff=1;
  for(const b of landPads)falloff=Math.min(falloff,disk(x-b.x,z-b.z,FLAT_RADIUS,0,26));
  if(!falloff)return 0;
  const range=Math.max(Math.abs(x),Math.abs(z)),frontier=clamp((range-242)/150,0,1);
  const road=Math.min(Math.abs(x),Math.abs(z),Math.abs(z-span),Math.abs(x-span),Math.abs(x+span));
  const rough=.17+.83*blend(clamp((road-6)/17,0,1));
  return blend(falloff)*rough*((1.4+frontier*13)*Math.sin(z*.039+theta)*Math.cos(x*.048)+.18*Math.sin(x*.31)*Math.cos(z*.13)+frontier*25);
 }:ocean?(x,z)=>-51+3*Math.sin(x*.12)+2*Math.cos(z*.11):()=>0;
 const wet=(x,z)=>ocean||landed&&Math.sin(z*.089+x*.014)>.67&&Math.cos(x*.043+.42)>.2&&landPads.every(q=>Math.hypot(x-q.x,z-q.z)>39);
 const roadClear=(x,z)=>Math.min(Math.abs(x),Math.abs(z),Math.abs(z-span),Math.abs(x-span),Math.abs(x+span))<16;
 if(landed){
  for(const pad of landPads){
   const {x,z,id}=pad;
   for(const [i,[ox,oz,w,h,d]] of [[-30,-26,13,5,11],[29,-26,11,7,9],[29,27,9,4,9],[-30,28,8,11,8]].entries()){
    boxes.push(A(id+':house'+i,x+ox,0,z+oz,w,h,d,i===3?'tower':'block'));
   }
   for(const side of [-1,1])boxes.push(A(id+'-service'+side,x+side*22.2,0,z+11,2.4,2.8,4,'container'));
   probes.push({...at(pad,13,1,18),id:id+'-relay',kind:'relay'});
  }
  for(let i=0;i<62;i++){
   const x=(r()-.5)*R*1.65,z=(r()-.5)*R*1.65,size=3+r()*8;
   if(roadClear(x,z)||landPads.some(p=>Math.hypot(x-p.x,z-p.z)<64))continue;
   const y=ground(x,z);rocks.push({x,y,z,size});boxes.push(A('rock'+i,x,y-size*.35,z,size*1.37,size*1.38,size*1.37,'basalt'));
  }
  for(let i=0;i<64;i++){const a=i*.0982,d=R+145+r()*120;hills.push({x:Math.sin(a)*d,z:Math.cos(a)*d,h:55+r()*105,r:85+r()*130});}
 }else if(ocean){
  for(let i=0;i<15;i++){
   const x=(r()-.5)*650,z=(r()-.5)*650,size=7+r()*16;
   if(Math.abs(x)<60||landPads.some(p=>Math.hypot(x-p.x,z-p.z)<65))continue;
   rocks.push({x,y:0,z,size});boxes.push(A('reef'+i,x,-55,z,size*1.3,56+size*.7,size*1.3,'basalt'));
  }
 }else if(space){
  for(let i=0;i<32;i++){
   const x=(r()-.5)*2400,y=(r()-.5)*1550,z=(r()-.5)*2400,size=6+r()*24;
   if(Math.abs(y)<340||Math.abs(x)<145)continue;
   rocks.push({x,y,z,size});boxes.push(A('iron'+i,x,y-size,z,size*1.7,size*2,size*1.7,'ore'));
  }
 }
 if(!landed)for(const p of pads)probes.push({...at(p,shaft?6:rail?4:space?length*.6+32:14,space?7:1,0),id:p.id+'-relay',kind:'relay'});
 const site={id:'patrol-'+world,boxes,doors:[],portals:[],ground,bounds:{minX:-R,maxX:R,minZ:-R,maxZ:R}};
 const nearest=(p,list=pads)=>list.reduce((q,b)=>!q||distance(b,p)<distance(q,p)?b:q,null);
 const surface=p=>p.y>CARRIER.y-6&&nested&&planar(p,CARRIER)<33?CARRIER.y:ground(p.x,p.z);
 const canLand=p=>landPads.some(q=>planar(p,q)<12)||landed&&Math.abs(ground(p.x,p.z))<.03&&
  [-18,-11,0,11,18].every(x=>[-12,0,12,23].every(z=>{const t=at(p,x,0,z);return Math.abs(ground(t.x,t.z))<.012&&!obstruction(boxes,t,4,8);}));
 return {world,env,air,space,ocean,rail,shaft,depth,nested,R,site,pads,landPads,boxes,hills,rocks,probes,ground,wet,nearest,surface,canLand,
  byId:id=>pads.find(p=>p.id===id)??null,
  stage:(pad=pads[0])=>at(pad,0,.014925,STAGE),isHome:p=>nested&&planar(p,CARRIER)<28&&Math.abs(p.y-CARRIER.y)<9};
}
