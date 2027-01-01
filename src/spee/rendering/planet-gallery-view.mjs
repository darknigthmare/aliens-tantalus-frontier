// Positive Y is up. Keep b-c as the shared diagonal, exactly as heightPatch.
import {rng} from '../game/site.mjs';
import {rockColors} from '../game/planet-scatter.mjs';
import {GALLERY} from '../game/planet-galleries.mjs';

export function surfacePatch(K,g,p,ore,room=null){
 const {T,keep,mesh}=K,shape=keep(new T.BufferGeometry());
 const {heights:y,n,m,west,south,stepX,stepZ}=p;
 const xyz=[],color=[],tri=[];
 const metal=room?.kind==='ruin';
 const base=new T.Color(metal?0x515955:rockColors[ore][0]),sand=new T.Color(metal?0x767c71:rockColors[ore][2]);
 const c=new T.Color();
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const k=j*(n+1)+i,x=west+stepX*i,z=south+stepZ*j;
  const noise=.41+.28*Math.sin(6*x-z*3.54)+.21*Math.sin(z*12.7+x*4.3);
  const lip=Math.min(i,j,n-i,m-j);
  c.copy(base).lerp(sand,noise).multiplyScalar(1.09-.13*Math.sin(y[k]*48));
  if(!room)c.multiplyScalar(lip<2?1.66:lip<4?.97:.66);
  else if(z>room.z-3.1)c.multiplyScalar(.47+.25*Math.min(1,lip/4));
  xyz.push(x,y[k]+.004,z);color.push(c.r,c.g,c.b);
  if(i<n&&j<m)tri.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
 }
 // Vertical lip under the rim closes the small gap when the far quadtree
 // still shows its parent tile. The physical walking edge does not move.
 function lip(a,b){
  const k=xyz.length/3;
  for(const i of [a,b]){
   xyz.push(xyz[i*3],xyz[i*3+1]-.78,xyz[i*3+2]);
   color.push(base.r*.45,base.g*.45,base.b*.45);
  }
  tri.push(a,b,k,k,b,k+1);
 }
 for(let i=0;i<n;i++){lip(i,i+1);lip(m*(n+1)+i,m*(n+1)+i+1);}
 for(let j=0;j<m;j++){lip(j*(n+1),(j+1)*(n+1));lip(j*(n+1)+n,(j+1)*(n+1)+n);}
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(color,3));
 shape.setIndex(tri);shape.computeVertexNormals();shape.computeBoundingSphere();
 const mat=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.67:.93,
  metalness:metal?.4:.035,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.25,polygonOffsetUnits:-1}));
 const part=mesh(g,shape,mat);
 part.name=room?'gallery-floor':'cut-floor';return part;
}
export function repeated(K,g,geo,material,list,name){
 if(!list.length)return null;
 const {T,keep}=K,item=new T.Object3D(),color=new T.Color();
 const group=keep(new T.InstancedMesh(geo,material,list.length));
 group.name=name;group.receiveShadow=true;
 list.forEach(([x,y,z,w,h,d,c,ry=0,rx=0,rz=0],i)=>{
  item.position.set(x,y,z);item.scale.set(w,h,d);item.rotation.set(rx,ry,rz);item.updateMatrix();
  group.setMatrixAt(i,item.matrix);group.setColorAt(i,color.set(c));
 });
 group.computeBoundingSphere();g.add(group);return group;
}
function cave(K,root,q,ore,life){
 const {node,keep,T,metal}=K,r=rng('gallery-skin/'+ore+'/'+q.x);
 const details=node(root,'grotto-detail',q.x,q.y,q.z);
 const bank=node(root,'basalt-ridge',q.x,q.y,q.z);
 const outer=[],rocks=[],needles=[],buds=[],palette=rockColors[ore];
 const color=()=>palette[Math.floor(r()*3)];
 const shell=q.high-q.y;
 for(const sign of [-1,1]){
  for(let i=0;i<34;i++){
   const z=-13.36+r()*9.92;
   outer.push([sign*(2.86+2.35*r()),shell+.19,z,.91+r()*.65,.75+r()*1.25,1.52,color(),r()*3,.44*r(),r()*.47]);
   rocks.push([sign*1.83,r()*(shell-.87)+.28,z,.37+r()*.31,.89+r(),1.14,color(),r()*.17,.46*r()]);
  }
  for(let i=0;i<85;i++){
   const z=-2.79+15.79*r();
   rocks.push([sign*(5.98+.13*r()),r()*3.04,z,.52+r()*.6,.43+r()*1.23,.7+r(),color(),r()*.38,r()*.51]);
  }
  for(const b of q.boxes.filter(b=>b.tag==='column'+sign)){
   const x=(b.min[0]+b.max[0])*.5-q.x,z=(b.min[2]+b.max[2])*.5-q.z;
   for(let j=0;j<7;j++)rocks.push([x,.32+j*.48,z,.94+r()*.16,.79,1.2,color(),.17*r(),.09*r()]);
  }
  for(let i=0;i<49;i++){
   const x=r()*5.45,z=-2.6+15*r();
   outer.push([sign*x,shell-.06,z,1.38+r()*.86,.64+r()*1.7,1.49,color(),r()*2,r()*.36]);
   rocks.push([sign*x,GALLERY.roof+.33,z,.48+r(),.53+r()*.39,.79+r(),color(),r()*.64]);
   if(life&&i%2===0)buds.push([sign*(5.28+.38*r()),r()*.21+.095,z,.081+r()*.11,.09,.13,0x459788,r()*2]);
  }
 }
 // Break up the shoulder at the outcrop, the rear face and the visible
 // deposit. Leave the full lip and tunnel width clear of visual debris.
 for(let i=0;i<60;i++){
  const sign=i%2?1:-1,x=sign*(2.61+2.86*r()),z=-13.92-r()*.36;
  const floor=q.patch.floor(q.x+x,q.z-13.95)-q.y;
  outer.push([x,floor+(shell-floor)*r(),z,.73+r()*.54,.76+r()*.78,.47+r()*.74,color(),.23*r(),.36*r()]);
  rocks.push([r()*10.76-5.38,r()*3.04,13.43,.57+r()*.84,.64+r()*.66,.74+r()*.36,color(),r()*.22,r()*.29]);
 }
 const seam=q.traces[0];
 for(let i=0;i<25;i++){
  const a=i*2.39,b=.35+r()*.49;
  rocks.push([seam.x-q.x+b*Math.cos(a),.39+r()*.29,seam.z-q.z+.78*b*Math.sin(a),.46,.57+r()*.32,.4,color(),a,.14*r()]);
 }
 for(let i=0;i<41;i++){
  const x=seam.x-q.x+(r()-.5)*1.58,z=seam.z-q.z+(r()-.5)*1.36;
  const tint=[0xa29166,0xe8a04a,0xd7c389,0xeecca5][i%4];
  needles.push([x,1+r()*.32,z,.065+r()*.13,.68+r()*1.32,.11,tint,r()*2.9,r()*.94-.46,r()*.86-.43]);
 }
 const rock=keep(new T.DodecahedronGeometry(1,0)),rough=metal(0xffffff,.91,.08,0x645444,.046);
 repeated(K,bank,rock,rough,outer,'outcrop');
 repeated(K,details,rock,rough,rocks,'cavity');
 repeated(K,details,keep(new T.ConeGeometry(1,1,6)),metal(0xffffff,.41,.29,0xeda047,.094),needles,'ore-stem');
 repeated(K,details,rock,metal(0xffffff,.66,.01,0x39cbb1,.39),buds,'cave-growth');
 return {details,update(){}};
}
function station(K,root,q,power,signal){
 const {node,stencil,metal,box}=K,details=node(root,'survey-vault',q.x,q.y,q.z);
 const dark=metal(0x1d282c),paint=metal(0xb87536),trim=metal(0x9caba8);
 const strip=metal(0x8db5a8,.4,.19,0xa7d2c8,1.35),warn=metal(0xe09b45,.45,.12,0xff931e,.94);
 const ribs=[],slats=[],panel=[];
 for(const sign of [-1,1]){
  for(let j=0;j<6;j++){
   const z=-2.17+j*2.83;
   ribs.push([5.58*sign,1.35,z,.29,2.77,.21,0x303b3c]);
   ribs.push([5.24*sign,2.91,z,.89,.34,.23,0x454943,0,0,.75*sign]);
   ribs.push([4.75*sign,3.13,z,1.37,.19,.16,0x788480]);
   slats.push([4.22*sign,2.99,z,.09,.054,1.71,0xaae9df]);
   ribs.push([5.52*sign,.38,z,.48,.78,.3,0xba782f]);
  }
  for(let i=0;i<11;i++)ribs.push([sign*5.61,.68+.13*i,6.36,.06,.045,10,0x29302c]);
  for(let i=0;i<14;i++){
   const x=sign*1.39,z=-13.3+i*.72,y=q.patch.floor(q.x+x,q.z+z)-q.y;
   slats.push([x,y+.26,z,.11,.142,.27,0xd6a164]);
  }
  const b=q.boxes.find(v=>v.tag==='shutter'+sign),parent=node(details,'blast-door',0,0,GALLERY.gate);
  for(let i=0;i<7;i++)box(parent,trim,1.02,.051,.281,0,.35+i*.31,0);
  box(parent,paint,.086,2.66,.25,-sign*.51,1.35,0);
  panel.push({parent,b,led:box(parent,warn,.33,.13,.29,0,1.57,0)});
 }
 for(let i=0;i<9;i++)ribs.push([0,.007,-2.14+i*1.8,11.43,.017,.024,0x242d2f]);
 repeated(K,details,K.unit,metal(0xffffff,.79,.53),ribs,'pressure-ribs');
 repeated(K,details,K.unit,strip,slats,'floor-strips');
 const c=q.traces[0],lever=node(details,'breaker',c.x-q.x,0,c.z-q.z);
 lever.rotation.y=q.side*Math.PI*.5;
 box(lever,dark,.77,.71,.097,0,.85,-.417);
 const actuator=box(lever,warn,.52,.163,.163,0,.69,-.545);
 box(lever,trim,.046,.52,.09,-.28,.83,-.5);
 box(lever,trim,.046,.52,.09,.28,.83,-.5);
 stencil(lever,'B-2',.48,.139,0,1.077,-.469,Math.PI);
 stencil(details,'04',.96,.28,-2.35,1.91,GALLERY.gate-.222,Math.PI);
 stencil(details,'04',.96,.28,2.35,1.91,GALLERY.gate-.222,Math.PI);
 const recorder=q.traces[1],rack=node(details,'survey-core',recorder.x-q.x,0,recorder.z-q.z);
 box(rack,dark,1.67,.68,.098,0,.94,-.695);
 const pulse=box(rack,power,1.22,.13,.06,0,.844,-.758);
 stencil(rack,'V-104  /  LOG',1.31,.153,0,1.116,-.749,Math.PI);
 for(const side of [-1,1])box(rack,paint,.128,1.442,1.43,.813*side,.72,0);
 return {details,update(t){
  for(const o of panel){o.parent.position.x=(o.b.min[0]+o.b.max[0])*.5-q.x;o.led.material=t.powered?signal:warn;}
  actuator.position.y=t.powered?.9:.69;actuator.material=t.powered?signal:warn;
  pulse.material=t.records.includes('ruin')?signal:power;
 }};
}
export function galleryView(K,parent,site,q,ore,biota){
 const {node,metal,box}=K,ruin=q.kind==='ruin';
 const root=node(parent,'gallery-'+q.kind),gate=[];
 const rock=metal(rockColors[ore][1],.95,.064,0x493d32,.027);
 const steel=metal(0x424e50,.81,.41),edge=metal(0x1e292f,.91,.11);
 const signal=metal(0x75ead2,.52,.25,0x2cccab,1.14);
 const orange=metal(0xf39c37,.5,.21,0xfb9027,1.18);
 surfacePatch(K,root,q.patch,ore,q);
 const fixed=[],trim=[];
 for(const a of q.boxes){
  const [x,y,z]=a.min,[u,v,w]=a.max,cx=(u+x)*.5,cy=(v+y)*.5,cz=(w+z)*.5;
  if(a.tag.startsWith('shutter')){
   gate.push({a,o:box(root,edge,u-x,v-y,w-z,cx,cy,cz)});continue;
  }
  fixed.push([cx,cy,cz,u-x,v-y,w-z,ruin?0xe1eae8:0xbdb9ad]);
  if(a.tag.startsWith('post')){
   for(let j=0;j<3;j++)trim.push([cx,v-.19-j*.49,cz,.391,.12,.832,0xffcb71]);
  }
 }
 repeated(K,root,K.unit,ruin?steel:rock,fixed,'lining');
 repeated(K,root,K.unit,orange,trim,'entrance-strips');
 const inner=ruin?station(K,root,q,orange,signal):cave(K,root,q,ore,biota);
 return actor=>{
  const d=Math.hypot(actor.x-q.x,actor.z-q.z);
  root.visible=d<225;
  if(!root.visible)return;
  inner.details.visible=d<47;
  for(const a of gate)a.o.position.x=(a.a.min[0]+a.a.max[0])*.5;
  inner.update(site.state.geology);
 };
}
