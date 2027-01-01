import {eggSeedScale,eggHuskYScale} from '../game/egg-husk.mjs';
import {armProfile,modelWeapon} from '../core/armory.mjs';
import {armPaint} from './paint-shop.mjs';
export {setArmWear,tickPaint} from './paint-shop.mjs';
import {finishArm,primitiveArm,feedMesh,serviceArm} from './weapon-parts.mjs';
import {fitWeaponFallback,ownFallbackParts} from './weapon-fallback-envelope.mjs';
import {buildHandWelder} from './hand-welder-view.mjs';
import {carriage,supportedBody} from './smartgun-support.mjs';
import {createSmartgunHms} from './smartgun-hms-view.mjs';
// V192 — Articulated figures, held weapons and vehicles built from primitives. Limbs are solved from hand and foot targets,
// so feet stay planted and both hands stay on the weapon. Forward is +Z, the figure's right side is -X.
import {loadHumans,humansReady,buildModelHuman} from './human-models.mjs';
import {loadMachines,machineReady,buildMachine} from './machine-models.mjs';
export {loadHumans,loadMachines,loadXenos,humansReady as figuresReady};
import {enhance} from './surface-maps.mjs';
import {rng} from '../game/site.mjs';
import {loadXenos,xenoReady,buildXenoModel,buildBroodModel} from './xeno-models.mjs';
import {CAMO,finishById} from '../game/wardrobe.mjs';
let T=null;const geo=new Map(),mats=new Map();
export function initFigures(three){T=three;}
const G=(key,make)=>{let g=geo.get(key);if(!g){g=make();geo.set(key,g);}return g;};
const boxG=(w,h,d)=>G(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d));
const ballG=(r,a=14,b=10)=>G(`s${r},${a},${b}`,()=>new T.SphereGeometry(r,a,b));
const cylG=(a,b,h,n=12)=>G(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n));
const capG=(r,l,n=10)=>G(`k${r},${l},${n}`,()=>new T.CapsuleGeometry(r,l,4,n));
// Rounded plate: a box whose corners are pulled toward an ellipsoid. Armour, packs and heads stop looking like bricks.
const plateG=(w,h,d,k=.35)=>G(`p${w},${h},${d},${k}`,()=>{const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,v=new T.Vector3();
 for(let i=0;i<p.count;i++){v.set(p.getX(i)/w*2,p.getY(i)/h*2,p.getZ(i)/d*2);const L=v.length()||1,m=Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)),s=1-k+k*m/L*1.25;p.setXYZ(i,v.x*s*w/2,v.y*s*h/2,v.z*s*d/2);}
 g.computeVertexNormals();return g;});
// Family of each named surface: it decides the relief, the wear, the sheen and whether light travels under it.
const KINDS={camo:'cloth',cloth:'cloth',jk:'cloth',vest:'cloth',cuff:'cloth',suit:'suit',rub:'suit',wood:'arms',wbody:'arms',gun:'arms',gund:'arms',grip:'arms',bonew:'skin',hole:null,web:'cloth',glove:'cloth',hd:'paint',pbed:'cloth',skin:'skin',joe:'skin',yt:'skin',lip:'skin',hair:'hair',dr:'hair',xeno:'chitin',xd:'chitin',xb:'chitin',neo:'flesh',resin:'flesh',bio:'chitin',egg:'flesh',egl:'flesh',fh:'flesh',fh2:'flesh',spec:'flesh',tooth:null,eye:null,iris:null,visor:null,ud4g:null,ud4:'hull',ud4d:'hull',m577:'hull',m577d:'hull',tyre:'suit',dwin:null,lens:null,pilot:null,led:null,mask:'paint',crop:'flesh'};
export function mat(name,color,{rough=.75,metal=.1,map=null,emissive=0,glow=0,opacity=1,vertex=false}={}){
 const k=name+color+rough+metal+glow+opacity+vertex+(map?.uuid??'');let m=mats.get(k);if(!m){m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,map,emissive,emissiveIntensity:glow,transparent:opacity<1,opacity,vertexColors:vertex});const f=name.startsWith('dome')?'dome':name.startsWith('door')?'hull':name.startsWith('bk')||name==='slab'||name==='conc'?'building':name in KINDS?KINDS[name]:'paint';if(f&&!glow&&opacity===1)enhance(m,f);m.userData.surface=name;mats.set(k,m);}return m;}
// Lofted body: rings [height, half width, half depth, z offset] joined by a smooth skin. One surface instead of stacked balls.
const loft=(key,rings,seg=28,pow=2.3)=>G('l'+key,()=>{const P=[],I=[],U=[],n=rings.length,fine=[];
 for(let i=0;i<n-1;i++)for(let q=0;q<4;q++){const t=q/4,a=rings[Math.max(0,i-1)],b=rings[i],c=rings[i+1],d=rings[Math.min(n-1,i+2)];fine.push([0,1,2,3].map(k=>{const A=a[k]??0,B=b[k]??0,C=c[k]??0,D=d[k]??0;return .5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t*t+(3*B-A-3*C+D)*t*t*t);}));}fine.push(rings[n-1].map(v=>v));
 fine.forEach(([y,rx,rz,z=0],i)=>{for(let s=0;s<=seg;s++){const a=s/seg*6.28318,c=Math.cos(a),q=Math.sin(a),e=2/pow;P.push(Math.sign(c)*Math.abs(c)**e*Math.max(.001,rx),y,z+Math.sign(q)*Math.abs(q)**e*Math.max(.001,rz));U.push(s/seg*2,i/fine.length*1.5);}});
 const w=seg+1,up=fine.at(-1)[0]>fine[0][0];for(let i=0;i<fine.length-1;i++)for(let s=0;s<seg;s++){const a=i*w+s,b=a+1,c=a+w,d=c+1;up?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c);}
 for(const e of [0,fine.length-1]){const c=P.length/3,f=fine[e];P.push(0,f[0],f[3]??0);U.push(0,0);for(let s=0;s<seg;s++){const a=e*w+s;(e===0)===up?I.push(c,a,a+1):I.push(c,a+1,a);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 // Close the seam: first and last column share one normal.
 const N=g.attributes.normal;for(let i=0;i<fine.length;i++){const a=i*w,b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),L=Math.hypot(x,y,z)||1;N.setXYZ(a,x/L,y/L,z/L);N.setXYZ(b,x/L,y/L,z/L);}return g;});
// A human head from one sphere: sockets, brow, nose, cheekbones, lips, jaw and chin are displacements; brows, lips and shave are vertex colours.
const headGeo=(seed,male,hairHex,joe)=>G(`hd${seed%7}${male}${hairHex}${joe}`,()=>{const r=rng('face'+seed%7),g=new T.SphereGeometry(1,96,76),p=g.attributes.position,col=[],bump=(x,y,z,X,Y,Z,s)=>Math.exp(-((x-X)**2+(y-Y)**2+(z-Z)**2)/(s*s)),sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);},v=k=>(r()-.5)*k;
 const nw=1+v(.4),nl=1+v(.3),jw=(male?.9:.8)+v(.1),br=(male?1:.4)+v(.3),ck=1+v(.6),lp=(male?.8:1.15)+v(.3),mw=1+v(.16),hc=new T.Color(hairHex);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x),low=Math.max(0,-y);let X=x*.0765,Y=y*.113,Z=z*.0935,o=0;
  // Skull: jaw narrows, back of the head swells, the face itself is flatter than a ball.
  X*=1-low*low*(1-jw)*1.5-Math.max(0,low-.55)*.5*Math.max(0,z);if(z<0){Z*=1+.1*Math.max(0,y+.3);X*=1+.05*Math.max(0,y);if(y<-.35)Z*=1-(-.35-y)*.55;}else Z*=1-.1*Math.max(0,y-.35)-.09*(1-ax);
  const F=sm(.1,.45,z);
  // Sockets, brow ridge, cheekbone, hollow of the cheek, temple.
  o-=.0088*bump(ax,y,z,.4,.09,.9,.19);o+=.0058*br*bump(ax,y,z,.34,.31,.88,.19);o+=.0062*ck*bump(ax,y,z,.6,-.13,.78,.24);o-=.005*bump(ax,y,z,.55,-.48,.68,.22);o-=.003*bump(ax,y,z,.86,.3,.4,.25);
  // Nose: a ridge that leaves the brow at nothing, grows down to the tip and turns under; wings on each side.
  const up=Math.max(0,Math.min(1,(.2-y)/.41)),nose=y>-.21?up**1.25:sm(-.335,-.21,y),wd=(.068+.045*sm(.1,-.18,y))*nw;o+=F*(.0152*nl*nose+.003*sm(.26,.1,y)*sm(-.2,.05,y))*Math.exp(-((ax/wd)**2.4));o+=.0062*nw*bump(ax,y,z,.125*nw,-.245,.95,.062);o-=.004*bump(ax,y,z,.25,-.25,.93,.07);
  // Mouth: philtrum, two lips, the line between them, the fold under the lower one, chin.
  const mx=ax/(.3*mw),M=F*Math.exp(-(mx**4));o-=.0026*F*Math.exp(-((ax/.035)**2))*sm(-.42,-.37,y)*sm(-.29,-.34,y);o+=.0062*lp*M*Math.exp(-(((y+.435)/.042)**2))+.0072*lp*M*Math.exp(-(((y+.548)/.05)**2))*(1-.25*mx*mx);o+=.0042*F*bump(ax*.6,y,z,0,-.48,.88,.27);
  o-=.0058*F*Math.exp(-(((y+.487+.02*mx*mx)/.017)**2))*Math.exp(-((ax/(.33*mw))**6));o-=.0042*F*Math.exp(-((ax/.2)**2))*Math.exp(-(((y+.645)/.045)**2));o+=.0078*(male?1.1:.8)*bump(x,y,z,0,-.8,.62,.2);
  const L=Math.hypot(X,Y,Z);p.setXYZ(i,X*(1+o/L*.5),Y*(1+o/L*.25),Z+o*(z>0?1:.3)*1.15);
  const yl=y+.012*Math.cos(Math.min(1,mx)*3.1),lips=joe?0:M*sm(-.395,-.415,yl)*sm(-.61,-.575,y),bl=.335+.05*sm(.16,.46,ax)-.09*sm(.5,.72,ax),brow=joe?0:F*sm(.13,.2,ax)*sm(.72,.58,ax)*Math.exp(-(((y-bl)/(.036-.018*sm(.3,.7,ax)))**2))*(male?1:.8),rosy=.55*bump(ax,y,z,.6,-.2,.78,.24)+.3*bump(x,y,z,0,-.2,1,.12),
   sock=bump(ax,y,z,.4,.1,.9,.16),under=F*(bump(ax*.7,y,z,0,-.315,.95,.055)*.4+Math.exp(-((ax/.2)**2))*Math.exp(-(((y+.65)/.035)**2))*.2),nost=F*Math.exp(-(((ax-.062)/.03)**2)-(((y+.3)/.022)**2)),line=F*Math.exp(-((ax/(.31*mw))**6))*Math.exp(-(((y+.487+.02*mx*mx)/.013)**2)),shave=male&&!joe&&seed%3!==1?Math.max(0,Math.min(1,(-.33-y)*4))*(z>-.2?1:0)*.2*(1-lips):0;
  let c=[1-lips*.14,1-lips*.42-rosy*.12,1-lips*.38-rosy*.13];const q=(1-sock*.2)*(1-under)*(1-nost*.75)*(1-line*.62);c=c.map((w,k)=>w*q*(1-brow*.88-shave)+[hc.r,hc.g,hc.b][k]*brow*.75+.1*shave);col.push(...c);}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;});
// Closed-lid sphere with the opening painted on it: lashes, iris, pupil and tear line keep their place at any distance.
const eyeGeo=()=>G('eyeball',()=>{const g=new T.SphereGeometry(.0148,24,18),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)>0?.5+p.getX(i)/.0296:0,p.getZ(i)>0?.5+p.getY(i)/.0296:0);return g;});
const eyeMats=new Map();function eyeMat(skin,tint,hair){const k=skin+'|'+tint+hair;if(eyeMats.has(k))return eyeMats.get(k);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),css=n=>'#'+n.toString(16).padStart(6,'0'),shape=()=>{x.beginPath();x.moveTo(20,140);x.bezierCurveTo(60,82,168,74,236,122);x.bezierCurveTo(190,172,84,180,20,140);x.closePath();};
 x.fillStyle=css(skin);x.fillRect(0,0,256,256);x.strokeStyle='rgba(60,20,12,.35)';x.lineWidth=6;x.beginPath();x.moveTo(22,112);x.bezierCurveTo(70,50,170,44,240,98);x.stroke();x.save();shape();x.clip();x.fillStyle='#d9d2c8';x.fillRect(0,0,256,256);
 const ir=['#4a2c16','#5a6a4a','#4a6c88','#2a1a10'][tint];x.fillStyle='#14100c';x.beginPath();x.arc(130,122,45,0,7);x.fill();x.fillStyle=ir;x.beginPath();x.arc(130,122,41,0,7);x.fill();for(let i=0;i<40;i++){x.strokeStyle=i%2?'rgba(255,230,190,.16)':'rgba(0,0,0,.25)';x.lineWidth=2;x.beginPath();x.moveTo(130+Math.cos(i*.157)*19,122+Math.sin(i*.157)*19);x.lineTo(130+Math.cos(i*.157)*39,122+Math.sin(i*.157)*39);x.stroke();}
 x.fillStyle='#030202';x.beginPath();x.arc(130,122,18,0,7);x.fill();const g=x.createLinearGradient(0,78,0,128);g.addColorStop(0,'rgba(20,8,4,.75)');g.addColorStop(1,'rgba(20,8,4,0)');x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(114,106,6,0,7);x.fill();x.restore();
 x.strokeStyle='#1c100b';x.lineWidth=8;x.beginPath();x.moveTo(20,140);x.bezierCurveTo(60,82,168,74,238,122);x.stroke();x.strokeStyle='rgba(90,40,30,.5)';x.lineWidth=4;x.beginPath();x.moveTo(20,140);x.bezierCurveTo(84,180,190,172,236,122);x.stroke();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardMaterial({map:t,roughness:.38});eyeMats.set(k,m);return m;}
// Tapered limb with muscle: rings run down from the joint.
const limbGeo=(key,la,rs)=>loft('m'+key,rs.map(([t,a,b,z])=>[-t*la,a,b??a,z??0]),18,2);
const camos=new Map();
// Woodland-style blotches in the palette asked for, with a faint ripstop grid.
function camoMap(name='olive'){
 if(camos.has(name))return camos.get(name);const pal=CAMO[name]??CAMO.olive,c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),q=rng('camo'+name);x.fillStyle=pal[0];x.fillRect(0,0,256,256);
 for(const [k,n,s] of [[1,20,1],[2,13,.8],[3,10,.55],[1,22,.35],[2,18,.3]]){x.fillStyle=pal[k];for(let i=0;i<n;i++){const X=q()*256,Y=q()*256,R=(14+q()*24)*s,a=q()*6.28,pts=Array.from({length:9},(_,z)=>{const w=a+z*.698,l=R*(.55+q()*.8);return [Math.cos(w)*l*1.5,Math.sin(w)*l*.8];});for(const ox of [-256,0,256])for(const oy of [-256,0,256]){x.beginPath();pts.forEach(([u,v],z)=>{const [u2,v2]=pts[(z+1)%9],mx=X+ox+(u+u2)/2,my=Y+oy+(v+v2)/2;z?x.quadraticCurveTo(X+ox+u,Y+oy+v,mx,my):x.moveTo(mx,my);});x.closePath();x.fill();}}}
 x.strokeStyle='rgba(0,0,0,.09)';for(let i=0;i<256;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke();}
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=8;camos.set(name,m);return m;}
const add=(parent,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};

const vA=()=>new T.Vector3();
let _x,_y,_z,_m,_d,_k,_p,_q;
function tmp(){if(!_x){_x=vA();_y=vA();_z=vA();_m=new T.Matrix4();_d=vA();_k=vA();_p=vA();_q=vA();}}
function perpendicular(out,axis,pole){
 out.copy(pole).addScaledVector(axis,-pole.dot(axis));
 if(out.lengthSq()<1e-12){
  if(Math.abs(axis.z)<.85)out.set(0,0,1);else out.set(1,0,0);
  out.addScaledVector(axis,-out.dot(axis));
 }
 return out.normalize();
}
// Segment length runs down -Y. A folded elbow can pass directly through the
// pole. Using the common bend plane prevents a half turn and a sheared wrist.
function aim(seg,a,b,pole,plane=false){
 _y.copy(a).sub(b).normalize();
 if(plane){_x.crossVectors(_p,_d).normalize();_z.crossVectors(_x,_y);}
 else{perpendicular(_z,_y,pole);_x.crossVectors(_y,_z);}
 _m.makeBasis(_x,_y,_z);seg.quaternion.setFromRotationMatrix(_m);seg.position.copy(a);
}
// Two-bone reach. The joint bends toward the pole; an unreachable target straightens the limb without stretching it.
function reach(limb,root,target,pole){tmp();const {a,b,la,lb}=limb;_d.copy(target).sub(root);if(_d.lengthSq()<1e-16)_d.set(0,0,1e-8);const L=Math.min(la+lb-.004,Math.max(.05,Math.abs(la-lb)+.004,_d.length()));_d.normalize();const c=(la*la+L*L-lb*lb)/(2*la*L),h=la*Math.sqrt(Math.max(0,1-c*c));
 perpendicular(_p,_d,pole);_k.copy(root).addScaledVector(_d,la*c).addScaledVector(_p,h);_q.copy(root).addScaledVector(_d,L);aim(a,root,_k,_p,true);const e=limb.end??(limb.end=vA());e.copy(_q);aim(b,_k,_q,_p,true);return e;}

// --- Weapons: origin at the pistol grip, muzzle toward +Z ------------------------------------------------------------
// Two materials carry the finish chosen at the armoury: the furniture and the working metal.
let paintJob=finishById('issue').look;
const body=()=>mat('wbody',paintJob.body,{rough:paintJob.bodyRough??.6,metal:paintJob.bodyMetal??.3}),steel=()=>mat('gun',paintJob.metal,{rough:.4,metal:.7}),dark=()=>mat('gund',0x0b0c0d,{rough:.7,metal:.4}),wood=()=>mat('wood',0x3b2a1c),lens=()=>mat('lens',0x1a2c44,{rough:.04,metal:.9});
// Thin side profile in the (z,y) plane with a small chamfer: receivers, stocks, magazines.
const slab=(key,pts,w,bevel=.004)=>G('w'+key,()=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w-bevel*2,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});g.translate(0,0,-(w-bevel*2)/2);g.rotateY(-Math.PI/2);return g;});
const tube=(g,m,r,z0,z1,y=0,x=0,n=18,r2=r)=>add(g,cylG(r2,r,+(z1-z0).toFixed(4),n),m,x,y,(z0+z1)/2,Math.PI/2);
const ringsOn=(g,m,r,z0,z1,n,y=0,w=.007)=>{for(let i=0;i<n;i++)tube(g,m,r,z0+(z1-z0)*i/(n-1||1)-w/2,z0+(z1-z0)*i/(n-1||1)+w/2,y);};
const gripOn=(g,z=0,y=0)=>{const k=add(g,slab('grip',[[-.03,-.118],[.012,-.122],[.034,.004],[-.018,.012]],.03,.008),steel(),0,y,z);for(let i=0;i<4;i++)add(g,boxG(.034,.003,.03),dark(),0,y-.035-i*.02,z-.004-i*.0035,-.15);add(g,G('guard',()=>new T.TorusGeometry(.028,.0035,8,20,Math.PI)),steel(),0,y-.004,z+.052,Math.PI,Math.PI/2);add(g,boxG(.006,.026,.007),dark(),0,y-.012,z+.045,.25);return k;};
const railOn=(g,z0,z1,y,w=.018)=>{add(g,boxG(w,.007,+(z1-z0).toFixed(3)),steel(),0,y,(z0+z1)/2);for(let z=z0+.008;z<z1;z+=.016)add(g,boxG(w+.004,.005,.007),steel(),0,y+.005,z);};
const scopeOn=(parent,z,y,L=.2,r=.018)=>{const g=group(parent);g.name=parent.name==='socket-optic'?'scope':'issue-optic';tube(g,steel(),r,z,z+L,y);tube(g,steel(),r*1.45,z+L-.05,z+L,y);tube(g,steel(),r*1.25,z-.02,z+.03,y);add(g,cylG(r*1.3,r*1.3,.003,18),lens(),0,y,z+L+.001,Math.PI/2);add(g,cylG(r*1.1,r*1.1,.003,18),lens(),0,y,z-.021,Math.PI/2);for(const q of [.05,L-.07])add(g,boxG(.014,.03,.018),steel(),0,y-r-.008,z+q);};
const screws=(g,x,pts)=>{for(const [z,y] of pts)for(const s of [-1,1])add(g,cylG(.0045,.0045,.004,10),dark(),s*x,y,z,0,0,Math.PI/2);};
const vents=(g,x,z0,n,y,d=.022)=>{for(let i=0;i<n;i++)for(const s of [-1,1])add(g,boxG(.003,.011,.013),dark(),s*x,y,z0+i*d);};
const primitives=()=>({T,G,boxG,cylG,plateG,ballG,slab,add,group,body,steel,dark,mat,lens,gripOn,tube,ringsOn,scopeOn,screws,vents,railOn});
function nameLast(g,n,name='magazine'){
 const child=g.children.slice(-n),p=group(g);
 p.name=name;p.add(...child);
}
const WEAPONS={
 m41a_pulse_rifle(g){const b=body(),k=steel(),d=dark();
  add(g,slab('m41r',[[-.115,.01],[-.115,.098],[-.08,.116],[.335,.116],[.4,.1],[.4,.028],[.345,.004],[.13,-.006],[-.02,-.004]],.056),b);add(g,slab('m41t',[[-.045,.116],[-.02,.146],[.27,.146],[.3,.116]],.03),k);add(g,slab('m41s',[[.0,.146],[.012,.158],[.03,.158],[.034,.146]],.02),k);
  tube(g,b,.031,.395,.64,.052);ringsOn(g,k,.0335,.42,.625,6,.052);for(let a=0;a<6;a++)for(let i=0;i<5;i++)add(g,boxG(.007,.004,.02),d,Math.cos(a*1.047)*.031,.052+Math.sin(a*1.047)*.031,.44+i*.041,0,0,a*1.047+Math.PI/2);
  tube(g,k,.0115,.62,.8,.066);tube(g,k,.0165,.765,.815,.066);tube(g,d,.007,.812,.818,.066);add(g,slab('m41f',[[.63,.07],[.64,.112],[.65,.112],[.655,.07]],.008,.002),k);
  tube(g,k,.021,.3,.61,.0);tube(g,d,.016,.606,.614,.0);const pump=group(g);pump.name='pump';tube(pump,k,.0275,.4,.56,.0);ringsOn(pump,d,.0295,.415,.545,8,.0,.006);
  add(g,slab('m41m',[[.135,-.16],[.21,-.166],[.222,.004],[.146,.004]],.034),k);for(const z of [.16,.186])for(const s of [-1,1])add(g,boxG(.003,.11,.008),d,s*.018,-.08,z,.07);nameLast(g,5);gripOn(g);
  for(const s of [-1,1])add(g,cylG(.0055,.0055,.13,10),k,s*.017,.066,-.17,Math.PI/2);add(g,slab('m41b',[[-.262,-.034],[-.262,.108],[-.238,.112],[-.228,.03],[-.236,-.034]],.042,.006),d);
  screws(g,.0285,[[-.09,.03],[-.09,.085],[.09,.02],[.09,.095],[.33,.03],[.33,.095]]);vents(g,.0285,.2,5,.075);add(g,boxG(.003,.03,.075),d,.0285,.07,.05);add(g,boxG(.012,.008,.03),k,.03,.1,.13);
  const h=group(g,0,.128,-.062);add(h,boxG(.05,.03,.034),k);const led=add(h,boxG(.04,.02,.002),mat('led',0x220000,{emissive:0xff2a12,glow:1.6}),0,.001,-.0185);led.name='led';g.userData={fore:[0,-.03,.47],muzzle:[0,.066,.83],glMuzzle:[0,0,.614],butt:[0,.04,-.24],led:[0,.129,-.082,.044,.022]};},
 m41ae2_heavy_rifle(g,finish='issue'){const k=steel(),d=dark(),missing=!machineReady('m41a_pulse_rifle'),m=missing?baseWeapon('m41a_pulse_rifle',finish,armProfile('m41a_pulse_rifle')):sculptedWeapon('m41a_pulse_rifle',finish);g.add(m);for(const c of m.children)if(c.name==='magazine'){c.visible=false;c.name='unused';}
  // The degraded heavy rifle keeps the native hybrid's base and extension envelope.
  tube(g,k,.017,.49,.86,.042);ringsOn(g,d,.021,.52,.82,9,.042,.012);tube(g,k,.024,.85,.91,.042);add(g,cylG(.058,.058,.066,26),k,0,-.13,.13,0,0,Math.PI/2);add(g,cylG(.047,.047,.07,26),d,0,-.13,.13,0,0,Math.PI/2);nameLast(g,2);for(const s of [-1,1])add(g,cylG(.006,.008,.22,10),k,s*.045,-.07,.62,.35,0,s*.4);
  g.userData={...m.userData,muzzle:[0,.042,.92],fore:missing?m.userData.fore:[0,-.075,.422]};if(missing){g.userData.butt=[...m.userData.butt];g.userData.butt[2]=-.19666244;const owned=[];for(const c of g.children)if(c!==m)c.traverse(o=>{if(o.isMesh){o.geometry=new T.BufferGeometry().copy(o.geometry);owned.push(o.geometry);}});let disposed=false;g.userData.dispose=()=>{if(disposed)return;disposed=true;m.userData.dispose?.();for(const geo of owned)geo.dispose();};}
 },
 m56_smartgun(g){const k=steel(),b=body(),d=dark();add(g,slab('sgr',[[-.06,.0],[-.06,.12],[.02,.145],[.46,.14],[.52,.1],[.52,.03],[.4,-.005]],.085),k);tube(g,k,.032,.5,.82,.08);ringsOn(g,d,.036,.54,.78,9,.08,.01);tube(g,k,.017,.8,1.06,.08);tube(g,b,.031,1.03,1.13,.08,0,18,.024);for(let i=0;i<4;i++)add(g,boxG(.066,.006,.012),d,0,.08,1.05+i*.018);
  add(g,slab('sgd',[[.1,-.09],[.1,.1],[.3,.1],[.3,-.09]],.12,.012),b,.09,0,0);add(g,cylG(.07,.07,.014,28),k,.155,.0,.2,0,0,Math.PI/2);for(let i=0;i<7;i++)add(g,boxG(.022,.02,.012),mat('brass',0x8a6a2c,{metal:.9,rough:.35}),.045+i*.004,.1+Math.sin(i*.5)*.018,.16+i*.012);
  add(g,boxG(.05,.05,.1),d,-.055,.1,.12);add(g,cylG(.02,.02,.05,14),lens(),-.055,.12,.19,Math.PI/2);add(g,slab('sgh',[[.4,.14],[.4,.22],[.42,.235],[.46,.235],[.47,.22],[.47,.14],[.455,.14],[.455,.21],[.415,.21],[.415,.14]],.024),k,-.02,0,0);gripOn(g);screws(g,.044,[[0,.03],[0,.1],[.45,.03],[.45,.11]]);g.userData={fore:[-.02,.215,.43],muzzle:[0,.08,1.14],butt:[0,.05,-.05],hip:true};},
 m37a2_shotgun(g){const k=steel(),d=dark();add(g,slab('m37r',[[-.05,.02],[-.05,.085],[.0,.1],[.2,.1],[.24,.088],[.24,.02],[.02,.012]],.038),k);tube(g,k,.0125,.23,.74,.079);tube(g,d,.0085,.738,.743,.079);tube(g,k,.0145,.23,.66,.045);tube(g,k,.017,.65,.67,.045);const pump=group(g);pump.name='pump';add(pump,slab('m37p',[[.34,.02],[.35,.062],[.5,.062],[.51,.02],[.5,.012],[.35,.012]],.046,.01),wood());for(let i=0;i<7;i++)add(pump,boxG(.05,.034,.004),d,0,.036,.365+i*.02);
  add(g,slab('m37g',[[-.13,-.1],[-.09,-.12],[-.01,.018],[.03,.02],[-.04,.075],[-.06,.05]],.034,.01),wood());add(g,G('guard',()=>new T.TorusGeometry(.028,.0035,8,20,Math.PI)),k,0,.012,.05,Math.PI,Math.PI/2);add(g,boxG(.003,.024,.07),d,.0205,.066,.09);for(let i=0;i<4;i++)tube(g,mat('shell',0x8c2a20,{rough:.5}),.009,.03+i*.024,.03+i*.024+.02,.115,.0,12);screws(g,.0195,[[.0,.05],[.2,.05]]);g.userData={fore:[0,.01,.43],muzzle:[0,.079,.75],butt:[0,.03,-.1],stockless:true};},
 m240_incinerator(g){const b=body(),k=steel(),d=dark();add(g,slab('m24r',[[-.08,.01],[-.08,.09],[.28,.1],[.33,.08],[.33,.02],[.02,-.002]],.05),b);tube(g,k,.017,.31,.74,.066);ringsOn(g,d,.026,.36,.62,8,.066,.012);tube(g,k,.03,.72,.8,.066,0,20,.038);tube(g,d,.029,.798,.802,.066);tube(g,k,.006,.4,.78,.106);add(g,cylG(.012,.006,.03,12),mat('pilot',0x3a1c08,{emissive:0xff8a30,glow:2.6}),0,.104,.79,Math.PI/2);
  tube(g,b,.05,.14,.38,-.052);add(g,ballG(.05,20,14),b,0,-.052,.38);add(g,ballG(.05,20,14),b,0,-.052,.14);ringsOn(g,k,.052,.18,.34,3,-.052,.012);nameLast(g,6,'tank');add(g,cylG(.006,.006,.16,8),d,.03,.0,.38,1.0);gripOn(g);add(g,slab('m24b',[[-.24,-.02],[-.24,.09],[-.08,.08],[-.08,.03],[-.2,.02]],.03,.006),d);screws(g,.026,[[-.05,.05],[.25,.05]]);g.userData={fore:[0,-.02,.45],muzzle:[0,.066,.82],butt:[0,.04,-.22]};},
 m4a3_service_pistol(g){const k=steel(),d=dark();add(g,slab('m4s',[[-.045,.048],[-.045,.078],[.15,.078],[.158,.07],[.158,.048]],.026,.003),k);add(g,slab('m4f',[[-.035,.02],[-.04,.048],[.145,.048],[.145,.034],[.06,.028],[.03,.018]],.024,.003),k);tube(g,d,.0062,.156,.162,.062);add(g,slab('m4g',[[-.05,-.085],[-.006,-.09],[.026,.02],[-.03,.03]],.026,.006),mat('grip',0x2b2119,{rough:.85}));add(g,G('guard',()=>0),k,0,.022,.05,Math.PI,Math.PI/2);for(let i=0;i<6;i++)add(g,boxG(.028,.02,.002),d,0,.063,-.034+i*.006);add(g,boxG(.004,.007,.008),d,0,.082,.145);add(g,boxG(.014,.007,.006),d,0,.082,-.035);g.userData={fore:[.02,-.03,.02],muzzle:[0,.062,.165],butt:[0,0,0],pistol:true};},
 vp70_pistol(g){const k=steel(),d=dark();add(g,slab('vps',[[-.05,.046],[-.05,.082],[.13,.084],[.17,.072],[.17,.046]],.03,.005),k);add(g,slab('vpg',[[-.058,-.1],[-.004,-.104],[.022,.018],[.06,.016],[.07,-.012],[.078,-.012],[.08,.03],[.15,.034],[.15,.046],[-.042,.046]],.03,.006),k);tube(g,d,.0065,.168,.174,.06);for(let i=0;i<5;i++)add(g,boxG(.032,.022,.002),d,0,.064,-.04+i*.007);for(let i=0;i<6;i++)add(g,boxG(.033,.003,.03),d,0,-.02-i*.013,-.02-i*.0035,-.15);add(g,boxG(.005,.01,.02),d,0,.088,.135);g.userData={fore:[.02,-.03,.02],muzzle:[0,.06,.178],butt:[0,0,0],pistol:true};},
 m39_submachine_gun(g){const b=body(),k=steel(),d=dark();add(g,slab('m39r',[[-.1,.01],[-.1,.09],[.24,.1],[.29,.08],[.29,.02],[.03,-.002]],.046),b);tube(g,k,.02,.28,.4,.055);ringsOn(g,d,.0225,.3,.38,4,.055);tube(g,k,.01,.39,.47,.055);tube(g,k,.016,.44,.475,.055);gripOn(g);add(g,slab('m39m',[[.11,-.19],[.155,-.194],[.165,.01],[.12,.01]],.026),k);nameLast(g,1);const v=group(g);v.name='issue-grip';add(v,slab('m39v',[[.23,-.08],[.26,-.082],[.276,.02],[.24,.02]],.026,.007),d);railOn(g,-.04,.2,.104);const sight=group(g);sight.name='issue-optic';add(sight,boxG(.02,.03,.05),k,0,.13,.06);add(sight,cylG(.011,.011,.004,16),lens(),0,.132,.086,Math.PI/2);const stock=group(g);stock.name='stock';for(const s of [-1,1])add(stock,cylG(.004,.004,.16,8),k,s*.018,.05,-.17,Math.PI/2);add(stock,slab('m39b',[[-.258,-.02],[-.258,.09],[-.245,.09],[-.245,-.02]],.044),d);vents(g,.024,.12,5,.07);screws(g,.0235,[[-.08,.05],[.27,.05]]);g.userData={fore:[0,-.02,.25],muzzle:[0,.055,.49],butt:[0,.04,-.24]};},
 nsg23_assault_rifle(g){const b=body(),k=steel(),d=dark();add(g,slab('nsr',[[-.24,-.03],[-.25,.1],[-.1,.12],[.3,.122],[.42,.1],[.44,.05],[.4,.02],[.1,.008],[-.05,.0]],.05),b);tube(g,k,.012,.42,.7,.07);tube(g,k,.019,.64,.72,.07);tube(g,d,.0075,.718,.724,.07);tube(g,k,.0155,.4,.56,.038);gripOn(g,.02);add(g,slab('nsm',[[.14,-.17],[.2,-.15],[.2,.01],[.13,.01]],.032),d);nameLast(g,1);scopeOn(g,.02,.158,.16,.015);railOn(g,-.06,.28,.124);vents(g,.026,.25,7,.06,.02);screws(g,.0255,[[-.2,.02],[-.2,.08],[.1,.04]]);add(g,boxG(.004,.05,.16),k,.026,.075,-.12);g.userData={fore:[0,.0136,.34],muzzle:[0,.07,.73],butt:[0,.03,-.24854]};},
 m4ra_battle_rifle(g){const b=body(),k=steel(),d=dark();add(g,slab('mrr',[[-.27,-.05],[-.28,.09],[-.2,.11],[.36,.112],[.42,.094],[.42,.03],[.32,.01],[.08,.0],[-.03,-.004],[-.2,-.06]],.05),b);tube(g,k,.015,.41,.78,.066);ringsOn(g,d,.021,.46,.6,5,.066,.01);tube(g,k,.021,.74,.82,.066);for(let i=0;i<3;i++)add(g,boxG(.044,.008,.008),d,0,.066,.755+i*.02);gripOn(g,.02);add(g,slab('mrm',[[-.16,-.15],[-.1,-.156],[-.085,-.01],[-.15,-.03]],.034),k);nameLast(g,1);railOn(g,-.1,.34,.116);scopeOn(g,.0,.152,.18,.017);add(g,slab('mrc',[[-.24,.1],[-.23,.13],[-.1,.13],[-.09,.1]],.034,.006),d);vents(g,.026,.2,7,.07);screws(g,.0255,[[-.24,.04],[.06,.04],[.38,.05]]);g.userData={fore:[0,.006,.32],muzzle:[0,.066,.83],butt:[0,.02,-.27901]};},
 m42a_scope_rifle(g){const b=body(),k=steel(),d=dark();add(g,slab('m42r',[[-.1,.01],[-.1,.09],[.28,.1],[.5,.09],[.52,.05],[.44,.02],[.05,.0]],.046),b);tube(g,k,.0135,.5,1.08,.064);ringsOn(g,d,.018,.55,.75,6,.064,.008);tube(g,k,.021,1.06,1.16,.064);for(let i=0;i<4;i++)add(g,boxG(.046,.006,.009),d,0,.064,1.075+i*.02);gripOn(g);add(g,slab('m42m',[[.13,-.09],[.21,-.094],[.216,.006],[.138,.006]],.03),k);nameLast(g,1);railOn(g,-.06,.3,.104);scopeOn(g,.0,.15,.3,.021);add(g.getObjectByName('issue-optic'),boxG(.03,.026,.05),k,.028,.155,.13);
  add(g,slab('m42s',[[-.36,-.06],[-.365,.09],[-.3,.1],[-.1,.075],[-.1,.035],[-.24,.02],[-.3,-.06]],.034,.008),b);add(g,slab('m42c',[[-.29,.1],[-.28,.125],[-.14,.12],[-.13,.09]],.026,.008),d);for(const s of [-1,1])add(g,cylG(.005,.006,.24,10),k,s*.03,-.05,.5,.5,0,s*.35);screws(g,.0235,[[-.07,.05],[.25,.05],[.46,.055]]);g.userData={fore:[0,.0073,.27],muzzle:[0,.064,1.17],butt:[0,.03,-.371004]};},
 dv303_bolt_gun(g){const y=mat('p5',0xb78a22,{rough:.6,metal:.35}),k=steel(),d=dark();add(g,slab('dvr',[[-.14,.0],[-.15,.1],[-.05,.13],[.26,.13],[.32,.1],[.32,.0],[.05,-.005]],.08,.008),y);tube(g,k,.034,.31,.5,.062);ringsOn(g,d,.038,.34,.47,5,.062,.012);tube(g,k,.022,.5,.6,.062);tube(g,d,.012,.598,.604,.062);for(const s of [-1,1])tube(g,k,.009,.3,.56,.02,s*.034,10);tube(g,k,.036,-.1,.12,.15);add(g,ballG(.036,16,12),k,0,.15,.12);add(g,cylG(.006,.006,.16,8),d,.036,.12,.18,1.1);gripOn(g);add(g,slab('dvh',[[.2,-.1],[.24,-.104],[.27,.0],[.21,.0]],.034,.008),d);screws(g,.041,[[-.1,.03],[-.1,.09],[.28,.03],[.28,.1]]);for(let i=0;i<3;i++)add(g,boxG(.084,.01,.02),d,0,.04,.08+i*.05,.5);g.userData={fore:[0,-.02,.24],muzzle:[0,.062,.61],butt:[0,.04,-.14]};},
 m83_sadar(g){const b=body(),k=steel(),d=dark();tube(g,b,.058,-.42,.52,.1,0,26);tube(g,k,.066,.46,.54,.1,0,26);tube(g,d,.05,.538,.542,.1,0,26);tube(g,k,.05,-.5,-.4,.1,0,26,.066);tube(g,d,.044,-.502,-.498,.1,0,26);ringsOn(g,k,.061,-.3,.38,4,.1,.02);gripOn(g,0,.03);add(g,slab('sdf',[[.2,-.06],[.235,-.064],[.26,.05],[.21,.05]],.032,.008),d);add(g,boxG(.05,.07,.12),k,-.075,.15,.06);add(g,cylG(.018,.018,.004,18),lens(),-.075,.16,.122,Math.PI/2);add(g,slab('sdp',[[-.26,-.03],[-.27,.05],[-.12,.05],[-.14,.0]],.05,.01),d);for(let i=0;i<3;i++)add(g,boxG(.004,.02,.05),mat('ylw',0xc79a2a),.058,.1,-.2+i*.08);g.userData={fore:[0,-.0,.24],muzzle:[0,.1,.56],butt:[0,.02,-.22]};}
};
// Sculpted weapons: grip centre, supporting hand, muzzle and butt measured on the models, in metres.
const HELD={m314_motion_tracker:{grip:[0,-.0416,-.0052],fore:[0,-.20436,.10816],butt:[0,-.0416,-.0052],tracker:true,stockless:true,left:'under',screen:{position:[-.098,-.08528,.06416],width:.074165,height:.068,rotation:[0,Math.PI,0]}},m41a_pulse_rifle:{fore:[-.032,-.076,.422],left:'cradle',muzzle:[0,.042,.504],glMuzzle:[0,-.011,.5224],butt:[0,.003,-.197]},m56_smartgun:{grip:[0,-.045,0],fore:[.118,.03,.649],muzzle:[0,-.056,1.151],butt:[0,-.045,-.07],mount:[0,-.136,.567],hip:true,right:'under',left:'across'},m240_incinerator:{fore:[-.0315,.014,.428],left:'shielded',muzzle:[0,.051,.65],butt:[0,.065,-.139]},m37a2_shotgun:{fore:[0,.002,.423],muzzle:[0,.058,.575],butt:[0,.021,-.063],stockless:true},vp70_pistol:{fore:[.022,-.05,.0],muzzle:[0,.033,.152],butt:[0,0,0],pistol:true},m4a3_service_pistol:{grip:[0,-.043,-.02],fore:[.022,-.05,-.015],muzzle:[0,.03,.141],butt:[0,0,0],pistol:true},m83_sadar:{fore:[0,-.035,.233],left:'vertical',muzzle:[0,.1,.556],butt:[0,.02,-.19]}};
// Approximate Brown Bess under neutral light; custom finishes keep their chosen paint.
const WARM={m41a_pulse_rifle:0x665b49,m240_incinerator:0x4a4334,m314_motion_tracker:0x574839};
function sculptedWeapon(id,finish){const L=finishById(finish).look,c=finish==='issue'&&WARM[id]||L.body,b=[c,L.bodyRough??.6,L.bodyMetal??.25,'arms'],g=buildMachine(id,{hull:b,hull2:b,gun:finish!=='issue'&&['m56_smartgun','vp70_pistol','m4a3_service_pistol'].includes(id)?b:[L.metal,.42,.72,'arms']});const u=structuredClone(HELD[id]??{});
 const grip=FIRING_HAND[id];
 if(grip){
  // The hard handle pivot stays with the prop. The Marine's palm centre
  // is outside its surface and shifts with the chosen wrist orientation.
  if(u.grip)u.handle=u.grip;
  u.grip=grip.grip.slice();u.right=grip;
 }
 u.top=new T.Box3().setFromObject(g).max.y;g.userData=u;return g;}
export function buildWeapon(id,finish='issue',parts={}){
 const p=armProfile(id),previous=paintJob,platform=modelWeapon(id);
 try{
  const paint=finishById(finish),shade=paint.base??paint.id;
  paintJob=paint.look;
  if(shade==='issue'&&WARM[platform])paintJob={...paintJob,body:WARM[platform]};
  const g=baseWeapon(platform,shade,p),own=ownFallbackParts(T,g);
  g.userData.sculpted=!!(HELD[platform]&&machineReady(platform));
  g.name=id;g.userData.platform=platform;
  if(p?.smart)carriage(primitives(),g,p);
  if(!p){own?.();return g;}
  finishArm(primitives(),g,p,parts);
  fitHandles(g.userData,p);
  armPaint(T,g,p,paint,parts);own?.();return g;
 }finally{paintJob=previous;}
}
export function buildFeed(id,finish='issue',parts={}){
 const p=armProfile(id),g=buildWeapon(id,finish,parts);
 const container=g.userData.container&&g.getObjectByName(g.userData.container);
 const root=new T.Group(),m=container??feedMesh(primitives(),p);
 root.add(m);m.position.set(0,0,0);
 const box=new T.Box3().setFromObject(m);m.position.sub(box.getCenter(new T.Vector3()));
 root.name='field-'+(p.feed==='tank'?'tank':'magazine');return root;
}
function baseWeapon(id,finish,p){if(id==='uscm_hand_welder')return buildHandWelder(T);if(HELD[id]&&machineReady(id))return sculptedWeapon(id,finish);if(id==='m314_motion_tracker'){
 const g=new T.Group(),b=mat('tracker-body',WARM.m314_motion_tracker,{rough:.7,metal:.15}),d=dark();
 add(g,boxG(.08,.2,.125),b,0,-.07,.108);add(g,boxG(.04,.035,.105),b,0,.007,-.005);add(g,boxG(.04,.17,.035),b,0,-.077,-.04);add(g,boxG(.04,.035,.105),b,0,-.16,-.005);
 const monitor=group(g,-.098,-.08528,.12);monitor.name='monitor';add(monitor,boxG(.091,.088,.11),b);const screen=add(g,boxG(.074165,.068,.001),lens(),-.098,-.08528,.065);screen.name='screen';
 const trigger=add(g,boxG(.019,.04,.019),d,0,-.01,.0234);trigger.name='trigger';g.name=id;g.userData=structuredClone(HELD[id]);g.userData.top=.025;return g;
 }const g=new T.Group();if(WEAPONS[id])WEAPONS[id](g,finish);else if(p)primitiveArm(primitives(),g,p);else WEAPONS.m41a_pulse_rifle(g);
 if(id==='m41a_pulse_rifle')g.scale.setScalar(.9);g.name=id;if(['m41ae2_heavy_rifle','m42a_scope_rifle','nsg23_assault_rifle','m4ra_battle_rifle'].includes(id))g.userData.boundedGrip=true;return fitWeaponFallback(T,g,id);}

// The slide and support hand share one stroke after an accepted shot; strokes/timing are project adaptations.
export function animateWeapon(g,shotAge=Infinity,grenadeAge=Infinity,handling={}){
 const platform=g?.userData.platform??g?.name;
 if(handling.cast&&handling.cast.id===g?.name)g.visible=!handling.cast.hidden;
 if(platform==='m56_smartgun'||g?.userData.mount){
  const duration=handling.duration??4.2,progress=handling.action?.action==='reload'?handling.action.progress:handling.remaining>0?Math.max(0,Math.min(1,1-handling.remaining/duration)):0;
  const drum=g.getObjectByName('drum'),bolt=g.getObjectByName('bolt'),trigger=g.getObjectByName('trigger');
  for(const part of [drum,bolt,trigger])if(part){part.userData.serviceRest??={position:part.position.toArray(),rotation:part.rotation.toArray()};part.position.fromArray(part.userData.serviceRest.position);part.rotation.fromArray(part.userData.serviceRest.rotation);part.visible=true;}
  // The shipped drum and cocking handle move; travel and timing are presentation settings, not film measurements.
  const checking=handling.action?.action==='check'&&!progress;
  const t=checking?handling.action.progress:0;
  // Follow the feed with the hand. Reading the belt leaves the drum latched.
  const read=Math.min(1,Math.max(0,(t-.07)/.24),Math.max(0,(.96-t)/.26));
  const drumPull=progress<.08||progress>=.7?0:progress<.28?(progress-.08)/.2:progress<.5?1:(.7-progress)/.2;
  if(drum){drum.position.x+=.13*drumPull;drum.position.y-=.09*drumPull;drum.position.z-=.025*drumPull;drum.visible=!(progress>.3&&progress<.46);}
  const pull=progress>.72&&progress<.94?Math.sin((progress-.72)/.22*Math.PI):0;if(bolt)bolt.position.z-=.075*pull;
  if(trigger&&!(handling.remaining>0))trigger.rotation.x-=.08*Math.max(0,1-shotAge/.05);
  const weight=progress>.04&&progress<.7?Math.min(1,(progress-.04)/.1,(.7-progress)/.08):progress>.72&&progress<.97?Math.min(1,(progress-.72)/.04,(.97-progress)/.03):0;
  const part=progress>.72?bolt:drum;
  g.userData.serviceGrip=read>0&&drum?
   g.userData.fore.map((v,i)=>v+(drum.position.getComponent(i)+[.069,.043+.044*Math.sin(t*Math.PI),.026-.052*t][i]-v)*read):
   weight>0&&part?g.userData.fore.map((v,i)=>v+(part.position.getComponent(i)+(progress>.72?[0,-.029,-.001]:[0,.072,-.005])[i]-v)*weight):null;
  serviceReadout(g,handling);
  return 0;
 }
 if(g){serviceArm(g,shotAge,handling);serviceReadout(g,handling);}
 if(platform!=='m37a2_shotgun'&&platform!=='m41a_pulse_rifle')return 0;
 const underbarrel=platform==='m41a_pulse_rifle',age=underbarrel?grenadeAge:shotAge;
 const pump=g.getObjectByName('pump');if(!pump)return 0;
 pump.userData.restZ??=pump.position.z;
 const pull=age<.12||age>=.66?0:age<.34?(age-.12)/.22:age<.42?1:1-(age-.42)/.24;
 const shift=pull>0?-(underbarrel?.075:.085)*Math.min(1,pull):0;pump.position.z=pump.userData.restZ+shift;return shift;
}

// --- People ------------------------------------------------------------------------------------------------------------
export const SKIN=Object.freeze([0xe8c4a4,0xc99773,0x9a6b4a,0x6a4530,0x4a3024]);
export const HAIR=Object.freeze([0x15110f,0x3a2718,0x6b4a2a,0xa9834e,0x7a7570,0x7c3a1e]);
const OUTFITS={marine:{top:'camo',legs:'camo',armor:0x5b6049,helmet:'m10',rolled:true,lamp:true,boots:0x1b1a18,weapon:'m41a_pulse_rifle'},merc:{top:0x23272b,legs:0x1d2023,armor:0x2f353a,helmet:'dark',boots:0x111214,weapon:'m41a_pulse_rifle'},pirate:{top:0x5a4636,legs:0x343230,boots:0x201a16,vest:0x4a3b2c,weapon:'m37a2_shotgun'},
 officer:{top:0x4c5243,legs:0x3f4438,boots:0x1b1a18,tabs:true},pilot:{top:0x5e6350,legs:0x5e6350,boots:0x1b1a18,harness:true},doctor:{top:0xb9bdb6,legs:0x4d565a,boots:0x2a2a2a,coat:0xb9bdb6},tech:{top:0x7a5a34,legs:0x4b4a45,boots:0x231f1b,harness:true},synth:{top:0x39444c,legs:0x2c343a,boots:0x1b1d1f},civil:{top:0x6e5b48,legs:0x3b4048,boots:0x2a211b,jacket:true},
 joe:{top:0x7d7a6c,legs:0x7d7a6c,boots:0x37352f,joe:true},yautja:{top:0x5d5638,legs:0x5d5638,boots:0x3a362b,yautja:true}};
function headgear(f,kind,o,camoCloth,web,sk){
 if(kind==='visor'){add(f,G('visor',()=>{const g=new T.SphereGeometry(1,32,12,Math.PI*1.18,Math.PI*.64,Math.PI*.4,Math.PI*.2);g.scale(.106,.115,.128);g.rotateY(Math.PI);return g;}),mat('visor',0x0c1216,{rough:.08,metal:.85}),0,.008,-.002);return;}
 const shell=(key,th,m,sx=1,sy=1,sz=1,y=0,z=0)=>add(f,G('hg'+key,()=>{const g=new T.SphereGeometry(1,44,24,0,Math.PI*2,0,Math.PI*th);g.scale(sx,sy,sz);return g;}),m,0,y,z),gun=mat('gun',0x15171a,{rough:.45,metal:.6});
 if(kind==='m10'||kind==='dark'){const h=kind==='dark'?mat('hd',o.camo==='night'||!o.camo?0x24282c:o.armor??0x24282c,{rough:.5,metal:.3}):camoCloth();
  add(f,G('m10',()=>{const g=new T.SphereGeometry(1,56,32,0,Math.PI*2,0,Math.PI*.62),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),rim=Math.max(0,.18-y);let X=x*.118*(1+rim*.16),Y=y*.131,Z=z*.138*(1+rim*.14);if(z>.55&&y<.3)Y=Math.max(Y,.022+.03*(z-.55));if(Math.abs(x)>.6&&y<.0)X*=1.03;p.setXYZ(i,X,Y,Z);}g.computeVertexNormals();return g;}),h,0,.038,-.008);
  add(f,G('m10b',()=>{const g=new T.TorusGeometry(1,.05,8,44);g.rotateX(Math.PI/2);g.scale(.121,.13,.141);return g;}),web,0,.075,-.008,-.04);add(f,plateG(.15,.016,.05,.4),h,0,.062,.132,.28);
  for(const s of [-1,1]){add(f,plateG(.018,.07,.075,.35),h,s*.116,-.018,-.005);add(f,boxG(.006,.1,.012),web,s*.084,-.06,.036,.35,0,s*-.12);}add(f,plateG(.05,.014,.016,.4),web,0,-.112,.075);
  if(kind==='m10'){add(f,cylG(.006,.006,.085,10),gun,.129,.055,.045,0,0,.2);add(f,plateG(.026,.03,.06,.2),gun,.133,.1,.055);add(f,cylG(.009,.009,.004,14),lens(),.133,.1,.087,Math.PI/2);add(f,cylG(.003,.003,.12,6),gun,-.1,.03,.07,1.2,0,.5);}
  else add(f,G('visor',()=>{const g=new T.SphereGeometry(1,32,12,Math.PI*1.18,Math.PI*.64,Math.PI*.4,Math.PI*.2);g.scale(.106,.115,.128);g.rotateY(Math.PI);return g;}),mat('visor',0x0c1216,{rough:.08,metal:.85}),0,.008,-.002);return;}
 const c=o.headTint?mat('cloth',o.headTint,{rough:.89}):o.camo&&o.top==='camo'?camoCloth():mat('cloth',o.legs==='camo'?o.top:o.legs,{rough:.95});
 if(kind==='oilskin'){
  const wax=mat('suit',o.headTint??o.jacket??0x8f7a35,{rough:.42});
  add(f,G('hg-oilskin',()=>{const g=new T.SphereGeometry(1,28,18,-.78,Math.PI+1.56,0,Math.PI*.82);g.scale(.127,.159,.156);g.rotateY(Math.PI);return g;}),wax,0,-.013,-.009);
  shell('rain-crown',.35,wax,.127,.148,.156,-.004,.003);
  for(const s of [-1,1])add(f,plateG(.031,.169,.06,.33),wax,s*.094,-.052,.052,.21,0,s*.14);
 }else if(['beret','festive','beanie','cowboy'].includes(kind)){
  const cap=kind==='beret',winter=kind==='festive',w=mat('cloth',0xd8d1c6,{rough:.96});
  if(cap){
   const crown=add(f,loft('beret',[[.052,.106,.12,0],[.063,.117,.127,-.003],[.094,.12,.128,-.01],[.121,.089,.092,-.008],[.136,.045,.055,-.005],[.138,.004,.004,-.003]],32,2),c);
   crown.rotation.z=.067;crown.position.x=-.008;
  }else shell(kind,.49,c,.118,.123,.128,.034,-.006);
  add(f,cylG(.111,.104,.029,32),winter?w:gun,0,.048,-.004).scale.z=1.15;
  if(winter)add(f,ballG(.029,16,12),w,.04,.16,-.024);
  if(kind==='cowboy'){
   const brim=add(f,cylG(.191,.192,.008,36),c,0,.039,-.005);
   brim.scale.z=1.06;
  }else if(kind==='beanie'){
   for(const s of [-1,1])add(f,plateG(.022,.11,.08,.28),c,s*.095,-.014,-.008);
  }else if(cap)add(f,plateG(.029,.033,.011),mat('emblem',0xbb9954),.034,.082,.118,.024);
 }else if(kind==='backcap'){
  shell('backcap',.52,c,.094,.118,.112,.012,-.006);
  add(f,plateG(.15,.009,.085,.45),c,0,.05,-.124,-.18);
 }else if(['skull','gaiter','surgical'].includes(kind)){
  const bone=kind==='skull';
  add(f,plateG(.142,bone?.125:.083,.056,.25),c,0,bone?-.029:-.053,.089,.16);
  for(const s of [-1,1]){
   add(f,boxG(.006,.009,.105),c,s*.075,-.025,.058,.24,0,s*.25);
   if(bone)add(f,plateG(.046,.032,.006,.42),gun,s*.033,.004,.124,.1,0,s*.14);
  }
  for(let i=0;i<5;i++)add(f,boxG(bone?.006:.112,bone?.021:.002,.004),bone?gun:web,bone?.017*(i-2):0,bone?-.055:-.06+i*.007,bone?.116:.117+i*.001,.16);
 }
 if(kind==='cap'){shell('cap',.52,c,.094,.118,.112,.012,-.006);add(f,plateG(.15,.009,.085,.45),c,0,.05,.125,.18);add(f,G('capb',()=>{const g=new T.TorusGeometry(1,.06,8,40);g.rotateX(Math.PI/2);g.scale(.094,.12,.112);return g;}),c,0,.02,-.006);}
 else if(kind==='boonie'){shell('boo',.5,c,.098,.122,.114,.02,-.006);add(f,G('brim',()=>{const g=new T.RingGeometry(.09,.175,48,3),p=g.attributes.position;g.rotateX(-Math.PI/2);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);p.setY(i,-(d-.09)*.35-Math.abs(x)*(d-.09)*1.3);}const m=g.clone();const a=[...g.index.array],b=[];for(let i=0;i<a.length;i+=3)b.push(a[i],a[i+2],a[i+1]);g.setIndex([...a,...b]);g.computeVertexNormals();return g;}),c,0,.032,-.006);}
 else if(kind==='bandana'){const b=mat('jk',o.bandana??0x8c2a20,{rough:.95});add(f,G('ban',()=>{const g=new T.SphereGeometry(1,44,8,0,Math.PI*2,Math.PI*.31,Math.PI*.12);g.scale(.0935,.125,.1125);return g;}),b,0,.004,-.004);for(const s of [-1,1])add(f,plateG(.02,.085,.008,.3),b,s*.014,.005,-.116,.25,0,s*.22);shell('scalp',.4,mat('hair',HAIR[1],{rough:.95}),.089,.122,.109,.0,-.004);}
 else if(kind==='white'){const w=mat('cloth',0xe8e6de,{rough:.8}),k=mat('visor',0x0b0b0c,{rough:.1,metal:.4});add(f,loft('wcap',[[.03,.09,.108,-.004],[.07,.092,.11,-.004],[.075,.12,.138,0],[.1,.142,.158,.004],[.125,.12,.136,.0],[.13,.02,.02,0]],36,2),w);add(f,loft('wband',[[.028,.092,.11,-.004],[.068,.094,.112,-.004]],36,2),mat('cloth',0x1d2638,{rough:.9}));add(f,plateG(.15,.008,.07,.45),k,0,.03,.12,.42);add(f,ballG(.013,14,10),mat('tab',0xc9b26a,{metal:.8,rough:.3}),0,.09,.152);}
 else if(kind==='mask'){const s=mat('suit',o.headTint??(o.top==='camo'?0x566144:o.top),{rough:.7}),k=mat('rub',0x121312,{rough:.75});shell('hood',.78,s,.108,.138,.126,.0,-.012);add(f,plateG(.15,.17,.06,.5),k,0,-.008,.088);for(const q of [-1,1]){add(f,cylG(.03,.03,.014,24),k,q*.036,.014,.118,Math.PI/2,0,0);add(f,cylG(.025,.025,.006,24),mat('visor',0x2a3a3a,{rough:.05,metal:.8}),q*.036,.014,.126,Math.PI/2);add(f,cylG(.03,.03,.035,20),k,q*.062,-.075,.1,Math.PI/2,0,q*-.6);}add(f,cylG(.02,.024,.03,18),k,0,-.07,.125,Math.PI/2);}
 else if(kind==='sealed'){const s=mat('armor',o.headTint??o.armor??0x8d8064,{rough:.5,metal:.3});add(f,ballG(.15,40,28),mat('dome'+'v',0xbfd6dc,{rough:.03,metal:.1,opacity:.22}),0,.015,.0).castShadow=false;add(f,G('aft',()=>{const g=new T.SphereGeometry(.156,40,24,0,Math.PI,0,Math.PI);g.rotateY(Math.PI);return g;}),s,0,.015,-.01);add(f,G('neckring',()=>new T.TorusGeometry(.125,.016,12,44)),mat('steel',0x6c7375,{rough:.35,metal:.7}),0,-.108,-.002,Math.PI/2);for(const q of [-1,1])add(f,cylG(.02,.02,.05,16),mat('lamp',0xffffff,{emissive:0xeaf4ff,glow:2.2}),q*.13,.1,.05,Math.PI/2);}
}
// Braces lie on the trunk: the band follows the same cross-sections, up the front, over the shoulder, down the back.
const TRUNK=[[-.09,.146,.1,0],[0,.142,.098,.002],[.1,.155,.108,.004],[.2,.168,.122,.004],[.29,.174,.122,0],[.35,.172,.106,-.008],[.395,.142,.086,-.014],[.42,.112,.075,-.012]];
const JACKET=[[-.085,.166,.118,0],[-.075,.17,.122,0],[.05,.16,.116,.004],[.2,.176,.132,.004],[.3,.182,.131,0],[.355,.18,.114,-.008],[.4,.15,.094,-.014],[.435,.1,.077,-.012],[.458,.079,.077,-.002]];
const zipG=()=>G('zip',()=>{const P=[],I=[],U=[],n=24;for(let i=0;i<=n;i++){const y=-.055+i/n*.5;let k=0;while(k<JACKET.length-2&&JACKET[k+1][0]<y)k++;const a=JACKET[k],b=JACKET[k+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),q=a[3]+(b[3]-a[3])*t+a[2]+(b[2]-a[2])*t+.0045;P.push(-.0036,y,q-.0025,0,y,q-.001,.0036,y,q-.0025);U.push(0,i,.5,i,1,i);if(i<n)for(const e of [0,1]){const c=i*3+e;I.push(c,c+1,c+3,c+1,c+4,c+3);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;});
const braceG=side=>G('brace'+side,()=>{const at=(y,x)=>{let i=0;while(i<TRUNK.length-2&&TRUNK[i+1][0]<y)i++;const a=TRUNK[i],b=TRUNK[i+1],k=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),[rx,rz,z]=[1,2,3].map(q=>a[q]+(b[q]-a[q])*k);return [z,rz*Math.max(.04,1-Math.min(1,Math.abs(x)/rx)**2.3)**(1/2.3)];};
 const path=[];for(let y=-.08;y<=.405;y+=.0305)path.push([y,1]);path.push([.424,0]);for(let y=.4045;y>=-.085;y-=.0305)path.push([y,-1]);const P=[],I=[],U=[];
 path.forEach(([y,f],i)=>{const cx=.098-.02*Math.max(0,.15-y);for(let q=0;q<4;q++){const off=q<2?.0065:.0015,xx=cx+(q===0||q===3?-.017:.017),[z,r]=at(y,xx);P.push(side*xx,y+(f===0?off+.004:0),z+f*(r+off));U.push(q/3,i/6);}});
 const n=path.length;for(let i=0;i<n-1;i++)for(let q=0;q<4;q++){const a=i*4+q,b=i*4+(q+1)%4,c=a+4,d=b+4;side>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;});
// One personal countermeasure on the same head/neck anchors as the M10.
// The transparent pressure screen is a separate mission seal.
function countermeasure(chest,skull,o,helmet){
 const id=o.environment;
 if((!id||id==='none')&&!o.bioSeal)return null;
 const rubber=mat('rub',0x1b201d,{rough:.85}),metal=mat('gun',0x49514d,{rough:.34,metal:.64});
 const copper=mat('brass',0xb7713f,{rough:.42,metal:.72});
 const status=mat('filterLed',0x67d2af,{emissive:0x42c8a9,glow:.68});
 const label=(g,n)=>{g.name=n;return g;};
 const radius=.133;
 function arc(g,r0,r1,h,y,m,z=.009){
  const k=[r0,r1,h].join('-');
  const geo=G('face-screen'+k,()=>new T.CylinderGeometry(r0,r1,h,32,1,true,-1.24,2.48));
  return add(g,geo,m,0,y,z);
 }
 if(id==='filter'){
  const g=label(group(skull,0,-.055,.084),id);
  add(g,plateG(.102,.078,.05,.79),rubber,0,0,0,-.18);
  for(const s of [-1,1]){
   const c=group(g,s*.046,.002,.001);c.rotation.y=s*.54;
   add(c,cylG(.023,.026,.032,20),metal,0,0,.011,Math.PI/2);
   add(c,cylG(.024,.024,.007,20),copper,0,0,.021,Math.PI/2);
   add(c,cylG(.019,.019,.004,20),rubber,0,0,.027,Math.PI/2);
   for(let j=-1;j<2;j++)add(c,boxG(.025,.002,.002),metal,0,.007*j,.03);
   add(g,boxG(.009,.014,.078),rubber,s*.067,.011,-.038,.37,s*-.34);
  }
  add(g,plateG(.022,.016,.009),metal,0,-.004,.026);add(g,boxG(.014,.003,.003),status,0,0,.031);
 }else if(id==='thermal'||id==='shield'){
  const g=label(group(chest),id),warm=id==='thermal';
  const inner=warm?mat('cloth',0xada58a,{rough:.98}):mat('web',0x374846);
  add(g,loft('insulated-col',[[.392,.137,.119],[.402,.145,.131],[.432,.113,.108],[.462,.092,.084],[.475,.081,.073]],32),inner);
  const outer=warm?mat('cloth',0x594a35,{rough:.96}):copper;
  for(let i=0;i<3;i++){
   const h=.412+i*.017,r=.101-i*.012;
   const band=add(g,cylG(r+.021,r+.025,.007,30),outer,0,h,-.001);
   band.scale.x=1.09;
  }
  add(g,plateG(.05,.049,.025),rubber,0,.427,.112,-.56);
  add(g,plateG(.039,.036,.009),outer,0,.433,.122,-.56);
  if(!warm)for(const s of [-1,1]){
   add(g,plateG(.052,.031,.027),metal,s*.097,.421,.084,-.32,s*.71);
   add(g,boxG(.026,.005,.009),status,s*.102,.424,.095,-.32,s*.71);
  }
 }else if(id==='shutters'){
  const g=label(group(skull),id),olive=mat('armor',0x726842,{rough:.61,metal:.24});
  arc(g,.147,.147,.06,.008,mat('stormLens',0xa16f21,{rough:.14,metal:.51,opacity:.37})).castShadow=false;
  for(let j=0;j<4;j++)arc(g,.159,.149,.007,.039-j*.011,olive);
  arc(g,.15,.147,.009,-.022,rubber);
  for(const s of [-1,1])add(g,plateG(.025,.072,.054),rubber,s*.133,.01,.042,0,s*.14);
 }
 if(!o.bioSeal||helmet!=='m10')return null;
 const visor=label(group(skull),'bio-seal');
 const lens=mat('sealLens',0x83aeb3,{rough:.08,metal:.46,opacity:.24});
 lens.depthWrite=false;
 arc(visor,radius,.119,.133,-.021,lens).castShadow=false;
 arc(visor,radius+.001,radius,.011,.044,rubber);
 arc(visor,.12,.118,.009,-.087,rubber);
 for(const s of [-1,1]){
  add(visor,plateG(.014,.143,.024),rubber,s*.119,-.02,.049,0,s*.1,-s*.098);
  add(visor,boxG(.012,.006,.007),status,s*.111,-.062,.062);
 }
 return visor;
}
// Pieces that tell where the marine has been. c: chest group, f: head group (origin at the centre of the skull).
function keepsakes(chest,f,o,wearsHelmet,web){
 if(o.scarf){const c=mat('jk',o.scarf,{rough:.97});add(chest,loft('scarf',[[.39,.12,.09,-.01],[.4,.13,.1,-.004],[.44,.112,.1,.006],[.475,.092,.09,.008],[.482,.08,.078,.004]],24),c);add(chest,plateG(.09,.2,.03,.4),c,.05,.33,.135,-.12,0,.12);}
 if(o.goggles){const y=wearsHelmet==='m10'?.105:.055,z=wearsHelmet==='m10'?.118:.1;add(f,plateG(.15,.045,.04,.4),mat('rub',0x121312,{rough:.85}),0,y,z,-.35);for(const s of [-1,1])add(f,plateG(.058,.032,.02,.5),mat('visor',o.lensTint??0x5a3a12,{rough:.08,metal:.8}),s*.034,y,z+.016,-.35);}
 if(o.cape){const c=mat('jk',o.cape,{rough:.97});add(chest,loft('poncho',[[.06,.225,.17,-.03],[.065,.24,.185,-.03],[.2,.232,.17,-.02],[.32,.215,.145,-.012],[.39,.165,.112,-.012],[.44,.105,.09,-.008],[.47,.095,.088,0]],30),c);add(chest,loft('hood',[[.4,.12,.05,-.12],[.44,.12,.07,-.11],[.49,.1,.05,-.1],[.5,.05,.02,-.1]],20),c);}
 const strap=(key,m,k)=>{const g=add(chest,G('strap'+key,()=>{const q=new T.TorusGeometry(.2,.016,8,40);q.scale(1,1.25,.72);return q;}),m,0,.17,0,Math.PI/2);g.rotation.set(Math.PI/2,0,0);const h=group(chest,0,.18,.0);h.rotation.z=k;chest.remove(g);h.add(g);g.position.set(0,0,0);return h;};
 if(o.bandolier){const h=strap('b',web,.75);for(let i=0;i<9;i++){const a=.35+i*.3;add(h,capG(.009,.035,8),mat('brass',0x8a6a2c,{metal:.9,rough:.35}),Math.cos(a)*.205,.0,Math.sin(a)*.158);}}
 if(o.sash)strap('s',mat('jk',o.sash,{rough:.8}),-.75);
 if(o.medals)for(let i=0;i<6;i++)add(chest,boxG(.016,.007,.006),mat('rib'+i%4,[0x8c2a20,0xc9b26a,0x2c4a78,0x3f6a3a][i%4],{rough:.7}),.055+(i%3)*.018,.325-Math.floor(i/3)*.01,.135,-.1);
 if(o.badge==='cross')for(const s of [-1,1]){const g=group(chest,s*.262,.36,.0);add(g,boxG(.012,.05,.016),mat('red',0xa8281e),0,0,0);add(g,boxG(.012,.016,.05),mat('red',0xa8281e));}
 if(o.trophy){const b=mat('bonew',0xc8bda0,{rough:.6}),g=group(chest,.2,.47,.01);add(g,ballG(.042,18,14),b,0,.01,-.01).scale.set(.85,.95,1.15);add(g,plateG(.045,.03,.04,.4),b,0,-.02,.025);for(const s of [-1,1])add(g,ballG(.011,10,8),mat('hole',0x080706),s*.015,.012,.033);for(let i=0;i<5;i++)add(chest,G('fang',()=>new T.ConeGeometry(.006,.035,8)),b,(i-2)*.028,.345-Math.abs(i-2)*-.012,.15,Math.PI);}
}
const supportCurl=pose=>pose==='cradle'?.65:pose==='shielded'?.615:0;
export function buildHuman({outfit='marine',skin=1,hair=1,scale=1,weapon,receiver=false,seed=0,bald=false,helmet,look=null,finish='issue',parts={},hmsEnabled=true,sex=null,age=null,child=false}={}){
 const o=look?{boots:0x1b1a18,...look,weapon:OUTFITS.marine.weapon,lamp:look.lamp??Boolean(look.armor)}:OUTFITS[outfit]??OUTFITS.civil;bald||=Boolean(o.shaved);
 if(humansReady()&&!o.yautja){const male=o.joe||(sex?sex==='male':seed%2===0||outfit==='marine'&&seed%3!==1),hat=helmet??o.helmet,wid=weapon===undefined?o.weapon:weapon;
  const rigged=hmsEnabled&&armProfile(wid)?.smart&&machineReady('m56_hms');
  const w=wid?buildWeapon(wid,finish,parts):null;
  const {left,right}=w?.userData??{};
  const h=buildModelHuman(rigged&&o.kit?.includes('eyepiece')?{...o,kit:o.kit.filter(id=>id!=='eyepiece')}:o,{offPose:receiver?TRACKER_LEFT:left?.angles?left:null,supportCurl:supportCurl(left),triggerPose:right?.angles?right:null,sex:male?'male':'female',skin:SKIN[skin%5],hairHex:HAIR[o.joe?0:skin%5>2&&[2,3,5].includes(hair%6)?0:hair%6],seed,scale,child,outfit,wearsHelmet:hat===true?'m10':hat,bald,age:child?-.6:age??((seed*37)%10)/11,headgear:(f,sculpted)=>headgear(f,sculpted?'visor':hat,o,()=>mat('camo',0xffffff,{map:camoMap(o.camo),rough:.92}),mat('web',0x3b3a2c,{rough:.95}),null),
   extras:h=>{const c=group(h.chest,0,h.fit.sh.y-.372,h.fit.sh.z+.006),web=mat('web',0x3b3a2c,{rough:.95});keepsakes(c,h.f,o,hat,web);h.bioSeal=countermeasure(c,h.f,o,hat);if(o.vest)add(c,loft('vest',[[-.07,.176,.132,0],[.1,.186,.14,.006],[.28,.212,.156,.002],[.37,.19,.136,-.008],[.41,.15,.11,-.01]]),mat('vest',o.vest,{rough:.95}));if(o.tabs)for(const q of [-1,1])add(c,boxG(.03,.012,.004),mat('tab',0xc9b26a,{metal:.7,rough:.35}),q*.05,.405,.085,-.9);}});
  if(w){h.body.add(w);h.weapon=w;if(w.userData.mount&&machineReady('m56_harness')&&!o.coat)rigSmartgun(h,Boolean(o.armor));if(rigged)h.hms=createSmartgunHms(T,h,buildMachine('m56_hms'));}return h;}
 const camoCloth=()=>mat('camo',0xffffff,{map:camoMap(o.camo),rough:.92}),root=new T.Group(),cloth=c=>c==='camo'?camoCloth():mat(o.sealed?'suit':'cloth',c,{rough:.92,metal:0});
 const top=cloth(o.top),legs=cloth(o.legs),boot=mat('boot',o.boots,{rough:.6}),sk=o.joe?mat('joe',0xd9cfc0,{rough:.38}):o.yautja?mat('yt',0x8a7d4c,{rough:.55}):mat('skin',SKIN[skin%5],{rough:.62}),armor=o.armor?mat('armor',o.armor,{rough:.6,metal:.2}):null,web=mat('web',0x3b3a2c,{rough:.95});
 const body=group(root),pelvis=group(body,0,.95,0),chest=group(body,0,1.08,0),head=group(body,0,1.52,0);
 add(pelvis,loft('pel',[[-.135,.085,.075,.0],[-.09,.158,.112,-.008],[-.02,.17,.12,-.012],[.05,.158,.11,-.004],[.13,.146,.1,0]]),legs);const belt=add(pelvis,loft('belt',[[.072,.166,.12,0],[.076,.169,.123,0],[.118,.165,.119,0],[.122,.161,.115,0]]),web);belt.name='belt';add(pelvis,plateG(.05,.045,.016,.2),mat('buckle',0x3c3d36,{metal:.7,rough:.4}),0,.098,.122);
 // Trunk tapers from shoulders to waist: chest, ribs, belly.
 add(chest,loft('trunk'+(o.joe?'j':''),[[-.09,.146,.1,0],[0,.142,.098,.002],[.1,.155,.108,.004],[.2,.168,.122,.004],[.29,.174,.122,.0],[.35,.172,.106,-.008],[.395,.142,.086,-.014],[.43,.094,.07,-.012],[.462,.062,.06,-.004]]),top);
 add(chest,loft('neck',[[.4,.07,.068,-.012],[.45,.056,.058,-.004],[.5,.052,.056,.006],[.55,.054,.058,.01]]),sk);if(!o.joe&&!o.yautja)add(chest,loft('collar',[[.425,.086,.075,-.01],[.446,.072,.069,-.005],[.456,.068,.066,-.002]],24),top);
 if(!o.jacket&&!o.coat&&!o.bare)for(const q of [-1,1])add(chest,capG(.043,.09,12),top,q*.122,.378,-.012,0,0,q*1.12);
 if(armor){add(chest,loft('m3up',[[.1,.17,.128,.004],[.108,.178,.136,.006],[.2,.194,.148,.01],[.29,.2,.15,.006],[.36,.192,.134,-.002],[.405,.15,.112,-.006],[.418,.128,.1,-.006]]),armor);add(chest,loft('m3low',[[-.075,.158,.112,.004],[-.068,.166,.12,.004],[.02,.163,.122,.006],[.09,.17,.13,.006],[.098,.164,.124,.006]]),armor);add(chest,plateG(.3,.012,.02,.1),web,0,.1,.13);for(const s of [-1,1]){add(chest,boxG(.05,.12,.018),web,s*.115,.36,.128,-.32);add(chest,plateG(.085,.1,.05,.25),web,s*.095,.06,.142);}
  add(chest,plateG(.3,.34,.13,.25),web,0,.26,-.19);if(o.lamp){const l=group(chest,-.2,.46,.02);add(l,boxG(.05,.05,.09),armor);add(l,cylG(.02,.02,.012,10),mat('lamp',0xffffff,{emissive:0xeaf4ff,glow:2.2}),0,0,.05,Math.PI/2);}}
 if(o.vest)add(chest,loft('vest',[[-.07,.156,.112,0],[.1,.166,.12,.006],[.28,.192,.136,.002],[.37,.17,.116,-.008],[.41,.13,.09,-.01]]),mat('vest',o.vest,{rough:.95}));;
 if(o.jacket||o.coat){const j=mat('jk',o.coat??(typeof o.jacket==='number'?o.jacket:[0x54606a,0x6e5b48,0x4e5a43,0x7a4e3b][seed%4]),{rough:.95});{add(chest,loft('jkt',[[-.085,.166,.118,0],[-.075,.17,.122,0],[.05,.16,.116,.004],[.2,.176,.132,.004],[.3,.182,.131,0],[.355,.18,.114,-.008],[.4,.15,.094,-.014],[.435,.1,.077,-.012],[.462,.07,.066,-.006]]),j);add(chest,zipG(),mat('gund',0x1d2022,{rough:.5,metal:.6}));for(const q of [-1,1]){add(chest,capG(.047,.1,12),j,q*.128,.383,-.012,0,0,q*1.12);add(chest,plateG(.082,.1,.018,.25),j,q*.088,.255,.119,-.02,q*.32);add(chest,plateG(.086,.03,.014,.3),j,q*.088,.3,.121,-.06,q*.32);}add(chest,loft('jhem',[[-.1,.166,.119,0],[-.096,.172,.125,0],[-.06,.172,.125,0],[-.054,.164,.118,0]]),web);add(chest,loft('jcol',[[.41,.112,.084,-.014],[.435,.092,.08,-.01],[.458,.079,.077,-.002],[.46,.07,.068,-.002]],26),j);};if(o.coat)add(pelvis,loft('coat',[[.13,.166,.118,0],[0,.18,.128,0],[-.2,.2,.168,.012],[-.42,.218,.19,.016],[-.425,.196,.168,.016]]),j);;}
 if(o.harness){for(const q of [-1,1])add(chest,braceG(q),web);add(pelvis,plateG(.1,.13,.07,.2),web,.17,-.02,.05);}
 if(o.tabs)for(const s of [-1,1])add(chest,boxG(.03,.03,.006),mat('tab',0xc9b26a,{metal:.7,rough:.35}),s*.06,.42,.118);
 // Head: 0.23 m tall for a 1.80 m body.
 const f=group(head,0,.095,.006),male=o.joe||seed%2===0||outfit==='marine'&&seed%3!==1,hx=HAIR[hair%6];add(f,headGeo(seed,male,hx,Boolean(o.joe)),o.joe?mat('joe',0xd9cfc0,{rough:.38,vertex:true}):o.yautja?sk:mat('skin',SKIN[skin%5],{rough:.62,vertex:true}));
 if(!o.yautja)for(const s of [-1,1]){const e=add(f,eyeGeo(),o.joe?mat('eye',0xffffff,{emissive:0xf3efe2,glow:1.1}):eyeMat(SKIN[skin%5],seed%4,hx),s*.0305,.0105,.0612,0,s*.1);e.scale.x=s;e.name='eye';
  const ear=add(f,G('ear',()=>{const g=new T.SphereGeometry(.03,26,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.03,y=p.getY(i)/.03,z=p.getZ(i)/.03,q=Math.hypot(x*1.05,y),rim=Math.exp(-(((q-.82)/.16)**2)),bowl=Math.exp(-(((x+.15)/.38)**2)-(((y+.05)/.5)**2));p.setXYZ(i,x*.0185*(1-.22*Math.max(0,-y)),y*.0325,z*.0065+(z>0?.0052*rim-.0075*bowl:0));}g.computeVertexNormals();return g;}),o.joe?sk:mat('skin',SKIN[skin%5],{rough:.62}),s*.0775,-.002,-.01,0,s*1.2,0);ear.scale.x=s;ear.name='ear';}
 const wearsHelmet=helmet??o.helmet;
 if(!wearsHelmet&&!o.joe&&!o.yautja&&!bald){const h=mat('hair',HAIR[hair%6],{rough:.95});add(f,G('cap'+seed%3,()=>{const g=new T.SphereGeometry(1,56,40),p=g.attributes.position,q=rng('cut'+seed%3);const w=[q()*6,q()*6,q()*6];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // Hairline: high on the forehead, down to the nape; below it the shell dives under the scalp.
   const line=z>0?.42+.16*z-.5*Math.max(0,Math.abs(x)-.62):-.05-.5*Math.max(0,-z)*(seed%3===2?1.6:1),k=Math.max(0,Math.min(1,(y-line)*7)),lock=.0035*Math.sin(x*21+w[0]+Math.sin(z*9)*2)+.003*Math.sin(z*26+x*7+w[1]);const e=k*(.0115+(seed%3===1?.006:0)+.007*Math.max(0,z)*Math.max(0,y)+lock)-(1-k)*.034;const L=Math.hypot(x*.0765,y*.113,z*.0985)||1;p.setXYZ(i,x*.0765*(1+e/L),y*.113*(1+e/L)+.001,z*.0985*(1+e/L)-.002);}g.computeVertexNormals();return g;}),h);if(seed%3===1&&!male)add(f,ballG(.036,16,12),h,0,.045,-.118);}
 if(wearsHelmet)headgear(f,wearsHelmet===true?'m10':wearsHelmet,o,camoCloth,web,sk);
 keepsakes(chest,f,o,wearsHelmet,web);
 const bioSeal=countermeasure(chest,f,o,wearsHelmet);
 if(o.yautja){const mk=mat('mask',0x8d8f8c,{rough:.35,metal:.8});add(f,plateG(.19,.24,.16,.5),mk,0,.01,.05);for(const s of [-1,1])add(f,boxG(.045,.014,.02),mat('mv',0x1a0a02,{emissive:0xffb347,glow:.8}),s*.045,.03,.132,0,0,s*.2);const dr=mat('dr',0x17120e,{rough:.7});for(let i=0;i<11;i++){const a=(i/10-.5)*3.6;add(f,capG(.013,.28),dr,Math.sin(a)*.115,-.09,-.02-Math.cos(a)*.1,.25,0,Math.sin(a)*.25);}add(chest,plateG(.16,.1,.24,.3),mk,.22,.45,-.02);}
 const limb=(r0,r1,r2,la,lb,m1,m2,end)=>{const a=group(body),b=group(body),arm=r0<.07;
  const u=add(a,limbGeo(`u${r0}`,la,arm?[[-.115,.014],[-.085,r0*.6],[-.01,r0*.96],[.12,r0*1.02,r0*1.06],[.38,r0*.94,r0,.003],[.7,r1*1.02],[.94,r1*.98],[1.06,r1*.86],[1.1,.01]]:[[-.13,.03],[-.09,r0*.9],[.06,r0*1.08],[.35,r0,r0*1.04,.006],[.72,r1*1.1,r1*1.12,.006],[.95,r1*1.0,r1*1.04,.006],[1.06,r1*.8],[1.09,.01]]),m1);
  add(b,limbGeo(`v${r1}${r2}`,lb,arm?[[-.1,.01],[-.07,r1*.8],[.03,r1*.98],[.24,r1*1.04,r1*1.02],[.6,r1*.84,r1*.8],[.92,r2*.94,r2*.84],[1.02,r2*.9,r2*.8],[1.05,.01]]:[[-.08,.01],[-.05,r1*.84],[.03,r1*1.02,r1*1.04,.004],[.26,r1*1.02,r1*1.16,-.012],[.6,r1*.8,r1*.84,-.006],[.95,r2],[1.02,r2*.9],[1.05,.01]]),m2);end(a,b,u);return {a,b,la,lb};};
 const plate=o.plates?mat('armor',o.plates,{rough:.6,metal:.2}):armor;const sleeve=o.jacket||o.coat?mat('jk',o.coat??(typeof o.jacket==='number'?o.jacket:[0x54606a,0x6e5b48,0x4e5a43,0x7a4e3b][seed%4]),{rough:.95}):o.bare?sk:top,arms=[],leg=[];
 for(const s of [-1,1]){
  arms.push(limb(.054,.044,.033,.285,.255,sleeve,o.rolled||o.bare||o.yautja?sk:sleeve,(a,b)=>{if(armor&&!o.noBells)add(a,loft('pauldron',[[-.12,.066,.072],[-.112,.074,.08],[-.04,.079,.084],[.03,.07,.076],[.062,.04,.044],[.066,.01,.01]],22),plate,s*.012,0,0,0,0,s*.1);{const hm=o.armor||o.sealed?mat('glove',o.boots,{rough:.85}):sk;add(b,plateG(.05,.08,.028,.5),hm,0,-.292,.004);for(let q=0;q<4;q++){const x=(q-1.5)*.0125;add(b,capG(.0072,.026,8),hm,x,-.343+Math.abs(q-1.4)*.003,.009,-.35);add(b,capG(.0066,.022,8),hm,x,-.372+Math.abs(q-1.4)*.004,.024,-.85);}add(b,capG(.0084,.034,8),hm,-s*.03,-.302,.02,-.55,0,-s*.5);}if(o.rolled)add(b,loft('roll',[[-.062,.04,.04],[-.06,.049,.049],[-.02,.05,.05],[.01,.046,.046]],18),sleeve);}));
  leg.push(limb(.086,.062,.045,.425,.425,legs,legs,(a,b)=>{add(b,loft('shaft',[[-.44,.05,.056,.004],[-.36,.053,.058,0],[-.27,.058,.064,-.004],[-.262,.052,.058,-.004]],20),boot);if(armor&&o.greaves!==false){add(b,loft('greave',[[-.29,.054,.05,.014],[-.28,.061,.058,.016],[-.12,.07,.066,.014],[-.03,.068,.07,.016],[.03,.045,.05,.02],[.036,.01,.01,.02]],22),armor);add(a,loft('cuisse',[[-.3,.074,.078,.012],[-.29,.081,.086,.012],[-.18,.091,.096,.01],[-.09,.092,.098,.01],[-.08,.084,.09,.01]],22),armor,s*.006,0,0);}const ft=group(b,0,-.425,0);ft.name='foot';{const g=add(ft,loft('shoe',[[-.1,.034,.028,-.01],[-.092,.043,.036,-.006],[-.03,.045,.044,-.006],[.05,.043,.041,-.012],[.11,.047,.03,-.026],[.155,.04,.022,-.034],[.18,.018,.012,-.038]],22,2.6),boot,0,-.034,.01,Math.PI/2);g.scale.z=-1;const so=add(ft,plateG(.094,.02,.285,.2),mat('sole',0x0d0d0c,{rough:.95}),0,-.074,.05);so.name='sole';};b.userData.foot=ft;}));
 }
 const wid=weapon===undefined?o.weapon:weapon,w=wid?buildWeapon(wid,finish,parts):null;if(w)body.add(w);
 root.scale.setScalar(scale);
 return {root,body,pelvis,chest,head,bioSeal,arms,legs:leg,weapon:w,kind:'human',phase:seed*1.7,seed,t:0,blend:0,fall:0,outfit};
}
// The marine's own forearm as seen from the eyes: elbow off screen, wrist at the grip, fingers closed on it.
export function buildForearm(from,to,{look=null,skin=1,left=false}={}){
 const A=new T.Vector3(...from),B=new T.Vector3(...to),d=A.distanceTo(B),o=new T.Group(),L=look??{},sk=mat('skin',SKIN[skin%5],{rough:.62}),bare=L.rolled||L.bare,cloth=L.top==='camo'?mat('camo',0xffffff,{map:camoMap(L.camo),rough:.92}):mat(L.sealed?'suit':'cloth',L.jacket||L.coat||L.top||0x4a4f38,{rough:.92}),gl=L.armor||L.sealed?mat('glove',0x24231f,{rough:.85}):sk;
 const key='fa'+d.toFixed(2)+(bare?'b':'s'),r=bare?1:1.22;add(o,loft(key,[[-.08,.05*r,.05*r],[d*.2,.049*r,.047*r],[d*.5,.041*r,.038*r],[d*.86,.031*r,.026*r],[d*.95,.031*r,.026*r]],22,2),bare?sk:cloth);if(L.rolled)add(o,loft(key+'r',[[-.09,.06,.06],[d*.24,.058,.056],[d*.27,.059,.057],[d*.28,.05,.048]],22,2),cloth);
 if(gl!==sk)add(o,loft(key+'c',[[d*.78,.035*r,.031*r],[d*.79,.039*r,.034*r],[d*.93,.037*r,.031*r],[d*.98,.034,.028]],20,2),gl);
 const h=group(o,0,d,0),s=left?-1:1;add(h,plateG(.078,.085,.034,.5),gl,0,.018,0);for(let i=0;i<4;i++){const x=(i-1.5)*.019,k=1-Math.abs(i-1.4)*.09;add(h,capG(.0098,.03*k,10),gl,x,.066*k,.012,.55);add(h,capG(.0092,.024*k,10),gl,x,.078*k,.041,1.75);add(h,capG(.0086,.016*k,10),gl,x,.055*k,.056,2.7);}add(h,capG(.0115,.036,10),gl,s*.044,.03,.022,.7,0,s*-.45);add(h,capG(.0102,.022,10),gl,s*.034,.056,.045,1.4,0,s*.3);
 o.position.copy(A);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());o.traverse(m=>{m.castShadow=false;});return o;}
const S1=()=>new T.Vector3(),V=[];const v=(i,x,y,z)=>{while(V.length<=i)V.push(S1());return V[i].set(x,y,z);};
// speed m/s, aim 0..1 weapon shouldered, pitch look angle, crouch, dead, sit
export function animateHuman(h,dt,{speed=0,aim=0,pitch=0,crouch=false,dead=false,sit=false,talk=false,float=false,hurt=false,back=false,shotAge=Infinity,grenadeAge=Infinity,weaponReload=0,weaponHandling={},weaponYaw=0,weaponPitch=null,gripPoint=null}={}){
 const grenadeBusy=h.weapon?.name==='m41a_pulse_rifle'&&grenadeAge>=0&&grenadeAge<.66,flameBusy=h.weapon?.name==='m240_incinerator'&&weaponPitch!==null;if(grenadeBusy||flameBusy){aim=1;if(flameBusy||grenadeAge<.12)h.aim=1;}
 // Raise a shoulder weapon for the accepted shot. Delayed aim smoothing
 // would leave the muzzle tucked behind the torso until the flash was over.
 if(shotAge>=0&&shotAge<.12&&h.weapon&&!h.weapon.userData.single&&!h.weapon.userData.mount&&!h.weapon.userData.tracker)aim=h.aim=1;
 tmp();h.t+=dt;h.phase+=dt*(2.2+speed*1.55)*(speed>.15?1:0)*(back?-1:1);h.blend+=((speed>.15?1:0)-h.blend)*Math.min(1,dt*7);h.cr=(h.cr??0)+((crouch?1:0)-(h.cr??0))*Math.min(1,dt*7);h.aim=(h.aim??0)+(aim-(h.aim??0))*Math.min(1,dt*8);h.fall+=((dead?1:0)-h.fall)*Math.min(1,dt*(dead?4:6));
 const m=h.blend,run=Math.min(1,Math.max(0,(speed-2.6)/3)),st=(.17+.062*Math.min(6,speed))*m,ph=h.phase,sn=Math.sin(ph),breath=Math.sin(h.t*1.7+h.seed)*.004;
 const bob=-Math.abs(Math.cos(ph))*.022*m*(1+run),F=h.fit??FIT,py=F.py-h.cr*.3-(sit?.45:0)+bob-m*.018-run*.03,shift=Math.sin(h.t*.45+h.seed*2)*.018*(1-m),px=Math.cos(ph)*.014*m+shift,lean=run*.2+m*.04+h.cr*.24+h.aim*.05;
 h.pelvis.position.set(px,py,0);h.pelvis.rotation.set(lean*.3,sn*.11*m,Math.cos(ph)*.035*m+shift*1.4);
 h.chest.position.set(px*.8,py+F.chest,-.004);h.chest.rotation.set(lean,-sn*.13*m+h.aim*(h.model?-.3:.32),-Math.cos(ph)*.03*m-shift);
 const cy=Math.cos(lean),sy=Math.sin(lean);h.head.position.set(px*.7,py+F.chest+F.head[0]*cy+breath,F.head[0]*sy+F.head[1]*cy+(h.model?0:0));h.head.rotation.set(-pitch*.75-lean*.15+(talk?Math.sin(h.t*5.2)*.035:0),Math.sin(h.t*.31+h.seed)*.16*(1-h.aim)*(1-m)+(talk?Math.sin(h.t*1.3)*.06:0),0);
 // Feet: the planted foot travels backward under the body, the other swings forward and lifts.
 h.legs.forEach((L,i)=>{const s=i?1:-1,p=ph+(i?Math.PI:0),c=Math.cos(p),lift=Math.max(0,-Math.sin(p)),stand=(1-m);
  const fx=s*(.095+.035*stand)+px*.2,fz=c*st*1.05+stand*(s*.05+(h.weapon?s*.09*h.aim:0)),fy=F.ankle+lift*(.055+.13*run)*m;
  const root=h.model?v(0,s*F.hip.x,F.hip.y,F.hip.z).applyQuaternion(h.pelvis.quaternion).add(h.pelvis.position):v(0,px+s*.092,py-.03,0),tgt=sit?v(1,s*.13,.085,.42):v(1,fx,fy,fz-run*.05*m);if(float){tgt.set(s*.12,.18+Math.sin(h.t*.8+i)*.05,-.22-i*.08);}
  reach(L,root,tgt,v(2,s*(.12+stand*.1),.05,1));const ft=L.b.userData.foot;ft.rotation.set(0,0,0);
  // Boot stays flat when planted, toes down as it leaves the ground.
  const q=_quat();q.copy(L.b.quaternion).invert();ft.quaternion.copy(q).multiply(_quat2(lift*.55*m*(1+run)-(c>.8?.18*m:0),s*(.12+stand*.1)));});
 const cast=weaponHandling.cast?.id===h.weapon?.name?weaponHandling.cast:null;
 const foe=weaponHandling.hostile;
 if(h.model)settle(h,a0(h),talk,dead,foe?.disarmed?1:cast?.open);
 const shoulder=(s,i)=>{const p=h.model?v(i,s*F.sh.x,F.sh.y,F.sh.z):v(i,s*.174,.372,-.006);p.applyQuaternion(h.chest.quaternion);p.add(h.chest.position);return p;};
 if(h.weapon&&!foe?.disarmed){
  const W=h.weapon,u=W.userData,carbine=u.platform==='m41a_pulse_rifle'||u.platform==='m240_incinerator',proceduralReach=u.boundedGrip===true,pump=animateWeapon(W,shotAge,grenadeAge,{remaining:weaponReload,duration:4.2,...weaponHandling}),a=h.aim,hy=h.head.position.y+(h.model?-.017*F.k:0),ix=h.model?.032*a:0,low=1-a,sway=sn*.012*m;let wx,wy,wz;
  // Low ready: muzzle down and across. Shouldered: butt in the right shoulder pocket, sights under the eyes.
  if(u.pistol){wx=-.02-.08*low;wy=hy-.03-.42*low;wz=.44-.16*low+h.chest.position.z;}
  else if(u.hip){wx=u.mount?-.22:-.2;wy=py+(u.mount?.22:.2);wz=u.mount?-.06:.2;}
  else{wx=-.135-.02*low+ix;wy=(u.top&&h.model?hy+.092-u.top:hy-.045)-.27*low;wz=(u.stockless?.18:carbine?.13*(F.k??1):.27)-.03*low+.445*sy*.6;}
  W.position.set(wx+sway,wy+bob*.4+breath,wz);W.rotation.set(-pitch*a+low*(u.hip?.12:.52),low*(u.pistol?.2:u.hip?.12:.62)+.03*a,0);
  if(u.mount&&weaponPitch!==null||grenadeBusy&&grenadeAge<.12||flameBusy)W.rotation.set(-(weaponPitch??pitch),weaponYaw,0,'YXZ');const action=weaponHandling.action;
  if(!weaponPitch&&!action&&!cast&&!weaponHandling.job&&shotAge>.18)posturalOffset(W,weaponHandling.posture,true);
  if(u.mount)supportedBody(W,weaponHandling.arm);
  const job=weaponHandling.job;
  if(job&&W.name===job.id){
   W.position.z+=job.power*(job.close?.092:.043);
   W.position.y+=job.stroke*(job.close?.071:.021);
   if(job.close){W.rotateX(-.49*job.stroke);W.rotateZ(.24*job.stroke);}
   else W.rotation.set(-pitch,0,0,'YXZ');
  }
  if(cast){
   const {extend:e,lower:k,disc}=cast;
   W.position.x+=e*(disc?.128:.055)-k*.112;
   W.position.y+=e*.131-k*.251;W.position.z+=e*.113-k*.145;
   W.rotateX(.31*k-.29*e);W.rotateZ((disc?-.84:-.43)*e+.26*k);
  }
  if(action){
   const t=action.progress,rise=Math.sin(Math.PI*t);
   if(action.action==='inspect'&&u.drill){
    const frame=inspectPose(u.drill,t);
    W.position.y+=(.127+frame.y*.39)*frame.rise;
    W.position.x-=frame.x*frame.rise*.38;
    W.rotateZ(frame.roll*frame.rise*.52);W.rotateY(frame.yaw*frame.rise*.55);
   }else if(action.action==='check'){W.position.y+=rise*.105;W.rotateZ(-rise*.53);W.rotateY(.38*rise);}
   if(action.action==='holster'||action.action==='switch'){const down=action.action==='switch'?rise:action.fromBelt?1-t:t;W.position.y-=down*.22;W.rotateX(.72*down);}
   if(action.action==='reload'&&!u.hip)W.rotateZ(-rise*.49);
  }
  W.updateMatrix();if(h.rig)carry(h,W);const grip=v(3,...(u.grip??GRIP0)).applyMatrix4(W.matrix),fore=v(4,...(u.serviceGrip??u.fore)).add(v(15,0,0,pump)).applyMatrix4(W.matrix);
  // Wrists sit behind the palms, elbows low and out.
  const sr=shoulder(-1,5),sl=shoulder(1,6),wr=v(7,0,0,0).copy(grip).sub(sr).normalize().multiplyScalar(-.06).add(grip),wl=v(8,0,0,0).copy(fore).sub(sl).normalize().multiplyScalar(-.06).add(fore);
  if(h.model){
   if(proceduralReach&&a>0){const pocket=v(20,.03,-.035,.04).applyQuaternion(h.chest.quaternion).add(sr),butt=v(21,...u.butt).applyMatrix4(W.matrix);W.position.addScaledVector(pocket.sub(butt),a);W.updateMatrix();grip.set(...(u.grip??GRIP0)).applyMatrix4(W.matrix);fore.set(u.fore[0],u.fore[1],u.fore[2]+pump).applyMatrix4(W.matrix);}
   // Alternate wrist reach and the rigid support envelope; neither limb nor arm linkage may stretch.
   if(h.rig)for(let pass=0;pass<12;pass++){let error=0;for(const i of [1,0]){const wrist=hold(h,i,i?fore:grip,W.quaternion,i?sl:sr,i?v(9,.6,-1,-.1):v(9,-.75,-.8,-.35),i?u.left:u.right,i?u.serviceWeight:0),correction=v(20,0,0,0).copy(wrist).sub(h.arms[i].end);error=Math.max(error,correction.lengthSq());if(correction.lengthSq()>1e-14){W.position.sub(correction);W.updateMatrix();carry(h,W);grip.set(...(u.grip??GRIP0)).applyMatrix4(W.matrix);fore.set(...(u.serviceGrip??u.fore)).applyMatrix4(W.matrix);}}if(error<1e-14)break;}
   // Bring the rigid arm within reach. A one-handed tool only follows the right wrist.
   if(carbine||proceduralReach||u.shapeStatus==='APPROXIMATE_FALLBACK'||!h.rig&&u.kind)for(let pass=0;pass<(proceduralReach||u.shapeStatus==='APPROXIMATE_FALLBACK'?12:6);pass++){let moved=false;for(let i=u.single?0:1;i>=0;i--){const wrist=hold(h,i,i?fore:grip,W.quaternion,i?sl:sr,i?v(9,.6,-1,-.1):v(9,-.75,-.8,-.35),i?u.left:u.right,i?u.serviceWeight:0),correction=v(13,0,0,0).copy(wrist).sub(h.arms[i].end);if(correction.lengthSq()>1e-12){W.position.sub(correction);W.updateMatrix();grip.set(...(u.grip??GRIP0)).applyMatrix4(W.matrix);fore.set(...(u.serviceGrip??u.fore));fore.z+=pump;fore.applyMatrix4(W.matrix);moved=true;}}if(!moved)break;}
   hold(h,0,grip,W.quaternion,sr,v(9,-.75,-.8,-.35),u.right);hold(h,1,fore,W.quaternion,sl,v(9,.6,-1,-.1),u.left??(u.pistol?'cup':null),u.serviceWeight);}
  else{reach(h.arms[0],sr,wr,v(9,-.55,-.9,-.35));reach(h.arms[1],sl,wl,v(9,.45,-1,-.1));}
  if(u.single){const L=h.arms[1];reach(L,sl,v(7,sl.x+.035,sl.y-.5,sl.z+.03+Math.cos(ph)*.1*m),v(9,.45,-.2,-1));if(h.model){L.hand.quaternion.copy(L.hand.userData.rest);L.twist.quaternion.copy(L.twist.userData.rest);}}
  if(foe?.throwing!=null){
   const t=foe.throwing,arc=Math.sin(Math.PI*t),L=h.arms[1];
   reach(L,sl,v(7,.27-.13*t,sl.y+.13+.26*arc,-.18+.75*t*t),v(9,.9,.13,-.52));
   if(h.model){L.hand.quaternion.copy(L.hand.userData.rest);L.twist.quaternion.copy(L.twist.userData.rest);}
  }
  if(weaponHandling.receiver){
   const {reader,level:k}=weaponHandling.receiver,low=1-k;
   if(reader.parent!==h.root)h.root.add(reader);
   // The handle approaches the left hip at the bottom of the arc. A
   // turn of the wrist keeps the CRT towards the wearer's eyes.
   reader.rotation.set(.95*low-.18*k,-.215*k,-.11*low,'YXZ');
   reader.position.set(.298+.045*low,sl.y-.092-.42*low,.395-.328*low);
   const handle=v(21,...reader.userData.grip).applyQuaternion(reader.quaternion).add(reader.position);
   if(h.model){
    const wrist=hold(h,1,handle,reader.quaternion,sl,v(9,.88,-.75,-.4),reader.userData.left);
    reader.position.add(v(22,0,0,0).copy(h.arms[1].end).sub(wrist));
   }else reach(h.arms[1],sl,handle,v(9,.65,-1,-.28));
  }
 }else h.arms.forEach((L,i)=>{const s=i?1:-1,p=ph+(i?0:Math.PI),sw=Math.cos(p),r=shoulder(s,5);let t;
  if(gripPoint){
   const point=Array.isArray(gripPoint)?gripPoint[i]:gripPoint;
   t=h.root.worldToLocal(new T.Vector3(point.x,point.y+(point===gripPoint?i*.095:0),point.z));
   if(h.model){hold(h,i,t,new T.Quaternion(),r,v(9,s*.6,-.9,-.3),'vertical');h.pose({grip:1});return;}
  }else if(foe?.disarmed)t=v(7,s*.335,r.y+.38,.16);
  else if(foe?.reach)t=v(7,s*.164,r.y+(i?.12:.035),.64);
  else if(foe?.dazed)t=v(7,s*.189,r.y-.49,.119);
  else if(talk&&i===(Math.floor(h.t/3.4)%2))t=v(7,s*.21,r.y-.27+Math.sin(h.t*3.1)*.04,.27+Math.sin(h.t*2.3)*.03);
  else if(sit)t=sit.length?v(7,s*.17,py+sit[0],sit[1]):v(7,s*.15,py+.13,.34);
  else if(float)t=v(7,s*.38,r.y-.28,.26);
  else if(h.outfit==='joe'&&h.aim>.3)t=v(7,s*.12,r.y-.06,.47);
  else t=v(7,s*(.225+.02*(1-m)),r.y-.5+run*.2*m+Math.abs(sw)*.03*m,.055+sw*(.13+run*.17)*m+run*.12*m);
  reach(L,r,t,v(9,s*(h.model?.42:.16),-.2,-1));if(h.model){L.hand.quaternion.copy(L.hand.userData.rest);L.twist.quaternion.copy(L.twist.userData.rest);}});
 if(h.model)drape(h);
 if(hurt)h.chest.rotation.x-=.12;
 h.body.rotation.x=-h.fall*1.5;h.body.position.y=h.fall*.14;h.body.position.z=h.fall*.4;h.hms?.update();
}
// --- Sculpted figures: the joints between the driven groups.
const FIT={py:.94,chest:.13,head:[.472,.008],ankle:.085};const Q=[],qt=i=>Q[i]??=new T.Quaternion();
const a0=h=>h.aim*(h.weapon&&!h.weapon.userData.pistol&&!h.weapon.userData.hip?1:0);
function settle(h,cheek,talk,dead,open=0){
 // Cheek to the stock: the head tips toward the right shoulder.
 h.head.rotation.z+=cheek*.2;const F=h.fit,L=h,mid=qt(0).copy(h.pelvis.quaternion).slerp(h.chest.quaternion,.5);L.spine.quaternion.copy(mid);L.spine.position.set(0,F.chest*.845,0).applyQuaternion(mid).add(h.pelvis.position);h.chest.position.set(0,F.chest,0).applyQuaternion(mid).add(h.pelvis.position);
 const nk=qt(1).copy(h.chest.quaternion).slerp(h.head.quaternion,.45);L.neck.quaternion.copy(nk);L.neck.position.set(0,F.neck[0],F.neck[1]).applyQuaternion(h.chest.quaternion).add(h.chest.position);h.head.position.set(0,F.head[0]-F.neck[0],F.head[1]-F.neck[1]).applyQuaternion(nk).add(L.neck.position);
 const t=h.t+h.seed*1.3,c=t%4.1,b=dead?1:c<.16?1-Math.abs(c-.08)/.08:0,m=talk?Math.max(0,Math.sin(t*13)*.5+Math.sin(t*7.3)*.35+.15):0;h.pose({grip:h.weapon?1-open:0,trigger:h.weapon?1-open:0,blink:b,talk:dead?.25:m*.8});}
// Close a hand on a point of the weapon: palm frame first, then the wrist, then the arm that carries it.
import {FIRING_HAND,TRACKER_LEFT,firingAxes} from './trigger-contact.mjs';
import {inspectPose,posturalOffset} from './weapon-drills.mjs';
import {serviceReadout} from './weapon-feeds.mjs';
import {fitHandles} from './weapon-handles.mjs';
let _hm,_hb,_firingAngle;function hold(h,i,at,wq,from,pole,palm,service=0,bounded=false){const A=h.arms[i],s=i?-1:1,g=h.fit.grip;_hm??=new T.Matrix4();_hb??=[S1(),S1(),S1()];const [X,Y,Z]=_hb;
 // Right: fingers forward around the pistol grip, thumb up. Left: palm up under the fore-end, fingers across.
 if(palm==='vertical'){Y.set(i?.10:-.10,.30,-1);Z.set(0,1,.22);}else if(palm==='under'){Y.set(-.86,-.5,-.12);Z.set(-.1,0,1);}else if(palm==='across'){Y.set(.15,.35,-1);Z.set(-1,0,0);}else if(palm==='cup'){Y.set(.55,.25,-.8);Z.set(-.25,1,.1);}else if(!i){Y.set(-.10,.30,-1);Z.set(0,1,.22);}else{Y.set(.86,-.62,-.12);Z.set(.1,0,1);}
 if(palm?.angles){
  _firingAngle??=new T.Euler();
  firingAxes(Y,Z,qt(7),_firingAngle,palm);
 }
 if(palm==='cradle'||palm==='shielded'){
  const angle=palm==='cradle'?.26:.33;
  const x=Math.cos(angle),y=Math.sin(angle);
  for(const axis of [Y,Z])axis.set(x*axis.x-y*axis.y,y*axis.x+x*axis.y,axis.z);
 }
 Y.normalize(); Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);_hm.makeBasis(X,Y,Z);
 const q=qt(2).setFromRotationMatrix(_hm);
 if(service>0){
  Y.set(.10,.30,-1).normalize();Z.set(0,1,.22);Z.addScaledVector(Y,-Z.dot(Y)).normalize();
  q.slerp(qt(8).setFromRotationMatrix(_hm.makeBasis(X.crossVectors(Y,Z),Y,Z)),service);
 }
 q.premultiply(wq);
 const w=v(12,s*Math.abs(g[0]),g[1],g[2]).applyQuaternion(q).negate().add(at);reach(A,from,w,pole);if((bounded||h.weapon?.userData.boundedGrip||h.weapon?.userData.shapeStatus==='APPROXIMATE_FALLBACK')&&Math.abs(A.b.quaternion.lengthSq()-1)>1e-6){const axis=v(21,0,0,0).copy(A.end).sub(A.b.position).normalize();aim(A.b,A.b.position,A.end,v(22,Math.abs(axis.x)<.8?1:0,Math.abs(axis.x)<.8?0:1,0));}const loc=qt(3).copy(A.b.quaternion).invert().multiply(q);A.hand.quaternion.copy(loc);
 // Half of the roll goes to the forearm, as the radius does.
 const r=A.twist.userData.rest,tw=qt(4).copy(loc).multiply(qt(5).copy(A.hand.userData.rest).invert());const n=Math.hypot(tw.y,tw.w)||1;tw.set(0,tw.y/n,0,tw.w/n);if(tw.w<0)tw.set(0,-tw.y,0,-tw.w);A.twist.quaternion.copy(r).premultiply(qt(6).identity().slerp(tw,.55));return w;}
const GRIP0=[0,-.045,-.005];
// Smartgun harness: a plate on the chest and a two-link arm that carries the weapon at its mount.
function rigSmartgun(h,armored){const m=buildMachine('m56_harness'),[plate,up,fore]=['plate','arm_upper','arm_fore'].map(n=>m.getObjectByName(n));const z=h.fit.k*(armored?.165:.135);plate.position.set(0,.13,z);plate.rotation.x=-.12;h.chest.add(plate);h.body.add(up,fore);h.rig={plate,up,fore,z};}
// The fore link ends at an offset spigot; keep that rigid linkage within reach before placing both hands.
function carry(h,W){const R=h.rig,s=v(13,0,0,.016).applyQuaternion(R.plate.quaternion).add(R.plate.position).applyQuaternion(h.chest.quaternion).add(h.chest.position),e=v(14,...W.userData.mount).applyMatrix4(W.matrix);const la=.287,lb=Math.hypot(.287,.098),d=v(15,0,0,0).copy(e).sub(s),L=Math.min(la+lb-.003,Math.max(.04,d.length()));const shift=L-d.length();d.normalize();if(shift){W.position.addScaledVector(d,shift);e.addScaledVector(d,shift);W.updateMatrix();}const c=(la*la+L*L-lb*lb)/(2*la*L),p=v(16,.8,-.5,0).addScaledVector(d,-v(17,.8,-.5,0).dot(d)).normalize(),k=v(18,0,0,0).copy(s).addScaledVector(d,la*c).addScaledVector(p,la*Math.sqrt(Math.max(0,1-c*c))),t=v(19,0,0,0).copy(s).addScaledVector(d,L);
 for(const [g,a,b] of [[R.up,s,k],[R.fore,k,t]]){g.position.copy(a);const Z=_x.copy(b).sub(a).normalize(),X=_y.set(0,1,0).cross(Z).normalize(),Y=_z.crossVectors(Z,X);_m.makeBasis(X,Y,Z);g.quaternion.setFromRotationMatrix(_m);if(g===R.fore)g.rotateX(Math.atan2(.098,.287));}}
// First person: each arm is a full sculpted arm whose shoulder sits just out of view.
export function buildHeldArms(u,{look=null,skin=1,sex='male'}={}){
 const o=new T.Group(),q=new T.Quaternion(),at=[u.grip??GRIP0,u.fore],hip=u.hip,links=[];
 let lastShift=0;
 for(const i of [0,1]){
  const h=buildModelHuman({boots:0x1b1a18,...(look??OUTFITS.marine)},{sex,skin:SKIN[skin%5],only:'arms',triggerPose:!i&&u.right?.angles?u.right:null,offPose:i&&u.left?.angles?u.left:null});
  const from=u.tracker?(i?v(5,.32,-.4,.15):v(5,-.28,-.38,.08)):
   i?v(5,supportCurl(u.left)?.209:.27,-.30,hip?u.fore[2]-.46:Math.min(-.02,u.fore[2]-.46)):v(5,-.07,-.27,hip?-.3:-.34);
  const hidden=[h.pelvis,h.spine,h.chest,h.neck,h.head,...h.bells,h.arms[1-i].a,h.arms[1-i].b,...h.legs.flatMap(l=>[l.a,l.b])];
  for(const n of hidden){n.position.copy(from);n.scale.setScalar(1e-4);}
  const shoulder=from.clone(),rest=from.clone(),pole=new T.Vector3(),inv=new T.Quaternion(),correction=new T.Vector3();
  const basePole=(u.tracker?(i?v(9,.7,-1,.2):v(9,.4,-1,.2)):i?v(9,.7,-1,-.2):u.right?.angles?v(9,-.97,-.81,-1.62):v(9,-.8,-1,-.1)).clone();
  const target=new T.Vector3();
  function pose(group=null,weight=0,open=0){
   pole.copy(basePole);shoulder.copy(rest);
   if(group&&weight>0){
    // Solve the original grip in weapon space, using the shoulder girdle
    // and elbow direction of the camera. Neither arm rotates with the stock.
    inv.copy(group.quaternion).invert();
    const s=i?-1:1;
    shoulder.lerp(correction.set(.218*s,-.312,i?-.06:.012).sub(group.position).applyQuaternion(inv),weight);
    pole.lerp(correction.set(.73*s,-1,.16).applyQuaternion(inv),weight);
    if(!i&&u.right?.angles)pole.lerp(basePole,.72);
   }
   const reachWeight=i&&at[i]!==u.fore&&u.feed!=='belt'?u.serviceWeight??1:0;
   const shape=i?u.left??(u.pistol?'cup':null):u.right;
   const aim=target.fromArray(at[i]);if(i)aim.z+=lastShift;
   const wrist=hold(h,i,aim,q,shoulder,pole,shape,reachWeight,u.boundedGrip||u.shapeStatus==='APPROXIMATE_FALLBACK');
   if(group&&weight>0||shape?.fitted){
    // A folded sentry is held by its high crossbar, even at rest.
    correction.copy(wrist).sub(h.arms[i].end);
    if(correction.lengthSq()>1e-11){
     // Lean the shoulder into a long reach while preserving both lengths.
     shoulder.add(correction);hold(h,i,aim,q,shoulder,pole,shape,reachWeight,u.boundedGrip||u.shapeStatus==='APPROXIMATE_FALLBACK');
    }
   }
   for(const n of hidden)n.position.copy(shoulder);
   const curl=i&&supportCurl(u.left);
   h.pose({grip:curl?curl+(1-curl)*reachWeight:1-open,trigger:curl?0:(1-reachWeight)*(1-open)});
  }
  pose();links.push({pose,arm:h.arms[i]});o.add(h.root);
 }
 o.userData.pump=shift=>{if(shift!==lastShift){lastShift=shift;links[1].pose();}};
 o.userData.smartgunService=target=>{
  if(!target&&at[1]===u.fore)return;
  at[1]=target??u.fore;links[1].pose();
 };
 let following=false;
 o.userData.follow=(group,weight=1,open=0)=>{
  if(!following&&weight===0)return;
  following=weight>0;
  for(const l of links)l.pose(group,weight,open);
 };
 o.userData.wrist=(i,p)=>p.copy(links[i].arm.end);
 o.traverse(m=>{m.castShadow=false;});return o;
}
// V218 — Free hands for the care of a wound: each is sent to a point, and the arm follows. Then the legs of whoever sits down to it.
export function buildCareArms({look=null,skin=1,sex='male'}={}){const root=new T.Group(),q=new T.Quaternion(),hs=[0,1].map(()=>{const h=buildModelHuman({boots:0x1b1a18,...(look??OUTFITS.marine)},{sex,skin:SKIN[skin%5],only:'arms'});root.add(h.root);return h;});root.traverse(m=>{m.castShadow=false;});
 return {root,elbow:(i,out)=>out.copy(hs[i].arms[i].b.position),hand(i,x,y,z,pose='grip',from=null,pole=null){const h=hs[i],s=i?1:-1,a=from?v(5,...from):v(5,s*.24,-.36,.0);h.chest.position.copy(a);for(const n of [h.pelvis,h.spine,h.chest,h.neck,h.head,...h.bells,h.arms[1-i].a,h.arms[1-i].b,...h.legs.flatMap(l=>[l.a,l.b])]){n.position.copy(a);n.scale.setScalar(1e-4);}
  hold(h,i,v(3,x,y,z),q,a,pole?v(9,...pole):v(9,s*.8,-1,-.1),pose==='vertical'?'vertical':pose==='fist'?(i?'under':null):pose==='pinch'&&i?'cup':null);h.pose({grip:pose==='pinch'?.72:1,trigger:pose==='pinch'?.6:1});}};}
export function buildCareLegs({look=null,sex='male'}={}){const h=buildModelHuman({boots:0x1b1a18,...(look??OUTFITS.marine)},{sex,only:'legs'}),root=new T.Group(),q=new T.Quaternion(),hip=[new T.Vector3(),new T.Vector3()];root.add(h.root);root.traverse(m=>{m.castShadow=false;});
 return {root,knee:(i,k,p)=>{k.copy(h.legs[i].b.position);p.copy(hip[i]);},pose(left){const at=v(6,0,-.62,.0);h.pelvis.position.copy(at);h.pelvis.rotation.set(-.5,0,0);h.spine.position.copy(at);for(const n of [h.chest,h.neck,h.head,...h.arms.flatMap(l=>[l.a,l.b])]){n.position.set(0,-.9,-.3);n.scale.setScalar(1e-4);}
  h.legs.forEach((L,i)=>{const s=i?1:-1,mine=Boolean(i)===left;hip[i].set(s*h.fit.hip.x,at.y+h.fit.hip.y+.03,at.z+.05);reach(L,hip[i],mine?v(7,s*.13,-.74,.62):v(7,s*.27,-.98,.6),v(8,s*.12,1,.5));const ft=L.b.userData.foot;ft.quaternion.copy(q.copy(L.b.quaternion).invert());});}};}
function drape(h){h.bells.forEach((b,i)=>{const A=h.arms[i];b.position.copy(A.a.position);b.quaternion.copy(A.a.quaternion).multiply(qt(7).copy(h.restUp[i]).invert());b.quaternion.slerp(h.chest.quaternion,.42);});}
let _q1,_q2,_e;const _quat=()=>_q1??(_q1=new T.Quaternion());function _quat2(x,y){_q2??=new T.Quaternion();_e??=new T.Euler();return _q2.setFromEuler(_e.set(x,y,0,'YXZ'));}

// --- Xenomorph XX121 family ---------------------------------------------------------------------------------------------
const CASTES={drone:{h:1,dome:1,tubes:4,color:0x14181b,crest:0},warrior:{h:1.05,dome:.94,tubes:4,color:0x17191b,ridge:true,crest:0},runner:{h:.86,dome:.86,tubes:0,color:0x3a241a,quad:true,crest:0},praetorian:{h:1.42,dome:.9,tubes:4,color:0x121517,crest:.8},queen:{h:2.05,dome:.85,tubes:6,color:0x0d1215,crest:1.5,inner:true},neomorph:{h:.94,dome:.72,tubes:0,color:0xcfc4b6,pale:true,crest:0},bigchap:{h:1.12,dome:1.15,tubes:4,color:0x14181a,crest:0},crusher:{h:1.3,dome:.7,tubes:4,color:0x2f2922,quad:true,crest:1.1},predalien:{h:1.28,dome:.8,tubes:4,color:0x4a4333,ridge:true,crest:0}};
export function buildXeno(kind='drone',seed=0){
 const c=CASTES[kind]??CASTES.drone,root=new T.Group(),body=group(root);
 if(xenoReady(kind)){const h=buildXenoModel(kind,body);root.scale.setScalar(c.h);return {root,body,...h,kind:'xeno',caste:kind,quad:Boolean(c.quad),phase:seed,seed,t:0,blend:0,fall:0,run:0,scale:c.h};}
 const shell=mat(c.pale?'neo':'xeno',c.color,{rough:c.pale?.42:.3,metal:c.pale?0:.42}),dark=mat(c.pale?'neo':'xd',c.pale?0xb5a797:0x090b0d,{rough:.36,metal:c.pale?0:.4}),bone=mat(c.pale?'neo':'xb',c.pale?0xe6ddd0:0x3b4042,{rough:.4,metal:.2});
 const hip=group(body),chest=group(body),head=group(body);
 add(hip,loft('xhip',[[-.13,.05,.05,0],[-.09,.1,.09,0],[0,.12,.115,-.01],[.08,.095,.09,0],[.14,.07,.07,.01]],20),dark);for(const s of [-1,1])add(hip,capG(.028,.12),bone,s*.09,.02,.02,.4,0,s*.5);
 // Rib cage: a narrow core with separate curved ribs, spine and dorsal tubes.
 add(chest,loft('xcore',[[-.26,.062,.062,0],[-.18,.088,.08,.006],[0,.112,.1,.012],[.14,.13,.108,.006],[.24,.12,.09,-.006],[.3,.06,.055,.004],[.31,.02,.02,.004]],22),dark);for(let i=0;i<6;i++){const w=.125-Math.abs(i-2)*.012;const rb=add(chest,G('rib'+w,()=>new T.TorusGeometry(w,.013,6,16,Math.PI*1.25)),bone,0,.17-i*.058,.01,Math.PI/2+.25,0,-Math.PI*.125);rb.scale.z=1.2;}
 add(chest,plateG(.34,.12,.17,.5),shell,0,.23,-.01);for(let i=0;i<8;i++)add(chest,plateG(.035,.05,.05,.4),bone,0,.24-i*.062,-.1);
 for(let i=0;i<c.tubes;i++){const s=i%2?1:-1,row=Math.floor(i/2);add(chest,capG(.024,.24-row*.04),shell,s*(.09-row*.012),.24-row*.13,-.2,-1.05,0,s*.22);add(chest,capG(.02,.1),dark,s*(.09-row*.012),.3-row*.13,-.31,-.35,0,s*.1);}
 const belly=[0,1,2,3].map(i=>add(body,ballG(.07-i*.004,10,8),i%2?bone:dark)),neck=[0,1,2].map(()=>add(body,ballG(.052,10,8),dark));
 // Skull: long smooth dome over a narrow jaw. No eyes.
 const L=.62*c.dome,sk=group(head,0,.02,.02);const dome=add(sk,G('dome'+L,()=>{const g=new T.SphereGeometry(1,24,16),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=(z+1)/2;const w=.088-.02*(1-t)+(t>.8?-(t-.8)*.12:0),hh=.092*(1-.25*(1-t));p.setXYZ(i,x*w,y*(y>0?hh:hh*.62)+Math.sin((1-t)*1.9)*.03,z*L/2);}g.computeVertexNormals();return g;}),c.pale?shell:mat('dome'+kind,c.color,{rough:.13,metal:.45}),0,.05,-.12);dome.rotation.x=.12;
 if(c.ridge)for(let i=0;i<6;i++)add(sk,G('rg'+i,()=>new T.TorusGeometry(.078-.003*i,.007,5,14,Math.PI)),bone,0,.062+i*.004,.08-i*.085,0,0,0);
 add(sk,plateG(.118,.1,.2,.5),c.pale?shell:mat('dome'+kind,c.color,{rough:.13,metal:.45}),0,.012,.125,.1);add(sk,plateG(.12,.09,.26,.5),dark,0,-.01,.0);const jaw=group(sk,0,-.045,.06);add(jaw,plateG(.075,.035,.17,.4),dark,0,-.012,.085);const tooth=mat('tooth',0xd4d8d4,{rough:.18,metal:.5});
 for(let i=0;i<7;i++){const x=(i-3)*.012;add(sk,G('tt',()=>new T.ConeGeometry(.0055,.03,5)),tooth,x,-.04,.215-Math.abs(i-3)*.007,Math.PI);add(jaw,G('tt',()=>0),tooth,x,.014,.16-Math.abs(i-3)*.007);}
 const tongue=add(jaw,plateG(.022,.022,.12,.3),bone,0,.022,.09);
 if(c.crest){const cr=add(sk,G('crest'+c.crest,()=>{const s=new T.Shape(),w=.16*c.crest+.1,l=.5*c.crest+.25;s.moveTo(-.07,.1);s.lineTo(.07,.1);s.quadraticCurveTo(w*.9,-l*.3,w,-l*.8);for(let i=0;i<5;i++){const x=w-(i+.5)*w*.4;s.lineTo(x,-l*(i%2?.86:1.05));}s.lineTo(-w,-l*.8);s.quadraticCurveTo(-w*.9,-l*.3,-.07,.1);return new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});}),shell,0,.1,-.04,Math.PI/2+.28);cr.scale.z=1;}
 const big=r=>r>.04?1.45:1.12,seg=(r,l,m,parent)=>{const g=group(parent),k=big(r);add(g,limbGeo('x'+r+l,l,[[-.09,r*.3],[-.05,r*1.05],[.02,r*1.25],[.12,r*1.02*k,r*1.1*k],[.32,r*1.22*k,r*1.4*k,-r*.12],[.62,r*.9,r*1.02],[.86,r*.78],[.97,r*1.02],[1.04,r*.6],[1.06,.004]]),m);for(let i=0;i<3;i++)add(g,capG(r*.16,l*.42,6),bone,Math.cos(i*1.1+.9)*r*1.02,-l*.55,Math.sin(i*1.1+.9)*r*1.02,0,0,0);return g;};
 const mk=(r1,r2,la,lb)=>({a:seg(r1,la,shell,body),b:seg(r2,lb,dark,body),la,lb});
 const arms=[],legs=[];
 for(const s of [-1,1]){const A=mk(.033,.026,.35,.36);for(let i=0;i<4;i++){const f=add(A.b,capG(.009,.1,6),bone,(i-1.5)*.022,-.42,.012,-.2,0,(i-1.5)*.12);add(f,G('claw',()=>new T.ConeGeometry(.009,.05,5)),dark,0,-.075,0,Math.PI);}arms.push(A);
  const B=mk(.052,.036,.44,.42);B.m=seg(.027,kind==='bigchap'||kind==='warrior'?.13:.26,shell,body);const ft=group(body);for(let i=0;i<3;i++)add(ft,capG(.014,.13,6),dark,(i-1)*.034,.012,.07,Math.PI/2-.1,0,(i-1)*-.25);B.f=ft;legs.push(B);}
 const inner=c.inner?[-1,1].map(()=>mk(.02,.016,.2,.22)):[];
 const tail=[];for(let i=0;i<13;i++){const r=.042*(1-i/15),g=group(body);add(g,plateG(r*2,r*2.1,.15,.4),i%2?dark:shell);add(g,plateG(.012,r*2.2,.06,.2),bone,0,r*1.5,0);tail.push(g);}add(tail[12],G('blade',()=>new T.ConeGeometry(.034,.24,4)),bone,0,0,-.17,-Math.PI/2).scale.z=.35;
 root.scale.setScalar(c.h);
 return {root,body,hip,chest,head,belly,neck,jaw,tongue,arms,legs,inner,tail,kind:'xeno',caste:kind,quad:Boolean(c.quad),phase:seed,seed,t:0,blend:0,fall:0,run:0,scale:c.h,tailPos:tail.map(()=>null)};
}
export function animateXeno(h,dt,{speed=0,attack=0,dead=false,hurt=false,alert=0,crouched=0,surface=0}={}){
 tmp();const filmBiped=h.caste==='bigchap'||h.caste==='warrior',royalBiped=h.caste==='praetorian';h.t+=dt;speed/=h.scale;h.phase+=dt*(1.2+speed*1.75)*(speed>.1?1:0);h.blend+=((speed>.1?1:0)-h.blend)*Math.min(1,dt*7);h.run+=((h.quad||!filmBiped&&!royalBiped&&speed>3.4?1:0)-h.run)*Math.min(1,dt*4);h.fall+=((dead?1:0)-h.fall)*Math.min(1,dt*4);
 const m=h.blend,r=h.run,ph=h.phase,sn=Math.sin(ph),br=Math.sin(h.t*1.3+h.seed)*.008,st=(filmBiped||royalBiped?.14+.035*Math.min(6,speed):.2+.075*Math.min(6,speed))*m;
 // Film bipeds keep low heels; Dark Descent’s Praetorian stays bipedal on its higher heels.
 const py=(filmBiped?.82:.88)-r*.2+Math.abs(Math.cos(ph))*(filmBiped?.018:.045)*m-(filmBiped?0:(1-m)*.06*(1-r))+br-crouched*.25,lean=.5+r*.85-attack*.35+crouched*.42,cl=.36;
 const hx=Math.cos(ph)*.02*m;h.hip.position.set(hx,py,-.06);h.hip.rotation.set(lean*.6,sn*.12*m,Math.cos(ph)*.05*m);
 const cz=-.06+Math.sin(lean)*cl,cy=py+Math.cos(lean)*cl;h.chest.position.set(hx*.6,cy,cz);h.chest.rotation.set(lean,-sn*.14*m,0);
 const nx=Math.sin(h.t*.6+h.seed)*.24*(1-m)*(1-attack),hz=cz+Math.sin(lean)*.27+.13,hy=cy+Math.cos(lean)*.27+.07;h.head.position.set(hx*.4,hy,hz);h.head.rotation.set(.06+r*.05-attack*.18+Math.sin(h.t*.9+h.seed)*.04,nx,Math.sin(h.t*.5)*.06*(1-m));
 h.belly.forEach((b,i)=>{const k=(i+.6)/4.4;b.position.set(hx*(1-k*.3),py+.03+(cy-py-.12)*k,-.06+(cz+.06-Math.sin(lean)*.12)*k-Math.sin(k*Math.PI)*.025);if(!h.sculpted)b.scale.set(1.15,.95,.95);});
 h.neck.forEach((b,i)=>{const k=(i+.5)/3,ax=cz+Math.sin(lean)*.25,ay=cy+Math.cos(lean)*.25;b.position.set(hx*.5,ay+(hy-ay)*k,ax+(hz-ax-.03)*k);});
 h.jaw.rotation.x=.1+attack*.6+Math.max(0,Math.sin(h.t*.8+h.seed)-.8)*.9+alert*.14;h.tongue.position.z=h.sculpted?Math.max(0,attack-.25)*.24:.09+attack*.11;
 h.legs.forEach((L,i)=>{const s=i?1:-1,p=ph+(i?Math.PI:0),c=Math.cos(p),lift=Math.max(0,-Math.sin(p)),fz=.03+c*st+(1-m)*s*.1,fy=lift*(.1+.1*r)*m;
  const toe=v(0,s*.15,fy,fz),ank=v(1,s*.145,fy+(filmBiped?.065:.2)+lift*.05,fz-(filmBiped?.11:.14));reach(L,v(2,hx+s*.1,py-.02,-.05),ank,v(3,s*.35,.1,1));aim(L.m,L.end,toe,v(4,0,.2,1));L.f.position.copy(toe);L.f.position.y+=.012;L.f.rotation.set(lift*(royalBiped?.42:.6)*m,s*.18,0);});
 h.arms.forEach((A,i)=>{const s=i?1:-1,p=ph+(i?0:Math.PI)+.5,c=Math.cos(p),lift=Math.max(0,-Math.sin(p)),rt=v(5,s*.165,.225,0).applyQuaternion(h.chest.quaternion).add(h.chest.position);
  // The wrist sits above the planted palm and fingers; the skin must not sink below the floor.
  const g=v(6,s*.24,(h.quad?.27:.07)+lift*.16,cz+.34+c*st*1.1),u=v(7,s*(.24+.04*Math.sin(h.t+i)),cy-.36+Math.sin(h.t*1.1+i*2)*.02,cz+.27+c*.1*m);u.lerp(g,Math.max(r*m,crouched*.89,surface*.67));
  if(attack>0){const k=Math.sin(Math.min(1,attack)*Math.PI),t=v(8,s*.16-s*k*.1,hy+.12-k*.32,hz+.34+k*.2);u.lerp(t,i===(h.seed%2)?1:.6);}
  reach(A,rt,u,v(9,s*.8,.35,-.5));});
 h.inner.forEach((A,i)=>{const s=i?1:-1,rt=v(5,s*.08,.02,.08).applyQuaternion(h.chest.quaternion).add(h.chest.position);reach(A,rt,v(6,s*.1,rt.y-.2+Math.sin(h.t*1.4+i)*.03,rt.z+.24),v(9,s,-.4,-.3));});
 // Tail: a chain that lags behind the hips and balances the head.
 let ox=hx,oy=py+.02,oz=-.16;const lift=.12+attack*.5+(1-r)*.06;h.tail.forEach((g,i)=>{const k=i/12,a=Math.sin(h.t*(1.6+speed*.5)-i*.42+h.seed)*(.05+.13*k),el=(lift-(k*(.32-r*.18)))+Math.sin(h.t*1.1-i*.3)*.03+attack*k*.5,l=.135,nx2=ox+Math.sin(a)*l,ny=Math.max(.05,oy+Math.sin(el)*l*.7),nz=oz-Math.cos(a)*l;g.position.set((ox+nx2)/2,(oy+ny)/2,(oz+nz)/2);g.lookAt?.call;g.rotation.set(-Math.atan2(oy-ny,oz-nz),Math.atan2(ox-nx2,oz-nz),0,'YXZ');ox=nx2;oy=ny;oz=nz;});
 if(hurt)h.chest.rotation.x-=.2;
 h.body.rotation.z=h.fall*1.45;h.body.position.y=h.fall*.12;
}
export function buildFacehugger(seed=0){
 const root=new T.Group(),body=group(root);if(xenoReady('facehugger')){const of=buildBroodModel('facehugger',body),legs=of('leg'),knuckles=of('knuckle'),tips=of('tip');
  // Skin inverse binds stay in body space; phalanges inherit their actual proximal pivot.
  legs.forEach((l,i)=>{const k=knuckles[i],t=tips[i];if(!k||!t)return;const kp=k.position.clone(),tp=t.position.clone();l.add(k);k.position.copy(kp).sub(l.position);k.add(t);t.position.copy(tp).sub(kp);});
  return {root,body,legs,knuckles,tips,sacs:of('sac'),tail:of('tail'),step:.075,kind:'hugger',seed,t:0,phase:seed,fall:0};}
 const sk=mat('fh',0xb99a72,{rough:.5}),dk=mat('fh2',0x8b6d4c,{rough:.55});add(body,plateG(.13,.055,.17,.5),sk,0,.075,0);add(body,plateG(.05,.03,.16,.4),dk,0,.1,-.01);
 const sacs=[-1,1].map(s=>{const a=group(body,s*.078,.074,-.110);add(a,ballG(.035,10,8),sk).scale.set(1,.6,1.4);return a;}),legs=[],knuckles=[],tips=[];
 const segment=(parent,a,b,r,m)=>{const d=b.clone().sub(a),o=add(parent,capG(r,Math.max(.001,d.length()-r*2),6),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());};
 for(let i=0;i<8;i++){const s=i%2?1:-1,k=i>>1,a=[.86,.30,-.25,-.82][k],L=[.195,.225,.215,.185][k],p=(r,y)=>new T.Vector3(s*Math.cos(a)*L*r,y,Math.sin(a)*L*r),j=group(body,s*.057,.082,.080-k*.052),kp=p(.45,.029),tp=p(.83,-.025),ep=p(1.035,-.067),mid=group(j,...kp.toArray()),tip=group(mid,...tp.clone().sub(kp).toArray());segment(j,new T.Vector3(),kp,.012,sk);segment(mid,new T.Vector3(),tp.clone().sub(kp),.010,sk);segment(tip,new T.Vector3(),ep.sub(tp),.006,dk);legs.push(j);knuckles.push(mid);tips.push(tip);}
 const tail=[];for(let i=0;i<9;i++)tail.push(add(body,capG(.013*(1-i/14),.045,6),sk));return {root,body,legs,knuckles,tips,sacs,tail,step:.075,kind:'hugger',seed,t:0,phase:seed,fall:0};
}
export function animateFacehugger(h,dt,{speed=0,attack=0,dead=false,contained=false}={}){
 h.t+=dt;if(!contained)h.phase+=dt*speed*5;h.fall=contained?0:h.fall+((dead?1:0)-h.fall)*Math.min(1,dt*6);
 h.sacs?.forEach((s,i)=>s.scale.set(1,1+(dead&&!contained?0:Math.sin(h.t*1.5+i*.15)*.018),1));
 h.legs.forEach((l,i)=>{const g=i%2?1:-1,walk=Math.sin(h.phase+i*1.9);l.rotation.set(0,contained?0:walk*.30*(speed>.1?1:0),g*(contained?-1.18:dead?.9:Math.sin(h.t*2+i)*.025-attack*.22));
  h.knuckles?.[i]?.rotation.set(0,0,g*(contained?-.90:dead?-.75:-attack*.65));h.tips?.[i]?.rotation.set(0,0,g*(contained?-.60:dead?-.95:-attack*.4));
 });
 if(contained){
  // A fixed specimen pose: full-length tail coils within the tube, and only the sacs breathe.
  h.body.position.set(0,.050,.080);h.body.rotation.set(-Math.PI/2,0,0);
  if(!h.foldedDigits)h.foldedDigits=h.legs.map((_,i)=>{const g=i%2?1:-1,k=i>>1,a=[.86,.30,-.25,-.82][k],axis=new T.Vector3(-Math.sin(a),0,g*Math.cos(a));return {base:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),g*(a-(k<2?1:-1)*Math.PI/2)).multiply(new T.Quaternion().setFromAxisAngle(axis,-.35)),knuckle:new T.Quaternion().setFromAxisAngle(axis,-2),tip:new T.Quaternion().setFromAxisAngle(axis,-.8)};});
  h.legs.forEach((l,i)=>{const p=h.foldedDigits[i];l.quaternion.copy(p.base);h.knuckles?.[i]?.quaternion.copy(p.knuckle);h.tips?.[i]?.quaternion.copy(p.tip);});
  if(!h.containedTail){
   const samples=[];let length=0,previous=null;for(let i=0;i<=160;i++){const q=i/160,a=q*Math.PI*2.06,r=1-q*.22,p=new T.Vector3(.054*(1-r*Math.cos(a)),.060-q*.025,-.100-.170*r*Math.sin(a));if(previous)length+=p.distanceTo(previous);samples.push({p,length});previous=p;}
   h.containedTail=h.tail.map((_,i)=>{const distance=(i+1)*(h.step??.05);let n=1;while(n<samples.length-1&&samples[n].length<distance)n++;const a=samples[n-1],b=samples[n],p=a.p.clone().lerp(b.p,Math.min(1,(distance-a.length)/(b.length-a.length)));return {p,angle:Math.atan2(b.p.x-a.p.x,a.p.z-b.p.z)};});
  }
  h.tail.forEach((s,i)=>{const p=h.containedTail[i];s.position.copy(p.p);s.rotation.set(Math.PI/2,0,p.angle);});return;
 }
 let x=0,z=-.1;h.tail.forEach((s,i)=>{const a=dead?0:Math.sin(h.t*3-i*.6)*.35;x+=Math.sin(a)*(h.step??.05);z-=(h.step??.05)*Math.cos(a);s.position.set(x,.06+(dead?0:Math.sin(h.t*2-i*.4)*.012),z);s.rotation.set(Math.PI/2,0,a);});
 h.body.position.set(0,dead?.12:attack*.7,0);h.body.rotation.set(-attack*.7,0,h.fall*Math.PI);
}

// The egg: a leathery flask on its roots; four lips peel back and something pale moves inside.
export function buildEgg(seed=0){
 const root=new T.Group(),k=eggSeedScale(seed);root.scale.setScalar(k);root.rotation.y=seed*1.7;
 if(xenoReady('ovomorph')){const petals=buildBroodModel('ovomorph',root)('petal'),skin=group(root);petals.forEach((p,i)=>p.rotation.set(0,i*Math.PI/2+.4,0,'YXZ'));return {root,petals,skin,seed,t:seed,open:0,kind:'egg'};}
 const m=mat('egg',0x6f6650,{rough:.42}),lip=mat('egl',0x8f7458,{rough:.34});
 add(root,loft('eggb',[[0,.2,.19],[.08,.3,.29],[.26,.36,.35],[.46,.35,.34],[.62,.27,.26],[.7,.19,.18],[.69,.15,.15],[.6,.13,.13]],26,2),m);add(root,ballG(.15,14,10),mat('hole',0x120806,{rough:.3}),0,.6,0).scale.y=.35;
 const petals=[];for(let i=0;i<4;i++){const g=group(root,0,.66,0);g.rotation.y=i*Math.PI/2+.4;const q=group(g,0,0,.165);add(q,G('eggp',()=>{const o=new T.SphereGeometry(.17,12,8,0,Math.PI,0,Math.PI/2);o.scale(.86,.95,.34);o.translate(0,.015,-.02);return o;}),lip,0,0,-.055,-.55);petals.push(q);}
 for(let i=0;i<7;i++){const a=i*.9+seed;add(root,limbGeo('eggr',.34,[[0,.075],[.45,.045],[1,.01]]),m,Math.sin(a)*.2,.075,Math.cos(a)*.2,-Math.cos(a)*1.45,0,Math.sin(a)*1.45);}
 const skin=add(root,ballG(.09,12,8),mat('fh',0xb99a72,{rough:.5}),0,.52,0);return {root,petals,skin,seed,t:seed,open:0,kind:'egg'};
}
export function animateEgg(h,dt,state,deathClock=null){
 const settled=state==='dead'&&deathClock;
 if(settled){h.t=h.seed+(Number.isFinite(deathClock.diedAt)?deathClock.diedAt:0);h.open=.75;h.root.scale.y=eggHuskYScale(h.seed,deathClock.now,deathClock.diedAt);}
 else{h.t+=dt;const to=state==='closed'?0:state==='opening'?.62:state==='open'?1:.75;h.open+=(to-h.open)*Math.min(1,dt*(state==='opening'?2.2:5));}
 h.petals.forEach((p,i)=>{p.rotation.x=h.open*(1.75+i%2*.2)+Math.sin(h.t*2.2+i)*.015;});h.skin.visible=state==='opening'||state==='closed';h.skin.position.y=.5+h.open*.12+Math.sin(h.t*7)*.012*h.open;if(state==='dead'&&!settled){h.root.scale.y+=(.42-h.root.scale.y)*Math.min(1,dt*4);}
}
export function buildChestburster(seed=0){
 const root=new T.Group();if(xenoReady('chestburster')){const of=buildBroodModel('chestburster',root);return {root,seg:of('seg'),head:of('head')[0],seed,t:seed,kind:'newborn'};}
 const sk=mat('fh',0xc2a184,{rough:.36}),dk=mat('fh2',0x7d5b46,{rough:.4}),seg=[];for(let i=0;i<11;i++){const r=.052*(1-(i/12)**1.6)+.006;seg.push(add(root,ballG(+r.toFixed(3),10,8),i%2?dk:sk));}
 const head=group(root);add(head,plateG(.075,.07,.17,.6),sk,0,.012,.03);add(head,plateG(.05,.02,.06,.4),mat('teeth',0xb9c0c2,{rough:.2,metal:.7}),0,-.024,.085);for(const s of [-1,1])add(root,capG(.009,.05,6),sk,s*.05,.15,.05,.7,0,s*.8);return {root,seg,head,seed,t:seed,kind:'newborn'};
}
export function animateChestburster(h,dt,{speed=0,dead=false}={}){h.t+=dt*(1+speed*1.6);h.seg.forEach((o,i)=>{const k=i/10,a=Math.sin(h.t*3-i*.75)*.05*k*(dead?0:1),up=Math.max(0,1-k*2.2);o.position.set(a,.045+(dead?0:up*up*.2),.12-k*.52+up*.02);});h.head.position.set(h.seg[0].position.x,dead?.05:.275,.15);h.head.rotation.set(dead?.2:Math.sin(h.t*2)*.12,Math.sin(h.t*1.3)*.3,dead?1.3:0);}
// Somebody held in the wall: the person is real, the resin is grown over them.
export function buildCocoon(look=0){
 const root=new T.Group(),m=mat('resin',0x2b241d,{rough:.26,metal:.2}),who=buildHuman({outfit:look%3===0?'tech':'civil',seed:look,skin:look%5,hair:look%6,weapon:null});for(let i=0;i<4;i++)animateHuman(who,.3,{});who.root.position.set(0,.3,-.17);who.root.rotation.x=.1;root.add(who.root);
 const r=rng('cocoon'+look);for(let i=0;i<15;i++){const y=.14+i*.1+(r()-.5)*.05,s=i%2?1:-1,w=.66-Math.abs(i-7)*.012;add(root,G('ccr'+i%4,()=>{const o=new T.TorusGeometry(.34,.045+i%4*.012,8,20,Math.PI*1.1);o.scale(1,1,.9);return o;}),m,s*.05,y,-.14,Math.PI/2+(r()-.5)*.9,(r()-.5)*.8,(r()-.5)*.9).scale.setScalar(w/.6);}
 for(let i=0;i<8;i++){const s=i%2?1:-1;add(root,limbGeo('ccs',1.5,[[0,.05],[.4,.03],[.8,.05],[1,.09]]),m,s*(.28+r()*.3),1.9-r()*.3,-.12,0,0,s*(.12+r()*.3));}
 for(let i=0;i<10;i++)add(root,limbGeo('ccw'+i%3,.9+i%3*.35,[[0,.035],[.5,.02],[1,.05]]),m,(r()-.5)*.7,1.75-r()*.5,.02+r()*.07,(r()-.5)*.3,0,(r()-.5)*2.1);
 add(root,loft('ccb',[[0,.7,.34,-.2],[.3,.56,.3,-.22],[.9,.48,.2,-.27],[1.6,.55,.2,-.32],[2.1,.62,.2,-.3],[2.6,.75,.16,-.3]],20,2.2),m);return {root,who,m,kind:'cocoon',t:look};
}
export function animateCocoon(h,dt,state){h.t+=dt;h.who.root.visible=state!=='free';h.who.head&&(h.who.head.rotation.z=.28+Math.sin(h.t*.9)*.05,h.who.head.rotation.x=.28);if(state==='dead'){h.who.head&&(h.who.head.rotation.x=.7);}}

// --- Vehicles --------------------------------------------------------------------------------------------------------------
const prism=(key,pts,depth)=>G(key,()=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1});g.translate(0,0,-depth/2);g.rotateY(-Math.PI/2);return g;});
// Nose toward +Z. Profile points are (length, height).
// Lofted hull: rings [z, half width, half height, centre height], squared like pressed plate.
const hullG=(key,rings,pow=4.5,seg=44)=>G('h'+key,()=>{const g=loft('q'+key,rings.map(([z,w,h,y=0])=>[z,w,h,-y]),seg,pow).clone();g.rotateX(Math.PI/2);return g;});
export function buildDropship(){
 if(machineReady('ud4l')){const m=buildMachine('ud4l');if(machineReady('ud4l_hold'))m.add(buildMachine('ud4l_hold'));const gear=['gear_l','gear_r','gear_rear'].map(n=>m.getObjectByName(n)).filter(Boolean);m.updateMatrixWorld(true);for(const leg of gear){const pad=m.getObjectByName(leg.name.replace('gear','pad'));if(pad)leg.attach(pad);}const frame=m.getObjectByName('hull')?.userData.cargo??{width:3.8,length:9.2,centerZ:.15,openRear:.72,openFront:.10,closedDeck:2.10},pistons=m.children.filter(o=>o.name.startsWith('ramp_piston_'));for(const p of pistons)p.userData.restLength=p.position.y-new T.Box3().setFromObject(p).min.y;m.userData={ramp:m.getObjectByName('ramp'),gear,pistons,frame,landed:1};return m;}
 const g=new T.Group(),h=mat('ud4',0x55584a,{rough:.74,metal:.18}),d=mat('ud4d',0x232820,{rough:.72,metal:.3}),gl=mat('ud4g',0x0b1216,{rough:.06,metal:.85}),st=mat('steel',0x85898a,{rough:.38,metal:.82}),white=mat('mark',0xc9c7bb,{rough:.8});g.name='ud4l';
 // The fallback follows the same narrow tandem cockpit, upright deployed bays and three skids as the GLB.
 add(g,hullG('ud195hold',[[-8.02,.29,.36,3.86],[-5.6,.48,.55,3.81],[-3.2,.84,.97,2.93],[-2.3,.92,.97,2.68],[3.2,.93,.95,2.65]],7),h);
 // The canopy braces, chin turret and probes share the measured cockpit transform.
 const nose=group(g,0,1.50,2.55);nose.name='nose_unit';
 add(nose,hullG('ud195nose',[[2.9,.66,.92,2.59],[4.4,.56,.83,2.47],[5.6,.505,.55,2.32],[6.4,.465,.47,2.37],[6.8,.34,.33,2.35],[6.92,.1,.1,2.32]],3),h);
 add(nose,hullG('ud195canopy',[[4.5,.55,.57,3.2],[4.95,.49,.5,3.26],[5.58,.44,.33,3.0],[6.2,.33,.15,2.75]],4),gl);
 for(const z of [4.55,5.55,6.17])add(nose,boxG(.83,.035,.045),h,0,z<5?3.77:z<6?3.34:2.9,z,.61);add(nose,boxG(.035,.035,1.9),h,0,3.33,5.42,.61);
 add(g,hullG('ud195engine',[[-4.6,.3,.06,4.37],[-3.45,1.4,.41,4.01],[-1.8,1.56,.5,4.0],[-.48,1.5,.44,3.96]],4),h);
 for(const s of [-1,1]){
  add(g,hullG('ud195sponson',[[1.98,.55,.8,2.53],[2.7,.98,.82,2.5],[3.6,1.02,.77,2.45],[4.36,1,.65,2.39],[5.02,.36,.25,2.25]],4),h,s,0,0);
  add(g,hullG('ud195intake',[[.95,.36,.27,3.28],[2.2,.42,.48,3.48],[3.7,.43,.48,3.53],[4.72,.41,.31,3.55]],4),h,s,0,0);
  add(g,boxG(.67,.52,.025),d,s,3.56,4.73);add(g,boxG(.66,.38,.025),d,s,3.28,.94);
  for(let k=0;k<7;k++){const a=(k-1)*Math.PI/3,r=k?.145:0;add(g,cylG(.065,.065,.13,12),st,s+r*Math.cos(a),3.28+r*Math.sin(a),.88,Math.PI/2);}
  add(g,plateG(1.34,.18,2.12,.1),h,s*2.03,2.97,3.25);
  const wing=group(g,s*2.72,3.03,3.27);wing.name=s>0?'wing_l':'wing_r';add(wing,boxG(.9,.08,1.8),h,s*.45,-.12,0);add(wing,boxG(.05,1.18,1.8),h,s*.88,-.69,0);add(wing,boxG(.86,1.2,.06),h,s*.45,-.7,-.87);
  for(const z of [-.5,.1,.65]){add(wing,cylG(.09,.09,1.45,12),white,s*.45,-.5,z,Math.PI/2);}
  const pod=group(g,s*.75,3.56,-.6);pod.name=s>0?'pod_l':'pod_r';add(pod,boxG(2.2,.15,1.1),h,s*1.1,0,0);add(pod,boxG(.09,1.4,2.25),h,s*3.43,.93,1.93);add(pod,boxG(1.14,.12,2.1),h,s*2.76,.04,1.93);add(pod,boxG(1.15,.12,2.1),h,s*2.76,1.69,1.93,0,0,s*.43);add(pod,boxG(1.25,1.3,.08),d,s*2.78,.84,.83);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)add(pod,cylG(.1,.1,1.8,12),white,s*(2.27+i*.265),.41+j*.275,1.9,Math.PI/2);
  const leg=group(g,s*1.35,1.8,4.3);leg.name=s>0?'gear_l':'gear_r';add(leg,boxG(.6,.5,.3),h,0,-.2,.15);for(const q of [-1,1])add(leg,cylG(.055,.055,1.25,10),st,q*.1,-.9,0);const pad=group(leg,0,-1.38,0);pad.name=s>0?'pad_l':'pad_r';add(pad,plateG(.46,.13,1.9,.1),d,0,-.32,.1);
  add(g,slab('ud195fin',[[-6.4,4.15],[-8.55,5.48],[-9.3,5.5],[-8.02,4.12]],.04,.01),h,s*.6);
  add(g,plateG(.7,.12,3,.1),h,s*.65,3.48,-6.8);add(g,plateG(.12,2.6,1.4,.1),h,s*1.5,2.43,-8.4,0,0,s*.43);
  add(g,boxG(.025,.7,.62),white,s*.94,2.45,.12);
 }
 const aft=group(g,0,2.2,-3.4);aft.name='gear_rear';add(aft,cylG(.09,.09,1.9,12),st,0,-1.05,-.3,-.4);const aftPad=group(aft,0,-1.9,-.35);aftPad.name='pad_rear';add(aftPad,plateG(.56,.13,2.95,.1),d,0,-.2,-.07);
 // These fittings share the unscaled cockpit frame, as on the loaded UD4.
 const cockpitFittings=[add(g,ballG(.13,16,10),d,0,2.27,6.95)];for(let i=0;i<4;i++)cockpitFittings.push(add(g,cylG(.02,.02,.34,10),st,Math.cos(i*Math.PI/2)*.032,2.27+Math.sin(i*Math.PI/2)*.032,7.12,Math.PI/2));cockpitFittings.push(add(g,cylG(.014,.014,.7,8),st,0,2.49,7.2,Math.PI/2));
 const ramp=group(g,0,.72,-1.15);ramp.name='ramp';add(ramp,boxG(1.62,.1,4.3),h,0,-.31,2.125,.14486);for(const s of [-1,1])add(ramp,boxG(.36,.025,4.1),d,s*.45,-.25,2.125,.14486);
 const pistons=[];for(const s of [-1,1])for(const [front,z,bottom] of [[true,2.25,.22],[false,-1.05,.72]]){add(g,cylG(.045,.045,.6,12),d,s*.76,1.95,z);const p=group(g,s*.76,1.7,z);p.name='ramp_piston_'+(front?'f':'r')+(s>0?'l':'r');add(p,cylG(.026,.026,1.7-bottom,10),st,0,-(1.7-bottom)/2,0);pistons.push(p);}
 const frame={width:3.8,length:9.2,centerZ:.15,openRear:.72,openFront:.10,closedDeck:2.10};
 const stretch=(group,scale)=>{const M=new T.Matrix4().makeScale(...scale);for(const q of group.children){if(q.isMesh){q.updateMatrix();q.geometry=q.geometry.clone().applyMatrix4(M.clone().multiply(q.matrix));q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.set(1,1,1);}else{q.position.multiply(new T.Vector3(...scale));stretch(q,scale);}}};
 for(const o of g.children){if(o===ramp||o===nose||cockpitFittings.includes(o)||pistons.includes(o))continue;if(o.name.startsWith('gear')){o.position.x*=1.5;o.position.z*=1.5;o.position.y+=1.25;stretch(o,[1.5,o.name==='gear_rear'?1.55:1.7,1.5]);}else{o.position.x*=1.5;o.position.z*=1.5;o.position.y+=1.25;o.scale.set(1.5,1,1.5);}}
 for(const o of cockpitFittings)o.position.add(nose.position);
 const cockpitFrame=new T.Group();cockpitFrame.name='cockpit_frame';cockpitFrame.position.set(0,4.66,7.85);cockpitFrame.userData={cockpitScale:[1,1,1],cockpitSourceEye:[0,3.16,5.3]};g.add(cockpitFrame);
 ramp.clear();ramp.position.set(0,.41,.15);add(ramp,boxG(3.8,.10,9.2),h,0,-.05,0,Math.atan2(.62,9.2));
 for(const p of pistons){const front=p.name.includes('_f'),length=3.5-(front?.2:.65);p.position.x=Math.sign(p.position.x)*2.08;p.position.z=front?3.7:-3.4;p.position.y=3.5;p.clear();add(p,cylG(.038,.038,length,10),st,0,-length/2,0);p.userData.restLength=length;}
 g.userData={ramp,gear:[g.getObjectByName('gear_l'),g.getObjectByName('gear_r'),aft],pistons,frame,landed:1};return g;
}
export function animateDropship(m,dt,{rampOpen=true,gearDown=true}={}){
 const u=m.userData,k=1-Math.exp(-Math.max(0,dt)*3),f=u.frame??{length:9.2,centerZ:.15,openRear:.72,openFront:.10,closedDeck:2.10};u.landed=(u.landed??1)+((rampOpen?1:0)-(u.landed??1))*k;
 const slope=Math.atan2(f.openRear-f.openFront,f.length),openY=(f.openRear+f.openFront)/2;
 if(u.ramp){u.ramp.position.y=openY*u.landed+f.closedDeck*(1-u.landed);u.ramp.rotation.x=-(1-u.landed)*slope;}
 for(const p of u.pistons??[]){const floor=u.ramp.position.y-(p.position.z-f.centerZ)*Math.tan(slope*u.landed);p.scale.y=Math.max(.01,(p.position.y-floor)/(p.userData.restLength??3));}
 // Simplified leg retraction: the ankle counter-rotates to keep each skid level.
 u.gearDown=(u.gearDown??1)+((gearDown?1:0)-(u.gearDown??1))*k;
 for(const leg of u.gear??[]){leg.rotation.x=(1-u.gearDown)*(leg.name==='gear_rear'?1.25:1.45);const pad=leg.getObjectByName(leg.name.replace('gear','pad'));if(pad)pad.rotation.x=-leg.rotation.x;}
}
export function buildApc(){
 if(machineReady('m577')){const m=buildMachine('m577');m.userData={wheels:m.children.filter(o=>o.name.startsWith('wheel')),turret:m.getObjectByName('turret'),front:m.getObjectByName('turret_front'),door:m.getObjectByName('door'),doorOpen:0,radius:.66};return m;}
 const g=new T.Group(),h=mat('m577',0x565b48,{rough:.72,metal:.22}),d=mat('m577d',0x23261f,{rough:.72,metal:.3}),st=mat('steel',0x85898a,{rough:.38,metal:.82});g.name='m577';
 // Three hull sections leave a real side aperture behind the sliding leaf.
 add(g,hullG('apc195front',[[.86,1.5,.85,1.03],[1.27,1.5,.85,1.03],[3.2,1.47,.65,.92]],7),h);
 add(g,hullG('apc195rear',[[-2.86,1.3,.65,.95],[-1.75,1.5,.89,1.07],[-.42,1.5,.92,1.08]],7),h);
 add(g,boxG(3,.3,1.28),h,0,1.85,.22);add(g,boxG(3,.24,1.28),h,0,.28,.22);add(g,boxG(.1,1.23,1.28),h,1.45,1.015,.22);add(g,boxG(2.8,.07,2.1),d,0,.43,-.1);
 add(g,hullG('apc195nose',[[2.95,1.49,.345,.565],[3.2,1.49,.345,.565],[4.05,1.42,.26,.65]],7),h);
 add(g,slab('apc195hood',[[3.2,.9],[3.2,1.6],[3.36,1.38],[3.99,.915]],1.4,.004),h,.54);
 add(g,slab('apc195glass',[[3.21,1.59],[3.5,1.42],[3.36,1.38],[3.2,1.42]],1.4,.001),mat('ud4g',0x0b1216,{rough:.06,metal:.85}),.54);
 for(const s of [-1,1]){add(g,boxG(.3,.1,.05),mat('lamp',0xffffff,{emissive:0xeaf4ff,glow:2.2}),s*.8,.43,3.96);add(g,boxG(.5,.12,1.3),h,s*1.27,1.5,-2.4);}
 const wheels=[];for(const s of [-1,1])for(const [front,z] of [[true,2.15],[false,-2.15]]){const w=group(g,s*1.22,.66,z);w.name='wheel_'+(front?'f':'r')+(s>0?'l':'r');add(w,cylG(.64,.64,.56,40),mat('tyre',0x121211,{rough:.95}),0,0,0,0,0,Math.PI/2);for(let i=0;i<22;i++){const a=i*Math.PI/11;add(w,boxG(.57,.055,.11),mat('tyre',0x121211,{rough:.95}),0,Math.cos(a)*.64,Math.sin(a)*.64,-a);}add(w,cylG(.55,.55,.04,32),h,s*.3,0,0,0,0,Math.PI/2);wheels.push(w);}
 const tr=group(g,0,2,-1.9);tr.name='turret';add(tr,cylG(.5,.5,.12,32),d,0,.06,0);add(tr,slab('apc195turret',[[-.88,.3],[-.63,.67],[.62,.67],[.73,.48],[.5,.08],[-.5,.07]],.95,.01),h);for(const s of [-1,1]){add(tr,cylG(.075,.075,.52,16),d,s*.19,.45,1.39,Math.PI/2);add(tr,cylG(.09,.09,.13,16),st,s*.19,.45,1.61,Math.PI/2);}
 const front=group(g,-.86,.9,3.6);front.name='turret_front';add(front,cylG(.4,.4,.24,24),h,0,.12,0);add(front,cylG(.37,.28,.29,14),h,0,.38,0);for(const s of [-1,1])add(front,cylG(.075,.075,.34,14),d,s*.11,.38,.38,Math.PI/2);
 const door=group(g,-1.525,.4,.22);door.name='door';add(door,plateG(.065,1.16,1.28,.03),h,0,.58,0);add(door,boxG(.045,.04,.2),st,-.06,.58,.46);add(g,boxG(.05,.04,2.64),d,-1.52,.345,-.46);
 g.userData={wheels,turret:tr,front,door,doorOpen:0,radius:.66};return g;
}
export function animateApc(m,dt,{doorOpen=false}={}){
 const u=m.userData,k=1-Math.exp(-Math.max(0,dt)*5);u.doorOpen=(u.doorOpen??0)+((doorOpen?1:0)-(u.doorOpen??0))*k;
 if(u.door)u.door.position.z=.22-u.doorOpen*1.3;
}
export function buildSentry(){
 if(machineReady('ua571c')){
  const m=buildMachine('ua571c'),head=m.getObjectByName('head'),barrelPivot=m.getObjectByName('barrel_pivot'),muzzle=m.getObjectByName('muzzle'),sensor=m.getObjectByName('sensor');
  m.updateMatrixWorld(true);for(const marker of [barrelPivot,muzzle,sensor])if(marker&&head)head.attach(marker);
  m.userData={head,barrelPivot,muzzle,sensor};return m;
 }
 // Primitive approximation inside the shipped UA571-C envelope; markers share FIELD's metre pivots.
 const g=new T.Group(),stand=group(g),d=mat('gun',0x17191c,{metal:.6,rough:.45}),o=mat('m41',0x4b5140,{rough:.62,metal:.35});g.name='ua571c';stand.name='stand';
 for(const [x,z]of [[-.34,-.36],[.34,-.36],[0,.43]]){add(stand,boxG(.105,.018,.095),o,x,.009,z);const a=new T.Vector3(x,.025,z),b=new T.Vector3(0,.155,.245),leg=add(stand,cylG(.014,.019,a.distanceTo(b),10),d);leg.position.copy(a).lerp(b,.5);leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());}
 const base=new T.Vector3(0,.155,.245),top=new T.Vector3(0,.62,0),column=add(stand,cylG(.042,.042,base.distanceTo(top),14),o);column.position.copy(base).lerp(top,.5);column.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.sub(base).normalize());
 add(stand,boxG(.2,.49,.15),o,.43,.245,-.16).name='ua571-battery';
 const h=group(g,0,.62,0);h.name='head';add(h,boxG(.28,.038,.28),o,0,.019,0);add(h,boxG(.43,.34,.45),o,-.02,.315,-.04);add(h,boxG(.2,.08,.2),d,-.10,.25,-.35);add(h,cylG(.1175,.1175,.112,20),o,.255,.315,.02,Math.PI/2);
 add(h,cylG(.022,.022,.44,16),d,-.105,.37,.32,Math.PI/2);add(h,boxG(.06,.06,.006),d,-.105,.37,.54);add(h,boxG(.13,.08,.14),d,.075,.652,.02);add(h,ballG(.07,16,10),lens(),.02,.597,.04);add(h,boxG(.06,.035,.01),lens(),.02,.597,.11);
 const barrelPivot=group(h,-.105,.37,.1),muzzle=group(h,-.105,.37,.54),sensor=group(h,.02,.597,.115);g.userData={head:h,barrelPivot,muzzle,sensor,shapeStatus:'APPROXIMATE_FALLBACK',envelopeSourceSha256:'7d618cccbf30ff2b094e921f52d1e9538d9bf6950653615e27c0990565372cf1'};return g;
}
export function buildLoader(){if(machineReady('p5000'))return buildMachine('p5000');const g=new T.Group(),y=mat('p5',0xb78a22,{rough:.6,metal:.35}),d=mat('p5d',0x24262a,{rough:.5,metal:.6});for(const s of [-1,1]){add(g,plateG(.32,.2,.75,.2),y,s*.5,.12,.08);add(g,plateG(.24,.75,.3,.2),y,s*.5,.6,0,.1);add(g,plateG(.28,.75,.34,.2),y,s*.48,1.3,-.06,-.12);const a=group(g,s*.85,2.05,0);a.name=s>0?'arm_l':'arm_r';add(a,plateG(.3,.42,.42,.3),y);add(a,plateG(.24,.26,.95,.2),y,s*.05,-.2,.45);add(a,cylG(.05,.05,.8,10),d,s*.05,.02,.45,Math.PI/2);add(a,boxG(.12,.5,.3),d,-s*.02,-.2,1.05);add(a,boxG(.12,.5,.3),d,s*.2,-.2,1.05);}add(g,plateG(1.1,.7,.4,.25),y,0,2.05,-.38);add(g,plateG(.8,.3,.4,.25),y,0,1.55,-.2);for(const s of [-1,1])add(g,cylG(.035,.035,1,8),d,s*.36,2.35,.05,0,0,0);add(g,boxG(.76,.06,.5),d,0,2.85,.02);const b=add(g,cylG(.07,.07,.1,10),mat('beacon',0x331a00,{emissive:0xffa020,glow:2}),.25,2.93,-.1);b.name='beacon';return g;}

// Rest pivots are read from the shipped model. Gait values are project animation parameters, not film measurements.
function loaderRig(g){
 const parts=new Map(g.children.map(part=>[part.name,{part,at:part.position.clone(),q:part.quaternion.clone()}])),legs=[],links=[];
 for(const side of ['l','r']){
  const [hip,knee,ankle]=['thigh_','shin_','foot_'].map(n=>parts.get(n+side));if(!hip||!knee||!ankle)continue;
  const a=knee.at.clone().sub(hip.at),b=ankle.at.clone().sub(knee.at),axis=ankle.at.clone().sub(hip.at).normalize(),pole=a.clone().addScaledVector(axis,-a.dot(axis));if(pole.lengthSq()<1e-8)pole.set(0,0,1);pole.normalize();
  legs.push({hip,knee,ankle,a,b,la:a.length(),lb:b.length(),pole,side});
  for(const [name,parentA,parentB] of [['knee',hip,knee],['ankle_inner',knee,ankle],['ankle_outer',knee,ankle]]){
   const barrel=parts.get((name==='knee'?'knee_barrel_':'ankle_barrel_'+name.slice(6)+'_')+side),piston=parts.get((name==='knee'?'knee_piston_':'ankle_piston_'+name.slice(6)+'_')+side);if(!barrel||!piston)continue;
   const d=piston.at.clone().sub(barrel.at),length=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.clone().normalize()),inv=q.clone().invert();
   for(const p of [barrel,piston]){for(const child of p.part.children)child.applyQuaternion(inv);p.part.quaternion.copy(q);}
   const join=name==='knee'?barrel.at.clone().lerp(piston.at,.5):new T.Vector3(barrel.at.x,.357766,-.008726),reach=join.distanceTo(barrel.at),stroke=join.distanceTo(piston.at);
   links.push({barrel,piston,parentA,parentB,length,reach,stroke,a:barrel.at.clone().sub(parentA.at),b:piston.at.clone().sub(parentB.at)});
  }
 }
 const anchors=['grip_l','grip_r','bootrest_l','bootrest_r'].map(name=>{const p=parts.get(name),parent=parts.get(name.startsWith('grip')?'body':'shin_'+name.at(-1));return p&&parent?{...p,parent,offset:p.at.clone().sub(parent.at)}:null;}).filter(Boolean);
 return {parts,legs,links,anchors,phase:0,blend:0,arms:['arm_l','arm_r'].map(name=>{const part=g.getObjectByName(name);return part?{part,rest:part.rotation.clone()}:null;})};
}
export function animateLoader(g,dt,{speed=0,distance=null,velocity=null,punchAge=Infinity,grapple=false}={}){
 const rig=g.userData.loaderRig??=loaderRig(g),moving=speed>.02?1:0;rig.blend+=((moving?1:0)-rig.blend)*Math.min(1,Math.max(0,dt)*9);if(rig.blend<1e-5)rig.blend=0;
 rig.phase+=(distance===null?Math.max(0,dt)*Math.max(0,speed):Math.max(0,distance))/.9*Math.PI*2;
 const stroke=punchAge>=0&&punchAge<.8?Math.sin(punchAge/.8*Math.PI):0,grip=grapple?1:stroke;
 rig.arms.forEach((a,i)=>{if(!a)return;a.part.rotation.copy(a.rest);a.part.rotation.x-=grip*.45+Math.sin(rig.phase+i*Math.PI)*Math.min(.035,Math.max(0,speed)*.012);a.part.rotation.y+=(i?-1:1)*grip*.1;});
 if(!rig.legs.length)return;
 const drop=rig.blend*.07,walk=new T.Vector3(velocity?.[0]??0,0,velocity?.[1]??1);if(walk.lengthSq()<1e-8)walk.set(0,0,1);walk.normalize();
 for(const name of ['body','beacon','arm_l','arm_r']){const p=rig.parts.get(name);if(p)p.part.position.copy(p.at).y-=drop;}
 for(const [i,l] of rig.legs.entries()){
  if(!rig.blend){for(const p of [l.hip,l.knee,l.ankle]){p.part.position.copy(p.at);p.part.quaternion.copy(p.q);}continue;}
  const phase=((rig.phase/(Math.PI*2)+i*.5)%1+1)%1,stance=phase<.6,u=stance?phase/.6:(phase-.6)/.4,travel=stance?.27-.54*u:-.27+.54*u*u*(3-2*u),lift=stance?0:Math.sin(u*Math.PI)*.085;
  const a=l.hip.at.clone();a.y-=drop;const end=l.ankle.at.clone().addScaledVector(walk,travel*rig.blend);end.y+=lift*rig.blend;
  const d=end.clone().sub(a),distance=Math.min(l.la+l.lb-.0001,d.length());d.normalize();const c=(l.la*l.la+distance*distance-l.lb*l.lb)/(2*l.la*distance),pole=l.pole.clone().addScaledVector(d,-l.pole.dot(d)).normalize(),k=a.clone().addScaledVector(d,l.la*c).addScaledVector(pole,l.la*Math.sqrt(Math.max(0,1-c*c)));
  l.hip.part.position.copy(a);l.hip.part.quaternion.setFromUnitVectors(l.a.clone().normalize(),k.clone().sub(a).normalize()).multiply(l.hip.q);
  l.knee.part.position.copy(k);l.knee.part.quaternion.setFromUnitVectors(l.b.clone().normalize(),end.clone().sub(k).normalize()).multiply(l.knee.q);l.ankle.part.position.copy(end);l.ankle.part.quaternion.copy(l.ankle.q);
 }
 for(const l of rig.links){const a=l.a.clone().applyQuaternion(l.parentA.part.quaternion).add(l.parentA.part.position),b=l.b.clone().applyQuaternion(l.parentB.part.quaternion).add(l.parentB.part.position),d=b.clone().sub(a),length=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.normalize());
  l.barrel.part.position.copy(a);l.barrel.part.quaternion.copy(q);l.piston.part.position.copy(b);l.piston.part.quaternion.copy(q);l.piston.part.scale.z=Math.max(.1,(length-l.reach)/l.stroke);
 }
 for(const a of rig.anchors)a.part.position.copy(a.offset).applyQuaternion(a.parent.part.quaternion).add(a.parent.part.position);
}

// The existing marine body operates the controls; archive character identity is unchanged.
export function animateLoaderPilot(h,g,dt,{pitch=0}={}){
 animateHuman(h,dt,{});const F=h.fit??FIT,rig=g.userData.loaderRig,foot=(side)=>g.getObjectByName('bootrest_'+side)?.position??new T.Vector3(side==='l'?.24:-.24,.6697,.160558),grip=side=>g.getObjectByName('grip_'+side)?.position??new T.Vector3(side==='l'?.31:-.31,2.076789,.471204);
 h.root.position.set(0,.6697,.13);h.pelvis.position.set(0,F.py-.045-(rig?.blend??0)*.05,0);h.pelvis.rotation.set(0,0,0);h.chest.position.set(0,h.pelvis.position.y+F.chest,0);h.chest.rotation.set(0,0,0);h.head.rotation.set(-pitch*.7,0,0);if(h.model)settle(h,0,false,false);
 h.legs.forEach((l,i)=>{const s=i?1:-1,target=foot(i?'l':'r').clone().sub(h.root.position);target.y+=F.ankle;const hip=h.model?new T.Vector3(s*F.hip.x,F.hip.y,F.hip.z).add(h.pelvis.position):new T.Vector3(s*.092,h.pelvis.position.y-.03,0);reach(l,hip,target,new T.Vector3(s*.1,0,1));const ft=l.b.userData.foot;ft.quaternion.copy(l.b.quaternion).invert();});
 h.arms.forEach((a,i)=>{const s=i?1:-1,from=h.model?new T.Vector3(s*F.sh.x,F.sh.y,F.sh.z).add(h.chest.position):new T.Vector3(s*.174,h.chest.position.y+.372,0),target=grip(i?'l':'r').clone().sub(h.root.position);if(h.model)hold(h,i,target,new T.Quaternion(),from,new T.Vector3(s*.8,-.4,-.2),'vertical');else reach(a,from,target,new T.Vector3(s*.4,-.2,0));});
 if(h.model){h.pose({grip:1,trigger:0});drape(h);}else h.head.position.set(0,h.chest.position.y+F.head[0],F.head[1]);g.updateWorldMatrix(true,true);
 h.loaderEye??=new T.Vector3();return h.loaderEye.copy(h.eyeOffset??new T.Vector3(0,.1055,.067)).applyMatrix4(h.head.matrixWorld);
}
