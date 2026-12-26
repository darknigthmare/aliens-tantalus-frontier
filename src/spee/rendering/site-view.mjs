// V192 — Draws any play space from src/spee/game/site.mjs: walls, floors, doors, props, lamps, terrain, sky, weather and buildings.
import {buildTrees,buildGrass} from './flora.mjs';
import {propSize,rng,CELL} from '../game/site.mjs';
import {mat,buildDropship,buildApc,buildLoader} from './figures.mjs';
import {mapSet,tileNoise,enhance,shared,createEnvironment} from './surface-maps.mjs';

export const PALETTES=Object.freeze({
 vesta6:{wall:'#7d8686',floor:'#4b5152',ceil:'#4a5051',trim:'#c8a13a',lamp:0xe8f1f4,fog:0x11161a,ambient:.62,style:'ship'},
 ship:{wall:'#6b7274',floor:'#3b4042',ceil:'#383d40',trim:'#a3852f',lamp:0xd2e4ee,fog:0x07090c,ambient:.2,style:'ship'},
 station:{wall:'#8c8a7e',floor:'#46473f',ceil:'#45463f',trim:'#b0642b',lamp:0xf1ead2,fog:0x0b0c0c,ambient:.22,style:'ship'},
 colony:{wall:'#6f7a80',floor:'#3f4548',ceil:'#383e42',trim:'#b88a2c',lamp:0xcfe2f2,fog:0x080c10,ambient:.2,style:'colony'},
 hive:{wall:'#2c2a27',floor:'#1f1e1c',ceil:'#1d1c1a',trim:'#4a4238',lamp:0xc09468,fog:0x0b0907,ambient:.2,style:'resin'},
 ruin:{wall:'#454740',floor:'#33342f',ceil:'#2c2d29',trim:'#5b5d4e',lamp:0x9fc0b4,fog:0x070a09,ambient:.24,style:'bio'},
 forge:{wall:'#6d5b4c',floor:'#3f3831',ceil:'#332d28',trim:'#7c3f22',lamp:0xffb070,fog:0x120b07,ambient:.24,style:'colony'},
 surface:{wall:'#6f7a80',floor:'#5b5a50',ceil:'#383e42',trim:'#b88a2c',lamp:0xe8f1ff,fog:0x3a4148,ambient:.55,style:'colony'}
});
const SKIES={night:{top:0x05080e,low:0x2a323c,sun:0xa9bfdc,power:.9,stars:1,ground:0x55544f},rain:{top:0x10161b,low:0x36424a,sun:0x9db2c0,power:.75,stars:0,ground:0x3f4543,rain:1},space:{top:0x010204,low:0x04070b,sun:0xffffff,power:1.6,stars:1,ground:0x4b4b4b},
 ash:{top:0x3a2a20,low:0x8c6242,sun:0xffc48a,power:1.5,stars:0,ground:0x6b5140,dust:1},snow:{top:0x56697a,low:0xb3c2cb,sun:0xe9f2fa,power:1.6,stars:0,ground:0xbfc9ce,snow:1},mist:{top:0x54707a,low:0x9fb4b5,sun:0xe6efe4,power:1.3,stars:0,ground:0x5f7159,rain:.4},
 gas:{top:0x6b4b30,low:0xd3a566,sun:0xffdca4,power:1.6,stars:0,ground:0x75675a},dusk:{top:0x2b3144,low:0xc48a5c,sun:0xffc08a,power:1.7,stars:.25,ground:0x7d7253},dust:{top:0x4f4536,low:0xa58b67,sun:0xf6dcb0,power:1.3,stars:0,ground:0x76695a,dust:1},storm:{top:0x1c2430,low:0x5b6a70,sun:0xc4d4da,power:1,stars:0,ground:0x74704a,rain:.8}};
// Under the sea there is no sky: light falls from the surface, silt drifts, the far end is water.
const DEEP={top:0x2f7f86,low:0x0b2c33,sun:0x9fe6dc,power:1.5,stars:.0,disc:0,ground:0x4d5a50,rain:0,dust:0,snow:.55,ambient:0x1c5a60};
const HAZARD_SKY={acid_rain:{rain:1,tint:0x9fc27a},cryo_squall:{snow:1.4,top:0x4e606f,low:0x9fb0ba,sun:0xe3ecf4,ground:0xaab4ba},emp_storm:{dust:.5}};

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
 if(p.style==='bio'){ // Carved stone: great ribs, thinner ones between them, vertebral rings and long runs of damp.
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
 if(p.style==='resin'){tendons(x,h,s,r,{wall:col},60,true);return;}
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
 for(let i=0;i<420;i++){const R=2+r()*r()*r()*34,X=r()*s,Y=r()*s,a=r()*3,k=.55+r()*.4;for(const ox of [-s,0,s])for(const oy of [-s,0,s]){if(X+ox<-40||X+ox>s+40||Y+oy<-40||Y+oy>s+40)continue;for(let z=0;z<5;z++){h.fillStyle=grey(Math.round(120+z*26));h.beginPath();h.ellipse(X+ox,Y+oy-z*R*.05,R*(1-z*.17),R*k*(1-z*.17),a,0,7);h.fill();}x.fillStyle=`rgba(${r()<.5?'90,90,90':'235,235,235'},.35)`;x.beginPath();x.ellipse(X+ox,Y+oy,R*.95,R*k*.95,a,0,7);x.fill();}}
},{relief:9,micro:.12,rough:.92,roughVar:.2,metal:0,ao:2.6,grain:16});

// Boxes of one material become a single mesh, with world-scaled texture coordinates.
function mergeBoxes(T,list,scale=5){
 const P=[],N=[],U=[],I=[];const face=(a,b,c,d,n,u)=>{const k=P.length/3;for(const q of [a,b,c,d]){P.push(...q);N.push(...n);U.push(...u(q));}I.push(k,k+1,k+2,k,k+2,k+3);};
 for(const {min:[x0,y0,z0],max:[x1,y1,z1]} of list){const ux=q=>[q[2]/scale,q[1]/scale*1.0],uz=q=>[q[0]/scale,q[1]/scale],uy=q=>[q[0]/scale,q[2]/scale];
  face([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],ux);face([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],ux);face([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],uy);face([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],uy);face([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],uz);face([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],uz);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g;}

function screenTex(T,seed){return tex(T,'crt'+seed%5,256,(x,s,r)=>{x.fillStyle='#04140c';x.fillRect(0,0,s,s);x.fillStyle='#5dffa0';x.font='15px monospace';for(let i=0;i<13;i++){let t='';const n=4+r()*18|0;for(let k=0;k<n;k++)t+='01ABCDEF:/- '[r()*12|0];x.globalAlpha=.35+r()*.6;x.fillText(t,12,24+i*17);}x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<s;i+=4)x.fillRect(0,i,s,2);});}
function buildProp(T,p,ctx){
 const g=new T.Group(),[w,h,d]=propSize(p.kind),B=(a,b,c,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},C=(a,b,c,m,x=0,y=0,z=0,rx=0,rz=0,n=16)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,c,n),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},S=(a,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(new T.SphereGeometry(a,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o;};
 const st=mat('steel',0x6c7375,{rough:.55,metal:.45}),dk=mat('pdark',0x24282a,{rough:.6,metal:.4}),ol=mat('pol',0x515843,{rough:.75,metal:.2}),yl=mat('pyl',0xb08a2c,{rough:.6,metal:.25}),wh=mat('pwh',0xb9beb8,{rough:.5}),red=mat('pred',0x7e2f24,{rough:.6}),bed=mat('pbed',0x5d6a70,{rough:.95});
 const scr=(a,b,x,y,z,rx=0)=>{const m=new T.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:screenTex(T,ctx.n++),emissiveIntensity:1.1,roughness:.2});ctx.own.push(m);return B(a,b,.02,m,x,y,z,rx);};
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
  case'tank':C(.5,.55,.35,dk,0,.17,0);C(.45,.45,1.6,mat('glass',0x9fd8c6,{rough:.05,metal:.1,opacity:.28}),0,1.15,0);C(.38,.38,1.5,mat('fluid',0x4f9a78,{rough:.2,opacity:.42,emissive:0x1d6a4a,glow:.5}),0,1.12,0);C(.52,.52,.3,dk,0,2.1,0);S(.13,mat('spec',0xa88c6e,{rough:.6}),0,1.2,0,1,.6,1.3);break;
  case'medbed':B(w,.5,d*.7,dk,0,.25,0);B(w*.94,.14,d*.8,wh,0,.6,0);B(.34,.09,d*.5,bed,-w/2+.28,.7,0);C(.02,.02,1.7,st,w/2-.05,.85,-d/2+.06);scr(.34,.26,w/2-.1,1.45,-d/2+.18);break;
  case'barrel':C(.36,.36,h,p.x%2>1?red:ol,0,h/2,0);for(const y of [.1,h*.5,h-.08])C(.375,.375,.05,dk,0,y,0);break;
  case'generator':B(w,1.1,d,yl,0,.6,0);C(.52,.52,w*.9,dk,0,1.35,0,0,Math.PI/2,20);for(let i=0;i<6;i++)C(.56,.56,.05,st,-w*.36+i*w*.145,1.35,0,0,Math.PI/2,20);B(.5,.36,.03,mat('okl',0x021007,{emissive:0x4dff9a,glow:1.4}),.45,.85,d/2+.01);break;
  case'cryo':B(w,.5,d,dk,0,.25,0);B(w*.95,.12,d*.8,wh,0,.56,0);{const o=S(.5,mat('cryo',0xb8d8e6,{rough:.04,metal:.2,opacity:.3}),0,.6,0,w*.94,.9,.9);o.castShadow=false;}B(.5,.24,.03,mat('okb',0x02101a,{emissive:0x7fd0ff,glow:1.2}),w*.3,.36,d/2+.01);break;
  case'egg':{const m=mat('egg',0x6d6650,{rough:.45}),o=S(.36,m,0,.4,0,1,1.2,1);o.receiveShadow=true;for(let i=0;i<4;i++){const a=i*1.57+.78;S(.12,mat('egl',0x8b7557,{rough:.4}),Math.sin(a)*.1,.8,Math.cos(a)*.1,1,.6,1);}for(let i=0;i<6;i++){const a=i*1.05;C(.03,.07,.34,m,Math.sin(a)*.36,.08,Math.cos(a)*.36,Math.cos(a)*1.1,-Math.sin(a)*1.1,8);}break;}
  case'resin':for(let i=0;i<9;i++){const a=i*.7;C(.012+i%3*.012,.2,h*(1-i*.07),mat('resin',0x211e1a,{rough:.28,metal:.25}),Math.sin(a)*.5,h*(1-i*.07)/2,Math.cos(a)*.4,Math.cos(a)*-.16,Math.sin(a)*.16,9);}break;
  case'column':for(let i=0;i<9;i++){const k=1+Math.sin(i*1.25)*.1;C(.5*k,.56*k,.38,mat('bio',0x3d3f38,{rough:.42,metal:.3}),0,.19+i*.37,0,0,0,18);}break;
  case'urn':C(.22,.14,1.1,mat('urn',0x26282a,{rough:.2,metal:.6}),0,.62,0,0,0,18);S(.22,mat('urn',0x26282a,{rough:.2,metal:.6}),0,1.17,0,1,.8,1);C(.2,.24,.12,dk,0,.06,0);C(.225,.225,.03,mat('bio',0x3d3f38,{rough:.42,metal:.3}),0,.9,0);break;
  case'crucible':C(.95,.7,1.5,dk,0,1.1,0,0,0,20);C(.84,.84,.06,mat('melt',0x3a0d00,{emissive:0xff6a1a,glow:2.2}),0,1.82,0,0,0,20);for(const s of [-1,1])B(.16,2.1,.4,st,s*.98,1.05,0);break;
  case'light':C(.05,.07,h,dk,0,h/2,0,0,0,10);B(.55,.22,.16,dk,0,h,0,.4);B(.5,.17,.02,mat('flood',0xffffff,{emissive:0xeef6ff,glow:2.4}),0,h-.03,.09,.4);break;
  case'rock':{const k=p.scale??1,o=new T.Mesh(rockGeo(T,Math.floor(Math.abs(p.x*7+p.z*3))%6),ctx.rock);o.scale.set(w*k*.62,h*k*.9,d*k*.62);o.position.y=h*k*.18;o.rotation.y=p.yaw;o.castShadow=o.receiveShadow=true;g.add(o);g.rotation.y=0;g.position.set(p.x,p.y,p.z);return g;}
  case'shelter':{const m=mat('shel',0x737c80,{rough:.7,metal:.3});B(w,h,d,m,0,h/2,0);for(let i=0;i<5;i++)B(.18,h+.1,d+.16,dk,-w/2+.1+i*(w-.2)/4,h/2,0);B(w+.2,.2,d+.2,dk,0,h+.05,0);B(1.3,2.1,.1,dk,-.8,1.05,-d/2-.06);B(1.1,1.95,.1,st,-.8,1,-d/2-.1);B(1.1,.5,.06,mat('win',0x140f05,{emissive:0xffd58a,glow:1.3}),1.5,1.75,-d/2-.05);C(.25,.25,.8,st,1.8,h+.45,1.2);C(.03,.03,2.4,dk,-2,h+1.2,1.6,0,0,8);break;}
  case'holo':C(1.1,1.2,.8,dk,0,.4,0,0,0,24);C(1.02,1.02,.05,mat('holo',0x021a16,{emissive:0x46e0c0,glow:1.1}),0,.82,0,0,0,24);break;
  case'loader':{const l=buildLoader();l.scale.setScalar(.9);g.add(l);break;}
  default:B(w,h,d,st,0,h/2,0);
 }
 g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;return g;
}
let flakeMap=null;const flake=T=>{if(!flakeMap){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.4,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);flakeMap=new T.CanvasTexture(c);}return flakeMap;};
const rocks=[];function rockGeo(T,i){if(!rocks[i]){const g=new T.SphereGeometry(1,44,30),p=g.attributes.position,u=g.attributes.uv,r=rng('rock'+i),w=Array.from({length:14},()=>{const a=r()*6.28,b=r()*2-1,c=Math.sqrt(1-b*b);return [Math.cos(a)*c,b,Math.sin(a)*c,.42+r()*.38];}),k=Array.from({length:5},()=>[r()*3+1,r()*3+1,r()*3+1,r()*6]);for(let n=0;n<p.count;n++){const x=p.getX(n),y=p.getY(n),z=p.getZ(n);let s=1;
 // Fracture planes first, weathering after.
 for(const [a,b,c,d] of w){const q=x*a+y*b+z*c;if(q*s>d)s=d/q;}for(const [a,b,c,q] of k)s+=.03*Math.sin(x*a+y*b+z*c+q)+.012*Math.sin(x*a*4+z*c*4+y*b*3+q);p.setXYZ(n,x*s,y*s*.85,z*s);u.setXY(n,u.getX(n)*3,u.getY(n)*2);}g.computeVertexNormals();rocks[i]=g;}return rocks[i];}

function buildSky(T,s,seed){
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color(s.top)},low:{value:new T.Color(s.low)},sun:{value:new T.Color(s.sun)},dir:{value:new T.Vector3(-.45,.42,.6).normalize()},stars:{value:s.stars},time:{value:0},cover:{value:s.stars>=1?.0:.62}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 top,low,sun,dir;uniform float stars,time,cover;
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,top,pow(smoothstep(0.,.62,y),.7));float s=max(dot(v,dir),0.);
   vec2 q=v.xz/(y+.16);float k=fbm(q*1.3+time*.008),k2=fbm(q*1.3+dir.xz*.35+time*.008);float cl=smoothstep(.42,.78,k)*cover*smoothstep(0.,.14,y);vec3 cc=mix(low*.75,mix(low,sun,.55)*1.25,clamp(.5+(k2-k)*2.4,0.,1.));c=mix(c,cc,cl);
   c+=sun*(smoothstep(.99986,.99994,s)*${(s.disc??4).toFixed(1)}+pow(s,700.)*.35+pow(s,18.)*.09)*(1.-cl);vec3 g=floor(v*190.);float st=step(.9972,h(g))*stars*smoothstep(.02,.3,y)*(1.-cl);c+=vec3(st)*(.4+.6*h(g+3.));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const o=new T.Mesh(new T.SphereGeometry(420,32,20),m);o.frustumCulled=false;o.renderOrder=-10;return o;
}
export function buildColonyBuilding(T,b){
 const g=new T.Group(),kit={wy:0x76828a,seegson:0x87806b,frontier:0x7b7768}[b.kit]??0x7b7768,m=mat('bk'+b.kit,kit,{rough:.72,metal:.25}),dk=mat('pdark',0x24282a,{rough:.6,metal:.4}),win=mat('win',0x140f05,{emissive:0xffd58a,glow:1.3}),yl=mat('pyl',0xb08a2c,{rough:.6,metal:.25});
 const B=(w,h,d,q,x,y,z,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),q);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;g.add(o);return o;},C=(a,c,h,q,x,y,z,n=20)=>{const o=new T.Mesh(new T.CylinderGeometry(a,c,h,n),q);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 const pr=b.progress,{w,d}=b,h=b.h;
 if(pr<1){ // Site stages: slab, frame, cladding rising.
  B(w,.3,d,mat('slab',0x6f6d66,{rough:.95}),0,.15,0);const top=h*Math.min(1,Math.max(.12,pr*1.15));for(let i=0;i<=Math.round(w/4);i++)for(const z of [-d/2+.2,d/2-.2])B(.18,top,.18,yl,-w/2+.2+i*(w-.4)/Math.max(1,Math.round(w/4)),top/2,z);if(pr>.3)B(w-.5,h*Math.min(1,(pr-.3)*1.3),d-.5,m,0,h*Math.min(1,(pr-.3)*1.3)/2,0);C(.12,.12,h+7,yl,w/2+1,(h+7)/2,-d/2,8);B(9,.25,.25,yl,w/2-2,h+6.6,-d/2);g.position.set(b.x,0,b.z);return g;}
 if(b.profileId==='CB-SUP-06'){C(w*.2,w*.46,h*.72,m,0,h*.36,0,28);C(w*.24,w*.2,h*.12,dk,0,h*.76,0,28);C(w*.16,w*.22,h*.16,m,0,h*.9,0,28);for(let i=0;i<8;i++){const a=i*Math.PI/4;B(1.6,h*.55,2.2,dk,Math.sin(a)*w*.36,h*.27,Math.cos(a)*w*.36,a);}for(let i=0;i<14;i++){const a=i*.45;B(.9,.5,.1,win,Math.sin(a)*w*.345,h*.3+i%3*2.4,Math.cos(a)*w*.345,a);}}
 else if(b.profileId==='CB-DEF-01'){B(w,h,1.2,mat('conc',0x7a786f,{rough:.95}),0,h/2,0);for(let i=0;i<4;i++)B(.4,h+.5,1.7,dk,-w/2+i*w/3,h/2,0);}
 else if(b.profileId==='CB-DEF-04'){for(const x of [-1,1])for(const z of [-1,1])B(.25,h-2,.25,dk,x*1.5,(h-2)/2,z*1.5);B(4,2.2,4,m,0,h-1.2,0);B(4.05,.6,4.05,win,0,h-.9,0);}
 else if(b.profileId==='CB-SPA-01'){B(w,.4,d,mat('slab',0x6f6d66,{rough:.95}),0,.2,0);const o=new T.Mesh(new T.RingGeometry(w*.28,w*.33,40),yl);o.rotation.x=-Math.PI/2;o.position.y=.42;g.add(o);const s=buildDropship();s.position.y=.4;g.add(s);}
 else if(b.category==='agriculture'){B(w,1.2,d,m,0,.6,0);const n=Math.max(1,Math.round(d/5));for(let i=0;i<n;i++){const o=new T.Mesh(new T.CylinderGeometry(2,2,w-.6,20,1,false,0,Math.PI),mat('green',0x9fd0a8,{rough:.12,opacity:.4,emissive:0x74c08a,glow:.35}));o.rotation.z=Math.PI/2;o.rotation.y=0;o.position.set(0,1.2,-d/2+2.5+i*(d-5)/Math.max(1,n-1||1));g.add(o);B(w-1,.5,1.4,mat('crop',0x3f7a3a,{rough:.9}),0,1.4,o.position.z);}}
 else if(b.category==='life_support'){B(w,h*.55,d,m,0,h*.275,0);const n=Math.max(1,Math.round(w/5));for(let i=0;i<n;i++)C(1.5,1.6,h*.95,mat('steel',0x6c7375,{rough:.55,metal:.45}),-w/2+2.4+i*(w-4.8)/Math.max(1,n-1||1),h*.47,0);}
 else{const levels=Math.max(1,Math.round(h/3.4));B(w,h,d,m,0,h/2,0);for(let i=0;i<=Math.round(w/2.5);i++)for(const z of [-d/2-.06,d/2+.06])B(.16,h,.16,dk,-w/2+i*w/Math.round(w/2.5),h/2,z);B(w+.3,.35,d+.3,dk,0,h,0);
  for(let l=0;l<levels;l++)for(let i=0;i<Math.round(w/2.5);i++)if((i*3+l*5+b.id.length)%4)for(const z of [-d/2-.03,d/2+.03])B(1.3,.7,.06,win,-w/2+1.25+i*2.5,1.9+l*3.2,z);
  if(b.category==='industry'){C(.7,.9,h*.9,dk,w/2-1.6,h*1.3,d/2-1.6);C(.5,.6,h*.7,dk,w/2-3.6,h*1.2,d/2-1.6);}if(b.category==='space_transport'||b.category==='administration'){C(.07,.1,5,dk,-w/2+1.4,h+2.5,0,8);const o=new T.Mesh(new T.SphereGeometry(1.4,18,8,0,Math.PI*2,0,1.1),mat('steel',0x6c7375,{rough:.55,metal:.45}));o.position.set(w/2-2,h+1.7,0);o.rotation.x=2.2;g.add(o);}
  B(1.6,2.3,.2,dk,0,1.15,-d/2-.12);B(1.2,2,.1,yl,0,1,-d/2-.24);}
 g.position.set(b.x,0,b.z);return g;
}

const envs=new Map();function environmentFor(T,renderer,key,o){if(!envs.has(key))envs.set(key,createEnvironment(T,renderer,o).texture);return envs.get(key);}
export function createSiteView(T,scene,site,{sky:skyName=null,hazard=null,quality=1,renderer=null}={}){
 const root=new T.Group();scene.add(root);const pal=PALETTES[site.env]??PALETTES.colony,own=[],ctx={n:0,own,rock:null},S={...(SKIES[skyName]??SKIES.night),...(site.underwater?DEEP:HAZARD_SKY[hazard]??{})};
 const keep=o=>{own.push(o);return o;},outdoor=!site.indoor||site.rooms.some(r=>r.open);
 const height=site.height,grown=pal.style==='resin'||pal.style==='bio',wallM=keep(enhance(new T.MeshStandardMaterial(wallTex(T,pal)),grown?'resin':'world')),floorM=keep(enhance(new T.MeshStandardMaterial(floorTex(T,pal)),'floor'));wallM.normalScale.setScalar(grown?1.5:.9);floorM.normalScale.setScalar(grown?1.4:.6);
 const mesh=(g,m,cast=true)=>{const o=new T.Mesh(keep(g),m);o.castShadow=cast;o.receiveShadow=true;root.add(o);return o;};
 ctx.rock=keep(enhance(new T.MeshStandardMaterial({...groundTex(T),color:new T.Color(S.ground).multiplyScalar(.95)}),'ground'));ctx.rock.normalScale.setScalar(1.5);
 const doors=[],spin=[],lampMeshes=[];let ground=null,skyMesh=null,weather=null,sun=null;
 const walls=site.boxes.filter(b=>['wall','lintel','fence'].includes(b.mat));
 if(walls.length)mesh(mergeBoxes(T,walls,height>4?5.2:3.4),wallM);
 if(site.indoor){
  const half=CELL/2;mesh(mergeBoxes(T,site.rooms.map(r=>({min:[r.x-half,-.3,r.z-half],max:[r.x+half,0,r.z+half]})),5),floorM,false);root.userData.floor=root.children.at(-1);
  const roof=site.rooms.filter(r=>!r.open);const ceilM=keep(enhance(new T.MeshStandardMaterial(floorTex(T,pal,pal.ceil)),'world'));if(roof.length)mesh(mergeBoxes(T,roof.map(r=>({min:[r.x-half,height,r.z-half],max:[r.x+half,height+.3,r.z+half]})),5),ceilM,false);
  // Structure breaks the flat walls: ribs, ceiling beams, ducts and cable runs.
  const ribs=[],pipes=[];const free=(r,dx,dz)=>{const n=site.rooms.find(q=>q.gx===r.gx+dx&&q.gz===r.gz+dz);return !n||!site.links.some(l=>l.wide&&((l.a===r.id&&l.b===n.id)||(l.b===r.id&&l.a===n.id)));};
  for(const r of site.rooms){if(r.open)continue;for(const s of [-1,1]){for(const o of [-1,1]){if(free(r,s,0))ribs.push({min:[r.x+s*4.8-(s>0?.22:0),0,r.z+o*1.75-.16],max:[r.x+s*4.8+(s>0?0:.22),height,r.z+o*1.75+.16]});if(free(r,0,s))ribs.push({min:[r.x+o*1.75-.16,0,r.z+s*4.8-(s>0?.22:0)],max:[r.x+o*1.75+.16,height,r.z+s*4.8+(s>0?0:.22)]});}
    ribs.push({min:[r.x-4.8,height-.22,r.z+s*1.75-.13],max:[r.x+4.8,height,r.z+s*1.75+.13]});pipes.push({min:[r.x-5,height-.46,r.z+s*3.4-.17],max:[r.x+5,height-.12,r.z+s*3.4+.17]});}}
  if(ribs.length)mesh(mergeBoxes(T,ribs,2.6),keep(enhance(new T.MeshStandardMaterial({color:grown?0x8a8578:0xa9b2b4,map:wallM.map,normalMap:wallM.normalMap,roughnessMap:wallM.roughnessMap,metalnessMap:wallM.metalnessMap,roughness:1,metalness:1}),grown?'resin':'world')));if(pipes.length)mesh(mergeBoxes(T,pipes,1.4),mat('duct',pal.style==='resin'?0x1f1c19:0x4a5052,{rough:.5,metal:.45}));
  for(const d of site.doors){const g=new T.Group();g.position.set(d.x,0,d.z);if(d.axis==='x')g.rotation.y=Math.PI/2;const leaves=[-1,1].map(s=>{const o=new T.Group();const pnl=new T.Mesh(new T.BoxGeometry(d.width/2,2.5,.14),mat('door'+pal.style,{bio:0x34362f,resin:0x2e2b27}[pal.style]??0x5b625a,{rough:.55,metal:.45}));pnl.position.set(s*d.width/4,1.25,0);pnl.castShadow=pnl.receiveShadow=true;o.add(pnl);const st=new T.Mesh(new T.BoxGeometry(.3,.5,.16),mat('pdark',0x24282a,{rough:.6,metal:.4}));st.position.set(s*.24,1.3,0);o.add(st);const wn=new T.Mesh(new T.BoxGeometry(.4,.26,.15),mat('dwin',0x10181c,{rough:.1,metal:.6}));wn.position.set(s*.72,1.75,0);o.add(wn);g.add(o);return o;});
   const lm=new T.Mesh(new T.BoxGeometry(.5,.07,.5),mat('dl0',0x021007,{emissive:0x4dff9a,glow:1.8}));lm.position.set(0,2.58,0);g.add(lm);const frame=pal.style==='bio'||pal.style==='resin'?mat('bio',0x3d3f38,{rough:.42,metal:.3}):mat('pyl',0xb08a2c,{rough:.6,metal:.25});for(const s of [-1,1]){const j=new T.Mesh(new T.BoxGeometry(.12,2.6,.56),frame);j.position.set(s*(d.width/2+.02),1.3,0);j.castShadow=true;g.add(j);}root.add(g);doors.push({d,leaves,lm});}
  for(const v of site.vents){const o=new T.Mesh(new T.BoxGeometry(1.1,.06,1.1),mat('pdark',0x24282a,{rough:.6,metal:.4}));o.position.set(v.x,height-.02,v.z);root.add(o);for(let i=0;i<5;i++){const s=new T.Mesh(new T.BoxGeometry(1,.05,.06),mat('steel',0x6c7375,{rough:.55,metal:.45}));s.position.set(v.x,height-.06,v.z-.4+i*.2);root.add(s);}}
 }
 for(const p of site.props)if(p.kind!=='tree'&&!p.live)root.add(buildProp(T,p,ctx));
 if(site.flora){root.add(buildTrees(T,site.props.filter(p=>p.kind==='tree'),keep));root.add(buildGrass(T,{ground:site.ground,bounds:site.bounds,color:site.flora==='conifer'?0xb8a868:0x9c9468,count:Math.round((quality>.5?11000:3500)*quality),tall:site.flora==='conifer'?1.15:.7,clear:(x,z)=>!site.boxes.some(b=>x>b.min[0]&&x<b.max[0]&&z>b.min[2]&&z<b.max[2])&&Math.hypot(x,z+52)>5},keep));}
 for(const l of site.lamps){const m=mat('tube'+(l.flicker?'f':''),0xffffff,{emissive:pal.lamp,glow:l.flicker?.7:2.4});const o=new T.Mesh(l.outdoor?new T.SphereGeometry(.16,10,8):new T.BoxGeometry(2.2,.09,.3),m);o.position.set(l.x,l.y,l.z);root.add(o);keep(o.geometry);lampMeshes.push(o);}
 if(outdoor){
  skyMesh=buildSky(T,S,site.seed);root.add(skyMesh);
  const {minX,maxX,minZ,maxZ}=site.bounds,W=Math.max(maxX-minX,maxZ-minZ)+(site.colony?260:200),seg=site.indoor?40:Math.round(110*Math.max(.6,quality)),g=new T.PlaneGeometry(W,W,seg,seg);g.rotateX(-Math.PI/2);const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2,p=g.attributes.position,col=[],c0=new T.Color(S.ground),r=rng('g'+site.id);
  const far=(x,z)=>{const dx=Math.max(minX-x,x-maxX,0),dz=Math.max(minZ-z,z-maxZ,0),d=Math.hypot(dx,dz);return d<=0?0:Math.min(26,d*d*.006+d*.12)*(.45+.55*Math.sin(x*.045+z*.03)*Math.sin(z*.06-x*.021)+.25);};
  for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i)+cz,h=far(x,z);p.setXYZ(i,x,(site.indoor?-.34:site.ground(x,z))+Math.max(0,h),z);const k=.82+r()*.2+Math.sin(x*.11)*Math.sin(z*.09)*.12;col.push(c0.r*k,c0.g*k,c0.b*k);}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*W/6,uv.getY(i)*W/6);
  ground=mesh(g,keep(enhance(new T.MeshStandardMaterial({...groundTex(T),vertexColors:true}),'ground')),false);
  sun=new T.DirectionalLight(S.sun,S.power*(site.indoor?.5:1.35));sun.position.set(-36,34,48);if(!site.indoor){sun.castShadow=true;sun.shadow.mapSize.set(quality>.8?2048:1024,quality>.8?2048:1024);Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:170});sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;sun.shadow.radius=1.6;}root.add(sun,sun.target);
  const n=Math.round(2600*quality*(S.rain??S.snow??S.dust??0));if(n>0){const q=new Float32Array(n*(S.rain?6:3)),wr=rng('w');for(let i=0;i<n;i++){const x=(wr()-.5)*50,y=wr()*22,z=(wr()-.5)*50;if(S.rain)q.set([x,y,z,x+.05,y-.55,z+.03],i*6);else q.set([x,y,z],i*3);}const wg=keep(new T.BufferGeometry());wg.setAttribute('position',new T.BufferAttribute(q,3));weather=S.rain?new T.LineSegments(wg,keep(new T.LineBasicMaterial({color:S.tint??0x9fb4c2,transparent:true,opacity:.34}))):new T.Points(wg,keep(new T.PointsMaterial({color:S.snow?0xf2f7fa:0xc9ab82,size:site.underwater?.03:S.snow?.06:.045,map:flake(T),alphaTest:.02,depthWrite:false,transparent:true,opacity:.8})));weather.frustumCulled=false;weather.userData={fall:site.underwater?.12:S.rain?17:S.snow?2.2:.5,wind:site.underwater?.2:S.rain?1.5:S.snow?4:6};root.add(weather);}
 }
 // The way in.
 if(site.env==='surface'&&!site.colony){const s=buildDropship();s.position.set(0,site.ground(0,-64),-64);root.add(s);}
 else if(site.indoor&&site.rooms[0].open&&site.env!=='vesta6'){const s=buildDropship();s.position.set(site.rooms[0].x,-.3,site.rooms[0].z-13.5);root.add(s);}
 if(site.deck==='C'){const s=buildDropship();s.position.set(site.ship.x,0,site.ship.z);s.scale.setScalar(.72);s.rotation.y=Math.PI/2;root.add(s);const a=buildApc(),b=site.rooms.find(r=>r.id==='hangar2');a.position.set(b.x+1.4,0,b.z-1.6);a.rotation.y=-.5;a.scale.setScalar(.8);root.add(a);}
 if(site.buildings)for(const b of site.buildings)root.add(buildColonyBuilding(T,b));
 const amb=new T.HemisphereLight(outdoor&&!site.indoor?S.sun:0xc4d2dc,outdoor&&!site.indoor?S.ground:0x4c463c,pal.ambient*(site.indoor?1.35:1.25));root.add(amb);
 const pool=Array.from({length:quality>.8?7:quality>.5?5:3},()=>{const l=new T.PointLight(pal.lamp,0,17,1.7);root.add(l);return l;});
 scene.fog=new T.Fog(outdoor&&!site.indoor?new T.Color(S.low).multiplyScalar(.8):pal.fog,site.indoor?(quality>.5?26:14):site.colony?70:26,site.indoor?(quality>.5?95:52):site.colony?260:(S.rain||S.snow||S.dust?120:165));
 if(site.underwater)scene.fog=new T.Fog(0x0f3a41,2,46);
 // Image light and floor mirror.
 const env=renderer?environmentFor(T,renderer,site.indoor&&!site.rooms[0]?.open?'in'+pal.lamp:'out'+S.top,site.indoor&&!site.rooms[0]?.open?{lamp:pal.lamp}:{lamp:S.sun,top:S.top,low:S.low,floor:S.ground}):null;
 scene.environment=env;scene.environmentIntensity=site.env==='vesta6'?1.5:site.indoor?.55:.7;if(env)amb.intensity*=.75;
 shared.caustic.value=site.underwater?2.4:0;shared.wet.value=site.underwater?0:S.rain?1:S.snow?.35:0;shared.planarOn.value=0;
 const mirror=renderer&&quality>.5&&site.indoor&&!grown?new T.WebGLRenderTarget(quality>.8?960:560,quality>.8?540:315,{type:T.HalfFloatType}):null,mcam=mirror?new T.PerspectiveCamera():null,mm=new T.Matrix4();if(mirror){own.push(mirror);shared.planar.value=mirror.texture;shared.planarMatrix.value=mm;shared.planarOn.value=pal.style==='colony'?.8:1;}else shared.planarMatrix.value=mm;
 const floorMesh=root.userData.floor??null,vt=new T.Vector3(),vd=new T.Vector3();
 let time=0;
 return {root,palette:pal,sky:S,land:new T.Color(S.ground).multiplyScalar(1.15),ambient:amb,sun,
  // Air for the volumetric pass.
  air:{colour:site.underwater?new T.Color(0x0f3a41):new T.Color(site.indoor?pal.fog:S.low).multiplyScalar(site.indoor?.55:.32),density:site.underwater?.075:site.indoor?(site.env==='vesta6'?.012:grown?.05:.034):S.dust||S.snow?.02:S.rain?.013:.006,maxD:site.indoor?34:60,lights:pool,sun:site.indoor?null:sun,sunPower:.55,floorY:0},
  reflect(camera,hidden=[]){
   if(!mirror)return;camera.updateMatrixWorld();mcam.projectionMatrix.copy(camera.projectionMatrix);mcam.far=camera.far;vt.setFromMatrixPosition(camera.matrixWorld);camera.getWorldDirection(vd);mcam.position.set(vt.x,-vt.y,vt.z);mcam.up.set(0,1,0).applyQuaternion(camera.getWorldQuaternion(new T.Quaternion()));mcam.up.y*=-1;mcam.lookAt(vt.x+vd.x,-(vt.y+vd.y),vt.z+vd.z);mcam.updateMatrixWorld();mcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
   mm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
   const off=[floorMesh,...hidden].filter(o=>o?.visible);off.forEach(o=>o.visible=false);const tone=renderer.toneMapping,au=renderer.shadowMap.autoUpdate;renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.autoUpdate=false;const on=shared.planarOn.value;shared.planarOn.value=0;renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,mcam);renderer.setRenderTarget(null);shared.planarOn.value=on;renderer.toneMapping=tone;renderer.shadowMap.autoUpdate=au;off.forEach(o=>o.visible=true);
  },
  update(dt,eye,{alarm=0,dark=false}={}){
   time+=dt;shared.time.value=time;
   for(const {d,leaves,lm} of doors){const o=d.open*d.open*(3-2*d.open);leaves[0].position.x=-o*(d.width/2-.04);leaves[1].position.x=o*(d.width/2-.04);lm.material=d.welded?mat('dl1',0x140200,{emissive:0xff3a1a,glow:2}):mat('dl0',0x021007,{emissive:0x4dff9a,glow:1.8});}
   // Only the closest lamps are real lights; the others stay emissive tubes.
   const near=site.lamps.map(l=>({l,d:(l.x-eye.x)**2+(l.z-eye.z)**2})).sort((a,b)=>a.d-b.d);
   pool.forEach((p,i)=>{const q=near[i];if(!q){p.intensity=0;return;}p.position.set(q.l.x,q.l.y-.35,q.l.z);const f=q.l.flicker?(Math.sin(time*23+i)+Math.sin(time*7.3+q.l.x)>.35?1:.12):1,fade=Math.max(0,1-Math.sqrt(q.d)/34);p.intensity=(q.l.outdoor?26:site.env==='vesta6'?34:21)*f*fade*(dark?.05:1)*(height>4?1.7:1);p.color.set(alarm>0&&i%2?0xff3b22:pal.lamp);});
   if(skyMesh){skyMesh.position.set(eye.x,0,eye.z);skyMesh.material.uniforms.time.value=time;}
   if(sun&&sun.castShadow){sun.target.position.set(eye.x,0,eye.z);sun.position.set(eye.x-36,38,eye.z+48);}
   if(weather){const inside=site.indoor&&!site.rooms.find(r=>r.open&&Math.abs(r.x-eye.x)<5.2&&Math.abs(r.z-eye.z)<5.2);weather.visible=!inside;const {fall,wind}=weather.userData;weather.position.set(eye.x+(time*wind%25)-12.5,-(time*fall%11),eye.z);}
  },
  dispose(){scene.remove(root);for(const o of own)o.dispose?.();scene.fog=null;scene.environment=null;shared.planarOn.value=0;}
 };
}
