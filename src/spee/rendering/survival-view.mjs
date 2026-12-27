// V218 — The hands on the wound: the limb comes up before the eyes, the dressing goes on turn by turn, and stays on whoever wears it.
import {mat,buildCareArms,buildCareLegs,figuresReady} from './figures.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k);
// An open cut under a running stain: irregular, darker where it pools.
const stainMap=T=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,dot=(a,b,q,o)=>{const g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,`rgba(74,8,5,${o})`);g.addColorStop(.7,`rgba(96,12,7,${o*.8})`);g.addColorStop(1,'rgba(96,12,7,0)');x.fillStyle=g;x.beginPath();x.arc(a,b,q,0,7);x.fill();};
 for(let i=0;i<70;i++){const a=r()*6.28,q=Math.sqrt(r())*62;dot(128+Math.cos(a)*q,120+Math.sin(a)*q*.7,6+r()*22,.75);}for(let i=0;i<9;i++){let a=80+r()*96,b=130;for(let k=0;k<26;k++){dot(a,b,5-k*.12,.7);a+=(r()-.5)*4;b+=3+r()*.8;}}x.strokeStyle='#1c0302';x.lineCap='round';for(let i=0;i<3;i++){x.lineWidth=5-i;x.beginPath();x.moveTo(74+i*20,96+i*13);x.quadraticCurveTo(120,112+i*12,178-i*8,104+i*16);x.stroke();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
export function careParts(T){
 const own=[],keep=o=>{own.push(o);return o;},memo=new Map(),G=(k,f)=>{if(!memo.has(k))memo.set(k,keep(f()));return memo.get(k);};
 const gauze=mat('svgauze',0xcfc8b4,{rough:.98,metal:0}),steel=mat('steel',0x8b9294,{rough:.34,metal:.8}),dark=mat('gund',0x1d2022,{rough:.5,metal:.6}),strap=mat('svstrap',0x23261f,{rough:.95,metal:0}),board=mat('svboard',0x4f7a8c,{rough:.7,metal:.05}),foam=mat('svfoam',0xd9e3dc,{rough:.55,metal:0}),blood=keep(new T.MeshStandardMaterial({map:keep(stainMap(T)),transparent:true,roughness:.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})),orange=mat('svorange',0xc4571c,{rough:.5,metal:.05});
 // A wrapped limb: a tube whose surface keeps the edges of every turn.
 const wrap=()=>G('wrap',()=>{const p=[];for(let i=0;i<=60;i++){const t=i/60,s=(t*7)%1;p.push(new T.Vector2(1+(i&&i<60?.05*(1-s):-.06)+Math.sin(t*3.14)*.05,t-.5));}return new T.LatheGeometry(p,36);});
 const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;};
 const cyl=(a,b,h,n=24)=>G(`c${a},${b},${h}`,()=>new T.CylinderGeometry(a,b,h,n)),box=(w,h,d)=>G(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d,1,1,1)),ball=()=>G('ball',()=>new T.SphereGeometry(1,16,12));
 const cap=(r,l)=>G(`k${r},${l}`,()=>new T.CapsuleGeometry(r,l,8,20));
 // One dressing around the Y axis of a limb of radius r. set(k) is how far the work has gone.
 function dressing(kind,r=.05,len=.13,gore=true){
  const g=new T.Group(),stain=add(g,G('patch',()=>new T.CylinderGeometry(1,1,1,20,1,true,-.9,1.8)),blood);stain.scale.set(r*1.03,len*.95,r*1.03);stain.visible=gore&&kind!=='injector';let set=()=>{};
  if(kind==='bandage'){const w=add(g,wrap(),gauze);set=k=>{w.visible=k>.05;w.scale.set(r*1.08,Math.max(.01,len*Math.min(1,k*1.05)),r*1.08);w.position.y=-len*(1-Math.min(1,k*1.05))*.5;stain.visible=gore&&k<.75;};}
  else if(kind==='splint'){const bars=[0,1].map(i=>add(g,box(r*.62,len*1.7,.007),board,(i?1:-1)*r*1.12,0,0,0,Math.PI/2)),ties=[-.62,0,.62].map(y=>{const q=new T.Group();g.add(q);q.position.y=y*len;add(q,G('tie',()=>{const t=new T.CylinderGeometry(1,1,1,36,1,true);return t;}),strap).scale.set(r*1.2,.024,r*1.2);add(q,box(.026,.03,.012),steel,0,0,r*1.22);return q;});ties.forEach(q=>q.children[0].material.side=T.DoubleSide);set=k=>{const s=1-ease(clamp(k/.35,0,1));bars.forEach((b,i)=>{b.visible=k>.02;b.position.x=(i?1:-1)*(r*1.12+s*.12);});ties.forEach((q,i)=>q.visible=k>.42+i*.19);stain.visible=false;};}
  else if(kind==='gel'){const blobs=[...Array(22)].map((_,i)=>{const a=i*2.4,q=Math.sqrt(i/22),o=add(g,ball(),foam,Math.sin(a)*q*r*.75,Math.cos(a)*q*len*.38,0);o.position.z=Math.sqrt(Math.max(0,r*r-o.position.x**2))*.97;o.userData.s=.011+(i*7%5)*.0022;return o;});set=k=>blobs.forEach((o,i)=>{const q=clamp(k*24-i,0,1);o.visible=q>0;o.scale.set(o.userData.s*q*1.3,o.userData.s*q*1.3,o.userData.s*q*.7);});}
  else {const p=add(g,box(.026,.034,.003),gauze,0,0,r*1.0);set=k=>{p.visible=k>=1;};}
  set(1);return {g,set};
 }
 // What the working hand holds.
 function tool(kind){const g=new T.Group();let set=()=>{};
  if(kind==='bandage'){add(g,cyl(.024,.024,.062),gauze);add(g,cyl(.008,.008,.064),dark);for(const r of [.013,.019])add(g,G('ring'+r,()=>new T.TorusGeometry(r,.0009,6,32)),strap,0,.0312,0,Math.PI/2);}
  else if(kind==='splint'){add(g,box(.03,.1,.008),strap);add(g,box(.034,.03,.012),steel,0,.05,0);}
  else if(kind==='gel'){add(g,cyl(.019,.019,.1),foam);add(g,cyl(.0195,.0195,.034),orange,0,.012,0);add(g,cyl(.009,.016,.018),dark,0,.059,0);add(g,cyl(.0035,.0035,.03),dark,0,.07,.014,Math.PI/2);}
  else {add(g,cyl(.013,.013,.09),steel);add(g,cyl(.0136,.0136,.03),orange,0,-.012,0);add(g,cyl(.009,.013,.014),dark,0,-.052,0);const push=add(g,cyl(.008,.008,.03),dark,0,.056,0),lamp=add(g,box(.008,.018,.004),keep(new T.MeshStandardMaterial({color:0x080a08,emissive:0x4dff9a,emissiveIntensity:.1})),0,.026,.0125);set=k=>{push.position.y=.056-.016*clamp((k-.35)/.4,0,1);lamp.material.emissiveIntensity=k>.8?3:.1;};}
  return {g,set};}
 return {dressing,tool,add,cyl,box,cap,mats:{gauze,steel,dark,strap,board,foam,blood,orange},dispose(){for(const o of own)o.dispose?.();}};
}
export function createCareView(T,camera,{look=null,skin=1,sex='male'}={}){
 const rig=new T.Group();rig.rotation.y=Math.PI;rig.visible=false;camera.add(rig);const P=careParts(T),v=()=>new T.Vector3(),A=v(),B=v(),C=v(),D=v(),up=new T.Vector3(0,1,0),q=new T.Quaternion();
 let arms=null,legs=null,on=null,shown=0,last=0,tilt=0;const grab=new T.Group();rig.add(grab);
 // The harness strap the hand closes on when somebody is being pulled along.
 for(const s of [-1,1])P.add(grab,P.box(.034,.006,.3),P.mats.strap,s*.03,-.01,-.13,.12*s,s*.16,0);P.add(grab,P.cap(.013,.07),P.mats.strap,0,0,.015,0,0,Math.PI/2);for(const s of [-1,1])P.add(grab,P.box(.03,.02,.012),P.mats.steel,s*.045,-.004,-.02);
 const ready=()=>{if(!arms&&figuresReady()){arms=buildCareArms({look,skin,sex});legs=buildCareLegs({look,sex});rig.add(arms.root,legs.root);}return Boolean(arms);};
 return {rig,
  // 0..1: how much of the view the hands take. The weapon goes down by the same amount.
  update(dt,time,{care=null,drag=false,hide=false,gore=true,third=false}={}){
   const busy=(care||drag)&&!hide&&!third?1:0;shown+=(busy-shown)*Math.min(1,dt*(busy?9:7));if(shown<.02||!ready()){rig.visible=false;if(on){rig.remove(on.d.g,on.t.g);on=null;}return hide?0:shown;}
   rig.visible=true;const sink=(1-ease(shown))*.34;rig.position.set(0,-sink,0);
   if(care){const key=care.zone+care.kind;if(on?.key!==key){if(on)rig.remove(on.d.g,on.t.g);const jab=care.kind==='injector',leg=/leg/.test(care.zone),arm=/arm/.test(care.zone);on={key,jab,kind:care.kind,zone:care.zone,leg,arm,d:P.dressing(care.kind,leg||jab?care.kind==='splint'?.112:.099:arm?.05:.06,leg?.17:.12,gore),t:P.tool(care.kind)};rig.add(on.d.g,on.t.g);}last=clamp(care.t/care.need,0,1);}
   else if(!drag&&on===null){grab.visible=shown>.1&&!on;}
   grab.visible=drag;legs.root.visible=Boolean(on?.leg||on?.jab)&&!drag;tilt+=((drag?.16:on?.leg||on?.jab?.52:on?.arm?.19:on?.zone==='head'?0:.36)-tilt)*(shown<.1?1:Math.min(1,dt*8));rig.rotation.x=tilt;
   if(drag){if(on){rig.remove(on.d.g,on.t.g);on=null;}const w=Math.sin(time*5.4)*.012;arms.hand(1,.2,-.2+w,.36,'grip',[.3,-.36,-.04]);arms.hand(0,-.3,-.9,-.3,'grip');grab.position.set(.2,-.2+w,.36);grab.rotation.set(-.55,.25,0);return shown;}
   if(!on)return shown;
   const k=last,left=on.zone[0]==='l',s=left?1:-1,turnK=k*Math.PI*2*3.5;
   if(on.arm){
    // The hurt arm lies across the chest; the other works on it.
    const i=left?1:0;arms.hand(i,-s*.085,-.125+Math.sin(time*1.7)*.004,.40,'fist',[s*.26,-.36,.06],[s*.9,-.7,.2]);const e=arms.elbow(i,A),w=B.set(-s*.085,-.125,.40);C.copy(w).lerp(e,.42);D.copy(e).sub(w).normalize();
   }else if(on.leg||on.jab){legs.pose(left);legs.knee(left?1:0,A,B);C.copy(B).lerp(A,on.jab?.8:on.kind==='splint'?.56:.74);D.copy(A).sub(B).normalize();}
   else if(on.zone==='head'){C.set(-.215,.0,.25);D.set(0,1,0);}
   else {C.set(.03,-.235,.27);D.set(0,.9,.4).normalize();}
   on.d.g.position.copy(C);q.setFromUnitVectors(up,D);on.d.g.quaternion.copy(q);const body=on.arm||on.leg;
   // The face of the dressing looks back at the eyes.
   const back=v().set(0,0,0).sub(C).addScaledVector(D,C.dot(D)).normalize(),x=v().crossVectors(D,back).normalize();if(body)on.d.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,D,back));on.d.set(k);on.d.g.visible=Boolean(body);
   const r=on.leg||on.jab?.128:.085;let px=C.x,py=C.y,pz=C.z;
   if(on.kind==='bandage'&&body){const c=Math.cos(turnK),n=Math.sin(turnK),y=(k-.5)*(on.leg?.17:.12);px+=x.x*n*r+back.x*c*r+D.x*y;py+=x.y*n*r+back.y*c*r+D.y*y;pz+=x.z*n*r+back.z*c*r+D.z*y;}
   else {const push=on.kind==='injector'?.03*(1-clamp(k/.3,0,1)):on.kind==='gel'?.055:.02,wob=on.kind==='splint'?Math.sin(time*6)*.02:on.kind==='gel'?Math.sin(time*9)*.018:0;px+=back.x*((on.leg||on.jab?.1:r*.75)+push)+D.x*wob;py+=back.y*((on.leg||on.jab?.1:r*.75)+push)+D.y*wob;pz+=back.z*((on.leg||on.jab?.1:r*.75)+push)+D.z*wob;}
   const hand=on.leg?0:on.arm?(left?0:1):0,hs=hand?1:-1;arms.hand(hand,px+hs*.012,py-.012,pz-.02,'pinch',[hs*.24,-.36,.02],[hs*.8,-.8,-.1]);
   if(on.leg)arms.hand(1,C.x+.09,C.y+.02,C.z+.10,'grip',[.25,-.36,.02],[.9,-.6,0]);else if(on.zone==='head')arms.hand(1,.225,-.02,.24,'pinch');else if(!on.arm)arms.hand(1,.3,-.9,-.3,'grip');
   on.t.g.position.set(px,py,pz);on.t.set(k);if(on.kind==='injector'){on.t.g.quaternion.setFromUnitVectors(up,v().copy(back).multiplyScalar(.72).addScaledVector(D,.69).normalize());}else on.t.g.quaternion.copy(on.d.g.quaternion);on.t.g.visible=true;
   return shown;
  },
  dispose(){camera.remove(rig);P.dispose();}
 };
}
// Dressings already in place, worn by a whole figure: bands on the limbs of its skeleton.
export function wearDressings(T,parts,h,dressed={}){
 const sig=JSON.stringify(dressed);if(h.bands===sig)return;h.bands=sig;for(const o of h.bandList??[])o.parent?.remove(o);h.bandList=[];
 for(const [zone,kind] of Object.entries(dressed)){const left=zone[0]==='l',i=left?1:0,limb=/arm/.test(zone)?h.arms?.[i]?.b: /leg/.test(zone)?h.legs?.[i]?.a:null;if(!limb||kind==='injector')continue;const leg=/leg/.test(zone),d=parts.dressing(kind,leg?.101:.05,leg?.13:.11,false);d.g.position.y=leg?-.31:-.15;limb.add(d.g);h.bandList.push(d.g);}
}
