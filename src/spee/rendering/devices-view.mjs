// V202 — Draws the things the hand works (src/spee/game/devices.mjs) and moves them with it: a wheel turns as the valve opens, a lever
// comes down as it is pulled, a lid lifts, a seam glows. Lamps say what is next, what is running and what is done.
import {DOCK_HEIGHT} from '../game/cell-dock.mjs';
import {mat} from './figures.mjs';
import {panelsOf,LIFT_DECKS,LIFT_TOP,LIFT_STEP} from '../game/devices.mjs';
const ease=k=>k*k*(3-2*k);
export const doorSeamProgress=(door,state,k)=>door.welded?1:state==='run'&&door.welding?Math.max(0,Math.min(1,k)):0;
export function createDevicesView(T,site,{devices=[],lang=()=>'fr',liftDeck=null}={}){
 const root=new T.Group(),own=[],keep=o=>{own.push(o);return o;},geos=new Map(),G=(k,f)=>{if(!geos.has(k))geos.set(k,keep(f()));return geos.get(k);};
 const slab=(w,h,d,r=.018)=>G(`s${w},${h},${d},${r}`,()=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2+r);s.lineTo(a,-h/2+r);s.lineTo(w/2-r,-b);s.lineTo(w/2-r,b);s.lineTo(-a,b);s.lineTo(-a,-b);const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-2*r)/2);return g;});
 const cyl=(a,b,h,n=24)=>G(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n));
 const paint=mat('dvbody',0x59635f,{rough:.62,metal:.45}),dark=mat('gund',0x1d2022,{rough:.5,metal:.6}),steel=mat('steel',0x8b9294,{rough:.34,metal:.8}),red=mat('dvred',0x9c2f1c,{rough:.48,metal:.25}),yellow=mat('dvyel',0xc99a2a,{rough:.55,metal:.2}),key=mat('dvkey',0xb9b7a6,{rough:.7}),rubber=mat('dvrub',0x151617,{rough:.9});
 const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},grp=(g,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);g.add(o);return o;};
 const lampMat=c=>keep(new T.MeshStandardMaterial({color:0x080a08,emissive:c,emissiveIntensity:2,roughness:.3}));
 const lamp=(g,x,y,z,r=.022)=>{const m=lampMat(0xffa62a);add(g,G('lamp'+r,()=>new T.SphereGeometry(r,14,10)),m,x,y,z);return m;};
 // A small tube screen that draws only when its words change.
 const screen=(g,w,h,x,y,z,rx=0,ry=0)=>{const c=document.createElement('canvas');c.width=384;c.height=Math.round(384*h/w);const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=keep(new T.MeshStandardMaterial({color:0x020403,roughness:.55,metalness:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.25})),o=add(g,G(`p${w},${h}`,()=>new T.PlaneGeometry(w,h)),m,x,y,z,rx,ry);o.castShadow=false;let was='';
  return (id,draw)=>{if(id===was)return;was=id;const q=c.getContext('2d');q.fillStyle='#04120c';q.fillRect(0,0,c.width,c.height);draw(q,c.width,c.height);q.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<c.height;i+=4)q.fillRect(0,i,c.width,1.5);t.needsUpdate=true;};};
 const words=(q,text,x,y,w,size,max=4)=>{q.font=`600 ${size}px "Bahnschrift","DIN Alternate","Arial Narrow",sans-serif`;let line='',n=0;for(const a of text.split(' ')){const k=line?line+' '+a:a;if(q.measureText(k).width>w&&line){q.fillText(line,x,y);y+=size*1.15;line=a;if(++n>=max-1){/* the last line keeps the rest */}}else line=k;}q.fillText(line,x,y);return y;};
 const foot=g=>{add(g,slab(.46,.4,.07),dark,0,.036,0,-Math.PI/2);for(const x of [-.17,.17])for(const z of [-.14,.14])add(g,cyl(.016,.016,.02,8),steel,x,.08,z);};
 const post=(g,h)=>{foot(g);add(g,slab(.2,h,.16),paint,0,.06+h/2,0);add(g,cyl(.022,.022,h,12),rubber,.13,.06+h/2,-.04);};
 const make={
  terminal(g){post(g,.78);const head=grp(g,0,.94,.02);head.rotation.x=-.42;add(head,slab(.56,.4,.24,.03),paint,0,.1,-.06);add(head,slab(.48,.32,.03),dark,0,.11,.062);const say=screen(head,.42,.26,0,.115,.081),desk=grp(g,0,.86,.2);desk.rotation.x=.2;add(desk,slab(.54,.2,.045),dark,0,0,0,-Math.PI/2);const keys=[];for(let r=0;r<4;r++)for(let i=0;i<11;i++)keys.push(add(desk,G('key',()=>new T.BoxGeometry(.034,.014,.03)),r===3&&i>8?red:key,(i-5)*.042,.03,(r-1.5)*.04));const l=lamp(head,.235,.265,.066);
   return (k,s,t,d)=>{keys.forEach((o,i)=>o.position.y=.03-(s==='run'&&Math.sin(t*19+i*7.3)>.82?.007:0));const p=Math.floor(k*20);say(s+p+lang(),(q,W,H)=>{q.fillStyle=s==='done'?'#8fe0a8':s==='idle'?'#2b4a39':'#ffb84a';const y=words(q,d.label?.()??'',20,48,W-40,34);q.fillRect(20,H-44,(W-40)*(s==='done'?1:p/20),20);q.strokeStyle=q.fillStyle;q.lineWidth=3;q.strokeRect(20,H-44,W-40,20);});return [l];};},
  breaker(g){foot(g);add(g,slab(.62,1.24,.26,.025),paint,0,.7,-.02);add(g,slab(.5,.56,.03),dark,0,.94,.115);for(let i=0;i<5;i++)add(g,slab(.09,.03,.012,.004),yellow,-.2+i*.1,.62,.12,0,0,.7);const arm=grp(g,.0,.86,.14);for(const x of [-.13,.13]){add(arm,slab(.035,.4,.03,.008),steel,x,.18,.02);add(g,cyl(.05,.05,.06),steel,x,.86,.14,0,0,Math.PI/2);}add(arm,cyl(.026,.026,.34),red,0,.37,.02,0,0,Math.PI/2);const lamps=[-.16,0,.16].map(x=>lamp(g,x,1.27,.118));for(let i=0;i<6;i++)add(g,slab(.4,.016,.012,.004),dark,0,.24+i*.045,.112);
   return k=>{arm.rotation.x=.25+ease(k)*2.35;return lamps;};},
  wheel(g){foot(g);add(g,cyl(.085,.085,1.0),paint,0,.55,-.05);for(const y of [.2,.92])add(g,cyl(.125,.125,.05),steel,0,y,-.05);add(g,cyl(.08,.08,.3),paint,0,.99,.06,Math.PI/2);const w=grp(g,0,.99,.26);add(w,G('rim',()=>new T.TorusGeometry(.2,.021,12,40)),red,0,0,0);for(let i=0;i<5;i++){const a=i*1.2566;add(w,cyl(.012,.014,.19,10),red,Math.sin(a)*.1,Math.cos(a)*.1,0,0,0,-a);}add(w,cyl(.036,.036,.07),steel,0,0,0,Math.PI/2);const dial=grp(g,0,1.3,-.02);add(dial,cyl(.085,.085,.05,30),steel,0,0,0,Math.PI/2);add(dial,cyl(.074,.074,.054,30),key,0,0,.001,Math.PI/2);const n=grp(dial,0,0,.032);add(n,slab(.008,.06,.006,.002),dark,0,.024,0);add(g,cyl(.014,.014,.26),steel,0,1.16,-.03);const l=lamp(g,.12,1.3,-.02);
   return k=>{w.rotation.z=-ease(k)*9.4;n.rotation.z=2.1-ease(k)*4.2;return [l];};},
  keypad(g){post(g,.92);const h=grp(g,0,1.08,.03);h.rotation.x=-.5;add(h,slab(.3,.4,.09,.02),dark);const say=screen(h,.23,.08,0,.13,.047),pads=[];for(let i=0;i<12;i++){const m=lampMat(0x9fd6c0);m.emissiveIntensity=.1;pads.push(m);add(h,slab(.052,.042,.016,.005),m,(i%3-1)*.066,.045-Math.floor(i/3)*.054,.05);}const l=lamp(h,.125,.18,.045,.012);
   return (k,s)=>{const n=Math.floor(k*6);pads.forEach((m,i)=>m.emissiveIntensity=s==='run'&&i===(n*5+2)%12?2.4:s==='idle'?.05:.16);say(s+n,(q,W,H)=>{q.textAlign='center';q.fillStyle=s==='done'?'#8fe0a8':'#ffb84a';q.font='bold 88px monospace';q.fillText(s==='done'?'■■■■■■':'■'.repeat(n)+'–'.repeat(6-n),W/2,H*.72);});return [l];};},
  case(g){foot(g);add(g,slab(.5,.5,.36,.02),paint,0,.33,0);const b=grp(g,0,.6,0);add(b,slab(.56,.13,.36,.02),yellow,0,.065,0);add(b,slab(.5,.02,.3,.004),rubber,0,.125,0);const lid=grp(b,0,.13,-.18);add(lid,slab(.56,.1,.36,.02),yellow,0,.05,.18);add(lid,cyl(.014,.014,.2),rubber,0,.055,.375,0,0,Math.PI/2);for(const x of [-.18,.18])add(lid,slab(.05,.08,.02,.004),steel,x,.02,.365);const inside=grp(b,0,.15,0),glow=lampMat(0x7fe0ff);for(let i=0;i<4;i++){add(inside,cyl(.026,.026,.2,16),glow,-.16+i*.107,.012,0,Math.PI/2);for(const z of [-.1,.1])add(inside,cyl(.03,.03,.025,16),steel,-.16+i*.107,.012,z,Math.PI/2);}const l=lamp(b,.2,.075,.184,.014);
   return (k,s,t)=>{lid.rotation.x=-ease(Math.min(1,k*1.5))*1.75;inside.visible=s!=='done';inside.position.y=.15+ease(Math.max(0,k*2-1))*.12;glow.emissiveIntensity=1.2+Math.sin(t*2.4)*.4;return [l];};},
  probe(g){const top=grp(g,0,.3,0),mast=grp(top,0,0,0),legs=[0,1,2].map(i=>{const a=grp(top,0,0,0);a.rotation.order='YXZ';a.rotation.y=i*2.094;const q=grp(a,0,0,.03);add(q,cyl(.013,.02,.5,12),steel,0,-.25,0);add(q,cyl(.035,.045,.02,16),rubber,0,-.5,0);return q;});add(top,cyl(.06,.075,.09),yellow);add(mast,cyl(.017,.017,.6,14),steel,0,.28,0);const head=grp(mast,0,.62,0);add(head,cyl(.075,.085,.13,26),paint);add(head,cyl(.055,.055,.02,26),dark,0,.075,0);add(head,slab(.05,.06,.05,.008),dark,0,0,.07);const l=lamp(head,0,.1,0,.02),beam=keep(new T.MeshBasicMaterial({color:0x7fffc8,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})),fan=new T.Mesh(G('fan',()=>{const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-1.1,-1,2.6,1.1,-1,2.6],3));s.setIndex([0,1,2]);return s;}),beam);head.add(fan);
   return (k,s,t)=>{const q=ease(Math.min(1,k*1.8));legs.forEach(o=>o.rotation.x=-.12-q*.5);top.position.y=.52-q*.08;mast.position.y=-.32+q*.32;head.rotation.y=s==='run'||s==='done'?t*(s==='run'?3.4:.7):0;beam.opacity=s==='run'?.2*q:0;return [l];};},
  seam(g,d){if(d.doorId){const door=site.doors.find(q=>q.id===d.doorId);if(!door)return ()=>[];
    // These are deposits on the actual meeting leaves, not another repair cabinet in the passage.
    const bead=lampMat(0xff7a2a),line=Array.from({length:48},(_,i)=>{const o=add(g,G('doorbead',()=>new T.SphereGeometry(.014,10,8)),bead,Math.sin(i*2.7)*.003,.3+i*.0396,0);o.scale.set(1,1.8,.5);return o;}),tip=grp(g,0,.3,0);d.tip=tip;let heat=0;
    return (k,s,t,o,dt)=>{const progress=doorSeamProgress(door,s,k),n=Math.floor(progress*line.length);line.forEach((v,i)=>v.visible=i<n&&door.open<.05);heat=s==='run'&&door.welding?1:Math.max(0,heat-dt*.35);bead.emissiveIntensity=heat*3.2;tip.position.y=.3+(s==='run'?k:progress)*1.9;return [];};
   }foot(g);add(g,slab(.9,1.02,.1,.02),paint,0,.565,-.05);const plate=add(g,slab(.66,.7,.03,.01),steel,0,.62,.015);plate.rotation.z=.02;for(const [x,y] of [[-.29,.31],[.29,.31],[-.29,-.31],[.29,-.31]])add(g,cyl(.022,.022,.03,6),dark,x,.62+y,.035,Math.PI/2);const bead=lampMat(0xff7a2a),gap=add(g,slab(.028,.6,.012,.004),rubber,0,.62,.036),line=[];for(let i=0;i<20;i++){const o=add(g,G('bead',()=>new T.SphereGeometry(.02,10,8)),bead,Math.sin(i*2.7)*.004,.335+i*.03,.04);o.scale.set(1,.95,.55);line.push(o);}const tip=grp(g,0,.33,.05),l=lamp(g,.36,1.0,.02,.016);gap.castShadow=false;let heat=0;
   return (k,s,t,d,dt)=>{const n=s==='done'?20:Math.floor(k*20);line.forEach((o,i)=>o.visible=i<n);heat=s==='run'?1:Math.max(0,heat-dt*.35);bead.emissiveIntensity=heat*3.2;tip.position.y=.335+k*.6;d.tip=tip;return [l];};},
  switch(g,d){
   let dock=null;
   if(d.first){const c=grp(g,.39,0,0);add(c,slab(1.16,1.5,.16,.03),paint,0,1.02,-.12);for(const x of [-.5,.5])add(c,slab(.07,.3,.12),dark,x,.15,-.12);add(c,slab(1.02,.1,.03),dark,0,1.66,-.03);for(let i=0;i<8;i++)add(c,slab(.09,.03,.012,.004),yellow,-.42+i*.12,1.66,-.012,0,0,.7);for(const x of [-.46,.46])add(c,cyl(.03,.03,.9,12),rubber,x,2.2,-.12);
    if(d.dock){
     const u=grp(c,0,DOCK_HEIGHT,0);u.name='tactical-cell-dock';
     add(u,slab(1.055,.309,.107,.017),dark,0,0,-.004);
     const viz=screen(u,.596,.211,0,0,.053);
     const bays=[-1,1].map(side=>{
      const x=side*.408;
      add(u,cyl(.093,.093,.027,24),steel,x,0,.049,Math.PI/2);
      add(u,cyl(.073,.073,.028,24),rubber,x,0,.056,Math.PI/2);
      const carrier=grp(u,x,0,.05);
      add(carrier,cyl(.05,.056,.127,24),yellow,0,0,0,Math.PI/2);
      for(const z of [-.024,.02,.051])add(carrier,cyl(.056,.056,.009,18),rubber,0,0,z,Math.PI/2);
      add(carrier,slab(.035,.12,.02,.006),dark,0,0,.067);
      const led=lamp(u,x,.117,.052,.012);
      return {carrier,led};
     });
     dock=()=>{
      const v=d.dock(),off=v.status==='power',bad=v.status==='emp',n=Math.round(v.progress*100);
      for(const {carrier,led} of bays){
       carrier.position.z=.051+.068*Math.min(1,n/14,(100-n)/15);
       carrier.rotation.z=-Math.min(1,n/17,(100-n)/21)*1.57;
       led.emissiveIntensity=off?0:v.progress?2.8:.94;
       led.emissive.setHex(bad?0xed5133:v.status==='full'?0x64ffb7:0xffae36);
      }
      const levels=[Math.ceil(v.light),Math.ceil(v.tracker)];
      viz([v.status,n,...levels].join('-'),(ctx,W,H)=>{
       if(off)return;
       const ink=bad?'#ff8b4e':'#9de9bb';
       ctx.fillStyle=ink;ctx.font='bold 34px monospace';ctx.textAlign='center';
       ctx.fillText(bad?'EMP':v.progress?'DC   '+n+' %':'DC    •    AUX',W*.5,36);
       for(const i of [0,1]){
        const x=i*W*.5+W*.25;
        ctx.font='600 25px monospace';ctx.fillText((i?'M314 ':'TNR ')+levels[i]+'%',x,77);
        for(let j=0;j<10;j++){ctx.fillStyle=j*10<levels[i]?ink:'#173522';ctx.fillRect(x-79+j*16,94,12,16);}
        ctx.fillStyle=ink;
       }
      });
     };
    }
   }
   add(g,slab(.235,.92,.05,.014),dark,0,1.12,-.03);const say=screen(g,.2,.12,0,1.47,.0),arm=grp(g,0,1.1,.0);add(arm,cyl(.012,.014,.17,12),steel,0,.0,.08,Math.PI/2);add(arm,G('knob2',()=>new T.SphereGeometry(.026,18,12)),red,0,0,.17);add(g,slab(.05,.2,.02,.008),steel,0,1.1,.0);const l=lamp(g,0,1.32,.0,.018);d.k=d.on()?1:0;
   return (k,s,t,o,dt)=>{dock?.();const on=d.on();d.k+=((on?1:0)-d.k)*Math.min(1,dt*14);arm.rotation.x=.55-d.k*1.1;const w=d.name();say(w+on,(q,W,H)=>{q.fillStyle=on?'#8fe0a8':'#ffb84a';q.textAlign='center';let z=84;do q.font=`600 ${z-=4}px "Bahnschrift","DIN Alternate","Arial Narrow",sans-serif`;while(q.measureText(w).width>W-36&&z>30);q.fillText(w,W/2,H*.62);});return [l];};},
  lever(g,d){post(g,.8);add(g,slab(.34,.16,.3,.02),dark,0,.92,0);const arm=grp(g,0,.97,.02);add(arm,cyl(.016,.02,.34,14),steel,0,.17,0);add(arm,G('knob',()=>new T.SphereGeometry(.042,20,14)),red,0,.35,0);add(g,cyl(.045,.045,.2),steel,0,.97,.02,0,0,Math.PI/2);if(d.free&&!d.fr){const l=lamp(g,.12,1.01,.1,.016);return k=>{arm.rotation.x=-.6+ease(k)*1.35;return [l];};}const b=grp(g,0,1.52,-.05),draw=(q,W,H)=>{q.fillStyle='#ffb84a';q.lineWidth=5;q.strokeStyle='#ffb84a';q.strokeRect(9,9,W-18,H-18);words(q,lang()==='en'?d.en:d.fr,28,58,W-56,40);};add(g,cyl(.016,.016,.5),steel,0,1.2,-.07);add(b,slab(.62,.38,.04,.012),dark);const faces=[screen(b,.57,.33,0,0,.0215),screen(b,.57,.33,0,0,-.0215,0,Math.PI)],l=lamp(g,.12,1.01,.1,.016);
   return k=>{arm.rotation.x=-.6+ease(k)*1.35;faces.forEach(f=>f(lang(),draw));return [l];};}
 };
 const list=devices.filter(d=>!d.pad).map(d=>{const g=new T.Group();g.position.set(d.x,site.ground(d.x,d.z),d.z);g.rotation.y=d.yaw;root.add(g);const o={d,g,tip:null,label:d.label};o.step=make[d.kind](g,d);return o;});
 // Boxes by the doors: one body for all, a lit button or a handle each.
 const doors=site.doors.filter(d=>!d.pad&&(d.mode==='panel'||d.mode==='crank')).flatMap(d=>panelsOf(d).map(p=>{const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;root.add(g);add(g,slab(.24,.36,.07,.014),d.mode==='panel'?paint:dark,0,0,.02);add(g,cyl(.016,.016,1.1,10),rubber,-.07,.73,.015);const q={d,g};
  if(d.mode==='panel'){q.m=lampMat(0xffa62a);add(g,cyl(.062,.066,.02,30),yellow,0,.03,.062,Math.PI/2);q.b=add(g,cyl(.045,.045,.03,30),q.m,0,.03,.08,Math.PI/2);for(let i=0;i<3;i++)add(g,slab(.12,.01,.006,.002),dark,0,-.08-i*.026,.056);}
  else{q.h=grp(g,0,0,.07);add(q.h,cyl(.04,.045,.05),steel,0,0,0,Math.PI/2);add(q.h,slab(.032,.2,.02,.006),steel,0,.09,.025);add(q.h,cyl(.019,.019,.1,14),red,0,.18,.08,Math.PI/2);q.m=lampMat(0xff3a1a);add(g,G('lamp.012',()=>new T.SphereGeometry(.012,10,8)),q.m,.09,-.15,.056);}return q;}));
 // The lift's own panel.
 let lift=null;if(liftDeck){const st=site.stations.find(q=>q.id==='lift')?.panel;if(st){const g=new T.Group();g.position.set(st.x,0,st.z);g.rotation.y=st.yaw;root.add(g);add(g,slab(.4,1.02,.06,.016),steel,0,LIFT_TOP-.3,.0);add(g,slab(.32,.94,.02,.01),dark,0,LIFT_TOP-.3,.032);lift={g,b:LIFT_DECKS.map((k,i)=>{const y=LIFT_TOP-i*LIFT_STEP,m=lampMat(0xffd9a0),c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle='#fff';q.font='bold 92px "Bahnschrift","Arial Narrow",sans-serif';q.textAlign='center';q.fillText(k,64,97);const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;m.emissiveMap=t;add(g,cyl(.078,.082,.02,32),steel,0,y,.046,Math.PI/2);const o=add(g,G('btn',()=>new T.CircleGeometry(.066,32)),m,0,y,.066);return {k,m,o};})};}}
 const state={press:null};
 return {root,
  // aimed: what the eyes are on; use: 0..1 of the work under way; index: objective now.
  update(dt,time,{index=-1,aimed=null,use=0,deck=null,goal=null}={}){
   for(const o of list){const d=o.d,mine=aimed&&aimed.index===d.index&&aimed.value===d.value,s=d.doorId&&mine&&use>0?'run':d.free?mine&&use>0?'run':d.state():d.index<index||d.done?'done':d.index>index?'idle':mine&&use>0?'run':'next',k=s==='done'&&!d.free?(d.kind==='lever'&&!d.picked?0:1):mine?use:0;o.k=(o.k??k)+(k-(o.k??k))*Math.min(1,dt*(s==='run'?30:7));
    const lamps=o.step(o.k,s,time,d,dt),c=s==='done'?0x4dff9a:0xffa62a,p=s==='idle'?.06:s==='done'?1.7:s==='run'?3:1.3+Math.sin(time*4.4)*1.1;for(const m of lamps){m.emissive.setHex(c);m.emissiveIntensity=p;}}
   for(const q of doors){const d=q.d,on=d.held>0||d.jacked;q.m.emissive.setHex(d.welded?0xff3a1a:on?0x4dff9a:d.mode==='crank'?0xff3a1a:0xffa62a);q.m.emissiveIntensity=d.welded?.4:on?2:1.4+Math.sin(time*3)*.5;if(q.b)q.b.position.z=.08-(d.held>5.75?.016:0);if(q.h)q.h.rotation.z=-(d.jacked?1:d.crank??0)*12.6;}
   if(lift)for(const b of lift.b){const here=b.k===liftDeck,look=b.k===deck;b.m.emissive.setHex(here?0x4dff9a:b.k===goal?0xffa62a:0xffe6bd);b.m.emissiveIntensity=(b.k===goal?1.6+Math.sin(time*5)*.8:here?1.5:.9)+(look?1.6:0);b.o.scale.setScalar(look?1.12:1);}
  },
  // Where sparks and steam leave from while the hand works.
  source(d){const o=list.find(q=>q.d===d);if(!o)return null;const v=new T.Vector3(0,d.kind==='wheel'?.99:1,.2);if(d.kind==='seam'&&d.tip)d.tip.getWorldPosition(v);else o.g.localToWorld(v);const n=[Math.sin(d.yaw),.35,Math.cos(d.yaw)];return {at:[v.x,v.y,v.z],dir:n};},
  dispose(){root.parent?.remove(root);for(const o of own)o.dispose?.();}};
}
// Height at which the hand meets each thing, for the mark on screen.
export const DEVICE_HEIGHT=Object.freeze({terminal:1.18,breaker:1.36,wheel:1.12,keypad:1.24,case:.86,probe:1.15,seam:1.12,lever:1.38,switch:1.1});
