// Socket frames are local to the weapon before pose or hand IK. The support
// surface is sampled on the original mesh, never on a previously fitted part.
import {moduleById} from '../core/armory.mjs';
import {MOUNT_STAMPS,applyStencil} from './arm-stencil.mjs';

const rails=new WeakMap(),exempt=new Set(['trigger','tank','magazine','drum','bolt','left-counter','stencil','unused']);
function frame(T,g){
 if(rails.has(g))return rails.get(g);
 g.updateMatrixWorld(true);
 const meshes=[];
 g.traverseVisible(o=>{
  if(!o.isMesh)return;
  for(let n=o;n&&n!==g;n=n.parent)if(exempt.has(n.name)||n.name.startsWith('socket-'))return;
  meshes.push(o);
 });
 const caster=new T.Raycaster(),from=new T.Vector3(),dir=new T.Vector3();
 function contact(axis,sign,y,z,offsets){
  for(const [dy,dz] of offsets){
   from.set(0,y+dy,z+dz);from[axis]=sign*1.35;
   dir.set(0,0,0);dir[axis]=-sign;
   caster.set(g.localToWorld(from),dir);
   const hit=caster.intersectObjects(meshes,false)[0];
   if(hit)return g.worldToLocal(hit.point);
  }
  return null;
 }
 const mounts={
  top:z=>contact('y',1,0,z,[[0,0],[0,.03],[0,.061],[0,-.025],[0,.12]]),
  below:z=>contact('y',-1,0,z,[[0,0],[0,-.021],[0,.031],[0,-.09],[0,-.142]]),
  side:(y,z,sign=1)=>contact('x',sign,y,z,[[0,0],[.022,0],[-.021,0],[0,-.034],[0,.07],[.032,.12],[-.04,.05]]),
  rear:y=>contact('z',-1,y,0,[[0,0],[.02,0],[-.02,0],[.04,0]])
 };
 rails.set(g,mounts);return mounts;
}

// Move the feed accessory with the physical container, through reload,
// retention, ejection and recovery. Static tube/cylinder parts stay on the receiver.
function feed(E,g,p,a,mod,m,k,d,ink,blue){
 const {T,plateG,boxG,cylG,add,tube}=E,{id,design,stats}=mod;
 const tank=p.feed==='tank';
 if(!m){
  const ring=p.feed==='cylinder',z=ring?.061:Math.max(.061,g.userData.fore[2]-.126);
  const mark=frame(T,g).side(ring?.041:.047,z)??frame(T,g).below(z);
  if(mark)a.position.copy(mark);
  if(ring){
   a.position.x+=id==='mag-cylinder'?0:.006;
   const side=id==='mag-cylinder'?1:-1;
   a.position.x*=side;
   add(a,cylG(.024,.024,.016,16),k,0,0,0,0,0,Math.PI/2);
   for(let i=0;i<6;i++)add(a,cylG(.004,.004,.004,10),ink,side*.008,.016*Math.cos(i*1.047),.016*Math.sin(i*1.047),0,0,Math.PI/2);
  }else{
   add(a,boxG(.014,.028,.088),k);
   tube(a,d,.01,-.049,.06,0,.009);
   tube(a,ink,.011,.032,.045,0,.009);
  }
  return;
 }
 // Compute bounds in the feed's frame even where a pistol grip is canted.
 m.updateWorldMatrix(true,true);
 const inv=m.matrixWorld.clone().invert(),local=new T.Matrix4(),b=new T.Box3(),box=new T.Box3();
 m.traverseVisible(o=>{
  if(!o.isMesh)return;
  for(let node=o;node!==m;node=node.parent)if(node.name.startsWith('socket-'))return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  local.multiplyMatrices(inv,o.matrixWorld);
  b.union(box.copy(o.geometry.boundingBox).applyMatrix4(local));
 });
 const {x:w,z:l}=b.getSize(new T.Vector3());
 m.add(a);b.getCenter(a.position);a.position.y=b.min.y+.005;
 if(tank&&design==='pack'){
  a.position.x+=w*.47;a.position.y+=.049;
  add(a,plateG(.031,.084,.032),k);
  add(a,cylG(.012,.012,.057,12),id==='afe-expanded'?ink:d,.016);
  add(a,boxG(.007,.012,.019),blue,.026,.018);
 }else if(design==='drum'){
  add(a,cylG(.058,.058,.081,24),k,0,-.024,0,0,0,Math.PI/2);
  for(const side of [-1,1]){
   add(a,cylG(.052,.052,.006,24),d,side*.041,-.024,0,0,0,Math.PI/2);
   add(a,cylG(.021,.021,.009,14),ink,side*.043,-.024,0,0,0,Math.PI/2);
  }
 }else{
  const wide=id==='tantalus-m240-tank'||id==='afe-casket',lip=wide?.018:.005;
  const h=stats?.capacity?.014+(stats.capacity-1)*.151:id==='tank-gel'?.056:id==='port-overcharge'?.025:.014;
  if(tank)add(a,cylG(w*.52+lip*.5,w*.53+lip*.5,h+.006,18),wide?d:k,0,-h*.5);
  else add(a,plateG(w+lip,h+.004,l+.006),id==='mag-silent-seat'?d:k,0,-h*.5);
  add(a,boxG(w+lip+.002,.006,l*.82),id==='port-overcharge'?blue:ink,0,-h+.001);
  if(id==='mag-fastdrop'||id==='tank-valve'){
   add(a,cylG(.013,.013,.012,12),d,w*.5+.003,0,0,0,0,Math.PI/2);
   add(a,boxG(.008,.009,.041),ink,w*.5+.01,0,0,-.35);
  }
  if(h>.024)for(let y=.011;y<h-.01;y+=.014)add(a,boxG(w+lip+.001,.005,l*.8),d,0,-y);
 }
}
function sight(E,g,a,mod,k,d,ink,red,blue){
 const {T,boxG,plateG,add,scopeOn}=E,{id,design,stats}=mod,u=g.userData;
 const short=u.pistol,base=frame(T,g),z=short?.028:u.hip?.183:.065;
 const at=base.top(z),y=at?.y??u.top??.108;
 a.position.set(0,y,at?.z??z);
 let height;
 if(id==='optic-iron'){
  const high=base.top(short?.107:u.hip?.39:.248)??a.position;
  height=Math.max(.014,high.y-y+.012);
  for(const point of [a.position,high]){
   const h=Math.max(.01,y+height-point.y);
   add(a,boxG(.008,h+.005,.013),k,0,height-h*.5-.002,point.z-a.position.z);
   add(a,boxG(.006,.003,.004),ink,0,height,point.z-a.position.z-.006);
  }
 }else if(id==='opt-m41a-counter'){
  add(a,boxG(.043,.02,.025),k,0,.005);
  add(a,plateG(.056,.035,.034),k,0,.028);
  u.ledMirror=[0,y+.028,a.position.z-.0173,.047,.024,Math.PI];
  height=.043;
 }else if(design==='scope'||design==='dual'||id==='optic-8x'||id==='optic-4x'){
  const power=stats?.scope??(id==='optic-8x'?8:4),radius=power>6?.026:power>3?.019:.015;
  const len=power>6?.27:power>3?.186:.144;
  const riser=u.mount?Math.max(0,.089-y-radius-.026):0;
  height=radius+.026+riser;
  if(riser){
   add(a,plateG(.034,.012,len*.64),d,0,.002);
   for(const s of [-1,1])add(a,plateG(.023,riser,.021),k,0,riser*.5,s*len*.22);
  }
  add(a,plateG(.034,.012,len*.72),d,0,.002+riser);
  scopeOn(a,-len*.49,height,len,radius);
  add(a,boxG(.022,.008,.019),ink,0,height+radius,.012);
  if(design==='dual'){
   // The offset lens must have an unobstructed optical axis. Keep the
   // indicator on the bridge rather than placing an opaque block in it.
   const x=.049,y=height+.01;
   add(a,plateG(.063,.009,.038),d,.032,y-.019);
   for(const s of [-1,1])add(a,boxG(.004,.033,.014),k,x+s*.016,y);
   add(a,boxG(.035,.004,.014),d,x,y+.015);
   add(a,boxG(.005,.003,.003),blue,x,y-.016,-.019);
   u.offsetSight=[x,y+a.position.y,a.position.z];
  }
 }else{
  const w=short?.032:.05;
  height=short?.021:.033;
  add(a,plateG(w,.013,short?.034:.061),k,0,.004);
  for(const side of [-1,1])add(a,boxG(.005,height*1.48,.022),k,side*(w*.5-.002),height*.91);
  add(a,boxG(w,.005,.022),d,0,height*1.65);
  add(a,boxG(.003,.003,.003),stats?.ir||id==='optic-ir-smartgun'?blue:red,0,.009,-(short?.018:.032));
  add(a,boxG(w*.64,.003,.002),ink,0,.007,-(short?.017:.031));
  if(stats?.pointer){
   const x=-w*.5-.004;
   E.tube(a,d,.006,-.013,.028,.012,x);
   E.tube(a,red,.004,.028,.029,.012,x);
   u.pointerMuzzle=[x,y+.012,a.position.z+.03];u.accessory??=u.pointerMuzzle;
  }
 }
 // game-view aligns to top + 8 mm. Keep the line through the sight.
 u.top=y+height-.008;
}

function muzzle(E,g,a,mod,k,d,ink,red){
 const {boxG,add,tube,mat}=E,{id,design,fit}=mod,u=g.userData;
 const [x,y,z]=u.muzzle,small=fit==='muzzleS'||u.pistol;
 const r=small?.016:fit==='muzzleL'?.029:.022;
 const length=id==='muzzle-suppressor'?(small?.101:.168):id==='sound-suppressed'?.098:
   design==='hider'?.071:design==='laser'?.085:design==='vent'?r*2.7:.051;
 a.position.set(x,y,z);
 tube(a,d,r,-.024,length);
 tube(a,k,r+.002,length-.015,length-.003);
 tube(a,ink,r+.001,.001,.005);
 const dark=mat('hole',0x030403);
 if(design==='vent'){
  for(let i=0;i<3;i++)add(a,boxG(.012,r*2+.002,.005),dark,0,0,.011+i*.009,.07);
 }else if(design==='hider'||id==='muzzle-flashguard'){
  for(const side of [-1,1])add(a,boxG(.005,.007,length*.74),k,side*r,0,length*.5);
 }else if(design==='laser'){
  add(a,boxG(.036,.024,.048),k,r+.005,0,.023);
  tube(a,d,.01,-.009,.063,r*.2,r+.021);
  tube(a,red,.006,.062,.065,r*.2,r+.021);
  u.pointerMuzzle=[x+r+.021,y+r*.2,z+.065];u.accessory??=u.pointerMuzzle;
 }
 tube(a,dark,r*.47,length,length+.001);
 u.muzzle=[x,y,z+length];
}
function sideRail(E,g,a,part,k,d,blue,red){
 const {T,boxG,add,tube}=E,u=g.userData;
 const z=Math.max(.148,u.fore[2]-.083);
 const hit=frame(T,g).side(u.muzzle[1],z)??frame(T,g).side(.035,.156);
 if(hit)a.position.copy(hit);
 add(a,boxG(.022,.035,.109),k,.007);
 if(part==='tantalus-m41a-rail'){
  for(let i=0;i<6;i++)add(a,boxG(.013,.041,.009),d,.018,0,-.045+i*.018);
  return;
 }
 const r=part==='rail-light'?.021:.011;
 tube(a,d,r,-.059,.086,0,.025);tube(a,k,r+.005,.059,.084,0,.025);
 tube(a,part==='rail-light'?blue:red,r-.003,.086,.091,0,.025);
 u.accessory=[a.position.x+.025,a.position.y,a.position.z+.092];
 if(part==='rail-pointer')u.pointerMuzzle=u.accessory;
}
function mount(E,g,a,part,k,b,d,ink){
 const {T,boxG,plateG,cylG,add}=E,u=g.userData;
 const brace=part.startsWith('afe-'),heavy=part==='tantalus-m56-harness';
 const hit=frame(T,g).side(u.muzzle[1],u.hip?.28:.197,-1)??frame(T,g).side(.045,.147,-1);
 if(hit)a.position.copy(hit);
 const span=heavy?.15:brace?.115:.077;
 add(a,plateG(.027,.077,span),k,-.008);
 add(a,plateG(.019,.066,span*.81),heavy?b:d,-.021,-.004);
 add(a,cylG(.014,.014,.017,16),ink,-.027,0,0,0,0,Math.PI/2);
 if(heavy){
  for(const side of [-1,1])add(a,boxG(.025,.079,.014),d,-.014,-.044,.056*side,side*.12);
  add(a,boxG(.031,.018,.137),b,-.014,-.078);
 }
}
export function attachParts(E,g,p,parts,m){
 const {T,mat,plateG,boxG,cylG,group,add,tube,body,steel,dark}=E,u=g.userData;
 const k=steel(),d=dark(),b=body(),red=mat('led',0xd52b1a,{emissive:0xff2211,glow:1.9}),blue=mat('led',0x699ea1,{emissive:0x91ffef,glow:1.2});
 if(parts.optic)g.getObjectByName('issue-optic')?.removeFromParent();
 if(parts.stock==='stock-fold')g.getObjectByName('stock')?.removeFromParent();
 if(parts.grip)g.getObjectByName('issue-grip')?.removeFromParent();
 const bore=u.muzzle;
 for(const [slot,part] of Object.entries(parts)){
  const mod=moduleById(part);
  if(!mod||mod.slot!==slot)continue;
  const a=group(g);
  a.name='socket-'+slot;a.userData.module=part;
  const swatch=mod.pack?[0xab9470,0x489eaa,0xe68c47,0x849662,0xcacbc1][mod.level%5]:0xe1a334;
  const ink=mat('hardware-mark',swatch,{metal:.2});
  switch(slot){
   case 'optic':sight(E,g,a,mod,k,d,ink,red,blue);break;
   case 'muzzle':muzzle(E,g,a,mod,k,d,ink,red);break;
   case 'side_rail':sideRail(E,g,a,part,k,d,blue,red);break;
   case 'barrel':{
    const [x,y,z]=bore,r=p.role==='Shotgun'?.021:p.role==='Flamethrower'?.029:.04;
    a.position.set(x,y,z-.045);
    tube(a,d,r,-.091,.034);tube(a,b,r+.003,-.08,.014);
    tube(a,ink,r+.005,.008,.016);
    for(let i=0;i<4;i++)tube(a,k,r+.005,-.073+i*.02,-.067+i*.02);
    break;
   }
   case 'grip':{
    const at=frame(T,g).below(u.fore[2]);
    if(at)a.position.copy(at);
    const reach=part==='grip-tactical'?.129:.109;
    add(a,plateG(.045,.022,.066),k);
    add(a,plateG(.035,reach,.039),k,0,-reach*.5,0,-.06);
    for(let i=0;i<5;i++)add(a,boxG(.036,.006,.041),d,0,-.03-i*.015,.004);
    u.fore=[a.position.x,a.position.y-reach*.52,a.position.z+.004];u.left='vertical';
    const pump=g.getObjectByName('pump');
    if(pump)pump.attach(a);
    break;
   }
   case 'stock':{
    if(part==='stock-fold'){
     const at=frame(T,g).side(.058,-.064,-1)??frame(T,g).side(.054,.025,-1);
     if(at)a.position.copy(at);
     add(a,cylG(.018,.018,.028,16),d,-.01,0,0,0,0,Math.PI/2);
     add(a,boxG(.018,.023,.24),b,-.022,0,.116);
     add(a,plateG(.023,.107,.019),d,-.023,0,.231);
    }else{
     const at=frame(T,g).rear(u.butt[1]);
     if(at)a.position.copy(at);else a.position.set(...u.butt);
     add(a,plateG(.054,.128,.037),d,0,0,-.009);
     if(part==='tantalus-m41a-stock')add(a,plateG(.056,.067,.07),b,0,.026,.018);
     for(let i=0;i<6;i++)add(a,boxG(.034,.009,.006),k,0,.045-.018*i,-.028);
    }
    break;
   }
   case 'underbarrel':{
    if(part==='ub-u1'){
     const [x,y,z]=u.glMuzzle??[0,-.016,.375];
     a.position.set(x,y,z-.092);
     tube(a,k,.032,-.026,.018);tube(a,ink,.033,.009,.019);
     add(a,boxG(.04,.053,.021),d,0,.026,-.008);
    }
    break;
   }
   case 'cosmetic':applyStencil(T,g,p,MOUNT_STAMPS[part],a);break;
   case 'projectile_head':{
    g.getObjectByName('nocked-bolt')?.add(a);
    const [x,y,z]=bore;
    tube(a,part==='projectile-shock'?blue:red,.019,z-.03,z+.021,y,x,8,.001);break;
   }
   case 'shield_arm':{
    add(a,plateG(.222,.32,.022),k,.12,-.06,.096,0,.56);
    add(a,plateG(.114,.038,.085),d,.038,-.038,.036);
    add(a,plateG(.034,.068,.103),d,.094,-.044,.074);
    break;
   }
   case 'fire_control':{
    const state=['fc-single','fc-auto','fc-safe','fc-burst'].indexOf(part);
    const at=frame(T,g).side(u.pistol?.015:u.hip?u.muzzle[1]-.02:.021,u.pistol?.026:.034)??frame(T,g).side(.05,.022);
    if(at)a.position.copy(at);
    add(a,cylG(.013,.013,.012,16),d,.002,0,0,0,0,Math.PI/2);
    add(a,boxG(.005,.026,.007),state===2?red:ink,.009,0,0,state*.74);break;
   }
   case 'belt_harness':mount(E,g,a,part,k,b,d,ink);break;
   case 'tank_mount':case 'cell_port':case 'magwell':case 'chamber':
    feed(E,g,p,a,mod,m,k,d,ink,blue);break;
  }
 }
}
