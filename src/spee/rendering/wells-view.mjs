// V221 — The wells of a wreck: an upright cage from floor to ceiling, a round hatch at one end, a real shaft behind it.
import {mat} from './figures.mjs';
import {DECK_NAMES} from '../game/wells.mjs';
const ease=k=>k*k*(3-2*k),R=.6;
export function createWellsView(T,site,{lang=()=>'fr'}={}){
 const root=new T.Group(),own=[],keep=o=>{own.push(o);return o;},H=site.height,geos=new Map(),G=(k,f)=>{if(!geos.has(k))geos.set(k,keep(f()));return geos.get(k);};
 const cyl=(a,b,h,n=24)=>G(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n)),box=(w,h,d)=>G(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d)),ring=(r,t)=>G(`r${r},${t}`,()=>new T.TorusGeometry(r,t,12,48).rotateX(Math.PI/2));
 const paint=mat('dvbody',0x59635f,{rough:.62,metal:.45}),dark=mat('gund',0x1d2022,{rough:.5,metal:.6}),steel=mat('steel',0x8b9294,{rough:.34,metal:.8}),red=mat('dvred',0x9c2f1c,{rough:.48,metal:.25}),yellow=mat('dvyel',0xc99a2a,{rough:.55,metal:.2});
 const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 // The skin of the shaft: ribs, seams and grime, seen from inside while climbing.
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle='#4c5452';x.fillRect(0,0,512,512);for(let i=0;i<900;i++){x.fillStyle=`rgba(${i%3?'10,12,12':'150,160,155'},${.03+(i*37%10)/140})`;x.fillRect(i*97%512,i*61%512,2+i%9,8+i*13%60);}for(let i=0;i<4;i++){x.fillStyle='#262b2a';x.fillRect(0,i*128,512,14);x.fillStyle='#7b8681';x.fillRect(0,i*128+14,512,3);}for(let i=0;i<8;i++){x.fillStyle='#2b302f';x.fillRect(i*64,0,3,512);}
 const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;const inner=keep(new T.MeshStandardMaterial({map:t,roughness:.7,metalness:.4,side:T.BackSide})),skin=keep(new T.MeshStandardMaterial({map:t,roughness:.7,metalness:.4}));
 const list=site.wells.map(w=>{
  const g=new T.Group();g.position.set(w.x,0,w.z);root.add(g);const end=w.dir>0?H:0,s=w.dir;
  // Uprights, hoops and a ladder at the back; the front stays open.
  for(const [a,b] of [[-.62,-.56],[.62,-.56],[-.62,.5],[.62,.5]])add(g,cyl(.055,.055,H,18),paint,a,H/2,b);for(const y of [.06,H*.36,H*.7,H-.06])for(const [px,pz,l,q] of [[-.62,-.03,1.06,1],[.62,-.03,1.06,1],[0,-.56,1.24,0]])add(g,box(q?.05:l,.07,q?l:.05),dark,px,y,pz);
  for(const a of [-.24,.24])add(g,cyl(.026,.026,H+1.6,14),yellow,a,H/2+s*.8,-.46);for(let i=0;i<18;i++){const y=(s>0?.3:-1.5)+i*.29;add(g,cyl(.017,.017,.48,12),steel,0,y,-.46,0,0,Math.PI/2);}
  // The working end: collar, gasket, shaft, lid with its wheel. The other end is a plain riveted plate.
  add(g,G('collar',()=>new T.CylinderGeometry(R+.1,R+.16,.24,48,1,true)),skin,0,end-s*.1,0,s>0?Math.PI:0);add(g,ring(R+.05,.075),dark,0,end-s*.22,0);add(g,ring(R+.13,.03),yellow,0,end-s*.2,0);
  add(g,G('shaft',()=>new T.CylinderGeometry(R,R,H+.1,48,1,true)),inner,0,end+s*(H/2-.1),0);for(let i=0;i<4;i++)add(g,ring(R-.03,.022),steel,0,end+s*(.3+i*.8),0);
  const strip=keep(new T.MeshStandardMaterial({color:0x100804,emissive:0xff7a30,emissiveIntensity:2.4}));for(const a of [-1,1])add(g,box(.03,H*.8,.05),strip,a*(R-.03),end+s*H*.5,.1);
  const cap=add(g,cyl(R,R,.04,48),dark,0,end+s*(H-.05),0);cap.castShadow=false;const far=s>0?0:H;add(g,cyl(R+.1,R+.14,.05,48),dark,0,far+s*.025,0);for(let i=0;i<12;i++)add(g,cyl(.022,.022,.03,8),steel,Math.cos(i*.5236)*(R+.02),far+s*.06,Math.sin(i*.5236)*(R+.02));
  const hinge=new T.Group();hinge.position.set(0,end-s*.24,-R);g.add(hinge);const lid=new T.Group();lid.position.z=R;hinge.add(lid);add(lid,cyl(R,R,.09,48),paint,0,0,0);add(lid,cyl(R*.62,R*.62,.05,40),dark,0,-s*.05,0);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(lid,box(.2,.05,.09),steel,Math.cos(a)*R*.8,-s*.055,Math.sin(a)*R*.8,0,-a);}
  const wheel=new T.Group();wheel.position.y=-s*.15;lid.add(wheel);add(wheel,ring(.2,.022),red);for(let i=0;i<3;i++)add(wheel,cyl(.013,.013,.4,10),red,0,0,0,Math.PI/2,0,i*Math.PI/3);add(lid,cyl(.035,.035,.14,14),steel,0,-s*.09,0);
  // Its name is on the crossbar, with an arrow; the lamp says whether something is coming through.
  const p=document.createElement('canvas');p.width=512;p.height=96;const pt=keep(new T.CanvasTexture(p));pt.colorSpace=T.SRGBColorSpace;const pm=keep(new T.MeshStandardMaterial({color:0x050505,emissive:0xffffff,emissiveMap:pt,emissiveIntensity:1.1,roughness:.4}));add(g,box(1.3,.25,.05),dark,0,2.2,.52);add(g,G('plate',()=>new T.PlaneGeometry(1.22,.2)),pm,0,2.2,.548);
  const lm=keep(new T.MeshStandardMaterial({color:0x080a08,emissive:0x4dff9a,emissiveIntensity:1.6}));for(const a of [-.62,.62])add(g,G('lmp',()=>new T.SphereGeometry(.035,16,12)),lm,a,2.2,.57);
  return {w,g,end:end-s*.5,hinge,wheel,lm,p,pt,open:0,hold:0,lang:null};
 });
 // One lamp for all of them, at the hatch that stands open.
 const light=new T.PointLight(0xffa060,0,4,1.6);root.add(light);
 function words(o){const l=lang();if(o.lang===l)return;o.lang=l;const q=o.p.getContext('2d');q.fillStyle='#07100c';q.fillRect(0,0,512,96);q.fillStyle='#ffb84a';q.font='600 52px "Bahnschrift","DIN Alternate","Arial Narrow",sans-serif';q.textAlign='left';q.textBaseline='middle';q.beginPath();const y=48,s=o.w.dir;q.moveTo(26,y+s*20);q.lineTo(70,y+s*20);q.lineTo(48,y-s*20);q.fill();const name=site.deckNames?.[o.w.to]??DECK_NAMES[o.w.to];q.fillText((name?.[l==='en'?1:0]??o.w.to).toUpperCase(),92,y+3,400);o.pt.needsUpdate=true;}
 return {root,hatch(id){const o=list.find(q=>q.w.id===id);if(o)o.hold=2.1;},
  update(dt,time,{aimed=null,use=0,deck=null}={}){let lit=null;for(const o of list){o.g.visible=!deck||o.w.deck===deck;if(!o.g.visible){o.hold=Math.max(0,o.hold-dt);continue;}words(o);o.hold=Math.max(0,o.hold-dt);const mine=aimed?.id===o.w.id&&use>0;o.open+=((o.hold>0?1:0)-o.open)*Math.min(1,dt*(o.hold>0?7:3));o.hinge.rotation.x=o.w.dir*ease(Math.min(1,o.open))*1.75;if(mine)o.wheel.rotation.y+=dt*5;const hot=o.hold>0||mine;o.lm.emissive.setHex(hot?0xffa62a:0x4dff9a);o.lm.emissiveIntensity=hot?2.4+Math.sin(time*18):1.4;if(o.open>(lit?.open??.02))lit=o;}light.intensity=lit?lit.open*7:0;if(lit)light.position.set(lit.w.x,lit.end,lit.w.z);},
  dispose(){root.parent?.remove(root);for(const o of own)o.dispose();}};
}
