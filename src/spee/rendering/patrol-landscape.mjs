import {CARRIER,clamp,planar,waveAt} from '../game/patrol-chart.mjs';
import {rng} from '../game/site.mjs';
import {buildStars,buildPlanet} from './approach-view.mjs';
import {HOME_HULL} from '../game/shipyard.mjs';
import {buildMotor} from './motor-forms.mjs';
const PI=Math.PI,half=PI*.5;
// Batch repeated opaque fittings by material. Lights and moving panels retain separate pivots.
export function batchStatics(K,root){
 const {T,unit,tube,keep}=K,sets=new Map();root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert();
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.geometry!==unit&&o.geometry!==tube||o.material.transparent||o.userData.moving)return;
  const k=o.geometry.id+'/'+o.material.id;if(!sets.has(k))sets.set(k,[]);sets.get(k).push(o);
 });
 for(const os of sets.values()){
  if(os.length<3)continue;
  const first=os[0],g=keep(new T.InstancedMesh(first.geometry,first.material,os.length));
  g.name='batch-'+first.material.id;g.castShadow=first.castShadow;g.receiveShadow=true;
  os.forEach((o,i)=>{g.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent();});
  g.instanceMatrix.needsUpdate=true;g.computeBoundingSphere();root.add(g);
 }
}
// A soft contact footprint remains available at the lowest shadow setting.
// Project its vertices on the same height field as the suspension.
function contactPatch(K,g,sim,unit,quality){
 const {T,keep,mesh}=K,chart=sim.chart,v=sim.s[unit],spec=sim.spec(unit);
 if(!v||chart.rail||chart.space||chart.ocean)return ()=>{};
 const [w,,l]=spec.size,geo=keep(new T.PlaneGeometry(spec.shape==='drop'?14.5:w*1.63,l*1.32,8,12));
 geo.rotateX(-half);
 const material=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,depthTest:true,
  uniforms:{opacity:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float opacity;void main(){float d=dot(v*v,v*v);gl_FragColor=vec4(.012,.009,.007,opacity*(1.-smoothstep(.015,1.,d)));}`}));
 const p=mesh(g,geo,material);p.name='contact-'+unit;
 const attr=geo.attributes.position;
 return ()=>{
  const home=chart.isHome(v),base=home?CARRIER.y:chart.ground(v.x,v.z),above=v.y-base;
  p.visible=above<19&&above> -1&&(!sim.cargo||unit==='main'||sim.cargo.visible&&!sim.cargo.state.locked);
  if(!p.visible)return;
  p.position.set(v.x,base+.048,v.z);p.rotation.y=v.yaw;
  const fade=1-clamp(above/19,0,1);
  material.uniforms.opacity.value=(quality>.6?.27:.49)*fade*fade;
  const c=Math.cos(v.yaw),s=Math.sin(v.yaw);
  for(let i=0;i<attr.count;i++){
   const x=attr.getX(i),z=attr.getZ(i);
   attr.setY(i,home?0:chart.ground(v.x+x*c+z*s,v.z-x*s+z*c)-base);
  }
  attr.needsUpdate=true;
 };
}
function soilGrain(K){
 const {T,keep}=K,r=rng('mineral-dust'),size=192,bytes=new Uint8Array(size*size*4);
 for(let i=0;i<size*size;i++){
  const n=165+Math.round(r()*66+r()*24);
  bytes.set([n,n,n,255],i*4);
 }
 const t=keep(new T.DataTexture(bytes,size,size,T.RGBAFormat));
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(78,78);t.anisotropy=4;t.needsUpdate=true;return t;
}
function makeTerrain(K,g,chart,M,quality){
 const {T,keep,mesh,box:B,cyl:C,node,stencil}=K,n=quality>.6?208:124,r=chart.R+140;
 const geo=keep(new T.PlaneGeometry(r*2,r*2,n,n));geo.rotateX(-half);
 const attr=geo.attributes.position,colors=[],c=new T.Color(),rand=rng('soil'+chart.world),land=chart.landPads;
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),z=attr.getZ(i),h=chart.ground(x,z),d=land.reduce((prev,p)=>Math.min(prev,Math.hypot(x-p.x,z-p.z)),1e6);
  attr.setY(i,h-.046);
  c.set(chart.ocean?0x4c7777:chart.wet(x,z)?0x454947:d<45?0x827362:0x9b8167);
  c.multiplyScalar(.72+.48*rand()+.17*Math.sin(z*.077+x*.052));colors.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const soil=mesh(g,geo,keep(new T.MeshStandardMaterial({map:soilGrain(K),vertexColors:true,roughness:.97})));soil.castShadow=false;soil.name='basalt-plain';
 if(chart.ocean)return;
 const cone=keep(new T.ConeGeometry(1,1,7)),rock=keep(new T.IcosahedronGeometry(1,0));
 for(const b of chart.hills){const p=mesh(g,cone,M.scree,b.x,b.h*.19,b.z,.11,.27+b.x*.52,.23);p.scale.set(b.r*1.3,b.h*1.14,b.r*1.08);}
 for(const b of chart.boxes){
  const [a,y,d]=b.min,[x,j,z]=b.max,w=x-a,h=j-y,l=z-d,X=x-w/2,Z=z-l/2;
  if(b.mat==='basalt'){mesh(g,rock,M.scree,X,j-h*.56,Z,.5,X,.17).scale.set(w*.66,h*.72,l*.64);continue;}
  const wall=node(g,b.id,X,y,Z);
  if(b.mat==='tower'){
   C(wall,M.dark,w*.461,h,0,h*.5,0);
   for(let j=0;j<4;j++)C(wall,M.pale,w*.49,.46,0,j*h*.224+1,0);
   C(wall,M.hazard,.16,h*.44,0,h*1.16,0);C(wall,M.red,.21,.23,0,h*1.4,0);
  }else if(b.mat==='container'){
   B(wall,M.ochre,w,h,l,0,h*.5,0);
   for(let i=-1;i<=1;i++)B(wall,M.dark,w+.11,h+.09,.12,0,h*.5,l*.451*i);
  }else{
   B(wall,M.structure,w,h,l,0,h*.5,0);
   B(wall,M.dark,w+.5,.53,l+.5,0,h-.19,0);
   for(const a of [-1,1]){
    B(wall,M.dark,w*.92,.97,.22,0,h*.65,a*l*.5);
    for(let i=0;i<8;i++)B(wall,i%4===0?M.blue:M.ivory,w*.083,.55,.13,(i-3.5)*w*.113,h*.66,a*(l*.5+.09));
    for(let n=-2;n<=2;n++)B(wall,M.structure,.19,h*.92,.31,n*w*.23,h*.46,l*.5*a);
    B(wall,M.dark,.25,3,2.44,w*.5*a,1.51,0);B(wall,M.ivory,.35,.17,2.72,w*.5*a,3.04,0);
   }
   B(wall,M.hazard,w+.12,.27,l+.12,0,h*.37,0);
   C(wall,M.dark,.11,3.77,w*.36,h+1.6,0);
   C(wall,M.red,.16,.29,w*.36,h+3.46,0);
   for(let k=0;k<4;k++)B(wall,M.steel,w*.27,.54,.42,0,h+.25,(k-1.5)*.81);
  }
 }
 for(const [i,p] of land.entries()){
  const pad=node(g,'pad-'+p.id,p.x,p.y,p.z);
  C(pad,M.deck,20,.13,0,-.076,0);C(pad,M.hazard,19,.082,0,-.03,0);C(pad,M.deck,18.55,.088,0,-.031,0);
  const mark=mesh(pad,keep(new T.RingGeometry(12.26,12.58,48)),M.white,0,.033,0,-half);mark.castShadow=false;
  for(let j=0;j<24;j++){
   const a=j*PI/12,X=Math.sin(a),Z=Math.cos(a);
   B(pad,j%2?M.hazard:M.ivory,.34,.025,1.07,18*X,.048,18*Z,0,a);
  }
  for(const a of [-1,1]){
   B(pad,M.white,.25,.014,7.5,4*a,.044,0);B(pad,M.hazard,.095,.019,13,1.98*a,.058,9.3);
   for(let j=0;j<7;j++)B(pad,M.white,.13,.026,1.02,6.1*a,.048,(j-3)*2.34);
  }
  B(pad,M.white,8,.014,.29,0,.044,0);
  stencil(pad,'0'+(i+1),5.5,2.95,0,.071,-6,0,-half);
  stencil(pad,p.id.toUpperCase(),7,1.85,0,.071,-9,0,-half);
  for(const a of [-1,1])for(let n=0;n<6;n++)B(pad,M.hazard,.46,.017,.092,(n-2.5)*.8,.048,15*a);
  for(const a of [-1,1])for(const u of [-1,1]){
   const x=14.3*a,z=14.3*u;
   C(pad,M.dark,.28,.8,x,.4,z);C(pad,M.blue,.21,.25,x,.96,z);
  }
 }
}
function hangar(K,g,M){
 const {T,node,box:B,cyl:C,rod,stencil}=K,carrier=node(g,'VESTA-6',0,CARRIER.y,CARRIER.z),floor=node(carrier,'Deck C');
 // Three solid walls, launch throat open to +Z. Strip lights and trim follow the capture rails.
 B(floor,M.dark,32,.65,56,0,-.351,10);B(floor,M.dark,34,1,56,0,13,10);
 for(let i=-3;i<=8;i++)for(let j=-4;j<=4;j++)B(floor,(j+i)%2?M.deck:M.structure,3.45,.06,4.52,j*3.47,-.033,(i+.5)*4.56);
 for(const a of [-1,1]){
  B(floor,M.dark,.7,13,56,a*15.32,6.46,10);
  B(floor,M.ochre,.2,.043,47,a*2.35,.025,10);
  B(floor,M.white,.13,.043,47,a*9.41,.026,10);
  for(let n=0;n<6;n++){
   const z=-14+n*9;
   B(floor,M.structure,.53,10.5,7.79,a*14.77,5.25,z);
   B(floor,M.steel,1.12,12,.54,a*14.12,6,z-3.87);
   B(floor,M.pale,4,.65,.82,a*12.69,11.3,z-3.87,0,0,a*.33);
   B(floor,M.hazard,.63,.39,7.9,a*14.58,2.82,z);
   B(floor,M.ivory,1.11,.16,4.82,a*8.15,12.31,z);
   B(floor,M.blue,.21,.26,6.24,a*14.39,4.37,z);
   for(let e=-1;e<2;e++)C(floor,M.steel,.12,8.52,a*14.13,8+.5*e,z,half);
   if(n%2===0)stencil(floor,'C / 0'+(n+1),5,1.71,a*14.47,6,z,-a*half);
  }
  for(let n=0;n<16;n++)B(floor,n%2?M.hazard:M.dark,1.37,.027,.91,a*11.37,.059,-11+n*2.7,0,-.38*a);
  for(const z of [-8,16]){
   B(floor,M.hard,2.7,2.4,3.08,a*12.25,1.2,z);B(floor,M.ochre,2.76,.36,3.13,a*12.25,1.69,z);
  }
  for(const z of [-11,5,21])B(floor,M.steel,12,.22,.33,a*6.2,12.13,z);
  B(floor,M.ivory,.16,.17,43,a*5.44,11.92,9);
  for(let n=0;n<12;n++)B(floor,M.blue,.21,.036,.71,a*4.86,.02,-6+3*n);
 }
 B(floor,M.structure,32,14,.91,0,6,-17.07);B(floor,M.dark,16,8,.4,0,4,-16.52);
 stencil(floor,'VESTA-6',14,2.88,0,7.36,-16.12);
 stencil(floor,'C • 03',4.5,1.09,0,4.89,-16.14);
 B(floor,M.steel,34,3,100,0,-2,-66);B(floor,M.dark,62,28,102,0,4,-69);
 for(const a of [-1,1]){
  B(floor,M.structure,14,30,82,a*18.6,7,-46);
  for(let n=0;n<9;n++)B(floor,M.steel,13.4,31,5.7,a*22.2,7,-17-9*n);
  B(floor,M.hard,12,16,38,a*21.6,4,15);
  for(let n=0;n<8;n++)B(floor,M.ivory,1.1,.42,.18,a*21.6,1+n*1.23,34.02);
 }
 batchStatics(K,floor);
 const lights=[];
 for(const a of [-1,1]){
  const lamp=new T.PointLight(a>0?0xd4e8ff:0xffe6c6,161,33,1.65);lamp.position.set(a*6,10,a>0?1:16);carrier.add(lamp);lights.push(lamp);
 }
 const bay=[-1,1].map(a=>{const door=node(carrier,'blast-door',a*8.1,6.08,36);
  B(door,M.steel,16.22,12.31,.84,0,0,0);
  B(door,M.dark,15.2,11.5,.9,0,0,0);
  for(let k=-2;k<=2;k++)B(door,M.structure,14.4,1.91,.956,0,k*2.12,0);
  B(door,M.hazard,1.16,11.91,.976,-a*7.31,0,0);B(door,M.red,.11,11.76,1.01,-a*6.56,0,0);
  stencil(door,'C-03',6.5,2,0,1.52,-.508,PI);return {a,door};});
 return {carrier,lights,bay};
}

function otherSectors(K,g,sim,M){
 const {T,keep,box:B,cyl:C,mesh,node,stencil}=K,{chart,card}=sim;
 const q=sim.spec('main'),[w,h,l]=q.size;
 if(chart.space){
  for(const [i,p] of chart.pads.entries()){
   const size=Math.max(30,Math.max(w,h)*.8+10),r=node(g,p.id,p.x,p.y,p.z);
   const y=-size*.35;
   B(r,M.structure,2*size,3,size*2.7,0,y,0);
   B(r,M.dark,1.9*size,1.6,size*2.52,0,y+1.57,0);
   for(const a of [-1,1]){
    B(r,M.ochre,1.1,.37,size*2.45,a*size*.5,y+2.52,0);
    for(let n=-4;n<=4;n++)B(r,M.blue,1,.28,size*.08,a*size*.58,y+2.47,size*n*.27);
    B(r,M.steel,size*.16,15,.9*size,a*size*.89,y+7,0);
    for(let n=-1;n<=1;n++)B(r,M.ivory,1.2,2,2,a*size*.82,y+16,n*size*.355);
   }
   stencil(r,'0'+(i+1),size*.74,size*.43,0,y+2.53,-size*.87,0,-half);
  }
  if(card.envelope==='mooring'){
   const hull=buildMotor(K,card);g.add(hull.root);
   hull.root.position.set(-135,-.46*card.size[1],chart.pads[0].z+20);
   hull.root.rotation.z=card.kind==='wreck'?.71:0;
   return hull;
  }
 }else if(chart.rail){
  const mid=(chart.pads.at(-1).z+chart.pads[0].z)/2;
  for(const a of [-1,1]){
   if(chart.shaft)B(g,M.steel,.24,75,.38,a*w*.62,23,0);
   else B(g,M.steel,.17,.12,520,a*w*.32,.02,mid);
  }
  if(!chart.shaft)for(let k=-75;k<=75;k++)B(g,M.hard,w*1.6,.18,.49,0,-.12,mid+k*3.36);
  for(const [i,p] of chart.pads.entries()){
   B(g,M.deck,14,.5,20,p.x-w*.55-7,p.y-.26,p.z);
   B(g,M.structure,1,7,18,p.x-w*.55-14,p.y+3,p.z);
   B(g,M.steel,13,.4,18,p.x-w*.55-8,p.y+7,p.z);
   for(let j=-1;j<2;j++)B(g,M.ivory,.29,.12,16,p.x-w*.55-7+j*3,p.y+6.6,p.z);
   B(g,M.hazard,.27,.12,20,p.x-w*.55-.49,p.y,p.z);
   stencil(g,'0'+i,7,2.1,p.x-w*.55-13.42,p.y+3.8,p.z,half);
  }
  if(!chart.shaft){
   B(g,M.dark,56,.34,530,0,-.29,mid);B(g,M.structure,.77,15,530,9,5,mid);
   for(let j=-18;j<=18;j++){B(g,M.steel,.52,16,.91,8.6,6,mid+j*15);B(g,M.blue,.41,.19,11,8.3,4,mid+j*15);}
  }else for(let j=-1;j<=1;j++){
   B(g,M.structure,23,90,1,0,22,10*j||11);
   B(g,M.steel,1.1,81,1.3,j*7,20,8.7);
  }
 }else if(chart.ocean){
  for(const [i,p] of chart.pads.entries()){
   const anchor=node(g,p.id,p.x,p.y,p.z);
   B(anchor,M.structure,10,.5,24,-w*.58-5,.05,0);
   B(anchor,M.ochre,.31,.52,24,-w*.58-.6,.11,0);
   for(const x of [-4.6,-10])for(const z of [-8,0,8])C(anchor,M.dark,.26,68,x,-30,z);
   C(anchor,M.pale,.36,9,-9,4,0);B(anchor,M.blue,.42,.53,1.02,-9,8.5,0);
   B(anchor,M.hard,.2,3.8,6,-8,3,0);
   stencil(anchor,'0'+i,4,1.8,-7.88,3.2,0,half);
  }
 }
 return null;
}
export function patrolLandscape(K,scene,root,sim,quality,renderer){
 const {T,keep,node,box:B,cyl:C,metal:M,mesh}=K,{chart,s}=sim;
 const colors={deck:M(0x424d50,.79,.43),structure:M(0x536166,.66,.42),dark:M(0x182122,.7,.5),hard:M(0x252c2e),pale:M(0x94948b),
  white:M(0xd0cbb0),steel:M(0x657377,.48,.68),hazard:M(0xe4a945,.65,.3),ochre:M(0xaf602a),scree:M(0x514b44,.99,0),
  ivory:M(0xdce9e8,.3,.2,0xffe6ce,1.63),blue:M(0x57b8cc,.41,.33,0x68d4ed,1.85),red:M(0x813620,.46,.22,0xff4924,2.3)};
 const original={background:scene.background,fog:scene.fog};
 const sky=new T.Color(0x91a7ad),dark=new T.Color(0x02060d),air=new T.Color(0x98afb2),sea=new T.Color(0x0b373d);
 scene.background=sky;
 const fog=scene.fog=new T.FogExp2(sky,0);
 const sun=keep(new T.DirectionalLight(0xffe4c4,2.36)),ambient=new T.HemisphereLight(0xc8dfff,0xdec7af,1.43);
 if(quality>.6){
  sun.castShadow=true;sun.shadow.mapSize.set(quality>.85?1536:1024,quality>.85?1536:1024);
  Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:245});sun.shadow.normalBias=.023;sun.shadow.bias=-.00036;
 }
 root.add(sun,sun.target,ambient);
 const fixed=node(root,'operating-area'),site=node(fixed,'outposts'),hang=chart.nested?hangar(K,root,colors):null;
 if(!chart.space&&!chart.rail)makeTerrain(K,site,chart,colors,quality);
 const patches=['main','apc'].map(unit=>contactPatch(K,root,sim,unit,quality));
 const orbit=otherSectors(K,site,sim,colors);
 const iron=keep(new T.IcosahedronGeometry(1,1));
 if(chart.space||chart.ocean)for(const r of chart.rocks)mesh(site,iron,colors.scree,r.x,r.y,r.z,.32,r.z,.11).scale.set(r.size,r.size*(chart.ocean?1.57:.8),r.size);
 const probes=chart.probes.map(p=>{
  const g=node(root,p.id,p.x,p.y,p.z);
  C(g,colors.hard,.36,.48,0,-.83,0);C(g,colors.steel,.073,3,0,.49,0);C(g,colors.ochre,.24,1,0,.46,0);
  const led=C(g,colors.red,.19,.27,0,1.94,0);return {p,led,g};
 });
 batchStatics(K,site);
 let water;
 if(chart.ocean){
  const waterMat=keep(new T.MeshStandardMaterial({color:0x287482,metalness:.31,roughness:.27,transparent:true,opacity:.77,side:T.DoubleSide}));
  const geo=keep(new T.PlaneGeometry(1250,1250,98,98));geo.rotateX(-half);
  water=mesh(root,geo,waterMat,0,-.17,0);water.castShadow=false;
 }
 let stars,planet,cloud,spaceBackdrop;
 if(chart.nested||chart.space){
  spaceBackdrop=node(root,'starlight');
  stars=buildStars(T,quality>.65?2700:1200,2800);spaceBackdrop.add(stars);
  stars.material.transparent=true;stars.material.fog=false;
  planet=buildPlanet(T,{radius:chart.space?470:212,seed:3,color:0x76878a});
  planet.position.set(...(chart.space?[640,-290,1320]:[-496,810,450]));spaceBackdrop.add(planet);
  spaceBackdrop.traverse(o=>{if(o.geometry)keep(o.geometry);if(o.material)keep(o.material);});
 }
 const clouds=[];
 if(chart.air){
  const c=document.createElement('canvas');c.width=128;c.height=64;
  const x=c.getContext('2d'),r=rng('cloud-'+chart.world);
  for(let n=0;n<68;n++){
   const X=26+76*r(),Y=19+26*r(),a=x.createRadialGradient(X,Y,0,X,Y,15+r()*8);
   a.addColorStop(0,'rgba(215,228,228,.26)');a.addColorStop(1,'rgba(171,201,216,0)');
   x.fillStyle=a;x.fillRect(0,0,c.width,c.height);
  }
  const map=keep(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;
  cloud=keep(new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:.42}));
  for(let i=0;i<34;i++){
   const o=new T.Sprite(cloud);o.position.set((r()-.5)*1400,r()*200+147,420-r()*1360);
   o.scale.set(185+r()*190,37+r()*59,1);clouds.push(o);root.add(o);
  }
 }
 let lastSea=-1;
 function update(dt,focus){
  const t=s.time,altitude=chart.space?900:chart.nested||chart.air?focus.y:0;
  const vacuum=clamp((altitude-220)/438,0,1),turbulence=chart.air?Math.max(0,1-Math.abs(altitude-257)/84):0;
  const below=chart.ocean&&focus.y<-.3,hangar=chart.nested&&focus.y>762&&planar(focus,CARRIER)<42;
  sky.copy(below?sea:air).lerp(dark,vacuum);fog.color.copy(sky);
  fog.density=below?.026:hangar?.0011:chart.space?.000115:.0023*(1-vacuum)*clamp(1-altitude*.0022,.22,1)+.0041*turbulence;
  sun.target.position.set(focus.x,focus.y,focus.z);sun.position.copy(sun.target.position).add(new T.Vector3(-56,87,-35));
  sun.intensity=hangar?.81:below?.67:2.44+vacuum*.71;
  ambient.intensity=hangar?1.11:below?1.21:1.75-vacuum*.91;
  if(hang){
   hang.carrier.visible=altitude>410;
   const open=s.launch?clamp((1.86-s.launch)/1.7,0,1):s.main.airborne?1:0;
   for(const {a,door} of hang.bay)door.position.x=a*(8.1+open*15.3);
   for(const light of hang.lights)light.intensity=hangar?163:0;
  }
  if(stars){stars.position.set(focus.x,focus.y,focus.z);stars.material.opacity=vacuum;spaceBackdrop.visible=altitude>240;planet.userData.step?.(t);}
  for(const project of patches)project();
  if(orbit)orbit.update(s.main,dt,t,{turntable:true});
  for(const c of clouds)c.position.x+=dt*1.15;
  if(water&&t-lastSea>.09){
   lastSea=t;const pos=water.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)pos.setY(i,waveAt(pos.getX(i)*.091,pos.getZ(i)*.08,t)*1.8);
   pos.needsUpdate=true;water.geometry.computeVertexNormals();
  }
  for(const {p,led,g} of probes){
   g.visible=planar(focus,p)<600;
   led.material=s.surveyed.includes(p.id)?colors.blue:Math.sin(t*7)<.3?colors.red:colors.white;
  }
 }
 return {colors,ambient,sun,update,dispose(){scene.background=original.background;scene.fog=original.fog;}};
}
