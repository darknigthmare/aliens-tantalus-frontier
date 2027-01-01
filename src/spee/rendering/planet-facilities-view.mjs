// A field office, gate or plaque uses its simulation footprint. The authored
// V204 places retain all their individual silhouettes, findings and solids.
import {makeYardSet} from './motor-forms.mjs';
import {fuse} from './site-view.mjs';
import {buildLandmark} from './landmarks-view.mjs';

const PI=Math.PI,HALF=PI/2;
function packed(K,g){
 const out=fuse(K.T,g);
 out.traverse(o=>{if(o.geometry)K.keep(o.geometry);});return out;
}
function materials({metal}){
 return {slate:metal(0x263336),steel:metal(0x9ca6a3,.51,.51),grey:metal(0x657472),wall:metal(0x8a9286),
  olive:metal(0x45513f),orange:metal(0xd37434),gold:metal(0xdaa148),paint:metal(0xd7d6bc),
  tile:metal(0x414844,.9,.09),seal:metal(0x121a1b,.8,.16),blue:metal(0x203f4b,.42,.46),
  ember:metal(0xcf4f24,.4,.24,0xff6828,1.3),mint:metal(0x71d9af,.33,.32,0x68f9bd,1.9),
  lamp:metal(0xe4f6fd,.48,.34,0xc3eeff,1.53)};
}
function floor(K,parent,q,ground){
 const {T,keep,mesh}=K,side=q.r,slip=q.apron;
 const half=[0,side*.5,side, ...Array.from({length:7},(_,i)=>side+slip*(i+1)/7)];
 const levels=[...half.slice(1).reverse().map(v=>-v),...half],n=levels.length;
 const g=keep(new T.PlaneGeometry(1,1,n-1,n-1)),p=g.attributes.position;
 const colors=[],hue=new T.Color(),soil=new T.Color(q.hall?0x494e49:0x787263);
 for(let i=0;i<p.count;i++){
  const x=levels[i%n],z=levels[Math.floor(i/n)],d=Math.max(Math.abs(x),Math.abs(z));
  p.setXYZ(i,x,ground(x+q.x,z+q.z)-q.y+.018,z);
  hue.copy(soil).multiplyScalar(d>side?.57:1);colors.push(hue.r,hue.g,hue.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const m=keep(new T.MeshStandardMaterial({roughness:.92,metalness:.18,vertexColors:true}));
 mesh(parent,g,m).name='settled-apron';
}
function plate(K,parent,q,part,at,w,h,lang,reverse=false){
 const {T,keep,mesh}=K;
 const c=document.createElement('canvas');c.width=640;c.height=352;
 const ctx=c.getContext('2d'),texture=keep(new T.CanvasTexture(c));
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const face=mesh(parent,keep(new T.PlaneGeometry(w,h)),
  keep(new T.MeshBasicMaterial({map:texture,toneMapped:false})),...at,0,reverse?0:PI);
 face.name='field-console-'+part;
 let last='';
 return state=>{
  const fr=lang()!=='en',m=q.marker,control=q.control,t=state.facilities.work;
  const work=t?.id===m.id?Math.ceil(t.left*10):0;
  const key=[fr,control.powered,control.recorded,control.opened,control.channel,work].join('/');
  if(last===key)return;last=key;
  const l=(a,b)=>fr?a:b;
  const mint='#98f8cf',dark='#0d1715',red='#ff9957',paper='#e2e8d0';
  ctx.fillStyle=dark;ctx.fillRect(0,0,c.width,c.height);
  function line(text,y,size,color=paper){
   ctx.font='bold '+size+'px monospace';ctx.fillStyle=color;ctx.fillText(String(text).toUpperCase(),29,y,580);
  }
  ctx.fillStyle=control.powered?mint:red;ctx.fillRect(0,0,640,63);
  line(m.bodyId+'  /  '+l('POSTE DE SURFACE','SURFACE POST'),43,33,dark);
  line(fr?m.fr:m.en,123,47);
  line((m.lat*180/PI).toFixed(5)+'°   '+(m.lon*180/PI).toFixed(5)+'°',175,30,'#95b9ac');
  ctx.fillStyle='#49635b';ctx.fillRect(29,200,580,3);
  const channel=q.signal&&part==='terminal';
  const label=part==='supply'?control.powered?l('CIRCUIT FERMÉ','CIRCUIT ON'):l('DISJONCTEUR','BREAKER'):
   part==='gate'?control.opened?l('SAS OUVERT','HATCH OPEN'):l('SAS FERMÉ','HATCH CLOSED'):
   channel?l('AZIMUT','BEARING')+' '+control.channel*45+'°  →  '+q.channel*45+'°':
   control.recorded?l('RELEVÉ ARCHIVÉ','SURVEY LOGGED'):l('POINT DE RELEVÉ','SURVEY POINT');
  line(label,261,40,control.powered?mint:red);
  line(work?(work/10).toFixed(1)+' s':q.shore?l('RELAIS CÔTIER','SHORE RELAY'):l('TERMINAL LOCAL','LOCAL TERMINAL'),320,30);
  for(let i=0;i<8;i++){
   ctx.fillStyle=i===(channel?control.channel:0)?mint:'#445f55';
   ctx.fillRect(433+23*i,292,15,28);
  }
  texture.needsUpdate=true;
 };
}
function shape(K,g,q,mat,b){
 const [x0,y0,z0]=b.min,[x1,y1,z1]=b.max;
 return K.box(g,mat,x1-x0,y1-y0,z1-z0,(x1+x0)*.5-q.x,(y1+y0)*.5-q.y,(z1+z0)*.5-q.z);
}
function serviceHall(K,g,q,M){
 const {box:B,cyl:C,rod,mesh,T,keep}=K;
 const scheme=q.marker.kind==='fort'?M.olive:q.marker.kind==='city'?M.grey:M.wall;
 for(const b of q.boxes){
  const k=b.id.slice(q.marker.id.length+1);
  if(k.startsWith('hatch'))continue;
  const own=/annex|side|rear|front/.test(k)?scheme:k==='terminal'||k==='supply'?M.slate:M.grey;
  shape(K,g,q,own,b);
  if(k.startsWith('annex')){
   const x=(b.min[0]+b.max[0])/2-q.x,h=b.max[1]-q.y;
   for(let y=1.6;y<h;y+=2.6){
    B(g,M.blue,4.2,.89,.16,x,y,-2.68);
    for(let n=-2;n<=2;n++)B(g,M.steel,.12,1,.21,x+n,y,-2.67);
    B(g,M.steel,4.98,.12,9.52,x,y+.74,2);
    B(g,M.ember,.42,.3,.06,x+.45,y,-2.8);
   }
   B(g,M.slate,5.08,.21,9.76,x,h+.1,2);
  }
  if(k.startsWith('watch')){
   const x=(b.min[0]+b.max[0])/2-q.x;
   B(g,M.slate,3.8,.22,3.8,x,6.8,-8);B(g,M.gold,3.18,.44,3.18,x,5.28,-8);
   B(g,M.blue,3.15,.88,3.15,x,6.06,-8);C(g,M.ember,.15,.46,x,7.23,-8);
  }
  if(k==='aerial'){
   for(let i=0;i<5;i++)B(g,i%2?M.paint:M.orange,1.53,.81,1.53,-7.5,4.1+1.5*i,4);
   C(g,M.ember,.14,.56,-7.5,11.67,4);
  }
  if(k==='observatory'){
   mesh(g,keep(new T.SphereGeometry(2.07,24,12,0,2*PI,0,HALF)),M.steel,7.4,4.4,4.5);
   C(g,M.seal,2.18,.24,7.4,4.4,4.5);
  }
 }
 for(const i of [-1,1]){
  B(g,M.seal,.22,2.83,.48,i*1.27,1.39,-3.8);
  B(g,M.orange,.19,2.8,.51,i*1.26,1.39,-3.8);
  B(g,M.steel,.42,3.72,.44,i*4.42,1.83,-3.84);
  B(g,M.grey,.41,3.72,.48,i*4.42,1.83,3.84);
  B(g,M.seal,2.9,.26,.1,i*2.9,2.14,-3.98);
  B(g,M.gold,.099,.042,6.4,i*1.11,.031,-6.8);
  B(g,M.blue,.16,2.5,7.18,i*4.61,1.84,.12);
  for(let j=0;j<7;j++)B(g,M.wall,.24,2.74,.19,i*4.63,1.81,-3+j);
  B(g,M.seal,.3,.24,4.17,i*2.66,3.08,.16);
  B(g,M.lamp,.18,.11,3.73,i*2.66,2.96,.16);
  B(g,M.grey,.71,.084,7.9,i*3.94,.04,.05);
 }
 for(let i=0;i<5;i++){
  B(g,M.grey,8.2,.16,.13,0,3.22,-2.78+i*1.45);
  B(g,M.slate,.77,.036,2.3,-3.61,.12+i*.24,1.91);
 }
 for(let i=0;i<8;i++)B(g,i%2?M.gold:M.seal,.25,.16,.06,-1.06+i*.30,2.89,-4.06,0,0,-.49);
 B(g,M.slate,9.66,.25,8.74,0,3.55,0);
 B(g,M.seal,2.7,.28,.66,0,2.8,-3.98);
 B(g,M.steel,1.82,.107,.63,0,1.332,2.41);
 B(g,M.slate,2.25,1.28,.34,0,1.965,2.28);
 B(g,M.seal,.91,.58,.35,-2.95,1.54,-4.48);
 for(let j=0;j<6;j++)B(g,j%2?M.ember:M.mint,.12,.061,.17,-.67+j*.25,1.27,2.1);
 C(g,M.steel,.11,2.3,3.18,4.6,2.47);
 for(let i=0;i<4;i++)C(g,M.orange,.16,.22,3.18,4.62+i*.32,2.47);
 C(g,M.ember,.1,.25,3.18,5.9,2.47);
 rod(g,M.grey,[-3.72,3.99,2.6],[-3.72,3.99,-2.2],.27);
 for(let j=0;j<6;j++)B(g,M.seal,.46,.32,3.21,-1.62+j*.61,3.78,.11);
}
function monument(K,g,q,M){
 const {box:B,cyl:C,ball,rod}=K;
 if(q.marker.kind==='heritage'){
  const lunar=q.marker.bodyId==='moon';
  B(g,M.slate,2.34,.19,2.34,0,.19,.6);
  for(const s of [-1,1])for(const j of [-1,1]){
   rod(g,M.steel,[.58*s,1.1,.6+.58*j],[1.35*s,.21,.6+1.35*j],.052);
   C(g,M.gold,.239,.11,s*1.38,.19,.6+1.38*j);
   B(g,M.orange,.2,.11,.45,s*2.27,.1,.6+2.42*j);
  }
  if(lunar){
   C(g,M.gold,1.11,1.34,0,1.26,.6);
   C(g,M.seal,1.16,.19,0,1.9,.6);
   C(g,M.steel,.55,.42,0,2.16,.6);
   B(g,M.orange,.73,.68,.21,0,1.3,-.48);
  }else{
   B(g,M.paint,1.89,.78,1.52,0,1.12,.6);
   B(g,M.blue,3.8,.09,.81,0,1.22,.6,0,0,.14);
   C(g,M.steel,.076,1.1,.31,1.85,.29);
   B(g,M.seal,.66,.23,.22,.31,2.25,.25);
   ball(g,M.gold,.16,.19,.11,.52,2.25,.12);
  }
 }else if(q.marker.kind==='wreck'){
  B(g,M.slate,6.3,2.34,3.9,0,1.11,.8,.03,.13,.06);
  B(g,M.orange,1.3,2.46,3.91,-1.8,1.12,.8,0,.1,.06);
  B(g,M.blue,2.31,.86,.27,.25,1.46,-1.13);
  B(g,M.seal,2.4,2.42,2.49,-4.1,1.05,3.6,.21,.31,.16);
  for(let i=0;i<4;i++)C(g,M.steel,.29,1.25,-2.7+.48*i,2,.77,PI*.3);
 }
}
function nearView(T,parent,q,lang){
 const K=makeYardSet(T),M=materials(K),{node,box:B,metal,cyl:C,rod,keep,mesh}=K;
 const root=node(parent,'visit-'+q.marker.id),flat=node(null,'fixtures'),screens=[],leaves=[];
 let dish=null,lamp=null;
 if(q.hall){
  serviceHall(K,flat,q,M);
  const title=lang()==='en'?q.marker.en:q.marker.fr;
  K.stencil(root,title,3.8,.46,-2.16,3.51,-4.41,PI);
  for(const side of [-1,1]){
   const leaf=node(root,'sliding-hatch',side*.6,0,-3.8);
   B(leaf,M.grey,1.19,2.7,.22,0,1.35,0);
   B(leaf,M.slate,.93,2.36,.24,0,1.35,0);
   B(leaf,M.blue,.66,.42,.25,0,1.91,0);
   B(leaf,M.orange,.084,2.66,.25,-side*.54,1.35,0);
   for(const z of [-1,1])B(leaf,M.paint,.7,.07,.07,0,.62,z*.13);
   leaves.push(leaf);
  }
  screens.push(plate(K,root,q,'terminal',[0,1.965,2.101],2.08,1.14,lang));
  screens.push(plate(K,root,q,'supply',[-2.95,1.54,-4.67],.85,.468,lang));
  for(const side of [-1,1]){
   B(root,M.slate,.77,.53,.26,1.76,1.45,-3.8+side*.26);
   screens.push(plate(K,root,q,'gate',[1.76,1.45,-3.8+side*.4],.724,.398,lang,side>0));
  }
  lamp=B(root,M.ember,1.62,.092,.057,0,2.78,-4.32);
  if(q.signal){
   const pipe=metal(0x646e6a);
   C(root,M.slate,.73,.22,0,4,.06);
   C(root,M.steel,.21,1.7,0,4.76,.06);
   dish=node(root,'surface-dish',0,5.63,.06);
   const cradle=node(dish,'bearing-cradle');
   cradle.rotation.x=.96;
   const shell=keep(new T.SphereGeometry(2.5,26,10,0,PI*2,PI-.97,.97));
   const bowl=keep(new T.MeshStandardMaterial({color:0xb8b8b2,roughness:.48,metalness:.47,side:T.DoubleSide}));
   mesh(cradle,shell,bowl,0,2.44,0);
   for(let j=0;j<3;j++){
    const a=PI*2*j/3;rod(cradle,pipe,[Math.sin(a)*1.84,.77,Math.cos(a)*1.84],[0,2.14,0],.042);
   }
   C(cradle,M.gold,.22,.33,0,2.16,0);
  }
 }else{
  if(q.marker.landmarkId){
   const model=buildLandmark(T,q.marker.landmarkId,fuse);
   model.name='origin-'+q.marker.landmarkId;
   model.traverse(o=>{if(o.geometry)keep(o.geometry);});root.add(model);
  }else monument(K,flat,q,M);
  const z=q.contacts[0].z-q.z;
  C(root,M.steel,.121,.94,0,.51,z);
  B(root,M.grey,.86,.14,.67,0,.092,z);
  B(root,M.slate,1.59,.964,.21,0,1.283,z);
  screens.push(plate(K,root,q,'plaque',[0,1.283,z-.112],1.53,.842,lang));
  C(root,M.orange,.084,1.7,.795,.91,z);
  lamp=C(root,M.ember,.075,.23,.795,1.824,z);
 }
 root.add(packed(K,flat));
 return {root,dispose(){K.drop();root.removeFromParent();},update(s){
  const c=q.control,job=s.facilities.work;
  lamp.material=(q.hall?c.powered:c.recorded)?M.mint:M.ember;
  leaves.forEach((g,i)=>g.position.x=(i===0?-1:1)*(.6+c.gate*1.23));
  if(dish){
   const active=job?.id===q.marker.id&&(job.action==='siteBack'||job.action==='siteChannel');
   const shift=active?(1-job.left/.62)*(job.action==='siteBack'?-1:1):0;
   dish.rotation.y=-(c.channel+shift)*PI/4;
  }
  for(const show of screens)show(s);
 }};
}
export function createFacilityView(K,parent,site,lang){
 if(!site.facilities.sites.length)return null;
 const {T,node,keep}=K,M=materials(K);
 const root=node(parent,'survey-installations'),rows=[];
 const light=keep(new T.PointLight(0xffefd7,0,8,1.65));root.add(light);
 for(const q of site.facilities.sites){
  const mount=node(root,'post-'+q.marker.id,q.x,q.y,q.z),hull=node(null,'profile');
  floor(K,mount,q,site.land.ground);
  for(const b of q.boxes)if(!q.leaves.includes(b))shape(K,hull,q,M.grey,b);
  const far=packed(K,hull);mount.add(far);
  rows.push({q,mount,far,close:null});
 }
 function remove(row){row.close?.dispose();row.close=null;}
 function update(){
  const s=site.state,p=s.role==='ship'?s.main:s.role==='apc'?s.apc:s.player;
  light.intensity=0;
  let min=Infinity;
  for(const row of rows){
   const {q,mount,far}=row,d=Math.hypot(q.x-p.x,q.z-p.z);
   if(d<155&&!row.close)row.close=nearView(T,mount,q,lang);
   if(d>225&&row.close)remove(row);
   far.visible=!row.close;mount.visible=d<1750;
   row.close?.update(s);
   if(q.hall&&q.control.powered&&d<14&&d<min){
    min=d;light.position.set(q.x,q.y+2.88,q.z);light.intensity=9.6;
   }
  }
 }
 return {root,update,dispose(){rows.forEach(remove);root.removeFromParent();}};
}
