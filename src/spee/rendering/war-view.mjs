// V219 — Draws the war table: a cast relief of the March, a flag, a garrison and a gauge for each world, hulls on their roads, the pieces on the rim.
// Original models. THREE and the drawing helpers of the deck are lent by the caller.
import {WORLDS,ROUTES} from '../game/catalog.mjs';
import {CONTESTED,ORDER_PIECES,GARRISON_TOP} from '../game/front.mjs';
import {frontAt,pieceAt,orderOn,WAR_TOP} from '../game/war-table.mjs';
import {rng} from '../game/site.mjs';
export const POWER_COLOR=Object.freeze({uscm:0x6f8a3c,weyland_yutani:0xe0c050,seegson:0xd06a28,upp:0xb02a24,colonists:0x3f86b4});
export function buildWarTable(T,q,g,{add,grp,slab,cyl,mat,G,keep,glow,facts,fixtures,plate,sign}){
 const career=fixtures.find(f=>f.kind==='front')?.career??null,desk=fixtures.find(f=>f.kind==='front')?.desk??null;let S=null,squad=[],convoys=[],orders=new Set(),ties=null,next=0;
 const steel=mat('steel',0x8b9294,{rough:.34,metal:.8}),dark=mat('gund',0x1d2022,{rough:.5,metal:.6}),brass=mat('wtbrass',0x94763a,{rough:.52,metal:.8}),wood=mat('wtrim',0x33261c,{rough:.55,metal:.05}),bone=mat('wtbone',0xd8d3c2,{rough:.6,metal:.02}),
  tint=Object.fromEntries(Object.entries(POWER_COLOR).map(([k,c])=>[k,mat('wt'+k,c,{rough:.5,metal:.15})])),Y=WAR_TOP,loc=p=>new T.Vector3(p.x-q.x,p.y,p.z-q.z),W=2.92,D=1.72;
 // Body: a cast pedestal, a heavy bevelled top, a brass lip, a lower rim for the pieces.
 add(g,slab(2.3,.62,1.5,.04),mat('dvbody',0x59635f,{rough:.62,metal:.45}),0,.36,0);for(const x of [-1.16,1.16])for(const z of [-.76,.76])add(g,cyl(.05,.075,.86,20),dark,x,.43,z);for(let i=0;i<6;i++)add(g,slab(.28,.4,.02,.006),dark,-.95+i*.38,.38,-.755);
 add(g,slab(W,.09,2.24,.03),wood,0,.885,0);for(const s of [-1,1]){add(g,slab(W-.06,.045,.035,.01),brass,0,.945,s>0?1.07:-.8);add(g,slab(.035,.045,1.9,.01),brass,s*(W/2-.03),.945,.135);}
 // The ground of the map: dark cast metal, engraved grid, fine scratches.
 const c=document.createElement('canvas');c.width=1536;c.height=984;const x=c.getContext('2d'),r=rng('wartable');x.fillStyle='#1b2427';x.fillRect(0,0,1536,984);for(let i=0;i<3600;i++){x.fillStyle=`rgba(${r()<.5?'8,12,14':'86,106,110'},${.02+r()*.06})`;x.beginPath();x.ellipse(r()*1536,r()*984,4+r()*70,2+r()*18,r()*3,0,7);x.fill();}
 for(let i=0;i<340;i++){x.strokeStyle=`rgba(190,205,205,${r()*.08})`;x.lineWidth=.6;x.beginPath();const a=r()*1536,b=r()*984;x.moveTo(a,b);x.lineTo(a+(r()-.5)*160,b+(r()-.5)*60);x.stroke();}x.strokeStyle='rgba(150,176,172,.16)';x.lineWidth=1.4;for(let i=1;i<16;i++){x.beginPath();x.moveTo(i*96,0);x.lineTo(i*96,984);x.stroke();}for(let i=1;i<11;i++){x.beginPath();x.moveTo(0,i*96);x.lineTo(1536,i*96);x.stroke();}
 const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const top=add(g,G('wtop',()=>new T.PlaneGeometry(W-.1,1.84).rotateX(-Math.PI/2)),keep(new T.MeshStandardMaterial({map:t,roughness:.55,metalness:.35})),0,Y-.02,.135);top.castShadow=false;
 const lamp=new T.SpotLight(0xffe9c8,6,3.6,.8,.6,1.5);lamp.position.set(0,3,-.2);lamp.target.position.set(0,.9,0);g.add(lamp,lamp.target);add(g,cyl(.16,.3,.16,40),dark,0,3.06,-.2);add(g,cyl(.012,.012,.4,10),steel,0,3.3,-.2);
 // Roads: a groove, and a filament that says whether it is open.
 const lanes=ROUTES.map(([a,b])=>{const A=loc(frontAt(a)),B=loc(frontAt(b));A.y=B.y=Y-.012;const d=B.clone().sub(A),L=d.length(),h=grp(g,(A.x+B.x)/2,A.y,(A.z+B.z)/2);h.rotation.y=Math.atan2(d.x,d.z);const base=add(h,G('wl',()=>new T.BoxGeometry(.016,.006,1)),dark);base.scale.z=L;const m=keep(new T.MeshStandardMaterial({color:0x05100c,emissive:0x59d6a0,emissiveIntensity:1})),n=Math.max(3,Math.round(L/.05)),bits=new T.InstancedMesh(G('wlb',()=>new T.BoxGeometry(.006,.005,.026)),m,n),mm=new T.Matrix4();for(let i=0;i<n;i++)bits.setMatrixAt(i,mm.makeTranslation(0,.004,((i+.5)/n-.5)*L));keep(bits);h.add(bits);return {a,b,m};});
 function terrain(id){return G('wg'+id,()=>{const e=new T.SphereGeometry(.092,96,40,0,Math.PI*2,0,Math.PI/2),p=e.attributes.position,s=rng('relief'+id),tone=[],k=[s()*9,s()*9,s()*9];for(let i=0;i<p.count;i++){const X=p.getX(i)*40,Yy=p.getY(i)*40,Z=p.getZ(i)*40,n=Math.sin(X*1.1+k[0])*Math.sin(Z*1.3+k[1])*.5+Math.sin(X*2.7+Yy+k[2])*Math.sin(Z*2.3+k[0])*.25+Math.sin(X*6+k[1])*Math.sin(Z*5.4+k[2])*.14+Math.sin(X*13+Yy*9+k[2])*Math.sin(Z*12+k[0])*.06,h=1+Math.max(-.12,n)*.34,v=.34+Math.max(0,Math.min(1,(n+.35)/.95))*.66;tone.push(v,v*(.96+n*.05),v*.94);p.setXYZ(i,p.getX(i)*Math.min(1.08,h),p.getY(i)*h*.66,p.getZ(i)*Math.min(1.08,h));}e.setAttribute('color',new T.Float32BufferAttribute(tone,3));e.computeVertexNormals();return e;});}
 // A cloth on its pole, held in a wind that is not there.
 const cloth=()=>G('wtflag',()=>{const e=new T.PlaneGeometry(.085,.052,12,4),p=e.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*70)*.006);e.translate(.0435,0,0);e.computeVertexNormals();return e;});
 const places=Object.keys(WORLDS).map(id=>{const p=loc(frontAt(id)),h=grp(g,p.x,Y-.015,p.z),free=CONTESTED.includes(id);add(h,cyl(.125,.138,.022,48),brass,0,.004,0);const ring=add(h,G('wtr',()=>new T.TorusGeometry(.112,.0075,12,56)),keep(new T.MeshStandardMaterial({color:0x111111,emissive:0xffffff,emissiveIntensity:.9,roughness:.4})),0,.018,0,Math.PI/2);
  const land=add(h,terrain(id),keep(new T.MeshStandardMaterial({color:new T.Color(WORLDS[id].color).multiplyScalar(.62),vertexColors:true,roughness:.92,metalness:.02})),0,.012,0);land.material.flatShading=false;
  add(h,cyl(.0032,.0032,.17,10),steel,0,.135,0);add(h,G('wtk',()=>new T.SphereGeometry(.006,12,10)),brass,0,.222,0);const flag=add(h,cloth(),keep(new T.MeshStandardMaterial({color:0xffffff,roughness:.85,side:T.DoubleSide})),0,.19,0);
  // Garrison: one small redoubt a section, round the rim.
  const men=Array.from({length:GARRISON_TOP},(_,i)=>{const a=-.95+i*.475,o=grp(h,Math.sin(a+Math.PI)*.112,.02,Math.cos(a+Math.PI)*.112);o.rotation.y=a+Math.PI;add(o,G('wtm',()=>{const e=new T.CylinderGeometry(.011,.018,.018,4);e.rotateY(Math.PI/4);return e;}),bone,0,.009,0);add(o,cyl(.0025,.0025,.022,8),dark,0,.02,.012,Math.PI/2);return o;});
  if(!free)add(h,G('wts',()=>new T.TorusGeometry(.131,.004,10,56)),steel,0,.014,0,Math.PI/2);
  // Stores: five lamps on a small bar before the plate.
  const store=Array.from({length:5},(_,i)=>{const m=keep(new T.MeshStandardMaterial({color:0x0a0a08,emissive:0xffb84a,emissiveIntensity:1.6}));add(h,G('wtl',()=>new T.SphereGeometry(.006,12,8)),m,-.036+i*.018,.01,.152);return m;});add(h,slab(.105,.012,.022,.004),dark,0,-.001,.152);
  const siege=grp(h);for(let i=0;i<14;i++){const a=i/14*Math.PI*2,o=add(siege,G('wtx',()=>new T.ConeGeometry(.007,.034,6)),mat('wtsiege',0x2a0503,{emissive:0xff2f16,glow:1.6}),Math.sin(a)*.155,.018,Math.cos(a)*.155);o.rotation.set(Math.cos(a)*-.6,0,Math.sin(a)*.6);}
  const mark=add(h,G('wto',()=>new T.OctahedronGeometry(.016)),keep(new T.MeshStandardMaterial({color:0x201000,emissive:0xffa62a,emissiveIntensity:3})),0,.27,0),beam=add(h,G('wtb',()=>new T.CylinderGeometry(.15,.15,.012,48,1,true)),glow(0x9ff0d4,.8),0,.03,0);beam.castShadow=false;beam.material.side=T.DoubleSide;
  const cv=document.createElement('canvas');cv.width=320;cv.height=48;const k=cv.getContext('2d');k.fillStyle='#b9a265';k.fillRect(0,0,320,48);k.strokeStyle='#4a3c1c';k.lineWidth=3;k.strokeRect(5,5,310,38);k.fillStyle='#17130a';k.font='700 30px "Bahnschrift","DIN Alternate","Arial Narrow",sans-serif';k.textAlign='center';k.fillText(WORLDS[id].fr.split(',')[0].toUpperCase(),160,35,296);const kt=keep(new T.CanvasTexture(cv));kt.colorSpace=T.SRGBColorSpace;kt.anisotropy=8;
  const plate=add(h,G('wtp',()=>new T.PlaneGeometry(.25,.0375).rotateX(-1.05)),keep(new T.MeshStandardMaterial({map:kt,roughness:.8,metalness:.05})),0,.02,-.172);plate.rotation.y=Math.PI;plate.castShadow=false;return {id,h,ring,flag,men,store,siege,mark,beam,cv,kt,name:WORLDS[id].fr};});
 // Hulls: each power builds after its own habit.
 const hull=by=>{const h=new T.Group(),m=tint[by],A=(geo,mm,x,y,z,rx=0,ry=0,rz=0)=>add(h,geo,mm,x,y,z,rx,ry,rz),lit=mat('fleng',0x0a1a20,{emissive:0x7fd8ff,glow:2});
  if(by==='uscm'){A(slab(.12,.022,.03,.005),m,0,0,0);A(slab(.05,.03,.046,.005),dark,-.035,0,0);for(const z of [-.02,.02])A(cyl(.004,.004,.07,10),steel,.045,.004,z,0,0,Math.PI/2);A(slab(.02,.02,.018,.004),m,-.01,.02,0);}
  else if(by==='weyland_yutani'){A(G('wh1',()=>{const e=new T.ConeGeometry(.026,.15,4);e.rotateZ(-Math.PI/2);e.scale(1,.5,1);return e;}),m,.01,0,0);A(slab(.03,.012,.085,.004),dark,-.045,0,0);}
  else if(by==='seegson'){for(let i=0;i<3;i++)A(slab(.036,.032,.036,.004),i%2?dark:m,-.04+i*.04,0,0);A(cyl(.012,.012,.05,16),steel,.055,0,0,0,0,Math.PI/2);}
  else if(by==='upp'){A(cyl(.02,.014,.12,8),m,.005,0,0,0,0,Math.PI/2);for(let i=0;i<4;i++)A(slab(.03,.03,.004,.0015),dark,-.045,Math.sin(i*Math.PI/2+.8)*.02,Math.cos(i*Math.PI/2+.8)*.02,-(i*Math.PI/2+.8));}
  else{A(cyl(.017,.017,.08,18),m,0,0,0,0,0,Math.PI/2);A(G('wh5',()=>new T.SphereGeometry(.022,18,12)),bone,.045,0,0);A(slab(.03,.02,.05,.004),dark,-.035,0,0);}
  A(cyl(.008,.01,.012,14),lit,-.068,0,0,0,0,Math.PI/2);const pin=add(h,cyl(.0022,.0022,1,8),steel,0,-.5,0);h.userData.pin=pin;g.add(h);return h;};
 const fleet=new Map(),crates=[];
 // Pieces on the rim: a redoubt, a string of containers, the squadron's hull, a white flag.
 const rim=ORDER_PIECES.map(k=>{const p=loc(pieceAt(k));add(g,cyl(.09,.1,.014,40),brass,p.x,Y-.02,p.z);const o=grp(g,p.x,Y-.008,p.z);
  if(k==='garrison'){add(o,G('wp1',()=>{const e=new T.CylinderGeometry(.045,.066,.05,4);e.rotateY(Math.PI/4);return e;}),bone,0,.025,0);add(o,slab(.05,.022,.05,.005),tint.uscm,0,.06,0);add(o,cyl(.006,.006,.07,10),dark,0,.062,-.045,Math.PI/2);}
  else if(k==='convoy'){for(let i=0;i<3;i++)for(let j=0;j<(i===1?2:1);j++)add(o,slab(.044,.036,.07,.004),[tint.colonists,tint.seegson,tint.uscm][(i+j)%3],-.05+i*.05,.02+j*.038,0);}
  else if(k==='wing'){const h=hull('uscm');h.userData.pin.visible=false;o.add(h);h.position.y=.07;h.scale.setScalar(1.25);add(o,cyl(.004,.004,.06,10),steel,0,.03,0);add(o,cyl(.03,.034,.008,24),dark,0,.004,0);}
  else{add(o,cyl(.034,.04,.012,28),dark,0,.006,0);add(o,cyl(.0035,.0035,.15,10),steel,0,.08,0);const s=add(o,cloth(),mat('wtwhite',0xf2efe6,{rough:.9}),0,.128,0);s.material.side=T.DoubleSide;s.scale.set(1.25,1.25,1.25);}
  o.rotation.y=Math.PI;return {k,o,home:o.position.clone(),fx:fixtures.find(f=>f.id==='piece:'+k)};});
 const hot=new T.Color(),at=id=>loc(frontAt(id));let last=0;
 return {update(dt,time,aimed,use=0){
   if(!career)return;last=use;
   // The table is set again four times a second: the war moves by days, not by frames.
   if(time>=next||time<next-1){next=time+.25;S=career.front.worlds;squad=career.front.squadrons;convoys=career.front.convoys;ties=career.front.ties;orders=new Set(career.frontOpen()?CONTESTED.filter(w=>orderOn(career,w)):[]);}
   const wfx=aimed?.kind==='front'?aimed:null,quote=wfx?facts(wfx):null;if(wfx&&desk?.war)desk.war.eye=wfx.act[1];
   for(const p of places){const s=S[p.id],m=p.flag.material,own=POWER_COLOR[s.owner];if(m.color.getHex()!==own){m.color.setHex(own);p.ring.material.emissive.setHex(own);p.ring.material.color.setHex(own);}p.flag.rotation.y=Math.PI+Math.sin(time*.9+p.h.position.x*7)*.16;p.men.forEach((o,i)=>o.visible=i<s.garrison);p.store.forEach((q,i)=>{q.emissiveIntensity=s.supply>i*20?1.7:.03;q.emissive.setHex(s.supply<35?0xff3a1a:0xffb84a);});p.siege.visible=Boolean(s.closed);p.siege.rotation.y=time*.12;p.siege.scale.setScalar(1+Math.sin(time*2.4)*.02);
    const f=wfx?.act[1]===p.id;p.beam.visible=f;if(f)p.beam.material.color.setHex(quote.state==='lay'?quote.can?0x4dff9a:0xff4a2a:0x9ff0d4);const order=orders.has(p.id);p.mark.visible=order;p.mark.position.y=.27+Math.sin(time*2)*.008;p.mark.rotation.y=time*1.3;p.ring.material.emissiveIntensity=f?1.7:s.owner!==s.mandate?.7+.6*Math.sin(time*3):.75;
    const name=(plate({kind:'front',act:['front',p.id]})?.name??'').toUpperCase();if(name!==p.was){p.was=name;const k=p.cv.getContext('2d');k.fillStyle='#b9a265';k.fillRect(8,8,304,32);k.fillStyle='#17130a';k.fillText(name,160,35,296);p.kt.needsUpdate=true;}}
   for(const l of lanes){const a=S[l.a],b=S[l.b],cut=a.closed||b.closed,war=a.owner!==b.owner&&ties[[a.owner,b.owner].sort().join('|')]?.state==='war';l.m.emissive.setHex(cut?0xff3a1a:war?0xffa62a:0x59d6a0);l.m.emissiveIntensity=cut?.9+.7*Math.sin(time*4):war?1.2:.75;}
   const n={};for(const s of squad){let h=fleet.get(s.id);if(!h){h=hull(s.by);fleet.set(s.id,h);}const a=at(s.place.a),b=at(s.place.b),k=s.place.a,i=n[k]=(n[k]??-1)+1,moving=s.place.a!==s.place.b,hold=S[s.at].closed?.ship===s.id;h.position.copy(a).lerp(b,s.place.t);if(!moving){const u=hold?time*.25:2.2+i*1.15;h.position.x+=Math.cos(u)*.19;h.position.z+=Math.sin(u)*.19;h.rotation.y=hold?-u-Math.PI/2:.4;}else h.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);h.position.y=Y+.1+(moving?.02:i*.012)+Math.sin(time*1.1+i)*.002;const L=h.position.y-Y;h.userData.pin.scale.y=L;h.userData.pin.position.y=-L/2;}
   const cs=convoys;while(crates.length<cs.length){const o=grp(g);for(let i=0;i<3;i++)add(o,slab(.026,.022,.026,.003),i%2?tint.seegson:tint.colonists,-.03+i*.03,0,0);crates.push(o);}
   crates.forEach((o,i)=>{const c=cs[i];o.visible=Boolean(c);if(!c)return;const a=at('OR-11'),b=at(c.to),k=Math.max(.08,Math.min(.92,1-c.left/Math.max(1,c.left+3)));o.position.copy(a).lerp(b,k);o.position.y=Y+.02;o.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);});
   // A piece in hand floats over the world the eyes choose.
   for(const p of rim){const mine=p.fx?.desk?.war?.hand===p.k,goal=p.home.clone();if(mine){if(wfx){goal.copy(at(wfx.act[1]));goal.y=Y+.3-(quote.can?last*.24:0);}else goal.y+=.17;}else if(aimed===p.fx)goal.y+=.035;p.o.position.lerp(goal,Math.min(1,dt*9));p.o.rotation.y=Math.PI+(mine?Math.sin(time*1.4)*.25:0);}
  }};
}
// The two boards of the room: the world under the eyes, and the dispatches with what caused them.
export function buildWarBoard(g,q,{add,slab,cyl,mat,sign,plate,fixtures}){
 const paint=mat('dvbody',0x59635f,{rough:.62,metal:.45}),dark=mat('gund',0x1d2022,{rough:.5,metal:.6}),brass=mat('wtbrass',0x94763a,{rough:.52,metal:.8}),W=2.9,desk=fixtures.find(f=>f.kind==='front')?.desk;
 add(g,slab(W,2.1,.08,.02),paint,0,1.12,-.1);for(const x of [-W/2,W/2])add(g,slab(.07,2.24,.22),dark,x,1.12,-.04);add(g,slab(W,.07,.24),dark,0,2.22,-.03);add(g,slab(W,.1,.26),dark,0,.05,-.03);add(g,slab(W-.14,1.24,.05,.014),dark,0,1.5,-.05);for(const s of [-1,1])add(g,slab(W-.12,.02,.03,.005),brass,0,1.5+s*.63,-.02);
 for(let i=0;i<12;i++)add(g,slab(.13,.02,.02,.004),dark,-1.1+i*.2,.36,-.05);sign(g,W-.24,1.14,0,1.5,-.018,()=>plate({kind:q.kind,act:[q.kind],desk}),{px:1100});
}
