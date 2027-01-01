// Wheel marks follow the original height sampler. Spaced retroreflective
// edge markers make a bend or a turnout legible beyond the headlights.
import {TRACK_LENGTH} from '../game/planet-overland.mjs';

export function serviceView(K,parent,site){
 const {land,state:s}=site,{track}=land;
 if(!track)return ()=>{};
 const {T,keep,node}=K,root=node(parent,'ophir-service-track');
 const pose=new T.Object3D(),color=new T.Color(),cube=keep(new T.BoxGeometry());
 function pool(material,capacity,label){
  const g=keep(new T.InstancedMesh(cube,keep(material),capacity));
  g.count=0;g.name=label;g.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(g);return g;
 }
 const rubber=pool(new T.MeshStandardMaterial({color:0x382f28,roughness:.93,transparent:true,opacity:.27,
  polygonOffset:true,polygonOffsetFactor:-1,depthWrite:false}),360,'wheel-grooves');
 const slats=pool(new T.MeshStandardMaterial({color:0x443f34,roughness:.72}),76,'guide-posts');
 const tape=pool(new T.MeshBasicMaterial({toneMapped:false}),152,'road-reflectors');
 function put(batch,x,y,z,w,h,d,yaw=0,pitch=0,tint=undefined){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,yaw,0,'YXZ');pose.updateMatrix();
  if(tint!==undefined)batch.setColorAt(batch.count,color.setHex(tint));
  batch.setMatrixAt(batch.count++,pose.matrix);
 }
 let stamp=-1,previous=Infinity;
 return ()=>{
  const p=s.role==='ship'?s.main:s.role==='apc'?s.apc:site.field.player;
  const place=track.relative(land.current.lift(p));
  root.visible=Math.abs(place.x)<300&&place.d> -356&&place.d<TRACK_LENGTH+356;
  if(!root.visible)return;
  if(stamp===s.traverse.shift&&Math.abs(place.d-previous)<18)return;
  previous=Math.round(place.d/12)*12;stamp=s.traverse.shift;
  rubber.count=slats.count=tape.count=0;
  for(const sign of [-1,1]){
   let a=null;
   for(let d=Math.max(0,previous-183);d<=Math.min(TRACK_LENGTH,previous+183);d+=2.4){
    const b=track.point(d,sign*1.22);
    if(a){
     const x=b.x-a.x,z=b.z-a.z,y=b.y-a.y;
     put(rubber,(a.x+b.x)*.5,(a.y+b.y)*.5+.011,(a.z+b.z)*.5,.51,.012,Math.hypot(x,y,z)+.01,
      Math.atan2(x,z),-Math.atan2(y,Math.hypot(x,z)));
    }
    a=b;
   }
   for(let d=Math.max(0,Math.ceil((previous-414)/25)*25);d<=Math.min(TRACK_LENGTH,previous+414);d+=25){
    if(track.shoulder(d)<24)continue;
    const q=track.point(d,sign*4.67);
    if(Math.hypot(q.x-s.main.x,q.z-s.main.z)<20)continue;
    put(slats,q.x,q.y+.48,q.z,.107,.99,.107);
    put(tape,q.x,q.y+.88,q.z,.127,.144,.127,0,0,sign===1?0x9debd6:0xffae38);
    if(d%100===0)put(tape,q.x,q.y+.652,q.z,.127,.081,.127,0,0,0xeee7d3);
   }
  }
  for(const a of [rubber,slats,tape]){
   a.instanceMatrix.needsUpdate=true;
   if(a.instanceColor)a.instanceColor.needsUpdate=true;
   a.computeBoundingSphere();
  }
 };
}
