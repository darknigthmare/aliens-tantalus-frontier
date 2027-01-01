// V196 — Inside the M577: driver's slit and the command bay with its helmet cameras and life signs. Vehicle frame, +Z forward.
import {initFigures,mat} from './figures.mjs';
import {helmetFeed,helmetLink,captureHelmetFeed,HELMET_VIDEO_FRAGMENT} from './camera-view.mjs';
import {CREW} from '../game/crew.mjs';
import {APC_CONSOLE_SHIFT} from '../game/patrol-surface.mjs';
import {createApcDashboard,sideDoor} from './apc-dashboard.mjs';
import {cabinEquipment} from './apc-cabin.mjs';
import {drawPostScreen,updateHelmetText,postHardware,postPicker} from './apc-command-display.mjs';
export const SEATS=Object.freeze({drive:{eye:[.3,1.72,1.72],yaw:0,range:1.15},command:{eye:[.02,1.5,-.55],yaw:-Math.PI/2,range:1.5}});
export function buildInterior(T,{renderer=null,scene=null,quality=1,transmitter=()=>null,withCameraLighting=null,station=false,kitCount=2}={}){
 initFigures(T);const g=new T.Group(),own=[],keep=o=>{own.push(o);return o;};
 const plain=(c,ro,me)=>keep(new T.MeshStandardMaterial({color:c,roughness:ro,metalness:me})),hull=plain(0x59614f,.72,.2),dark=plain(0x2a2e2c,.62,.3),pad=plain(0x24211d,.95,0),steel=mat('steel',0x6c7375,{rough:.4,metal:.7}),yl=mat('pyl',0xb08a2c,{rough:.6,metal:.25});
 const add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(keep(geo),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;},B=(w,h,d,m,x,y,z,rx,ry,rz)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz),C=(r,h,m,x,y,z,rx,ry,rz)=>add(new T.CylinderGeometry(r,r,h,14),m,x,y,z,rx,ry,rz);
 // Shell.
 B(2.6,.08,6.2,dark,0,.52,-.3);B(2.6,.08,6.2,hull,0,2.12,-.3);for(const s of [-1,1]){
  if(station&&s<0){
   B(.08,1.7,2.98,hull,-1.28,1.32,-1.91);
   B(.08,1.7,1.94,hull,-1.28,1.32,1.83);
   B(.08,.2,1.28,dark,-1.28,2.02,.22);
  }else B(.08,1.7,6.2,hull,s*1.28,1.32,-.3);
  B(.34,.08,6.2,hull,s*1.14,2.0,-.3,0,0,s*.75);
 }
 const leaf=station?sideDoor(T,{B,C,g,hull,dark,steel,pad,yl}):null;
 B(2.6,1.7,.08,dark,0,1.32,-3.4);for(let i=0;i<7;i++)for(const s of [-1,1]){if(!station||s>0||i!==3&&i!==4)B(.07,1.6,.09,dark,s*1.22,1.32,-3+i*.92);B(2.4,.07,.09,dark,0,2.07,-3+i*.92);}
 for(const s of [-1,1]){C(.025,6,steel,s*.8,2.03,-.3,Math.PI/2);C(.016,6,yl,s*.87,2.04,-.3,Math.PI/2);}
 // Front bulkhead: one armoured slit, shutter raised above it.
 const z=2.42;B(2.6,1.02,.12,hull,0,1.03,z);B(2.6,.24,.12,hull,0,2.0,z);B(1.0,.36,.12,hull,-.8,1.72,z);B(.42,.36,.12,hull,1.09,1.72,z);
 B(1.24,.05,.2,pad,.29,1.53,z-.08);B(1.24,.05,.2,pad,.29,1.91,z-.08);for(const x of [-.32,.9])B(.05,.42,.2,pad,x,1.72,z-.08);B(1.18,.2,.04,steel,.29,2.0,z+.1,-.9);for(const x of [-.2,.78])C(.018,.24,steel,x,1.98,z-.05,.9);
 // Dashboard, yoke and side console.
 B(1.5,.09,.42,dark,.29,1.3,z-.3,-.18);B(1.5,.34,.06,dark,.29,1.13,z-.46,-.42);B(.3,.5,1.3,dark,1.05,1.0,1.75);B(.28,.03,1.28,hull,1.05,1.27,1.75);C(.035,.42,dark,.3,1.16,z-.66,1.05);const yoke=new T.Group();yoke.position.set(.3,1.29,z-.62);yoke.rotation.x=-.45;g.add(yoke);
 for(const s of [-1,1]){const h=new T.Mesh(keep(new T.CapsuleGeometry(.021,.13,5,12)),pad);h.position.set(s*.15,.03,0);h.rotation.z=s*-.25;yoke.add(h);}const yb=new T.Mesh(keep(new T.BoxGeometry(.3,.045,.05)),dark);yb.position.y=-.03;yoke.add(yb);
 for(let i=0;i<4;i++){C(.012,.09,steel,1.0,1.33,1.35+i*.13,.25);add(new T.SphereGeometry(.02,12,8),i%2?yl:pad,1.0,1.38,1.36+i*.13);}
 if(station){
  yoke.name='apc-steering-yoke';yoke.position.set(.3,1.325,1.926);yoke.rotation.x=.15;
  for(const a of [-1,1]){
   const grip=new T.Mesh(keep(new T.CapsuleGeometry(.024,.135,6,14)),pad);
   grip.position.set(a*.144,.09,0);grip.rotation.z=a*-.16;yoke.add(grip);
   const button=new T.Mesh(keep(new T.BoxGeometry(.034,.012,.03)),a>0?yl:steel);
   button.position.set(a*.157,.181,0);yoke.add(button);
  }
  const cross=new T.Mesh(keep(new T.BoxGeometry(.27,.036,.044)),pad);cross.position.set(0,.098,0);yoke.add(cross);
 }
 // Driver's seat, behind the eye when looking ahead.
 B(.52,.12,.5,pad,.3,.95,1.5);B(.5,.72,.12,pad,.3,1.3,1.18,-.12);
 // Command bay against the right-hand wall.
 const commandStart=g.children.length;
 B(.5,.07,2.1,dark,-.98,1.12,-.55);B(.2,1.0,2.2,dark,-1.16,1.6,-.55);for(let i=0;i<22;i++)B(.022,.012,.022,mat(i%4?'ck1':'ck2',0x050505,{emissive:i%4?0xffb64a:0xff4a2a,glow:1.6}),-.86,1.165,-1.35+i*.075);for(let k=0;k<3;k++)for(let i=0;i<16;i++)B(.03,.014,.036,pad,-.95-k*.045,1.163,-.95+i*.05);
 B(.4,.1,.46,pad,.05,.98,-.55);
 const face=(w,h,x,y,zz,ry,px=256)=>{const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;const m=keep(new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.1,roughness:.3}));const screen=add(new T.PlaneGeometry(w,h),m,x,y,zz,0,ry,0);return{c,q:c.getContext('2d'),t,screen};};
 // Four helmet feeds: real views of the scene from each marine's head.
 const feeds=[0,1,2,3].map(i=>{const y=1.735-(i>>1)*.31,zz=.02-(i%2)*.44,rt=renderer?keep(new T.WebGLRenderTarget(quality>.5?320:192,quality>.5?240:144,{type:T.HalfFloatType})):null,c=document.createElement('canvas');c.width=256;c.height=192;const words=keep(new T.CanvasTexture(c));words.colorSpace=T.SRGBColorSpace;
  const m=keep(new T.ShaderMaterial({uniforms:{feed:{value:rt?.texture??words},words:{value:words},mode:{value:1},strength:{value:1},time:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:HELMET_VIDEO_FRAGMENT}));
  B(.03,.31,.44,dark,-1.05,y,zz);const screen=add(new T.PlaneGeometry(.36,.27),m,-1.032,y,zz,0,Math.PI/2);screen.name='apc-helmet-screen-'+i;return{rt,m,c,screen,q:c.getContext('2d'),words,live:false,retryAt:0,key:''};});
 const bio=face(.58,.58,-1.035,1.58,-.96,Math.PI/2,420);B(.03,.64,.64,dark,-1.055,1.58,-.96);const names=face(.86,.045,-1.03,1.245,-.2,Math.PI/2,760);
 const lamps=station?postHardware(T,{B,C,keep,plain}):null;
 if(station)for(const item of g.children.slice(commandStart))item.position.z+=APC_CONSOLE_SHIFT;
 const map=face(.24,.21,-.06,station?1.472:1.45,z-.24,Math.PI,station?320:256),gauge=face(.3,.13,.42,1.425,z-.23,Math.PI,station?360:256);
 const cabin=station?cabinEquipment(T,{B,C,g,face,keep,plain,pad,hull,dark,steel,yl,kitCount}):null;
 const dash=station?createApcDashboard(T,{face,B,add,plain,keep,map,gauge,renderer,scene,quality,g,withCameraLighting}):null;
 const l1=new T.PointLight(0xffa070,3.2,4,1.5);l1.position.set(.3,1.95,1);const l2=new T.PointLight(0xb8dcff,3.4,3.4,1.5);l2.position.set(-.6,1.6,station?-.6+APC_CONSOLE_SHIFT:-.6);g.add(l1,l2);g.traverse(o=>{o.castShadow=false;});
 for(let i=0;i<9;i++)B(.02,.014,.02,mat(i%3?'ck1':'ck2',0x050505,{emissive:i%3?0xffb64a:0xff4a2a,glow:1.6}),.68+i*.04,1.37,z-.26);
 const cam=new T.PerspectiveCamera(66,4/3,.12,160);cam.layers.enable(2);let tick=0,turnOf=0,clock=0,drawn=-1,priority=false;
 const nameOf=m=>(CREW[m.id]?.name??m.name??m.id).split(' ').at(-1).toUpperCase();
 function screens(op){
  if(!op.post){
  const {q,c,t}=bio,W=c.width,H=c.height,n=Math.max(1,op.mates.length);q.fillStyle='#020605';q.fillRect(0,0,W,H);
  op.mates.slice(0,4).forEach((m,i)=>{const h=H/Math.max(3,Math.min(4,n)),y=i*h,alive=!m.down,col=!alive?'#ff4a35':m.hp<45?'#ffb64a':'#7dffb8';q.fillStyle=col;q.font='bold 24px monospace';q.fillText(nameOf(m),10,y+26);q.textAlign='right';q.fillText(alive?String(Math.max(0,Math.round(m.hp))):'—',W-10,y+26);q.textAlign='left';q.strokeStyle=col;q.lineWidth=2.5;
   if(!alive){q.font='18px monospace';q.fillText('NO DATA',10,y+h*.68);return;}
   const rate=alive?1.1+(100-m.hp)/70+(m.firing>0?.6:0):0;for(const [k,oy] of [[0,.55],[1,.82]]){q.beginPath();for(let x=0;x<=W;x+=4){const p=(x/W*3+clock*rate+i*.37+k*.2)%1,v=!alive?0:k?Math.sin(p*40+i)*.16+Math.sin(p*17)*.12:p<.05?-.25:p<.09?1:p<.13?-.4:p<.3?.12*Math.sin((p-.13)*18):0;q.lineTo(x,y+h*oy-v*h*.2);}q.stroke();}q.fillStyle='#16302a';q.fillRect(0,y+h-2,W,2);});t.needsUpdate=true;
  {const {q,c,t}=names;q.fillStyle='#070a09';q.fillRect(0,0,c.width,c.height);q.fillStyle='#d8b45a';q.font='bold 24px monospace';op.mates.slice(0,4).forEach((m,i)=>q.fillText(`${i+1} ${nameOf(m)}`,6+i*c.width/4,c.height*.72));t.needsUpdate=true;}
  {const {q,c,t}=map,v=op.vehicle,k=c.width/70,X=x=>c.width/2-(x-v.x)*k,Y=zz=>c.height/2-(zz-v.z)*k;q.fillStyle='#020905';q.fillRect(0,0,c.width,c.height);q.fillStyle='#1d4a35';for(const b of op.site.boxes){if(b.mat==='bound')continue;q.fillRect(X(b.max[0]),Y(b.max[2]),(b.max[0]-b.min[0])*k,(b.max[2]-b.min[2])*k);}const dot=(o,s,f)=>{q.fillStyle=f;q.fillRect(X(o.x)-s/2,Y(o.z)-s/2,s,s);};
   // The tactical plan receives squad positions, not omniscient enemy coordinates.
   for(const m of op.mates)if(!m.aboard)dot(m,7,'#7dffb8');const p=op.target;if(p)dot(p,10,'#ffd25a');q.strokeStyle='#d8ffe8';q.lineWidth=3;q.beginPath();q.moveTo(X(v.x),Y(v.z));q.lineTo(X(v.x+Math.sin(v.yaw)*6),Y(v.z+Math.cos(v.yaw)*6));q.stroke();t.needsUpdate=true;}
  }else drawPostScreen({bio,names,map},op);
  {const {q,c,t}=gauge,v=op.vehicle;q.fillStyle='#050403';q.fillRect(0,0,c.width,c.height);q.fillStyle='#ffb64a';q.font='bold 58px monospace';q.fillText(String(Math.round(Math.abs(v.speed)*3.6)).padStart(3,'0'),12,72);q.font='18px monospace';q.fillText('KM/H',128,70);q.fillStyle=v.hp<90?'#ff4a35':'#7dffb8';q.fillRect(12,86,(c.width-24)*Math.max(0,v.hp/300),12);t.needsUpdate=true;}
 }
 cam.name='apc-helmet-optics';
 return {group:g,feeds,dash,leaf,cabin,pick:station?postPicker(T,feeds,bio):null,
  update(dt,op,seat,hide=[]){
   clock+=dt;const v=op.vehicle;g.position.set(v.x,op.site.ground(v.x,v.z),v.z);g.rotation.y=v.yaw;yoke.rotation.z+=((v.steer??0)*-.5-yoke.rotation.z)*Math.min(1,dt*6);
   if(station){g.position.y=v.y;g.rotation.set(v.pitch,v.yaw,v.roll,'YXZ');lamps(op.post);leaf.position.z=-v.door*1.3;}
   if(clock-drawn>.09||drawn<0){drawn=clock;screens(op);dash?.update(op,hide,clock,op.atWheel);cabin?.update(op.drive,op.lang);}
   feeds.forEach((f,i)=>{
    const source=helmetFeed(op,i),radio=op.post?.crew[i]?.radio;
    const strength=op.post?(radio?.video?radio.strength:0):helmetLink(op,i,{x:v.x,y:op.site.ground(v.x,v.z)+1.6,z:v.z}).strength;
    f.m.uniforms.time.value=clock%100;f.m.uniforms.strength.value=strength;
    if(!source||strength<=.04||station&&seat!=='command')f.live=false;
    f.m.uniforms.mode.value=f.live?2:1;
    if(op.post){updateHelmetText(f,op,i);return;}
    const key=(source?.name??'')+'|'+Math.floor(op.time??clock)+'|'+Boolean(source);if(key!==f.key){f.key=key;f.q.clearRect(0,0,256,192);f.q.fillStyle='#cee3db';f.q.font='bold 12px monospace';f.q.fillText((source?.name??'NO SIGNAL').toUpperCase().slice(0,22),8,16);f.q.textAlign='right';const secs=Math.floor(op.time??clock);f.q.fillText(`${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`,248,184);f.q.textAlign='left';f.words.needsUpdate=true;}
   });
   const interval=op.post?(quality>.5?1:3):(quality>.5?3:8);
   if(seat!=='command'||!renderer||!scene||tick++%interval)return;
   // At most one extra scene pass. Alternate the selected helmet and the queue
   // so zoom never starves the other three live channels.
   const pick=op.post?.index??-1,prefer=pick>=0&&(priority=!priority);
   for(let k=0;k<4;k++){
    const i=((prefer?pick:turnOf)+k)%4,q=helmetFeed(op,i),f=feeds[i];
    if(!q||clock<f.retryAt||f.m.uniforms.strength.value<=.04)continue;
    if(!prefer||k)turnOf=i+1;
    cam.position.set(...q.position);cam.lookAt(...q.target);cam.updateMatrixWorld(true);
    try{captureHelmetFeed(T,renderer,scene,cam,f.rt,[g,...hide.filter(o=>!o.userData.outside),transmitter(q.id)],hide.filter(o=>o.userData.outside),withCameraLighting);f.live=true;f.m.uniforms.mode.value=2;if(op.post)updateHelmetText(f,op,i);}catch{f.live=false;f.retryAt=clock+.5;f.m.uniforms.mode.value=1;}break;
   }
  },
  dispose(){for(const o of own)o.dispose?.();}
 };
}
