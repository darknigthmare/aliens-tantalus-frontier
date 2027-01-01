import {paintIssued} from './fleet-paint.mjs';
import {buildHiveArches} from './hive-arches-view.mjs';
import {approachLandingPoint} from '../game/approach.mjs';
// V192 — Draws any play space from src/spee/game/site.mjs: walls, floors, doors, props, lamps, terrain, sky, weather and buildings.
import {buildLandmark} from './landmarks-view.mjs';
import {BODIES} from './structures.mjs';
import {highGrass,surfaceShelters} from '../game/hostile-environment.mjs';
import {buildTrees,buildGrass} from './flora.mjs';
import {propSize,rng,CELL} from '../game/site.mjs';
import {mat,buildDropship,buildApc,buildLoader,buildSentry,buildEgg,buildFacehugger,animateFacehugger,buildWeapon} from './figures.mjs';
import {machineReady,buildMany,buildMachine,machineParts} from './machine-models.mjs';
import {mapSet,tileNoise,enhance,shared,createEnvironment} from './surface-maps.mjs';
import {opticalDepth,SCATTER} from './atmosphere.mjs';
import {createSentryCommandView} from './sentry-command-view.mjs';
import {cutShaftSlabs,shaftCollarGeometry} from './rpg-floor-view.mjs';
import {createDeckClipView} from './deck-clip-view.mjs';
import {createInteriorVisibility} from './interior-visibility.mjs';
import {createHadleyOpsView} from './hadley-ops-view.mjs';
import {createHadleyTableScreen} from './hadley-table-screen.mjs';

export const PALETTES=Object.freeze({
 vesta6:{wall:'#7d8686',floor:'#4b5152',ceil:'#4a5051',trim:'#c8a13a',lamp:0xe8f1f4,fog:0x11161a,ambient:.62,style:'ship'},
 port:{wall:'#8f8c80',floor:'#4d4f4a',ceil:'#4c4d47',trim:'#b8642a',lamp:0xffe9c4,fog:0x14130f,ambient:.5,style:'ship'},
 ship:{wall:'#6b7274',floor:'#3b4042',ceil:'#383d40',trim:'#a3852f',lamp:0xd2e4ee,fog:0x07090c,ambient:.2,style:'ship'},
 station:{wall:'#8c8a7e',floor:'#46473f',ceil:'#45463f',trim:'#b0642b',lamp:0xf1ead2,fog:0x0b0c0c,ambient:.22,style:'ship'},
 colony:{wall:'#6f7a80',floor:'#3f4548',ceil:'#383e42',trim:'#b88a2c',lamp:0xcfe2f2,fog:0x080c10,ambient:.2,style:'colony'},
 nostromo:{wall:'#8f8a7c',floor:'#4c4a44',ceil:'#6f6b60',trim:'#8a7a50',lamp:0xffedd0,fog:0x0c0b09,ambient:.24,style:'ship'},
 hive:{wall:'#2c2a27',floor:'#1f1e1c',ceil:'#1d1c1a',trim:'#4a4238',lamp:0xc09468,fog:0x0b0907,ambient:.2,style:'resin'},
 derelict:{wall:'#555146',floor:'#34332e',ceil:'#2b2d29',trim:'#5e5d50',lamp:0xacc3b6,fog:0x070b0b,ambient:.24,style:'derelict'},
 ruin:{wall:'#454740',floor:'#33342f',ceil:'#2c2d29',trim:'#5b5d4e',lamp:0x9fc0b4,fog:0x070a09,ambient:.24,style:'bio'},
 forge:{wall:'#6d5b4c',floor:'#3f3831',ceil:'#332d28',trim:'#7c3f22',lamp:0xffb070,fog:0x120b07,ambient:.24,style:'colony'},
 surface:{wall:'#6f7a80',floor:'#5b5a50',ceil:'#383e42',trim:'#b88a2c',lamp:0xe8f1ff,fog:0x3a4148,ambient:.55,style:'colony'}
});
const SKIES={acheron:{top:0x071018,low:0x273b46,sun:0xa9bdc5,power:.85,stars:0,ground:0x343b3c,dust:.55},night:{top:0x05080e,low:0x2a323c,sun:0xa9bfdc,power:.9,stars:1,ground:0x55544f},rain:{top:0x10161b,low:0x36424a,sun:0x9db2c0,power:.75,stars:0,ground:0x3f4543,rain:1},space:{top:0x010204,low:0x04070b,sun:0xffffff,power:1.6,stars:1,ground:0x4b4b4b},
 solday:{top:0x3f5f80,low:0xc7b190,sun:0xfff1da,power:2.1,stars:0,ground:0x84775a},solnight:{top:0x03050b,low:0x182231,sun:0x86a2cc,power:.42,stars:1,ground:0x4a463c},soldawn:{top:0x34425e,low:0xd29a86,sun:0xffcfae,power:1.35,stars:.3,ground:0x74684f},
 ash:{top:0x3a2a20,low:0x8c6242,sun:0xffc48a,power:1.5,stars:0,ground:0x6b5140,dust:1},snow:{top:0x56697a,low:0xb3c2cb,sun:0xe9f2fa,power:1.6,stars:0,ground:0xbfc9ce,snow:1},mist:{top:0x54707a,low:0x9fb4b5,sun:0xe6efe4,power:1.3,stars:0,ground:0x5f7159,rain:.4},
 gas:{top:0x6b4b30,low:0xd3a566,sun:0xffdca4,power:1.6,stars:0,ground:0x75675a},dusk:{top:0x2b3144,low:0xc48a5c,sun:0xffc08a,power:1.7,stars:.25,ground:0x7d7253},dust:{top:0x4f4536,low:0xa58b67,sun:0xf6dcb0,power:1.3,stars:0,ground:0x76695a,dust:1},storm:{top:0x1c2430,low:0x5b6a70,sun:0xc4d4da,power:1,stars:0,ground:0x74704a,rain:.8}};
// Under the sea there is no sky: light falls from the surface, silt drifts, the far end is water.
const DEEP={top:0x2f7f86,low:0x0b2c33,sun:0x9fe6dc,power:1.5,stars:.0,disc:0,ground:0x4d5a50,rain:0,dust:0,snow:.55,ambient:0x1c5a60};
const HAZARD_SKY={acid_rain:{rain:1,tint:0x9fc27a},cryo_squall:{snow:1.4,top:0x4e606f,low:0x9fb0ba,sun:0xe3ecf4,ground:0xaab4ba},emp_storm:{dust:.5}};

const lived=site=>site.env==='vesta6'||site.env==='port';
const canvases=new Map();
function tex(T,key,size,draw,{srgb=true}={}){if(!canvases.has(key)){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size,rng(key));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;canvases.set(key,t);}return canvases.get(key);}
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;};
const grey=v=>`rgb(${v},${v},${v})`;
const speckle=(x,s,r,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*a})`;const k=1+r()*3;x.fillRect(r()*s,r()*s,k,k);}};
const bolt=(x,h,X,Y,R=8)=>{const g=h.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,grey(205));g.addColorStop(.62,grey(190));g.addColorStop(.8,grey(90));g.addColorStop(1,'rgba(128,128,128,0)');h.fillStyle=g;h.fillRect(X-R,Y-R,R*2,R*2);x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(X,Y,R*.8,0,7);x.fill();};
// Grown walls: tubes and tendons laid over each other, each with a rounded back.
function tendons(x,h,s,r,p,n,flow){for(let i=0;i<n;i++){const y0=r()*s,w=7+r()*r()*40,k=i/n,amp=flow?22:8,ph=r()*6,f=1+Math.floor(r()*3),path=(c,o)=>{for(const off of [-s,0,s]){c.beginPath();for(let q=0;q<=24;q++){const X=q*s/24,Y=y0+off+o+Math.sin(q/24*6.2832*f+ph)*amp+Math.sin(q/24*6.2832*3+ph*2)*amp*.3;q?c.lineTo(X,Y):c.moveTo(X,Y);}c.stroke();}};
  x.lineCap=h.lineCap='butt';h.strokeStyle=grey(Math.round(20+k*40));h.lineWidth=w+7;path(h,0);x.strokeStyle=shade(p.wall,.28);x.lineWidth=w+6;path(x,0);for(let q=0;q<6;q++){const z=1-q/6;h.lineWidth=w*z;h.strokeStyle=grey(Math.round(70+k*90+q*16));path(h,-q*.6);}x.strokeStyle=shade(p.wall,.6+k*.75);x.lineWidth=w*.86;path(x,0);x.strokeStyle=shade(p.wall,1.1+k*.6);x.lineWidth=w*.22;path(x,-w*.16);}}
// 2.5 m panel module: recessed seams, raised plates, bolts, louvres, a lower kick plate, stains running down.
const wallTex=(T,p)=>mapSet(T,'wall'+p.wall+p.style,1024,(x,h,s,r)=>{
 x.fillStyle=p.wall;x.fillRect(0,0,s,s);
 if(p.style==='resin'){tendons(x,h,s,r,p,78,true);return;}
 if(p.style==='bio'||p.style==='derelict'){ // Carved stone: great ribs, thinner ones between them, vertebral rings and long runs of damp.
  const rib=(X,w,lo,hi,k)=>{for(let q=0;q<w;q++){const c=Math.sin((q+.5)/w*Math.PI);h.fillStyle=grey(Math.round(lo+(hi-lo)*Math.sqrt(c)));h.fillRect(X+q,0,1.2,s);x.fillStyle=shade(p.wall,k*(.45+.75*c));x.fillRect(X+q,0,1.2,s);}};
  h.fillStyle=grey(40);h.fillRect(0,0,s,s);x.fillStyle=shade(p.wall,.4);x.fillRect(0,0,s,s);for(let i=0;i<4;i++){const X=i*s/4;rib(X+2,s*.115,60,250,1.1);for(let j=0;j<4;j++)rib(X+s*(.125+j*.031),s*.027,50,130+30*Math.sin(j+1),.85);
   for(let y=0;y<s;y+=s/16){h.fillStyle='rgba(20,20,20,.55)';h.beginPath();h.ellipse(X+2+s*.057,y,s*.06,5,0,0,7);h.fill();x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(X+2+s*.057,y,s*.06,4,0,0,7);x.fill();}}
  for(let i=0;i<50;i++){x.fillStyle=`rgba(${r()<.6?'8,12,10':'120,130,110'},${.05+r()*.1})`;x.fillRect(r()*s,r()*s*.6,2+r()*12,s*(.2+r()*.6));}speckle(x,s,r,2600,.12);return;}
 h.fillStyle=grey(150);h.fillRect(0,0,s,s);const m=s/4;
 for(let i=0;i<4;i++){const X=i*m,v=.92+r()*.14;x.fillStyle=shade(p.wall,v);x.fillRect(X,0,m,s);
  h.fillStyle=grey(24);h.fillRect(X-3,0,9,s);h.fillStyle=grey(178);h.fillRect(X+6,0,5,s);h.fillRect(X+m-9,0,5,s);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X-2,0,6,s);
  h.fillStyle=grey(30);h.fillRect(X,s*.3,m,7);h.fillStyle=grey(176);h.fillRect(X+6,s*.3+7,m-14,4);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(X,s*.3,m,6);
  for(const y of [28,s*.27,s*.345,s*.7])for(const q of [30,m-26])bolt(x,h,X+q,y);
  const kind=r();if(kind<.34){h.fillStyle=grey(60);h.fillRect(X+48,s*.41,m-96,s*.19);h.fillStyle=grey(140);h.fillRect(X+56,s*.41+8,m-112,s*.19-16);for(let k=0;k<9;k++){const y=s*.425+k*20;for(let z=0;z<8;z++){h.fillStyle=grey(40+z*19);h.fillRect(X+66,y+z*1.6,m-132,2);}}x.fillStyle=shade(p.wall,.7);x.fillRect(X+48,s*.41,m-96,s*.19);}
  else if(kind<.62){h.fillStyle=grey(205);h.fillRect(X+40,s*.4,m-80,s*.24);h.fillStyle=grey(186);h.fillRect(X+52,s*.4+12,m-104,s*.24-24);x.fillStyle=shade(p.wall,1.08);x.fillRect(X+40,s*.4,m-80,s*.24);for(const a of [54,m-54])for(const b of [s*.4+14,s*.64-14])bolt(x,h,X+a,b,6);x.fillStyle='rgba(20,18,14,.6)';x.font=`bold ${s/38}px monospace`;x.fillText(['A-06','C-12','VENT','HV 480','B-31','O2'][Math.floor(r()*6)],X+66,s*.53);}
  else if(kind<.8){for(let k=0;k<3;k++){const y=s*.42+k*34;for(let z=0;z<13;z++){const u=z/12*2-1;h.fillStyle=grey(Math.round(150+Math.sqrt(1-u*u)*95));h.fillRect(X,y+z*1.6,m,2);}x.fillStyle=k===1?shade(p.trim,.7):shade(p.wall,.8);x.fillRect(X,y,m,21);}for(const q of [34,m-46]){h.fillStyle=grey(232);h.fillRect(X+q,s*.41,15,120);x.fillStyle=shade(p.wall,.5);x.fillRect(X+q,s*.41,15,120);}}}
 h.fillStyle=grey(120);h.fillRect(0,s*.785,s,s*.215);for(let i=0;i<16;i++){for(let z=0;z<10;z++){h.fillStyle=grey(120+z*8);h.fillRect(i*s/16+z,s*.8,s/16-14-z*2,s*.175);}}x.fillStyle=shade(p.wall,.56);x.fillRect(0,s*.785,s,s*.215);h.fillStyle=grey(212);h.fillRect(0,s*.755,s,s*.03);x.fillStyle=p.trim;x.fillRect(0,s*.76,s,s*.02);
 for(let i=0;i<60;i++){const px=r()*s,y=[0,s*.3,s*.6,s*.785][Math.floor(r()*4)],len=s*(.08+r()*.3),g=x.createLinearGradient(0,y,0,y+len);g.addColorStop(0,`rgba(${r()<.4?'74,40,18':'18,16,14'},${.16+r()*.3})`);g.addColorStop(1,'rgba(20,14,8,0)');x.fillStyle=g;x.fillRect(px,y,2+r()*12,len);}speckle(x,s,r,2600,.08);
},{relief:7,micro:.05,rough:p.style==='resin'?.3:p.style==='bio'?.42:.55,roughVar:.42,metal:p.style==='resin'?.05:p.style==='bio'?.3:.4,wear:p.style==='ship'||p.style==='colony'?5:0});
const floorTex=(T,p,col=p.floor)=>mapSet(T,'floor'+col+p.style,1024,(x,h,s,r)=>{x.fillStyle=col;x.fillRect(0,0,s,s);
 if(p.style==='resin'||p.style==='derelict'){tendons(x,h,s,r,{wall:col},60,true);return;}
 if(p.style==='bio'){ // Worn slabs in staggered courses, a shallow channel down the middle of each.
  h.fillStyle=grey(30);h.fillRect(0,0,s,s);x.fillStyle=shade(col,.35);x.fillRect(0,0,s,s);const n=4,q=s/n;for(let j=0;j<n;j++)for(let i=-1;i<n;i++){const X=i*q+(j%2)*q/2,Y=j*q,k=.8+r()*.35,v=Math.round(150+r()*50);for(let e=0;e<8;e++){h.fillStyle=grey(Math.round(40+(v-40)*(e+1)/8));h.beginPath();h.roundRect(X+3+e,Y+3+e,q-6-e*2,q-6-e*2,12);h.fill();}x.fillStyle=shade(col,k);x.beginPath();x.roundRect(X+5,Y+5,q-10,q-10,12);x.fill();h.strokeStyle=grey(v-60);h.lineWidth=5;h.beginPath();h.ellipse(X+q/2,Y+q/2,q*.3,q*.3,0,0,7);h.stroke();x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=4;x.beginPath();x.ellipse(X+q/2,Y+q/2,q*.3,q*.3,0,0,7);x.stroke();}
  speckle(x,s,r,3000,.14);return;}
 const m=s/4;h.fillStyle=grey(140);h.fillRect(0,0,s,s);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*m,Y=j*m;x.fillStyle=shade(col,.86+r()*.24);x.fillRect(X,Y,m,m);h.fillStyle=grey(150);h.fillRect(X+5,Y+5,m-10,m-10);h.fillStyle=grey(20);h.fillRect(X-4,Y,8,m);h.fillRect(X,Y-4,m,8);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X-3,Y,6,m);x.fillRect(X,Y-3,m,6);
  if((i+j)%2){for(let a=0;a<9;a++)for(let b=0;b<9;b++)for(const [c,k] of [[h,1],[x,0]]){c.fillStyle=k?grey(214):'rgba(255,255,255,.07)';c.save();c.translate(X+24+a*26,Y+24+b*26);c.rotate((a+b)%2?.78:-.78);c.beginPath();c.ellipse(0,0,11,3.6,0,0,7);c.fill();c.restore();}}
  else{h.fillStyle=grey(24);h.fillRect(X+16,Y+16,m-32,m-32);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X+16,Y+16,m-32,m-32);for(let b=0;b<14;b++){for(let z=0;z<4;z++){h.fillStyle=grey(130+z*24);h.fillRect(X+16,Y+20+b*16+z,m-32,8-z*2);}x.fillStyle=shade(col,1.12);x.fillRect(X+16,Y+20+b*16,m-32,7);}for(let b=0;b<5;b++){h.fillStyle=grey(176);h.fillRect(X+30+b*46,Y+16,6,m-32);x.fillStyle=shade(col,.95);x.fillRect(X+30+b*46,Y+16,6,m-32);}}
  for(const a of [15,m-15])for(const b of [15,m-15])bolt(x,h,X+a,Y+b,6);}
 for(let i=0;i<30;i++){const R=30+r()*110,X=r()*s,Y=r()*s,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(12,9,6,.34)');g.addColorStop(1,'rgba(10,8,6,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2);}speckle(x,s,r,2000,.09);
},{relief:7,micro:.045,rough:p.style==='resin'?.24:.5,roughVar:.5,metal:p.style==='resin'?.05:.42,wear:p.style==='ship'||p.style==='colony'?6:0});
const groundTex=T=>mapSet(T,'ground',1024,(x,h,s,r)=>{const n=tileNoise(s,'gn',5,6),d=h.getImageData(0,0,s,s),c=x.createImageData(s,s);for(let i=0;i<n.length;i++){const v=60+n[i]*130,q=150+n[i]*90;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;c.data[i*4]=c.data[i*4+1]=c.data[i*4+2]=q;c.data[i*4+3]=255;}h.putImageData(d,0,0);x.putImageData(c,0,0);
 // Pebbles: broken outlines with a domed height, small ones by far the most common, a few half sunk in the dust.
 for(let i=0;i<900;i++){const R=1.6+r()**5*26,X=r()*s,Y=r()*s,a=r()*6.28,k=.55+r()*.4,n=7+Math.floor(r()*4),ed=Array.from({length:n},()=>.78+r()*.3),tone=r(),top=165+r()*70;
  for(const ox of [-s,0,s])for(const oy of [-s,0,s]){const px=X+ox,py=Y+oy;if(px<-40||px>s+40||py<-40||py>s+40)continue;
   const path=(c,f)=>{c.beginPath();for(let q=0;q<=n;q++){const t=(q%n)/n*6.283,u=((q+1)%n)/n*6.283,A=ed[q%n]*R*f,C=ed[(q+1)%n]*R*f,P=(w,e)=>[px+Math.cos(w)*e*Math.cos(a)-Math.sin(w)*e*k*Math.sin(a),py+Math.cos(w)*e*Math.sin(a)+Math.sin(w)*e*k*Math.cos(a)],[x0,y0]=P(t,A),[x1,y1]=P(u,C);if(!q)c.moveTo((x0+x1)/2,(y0+y1)/2);else c.quadraticCurveTo(x0,y0,(x0+x1)/2,(y0+y1)/2);}c.closePath();};
   const gr=h.createRadialGradient(px,py,0,px,py,R*1.05);for(let q=0;q<=6;q++){const t=q/6;gr.addColorStop(t,`rgba(${[0,1,2].map(()=>Math.round(110+(top-110)*Math.sqrt(Math.max(0,1-t*t)))).join()},${t>.9?.6:1})`);}h.fillStyle=gr;path(h,1);h.fill();x.fillStyle=tone<.5?`rgba(70,66,62,${.25+tone*.5})`:`rgba(225,218,205,${(tone-.4)*.5})`;path(x,.97);x.fill();}}
},{relief:9,micro:.12,rough:.92,roughVar:.2,metal:0,ao:2.6,grain:16});

// Boxes of one material become a single mesh, with world-scaled texture coordinates.
function mergeBoxes(T,list,scale=5){
 const P=[],N=[],U=[],I=[];const face=(a,b,c,d,n,u)=>{const k=P.length/3;for(const q of [a,b,c,d]){P.push(...q);N.push(...n);U.push(...u(q));}I.push(k,k+1,k+2,k,k+2,k+3);};
 for(const {min:[x0,y0,z0],max:[x1,y1,z1]} of list){const ux=q=>[q[2]/scale,q[1]/scale],ur=q=>[-q[2]/scale,q[1]/scale],uz=q=>[q[0]/scale,q[1]/scale],ul=q=>[-q[0]/scale,q[1]/scale],uy=q=>[q[0]/scale,q[2]/scale];
  face([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],ur);face([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],ux);face([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],uy);face([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],uy);face([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],uz);face([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],ul);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g;}

function screenTex(T,seed){return tex(T,'crt'+seed%5,256,(x,s,r)=>{x.fillStyle='#04140c';x.fillRect(0,0,s,s);x.fillStyle='#5dffa0';x.font='15px monospace';for(let i=0;i<13;i++){let t='';const n=4+r()*18|0;for(let k=0;k<n;k++)t+='01ABCDEF:/- '[r()*12|0];x.globalAlpha=.35+r()*.6;x.fillText(t,12,24+i*17);}x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<s;i+=4)x.fillRect(0,i,s,2);});}
function buildProp(T,p,ctx){
 const g=new T.Group(),[w,h,d]=propSize(p.kind),B=(a,b,c,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},C=(a,b,c,m,x=0,y=0,z=0,rx=0,rz=0,n=16)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,c,n),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},S=(a,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(new T.SphereGeometry(a,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o;};
 const st=mat('steel',0x6c7375,{rough:.55,metal:.45}),dk=mat('pdark',0x24282a,{rough:.6,metal:.4}),ol=mat('pol',0x515843,{rough:.75,metal:.2}),yl=mat('pyl',0xb08a2c,{rough:.6,metal:.25}),wh=mat('pwh',0xb9beb8,{rough:.5}),red=mat('pred',0x7e2f24,{rough:.6}),bed=mat('pbed',0x5d6a70,{rough:.95});
 const scr=(a,b,x,y,z,rx=0)=>{const m=new T.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:screenTex(T,ctx.n++),emissiveIntensity:1.1,roughness:.2});ctx.own.push(m);return B(a,b,.02,m,x,y,z,rx);};
 if(SCULPTED[p.kind]&&machineReady(SCULPTED[p.kind]))return g;
 switch(p.kind){
  case'desk':B(w,.07,d,st,0,.78,0);B(.08,.75,d*.9,dk,-w/2+.1,.38,0);B(.5,.7,d*.9,dk,w/2-.28,.38,0);B(.5,.4,.42,dk,-.3,1.02,-.12);scr(.4,.3,-.3,1.03,.1);B(.44,.04,.18,dk,-.3,.83,.28);B(.24,.02,.32,wh,.35,.825,.1,0,.3);break;
  case'crt':B(w,h*.62,d,dk,0,h*.31,0);B(w*.98,.42,.5,dk,0,1.12,-.06,-.25);scr(w*.34,.3,-w*.24,1.14,.2,-.25);scr(w*.34,.3,w*.24,1.14,.2,-.25);B(w*.9,.05,.3,st,0,.86,.3,.25);for(let i=0;i<9;i++)B(.04,.02,.04,i%4?wh:red,-.36+i*.09,.9,.3,.25);break;
  case'locker':for(const s of [-1,1]){B(w/2-.02,h,d,st,s*w/4,h/2,0);B(.03,.16,.03,dk,s*.08,1.05,d/2+.01);for(let i=0;i<4;i++)B(w*.28,.02,.01,dk,s*w/4,1.62+i*.06,d/2+.006);}break;
  case'crate':B(w*.96,h*.92,d*.96,ol,0,h/2,0);for(const y of [.08,h-.08])B(w,.12,d,dk,0,y,0);for(const s of [-1,1])for(const q of [-1,1])B(.1,h,.1,dk,s*(w/2-.05),h/2,q*(d/2-.05));B(.42,.16,.01,yl,0,h*.55,d/2-.02);break;
  case'bunk':for(const y of [.42,1.35]){B(w,.08,d,st,0,y,0);B(w*.96,.14,d*.9,bed,0,y+.11,0);B(.36,.1,d*.66,wh,-w/2+.26,y+.22,0);}for(const s of [-1,1])for(const q of [-1,1])B(.06,h,.06,dk,s*(w/2-.03),h/2,q*(d/2-.03));break;
  case'table':B(w,.06,d,st,0,.76,0);C(.06,.09,.74,dk,-w*.3,.37,0);C(.06,.09,.74,dk,w*.3,.37,0);C(.045,.035,.1,wh,.3,.84,.12);C(.045,.035,.1,wh,-.42,.84,-.2);B(.3,.03,.22,dk,.05,.8,-.1);break;
  case'counter':B(w,h,d,wh,0,h/2,0);B(w+.06,.05,d+.06,st,0,h,0);B(.5,.55,.42,dk,-.6,h+.3,-.1);for(let i=0;i<4;i++)C(.05,.05,.14,i%2?red:wh,.2+i*.16,h+.1,-.1);break;
  case'pipes':for(let i=0;i<5;i++)C(.07+i%2*.05,.07+i%2*.05,h,i===2?red:st,-w/2+.2+i*.3,h/2,-.08);for(const y of [.6,1.5,2.3])B(w,.08,.34,dk,0,y,-.05);C(.17,.17,.05,red,-.1,1.2,.2,Math.PI/2);break;
  case'breaker':B(w,h,d*.7,dk,0,h/2,0);B(w*.84,h*.7,.03,st,0,h*.55,d*.36);for(let i=0;i<8;i++)B(.06,.1,.05,i%3?yl:red,-.3+i%4*.2,1.05+(i>3?.35:0),d*.4);B(.5,.1,.01,mat('okl',0x021007,{emissive:0x4dff9a,glow:1.4}),0,1.62,d*.38);break;
  case'tank':B(1.06,.87,.9,wh,0,.435,0);B(1.1,.05,1,st,0,.895,.02);C(.146,.146,.147,st,0,.9935,0);{const glass=C(.143,.143,.514,mat('stasis-glass-fallback',0xc5d5d4,{rough:.22,metal:.05,opacity:.18}),0,1.324,0);glass.castShadow=false;}C(.153,.153,.204,st,0,1.683,0);for(const x of [-.152,.152])C(.0053,.0053,.58,st,x,1.324,0);break;
  case'medbed':B(w,.5,d*.7,dk,0,.25,0);B(w*.94,.14,d*.8,wh,0,.6,0);B(.34,.09,d*.5,bed,-w/2+.28,.7,0);C(.02,.02,1.7,st,w/2-.05,.85,-d/2+.06);scr(.34,.26,w/2-.1,1.45,-d/2+.18);break;
  case'barrel':C(.36,.36,h,p.x%2>1?red:ol,0,h/2,0);for(const y of [.1,h*.5,h-.08])C(.375,.375,.05,dk,0,y,0);break;
  case'generator':B(w,1.1,d,yl,0,.6,0);C(.52,.52,w*.9,dk,0,1.35,0,0,Math.PI/2,20);for(let i=0;i<6;i++)C(.56,.56,.05,st,-w*.36+i*w*.145,1.35,0,0,Math.PI/2,20);B(.5,.36,.03,mat('okl',0x021007,{emissive:0x4dff9a,glow:1.4}),.45,.85,d/2+.01);break;
  case'cryo':B(w,.5,d,dk,0,.25,0);B(w*.95,.12,d*.8,wh,0,.56,0);{const o=S(.5,mat('cryo',0xb8d8e6,{rough:.04,metal:.2,opacity:.3}),0,.6,0,w*.94,.9,.9);o.castShadow=false;}B(.5,.24,.03,mat('okb',0x02101a,{emissive:0x7fd0ff,glow:1.2}),w*.3,.36,d/2+.01);break;
  case'egg':{if(machineReady('m577')){const e=buildEgg(Math.floor(Math.abs(p.x*3+p.z)));g.add(e.root);break;}const m=mat('egg',0x6d6650,{rough:.45}),o=S(.36,m,0,.4,0,1,1.2,1);o.receiveShadow=true;for(let i=0;i<4;i++){const a=i*1.57+.78;S(.12,mat('egl',0x8b7557,{rough:.4}),Math.sin(a)*.1,.8,Math.cos(a)*.1,1,.6,1);}for(let i=0;i<6;i++){const a=i*1.05;C(.03,.07,.34,m,Math.sin(a)*.36,.08,Math.cos(a)*.36,Math.cos(a)*1.1,-Math.sin(a)*1.1,8);}break;}
  case'resin':for(let i=0;i<9;i++){const a=i*.7;C(.012+i%3*.012,.2,h*(1-i*.07),mat('resin',0x211e1a,{rough:.28,metal:.25}),Math.sin(a)*.5,h*(1-i*.07)/2,Math.cos(a)*.4,Math.cos(a)*-.16,Math.sin(a)*.16,9);}break;
  case'column':for(let i=0;i<9;i++){const k=1+Math.sin(i*1.25)*.1;C(.5*k,.56*k,.38,mat('bio',0x3d3f38,{rough:.42,metal:.3}),0,.19+i*.37,0,0,0,18);}break;
  case'urn':C(.22,.14,1.1,mat('urn',0x26282a,{rough:.2,metal:.6}),0,.62,0,0,0,18);S(.22,mat('urn',0x26282a,{rough:.2,metal:.6}),0,1.17,0,1,.8,1);C(.2,.24,.12,dk,0,.06,0);C(.225,.225,.03,mat('bio',0x3d3f38,{rough:.42,metal:.3}),0,.9,0);break;
  case'crucible':C(.95,.7,1.5,dk,0,1.1,0,0,0,20);C(.84,.84,.06,mat('melt',0x3a0d00,{emissive:0xff6a1a,glow:2.2}),0,1.82,0,0,0,20);for(const s of [-1,1])B(.16,2.1,.4,st,s*.98,1.05,0);break;
  case'rack':B(w,h,.1,dk,0,h/2,-d/2+.05);B(w,.8,d,st,0,.4,0);break;
  case'light':C(.05,.07,h,dk,0,h/2,0,0,0,10);B(.55,.22,.16,dk,0,h,0,.4);B(.5,.17,.02,mat('flood',0xffffff,{emissive:0xeef6ff,glow:2.4}),0,h-.03,.09,.4);break;
  case'rock':{const k=p.scale??1,o=new T.Mesh(rockGeo(T,Math.floor(Math.abs(p.x*7+p.z*3))%6),ctx.rock);o.scale.set(w*k*.62,h*k*.9,d*k*.62);o.position.y=h*k*.18;o.rotation.y=p.yaw;o.castShadow=o.receiveShadow=true;g.add(o);g.rotation.y=0;g.position.set(p.x,p.y,p.z);return g;}
  case'shelter':{const m=mat('shel',0x737c80,{rough:.7,metal:.3});B(w,h,d,m,0,h/2,0);for(let i=0;i<5;i++)B(.18,h+.1,d+.16,dk,-w/2+.1+i*(w-.2)/4,h/2,0);B(w+.2,.2,d+.2,dk,0,h+.05,0);B(1.3,2.1,.1,dk,-.8,1.05,-d/2-.06);B(1.1,1.95,.1,st,-.8,1,-d/2-.1);B(1.1,.5,.06,mat('win',0x140f05,{emissive:0xffd58a,glow:1.3}),1.5,1.75,-d/2-.05);C(.25,.25,.8,st,1.8,h+.45,1.2);C(.03,.03,2.4,dk,-2,h+1.2,1.6,0,0,8);break;}
  case'holo':C(1.1,1.2,.8,dk,0,.4,0,0,0,24);C(1.02,1.02,.05,mat('holo',0x021a16,{emissive:0x46e0c0,glow:1.1}),0,.82,0,0,0,24);break;
  case'loader':{const l=buildLoader();l.scale.setScalar(.9);g.add(l);break;}
  default:B(w,h,d,st,0,h/2,0);
 }
 g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;return g;
}
// Furniture of Hadley's Hope and the Sulaco: every copy of one object is a single instanced draw per surface.
const SCULPTED={crt:'ops_console',locker:'locker',crate:'crate_uscm',bunk:'bunk',table:'mess_table',tank:'medlab_tank',medbed:'medlab_table',barrel:'barrel',cryo:'cryotube',holo:'ops_table',rack:'weapon_rack',desk:'desk_cluttered',counter:'bar_counter',generator:'generator',serverrack:'server_rack',workbench:'workbench',boiler:'boiler',shelf:'storage_rack',basin:'washbasin',shower:'shower_stall',vending:'vending_machine',admindesk:'admin_desk',scanner:'med_scanner',hydro:'hydroponic_bay',drawings:'drawings_board',medcab:'med_cabinet',welder:'welding_set',terminal:'wall_terminal',rover:'tern_rover',truck:'burro_hauler',forklift:'dray_forklift',drill:'mole_drill',digger:'heron_excavator',sciencerover:'skerry_rover',carrier:'cairn_carrier',battletank:'bastion_tank',launcher:'squall_launcher',howitzer:'anvil_howitzer',fueltank:'fuel_tank',pump:'fuel_pump',dish:'uplink_dish',nmess:'nostromo_mess_table',nconsole:'nostromo_bridge_console',nseat:'nostromo_seat',column3:'reaction_column',exchanger:'tube_exchanger',cage:'sulaco_armory_cage',armbench:'sulaco_armory_bench',conn:'sulaco_bridge_console',conseat:'sulaco_bridge_seat',bench4:'sulaco_briefing_bench',cratebay:'sulaco_crate_bay',cryowall:'sulaco_cryo_wall',cryopod:'sulaco_cryopod',flood:'sulaco_floodlight',foodwall:'sulaco_food_wall',kiosk:'sulaco_kiosk',lockers5:'sulaco_locker_bank',messcounter:'sulaco_mess_counter',messpanels:'sulaco_mess_panels',missilecart:'sulaco_missile_cart',missilerack:'sulaco_missile_rack',powercart:'sulaco_power_cart',showers:'sulaco_shower',wake:'sulaco_wake_console',bomblift:'sulaco_bomb_lift'},TURNED={generator:Math.PI/2},WALLED={terminal:.2,medcab:.15,drawings:.04,basin:.25}; // these hang from a wall: their origin is their back
function buildFurniture(T,site,ctx){const by=new Map(),out=new T.Group();
 for(const p of site.props){const id=SCULPTED[p.kind];if(p.live||!id||!machineReady(id))continue;if(!by.has(id))by.set(id,[]);const back=WALLED[p.kind]??0;by.get(id).push({x:p.x-Math.sin(p.yaw)*back,y:p.y,z:p.z-Math.cos(p.yaw)*back,yaw:p.yaw+(TURNED[p.kind]??0),s:p.scale??1});}
 // Nests: resin over every wall, a ribbed tunnel round every way in.
 if(site.indoor&&machineReady('hive_wall_a'))for(const m of site.rooms){if(m.kind!=='nest'||m.open)continue;const H=(m.tall??site.height)/5.3;
  for(const id of ['hive_roof','hive_floor']){if(!machineReady(id))continue;if(!by.has(id))by.set(id,[]);for(const x of [-2.5,2.5])for(const z of [-2.5,2.5])by.get(id).push({x:m.x+x,y:id==='hive_roof'?m.tall??site.height:.005,z:m.z+z,yaw:0,s:1});}
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){const yaw=dx?-dx*Math.PI/2:dz>0?Math.PI:0,way=site.links.some(l=>[l.a,l.b].includes(m.id)&&site.rooms.some(r=>r.id!==m.id&&[l.a,l.b].includes(r.id)&&r.gx===m.gx+dx&&r.gz===m.gz+dz));
   const put=(id,o,sz=1)=>{if(!by.has(id))by.set(id,[]);by.get(id).push({x:m.x+dx*4.78+(dz?o:0),y:0,z:m.z+dz*4.78+(dx?o:0),yaw,s:H,sx:1,sz});};
   if(way){put('hive_wall_a',-3.75);put('hive_wall_b',3.75);}else [-3.75,-1.25,1.25,3.75].forEach((o,i)=>put((i+m.gx+m.gz+(dx?1:0))%2?'hive_wall_b':'hive_wall_a',o,.8+((i*7+dz*3)&3)*.12));}}
 out.add(buildHiveArches(T,site,ctx.own));
 // Rooms lined with the panels of their own ship.
 for(const m of site.rooms)if(m.lining&&machineReady(m.lining)){const five=m.lining==='sulaco_hangar_wall',at=five?[-2.5,2.5]:[-3.75,-1.25,1.25,3.75];
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){const l=site.links.find(l=>[l.a,l.b].includes(m.id)&&site.rooms.some(r=>r.id!==m.id&&[l.a,l.b].includes(r.id)&&r.gx===m.gx+dx&&r.gz===m.gz+dz));if(l&&(l.wide||five))continue;
   for(const o of at){if(l&&Math.abs(o)<2)continue;if(!by.has(m.lining))by.set(m.lining,[]);by.get(m.lining).push({x:m.x+dx*(4.68)+(dz?o:0),y:0,z:m.z+dz*4.68+(dx?o:0),yaw:dx?-dx*Math.PI/2:dz>0?Math.PI:0,s:five?1:1.1,sx:1,sz:1});}}}
 // Beside the doors and under the ceiling: what every corridor of a working place carries. Drawn only; nothing to bump into.
 if(['colony','station','ship'].includes(site.env)&&site.indoor&&machineReady('intercom')){const put=(id,x,y,z,yaw)=>{if(!machineReady(id))return;if(!by.has(id))by.set(id,[]);by.get(id).push({x,y,z,yaw,s:1});};
  site.doors.forEach((d,i)=>{if(d.mode&&d.mode!=='auto')return;const X=d.axis==='x';for(const s of [-1,1]){const o=(d.width??2.4)/2+.42,n=s*.21,id=(i+(s>0))%3?'intercom':'extinguisher',y=0;put(id,X?d.x+n:d.x+o*s,y,X?d.z-o*s:d.z+n,X?s*Math.PI/2:s>0?0:Math.PI);}});
  for(const m of site.rooms){if(m.open||m.kind==='corridor'||m.kind==='nest')continue;const H=m.tall??site.height;for(const s of [-1,1]){put('cable_tray',m.x+s*3.4,H-.42,m.z-1.25,Math.PI/2);put('cable_tray',m.x+s*3.4,H-.42,m.z+1.25,Math.PI/2);}}}
 for(const [id,list] of by){let slots=id==='ops_table'?createHadleyTableScreen(T,site,ctx.own):null;if(id==='ops_console'){const m=new T.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:screenTex(T,site.seed??0),emissiveIntensity:1.1,roughness:.2});ctx.own.push(m);slots={screen:m};}
  if(id==='medlab_tank'){const glass=new T.MeshPhysicalMaterial({color:0xc5d5d4,roughness:.22,metalness:.05,transparent:true,opacity:.18,depthWrite:false,side:T.FrontSide,clearcoat:.65,vertexColors:true}),light=new T.MeshStandardMaterial({color:0x92b9c9,emissive:0xb8deef,emissiveIntensity:1.5,roughness:.3});ctx.own.push(glass,light);slots={glass,lamp:light};}
  if(id==='medlab_tank'){for(const p of site.props.filter(p=>p.kind==='tank'&&!p.live)){const g=buildMany(id,[{x:0,y:0,z:0}],{slots});g.name=p.id??`medlab_tank:${p.x},${p.z}`;g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;g.scale.setScalar(p.scale??1);g.userData.cavity={center:{x:0,y:1.324,z:0},radius:.137,minY:1.067,maxY:1.581,safeRadius:.128,safeMinY:1.082,safeMaxY:1.566};let n=0;for(const part of machineParts(id))for(const surface of part.meshes){const m=g.children[n++];m.name=`stasis:${part.name}:${surface.slot}`;if(surface.slot==='glass'){m.renderOrder=10;m.receiveShadow=false;}}out.add(g);}}
  else out.add(buildMany(id,list,{slots}));}
 for(const p of site.props){if(p.kind==='rack'&&by.has('weapon_rack'))for(let i=0;i<9;i++){if((i*5+Math.round(p.x))%4===0)continue;const w=buildWeapon('m41a_pulse_rifle'),g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;w.rotation.x=-Math.PI/2;w.position.set(-.82+.205*i,1.16,-.03);g.add(w);if(w.userData.dispose)ctx.own.push(w.userData);out.add(g);}
  if(p.kind==='tank'&&(site.passages||site.specimens?.some(q=>q.propId===p.id))){const record=site.specimens?.find(q=>q.propId===p.id),h=buildFacehugger(Math.round(p.x+p.z));h.root.name=record?.id??p.specimenId??`specimen:${p.id??`${p.x},${p.z}`}`;h.root.scale.setScalar(p.scale??1);h.root.rotation.y=record?.yaw??p.yaw;h.root.position.set(record?.x??p.x,record?.y??p.y+1.324,record?.z??p.z);h.root.userData={...h.root.userData,contained:true,specimenId:record?.id??p.specimenId,propId:p.id,recorded:Boolean(record?.recorded)};animateFacehugger(h,0,{contained:true});ctx.specimens.push({h,record});out.add(h.root);}}
 return out;}
let flakeMap=null;export const flake=T=>{if(!flakeMap){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.4,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);flakeMap=new T.CanvasTexture(c);}return flakeMap;};
const rocks=[];function rockGeo(T,i){if(!rocks[i]){const g=new T.SphereGeometry(1,44,30),p=g.attributes.position,u=g.attributes.uv,r=rng('rock'+i),w=Array.from({length:14},()=>{const a=r()*6.28,b=r()*2-1,c=Math.sqrt(1-b*b);return [Math.cos(a)*c,b,Math.sin(a)*c,.42+r()*.38];}),k=Array.from({length:5},()=>[r()*3+1,r()*3+1,r()*3+1,r()*6]);for(let n=0;n<p.count;n++){const x=p.getX(n),y=p.getY(n),z=p.getZ(n);let s=1;
 // Fracture planes first, weathering after.
 for(const [a,b,c,d] of w){const q=x*a+y*b+z*c;if(q*s>d)s=d/q;}for(const [a,b,c,q] of k)s+=.03*Math.sin(x*a+y*b+z*c+q)+.012*Math.sin(x*a*4+z*c*4+y*b*3+q);p.setXYZ(n,x*s,y*s*.85,z*s);u.setXY(n,u.getX(n)*3,u.getY(n)*2);}g.computeVertexNormals();rocks[i]=g;}return rocks[i];}

// Same bearing for the painted sun, the light that casts shadows and the glow in the air.
const SUN=[-36,38,48];
export function buildSky(T,s,seed){
 const top=new T.Color(s.top),low=new T.Color(s.low),tau=new T.Vector3(...opticalDepth(top.toArray(),low.toArray())),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color(s.top)},low:{value:new T.Color(s.low)},sun:{value:new T.Color(s.sun)},dir:{value:new T.Vector3(...SUN).normalize()},tau:{value:tau},stars:{value:s.stars},time:{value:0},cover:{value:s.stars>=1?.0:.62}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 top,low,sun,dir,tau;uniform float stars,time,cover;${SCATTER}
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);float mu=dot(v,dir),s=max(mu,0.);vec3 c=inscatter(low,tau*airMass(y),sun,mu);
   vec2 q=v.xz/(y+.16);float k=fbm(q*1.3+time*.008),k2=fbm(q*1.3+dir.xz*.35+time*.008);float cl=smoothstep(.42,.78,k)*cover*smoothstep(0.,.14,y);vec3 cc=mix(low*.75,mix(low,sun,.55)*1.25,clamp(.5+(k2-k)*2.4,0.,1.));c=mix(c,cc,cl);
   c+=sun*(smoothstep(.99986,.99994,s)*${(s.disc??4).toFixed(1)}+pow(s,700.)*.35)*(1.-cl);vec3 g=floor(v*190.);float st=step(.9972,h(g))*stars*smoothstep(.02,.3,y)*(1.-cl);c+=vec3(st)*(.4+.6*h(g+3.));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const o=new T.Mesh(new T.SphereGeometry(420,32,20),m);o.frustumCulled=false;o.renderOrder=-10;return o;
}
// One mesh per material: a town of forty buildings stays a few hundred draws.
// What a place built for itself goes with it: instance buffers, bone textures, simple shapes. Loaded models stay, they serve again.
export const release=root=>root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh)o.skeleton?.dispose();if(o.geometry&&o.geometry.type!=='BufferGeometry')o.geometry.dispose();});
export function fuse(T,g){
 g.updateMatrixWorld(true);const by=new Map(),inv=g.matrixWorld.clone().invert(),mx=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();
 g.traverse(o=>{if(!o.isMesh)return;const k=by.get(o.material)??{p:[],n:[],u:[]};by.set(o.material,k);mx.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mx);const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=q.attributes.position,N=q.attributes.normal,U=q.attributes.uv;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mx);k.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();k.n.push(v.x,v.y,v.z);k.u.push(U?U.getX(i):0,U?U.getY(i):0);}if(q!==o.geometry)q.dispose();if(o.userData.own)o.geometry.dispose();});
 const out=new T.Group();for(const [m,k] of by){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(k.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(k.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(k.u,2));const o=new T.Mesh(q,m);o.castShadow=!m.transparent&&!m.emissiveIntensity;o.receiveShadow=true;out.add(o);}
 return out;
}
const plates=new Map();
// Painted code on the wall: the category letters of the plan and the number of the plot.
function plate(T,text){if(plates.has(text))return plates.get(text);const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#c9c3ae';x.font='700 74px Arial Narrow, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,50);x.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){x.globalAlpha=.55;x.fillRect((i*83)%256,(i*47)%96,1+i%4,1+i%3);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardMaterial({map:t,transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2});plates.set(text,m);return m;}
export function buildColonyBuilding(T,b){
 const g=new T.Group(),kit={wy:0x76828a,seegson:0x87806b,frontier:0x7b7768}[b.kit]??0x7b7768,m=mat('bk'+b.kit,kit,{rough:.72,metal:.25}),dk=mat('pdark',0x24282a,{rough:.6,metal:.4}),win=mat('win',0x140f05,{emissive:0xffd58a,glow:1.3}),yl=mat('pyl',0xb08a2c,{rough:.6,metal:.25}),steel=mat('steel',0x6c7375,{rough:.55,metal:.45}),conc=mat('slab',0x6f6d66,{rough:.95}),red=mat('wred',0x180302,{emissive:0xff3a22,glow:2.4});
 const put=(geo,q,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,q);o.userData.own=true;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 const B=(w,h,d,q,x,y,z,ry=0,rx=0,rz=0)=>put(new T.BoxGeometry(w,h,d),q,x,y,z,rx,ry,rz),C=(a,c,h,q,x,y,z,n=20)=>put(new T.CylinderGeometry(a,c,h,n),q,x,y,z);
 const pr=b.progress,h=b.h,id=b.profileId,cat=b.category,seed=[...b.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
 // The plot is the collision box; walls stand half a metre inside it so fittings never stick out into the street.
 const slab=/DEF-01|SPA-01|SUP-06/.test(id),w=slab?b.w:b.w-1.1,d=slab?b.d:b.d-1.1;
 // Pressed prefab shell: battered walls, cut corners, a storm skirt and ribs outside.
 const hull=(w,h,d,x=0,y=0,z=0,q=m,cut=.55)=>{const s=new T.Shape(),k=Math.min(cut,h*.3),i=Math.min(.35,h*.08);[[-w/2,0],[w/2,0],[w/2-i,h-k],[w/2-i-k,h],[-w/2+i+k,h],[-w/2+i,h-k]].forEach(([a,c],n)=>n?s.lineTo(a,c):s.moveTo(a,c));s.closePath();const e=new T.ExtrudeGeometry(s,{depth:d-.16,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1});e.translate(0,0,-(d-.16)/2);return put(e,q,x,y,z);};
 const skirt=(w,d)=>B(w+.4,.45,d+.4,dk,0,.22,0),pipe=(r,L,q,x,y,z,ax='x')=>put(new T.CylinderGeometry(r,r,L,10),q,x,y,z,ax==='z'?Math.PI/2:0,0,ax==='x'?Math.PI/2:0);
 const vault=(r,L,q,x,y,z,ax='x',arc=Math.PI)=>{const e=new T.CylinderGeometry(r,r,L,24,1,false,-Math.PI/2,arc);e.rotateX(-Math.PI/2);if(ax==='x')e.rotateY(Math.PI/2);return put(e,q,x,y,z);};
 const ribs=(w,h,d,n)=>{for(let i=0;i<=n;i++)for(const s of [-1,1])B(.17,h*.94,.2,dk,-w/2+.35+i*(w-.7)/n,h*.47,s*(d/2+.05));};
 const panes=(w,d,levels,h0=1.9)=>{const n=Math.max(1,Math.round(w/2.5));for(let l=0;l<levels;l++)for(let i=0;i<n;i++)for(const s of [-1,1]){const x=-w/2+(i+.5)*w/n,z=s*(d/2+.1),y=h0+l*3.1;if(s<0&&l===0&&Math.abs(x)<1.5)continue;if((i*3+l*5+seed+(s>0?1:0))%4){B(1.25,.62,.05,win,x,y,z);B(1.5,.1,.22,dk,x,y+.4,z);B(1.5,.08,.16,dk,x,y-.37,z);}else B(1.4,.8,.1,dk,x,y,z);}};
 // Airlock porch with its lamp: the way in is the same everywhere, so it can be found in a storm.
 const porch=(z=-d/2,x=0)=>{B(2.5,2.9,.5,dk,x,1.45,z-.12);B(1.6,2.25,.12,yl,x,1.13,z-.38);B(.06,2.1,.13,dk,x,1.1,z-.4);B(1.9,.12,.22,win,x,2.55,z-.4);B(2.2,.14,.55,conc,x,.07,z-.24);for(const s of [-1,1])pipe(.04,1,yl,x+s*1.18,.6,z-.42,'y');const o=new T.Mesh(new T.PlaneGeometry(1.7,.64),plate(T,`${id.slice(3,6)}-${String(1+seed%89).padStart(2,'0')}`));B(2,.72,.12,dk,x,3.28,z-.26);o.position.set(x,3.28,z-.33);o.rotation.y=Math.PI;o.userData.own=true;g.add(o);};
 const roof=(w,d,h,n=3)=>{for(let i=0;i<n;i++){const x=-w/2+1.3+((seed>>i*3)%7)/7*(w-2.6),z=-d/2+1.2+((seed>>i*4)%5)/5*(d-2.4),k=(seed>>i)%3;if(k===0){B(1.5,.7,1.1,steel,x,h+.35,z);B(1.1,.06,.8,dk,x,h+.73,z);}else if(k===1){C(.32,.32,.9,steel,x,h+.45,z,12);C(.5,.4,.22,dk,x,h+.98,z,12);}else{B(.9,.4,1.8,dk,x,h+.2,z);}}pipe(.09,w*.7,steel,0,h+.18,d*.28);pipe(.09,w*.7,steel,0,h+.18,d*.28+.28);};
 const mast=(x,z,y,L=5)=>{C(.05,.1,L,dk,x,y+L/2,z,8);for(let i=1;i<4;i++)B(.9-i*.2,.05,.05,dk,x,y+L*(.4+i*.17),z,i*.8);put(new T.SphereGeometry(.1,8,6),red,x,y+L,z);};
 const dish=(x,y,z,r=1.4,ry=.6)=>{C(.12,.2,1.2,dk,x,y+.6,z,10);const e=new T.SphereGeometry(r,22,8,0,Math.PI*2,0,.95);e.rotateX(Math.PI/2+.5);const o=put(e,mat('dish',0x8b9192,{rough:.5,metal:.4}),x,y+1.2,z,0,ry);o.material.side=T.DoubleSide;};
 const tank=(r,L,x,z,q=steel)=>{C(r,r,L,q,x,L/2+.35,z,24);const e=new T.SphereGeometry(r,24,8,0,Math.PI*2,0,Math.PI/2);e.scale(1,.35,1);put(e,q,x,L+.35,z);for(const k of [.25,.6,.9])put(new T.TorusGeometry(r+.02,.05,6,28),dk,x,L*k+.35,z,Math.PI/2);B(.4,L,.08,dk,x,L/2+.4,z-r-.05);};
 const lattice=(x,z,s,h)=>{for(const i of [-1,1])for(const j of [-1,1])B(.16,h,.16,yl,x+i*s/2,h/2,z+j*s/2);const n=Math.round(h/2.2);for(let k=0;k<n;k++){const y=(k+.5)*h/n,a=Math.atan2(h/n,s),L=Math.hypot(h/n,s);for(const j of [-1,1]){B(L,.08,.08,yl,x,y,z+j*s/2,0,0,k%2?a:-a);B(.08,.08,L,yl,x+j*s/2,y,z,0,k%2?a:-a,0);}}};
 if(pr<1){ // Site stages: slab, frame, cladding rising.
  B(w,.3,d,conc,0,.15,0);const top=h*Math.min(1,Math.max(.12,pr*1.15)),n=Math.max(1,Math.round(w/4));for(let i=0;i<=n;i++)for(const z of [-d/2+.2,d/2-.2]){B(.2,top,.2,yl,-w/2+.2+i*(w-.4)/n,top/2,z);}for(let y=2.4;y<top;y+=2.4)for(const z of [-d/2+.2,d/2-.2])B(w,.14,.14,yl,0,y,z);if(pr>.3)hull(w-.7,Math.max(.6,h*Math.min(1,(pr-.3)*1.3)),d-.7);
  if(b.w>8)lattice(w/2-.8,d/2-.8,1,h+7),B(Math.min(12,w),.3,.3,yl,w/2-.8-Math.min(12,w)/3,h+7.1,d/2-.8);for(let i=0;i<3;i++)B(1.4,.5,.9,dk,-w/2+1.4+i*1.7,.55,-d/2+1);const o=fuse(T,g);o.position.set(b.x,0,b.z);return o;}
 const own=BODIES[id];
 if(own){const cloth=[mat('cl0',0x6b3a2c,{rough:.95}),mat('cl1',0x3c5566,{rough:.95}),mat('cl2',0x8a7a46,{rough:.95})];
  own({T,g,w,d,h,put,B,C,hull,skirt,pipe,vault,ribs,panes,porch,roof,mast,dish,tank,lattice,m,dk,win,yl,steel,conc,red,cloth,cubes:[mat('cb0',0x6a4632,{rough:.9,metal:.3}),mat('cb1',0x5b6468,{rough:.8,metal:.5}),mat('cb2',0x6e6a3e,{rough:.9,metal:.3})],
   kitTank:mat('tk'+b.kit,kit,{rough:.6,metal:.35}),blue:mat('pblue',0x2f5368,{rough:.55,metal:.3}),green:mat('gled',0x021007,{emissive:0x4dff9a,glow:2}),amber:mat('amb',0x1a0d02,{emissive:0xffa030,glow:2}),cool:mat('cool',0x061014,{emissive:0xa8dcff,glow:1.1}),ember:mat('ember',0x1c0500,{emissive:0xff6a1e,glow:2.2}),
   white:mat('dome0',0xaeb8b6,{rough:.35,metal:.3}),frost:mat('frost',0xb6c3c8,{rough:.4,metal:.35}),olive:mat('oliv',0x575c43,{rough:.8,metal:.2}),sand:mat('sand',0x8b7d5c,{rough:.98}),brick:mat('brick',0x6b4a3a,{rough:.95}),rust:mat('rust',0x7a4a2c,{rough:.9,metal:.3}),earth:mat('earth',0x5d564a,{rough:1}),wood:mat('plank',0x6d5539,{rough:.9}),hole:mat('hole',0x0b0d0e,{rough:.95}),amberPaint:mat('apaint',0xa86f1f,{rough:.6,metal:.25}),
   water:mat('basin',0x1b3a3c,{rough:.08,metal:.4}),glass:mat('conco',0xb9d0d8,{rough:.08,opacity:.26,emissive:0xffd9a0,glow:.18}),
   hoop:(r,t,x,y,z,ax='x')=>ax==='y'?put(new T.TorusGeometry(r,t,8,36),dk,x,y,z,Math.PI/2):put(new T.TorusGeometry(r,t,6,24,Math.PI),dk,x,y,z,0,Math.PI/2),
   saw:(x,y,z,W,L)=>{const e=new T.CylinderGeometry(1,1,L,3,1);e.scale(W*.52,1,.9);e.rotateX(Math.PI/2);put(e,dk,x,y+.25,z);},
   bush:(x,y,z,r)=>{for(let i=0;i<4;i++)put(new T.IcosahedronGeometry(r*(.7+i%3*.15),1),mat(i%2?'crop':'crop2',i%2?0x3f7a3a:0x6b8f3c,{rough:.9}),x+Math.cos(i*1.7)*r*.5,y+(i%2)*r*.35,z+Math.sin(i*1.7)*r*.5,i,i*2);},
   ore:(x,z)=>{for(let i=0;i<9;i++){const e=new T.IcosahedronGeometry(.45+(seed>>i)%4*.11,1);e.scale(1.2,.75,1);put(e,mat('ore',0x5a4a3c,{rough:.98}),x+Math.cos(i*2.4)*(.25*Math.sqrt(i)),.6+(i<3?.45:0),z+Math.sin(i*2.4)*(.25*Math.sqrt(i)),i,i);}},
   cross:(x,y,z,s,ax='z')=>{if(ax==='x'){B(.06,s*1.7,s*.5,red,x,y,z);B(.06,s*.5,s*1.7,red,x,y,z);}else{B(s*1.7,s*.5,.06,red,x,y,z-.08);B(s*.5,s*1.7,.06,red,x,y,z-.08);}},
   beam:(a,c,r,q)=>{const A=new T.Vector3(...a),D=new T.Vector3(...c).sub(A),o=put(new T.CylinderGeometry(r,r,D.length(),8),q,0,0,0);o.position.copy(A).addScaledVector(D,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());}});
  // A piece sent far away is a piece this plot does not need (a pane behind the door).
  for(const o of [...g.children])if(Math.abs(o.position.x)>500||Math.abs(o.position.y)>500){g.remove(o);o.geometry.dispose();}}
 else if(id==='CB-SUP-06'){C(w*.2,w*.46,h*.72,m,0,h*.36,0,28);C(w*.24,w*.2,h*.12,dk,0,h*.76,0,28);C(w*.16,w*.22,h*.16,m,0,h*.9,0,28);for(let i=0;i<8;i++){const a=i*Math.PI/4;B(1.6,h*.55,2.2,dk,Math.sin(a)*w*.36,h*.27,Math.cos(a)*w*.36,a);pipe(.5,h*.5,steel,Math.sin(a+.4)*w*.33,h*.25,Math.cos(a+.4)*w*.33,'y');}for(let i=0;i<42;i++){const a=i*.45;B(.9,.5,.1,win,Math.sin(a)*w*.345,h*.18+i%6*2.1,Math.cos(a)*w*.345,a);}for(let i=0;i<4;i++)put(new T.TorusGeometry(w*(.43-i*.06),.22,8,48),dk,0,h*(.06+i*.17),0,Math.PI/2);mast(w*.12,0,h*.97,6);}
 else if(id==='CB-DEF-01'){B(w,h,1.2,mat('conc',0x7a786f,{rough:.95}),0,h/2,0);for(let i=0;i<4;i++)B(.4,h+.5,1.7,dk,-w/2+i*w/3,h/2,0);B(w,.12,.5,yl,0,h+.05,0);}
 else if(id==='CB-DEF-02'){for(const s of [-1,1])hull(w*.24,h+1.4,d,s*w*.38,0,0,m,.3);B(w,1.1,d*.6,dk,0,h+.9,0);for(let i=0;i<6;i++)B(w*.54,.5,.24,i%2?yl:dk,0,.35+i*.55,-d*.2);B(w*.5,.14,.1,red,0,h+.5,-d*.31);}
 else if(id==='CB-DEF-03'){B(w,.7,d,conc,0,.35,0);B(1.4,.5,1.4,dk,0,.95,0);const q=buildSentry();q.scale.setScalar(1.15);q.position.y=1.2;q.rotation.y=Math.PI;g.add(q);}
 else if(id==='CB-DEF-04'){lattice(0,0,3,h-2.4);hull(4,2.4,4,0,h-2.4,0,m,.3);B(3.8,.6,4.1,win,0,h-1.2,0);B(4.4,.12,4.4,dk,0,h-2.45,0);for(const s of [-1,1])C(.3,.38,.5,win,s*1.5,h+.25,-1.5,14);mast(0,1,h,3);for(let y=.4;y<h-2.4;y+=.45)B(.6,.05,.05,dk,0,y,-1.62);}
 else if(id==='CB-DEF-08'){hull(w,h*.7,d);skirt(w,d);porch();lattice(w*.2,d*.15,1.2,h+4);dish(w*.2,h+4,d*.15,2,1);mast(-w*.3,d*.2,h*.7,6);}
 else if(id==='CB-SPA-01'){B(w,.4,d,conc,0,.2,0);const o=put(new T.RingGeometry(w*.28,w*.33,40),yl,0,.42,0,-Math.PI/2);o.castShadow=false;for(const x of [-1,1])for(const z of [-1,1])C(.14,.18,.35,red,x*(w/2-.5),.55,z*(d/2-.5),10);for(const x of [-1,1])for(let i=0;i<5;i++)B(.35,.02,1.4,yl,x*(w/2-.9),.41,-d/2+2+i*(d-4)/4);const s=buildDropship();s.position.y=.4;g.position.set(b.x,0,b.z);const f=fuse(T,g);f.position.copy(g.position);s.position.set(0,.4,0);f.add(s);return f;}
 else if(id==='CB-SPA-03'){vault(Math.min(w,d*2)/2,d,m,0,0,0,'z');for(let i=0;i<5;i++)put(new T.TorusGeometry(w/2+.05,.14,6,28,Math.PI),dk,0,0,-d/2+i*d/4);B(w*.62,h*.72,.1,mat('hole',0x0b0d0e,{rough:.95}),0,h*.36,-d/2-.06);for(let i=0;i<4;i++)B(w*.62,.08,.14,yl,0,h*.72-i*.5,-d/2-.1);}
 else if(cat==='agriculture'&&/01|02|03/.test(id)){B(w,1,d,m,0,.5,0);B(w+.2,.14,d+.2,dk,0,1.02,0);const n=Math.max(1,Math.round(d/5)),r=Math.min(2.4,(d-.4)/n/2),glass=mat('green',0x9fd0a8,{rough:.12,opacity:.34,emissive:0x74c08a,glow:.3});for(let i=0;i<n;i++){const z=-d/2+(i+.5)*d/n;vault(r,w-.7,glass,0,1.08,z);for(let k=0;k<=Math.round(w/2);k++)put(new T.TorusGeometry(r+.03,.05,6,20,Math.PI),steel,-w/2+.35+k*(w-.7)/Math.round(w/2),1.08,z,0,Math.PI/2);for(const s of [-1,1]){B(w-1.2,.3,r*.6,dk,0,1.2,z+s*r*.45);for(let k=0;k<w*2;k++){const e=new T.IcosahedronGeometry(.2+(k*7+seed)%5*.05,0);put(e,mat(k%3?'crop':'crop2',k%3?0x3f7a3a:0x6b8f3c,{rough:.9}),-w/2+.8+k*(w-1.6)/(w*2),1.5,z+s*r*.45,k,k*2,0);}}B(w-1.4,.06,.12,mat('grow',0x2a0c24,{emissive:0xff8ad8,glow:1.1}),0,1+r*.86,z);}porch();}
 else if(id==='CB-SUP-02'||id==='CB-SUP-08'||id==='CB-LOG-03'){B(w+.3,.3,d+.3,conc,0,.15,0);const n=Math.max(1,Math.floor(w/1.6));for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;hull(w/n-.25,h*.62,d*.72,x,.3,0,i%2?steel:m,.2);for(let k=0;k<4;k++)B(w/n*.55,.07,.06,dk,x,.9+k*.25,-d*.37);B(.14,.14,.05,i%3?mat('gled',0x021007,{emissive:0x4dff9a,glow:2}):red,x,h*.5,-d*.37);}pipe(.14,w,yl,0,h*.62+.5,d*.2);}
 else if(cat==='life_support'){hull(w,h*.6,d*.62,0,0,d*.17);skirt(w,d);const n=Math.max(1,Math.floor(w/3.4)),r=Math.min(1.35,d*.19);for(let i=0;i<n;i++)tank(r,h*.82,-w/2+(i+.5)*w/n+(n===1?w*.24:0),-d/2+r+.15,i%2?steel:mat('tk'+b.kit,kit,{rough:.6,metal:.35}));pipe(.16,w*.9,yl,0,h*.6+.25,-d*.05);pipe(.12,w*.9,steel,0,h*.6+.55,-d*.05);for(const s of [-1,1])for(let k=0;k<3;k++)B(.06,.5,d*.4,dk,s*(w/2-.02),h*.2+k*.6,d*.17);roof(w*.8,d*.4,h*.6,2);panes(w,d+.0,1,h*.38);if(id==='CB-SUP-01'||id==='CB-SUP-05'){C(.5,.75,h,dk,w*.32,h*.95,d*.22,16);put(new T.TorusGeometry(.52,.07,6,20),yl,w*.32,h*1.4,d*.22,Math.PI/2);}}
 else if(id==='CB-IND-01'||id==='CB-IND-02'){B(w,.5,d,conc,0,.25,0);lattice(0,0,Math.min(3.4,w*.4),h*2.1);C(.28,.28,h*1.8,steel,0,h*.9,0,14);C(.8,.5,1.2,dk,0,h*1.5,0,14);put(new T.CylinderGeometry(.9,.9,.3,20),yl,0,h*2.1+.4,0,0,0,Math.PI/2);hull(w*.32,h*.7,d*.4,-w*.31,.5,d*.22);tank(1,h*.6,w*.33,d*.28);B(1.1,.25,d*.72,dk,w*.3,1.9,-d*.1,0,.3);for(let i=0;i<6;i++){const e=new T.IcosahedronGeometry(.7+(seed>>i)%4*.12,0);e.scale(1.2,.7,1);put(e,mat('ore',0x5a4a3c,{rough:.98}),w*.3+(i%3-1)*.7,.7,-d*.42+(i%2)*.6,i);}mast(w*.1,0,h*2.1,2);}
 else if(cat==='industry'){hull(w,h,d*.8,0,0,d*.08);skirt(w,d*.9);ribs(w*.96,h*.86,d*.84,Math.max(2,Math.round(w/3)));const n=Math.max(2,Math.round(w/4));for(let i=0;i<n;i++){const e=new T.CylinderGeometry(1,1,d*.7,3,1);e.scale(w/n*.42,1,.9);e.rotateX(Math.PI/2);put(e,dk,-w/2+(i+.5)*w/n,h+.25,d*.08);}C(.6,.85,h*1.5,steel,w/2-1.4,h*1.3,d/2-1.4,18);C(.42,.6,h*1.2,dk,w/2-3.1,h*1.2,d/2-1.4,18);for(const k of [1,1.6])put(new T.TorusGeometry(.72,.07,6,20),yl,w/2-1.4,h*k,d/2-1.4,Math.PI/2);tank(1,h*.7,-w/2+1.2,-d/2+1.1);pipe(.2,w*.7,yl,w*.1,h*.8,-d/2+.6);pipe(.14,w*.7,steel,w*.1,h*.8-.5,-d/2+.6);for(let i=0;i<3;i++)B(.12,h*.8,.12,dk,-w*.2+i*w*.3,h*.4,-d/2+.6);for(let i=0;i<Math.round(w/2.6);i++)if((i+seed)%4)B(1.25,.6,.06,win,-w*.4+i*2.6,h*.62,d*.08-d*.4-.1);porch(-d/2+.1,w*.1);}
 else if(id==='CB-LOG-01'){hull(w,h*.8,d*.55,0,0,d*.2);skirt(w,d*.98);porch(-d*.07,-w*.25);const cols=[0x7c4a2c,0x4e6168,0x6f7050,0x8a7a3c];for(let i=0;i<5;i++){const q=mat('ct'+i%4,cols[(i+seed)%4],{rough:.75,metal:.3}),x=-w*.32+(i%3)*w*.32,y=i<3?.65:1.95,z=-d*.36;B(w*.29,1.25,2.1,q,x,y,z);for(let k=0;k<6;k++)B(.07,1.1,2.16,dk,x-w*.12+k*w*.048,y,z);}}
 else if(id==='CB-LOG-02'){B(w,.35,d,conc,0,.17,0);for(const x of [-1,1])tank(Math.min(w,d)*.22,h*1.1,x*w*.25,d*.08,x<0?steel:mat('tk'+b.kit,kit,{rough:.6,metal:.35}));pipe(.16,w*.8,yl,0,.9,-d*.3);for(let i=0;i<4;i++)B(.5,.6,.3,i%2?red:dk,-w*.3+i*w*.2,.9,-d*.32);}
 else if(id==='CB-SOC-05'){B(w,.4,d,conc,0,.2,0);vault(d/2-.2,w-.3,mat('conco',0xb9d0d8,{rough:.08,opacity:.26,emissive:0xffd9a0,glow:.18}),0,.4,0);for(let i=0;i<=6;i++)put(new T.TorusGeometry(d/2-.15,.13,8,30,Math.PI),steel,-w/2+.2+i*(w-.4)/6,.4,0,0,Math.PI/2);for(let i=0;i<4;i++){B(1.8,.45,.6,dk,-w*.3+i*w*.2,.62,i%2?1.4:-1.4);put(new T.IcosahedronGeometry(.6,1),mat('crop',0x3f7a3a,{rough:.9}),-w*.3+i*w*.2,1.3,i%2?-1.4:1.4);}porch();}
 else if(id==='CB-SOC-04'){hull(w*.8,h,d,0,0,0,m,1.6);skirt(w*.8,d);porch();B(.9,h*.6,.08,win,0,h*.62,d/2+.1);for(const s of [-1,1])for(let i=0;i<3;i++)B(.06,1.6,.4,win,s*(w*.4-.12),1.9,-d*.28+i*d*.28);C(.05,.1,3.4,steel,0,h+1.7,-d*.3,8);}
 else if(cat==='habitat'&&!/04|05/.test(id)){const n=Math.max(1,Math.round(d/5)),r=Math.min(h*.62,d/n/2-.05);B(w,.5,d,dk,0,.25,0);for(let i=0;i<n;i++){const z=-d/2+(i+.5)*d/n;B(w-.3,h-r,r*2-.1,m,0,(h-r)/2+.3,z);vault(r,w-.3,m,0,h-r+.3,z);for(let k=0;k<=Math.round(w/2.6);k++){const x=-w/2+.2+k*(w-.4)/Math.round(w/2.6);put(new T.TorusGeometry(r+.03,.1,6,24,Math.PI),dk,x,h-r+.3,z,0,Math.PI/2);for(const s of [-1,1])B(.2,h-r,.14,dk,x,(h-r)/2+.3,z+s*r);}}panes(w,d-.1,1,2);porch();roof(w*.7,d*.25,h+.25,2);mast(w*.38,d*.1,h*.8,3);}
 else{const levels=Math.max(1,Math.round(h/3.4)),step=levels>1&&w>9;hull(w,step?h*.62:h,d);if(step)hull(w*.62,h*.42,d*.8,-w*.14,h*.6,0);skirt(w,d);ribs(w*.97,(step?h*.62:h)*.88,d,Math.max(2,Math.round(w/2.9)));panes(w*.95,d,step?Math.max(1,levels-1):levels);if(step)for(let i=0;i<Math.round(w*.2);i++)for(const s of [-1,1])B(1.2,.6,.06,win,-w*.4+i*2.6,h*.8,s*(d*.4+.05));porch();roof(w*.8,d*.8,step?h*.62:h,step?2:4);
  if(cat==='science_medical'){const e=new T.SphereGeometry(Math.min(w,d)*.24,24,10,0,Math.PI*2,0,Math.PI/2);put(e,mat('dome0',0xaeb8b6,{rough:.35,metal:.3}),w*.24,step?h*.6:h-.05,d*.05);B(.9,.28,.06,/QUAR|03|05/.test(id)?mat('amb',0x1a0d02,{emissive:0xffa030,glow:2}):red,-2.4,2.4,-d/2-.16);if(!/03|05/.test(id))B(.28,.9,.06,red,-2.4,2.4,-d/2-.16);}
  if(cat==='administration'||cat==='space_transport')dish(w*.3,step?h*.6:h,d*.1,1.5),mast(-w*.36,d*.25,h*.95,5);
  if(cat==='defense'){for(let i=0;i<5;i++)B(1.1,.45,.5,mat('sand',0x8b7d5c,{rough:.98}),1.9+i%3*.95-.5*(i>2?1:0)*-.5,.24+(i>2?.43:0),-d/2-.3);mast(w*.36,d*.2,h*.95,4);}}
 const out=fuse(T,g);out.position.set(b.x,0,b.z);out.rotation.y=b.yaw??0;return out;
}

const envs=new Map();export function environmentFor(T,renderer,key,o){if(!envs.has(key))envs.set(key,createEnvironment(T,renderer,o).texture);return envs.get(key);}
export function createSiteView(T,scene,site,{sky:skyName=null,hazard=null,quality=1,renderer=null,motorPaint=null}={}){
 const root=new T.Group();scene.add(root);const pal=PALETTES[site.look??site.env]??PALETTES.colony,own=[],ctx={n:0,own,rock:null,specimens:[]},S={...(SKIES[skyName]??SKIES.night),...(site.underwater?DEEP:HAZARD_SKY[hazard]??{})};
 const keep=o=>{own.push(o);return o;},outdoor=!site.indoor||site.rooms.some(r=>r.open);
 const outsideAt=eye=>site.outdoorAt?site.outdoorAt(eye.x,eye.z):!site.indoor||Boolean(site.rooms.find(r=>r.open&&Math.abs(r.x-eye.x)<5.2&&Math.abs(r.z-eye.z)<5.2));
 // Sculpted fossils carry their own relief; wall tiles would paint false ribs across it.
 const sculpture=(slot,color)=>keep(new T.MeshStandardMaterial({name:'derelict-sculpture:'+slot,color,roughness:1,metalness:0,vertexColors:true}));
 const height=site.height,grown=['resin','bio','derelict'].includes(pal.style),wallM=keep(enhance(new T.MeshStandardMaterial(wallTex(T,pal)),grown?'resin':'world')),floorM=keep(enhance(new T.MeshStandardMaterial(floorTex(T,pal)),'floor'));wallM.normalScale.setScalar(grown?1.5:.9);floorM.normalScale.setScalar(grown?1.4:.6);
 const mesh=(g,m,cast=true)=>{const o=new T.Mesh(keep(g),m);o.castShadow=cast;o.receiveShadow=true;root.add(o);return o;};
 ctx.rock=keep(enhance(new T.MeshStandardMaterial({...groundTex(T),color:new T.Color(S.ground).multiplyScalar(.95)}),'ground'));ctx.rock.normalScale.setScalar(1.5);
 let slide=null;const doors=[],spin=[],lampMeshes=[];let dimmed=false,ground=null,skyMesh=null,weather=null,sun=null,archiveAirlock=null,parkedLoader=null;
 const walls=site.boxes.filter(b=>['wall','lintel','fence'].includes(b.mat));
 const structure=walls.length?mesh(mergeBoxes(T,walls,height>4?5.2:3.4),wallM):null,props=[];
 if(site.indoor){
  const half=CELL/2,adapted=Boolean(site.authored||site.deckBounds);
  const floorRects=site.floorRects??site.rooms.filter(r=>!r.pit&&(!site.derelict||!r.open)&&(!site.passages||!r.open&&r.kind!=='corridor')).map(r=>({minX:r.x-half,maxX:r.x+half,minZ:r.z-half,maxZ:r.z+half,y:0,deck:r.deck}));
  const roofRects=site.roofRects??site.rooms.filter(r=>!r.open&&!(site.passages&&r.kind==='corridor')&&r.id!==site.opsArchitecture?.room).map(r=>({minX:r.x-half,maxX:r.x+half,minZ:r.z-half,maxZ:r.z+half,y:r.tall??height,deck:r.deck}));
  const slabs=(rects,ceiling,m)=>{const {pieces,openings}=adapted?cutShaftSlabs(site,rects,{ceiling}):{pieces:rects,openings:[]},g=new T.Group();
   if(pieces.length){const o=mesh(mergeBoxes(T,pieces.map(r=>({min:[r.minX,ceiling?r.y:(r.y??0)-.3,r.minZ],max:[r.maxX,ceiling?r.y+.3:r.y??0,r.maxZ]})),5),m,false);g.add(o);}
   for(const w of openings){const r=rects.find(r=>(r.deck===undefined||r.deck===w.deck)&&w.x>=r.minX-.8&&w.x<=r.maxX+.8&&w.z>=r.minZ-.8&&w.z<=r.maxZ+.8);if(r){const o=mesh(shaftCollarGeometry(T,w,(r.y??0)+.01),m,false);g.add(o);}}
   root.add(g);return g;};
  root.userData.floor=slabs(floorRects,false,floorM);
  const ceilM=keep(enhance(new T.MeshStandardMaterial(floorTex(T,pal,pal.ceil)),'world'));root.userData.roof=slabs(roofRects,true,ceilM);
  // Structure breaks the flat walls: ribs, ceiling beams, ducts and cable runs.
  const ribs=[],pipes=[];const free=(r,dx,dz)=>{const n=site.rooms.find(q=>q.gx===r.gx+dx&&q.gz===r.gz+dz);return !n||!site.links.some(l=>l.wide&&((l.a===r.id&&l.b===n.id)||(l.b===r.id&&l.a===n.id)));};
  for(const r of site.rooms){if(site.authored||site.derelict||r.open||r.id===site.opsArchitecture?.room||site.passages&&r.kind==='corridor')continue;const height=r.tall??site.height;for(const s of [-1,1]){for(const o of [-1,1]){if(free(r,s,0))ribs.push({min:[r.x+s*4.8-(s>0?.22:0),0,r.z+o*1.75-.16],max:[r.x+s*4.8+(s>0?0:.22),height,r.z+o*1.75+.16]});if(free(r,0,s))ribs.push({min:[r.x+o*1.75-.16,0,r.z+s*4.8-(s>0?.22:0)],max:[r.x+o*1.75+.16,height,r.z+s*4.8+(s>0?0:.22)]});}
    ribs.push({min:[r.x-4.8,height-.22,r.z+s*1.75-.13],max:[r.x+4.8,height,r.z+s*1.75+.13]});pipes.push({min:[r.x-5,height-.46,r.z+s*3.4-.17],max:[r.x+5,height-.12,r.z+s*3.4+.17]});}}
  if(ribs.length)mesh(mergeBoxes(T,ribs,2.6),keep(enhance(new T.MeshStandardMaterial({color:grown?0x8a8578:0xa9b2b4,map:wallM.map,normalMap:wallM.normalMap,roughnessMap:wallM.roughnessMap,metalnessMap:wallM.metalnessMap,roughness:1,metalness:1}),grown?'resin':'world')));if(pipes.length)mesh(mergeBoxes(T,pipes,1.4),mat('duct',pal.style==='resin'?0x1f1c19:0x4a5052,{rough:.5,metal:.45}));
  const pressed=(pal.style==='colony'||pal.style==='ship')&&machineReady('colony_door')&&site.doors.length;
  if(pressed){const at=site.doors.map(d=>({x:d.x,z:d.z,yaw:d.axis==='x'?Math.PI/2:0,sx:site.authored?d.width/2.4:1}));root.add(buildMany('colony_door',at,{only:['frame']}));site.doors.forEach((d,i)=>{const g=new T.Group();g.position.set(d.x,0,d.z);if(d.axis==='x')g.rotation.y=Math.PI/2;const lm=new T.Mesh(new T.BoxGeometry(.36,.07,.86),mat('dl0',0x021007,{emissive:0x4dff9a,glow:1.8}));lm.position.set(0,2.72,0);g.add(lm);root.add(g);doors.push({d,lm,i,open:-1});});slide=[1,-1].map(s=>{const g=buildMany('colony_door',at,{only:[s>0?'leaf_l':'leaf_r']});for(const m of g.children)m.frustumCulled=false;root.add(g);return {s,g};});}
  else for(const d of site.doors){const g=new T.Group();g.position.set(d.x,0,d.z);if(d.axis==='x')g.rotation.y=Math.PI/2;const leaves=[-1,1].map(s=>{const o=new T.Group();const pnl=new T.Mesh(new T.BoxGeometry(d.width/2,2.5,.14),pal.style==='resin'?mat('resin',0x2b241d,{rough:.26,metal:.2}):mat('door'+pal.style,{bio:0x34362f}[pal.style]??0x5b625a,{rough:.55,metal:.45}));pnl.position.set(s*d.width/4,1.25,0);pnl.castShadow=pnl.receiveShadow=true;o.add(pnl);const st=new T.Mesh(new T.BoxGeometry(.3,.5,.16),mat('pdark',0x24282a,{rough:.6,metal:.4}));st.position.set(s*.24,1.3,0);o.add(st);const wn=new T.Mesh(new T.BoxGeometry(.4,.26,.15),mat('dwin',0x10181c,{rough:.1,metal:.6}));wn.position.set(s*.72,1.75,0);o.add(wn);g.add(o);return o;});
   const lm=new T.Mesh(new T.BoxGeometry(.5,.07,.5),mat('dl0',0x021007,{emissive:0x4dff9a,glow:1.8}));lm.position.set(0,2.58,0);g.add(lm);const frame=pal.style==='bio'||pal.style==='resin'?mat('bio',0x3d3f38,{rough:.42,metal:.3}):mat('pyl',0xb08a2c,{rough:.6,metal:.25});for(const s of [-1,1]){const j=new T.Mesh(new T.BoxGeometry(.12,2.6,.56),frame);j.position.set(s*(d.width/2+.02),1.3,0);j.castShadow=true;g.add(j);}if(pal.style==='resin')for(const [i,o] of leaves.entries())for(let k=0;k<17;k++){const s=i?1:-1,n=k*1.7+i*5.3+d.x,e=new T.TubeGeometry(new T.CatmullRomCurve3([0,.33,.66,1].map(q=>new T.Vector3(s*(q*d.width/2+.02),.08+k*.15+Math.sin(n*2.1+q*4)*.24+q*Math.sin(n*3)*.4,(k%2?1:-1)*(.06+Math.sin(q*3.1)*(.05+k%4*.02))))),10,.022+k%5*.013,7);keep(e);const v=new T.Mesh(e,mat('resin',0x2b241d,{rough:.26,metal:.2}));v.castShadow=true;o.add(v);}root.add(g);doors.push({d,leaves,lm});}
  for(const v of site.vents){const o=new T.Mesh(new T.BoxGeometry(1.1,.06,1.1),mat('pdark',0x24282a,{rough:.6,metal:.4}));o.position.set(v.x,height-.02,v.z);root.add(o);props.push(o);for(let i=0;i<5;i++){const s=new T.Mesh(new T.BoxGeometry(1,.05,.06),mat('steel',0x6c7375,{rough:.55,metal:.45}));s.position.set(v.x,height-.06,v.z-.4+i*.2);root.add(s);props.push(s);}}
 }
 for(const p of site.props)if(p.kind!=='tree'&&!p.live){const g=buildProp(T,p,ctx);if(p.kind==='loader'&&site.airlock){parkedLoader=g;g.name='parked-loader';}root.add(g);if(site.indoor&&g!==parkedLoader&&g.children.length)props.push(g);}
 const furniture=buildFurniture(T,site,ctx);root.add(furniture);
 const hadleyOps=createHadleyOpsView(T,site,own);if(hadleyOps)root.add(hadleyOps.root);
 const sentryCommand=site.sentryConsole?createSentryCommandView(T,site.sentryConsole,own):null;if(sentryCommand)root.add(sentryCommand.root);
 const street=[];
 if(site.corridor&&machineReady(site.corridor.id))root.add(buildMany(site.corridor.id,site.passages.flatMap(p=>[-3.75,-1.25,1.25,3.75].map(o=>({x:p.x+(p.axis==='x'?o:0),z:p.z+(p.axis==='z'?o:0),yaw:p.axis==='x'?0:Math.PI/2})))));
 else if(site.passages&&machineReady('colony_corridor'))root.add(buildMany('colony_corridor',site.passages.flatMap(p=>[-2.4,2.4].map(o=>({x:p.x+(p.axis==='x'?o:0),z:p.z+(p.axis==='z'?o:0),yaw:p.axis==='x'?Math.PI/2:0,sz:1.2})))));
 if(site.decor)for(const id of new Set(site.decor.map(q=>q.id)))if(machineReady(id)){const list=site.decor.filter(q=>q.id===id),slots=id.startsWith('derelict_')?{fossil:sculpture('fossil',0x48463f),carbon:sculpture('carbon',0x242622)}:null,g=buildMany(id,list,{cut:list[0].front?[-1.3,-.05,4,1.3,2.62,7]:null,slots});root.add(g);street.push(g);}
 if(site.derelict){
  const fossil=sculpture('fossil',0x48463f),slots={fossil};
  if(machineReady('derelict_arch')){const at=site.derelictRibs.flatMap(q=>[-3,0,3].map(z=>({x:q.x,z:q.z+z,s:q.height/5.3,sx:1,sz:1})));root.add(buildMany('derelict_arch',at,{slots}));}
  if(machineReady('derelict_wall')){const at=[];for(const q of site.rooms.filter(q=>!q.open))for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){const linked=site.links.some(l=>[l.a,l.b].includes(q.id)&&site.rooms.some(r=>r.id!==q.id&&[l.a,l.b].includes(r.id)&&r.gx===q.gx+dx&&r.gz===q.gz+dz));for(const o of [-3.75,-1.25,1.25,3.75]){if(linked&&Math.abs(o)<2)continue;at.push({x:q.x+dx*4.65+(dz?o:0),z:q.z+dz*4.65+(dx?o:0),yaw:dx?-dx*Math.PI/2:dz>0?Math.PI:0,s:(q.tall??site.height)/5.3,sx:1,sz:1});}}root.add(buildMany('derelict_wall',at,{slots}));}
 }
 if(site.airlock&&machineReady('sulaco_airlock')){const g=buildMachine('sulaco_airlock');g.position.set(site.airlock.x,0,site.airlock.z);root.add(g);archiveAirlock={root:g,leaves:['leaf_l','leaf_r'].map(name=>{const leaf=g.getObjectByName(name);return {leaf,x:leaf.position.x,s:name==='leaf_l'?1:-1};})};}
 if(site.shuttle&&machineReady(site.shuttle.id)){const q=site.shuttle,g=buildMachine(q.id);g.name='narcissus-berth';g.position.set(q.x,q.y,q.z);g.rotation.y=q.yaw;g.scale.setScalar(q.scale);root.add(g);}
 if(site.horizon&&machineReady(site.horizon.id)){const q=site.horizon,g=buildMany(q.id,[{x:q.x,y:-6,z:q.z,yaw:q.yaw,s:q.scale}],{shadow:false});for(const m of g.children){const lit=m.material.emissiveIntensity>0;m.material=keep(new T.MeshStandardMaterial({color:new T.Color(S.low).multiplyScalar(.6),roughness:1,emissive:lit?0xffc27a:new T.Color(S.low),emissiveIntensity:lit?.9:.16,fog:false}));m.receiveShadow=false;}root.add(g);street.push(g);}
 if(site.flora){
  // The field's high-dose zones correspond to the existing standing crop.
  const wheat=site.id==='homage-planet4',stations=wheat?surfaceShelters(site):[];
  const exposed=(x,z)=>!wheat||highGrass(x,z)&&stations.every(p=>Math.hypot(x-p.x,z-p.z)>=p.radius);
  root.add(buildTrees(T,site.props.filter(p=>p.kind==='tree'),keep));root.add(buildGrass(T,{ground:site.ground,bounds:site.bounds,color:site.flora==='conifer'?0xb8a868:0x9c9468,count:Math.round((quality>.5?11000:wheat?7500:3500)*quality),tall:site.flora==='conifer'?1.15:.7,clear:(x,z)=>exposed(x,z)&&!site.boxes.some(b=>x>b.min[0]&&x<b.max[0]&&z>b.min[2]&&z<b.max[2])&&Math.hypot(x,z+52)>5},keep));}
 for(const l of site.lamps){if(l.bare)continue;const m=mat('tube'+(l.flicker?'f':''),0xffffff,{emissive:pal.lamp,glow:l.flicker?.7:2.4});const o=new T.Mesh(l.outdoor?new T.SphereGeometry(.16,10,8):new T.BoxGeometry(2.2,.09,.3),m);o.position.set(l.x,l.y,l.z);o.userData.outdoor=l.outdoor;root.add(o);keep(o.geometry);lampMeshes.push(o);}
 if(outdoor){
  skyMesh=buildSky(T,S,site.seed);root.add(skyMesh);
  const {minX,maxX,minZ,maxZ}=site.exterior?.bounds??site.bounds,W=Math.max(maxX-minX,maxZ-minZ)+(site.horizon?620:site.colony?260:200),seg=site.yard?quality>.5?170:110:site.horizon?130:site.indoor?40:Math.round(110*Math.max(.6,quality)),g=new T.PlaneGeometry(W,W,seg,seg);g.rotateX(-Math.PI/2);const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2,p=g.attributes.position,col=[],c0=new T.Color(S.ground),r=rng('g'+site.id);
  const far=(x,z)=>{const dx=Math.max(minX-x,x-maxX,0),dz=Math.max(minZ-z,z-maxZ,0),d=Math.max(0,Math.hypot(dx,dz)-(site.horizon?14:0));return d<=0?0:Math.min(26,d*d*.006+d*.12)*(.45+.55*Math.sin(x*.045+z*.03)*Math.sin(z*.06-x*.021)+.25);};
  for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i)+cz,h=far(x,z)*(site.horizon?.16:1);p.setXYZ(i,x,(site.indoor?(site.passages||site.derelict?-.04:-.34):site.ground(x,z))+Math.max(0,h),z);const k=.82+r()*.2+Math.sin(x*.11)*Math.sin(z*.09)*.12;col.push(c0.r*k,c0.g*k,c0.b*k);}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*W/6,uv.getY(i)*W/6);
  ground=mesh(g,keep(enhance(new T.MeshStandardMaterial({...groundTex(T),vertexColors:true}),'ground')),false);
  if(site.yard)site.reland=()=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,site.ground(x,z)+Math.max(0,far(x,z)));}a.needsUpdate=true;g.computeVertexNormals();};
  sun=new T.DirectionalLight(S.sun,S.power*(site.indoor?.5:1.35));sun.position.set(-36,34,48);if(!site.indoor){sun.castShadow=true;sun.shadow.mapSize.set(quality>.8?2048:1024,quality>.8?2048:1024);Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:170});sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;sun.shadow.radius=1.6;}root.add(sun,sun.target);
  const n=Math.round(2600*quality*(S.rain??S.snow??S.dust??0));if(n>0){const q=new Float32Array(n*(S.rain?6:3)),wr=rng('w');for(let i=0;i<n;i++){const x=(wr()-.5)*50,y=wr()*22,z=(wr()-.5)*50;if(S.rain)q.set([x,y,z,x+.05,y-.55,z+.03],i*6);else q.set([x,y,z],i*3);}const wg=keep(new T.BufferGeometry());wg.setAttribute('position',new T.BufferAttribute(q,3));weather=S.rain?new T.LineSegments(wg,keep(new T.LineBasicMaterial({color:S.tint??0x9fb4c2,transparent:true,opacity:.34}))):new T.Points(wg,keep(new T.PointsMaterial({color:S.snow?0xf2f7fa:0xc9ab82,size:site.underwater?.03:S.snow?.06:.045,map:flake(T),alphaTest:.02,depthWrite:false,transparent:true,opacity:.8})));weather.frustumCulled=false;weather.userData={fall:site.underwater?.12:S.rain?17:S.snow?2.2:.5,wind:site.underwater?.2:S.rain?1.5:S.snow?4:6};// A roof keeps the nearest drops out.
   weather.material.onBeforeCompile=q=>{q.uniforms.dry=shared.dry;q.vertexShader='uniform float dry;\n'+q.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nif(length(mvPosition.xyz)<dry)gl_Position=vec4(2.,2.,2.,1.);');};root.add(weather);}
 }
 // The way in.
 if(site.deck!=='C'&&((site.env==='surface'&&!site.colony)||(site.indoor&&site.rooms[0].open&&!lived(site))||site.ship?.full)){const s=paintIssued(T,buildDropship(),'ud4l',motorPaint),at=approachLandingPoint(site);s.position.set(at.x,at.y,at.z);root.add(s);root.userData.arrivalDropship=s;}
 if(site.deck==='C'){
  const s=paintIssued(T,buildDropship(),'ud4l',motorPaint),a=paintIssued(T,buildApc(),'m577',motorPaint),l=paintIssued(T,buildLoader(),'p5000',motorPaint);s.position.set(site.ship.x,0,site.ship.z);s.rotation.y=site.ship.yaw;a.position.set(site.apc.x,0,site.apc.z);a.rotation.y=site.apc.yaw;l.position.set(site.loader.x,site.loader.y,site.loader.z);l.rotation.y=site.loader.yaw;root.add(s,a,l);root.userData.hangarVehicles={dropship:s,apc:a,loader:l};
  const strips=[],mark=(x,z,w,d)=>{strips.push({min:[x-w/2,.006,z-d/2],max:[x+w/2,.014,z+d/2]});};
  for(const x of [-14,14])mark(x,28,.08,18);for(const z of [19,37])mark(0,z,28,.08);
  for(const x of [-2.6,2.6])mark(site.apc.x+x,site.apc.z,.08,9);for(const z of [-4.5,4.5])mark(site.apc.x,site.apc.z+z,5.2,.08);
  mesh(mergeBoxes(T,strips,1),mat('hangar-lines',0xb7a04d,{rough:.85}),false);
 }
 if(site.landmark){const o=buildLandmark(T,site.landmark.id,fuse);o.position.set(site.landmark.x,site.landmark.y,site.landmark.z);root.add(o);}
 if(site.buildings&&!site.yard)for(const b of site.buildings)root.add(buildColonyBuilding(T,b));
 // Streets of the colony: beaten tracks between plots, a post under every lamp, a parked M577 by the way in.
 if(site.colony&&!site.yard){const g=new T.Group(),track=mat('slabr',0x5e5a50,{rough:.98}),pole=mat('pdark',0x24282a,{rough:.6,metal:.4}),yl=mat('pyl',0xb08a2c,{rough:.6,metal:.25}),B=(w,h,d,q,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),q);o.userData.own=true;o.position.set(x,y,z);g.add(o);};
  const rows=new Map();for(const l of site.lamps){if(l.bare)continue;const k=Math.round(l.z);const r=rows.get(k)??{a:l.x,b:l.x,z:l.z};r.a=Math.min(r.a,l.x);r.b=Math.max(r.b,l.x);rows.set(k,r);B(.12,l.y,.12,pole,l.x,l.y/2,l.z);B(.3,.3,.3,yl,l.x,.15,l.z);}
  const first=Math.min(...[...rows.values()].map(r=>r.z)),last=Math.max(...[...rows.values()].map(r=>r.z));for(const r of rows.values())B(Math.max(3,Math.max(r.b,0)-Math.min(r.a,0)+4),.05,2.2,track,(Math.max(r.b,0)+Math.min(r.a,0))/2,.0,r.z-1.2);B(3.6,.055,Math.max(2,first-site.spawn.z+2),track,0,0,(first+site.spawn.z)/2-1);
  for(let z=site.spawn.z;z<first-3;z+=6)for(const s of [-1,1]){B(.1,.9,.1,yl,s*2.6,.45,z);B(.12,.1,.12,mat('win',0x140f05,{emissive:0xffd58a,glow:1.3}),s*2.6,.95,z);}
  const px=-3.6,pz=site.spawn.z+6.8;B(2,2.1,.7,mat('postb',0x4d5a55,{rough:.6,metal:.35}),px,1.05,pz);B(2.2,.14,1.5,yl,px,2.35,pz-.3);B(1.3,.75,.05,mat('scrn',0x031209,{emissive:0x5dffa0,glow:.9}),px,1.55,pz-.37);B(1.5,.1,.5,pole,px,1.05,pz-.55);B(.06,2.6,.06,pole,px+.95,3.2,pz);
  root.add(fuse(T,g));if(!site.m577Cargo){const a=paintIssued(T,buildApc(),'m577',motorPaint);a.position.set(7,0,site.spawn.z+5);a.rotation.y=.5;root.add(a);}}
 const amb=new T.HemisphereLight(outdoor&&!site.indoor?S.sun:0xc4d2dc,outdoor&&!site.indoor?S.ground:0x4c463c,pal.ambient*(site.indoor?1.35:1.25));root.add(amb);
 const pool=Array.from({length:quality>.8?7:quality>.5?5:3},()=>{const l=new T.PointLight(pal.lamp,0,17,1.7);root.add(l);return l;});
 scene.fog=new T.Fog(outdoor&&!site.indoor?new T.Color(S.low).multiplyScalar(.8):pal.fog,site.indoor?(quality>.5?26:14):site.colony?70:26,site.indoor?(quality>.5?95:52):site.colony?260:(S.rain||S.snow||S.dust?120:165));
 if(site.underwater)scene.fog=new T.Fog(0x0f3a41,2,46);
 // Image light and floor mirror.
 const env=renderer?environmentFor(T,renderer,site.indoor&&!site.rooms[0]?.open?'in'+pal.lamp:'out'+S.top,site.indoor&&!site.rooms[0]?.open?{lamp:pal.lamp}:{lamp:S.sun,top:S.top,low:S.low,floor:S.ground}):null;
 scene.environment=env;scene.environmentIntensity=lived(site)?1.5:site.indoor?.55:.7;if(env)amb.intensity*=.75;
 shared.caustic.value=site.underwater?2.4:0;shared.wet.value=site.underwater?0:S.rain?1:S.snow?.35:0;shared.planarOn.value=0;
 const mirror=renderer&&quality>.5&&site.indoor&&!grown?new T.WebGLRenderTarget(quality>.8?960:560,quality>.8?540:315,{type:T.HalfFloatType}):null,mcam=mirror?new T.PerspectiveCamera():null,mm=new T.Matrix4();if(mcam)mcam.layers.enable(2);if(mirror){own.push(mirror);shared.planar.value=mirror.texture;shared.planarMatrix.value=mm;shared.planarOn.value=pal.style==='colony'?.8:1;}else shared.planarMatrix.value=mm;
 const floorMesh=root.userData.floor??null,vt=new T.Vector3(),vd=new T.Vector3();
 const previousEye=new T.Vector3(),previousAim=new T.Vector3(),glass=shared.planarOn.value;
 let lastReflection=-1,previousFov=0,previousAspect=0,reflectionCount=0;
 let time=0,lighting={alarm:0,dark:false,off:false};const sm=new T.Matrix4(),sp=new T.Matrix4();
 function lightAt(eye){
  const {alarm,dark,off}=lighting,near=site.lamps.map(l=>({l,d:(l.x-eye.x)**2+(l.z-eye.z)**2})).sort((a,b)=>a.d-b.d);
  pool.forEach((p,i)=>{const q=near[i];if(!q){p.intensity=0;return;}p.position.set(q.l.x,q.l.y-.35,q.l.z);const f=q.l.flicker?(Math.sin(time*23+i)+Math.sin(time*7.3+q.l.x)>.35?1:.12):1,fade=Math.max(0,1-Math.sqrt(q.d)/34);p.intensity=(q.l.outdoor?26:lived(site)?34:21)*f*fade*(dark?.05:1)*(off&&!q.l.outdoor?i<1?.1:0:1)*(height>4?1.7:1);p.color.set(off||alarm>0&&i%2?0xff3b22:pal.lamp);});
 }

 const deckClip=createDeckClipView(T,renderer,site,own),outdoorDeck=site.exterior?.deck??site.rooms.find(r=>r.open)?.deck;
 deckClip.apply(root,[skyMesh,ground]);deckClip.update(site.spawn);
 if(site.indoor&&renderer){
  const live=new Set(ctx.specimens.map(q=>q.h.root));
  for(const g of furniture.children)if(!live.has(g))props.push(g);
  for(const g of root.children)if(g.name&&machineReady(g.name)&&g.children.length&&g.children.every(o=>o.isInstancedMesh))props.push(g);
  props.push(...lampMeshes,...doors.map(q=>q.lm));
 }
 const visibility=site.indoor&&renderer?createInteriorVisibility(T,scene,root,{walls,structure,props}):null;
 return {root,visibility,precipitation:weather,specimens:ctx.specimens,palette:pal,sky:S,land:new T.Color(S.ground).multiplyScalar(1.15),ambient:amb,sun,
  // Air for the volumetric pass.
  air:{colour:site.underwater?new T.Color(0x0f3a41):new T.Color(site.indoor?pal.fog:S.low).multiplyScalar(site.indoor?.55:.32),density:site.underwater?.075:site.indoor?(lived(site)?.012:grown?.05:.034):S.dust||S.snow?.02:S.rain?.013:.006,maxD:site.indoor?34:60,lights:pool,sun:site.indoor?null:sun,sunPower:.55,floorY:0,sky:outdoor&&!site.underwater?{open:!site.indoor,dir:new T.Vector3(...SUN).normalize(),colour:new T.Color(S.sun),far:new T.Color(S.low).multiplyScalar(.8),tau:new T.Vector3(...opticalDepth(new T.Color(S.top).toArray(),new T.Color(S.low).toArray())),power:S.power*(S.rain||S.dust||S.snow?.55:1)}:null},
  rainy:Boolean(S.rain)&&!site.underwater,
  withCameraLighting(eye,draw){
   const previous=pool.map(p=>({p,position:p.position.clone(),color:p.color.clone(),intensity:p.intensity}));
   try{lightAt(eye);return draw();}finally{visibility?.restore();for(const {p,position,color,intensity} of previous){p.position.copy(position);p.color.copy(color);p.intensity=intensity;p.updateMatrixWorld(true);}}
  },
  get reflectionCount(){return reflectionCount;},
  reflect(camera,hidden=[],policy={}){
   if(!mirror)return;
   if(policy.mirror===false){shared.planarOn.value=0;lastReflection=-1;return;}
   // The original fixed 960 x 540 mirror sometimes exceeded the entire game canvas.
   // Preserve the projection aspect and spend pixels only on the visible reflection.
   const canvas=renderer.domElement,frame=policy.time??time;
   let changed=false;
   if(canvas?.width&&canvas.height){
    const scale=Math.min(quality>.8?.75:.54,(quality>.8?1024:640)/Math.max(canvas.width,canvas.height));
    const w=Math.max(16,Math.round(canvas.width*scale)),h=Math.max(16,Math.round(canvas.height*scale));
    if(w!==mirror.width||h!==mirror.height){mirror.setSize(w,h);changed=true;}
   }
   camera.updateMatrixWorld();vt.setFromMatrixPosition(camera.matrixWorld);camera.getWorldDirection(vd);
   shared.planarOn.value=glass;
   const rate=(policy.pressure??0)>1?.084:.034;
   if(!changed&&!policy.flash&&lastReflection>=0&&frame>lastReflection&&frame-lastReflection<rate&&
      previousFov===camera.fov&&previousAspect===camera.aspect&&previousEye.distanceToSquared(vt)<.0064&&previousAim.dot(vd)>.9994)return;
   previousEye.copy(vt);previousAim.copy(vd);previousFov=camera.fov;previousAspect=camera.aspect;
   lastReflection=frame;reflectionCount++;mcam.projectionMatrix.copy(camera.projectionMatrix);mcam.far=camera.far;vt.setFromMatrixPosition(camera.matrixWorld);camera.getWorldDirection(vd);mcam.position.set(vt.x,-vt.y,vt.z);mcam.up.set(0,1,0).applyQuaternion(camera.getWorldQuaternion(new T.Quaternion()));mcam.up.y*=-1;mcam.lookAt(vt.x+vd.x,-(vt.y+vd.y),vt.z+vd.z);mcam.updateMatrixWorld();mcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
   mm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
   const off=[floorMesh,...hidden].filter(o=>o?.visible);off.forEach(o=>o.visible=false);
   const tone=renderer.toneMapping,au=renderer.shadowMap.autoUpdate,target=renderer.getRenderTarget?.()??null;
   renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.autoUpdate=false;shared.planarOn.value=0;
   try{renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,mcam);}
   finally{
    visibility?.restore();renderer.setRenderTarget(target);shared.planarOn.value=glass;renderer.toneMapping=tone;
    renderer.shadowMap.autoUpdate=au;for(const o of off)o.visible=true;
   }
  },
  update(dt,eye,{alarm=0,dark=false,off=false,sentryCommandContext=null,chartPoint=null}={}){
   visibility?.restore();
   const deck=deckClip.update(chartPoint??eye);if(ground&&site.deckBounds)ground.visible=deck===outdoorDeck;
   sentryCommand?.update(sentryCommandContext);
   if(off!==dimmed){dimmed=off;for(const o of lampMeshes){o.userData.lit??=o.material;o.material=off&&!o.userData.outdoor?mat('tubeoff',0x5c6260,{rough:.4}):o.userData.lit;deckClip.apply(o);}}
   time+=dt;shared.time.value=time;lighting={alarm,dark,off};
   for(const {h,record} of ctx.specimens){animateFacehugger(h,dt,{contained:true});h.root.userData.recorded=Boolean(record?.recorded);}
   if(street.length){const out=outsideAt(eye);for(const g of street)g.visible=out||!['hh_operations','derelict_hull'].includes(g.name);}
   if(archiveAirlock){const k=site.airlock.open,o=k*k*(3-2*k);for(const {leaf,x,s} of archiveAirlock.leaves)leaf.position.x=x+s*1.8*o;}
   if(parkedLoader)parkedLoader.visible=site.airlock.loader==='parked';
   if(slide)for(const q of doors){if(q.open===q.d.open)continue;q.open=q.d.open;const o=q.d.motion?.swing?1:q.open*q.open*(3-2*q.open);for(const {s,g} of slide){sm.makeRotationY(q.d.axis==='x'?Math.PI/2:0);sm.setPosition(q.d.x,0,q.d.z);if(site.authored){sp.makeScale(q.d.width/2.4,1,1);sm.multiply(sp);}sp.makeTranslation(s*(.6+o*1.14),0,0);sm.multiply(sp);for(const m of g.children){m.setMatrixAt(q.i,sm);m.instanceMatrix.needsUpdate=true;}}}
   for(const {d,leaves,lm} of doors){const o=d.open*d.open*(3-2*d.open);if(leaves&&d.motion?.swing)for(const leaf of leaves)leaf.visible=false;if(leaves)leaves[0].position.x=-o*(d.width/2-.04);if(leaves)leaves[1].position.x=o*(d.width/2-.04);lm.material=d.welded||d.mode==='crank'&&!d.jacked?mat('dl1',0x140200,{emissive:0xff3a1a,glow:2}):d.mode==='panel'&&d.open<.5?mat('dl2',0x140a00,{emissive:0xffa62a,glow:1.8}):mat('dl0',0x021007,{emissive:0x4dff9a,glow:1.8});}
   for(const {lm} of doors)deckClip.apply(lm);
   // Only the closest lamps are real lights; the others stay emissive tubes.
   lightAt(eye);
   if(skyMesh){skyMesh.position.set(eye.x,0,eye.z);skyMesh.material.uniforms.time.value=time;}
   if(sun&&sun.castShadow){sun.target.position.set(eye.x,0,eye.z);sun.position.set(eye.x+SUN[0],SUN[1],eye.z+SUN[2]);}
   if(this.air.sky&&site.indoor)this.air.sky.open=outsideAt(eye);
   if(weather){weather.visible=outsideAt(eye);const {fall,wind}=weather.userData;weather.position.set(eye.x+(time*wind%25)-12.5,-(time*fall%11),eye.z);}
  },
  dispose(){visibility?.dispose();deckClip.dispose();release(root);scene.remove(root);for(const o of own)o.dispose?.();scene.fog=null;scene.environment=null;shared.planarOn.value=0;}
 };
}
