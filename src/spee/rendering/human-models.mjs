// V195 — Human figures from sculpted meshes: two bodies on one skeleton, cloth draped in Blender, M3 armour after the technical manual.
// The files come from tools/spee-assets (see its README). This module binds them to the joints that figures.mjs animates.
import {glovePair} from './glove-seams.mjs';
import {fitTriggerGlove} from './trigger-contact.mjs';
import {fitArmorShell} from './armor-wear.mjs';
import {paintSurface} from './paint-shop.mjs';
import {enhance} from './surface-maps.mjs';
import {rng} from '../game/site.mjs';
import {CAMO,finishById} from '../game/wardrobe.mjs';
import {signMaterial} from './marine-marks.mjs';
let T=null;const lib={},mats=new Map(),geos=new Map();
export const humansReady=()=>Boolean(lib.male&&lib.female);
// parse(url) -> glTF scene; image(url) -> texture. Both belong to the page, so this file needs no loader of its own.
export async function loadHumans(three,{parse,image,urls}){
 T=three;await Promise.all(['male','female'].map(async sex=>{
  const [gltf,a,b,n]=await Promise.all([parse(urls[sex]),image(urls[sex+'A']),image(urls[sex+'B']),image(urls[sex+'N'])]);const parts={};let rig=null,names=null;
  gltf.scene.traverse(o=>{if(o.userData.rig)rig=JSON.parse(o.userData.rig);if(o.isSkinnedMesh)names=o.skeleton.bones.map(q=>q.name);});
  gltf.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const own=o.skeleton.bones.map(q=>q.name);let p=o,slot=o.material.name;while(p.parent&&!p.userData.part&&p.parent.isGroup&&p.parent.children.some(c=>c.isSkinnedMesh)&&p.parent!==gltf.scene)p=p.parent;
   const id=(p===o?o.name:p.name).replace(/[._]?\d{3}(_\d+)?$/,'').replace(/_\d+$/,'');(parts[id]??=[]).push({geo:o.geometry,slot,morph:o.morphTargetDictionary??{},names:own});});
  for(const [id,list] of Object.entries(parts)){for(const q of list)if(q.slot.endsWith('~')){const near=list.find(p=>p.slot===q.slot.slice(0,-1)&&!p.far);if(near)near.far=q.geo.index;}parts[id]=list.filter(q=>!q.slot.endsWith('~'));}
  for(const t of [a,b,n]){t.colorSpace=T.NoColorSpace;t.flipY=false;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=8;t.needsUpdate=true;}
  const M=n0=>new T.Matrix4().fromArray(rig.bones[n0]);const inv={},rest={};for(const k of Object.keys(rig.bones)){rest[k]=M(k);inv[k]=M(k).invert();}
  lib[sex]={sex,parts,rig,names,rest,inv,face:{a,b,n}};}));
 return lib;}

const std=(key,make)=>{let m=mats.get(key);if(!m){m=make();mats.set(key,m);}return m;};
const phys=(kind,color,rough,metal=0,extra={},uniforms=null)=>{const {vertex=true,...rest}=extra;const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,vertexColors:vertex,...rest});if(uniforms)m.userData.uniforms=uniforms;return kind?enhance(m,kind):m;};
const palette=name=>(CAMO[name]??CAMO.olive).map(c=>new T.Color(c));
const camoU=(pal,scale)=>({uC0:{value:pal[0]},uC1:{value:pal[1]},uC2:{value:pal[2]},uC3:{value:pal[3]},uCs:{value:scale}});
const cloth=(c,o,kind='cloth')=>c==='camo'?std('camo'+o.camo,()=>phys('camo',0xffffff,.93,0,{},camoU(palette(o.camo),9))):std(kind+c+Boolean(o.sealed),()=>phys(o.sealed?'suit':'cloth',c,o.sealed?.6:.93));
const plates=(c,o)=>o.top==='camo'&&o.camo&&!o.solid?std('plate'+o.camo+c,()=>phys('armorcamo',0xffffff,.62,.05,{},camoU(palette(o.camo).map(q=>q.lerp(new T.Color(c),.3).multiplyScalar(.9)),7.5))):std('plate'+c,()=>phys('paint',c,.58,.12));
const SLOTS={dark:[0x101214,.55,.35,'arms'],gun:[0x15171a,.42,.75,'arms'],gund:[0x1d2022,.45,.7,'arms'],steel:[0x8f9496,.36,.85,'arms'],steelw:[0x9a9c98,.4,.8,'arms'],rubber:[0x0d0d0d,.92,0,'suit'],web:[0x3b3a2c,.95,0,'cloth'],hull:[0x4b5140,.6,.2,'paint'],white:[0xd8d6cb,.6,0,'paint'],red:[0x8c1f17,.6,0,'paint'],yellow:[0xb78a22,.55,.1,'paint'],brass:[0x8a6a2c,.35,.9,'arms']};
// Field kit: cloth, paint and signs that follow the look.
const FIELD={pouch:o=>std('pouch'+(o.camo??''),()=>phys('cloth',o.camo?palette(o.camo)[1].clone().multiplyScalar(.8):0x3d3f30,.95)),capcloth:o=>o.top==='camo'?cloth('camo',o):cloth(typeof o.legs==='number'?o.legs:0x4a4f38,o),helm:o=>std('helm'+(o.armor??0),()=>phys('paint',o.armor??0x33352e,.5,.15)),grip:()=>std('gripk',()=>phys('arms',0x17120e,.6)),shade:()=>std('shade',()=>new T.MeshStandardMaterial({color:0x16110b,roughness:.04,metalness:.75,transparent:true,opacity:.86})),gold:()=>std('goldk',()=>phys('arms',0xb08d3e,.25,.95)),leaf:()=>std('leaf',()=>phys('cloth',0x3a2214,.85)),ash:()=>std('ashk',()=>new T.MeshStandardMaterial({color:0x5a5550,roughness:.9,emissive:0xff4a10,emissiveIntensity:.5})),screen:()=>std('screenk',()=>new T.MeshStandardMaterial({color:0x04140c,roughness:.2,emissive:0x4fd8a4,emissiveIntensity:.8})),bandana:o=>o.bandana?std('bandana'+o.bandana,()=>phys('cloth',o.bandana,.95)):signMaterial(T,'bandana')};
const SIGN={d_cross:()=>'cross',d_flares:()=>'flares',d_flag:()=>'flag',d_rank:()=>'rank',d_wing:()=>'wing',d_name:()=>'tape',d_chestL:o=>o.marks?.markChest,d_chestR:o=>o.marks?.markChest!=='name'&&o.name?'name':null,d_back:o=>o.marks?.markBack,d_helmL:o=>o.marks?.markHelm,d_helmR:o=>o.marks?.markHelm==='tally'?'braindead':null,d_helmB:o=>o.marks?.markHelm==='tally'?'eight':null};
const ageing={field:.29,damaged:.65,'acid-scarred':.94};
const textile=new Set(['cloth','armor','plates','roll','jk','camo','boot','helm','capcloth']);
const sleeves=new Set(['long','longUnder','shirtUnder','shirt','jacket']);
const sleeveCache=new WeakMap();
function material(slot,o,L){
 if(o.headTint&&['m10','bandana','flight','cap','headset'].includes(o.part)&&['armor','bandana','capcloth','helm','camo','gun'].includes(slot)){
  return slot==='armor'||slot==='helm'?plates(o.headTint,{...o,solid:true}):cloth(o.headTint,o);
 }
 if(o.lensTint&&o.part==='aviators'&&slot==='shade')return std('glass'+o.lensTint,()=>new T.MeshStandardMaterial({color:o.lensTint,roughness:.08,metalness:.45,transparent:true,opacity:o.lensTint===0x839d9c?.42:.88}));
 if(o.coatId&&['armor','plates','helm'].includes(slot)){
  const choice=finishById(o.coatId),colour=choice.look;
  const src=std('armour-'+o.coatId,()=>phys('paint',colour.body,colour.bodyRough??.64,colour.bodyMetal??.26));
  return paintSurface(T,src,choice,Math.max(ageing[o.wear]??0,choice.id==='acid'?.56:choice.id==='worn'?.28:0),.66);
 }
 const original=tailor(slot,o,L);
 if(!original||!textile.has(slot))return original;
 const wear=ageing[o.part==='legs'?o.legWear??o.wear:o.wear]??0;
 const surface=wear?paintSurface(T,original,{id:'cloth',look:{}},wear,1.4):original;
 // The archive shirt and sleeves share one skinned mesh. The seam follows
 // the bind pose so the two dyes stay separate as the elbows move.
 if(!['cloth','jk'].includes(slot)||!sleeves.has(o.part)||o.sleeve===undefined||o.sleeve===(slot==='jk'?o.jk:o.top)&&(!o.sleeveCamo||o.sleeveCamo===o.camo))return surface;
 const cache=sleeveCache.get(surface)??new Map();
 sleeveCache.set(surface,cache);
 const key=[o.sleeve,o.sleeveCamo,L.sex,o.sleeveWear].join(':');
 if(!cache.has(key)){
  const m=surface.clone(),compile=surface.onBeforeCompile,prior=surface.customProgramCacheKey;
  const swatch=o.sleeve==='camo'?palette(o.sleeveCamo??o.camo):[new T.Color(o.sleeve),new T.Color(o.sleeve)];
  const seam=L.sex==='male'?.182:.162;
  m.onBeforeCompile=s=>{
   compile(s);
   Object.assign(s.uniforms,{uSleeve:{value:swatch[0]},uSleeveB:{value:swatch[1]},uSeam:{value:seam},uSleeveAge:{value:ageing[o.sleeveWear]??0}});
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSleeve,uSleeveB;uniform float uSeam,uSleeveAge;')
    .replace('#include <roughnessmap_fragment>',`{
     float seam=smoothstep(uSeam-.009,uSeam+.01,abs(vO.x));
     float dye=vn(vO*17.);
     vec3 thread=mix(uSleeve,uSleeveB,smoothstep(.43,.58,dye));
     diffuseColor.rgb=mix(diffuseColor.rgb,thread*(.88+.23*dye)*(1.-uSleeveAge*.32),seam);
    }
    #include <roughnessmap_fragment>`);
  };
  m.customProgramCacheKey=()=>prior()+'-sleeve';
  cache.set(key,m);
 }
 return cache.get(key);
}
function tailor(slot,o,L){
 if(FIELD[slot])return FIELD[slot](o);if(slot.startsWith('d_')){const k=SIGN[slot]?.(o);return k&&k!=='none'?signMaterial(T,k,o):null;}
 if(slot==='armor'&&o.alloy)return std('alloy'+o.armor,()=>phys('paint',o.armor,.32,.78));
 if(slot==='armor')return plates(o.armor??0x5b6049,o);if(slot==='plates')return plates(o.plates??o.armor??0x5b6049,o.plates?{...o,solid:true}:o);
 if(slot==='cloth'){
  if(o.part==='legs')return cloth(o.legs,o.legCamo?{...o,camo:o.legCamo}:o);
  return cloth(o.top,o);
 }if(slot==='roll'&&o.sleeve!==undefined)return cloth(o.sleeve,o.sleeveCamo?{...o,camo:o.sleeveCamo}:o);if(slot==='roll')return o.top==='camo'?std('roll'+o.camo,()=>phys('cloth',palette(o.camo)[3].clone().lerp(new T.Color(0xffffff),.15),.95)):cloth(o.top,o);if(slot==='tee')return std('tee'+(o.tee??''),()=>phys('cloth',o.tee??0x8b8a78,.95));
 if(slot==='jk')return std('jk'+o.jk,()=>phys('cloth',o.jk,.92));if(slot==='camo')return o.top==='camo'?cloth('camo',o):cloth(o.legs==='camo'?0x4a4f38:o.legs,o);
 if(slot==='boot')return std('boot'+o.boots,()=>phys('suit',o.boots,.52));if(slot==='glove')return std('glove'+(o.glove??0),()=>phys('cloth',o.glove??0x23231e,.9));
 if(slot==='skin')return o.joe?std('joeskin',()=>phys('joe',0xd9cfc0,.36)):std('skin'+o.skin,()=>phys('skin',o.skin,.56));
 if(slot==='face')return std('face'+[L.sex,o.skin,o.hairC,o.beard,o.joe,o.shaved].join(),()=>phys(o.joe?'joeface':'face',o.joe?0xd9cfc0:o.skin,o.joe?.36:.54,0,{map:L.face.a,normalMap:L.face.n,normalScale:new T.Vector2(1,1)},{uFaceB:{value:L.face.b},uHair:{value:new T.Color(o.hairC)},uBeard:{value:o.beard??0},uScalp:{value:o.shaved?.5:1},uLip:{value:L.sex==='female'?.62:.42}}));
 if(slot==='lock')return std('lock'+o.hairC,()=>phys('lock',o.hairC,.55,0,{side:T.DoubleSide}));
 if(slot==='eye')return std('eye'+o.iris+Boolean(o.joe),()=>o.joe?new T.MeshStandardMaterial({color:0xffffff,emissive:0xf3efe2,emissiveIntensity:.55,map:irisMap(0xcfd8d8,true),roughness:.1}):new T.MeshPhysicalMaterial({map:irisMap(o.iris),roughness:.22,clearcoat:1,clearcoatRoughness:.03}));
 if(slot==='lash')return std('lash',()=>{const m=new T.MeshStandardMaterial({color:0x0c0908,roughness:.8,side:T.DoubleSide,alphaTest:.5,alphaMap:lashMap()});return m;});
 if(slot==='lamp')return std('lamp',()=>new T.MeshStandardMaterial({color:0xffffff,emissive:0xeaf4ff,emissiveIntensity:2.4}));if(slot==='glass')return std('glass',()=>new T.MeshStandardMaterial({color:0x101a22,roughness:.05,metalness:.9}));
 const s=SLOTS[slot]??SLOTS.dark;return std('s'+slot,()=>phys(s[3],s[0],s[1],s[2]));}
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.anisotropy=8;return t;};
function irisMap(hex,joe=false){const t=canvas(256,256,x=>{const r=rng('iris'+hex);x.fillStyle=joe?'#e8e6df':'#cfc6bd';x.fillRect(0,0,256,256);let g=x.createRadialGradient(128,128,60,128,128,132);g.addColorStop(0,'rgba(255,250,244,.55)');g.addColorStop(1,'rgba(150,92,78,.85)');x.fillStyle=g;x.fillRect(0,0,256,256);
  x.strokeStyle='rgba(170,60,50,.22)';for(let i=0;i<34;i++){const a=r()*6.28;x.lineWidth=.5+r();x.beginPath();let R=130,b=a;x.moveTo(128+Math.cos(b)*R,128+Math.sin(b)*R);for(let k=0;k<6;k++){R-=7+r()*5;b+=(r()-.5)*.14;x.lineTo(128+Math.cos(b)*R,128+Math.sin(b)*R);}x.stroke();}
  const R=64,c=new T.Color(hex),css=(k,a=1)=>`rgba(${[c.r,c.g,c.b].map(v=>Math.round(Math.min(1,Math.pow(v,.4545)*k)*255)).join()},${a})`;x.beginPath();x.arc(128,128,R,0,7);x.fillStyle=css(.62);x.fill();for(let i=0;i<260;i++){const a=r()*6.283,q=20+r()*8,w=R-3-r()*8;x.strokeStyle=css(.5+r()*1.05,.5);x.lineWidth=.6+r()*1.1;x.beginPath();x.moveTo(128+Math.cos(a)*q,128+Math.sin(a)*q);x.lineTo(128+Math.cos(a+(r()-.5)*.1)*w,128+Math.sin(a+(r()-.5)*.1)*w);x.stroke();}
  g=x.createRadialGradient(128,128,R*.72,128,128,R+5);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.72,'rgba(8,8,10,.62)');g.addColorStop(1,'rgba(20,16,14,0)');x.fillStyle=g;x.beginPath();x.arc(128,128,R+5,0,7);x.fill();x.fillStyle='#050506';x.beginPath();x.arc(128,128,25,0,7);x.fill();
  g=x.createLinearGradient(0,40,0,120);g.addColorStop(0,'rgba(30,16,12,.62)');g.addColorStop(1,'rgba(30,16,12,0)');x.fillStyle=g;x.fillRect(0,0,256,130);});t.colorSpace=T.SRGBColorSpace;t.flipY=false;return t;}
let _lash=null;const lashMap=()=>_lash??=canvas(256,64,x=>{x.fillStyle='#000';x.fillRect(0,0,256,64);const r=rng('lash');x.strokeStyle='#fff';for(let i=0;i<74;i++){const u=i/74*256,l=36+r()*26;x.lineWidth=2.1;x.beginPath();x.moveTo(u,64);x.quadraticCurveTo(u+(u-128)*.04,64-l*.5,u+(u-128)*.09+(r()-.5)*4,64-l);x.stroke();}x.fillStyle='#fff';x.fillRect(0,59,256,5);});

// Every person has their own bone structure: shape weights drawn from the seed are folded into the geometry once.
const traits=(L,seed,age)=>{const r=rng('who'+seed+L.sex);return L.rig.shapes.map(n=>n==='age'?age:Math.max(-1.1,Math.min(1.1,(r()+r()+r()-1.5)*1.5)));};
function shaped(L,part,seed,age){const src=part.geo,p=src.attributes.position.clone(),M=src.morphAttributes.position;traits(L,seed,age).forEach((w,q)=>{const m=M?.[part.morph[L.rig.shapes[q]]];if(m)for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+m.getX(i)*w,p.getY(i)+m.getY(i)*w,p.getZ(i)+m.getZ(i)*w);});return p;}
function faceGeo(L,part,seed,age){const key=L.sex+seed+age;let g=geos.get(key);if(g)return g;const src=part.geo,d=part.morph,M=src.morphAttributes.position,p=shaped(L,part,seed,age);g=new T.BufferGeometry();for(const k of Object.keys(src.attributes))g.setAttribute(k,src.attributes[k]);g.setIndex(src.index);
 g.deleteAttribute('normal');g.setAttribute('position',p);g.computeVertexNormals();weldNormals(g);g.morphAttributes.position=['blink','talk'].map(n=>M[d[n]]);g.morphTargetsRelative=true;geos.set(key,g);return g;}
// Same vertices, fewer triangles: what a figure wears beyond a few metres.
function farGeo(g,index){if(!index)return g;if(g.userData.far)return g.userData.far;const f=new T.BufferGeometry();for(const k of Object.keys(g.attributes))f.setAttribute(k,g.attributes[k]);if(g.morphAttributes.position)f.morphAttributes.position=g.morphAttributes.position;f.morphTargetsRelative=g.morphTargetsRelative;f.setIndex(index);f.boundingSphere=g.boundingSphere;Object.defineProperty(g.userData,'far',{value:f,enumerable:false});return f;}
function weldNormals(g){const p=g.attributes.position,n=g.attributes.normal,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();const e=m.get(k);e?e.push(i):m.set(k,[i]);}for(const e of m.values())if(e.length>1){let x=0,y=0,z=0;for(const i of e){x+=n.getX(i);y+=n.getY(i);z+=n.getZ(i);}const l=Math.hypot(x,y,z)||1;for(const i of e)n.setXYZ(i,x/l,y/l,z/l);}}

// Hair: thin layers above the scalp, cut into strands by the shader. Each cut is a length for every place on the head.
const CUTS={
 crew:{n:10,len:(u,v,z)=>.004+.011*u,flow:[0,-.1,.35],gauge:760},buzz:{n:6,len:()=>.004,flow:[0,0,0],gauge:900},
 side:{n:16,len:(u,v,z)=>.006+.030*u*u+.006*Math.max(0,z),flow:[.55,-.25,.1],gauge:640},curls:{n:16,len:(u)=>.012+.020*u,flow:[0,0,0],gauge:420,curl:1},
 tied:{n:12,len:u=>.007+.004*u,flow:[0,-.15,-1.6],gauge:760},
 swept:{n:18,len:(u,v,z)=>.010+.024*u,flow:[.12,-.45,-1],gauge:680},bob:{n:20,len:(u,v,z)=>.014+.026*u+(z<-.2?.02:0),flow:[.1,-1.1,-.35],gauge:640}};
function hairGeo(L,part,cut,seed,age){const key='hair'+L.sex+cut+seed+'|'+age;let g=geos.get(key);if(g)return g;const c=CUTS[cut]??{n:7,len:()=>.0035+(cut==='beard'?.006:0),flow:[0,-.5,.1],gauge:760},s=part.geo,p=shaped(L,part,seed,age),nn=s.attributes.normal,col=s.attributes.color,N=c.n,cnt=p.count,H=L.rig.headC,k=L.rig.k,P=new Float32Array(cnt*N*3),Q=new Float32Array(cnt*N*3),R=new Float32Array(cnt*N*3),E=new Float32Array(cnt*N*2),SI=new Uint16Array(cnt*N*4),SW=new Float32Array(cnt*N*4),I=[];
 for(let l=0;l<N;l++)for(let i=0;i<cnt;i++){const o=l*cnt+i,x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=nn.getX(i),ny=nn.getY(i),nz=nn.getZ(i),u=Math.max(0,Math.min(1,(y-L.rig.eye[1]-.035*k)/(.075*k))),t=l/(N-1),d=col.getX(i),len=c.len(u,ny,nz)*(.35+.65*d)*k;let fx=c.flow[0]*(cut==='side'?1:Math.sign(x)*Math.min(1,Math.abs(x)/.03)),fy=c.flow[1],fz=c.flow[2];const dn=fx*nx+fy*ny+fz*nz;fx-=dn*nx;fy-=dn*ny;fz-=dn*nz;const b=len*t*t*1.15,h=len*t*(1-.28*t*Math.min(1,Math.hypot(...c.flow)))+.0006;P.set([x+nx*h+fx*b,y+ny*h+fy*b,z+nz*h+fz*b],o*3);Q.set([nx,ny,nz],o*3);R.set([x,y,z],o*3);E.set([t,d],o*2);for(let q=0;q<4;q++){SI[o*4+q]=s.attributes.skinIndex.getComponent(i,q);SW[o*4+q]=s.attributes.skinWeight.getComponent(i,q);}}
 const ix=s.index.array;for(let l=0;l<N;l++)for(let i=0;i<ix.length;i++)I.push(ix[i]+l*cnt);g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('aRoot',new T.BufferAttribute(R,3));g.setAttribute('aL',new T.BufferAttribute(E,2));g.setAttribute('skinIndex',new T.BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.BufferAttribute(SW,4));g.setIndex(I);const tk=s.morphAttributes.position?.[part.morph.talk];if(tk){const M=new Float32Array(cnt*N*3);for(let l=0;l<N;l++)for(let i=0;i<cnt*3;i++)M[l*cnt*3+i]=tk.array[i];g.morphAttributes.position=[new T.BufferAttribute(M,3)];g.morphTargetsRelative=true;}{const T0=[],n=ix.length;for(let l=0;l<N;l+=Math.max(1,Math.floor(N/4)))for(let i=0;i<n;i++)T0.push(I[l*n+i]);g.userData.thin=new T.BufferAttribute(cnt*N<65536?new Uint16Array(T0):new Uint32Array(T0),1);}g.userData.gauge=c.gauge;g.userData.curl=c.curl??0;geos.set(key,g);return g;}

const IRIS=[0x5a3a20,0x3d6a86,0x4e6b46,0x2f2018,0x7a8a90];
// Keep trigger flexion on the firing hand. The two shipped blend shapes affect both hands.
// Scale the two sides independently. Only the closed grip needs fingertip stabilisation.
const grips=new WeakMap();
function supportPose(q,curl,trigger,L,off=null){
 if(!curl&&!trigger&&!off||q.morph.grip===undefined||q.morph.trig===undefined)return q.geo;
 const src=q.geo,position=src.attributes.position;
 const cache=grips.get(src)??new Map();grips.set(src,cache);
 const variant=(curl||0)+'/'+(trigger?.id??'')+'/'+(off?.id??'');
 if(!cache.has(variant)){
  const g=src.clone();
  for(const [name,targets] of Object.entries(g.morphAttributes)){
   const rest=src.attributes[name];
   if(!rest)continue;
   for(const [index,left,right] of [[q.morph.grip,off?.curl??(curl||1),trigger?.curl??1],[q.morph.trig,off?.index??(curl?0:1),trigger?.index??1]]){
    const target=targets[index];if(!target)continue;
    for(let i=0;i<position.count;i++){
     const ratio=position.getX(i)>0?left:right;
     if(ratio===1)continue;
     for(let c=0;c<target.itemSize;c++){
      const v=g.morphTargetsRelative?0:rest.getComponent(i,c);
      target.setComponent(i,c,v+(target.getComponent(i,c)-v)*ratio);
     }
    }
   }
  }
  if(trigger)fitTriggerGlove(T,L,q,g,trigger);
  if(off)fitTriggerGlove(T,L,q,g,off);
  cache.set(variant,g);
 }
 return cache.get(variant);
}
export function buildModelHuman(o,{sex='male',skin=0xc99773,hairHex=0x15110f,seed=0,scale=1,outfit,only=null,child=false,headgear=null,wearsHelmet=false,bald=false,age=.2,extras=null,supportCurl=0,triggerPose=null,offPose=null}={}){
 const L=lib[sex],R=L.rest,root=new T.Group(),body=new T.Group();root.add(body);const B={},P=n=>new T.Vector3().setFromMatrixPosition(R[n]),mk=(n,parent=body)=>{const g=new T.Bone();g.name=n;parent.add(g);B[n]=g;return g;};
 for(const n of ['pelvis','spine','chest','neck','head','bellL','bellR']){mk(n);B[n].position.copy(P(n));}
 const limb=(a,b)=>({a:mk(a),b:mk(b)}),len=(a,b)=>P(a).distanceTo(P(b)),arms=[],legs=[];
 for(const s of ['R','L']){const A=limb('up'+s,'fore'+s);A.la=len('up'+s,'fore'+s);A.lb=len('fore'+s,'hand'+s);arms.push(A);const local=(n,p)=>{const g=mk(n,B[p]),m=new T.Matrix4().multiplyMatrices(L.inv[p],R[n]);m.decompose(g.position,g.quaternion,g.scale);g.userData.rest=g.quaternion.clone();return g;};A.twist=local('twist'+s,'fore'+s);A.hand=local('hand'+s,'fore'+s);
  const G=limb('thigh'+s,'shin'+s);G.la=len('thigh'+s,'shin'+s);G.lb=len('shin'+s,'foot'+s);G.b.userData.foot=local('foot'+s,'shin'+s);legs.push(G);}
 for(const n of ['upR','foreR','upL','foreL','thighR','shinR','thighL','shinL']){R[n].decompose(B[n].position,B[n].quaternion,B[n].scale);}
 const pv=P('pelvis'),ch=P('chest'),sh=P('upL'),hd=P('head'),hip=P('thighL'),fit={k:L.rig.k,py:P('footL').y+(legs[0].la+legs[0].lb)*.985+pv.y-hip.y,chest:ch.y-pv.y,sh:sh.sub(ch),head:[hd.y-ch.y,hd.z],neck:[P('neck').y-ch.y,P('neck').z],hip:hip.sub(pv),ankle:P('footL').y,arm:arms[0].la+arms[0].lb,splay:Math.atan2(R.footL.elements[8],R.footL.elements[10]),grip:L.rig.grip};
 const opt={...o,skin,hairC:hairHex,iris:IRIS[(seed*7+3)%5],shaved:bald||!hairHex,jk:o.coat??(typeof o.jacket==='number'?o.jacket:[0x54606a,0x6e5b48,0x4e5a43,0x7a4e3b][seed%4])};const beardy=sex==='male'&&!o.joe&&!child?[0,.35,.15,.55,0,.8,.25][seed%7]:0;opt.beard=beardy;
 const arm=L.parts.arms?.[0],mitt=L.parts.gloves?.[0];
 const handsFit=(o.armor||o.sealed)&&only!=='legs'&&arm&&mitt&&L.parts.arms.length===1&&L.parts.gloves.length===1?
  glovePair(supportPose(arm,supportCurl,triggerPose,L,offPose),supportPose(mitt,supportCurl,triggerPose,L,offPose),arm,mitt):null;
 const lid=.26+((seed*5)%7)*.018,faceMeshes=[],hands=[],lods=[];let headgearMicrophone=false;const wear=(name,{part=name,remap=null}={})=>{for(const q of L.parts[name]??[]){if(['m10','flight','headset'].includes(name))headgearMicrophone=true;const slot=remap?.[q.slot]??q.slot,mt=material(slot,{...opt,part},L);if(!mt)continue;const g=name==='head'?faceGeo(L,q,seed%23,age):name==='arms'||name==='gloves'?handsFit?.[name]??supportPose(q,supportCurl,triggerPose,L,offPose):q.geo,m=new T.SkinnedMesh(g,mt);m.name=name;m.userData.surface=slot;if(o.plating)fitArmorShell(m,name,slot,o.plating);if(slot.startsWith('d_'))m.renderOrder=2;bind(m,q);if(q.far)lods.push([m,g,farGeo(g,q.far)]);if(name==='head'||name==='lashes')faceMeshes.push([m,name==='head'?{blink:0,talk:1}:q.morph]);if(name==='arms'||name==='gloves')hands.push([m,q.morph]);if(name==='lashes')m.castShadow=false;}};
 const skel=new Map(),bind=(m,q)=>{const k=q.names.join();let s=skel.get(k);if(!s){s=new T.Skeleton(q.names.map(n=>B[n]),q.names.map(n=>L.inv[n]));skel.set(k,s);}m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.bindMode='attached';body.add(m);m.bind(s,new T.Matrix4());if(m.morphTargetInfluences)m.morphTargetInfluences.fill(0);};
 if(only==='arms'){const long=!o.rolled&&!o.bare;if(o.jacket||o.coat)wear('jacket');else if(long)wear('long');else if(o.rolled){wear('shirt');wear('rolls');}wear('arms');if(o.armor||o.sealed)wear('gloves');const h={root,body,pelvis:B.pelvis,spine:B.spine,chest:B.chest,neck:B.neck,head:B.head,arms,legs,bells:[B.bellR,B.bellL],fit,pose({grip=0,trigger=0}){for(const [m,d] of hands){m.morphTargetInfluences[d.grip]=grip;m.morphTargetInfluences[d.trig]=trigger;}}};return h;}
 // V218: the legs alone, for the eyes that look down at them.
 if(only==='legs'){const armored=Boolean(o.armor)&&!o.jacket&&!o.coat;wear(!L.parts.bloused||o.coat||o.jacket||o.sealed||o.wings||!armored&&!o.camo?'trousers':armored&&o.greaves!==false?'bloused':'booted',{part:'legs'});wear('boots');if(armored&&o.greaves!==false||o.plating&&o.greaves)wear('greaves');if(o.plating&&o.kit?.includes('kneepads'))wear('kneepads');return {root,body,pelvis:B.pelvis,spine:B.spine,chest:B.chest,neck:B.neck,head:B.head,arms,legs,fit};}
 wear('head');wear('eyes');if(!o.joe)wear('lashes');const long=!o.rolled&&!o.bare,armored=Boolean(o.armor)&&!o.jacket&&!o.coat;
 if(o.jacket||o.coat){wear('jacket');wear('teeCollar');if(o.coat)wear('coat');}
 else if(o.bare)wear('tank');else if(long){wear(armored?'longUnder':'long');wear('collar');}else{wear(armored?'shirtUnder':'shirt');wear('rolls');wear('teeCollar');}
 if(o.harness&&!o.armor&&!o.jacket&&!o.coat)wear('braces');
 wear('arms');if(o.armor||o.sealed)wear('gloves');wear(!L.parts.bloused||o.coat||o.jacket||o.sealed||o.wings||!armored&&!o.camo?'trousers':armored&&o.greaves!==false?'bloused':'booted',{part:'legs'});wear('boots');if(!o.coat&&!(o.jacket&&!o.armor))wear('belt');
 if(!armored&&o.plating&&o.greaves)wear('greaves');
 if(armored){wear('m3',{remap:null});if(o.lamp)wear('lamp');if(!o.noBells)wear('bells',{remap:{armor:'plates'}});if(o.greaves!==false)wear('greaves');wear('gear');for(const n of ['markL','markR','markBack'])wear(n);}
 const sculpted=L.parts.flight&&['m10','dark','flight','cap','bandana'].includes(wearsHelmet)?wearsHelmet==='dark'?'m10':wearsHelmet:wearsHelmet==='m10'?'m10':null;if(sculpted){wear(sculpted);if(sculpted==='m10')wear('markHelm');}
 if(L.parts.flight&&!o.jacket&&!o.coat&&!o.joe&&!o.bare&&(o.rank||o.camo&&outfit==='marine'))wear(long?'patchLong':'patchShort');if(o.wings)wear('wings');
 for(const n of new Set(o.kit??[]))if(n!==sculpted)wear(n);
 const f=new T.Group();B.head.add(f);f.position.set(L.rig.headC[0],L.rig.headC[1]-hd.y,L.rig.headC[2]-hd.z);f.scale.setScalar(L.rig.k*1.04);
 const strands=(name,cut,mul=1)=>{for(const q of L.parts[name]??[]){const g=hairGeo(L,q,cut,seed%23,age),m=new T.SkinnedMesh(g,std('strand'+hairHex+g.userData.gauge+g.userData.curl,()=>phys('strand',hairHex,.7,0,{vertex:false,side:T.DoubleSide},{uGauge:{value:g.userData.gauge},uCurl:{value:g.userData.curl}})));m.name='hair';bind(m,q);lods.push([m,g,farGeo(g,g.userData.thin)]);if(g.morphAttributes.position)faceMeshes.push([m,{talk:0}]);m.castShadow=false;}};
 const cuts=sex==='female'?['bun','bob','curls','tail','side','bun','swept']:['crew','side','crew','curls','buzz','swept'];
 if(!bald&&!o.joe&&!o.shaved&&!(wearsHelmet&&['mask','sealed','flight'].includes(wearsHelmet))){const cut=o.cut??(outfit==='marine'&&sex==='male'?['crew','buzz','crew','side'][seed%4]:cuts[(seed*3+1)%cuts.length]);strands('scalp',wearsHelmet?'buzz':cut==='bun'||cut==='tail'?'tied':cut==='bob'?'crew':cut);if(['bun','tail','bob'].includes(cut)&&(!wearsHelmet||cut==='bun'&&wearsHelmet==='cap'||cut==='tail'&&['cap','bandana'].includes(wearsHelmet)))wear(cut);}if(beardy>.5&&wearsHelmet!=='mask')strands('beard','beard');
 if(wearsHelmet&&(!sculpted||wearsHelmet==='dark')&&headgear)headgear(f,Boolean(sculpted));
 root.scale.setScalar(scale);if(child){B.head.scale.setScalar(1.26);B.neck.scale.setScalar(.92);}const h={root,body,pelvis:B.pelvis,spine:B.spine,chest:B.chest,neck:B.neck,head:B.head,eyeOffset:new T.Vector3(...L.rig.eye).sub(hd),arms,legs,bells:[B.bellR,B.bellL],restUp:['R','L'].map(s=>new T.Quaternion().setFromRotationMatrix(R['up'+s])),weapon:null,kind:'human',headgearMicrophone,phase:seed*1.7,seed,t:0,blend:0,fall:0,outfit,fit,model:true,f,skeletons:[...skel.values()],
  // Near figures use every triangle; the others the light version of each part.
  detail(far){if(far===h.far)return;h.far=far;for(const [m,a,b] of lods)m.geometry=far?b:a;},
  // 0 open .. 1 closed. Relaxed lids already cover the top of the iris.
  pose({grip=0,trigger=0,blink=0,talk=0}){for(const [m,d] of hands){m.morphTargetInfluences[d.grip]=grip;m.morphTargetInfluences[d.trig]=trigger;}for(const [m,d] of faceMeshes){if(d.blink!==undefined)m.morphTargetInfluences[d.blink]=lid+(1-lid)*blink;if(d.talk!==undefined)m.morphTargetInfluences[d.talk]=talk;}}};
 extras?.(h);return h;}
