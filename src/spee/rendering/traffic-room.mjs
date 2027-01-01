// The same local measurements drive walk clearance, consoles and the hatch.
import {ORBITAL_GALLERIES} from '../game/orbital-walk.mjs';
import {trafficWord} from '../game/orbital-labels.mjs';
import {batchRigid} from './primitive-batch.mjs';

export function makeTrafficRoom(T,q,lang){
 const wreck=q.kind==='wreck',plan=ORBITAL_GALLERIES[q.id];
 const group=new T.Group();group.name='gallery-'+q.kind;
 const W=plan.width,D=plan.length,H=plan.height,pi=Math.PI;
 const wall=wreck?0x433e38:0x677374,deck=0x202426,trim=0x333b3d;
 const safety=wreck?0xb96831:0xb78d46,led=wreck?0xff9358:0xbfffea;
 const green=0x74ffce,amber=0xffc15e;
 const bank=new T.Group();group.add(bank);
 const materials=new Map(),unit=new T.BoxGeometry(1,1,1);
 // Green/amber materials can be detached at disposal time.
 group.userData.owned=new Set();
 function tube(path,r,c,parent=bank){
  const rail=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const mesh=new T.Mesh(new T.TubeGeometry(rail,18,r,6,false),material(c,false));
  parent.add(mesh);return mesh;
 }
 function material(color,light){
  const k=color+(light?0x1000000:0);
  if(!materials.has(k))materials.set(k,light?new T.MeshBasicMaterial({color,toneMapped:false}):
   new T.MeshStandardMaterial({color,metalness:.22,roughness:.65,emissive:color,emissiveIntensity:.24}));
  group.userData.owned.add(materials.get(k));
  return materials.get(k);
 }
 function box(x,y,z,w,h,d,c,lit=false,parent=bank){
  const o=new T.Mesh(unit,material(c,lit));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 function sign(title,index,x,y,z,width,height,ry=pi,urgent=false){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=Math.round(768*height/width);
  const c=canvas.getContext('2d');if(!c)return;
  const h=canvas.height,color=urgent?'#f8ba6b':'#9ee3d7';
  c.fillStyle='#111f22';c.fillRect(0,0,768,h);c.fillStyle=color;c.fillRect(0,0,11,h);c.fillRect(0,0,768,4);
  c.fillStyle=color;c.font='bold '+Math.floor(h*.22)+'px monospace';c.textBaseline='middle';
  c.fillText(index,32,h*.24,690);
  c.fillStyle='#ecf2e6';c.font='bold '+Math.floor(h*.38)+'px sans-serif';c.fillText(title.toUpperCase(),29,h*.68,699);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  mesh.name='orbital-decal';mesh.rotation.y=ry;mesh.position.set(x,y,z);bank.add(mesh);
 }
 const fr=lang!=='en',l=(a,b)=>fr?a:b;
 box(0,-.12,D/2,W+.18,.24,D,deck);box(0,H+.1,D/2,W+.24,.2,D,trim);
 for(let i=0;i<Math.ceil(D);i++){
  const z=i+.49;
  box(0,.015,z,1.9,.026,.96,i%2?0x474e50:0x404649);
  for(const s of [-1,1]){
   const window=!wreck&&s<0&&i>=3&&i<=6;
   if(window){
    box(s*(W/2+.11),.47,z,.26,.94,1,wall);
    box(s*(W/2+.11),(H+2.55)/2,z,.26,H-2.55,1,wall);
    for(const y of [.96,2.54])box(s*(W/2+1.01),y,z,2.4,.11,1.001,trim);
    if(i===3||i===6)box(s*(W/2+1.01),1.76,z+(i===3?-.46:.46),2.4,1.59,.1,trim);
    box(s*(W/2-.06),.96,z,.27,.12,1,wall);
    box(s*(W/2-.05),2.55,z,.16,.08,.96,safety);
   }else{
    box(s*(W/2+.1),H/2,z,.2,H,1.003,wall);
    box(s*(W/2-.022),1.2,z,.045,2.1,.94,i%2?0x465152:0x41494b);
   }
   box(s*1.03,.024,z,.056,.055,.99,safety);
   box(s*1.19,.018,z,.2,.04,.96,trim);
   for(let j=0;j<4;j++)box(s*1.19,.042,z+(j-1.5)*.24,.185,.021,.036,deck);
   box(s*(W/2-.03),.36,z,.14,.26,.99,trim);
   box(s*(W/2-.1),.6,z,.11,.08,.97,safety);
   box(s*(W/2-.12),H-.43,z,.17,.13,.98,i%6===1?safety:deck);
   if(i%2===0){
    box(s*(W/2-.13),H*.5,z-.43,.23,H,.18,trim);
    box(s*(W/2-.4),H-.42,z-.42,.23,1,.19,trim).rotation.z=-s*pi*.26;
    box(s*.81,H-.14,z,.27,.15,1.82,deck);
    if(!wreck||i%4)box(s*.81,H-.22,z,.13,.045,1.55,led,true);
    box(s*(W/2-.19),.23,z,.012,.075,.36,led,true);
   }
  }
  if(i%2===0)box(0,H-.07,z-.42,W,.14,.23,deck);
 }
 for(const s of [-1,1]){
  box(s*1.45,1.3,1,.41,2.6,2.01,trim);
  box(s*1.44,.87,2.02,.37,.09,.04,led,true);
  box(s*(W/2+1.22)/2,H/2,plan.hatch,W/2-1.22,H,.45,trim);
  for(const f of [-1,1]){
   const z=plan.hatch+f*.23;
   box(s*1.29,1.32,z,.15,2.65,.071,safety);
   box(s*1.4,1.65,z,.045,1.5,.087,led,true);
  }
  for(const z of [.16,D-.18]){
   box(s*1.15,1.24,z,.19,2.48,.21,safety);
   box(s*.99,1.24,z,.06,2.5,.2,trim);
  }
 }
 box(0,H/2,.04,W+.01,H,.12,wall);box(0,H/2,D,W+.04,H,.22,wall);
 box(0,H-.25,.04,W,.54,.12,deck);
 box(0,1.15,.12,1.84,2.33,.12,deck);box(0,1.15,.19,1.7,2.18,.06,trim);
 box(0,1.15,.23,.036,2.2,.02,safety);box(0,2.38,.22,1.9,.09,.04,green,true);
 sign(l('SAS · NAVETTE','SHUTTLE LOCK'),q.code,0,1.58,.26,1.49,.46,0);
 box(0,H-(H-2.6)*.5,plan.hatch,2.6,H-2.6,.45,trim);
 box(0,2.5,plan.hatch,2.46,.11,.52,led,true);
 const doors=[-1,1].map(s=>{
  const panel=new T.Group();group.add(panel);
  box(0,1.24,0,1.221,2.5,.23,wall,false,panel);
  for(const z of [-1,1]){
   box(0,1.18,z*.126,.99,1.91,.068,trim,false,panel);
   box(-s*.45,1.32,z*.17,.08,2.33,.034,deck,false,panel);
   box(-s*.35,1.24,z*.17,.078,2.09,.032,safety,false,panel);
   for(let j=0;j<5;j++)box(.1*s,.55+j*.293,z*.171,.55,.13,.035,0x423e38,false,panel).rotation.z=s*.32;
   box(0,.15,z*.14,1.18,.19,.04,deck,false,panel);
  }
  batchRigid(T,panel);panel.position.z=plan.hatch;return panel;
 });
 const title=wreck?l('Pont isolé','Isolated deck'):l('Maintenance','Maintenance');
 sign(title,q.code+'   /   02',0,2.77,plan.hatch-.261,2.3,.4,pi,wreck);
 sign(fr?q.fr:q.en,q.code+'   /   03',0,2.42,D-.14,2.3,.52);
 const stations=[];
 const pilotLight=new T.PointLight(wreck?0xff814b:0x8febff,20,7.4,2);
 pilotLight.position.set(0,H-.6,4.76);group.add(pilotLight);
 const readingLight=new T.PointLight(wreck?0xff6239:0xe9f9ff,15,8.35,2);
 readingLight.position.set(0,H-.84,wreck?10.06:13.6);group.add(readingLight);
 for(const side of [-1,1]){
  const x=side*1.03;
  for(let i=0;i<5;i++){
   const h=i*.17+.31;
   box(x,h,plan.hatch-.315,.21,.048,.045,trim).rotation.z=side*.51;
  }
  for(let z=2.58;z<D-1;z+=2.87)for(let k=0;k<2;k++){
   const a=side*(W/2-.32-k*.185);
   box(a,H-.32,z,.161,.12,2.66,k?safety:deck);
   box(a,H-.315,z-.74,.2,.17,.12,wall);
   box(a,H-.315,z+.74,.2,.17,.12,wall);
  }
 }
 if(!wreck){
  for(const side of [-1,1])tube([[side*1.94,.97,2.08],[side*2.15,1.77,2.52],[side*2.22,1.95,2.92],
   [side*2.29,1.9,3.54],[side*2.26,1.01,4.1]],.045,0x99a9a7);
  for(let i=0;i<3;i++){
   box(-2.51,.91+i*.49,15.21,1.2,.46,1.81,0x51604c);
   box(-1.89,.91+i*.49,15.21,.06,.12,1.79,deck);
   box(-1.845,.91+i*.49,15.21,.03,.075,.36,safety);
  }
 }

 for(const [i,t] of plan.fixtures.entries()){
  const a=Math.sign(t.x),f=a?-a*pi/2:pi;
  const x=t.x-a*(t.width/2+.025),z=a?t.z:t.z-t.depth/2-.025;
  box(t.x,.73,t.z,t.width,1.46,t.depth,deck);
  box(t.x,1.54,t.z,t.width*.98,1.19,t.depth*.98,trim);
  box(t.x,.41,t.z,t.width*1.012,.12,t.depth*1.012,safety);
  box(t.x,1.89,t.z,t.width*1.009,.095,t.depth*1.01,wall);
  const width=Math.min(1.75,(a?t.depth:t.width)-.14);
  sign(trafficWord(t.id,fr),'0'+(i+1)+'   /   '+q.code,x,1.58,z,width,.44,f,wreck);
  const lamp=box(x,1.17,z,.18,.082,.08,amber,true,group);lamp.rotation.y=f;
  const panel=box(x,.8,z,width*.72,.29,.12,wall);panel.rotation.y=f;
  for(let k=0;k<5;k++){
   const off=-width*.25+k*width*.125;
   const o=box(x+off*Math.cos(f)+Math.sin(f)*.09,.84,z-off*Math.sin(f)+Math.cos(f)*.09,
    .058,k===2?.138:.09,.058,k===2?led:safety,k===2);
   o.rotation.y=f;
  }
  const track=new T.Group();track.rotation.y=f;track.position.set(x,1.09,z);group.add(track);
  const ledStrip=box(0,0,0,width*.76,.05,.024,green,true,track);
  box(0,-.013,-.012,width*.82,.087,.015,deck,false,track);
  if(t.id==='fuel'||t.id==='patch'){
   for(const side of [-1,1]){
    const base=a>0?-1:1;
    const at=z+side*width*.53;
    tube([[x,.95,at],[x+base*.055,.64,at],[x+base*.15,.28,at-side*.12],
     [x+base*.15,.34,at-side*.31],[x+base*.086,.65,at-side*.29]],.036,deck);
    box(x,.98,at,.21,.16,.15,safety);
   }
  }
  if(t.id==='breaker'){
   box(x,1.22,z+.45,.098,.22,.115,0xaf3321);
   box(x+.065,1.22,z+.45,.044,.065,.09,led,true);
  }
  stations.push({lamp,id:t.id,ledStrip,width});
 }
 if(wreck){
  // Crumpled panels, insulated conduits and an emergency strip lead to
  // the recorder. Nothing decorative enters the circulation capsule.
  for(let j=0;j<3;j++){
   const a=-1.05+j*.24,z=2.1+j*.41;
   tube([[a,H-.18,z],[a-.32,2.52,z+1.2],[a-.49,2.27,z+1.8],
    [a-.48,2.41,z+2.08],[a-.3,H-.1,z+2.57]],.035,j===1?safety:deck);
  }
  for(let i=0;i<15;i++){
   const z=2+i*.81;
   box(W/2-.11,H-.74,z,.13,.83,.4,i%3?safety:wall).rotation.z=.15*Math.sin(i);
   box(-W/2+.13,1.1,z,.1,.049,.76,0xb6492e);
   box(-W/2+.08,2.14,z,.11,.061,.67,0x522d1d);
  }
 }
 batchRigid(T,bank);
 function update(w,t){
  for(const [i,d] of doors.entries())d.position.x=(i?1:-1)*(w.open?1.87:.61);
  if(wreck){
   pilotLight.color.setHex(w.open?0xffdaae:0xff6026);
   pilotLight.intensity=w.open?12:18+7*Math.sin(t*5);
   readingLight.color.setHex(w.known.includes('seal')?0xceffee:0xff7546);
  }
  for(const {lamp,id,ledStrip,width} of stations){
   const ratio=id==='fuel'?w.fuel:id==='patch'?w.hull:w.known.includes(id)?1:.06;
   ledStrip.scale.x=.76*width*Math.max(.015,ratio);ledStrip.position.x=.38*width*(ratio-1);
   ledStrip.material=material(ratio>.8?green:amber,true);
   const ready=w.known.includes(id);
   lamp.material=material(ready?green:amber,true);lamp.visible=ready||Math.sin(t*5)>-.7;
  }
 }
 return {group,update};
}
