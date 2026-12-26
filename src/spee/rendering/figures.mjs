// V192 — Articulated figures, held weapons and vehicles built from primitives. Limbs are solved from hand and foot targets,
// so feet stay planted and both hands stay on the weapon. Forward is +Z, the figure's right side is -X.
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
export function mat(name,color,{rough=.75,metal=.1,map=null,emissive=0,glow=0,opacity=1}={}){
 const k=name+color+rough+metal+glow+opacity;let m=mats.get(k);if(!m){m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,map,emissive,emissiveIntensity:glow,transparent:opacity<1,opacity});mats.set(k,m);}return m;}
let camo=null;
function camoMap(){
 if(camo||typeof document==='undefined')return camo;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#6d6a4c';x.fillRect(0,0,128,128);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(const [col,n] of [['#4b5237',26],['#3a3527',16],['#8a8460',12]]){x.fillStyle=col;for(let i=0;i<n;i++){x.beginPath();x.ellipse(r()*128,r()*128,5+r()*13,3+r()*7,r()*3,0,7);x.fill();}}
 camo=new T.CanvasTexture(c);camo.colorSpace=T.SRGBColorSpace;camo.wrapS=camo.wrapT=T.RepeatWrapping;return camo;}
const add=(parent,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};

const vA=()=>new T.Vector3();
let _x,_y,_z,_m,_d,_k,_p,_q;
function tmp(){if(!_x){_x=vA();_y=vA();_z=vA();_m=new T.Matrix4();_d=vA();_k=vA();_p=vA();_q=vA();}}
// Point a segment (its length runs down -Y) from a to b, keeping its front toward the pole.
function aim(seg,a,b,pole){_y.copy(a).sub(b).normalize();_z.copy(pole).addScaledVector(_y,-pole.dot(_y));if(_z.lengthSq()<1e-6)_z.set(0,0,1);_z.normalize();_x.crossVectors(_y,_z);_m.makeBasis(_x,_y,_z);seg.quaternion.setFromRotationMatrix(_m);seg.position.copy(a);}
// Two-bone reach. The joint bends toward the pole; an unreachable target straightens the limb without stretching it.
function reach(limb,root,target,pole){tmp();const {a,b,la,lb}=limb;_d.copy(target).sub(root);const L=Math.min(la+lb-.004,Math.max(.05,_d.length()));_d.normalize();const c=(la*la+L*L-lb*lb)/(2*la*L),h=la*Math.sqrt(Math.max(0,1-c*c));
 _p.copy(pole).addScaledVector(_d,-pole.dot(_d)).normalize();_k.copy(root).addScaledVector(_d,la*c).addScaledVector(_p,h);_q.copy(root).addScaledVector(_d,L);aim(a,root,_k,_p);const e=limb.end??(limb.end=vA());e.copy(_q);aim(b,_k,_q,_p);return e;}

// --- Weapons: origin at the pistol grip, muzzle toward +Z ------------------------------------------------------------
const WEAPONS={
 m41a_pulse_rifle(g){const olive=mat('m41',0x4b5140,{rough:.62,metal:.35}),black=mat('gun',0x15171a,{rough:.45,metal:.6});
  add(g,plateG(.066,.12,.5,.12),olive,0,.055,.2);add(g,boxG(.05,.035,.42),black,0,.135,.18);add(g,cylG(.032,.032,.3,14),olive,0,.045,.56,Math.PI/2);for(let i=0;i<5;i++)add(g,cylG(.034,.034,.012,14),black,0,.045,.47+i*.045,Math.PI/2);
  add(g,cylG(.011,.013,.2,10),black,0,.075,.72,Math.PI/2);add(g,cylG(.02,.02,.24,12),black,0,-.005,.5,Math.PI/2);add(g,boxG(.034,.1,.05),black,0,-.05,0,-.25);add(g,boxG(.036,.15,.07),black,0,-.06,.2,.08);add(g,plateG(.045,.1,.17,.15),black,0,.05,-.13);add(g,boxG(.045,.13,.02),black,0,.04,-.22);
  const led=add(g,boxG(.004,.026,.05),mat('led',0x220000,{emissive:0xff2a12,glow:1.6}),.036,.085,.03);led.name='led';g.userData={fore:[0,-.03,.45],muzzle:[0,.075,.84],butt:[0,.05,-.22]};},
 m56_smartgun(g){const b=mat('gun',0x17191c,{rough:.42,metal:.65}),o=mat('sg',0x3d4238,{metal:.4});add(g,plateG(.1,.14,.52,.1),b,0,.06,.24);add(g,cylG(.028,.032,.62,12),b,0,.08,.78,Math.PI/2);add(g,cylG(.04,.04,.1,12),o,0,.08,1.06,Math.PI/2);add(g,boxG(.17,.15,.17),o,.1,.02,.2);add(g,boxG(.03,.12,.04),b,0,-.05,0);add(g,boxG(.03,.14,.04),b,-.02,.17,.42);g.userData={fore:[-.02,.22,.42],muzzle:[0,.08,1.12],butt:[0,.05,-.05],hip:true};},
 m37a2_shotgun(g){const b=mat('gun',0x15171a,{rough:.45,metal:.6});add(g,boxG(.045,.075,.26),b,0,.05,.1);add(g,cylG(.014,.014,.52,10),b,0,.075,.46,Math.PI/2);add(g,cylG(.015,.015,.44,10),b,0,.04,.42,Math.PI/2);add(g,plateG(.05,.055,.17,.2),mat('wood',0x3b2a1c),0,.036,.42);add(g,boxG(.034,.1,.05),b,0,-.04,0,-.3);g.userData={fore:[0,.01,.42],muzzle:[0,.075,.74],butt:[0,.03,-.1]};},
 m240_incinerator(g){const b=mat('gun',0x17191c,{metal:.6,rough:.45}),o=mat('m41',0x4b5140,{rough:.62,metal:.35});add(g,boxG(.06,.1,.36),o,0,.05,.12);add(g,cylG(.018,.018,.5,10),b,0,.07,.52,Math.PI/2);add(g,cylG(.036,.026,.08,12),b,0,.07,.8,Math.PI/2);add(g,cylG(.05,.05,.24,14),o,0,-.05,.26,Math.PI/2);add(g,boxG(.034,.1,.05),b,0,-.05,0,-.25);add(g,boxG(.045,.09,.16),b,0,.04,-.12);g.userData={fore:[0,-.02,.42],muzzle:[0,.07,.86],butt:[0,.04,-.2]};},
 m4a3_service_pistol(g){const b=mat('gun',0x17191c,{metal:.6,rough:.4});add(g,boxG(.028,.036,.19),b,0,.06,.07);add(g,boxG(.026,.026,.15),b,0,.035,.06);add(g,boxG(.028,.11,.045),b,0,-.02,0,-.2);g.userData={fore:[.02,-.03,.02],muzzle:[0,.06,.17],butt:[0,0,0],pistol:true};}
};
export function buildWeapon(id){const g=new T.Group();(WEAPONS[id]??WEAPONS.m41a_pulse_rifle)(g);if(id==='m41a_pulse_rifle')g.scale.setScalar(.86);g.name=id;return g;}

// --- People ------------------------------------------------------------------------------------------------------------
export const SKIN=Object.freeze([0xe8c4a4,0xc99773,0x9a6b4a,0x6a4530,0x4a3024]);
export const HAIR=Object.freeze([0x15110f,0x3a2718,0x6b4a2a,0xa9834e,0x7a7570,0x7c3a1e]);
const OUTFITS={marine:{top:'camo',legs:'camo',armor:0x5b6049,helmet:true,boots:0x1b1a18,weapon:'m41a_pulse_rifle'},merc:{top:0x23272b,legs:0x1d2023,armor:0x2f353a,helmet:'dark',boots:0x111214,weapon:'m41a_pulse_rifle'},pirate:{top:0x5a4636,legs:0x343230,boots:0x201a16,vest:0x4a3b2c,weapon:'m37a2_shotgun'},
 officer:{top:0x4c5243,legs:0x3f4438,boots:0x1b1a18,tabs:true},pilot:{top:0x5e6350,legs:0x5e6350,boots:0x1b1a18,harness:true},doctor:{top:0xb9bdb6,legs:0x4d565a,boots:0x2a2a2a,coat:0xb9bdb6},tech:{top:0x7a5a34,legs:0x4b4a45,boots:0x231f1b,harness:true},synth:{top:0x39444c,legs:0x2c343a,boots:0x1b1d1f},civil:{top:0x6e5b48,legs:0x3b4048,boots:0x2a211b,jacket:true},
 joe:{top:0x7d7a6c,legs:0x7d7a6c,boots:0x37352f,joe:true},yautja:{top:0x5d5638,legs:0x5d5638,boots:0x3a362b,yautja:true}};
export function buildHuman({outfit='marine',skin=1,hair=1,scale=1,weapon,seed=0,bald=false,helmet}={}){
 const o=OUTFITS[outfit]??OUTFITS.civil,root=new T.Group(),cloth=c=>c==='camo'?mat('camo',0xffffff,{map:camoMap(),rough:.92}):mat('cloth',c,{rough:.92,metal:0});
 const top=cloth(o.top),legs=cloth(o.legs),boot=mat('boot',o.boots,{rough:.6}),sk=o.joe?mat('joe',0xd9cfc0,{rough:.38}):o.yautja?mat('yt',0x8a7d4c,{rough:.55}):mat('skin',SKIN[skin%5],{rough:.62}),armor=o.armor?mat('armor',o.armor,{rough:.6,metal:.2}):null,web=mat('web',0x3b3a2c,{rough:.95});
 const body=group(root),pelvis=group(body,0,.95,0),chest=group(body,0,1.08,0),head=group(body,0,1.52,0);
 add(pelvis,ballG(.16,16,12),legs,0,0,-.005).scale.set(1.04,.82,.72);const belt=add(pelvis,cylG(.155,.158,.045,20),web,0,.095,0);belt.scale.z=.7;
 // Trunk tapers from shoulders to waist: chest, ribs, belly.
 add(chest,ballG(.17,18,14),top,0,.29,0).scale.set(1.08,1,.68);add(chest,ballG(.15,16,12),top,0,.13,.004).scale.set(1.02,1.15,.7);add(chest,ballG(.14,16,12),top,0,-.02,.002).scale.set(1.04,1,.72);for(const s of [-1,1]){add(chest,capG(.045,.13),top,s*.1,.395,0,0,0,s*1.18);add(chest,ballG(.066,12,10),top,s*.185,.345,0);}add(chest,cylG(.055,.068,.12,12),sk,0,.455,.006);
 if(armor){add(chest,plateG(.37,.3,.27,.5),armor,0,.27,.004);add(chest,plateG(.31,.13,.24,.5),armor,0,.075,.008);for(const s of [-1,1]){add(chest,boxG(.055,.14,.02),web,s*.12,.36,.135);add(chest,plateG(.09,.1,.05,.2),web,s*.1,.1,.135);}
  add(chest,plateG(.3,.34,.13,.25),web,0,.26,-.19);if(outfit==='marine'){const l=group(chest,-.2,.46,.02);add(l,boxG(.05,.05,.09),armor);add(l,cylG(.02,.02,.012,10),mat('lamp',0xffffff,{emissive:0xeaf4ff,glow:2.2}),0,0,.05,Math.PI/2);}}
 if(o.vest){const w=add(chest,cylG(.175,.165,.36,20),mat('vest',o.vest,{rough:.95}),0,.2,0);w.scale.z=.76;};
 if(o.jacket||o.coat){const j=mat('jk',o.coat??[0x54606a,0x6e5b48,0x4e5a43,0x7a4e3b][seed%4],{rough:.95});{add(chest,ballG(.185,18,14),j,0,.27,0).scale.set(1.08,1.02,.74);const w=add(chest,cylG(.178,.17,.27,20),j,0,.08,0);w.scale.z=.72;add(chest,boxG(.012,.36,.01),web,0,.17,.134);for(const s of [-1,1]){add(chest,capG(.05,.12),j,s*.1,.385,-.005,0,0,s*1.18);add(chest,plateG(.045,.1,.03,.3),j,s*.045,.4,.09,-.5,0,s*-.4);}};if(o.coat){const w=add(pelvis,cylG(.165,.21,.46,20,true),j,0,-.13,0);w.scale.z=.74;};}
 if(o.harness){add(chest,boxG(.035,.42,.24),web,.1,.25,.006);add(chest,boxG(.035,.42,.24),web,-.1,.25,.006);add(pelvis,plateG(.1,.13,.07,.2),web,.17,-.02,.05);}
 if(o.tabs)for(const s of [-1,1])add(chest,boxG(.03,.03,.006),mat('tab',0xc9b26a,{metal:.7,rough:.35}),s*.06,.42,.118);
 // Head: skull, jaw, nose, brow, ears, eyes. 0.23 m tall for a 1.80 m body.
 const f=group(head,0,.1,.012);add(f,ballG(.092,18,14),sk,0,.045,-.012).scale.set(.86,1.08,1.04);add(f,plateG(.118,.11,.12,.55),sk,0,-.045,.018);add(f,boxG(.02,.04,.03),sk,0,0,.098,-.25);add(f,boxG(.11,.015,.02),sk,0,.038,.078);
 for(const s of [-1,1]){add(f,ballG(.013,8,8),mat('eye',o.joe?0xffffff:0xe9e6df,o.joe?{emissive:0xf3efe2,glow:1.4}:{rough:.3}),s*.034,.018,.079);if(!o.joe)add(f,ballG(.0065,6,6),mat('iris',0x20160f,{rough:.2}),s*.034,.018,.0905);add(f,plateG(.014,.045,.03,.5),sk,s*.081,.005,-.005);}
 add(f,boxG(.045,.006,.01),mat('lip',o.joe?0xb9aa98:0x7a4a3c),0,-.055,.08);
 const wearsHelmet=helmet??o.helmet;
 if(!wearsHelmet&&!o.joe&&!o.yautja&&!bald){const h=mat('hair',HAIR[hair%6],{rough:.95});const c=add(f,ballG(.098,16,10),h,0,.062,-.026);c.scale.set(.9,.98,1.02);const cut=add(f,plateG(.15,.03,.05,.4),h,0,.115,.052,-.4);cut.scale.x=.9;if(seed%3===1)add(f,ballG(.045,10,8),h,0,.05,-.12);if(seed%3===2)add(f,plateG(.15,.16,.07,.4),h,0,-.02,-.075);}
 if(wearsHelmet){const h=wearsHelmet==='dark'?mat('hd',0x24282c,{rough:.5,metal:.3}):mat('camo',0xffffff,{map:camoMap(),rough:.92});const c=add(f,G('helm',()=>new T.SphereGeometry(.128,20,12,0,Math.PI*2,0,Math.PI*.56)),h,0,.048,-.012);c.scale.set(.96,1.02,1.12);
  add(f,plateG(.21,.02,.07,.3),h,0,.052,.115,.22);for(const s of [-1,1])add(f,plateG(.02,.085,.09,.3),h,s*.112,-.01,-.01);add(f,boxG(.012,.11,.014),web,.082,-.06,.045,.3);
  if(outfit==='marine'){add(f,cylG(.007,.007,.09,8),mat('gun',0x15171a,{rough:.45,metal:.6}),.128,.06,.05,0,0,.2);add(f,boxG(.03,.03,.06),mat('gun',0x15171a,{rough:.45,metal:.6}),.13,.11,.06);}
  if(wearsHelmet==='dark')add(f,plateG(.17,.075,.05,.4),mat('visor',0x0c1216,{rough:.12,metal:.7}),0,.012,.09);}
 if(o.yautja){const mk=mat('mask',0x8d8f8c,{rough:.35,metal:.8});add(f,plateG(.19,.24,.16,.5),mk,0,.01,.05);for(const s of [-1,1])add(f,boxG(.045,.014,.02),mat('mv',0x1a0a02,{emissive:0xffb347,glow:.8}),s*.045,.03,.132,0,0,s*.2);const dr=mat('dr',0x17120e,{rough:.7});for(let i=0;i<11;i++){const a=(i/10-.5)*3.6;add(f,capG(.013,.28),dr,Math.sin(a)*.115,-.09,-.02-Math.cos(a)*.1,.25,0,Math.sin(a)*.25);}add(chest,plateG(.16,.1,.24,.3),mk,.22,.45,-.02);}
 const limb=(r0,r1,r2,la,lb,m1,m2,end)=>{const a=group(body),b=group(body);const u=add(a,G(`u${r0}${r1}${la}`,()=>{const g=new T.CapsuleGeometry(1,la,5,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=Math.min(1,Math.max(0,.5-y/la)),r=r0+(r1-r0)*t;p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);const ex=Math.abs(y)-la/2;if(ex>0)p.setY(i,Math.sign(y)*(la/2+ex*r));}g.computeVertexNormals();return g;}),m1,0,-la/2,0);
  add(b,G(`u${r1}${r2}${lb}`,()=>{const g=new T.CapsuleGeometry(1,lb,5,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=Math.min(1,Math.max(0,.5-y/lb)),r=r1*.94+(r2-r1*.94)*t+Math.sin(Math.min(1,t*1.9)*Math.PI)*.008;p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);const ex=Math.abs(y)-lb/2;if(ex>0)p.setY(i,Math.sign(y)*(lb/2+ex*r));}g.computeVertexNormals();return g;}),m2,0,-lb/2,0);end(a,b,u);return {a,b,la,lb};};
 const sleeve=o.joe?top:top,arms=[],leg=[];
 for(const s of [-1,1]){
  arms.push(limb(.054,.044,.033,.285,.255,sleeve,outfit==='marine'||o.yautja?sk:sleeve,(a,b)=>{if(armor)add(a,plateG(.14,.15,.15,.45),armor,s*.02,-.05,0);add(b,plateG(.055,.085,.032,.45),o.helmet?boot:sk,0,-.3,0);add(b,plateG(.046,.075,.026,.45),o.helmet?boot:sk,0,-.355,.012,-.45);add(b,capG(.011,.04,8),sk,-s*.03,-.31,.018,-.3,0,s*.4);if(outfit==='marine')add(b,cylG(.046,.04,.05,12),sleeve,0,-.03,0);}));
  leg.push(limb(.086,.062,.045,.425,.425,legs,legs,(a,b)=>{add(b,cylG(.056,.06,.17,12),boot,0,-.34,0);if(armor)add(b,plateG(.1,.23,.06,.35),armor,0,-.14,.045);if(armor)add(a,plateG(.13,.2,.13,.35),armor,s*.02,-.16,.02);const ft=group(b,0,-.425,0);ft.name='foot';add(ft,plateG(.095,.085,.27,.35),boot,0,-.035,.055);b.userData.foot=ft;}));
 }
 const wid=weapon===undefined?o.weapon:weapon,w=wid?buildWeapon(wid):null;if(w)body.add(w);
 root.scale.setScalar(scale);
 return {root,body,pelvis,chest,head,arms,legs:leg,weapon:w,kind:'human',phase:seed*1.7,seed,t:0,blend:0,fall:0,outfit};
}
const S1=()=>new T.Vector3(),V=[];const v=(i,x,y,z)=>{while(V.length<=i)V.push(S1());return V[i].set(x,y,z);};
// speed m/s, aim 0..1 weapon shouldered, pitch look angle, crouch, dead, sit
export function animateHuman(h,dt,{speed=0,aim=0,pitch=0,crouch=false,dead=false,sit=false,talk=false,float=false,hurt=false,back=false}={}){
 tmp();h.t+=dt;h.phase+=dt*(2.2+speed*1.55)*(speed>.15?1:0)*(back?-1:1);h.blend+=((speed>.15?1:0)-h.blend)*Math.min(1,dt*7);h.cr=(h.cr??0)+((crouch?1:0)-(h.cr??0))*Math.min(1,dt*7);h.aim=(h.aim??0)+(aim-(h.aim??0))*Math.min(1,dt*8);h.fall+=((dead?1:0)-h.fall)*Math.min(1,dt*(dead?4:6));
 const m=h.blend,run=Math.min(1,Math.max(0,(speed-2.6)/3)),st=(.17+.062*Math.min(6,speed))*m,ph=h.phase,sn=Math.sin(ph),breath=Math.sin(h.t*1.7+h.seed)*.004;
 const bob=-Math.abs(Math.cos(ph))*.022*m*(1+run),py=.94-h.cr*.3-(sit?.45:0)+bob-m*.018-run*.03,shift=Math.sin(h.t*.45+h.seed*2)*.018*(1-m),px=Math.cos(ph)*.014*m+shift,lean=run*.2+m*.04+h.cr*.24+h.aim*.05;
 h.pelvis.position.set(px,py,0);h.pelvis.rotation.set(lean*.3,sn*.11*m,Math.cos(ph)*.035*m+shift*1.4);
 h.chest.position.set(px*.8,py+.13,-.004);h.chest.rotation.set(lean,-sn*.13*m+h.aim*.32,-Math.cos(ph)*.03*m-shift);
 const cy=Math.cos(lean),sy=Math.sin(lean);h.head.position.set(px*.7,py+.13+.445*cy+breath,.445*sy+.004);h.head.rotation.set(-pitch*.75-lean*.15+(talk?Math.sin(h.t*5.2)*.035:0),Math.sin(h.t*.31+h.seed)*.16*(1-h.aim)*(1-m)+(talk?Math.sin(h.t*1.3)*.06:0),0);
 // Feet: the planted foot travels backward under the body, the other swings forward and lifts.
 h.legs.forEach((L,i)=>{const s=i?1:-1,p=ph+(i?Math.PI:0),c=Math.cos(p),lift=Math.max(0,-Math.sin(p)),stand=(1-m);
  const fx=s*(.095+.035*stand)+px*.2,fz=c*st*1.05+stand*(s*.05+(h.weapon?s*.09*h.aim:0)),fy=.085+lift*(.055+.13*run)*m;
  const root=v(0,px+s*.092,py-.03,0),tgt=sit?v(1,s*.13,.085,.42):v(1,fx,fy,fz-run*.05*m);if(float){tgt.set(s*.12,.18+Math.sin(h.t*.8+i)*.05,-.22-i*.08);}
  reach(L,root,tgt,v(2,s*(.12+stand*.1),.05,1));const ft=L.b.userData.foot;ft.rotation.set(0,0,0);
  // Boot stays flat when planted, toes down as it leaves the ground.
  const q=_quat();q.copy(L.b.quaternion).invert();ft.quaternion.copy(q).multiply(_quat2(lift*.55*m*(1+run)-(c>.8?.18*m:0),s*(.12+stand*.1)));});
 const shoulder=(s,i)=>{const p=v(i,-s*-.19*1,.385,0);p.x=s*.19;p.applyQuaternion(h.chest.quaternion);p.add(h.chest.position);return p;};
 if(h.weapon){
  const W=h.weapon,u=W.userData,a=h.aim,low=1-a,sway=sn*.012*m;let wx,wy,wz;
  // Low ready: muzzle down and across. Shouldered: butt in the right shoulder pocket, sights under the eyes.
  if(u.pistol){wx=-.02-.08*low;wy=h.head.position.y-.03-.42*low;wz=.44-.16*low+h.chest.position.z;}
  else if(u.hip){wx=-.2;wy=py+.2;wz=.2;}
  else{wx=-.135-.02*low;wy=h.head.position.y-.045-.27*low;wz=.27-.03*low+.445*sy*.6;}
  W.position.set(wx+sway,wy+bob*.4+breath,wz);W.rotation.set(-pitch*a+low*(u.hip?.12:.52),low*(u.pistol?.2:u.hip?.12:.62)+.03*a,0);
  W.updateMatrix();const grip=v(3,0,-.045,-.005).applyMatrix4(W.matrix),fore=v(4,...u.fore).applyMatrix4(W.matrix);
  // Wrists sit behind the palms, elbows low and out.
  const sr=shoulder(-1,5),sl=shoulder(1,6),wr=v(7,0,0,0).copy(grip).sub(sr).normalize().multiplyScalar(-.06).add(grip),wl=v(8,0,0,0).copy(fore).sub(sl).normalize().multiplyScalar(-.06).add(fore);
  reach(h.arms[0],sr,wr,v(9,-.55,-.9,-.35));reach(h.arms[1],sl,wl,v(9,.45,-1,-.1));
 }else h.arms.forEach((L,i)=>{const s=i?1:-1,p=ph+(i?0:Math.PI),sw=Math.cos(p),r=shoulder(s,5);let t;
  if(talk&&i===(Math.floor(h.t/3.4)%2))t=v(7,s*.21,r.y-.27+Math.sin(h.t*3.1)*.04,.27+Math.sin(h.t*2.3)*.03);
  else if(sit)t=v(7,s*.15,py+.13,.34);
  else if(float)t=v(7,s*.38,r.y-.28,.26);
  else if(h.outfit==='joe'&&h.aim>.3)t=v(7,s*.12,r.y-.06,.47);
  else t=v(7,s*(.255+.03*(1-m)),r.y-.5+run*.2*m+Math.abs(sw)*.03*m,.055+sw*(.13+run*.17)*m+run*.12*m);
  reach(L,r,t,v(9,s*.35,-.2,-1));});
 if(hurt)h.chest.rotation.x-=.12;
 h.body.rotation.x=-h.fall*1.5;h.body.position.y=h.fall*.14;h.body.position.z=h.fall*.4;
}
let _q1,_q2,_e;const _quat=()=>_q1??(_q1=new T.Quaternion());function _quat2(x,y){_q2??=new T.Quaternion();_e??=new T.Euler();return _q2.setFromEuler(_e.set(x,y,0,'YXZ'));}

// --- Xenomorph XX121 family ---------------------------------------------------------------------------------------------
const CASTES={drone:{h:1,dome:1,tubes:4,color:0x14181b,crest:0},warrior:{h:1.05,dome:.94,tubes:4,color:0x17191b,ridge:true,crest:0},runner:{h:.86,dome:.86,tubes:0,color:0x3a241a,quad:true,crest:0},praetorian:{h:1.42,dome:.9,tubes:4,color:0x121517,crest:.8},queen:{h:2.05,dome:.85,tubes:6,color:0x0d1215,crest:1.5,inner:true},neomorph:{h:.94,dome:.72,tubes:0,color:0xcfc4b6,pale:true,crest:0}};
export function buildXeno(kind='drone',seed=0){
 const c=CASTES[kind]??CASTES.drone,root=new T.Group(),body=group(root),shell=mat('xeno',c.color,{rough:c.pale?.42:.3,metal:c.pale?0:.42}),dark=mat('xd',c.pale?0xb5a797:0x090b0d,{rough:.36,metal:c.pale?0:.4}),bone=mat('xb',c.pale?0xe6ddd0:0x3b4042,{rough:.4,metal:.2});
 const hip=group(body),chest=group(body),head=group(body);
 add(hip,plateG(.2,.17,.24,.5),dark);for(const s of [-1,1])add(hip,capG(.028,.12),bone,s*.09,.02,.02,.4,0,s*.5);
 // Rib cage: a narrow core with separate curved ribs, spine and dorsal tubes.
 add(chest,plateG(.2,.42,.19,.5),dark,0,.02,0);for(let i=0;i<6;i++){const w=.125-Math.abs(i-2)*.012;const rb=add(chest,G('rib'+w,()=>new T.TorusGeometry(w,.013,6,16,Math.PI*1.25)),bone,0,.17-i*.058,.01,Math.PI/2+.25,0,-Math.PI*.125);rb.scale.z=1.2;}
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
 const seg=(r,l,m,parent)=>{const g=group(parent);add(g,capG(r,Math.max(.01,l-r)),m,0,-l/2,0);add(g,ballG(r*1.5,10,8),bone,0,0,0);return g;};
 const mk=(r1,r2,la,lb)=>({a:seg(r1,la,shell,body),b:seg(r2,lb,dark,body),la,lb});
 const arms=[],legs=[];
 for(const s of [-1,1]){const A=mk(.033,.026,.35,.36);for(let i=0;i<4;i++){const f=add(A.b,capG(.009,.1,6),bone,(i-1.5)*.022,-.42,.012,-.2,0,(i-1.5)*.12);add(f,G('claw',()=>new T.ConeGeometry(.009,.05,5)),dark,0,-.075,0,Math.PI);}arms.push(A);
  const B=mk(.052,.036,.44,.42);B.m=seg(.027,.26,shell,body);const ft=group(body);for(let i=0;i<3;i++)add(ft,capG(.014,.13,6),dark,(i-1)*.034,.012,.07,Math.PI/2-.1,0,(i-1)*-.25);B.f=ft;legs.push(B);}
 const inner=c.inner?[-1,1].map(()=>mk(.02,.016,.2,.22)):[];
 const tail=[];for(let i=0;i<13;i++){const r=.042*(1-i/15),g=group(body);add(g,plateG(r*2,r*2.1,.15,.4),i%2?dark:shell);add(g,plateG(.012,r*2.2,.06,.2),bone,0,r*1.5,0);tail.push(g);}add(tail[12],G('blade',()=>new T.ConeGeometry(.034,.24,4)),bone,0,0,-.17,-Math.PI/2).scale.z=.35;
 root.scale.setScalar(c.h);
 return {root,body,hip,chest,head,belly,neck,jaw,tongue,arms,legs,inner,tail,kind:'xeno',caste:kind,quad:Boolean(c.quad),phase:seed,seed,t:0,blend:0,fall:0,run:0,scale:c.h,tailPos:tail.map(()=>null)};
}
export function animateXeno(h,dt,{speed=0,attack=0,dead=false,hurt=false,alert=0}={}){
 tmp();h.t+=dt;speed/=h.scale;h.phase+=dt*(1.2+speed*1.75)*(speed>.1?1:0);h.blend+=((speed>.1?1:0)-h.blend)*Math.min(1,dt*7);h.run+=((h.quad||speed>3.4?1:0)-h.run)*Math.min(1,dt*4);h.fall+=((dead?1:0)-h.fall)*Math.min(1,dt*4);
 const m=h.blend,r=h.run,ph=h.phase,sn=Math.sin(ph),br=Math.sin(h.t*1.3+h.seed)*.008,st=(.2+.075*Math.min(6,speed))*m;
 // Walks half upright, runs with the trunk nearly level and the arms reaching for the floor.
 const py=.88-r*.2+Math.abs(Math.cos(ph))*.045*m-(1-m)*.06*(1-r)+br,lean=.5+r*.85-attack*.35,cl=.36;
 const hx=Math.cos(ph)*.02*m;h.hip.position.set(hx,py,-.06);h.hip.rotation.set(lean*.6,sn*.12*m,Math.cos(ph)*.05*m);
 const cz=-.06+Math.sin(lean)*cl,cy=py+Math.cos(lean)*cl;h.chest.position.set(hx*.6,cy,cz);h.chest.rotation.set(lean,-sn*.14*m,0);
 const nx=Math.sin(h.t*.6+h.seed)*.24*(1-m)*(1-attack),hz=cz+Math.sin(lean)*.27+.13,hy=cy+Math.cos(lean)*.27+.07;h.head.position.set(hx*.4,hy,hz);h.head.rotation.set(.06+r*.05-attack*.18+Math.sin(h.t*.9+h.seed)*.04,nx,Math.sin(h.t*.5)*.06*(1-m));
 h.belly.forEach((b,i)=>{const k=(i+.6)/4.4;b.position.set(hx*(1-k*.3),py+.03+(cy-py-.12)*k,-.06+(cz+.06-Math.sin(lean)*.12)*k-Math.sin(k*Math.PI)*.025);b.scale.set(1.15,.95,.95);});
 h.neck.forEach((b,i)=>{const k=(i+.5)/3,ax=cz+Math.sin(lean)*.25,ay=cy+Math.cos(lean)*.25;b.position.set(hx*.5,ay+(hy-ay)*k,ax+(hz-ax-.03)*k);});
 h.jaw.rotation.x=.1+attack*.6+Math.max(0,Math.sin(h.t*.8+h.seed)-.8)*.9+alert*.14;h.tongue.position.z=.09+attack*.11;
 h.legs.forEach((L,i)=>{const s=i?1:-1,p=ph+(i?Math.PI:0),c=Math.cos(p),lift=Math.max(0,-Math.sin(p)),fz=.03+c*st+(1-m)*s*.1,fy=lift*(.1+.1*r)*m;
  const toe=v(0,s*.15,fy,fz),ank=v(1,s*.145,fy+.2+lift*.05,fz-.14);reach(L,v(2,hx+s*.1,py-.02,-.05),ank,v(3,s*.35,.1,1));aim(L.m,L.end,toe,v(4,0,.2,1));L.f.position.copy(toe);L.f.position.y+=.012;L.f.rotation.set(lift*.6*m,s*.18,0);});
 h.arms.forEach((A,i)=>{const s=i?1:-1,p=ph+(i?0:Math.PI)+.5,c=Math.cos(p),lift=Math.max(0,-Math.sin(p)),rt=v(5,s*.165,.225,0).applyQuaternion(h.chest.quaternion).add(h.chest.position);
  const g=v(6,s*.24,.07+lift*.16,cz+.34+c*st*1.1),u=v(7,s*(.24+.04*Math.sin(h.t+i)),cy-.36+Math.sin(h.t*1.1+i*2)*.02,cz+.27+c*.1*m);u.lerp(g,r*m);
  if(attack>0){const k=Math.sin(Math.min(1,attack)*Math.PI),t=v(8,s*.16-s*k*.1,hy+.12-k*.32,hz+.34+k*.2);u.lerp(t,i===(h.seed%2)?1:.6);}
  reach(A,rt,u,v(9,s*.8,.35,-.5));});
 h.inner.forEach((A,i)=>{const s=i?1:-1,rt=v(5,s*.08,.02,.08).applyQuaternion(h.chest.quaternion).add(h.chest.position);reach(A,rt,v(6,s*.1,rt.y-.2+Math.sin(h.t*1.4+i)*.03,rt.z+.24),v(9,s,-.4,-.3));});
 // Tail: a chain that lags behind the hips and balances the head.
 let ox=hx,oy=py+.02,oz=-.16;const lift=.12+attack*.5+(1-r)*.06;h.tail.forEach((g,i)=>{const k=i/12,a=Math.sin(h.t*(1.6+speed*.5)-i*.42+h.seed)*(.05+.13*k),el=(lift-(k*(.32-r*.18)))+Math.sin(h.t*1.1-i*.3)*.03+attack*k*.5,l=.135,nx2=ox+Math.sin(a)*l,ny=Math.max(.05,oy+Math.sin(el)*l*.7),nz=oz-Math.cos(a)*l;g.position.set((ox+nx2)/2,(oy+ny)/2,(oz+nz)/2);g.lookAt?.call;g.rotation.set(Math.atan2(oy-ny,-(nz-oz))*1,Math.atan2(ox-nx2,oz-nz),0,'YXZ');ox=nx2;oy=ny;oz=nz;});
 if(hurt)h.chest.rotation.x-=.2;
 h.body.rotation.z=h.fall*1.45;h.body.position.y=h.fall*.12;
}
export function buildFacehugger(seed=0){
 const root=new T.Group(),body=group(root),sk=mat('fh',0xb99a72,{rough:.5}),dk=mat('fh2',0x8b6d4c,{rough:.55});add(body,plateG(.13,.055,.17,.5),sk,0,.075,0);add(body,plateG(.05,.03,.16,.4),dk,0,.1,-.01);for(const s of [-1,1])add(body,ballG(.032,10,8),sk,s*.055,.07,-.09);
 const legs=[];for(let i=0;i<8;i++){const s=i%2?1:-1,k=Math.floor(i/2),a=group(body,s*.055,.08,.065-k*.045);add(a,capG(.01,.1,6),sk,s*.055,.02,0,0,0,-s*1.1);add(a,capG(.008,.11,6),dk,s*.13,-.015,0,0,0,s*.55);legs.push(a);}
 const tail=[];for(let i=0;i<9;i++)tail.push(add(body,capG(.013*(1-i/14),.045,6),sk));return {root,body,legs,tail,kind:'hugger',seed,t:0,phase:seed,fall:0};
}
export function animateFacehugger(h,dt,{speed=0,attack=0,dead=false}={}){h.t+=dt;h.phase+=dt*speed*5;h.fall+=((dead?1:0)-h.fall)*Math.min(1,dt*6);h.legs.forEach((l,i)=>{l.rotation.set(0,Math.sin(h.phase+i*1.9)*.4*(speed>.1?1:0),(dead?(i%2?1:-1)*.9:Math.sin(h.t*2+i)*.05));});let x=0,z=-.1;h.tail.forEach((s,i)=>{const a=Math.sin(h.t*3-i*.6)*.35;x+=Math.sin(a)*.05;z-=.05;s.position.set(x,.06+Math.sin(h.t*2-i*.4)*.012,z);s.rotation.set(Math.PI/2,0,-a);});h.body.position.y=attack*.7;h.body.rotation.z=h.fall*Math.PI;h.body.rotation.x=-attack*.7;if(dead)h.body.position.y=.12;}

// --- Vehicles --------------------------------------------------------------------------------------------------------------
const prism=(key,pts,depth)=>G(key,()=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1});g.translate(0,0,-depth/2);g.rotateY(-Math.PI/2);return g;});
// Nose toward +Z. Profile points are (length, height).
export function buildDropship(){
 const g=new T.Group(),h=mat('ud4',0x555c4d,{rough:.7,metal:.35}),d=mat('ud4d',0x2b2f2b,{rough:.6,metal:.45}),gl=mat('ud4g',0x0c1519,{rough:.08,metal:.8}),glow=mat('eng',0x221108,{emissive:0xff8a3c,glow:.7});
 add(g,prism('udh',[[-5.5,1.5],[-4.8,3.4],[2.2,3.6],[4.4,3.1],[6.6,2.1],[6.9,1.5],[5.4,1],[-4.4,.9]],2.5),h);add(g,prism('udc',[[2.3,3.5],[3.6,4],[4.5,3.8],[5.5,2.9],[4.6,2.9]],1.3),gl);
 for(const s of [-1,1]){add(g,prism('udn',[[-4.6,1.9],[-4.2,3.1],[.8,3.2],[1.7,2.6],[1.3,1.8]],1.15),h,s*2.25);add(g,cylG(.5,.42,.5,16),d,s*2.25,2.5,-4.7,Math.PI/2);add(g,cylG(.36,.36,.1,16),glow,s*2.25,2.5,-4.95,Math.PI/2);add(g,cylG(.48,.48,.3,16),d,s*2.25,2.45,1.65,Math.PI/2);
  add(g,boxG(2.1,.16,1.9),h,s*3.7,2.75,-1.4,0,0,s*-.12);add(g,plateG(.5,.42,2.2,.2),d,s*4.5,2.45,-1.2);for(let i=0;i<4;i++)add(g,cylG(.07,.07,.1,8),glow,s*4.5+(i%2-.5)*.2,2.45+(i>1?.1:-.1),-.06,Math.PI/2);
  add(g,prism('udb',[[-9.4,3.1],[-9.4,3.6],[-4.4,3.4],[-4.4,2.6]],.4),h,s*1.25);add(g,prism('udf',[[-9.7,3.5],[-10.1,5.3],[-9.1,5.3],[-7.9,3.5]],.12),h,s*1.25);for(const z of [-3,3.3]){add(g,cylG(.08,.08,1.1,8),d,s*1.15,.55,z);add(g,boxG(.42,.1,.7),d,s*1.15,.05,z);}}
 add(g,boxG(2.6,.12,1),h,0,5.2,-9.6);add(g,cylG(.09,.09,1.4,8),d,0,1.15,6.9,Math.PI/2);const ramp=add(g,boxG(2.2,.1,3.2),d,0,.55,-5.9,-.32);ramp.name='ramp';return g;
}
export function buildApc(){
 const g=new T.Group(),h=mat('m577',0x596049,{rough:.75,metal:.3}),d=mat('m577d',0x23261f,{rough:.8,metal:.3});
 add(g,prism('apc',[[-3.6,.75],[-3.6,1.95],[-2.9,2.25],[1.3,2.2],[3.7,1.3],[3.9,.8],[3,.55],[-3.1,.55]],2.5),h);add(g,boxG(2.72,.5,3),h,0,1.35,-.6);const wheels=[];
 for(const s of [-1,1])for(const z of [2.2,-2.3]){const w=group(g,s*1.32,.62,z);add(w,cylG(.62,.62,.5,20),mat('tyre',0x141414,{rough:.95}),0,0,0,0,0,Math.PI/2);add(w,cylG(.3,.3,.53,12),d,0,0,0,0,0,Math.PI/2);wheels.push(w);}
 const tr=group(g,0,2.3,-1.9);add(tr,plateG(1,.42,1.1,.25),h,0,.16,0);for(const s of [-1,1])add(tr,cylG(.05,.06,1.5,10),d,s*.17,.18,1.1,Math.PI/2);add(g,boxG(.9,.3,.05),mat('ud4g',0x0c1519,{rough:.08,metal:.8}),0,1.72,2.62,-.55);
 for(const s of [-1,1])add(g,cylG(.1,.1,.06,12),mat('lamp',0xffffff,{emissive:0xeaf4ff,glow:2.2}),s*.9,1.05,3.82,Math.PI/2);g.userData={wheels,turret:tr};return g;
}
export function buildSentry(){const g=new T.Group(),d=mat('gun',0x17191c,{metal:.6,rough:.45}),o=mat('m41',0x4b5140,{rough:.62,metal:.35});for(let i=0;i<3;i++){const a=i*2.09;add(g,cylG(.02,.025,.75,8),d,Math.sin(a)*.24,.32,Math.cos(a)*.24,Math.cos(a)*-.65,0,Math.sin(a)*.65);}const h=group(g,0,.72,0);add(h,plateG(.2,.2,.42,.2),o);add(h,cylG(.022,.022,.55,10),d,0,.02,.42,Math.PI/2);add(h,boxG(.16,.16,.16),d,.17,-.02,0);add(h,boxG(.03,.03,.02),mat('led2',0x200,{emissive:0xff3a1a,glow:2}),0,.07,.22);g.userData={head:h};return g;}
export function buildLoader(){const g=new T.Group(),y=mat('p5',0xb78a22,{rough:.6,metal:.35}),d=mat('p5d',0x24262a,{rough:.5,metal:.6});for(const s of [-1,1]){add(g,plateG(.32,.2,.75,.2),y,s*.5,.12,.08);add(g,plateG(.24,.75,.3,.2),y,s*.5,.6,0,.1);add(g,plateG(.28,.75,.34,.2),y,s*.48,1.3,-.06,-.12);const a=group(g,s*.85,2.05,0);add(a,plateG(.3,.42,.42,.3),y);add(a,plateG(.24,.26,.95,.2),y,s*.05,-.2,.45);add(a,cylG(.05,.05,.8,10),d,s*.05,.02,.45,Math.PI/2);add(a,boxG(.12,.5,.3),d,-s*.02,-.2,1.05);add(a,boxG(.12,.5,.3),d,s*.2,-.2,1.05);}add(g,plateG(1.1,.7,.4,.25),y,0,2.05,-.38);add(g,plateG(.8,.3,.4,.25),y,0,1.55,-.2);for(const s of [-1,1])add(g,cylG(.035,.035,1,8),d,s*.36,2.35,.05,0,0,0);add(g,boxG(.76,.06,.5),d,0,2.85,.02);const b=add(g,cylG(.07,.07,.1,10),mat('beacon',0x331a00,{emissive:0xffa020,glow:2}),.25,2.93,-.1);b.name='beacon';return g;}
