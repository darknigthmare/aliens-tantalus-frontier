// Floor paint and a recessed gate display. Every segment is lit by
// the same arrival and boarding clocks that authorize a real extraction.
import {BOARD_SECONDS} from '../game/dispatch-incursion.mjs';
const ink=0x25312e,dim=0x566962,accent=0xe6b055,pass=0x71d2a4,red=0xe66a49,idle=0x8ba9ae;
const segments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg'];
const bars={a:[0,1,1.02,.16],g:[0,0,1.02,.16],d:[0,-1,1.02,.16],b:[.56,.5,.16,.9],
 c:[.56,-.5,.16,.9],e:[-.56,-.5,.16,.9],f:[-.56,.5,.16,.9]};
export function createDispatchGuidance(T,{root,keep,boxG,op}){
 if(!op?.mission?.dispatch)return null;
 const {lz}=op.mission.dispatch,{exit,points,rooms}=op.site;
 const blocks=[],rgb=[],tmp=new T.Object3D();
 function part(color,x,y,z,w,h,d,yaw=0){
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,0);tmp.scale.set(w,h,d);tmp.updateMatrix();
  blocks.push(tmp.matrix.clone());rgb.push(color);return blocks.length-1;
 }
 const markers=[];
 for(const point of points){
  const room=rooms.find(q=>q.id===point.room);
  const a=op.devices.find(v=>v.index===point.sector-1)?.yaw??Math.atan2(room.x-point.x,room.z-point.z);
  const parts=[],c=Math.cos(a),s=Math.sin(a);
  const mark=(x,z,w,d)=>parts.push(part(dim,point.x+c*x+s*z,.021,point.z-s*x+c*z,w,.008,d,a));
  for(const key of segments[point.sector]){
   const [x,y,w,h]=bars[key];mark(.26*x,.86-.26*y,.26*w,.26*h);
  }
  for(const flip of [-1,1]){
   mark(.45*flip,.82,.039,.92);mark(.362*flip,1.26,.205,.048);
  }
  markers.push(parts);
 }
 const ring=[],halo=[];
 for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2,x=Math.sin(a),z=Math.cos(a);
  ring.push(part(dim,exit.x+x*1.86,.018,exit.z+z*1.86,.27,.008,i%4?.075:.16,a));
  if(i%2===0)halo.push(part(ink,exit.x+x*2.08,.015,exit.z+z*2.08,.17,.008,.035,a));
 }
 const z=-4.53,y=1.93;
 part(ink,0,y,z,2.52,.72,.125);
 for(const sign of [-1,1]){
  part(dim,0,y+.34*sign,z+.072,2.51,.035,.082);
  for(const dx of [-1.17,1.17])part(dim,dx,y+.25*sign,z+.082,.035,.035,.03);
 }
 const display=(x,ch)=>{
  const ids={};for(const [key,[a,b,w,h]] of Object.entries(bars)){
   const active=(segments[Number(ch)]??{Q:'abcfg',Z:'abged',L:'fed','-':'g'}[ch]??'').includes(key);
   if(active||ch===null)ids[key]=part(active?idle:ink,x+a*.193,y+b*.193,z+.076,w*.193,h*.193,.018);
  }
  return ids;
 };
 [...lz].forEach((ch,i)=>display(-.94+i*.333,ch));
 const timer=[.408,.715,1.022].map(x=>display(x,null));
 const mesh=keep(new T.InstancedMesh(boxG,keep(new T.MeshBasicMaterial({toneMapped:false})),blocks.length));
 mesh.name='dispatch-guidance';mesh.userData.lz=lz;
 const tint=new T.Color(),paint=(i,k)=>mesh.setColorAt(i,tint.setHex(k));
 blocks.forEach((m,i)=>{mesh.setMatrixAt(i,m);paint(i,rgb[i]);});
 mesh.instanceColor.setUsage(T.DynamicDrawUsage);mesh.computeBoundingSphere();root.add(mesh);
 let signature='';
 function update(){
  const q=op.dispatch,waiting=q.phase==='complex_exploration',incoming=q.eta>0,blocked=q.blocked;
  const seconds=Math.ceil(incoming?q.eta:q.remaining);
  const progress=q.boarding>0?Math.ceil(32*q.boarding/BOARD_SECONDS):0;
  const key=[q.phase,q.sectors,seconds,progress,blocked,incoming,q.lock>0].join();
  if(signature===key)return;
  signature=key;
  markers.forEach((ids,i)=>{
   const color=i<q.sectors?pass:waiting&&i===q.sectors?q.lock>0?red:accent:dim;
   for(const id of ids)paint(id,color);
  });
  const lamp=waiting?idle:blocked||q.remaining<=15?red:incoming?accent:pass;
  const shown=waiting?'---':String(seconds).padStart(3,'0');
  timer.forEach((digit,n)=>{
   const shape=shown[n]==='-'?'g':segments[Number(shown[n])];
   for(const [name,id] of Object.entries(digit))paint(id,shape.includes(name)?lamp:ink);
  });
  ring.forEach((id,i)=>paint(id,progress?i<progress?pass:dim:lamp));
  halo.forEach(id=>paint(id,waiting?ink:lamp));
  mesh.instanceColor.needsUpdate=true;
 }
 update();
 return {update,mesh};
}
