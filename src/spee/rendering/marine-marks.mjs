// V199 — Paint and cloth badges of the marines, drawn once per sign: hand lettering on armour, chevrons, flag, unit badge, printed bandana.
import {stampById} from '../game/armory-paint.mjs';
import {inkMaterial} from './arm-stencil.mjs';
import {rng} from '../game/site.mjs';
const PEN='#0d0e0c',W=256,H=192;
const hand=(x,t,cx,cy,size,color,tilt=0,font='"Comic Sans MS","Segoe Print",cursive')=>{x.save();x.translate(cx,cy);x.rotate(tilt);x.font=`bold ${size}px ${font}`;while(x.measureText(t).width>W*.94&&size>14){size-=2;x.font=`bold ${size}px ${font}`;}x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.fillText(t,0,0);x.restore();};
const stencil=(x,t,cx,cy,size,color)=>{x.save();x.textAlign='center';x.textBaseline='middle';x.font=`bold ${size}px "Courier New",monospace`;while(x.measureText(t).width>W*.94&&size>14){size-=2;x.font=`bold ${size}px "Courier New",monospace`;}x.fillStyle=color;x.fillText(t,cx,cy);x.globalCompositeOperation='destination-out';x.restore();};
const SIGNS={
 name:(x,o)=>stencil(x,(o.name||'USCM').toUpperCase().slice(0,14),128,96,54,'#d2cba8'),
 heart:x=>{x.fillStyle='#9a2320';x.beginPath();x.moveTo(128,164);x.bezierCurveTo(10,92,48,14,128,62);x.bezierCurveTo(208,14,246,92,128,164);x.fill();x.strokeStyle=PEN;x.lineWidth=6;x.stroke();},
 skull:x=>{x.fillStyle='#d8d3c2';x.beginPath();x.ellipse(128,82,58,62,0,0,7);x.fill();x.fillRect(98,122,60,40);x.fillStyle=PEN;for(const s of [-1,1]){x.beginPath();x.ellipse(128+s*25,86,16,19,s*.25,0,7);x.fill();}x.beginPath();x.moveTo(128,104);x.lineTo(118,124);x.lineTo(138,124);x.fill();for(let i=0;i<5;i++)x.fillRect(101+i*13,132,3,30);},
 eight:x=>{x.fillStyle=PEN;x.beginPath();x.arc(128,96,74,0,7);x.fill();x.fillStyle='#e6e2d2';x.beginPath();x.arc(128,84,36,0,7);x.fill();x.fillStyle=PEN;x.font='bold 58px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('8',128,87);},
 ace:x=>{x.fillStyle='#ddd8c6';x.beginPath();x.roundRect(74,12,108,168,10);x.fill();x.fillStyle=PEN;x.beginPath();x.moveTo(128,48);x.bezierCurveTo(190,96,176,136,132,116);x.lineTo(144,144);x.lineTo(112,144);x.lineTo(124,116);x.bezierCurveTo(80,136,66,96,128,48);x.fill();x.font='bold 24px Arial';x.textAlign='center';x.fillText('A',90,36);x.fillText('A',166,172);},
 tally:x=>{hand(x,"SHORT 'N' SWEET",128,22,26,PEN,-.03);x.strokeStyle=PEN;x.lineWidth=3;for(let r=0;r<3;r++)for(let c=0;c<4;c++){const X=60+c*34,Y=42+r*34;x.strokeRect(X,Y,34,34);if(r===2&&c===3)continue;x.beginPath();x.moveTo(X+5,Y+6);x.lineTo(X+29,Y+28);x.moveTo(X+28,Y+5);x.lineTo(X+6,Y+29);x.stroke();}hand(x,'GAME OVER',128,166,30,PEN,.02);},
 caduceus:x=>{x.strokeStyle='#d8d3c2';x.lineCap='round';x.lineWidth=8;x.beginPath();x.moveTo(128,30);x.lineTo(128,176);x.stroke();x.fillStyle='#d8d3c2';x.beginPath();x.arc(128,24,10,0,7);x.fill();x.lineWidth=6;for(const s of [-1,1]){x.beginPath();x.moveTo(128+s*20,52);for(let i=0;i<=30;i++)x.lineTo(128+s*Math.cos(i/30*9)*(26-i*.55),52+i*3.7);x.stroke();for(let i=0;i<4;i++){x.beginPath();x.moveTo(128+s*8,38+i*5);x.quadraticCurveTo(128+s*46,18+i*9,128+s*(84-i*14),34+i*9);x.stroke();}}},
 riesgo:x=>{hand(x,'EL RIESGO',128,52,44,'#c9bf9a',-.03);hand(x,'SIEMPRE',128,100,44,'#c9bf9a',.02);hand(x,'VIVE',128,146,44,'#c9bf9a',-.02);},
 braindead:x=>{hand(x,'BRAIN',128,66,58,PEN,-.05);hand(x,'DEAD',128,126,58,PEN,.03);},
 angel:x=>{hand(x,'BLUE',128,60,54,'#4d7fa8',-.04);hand(x,'ANGEL',128,122,54,'#4d7fa8',-.04);},
 wings:x=>{x.fillStyle='#c8b06a';for(const s of [-1,1])for(let i=0;i<5;i++){x.beginPath();x.ellipse(128+s*(56+i*2),74+i*12,58-i*9,7,s*-.12,0,7);x.fill();}x.beginPath();x.moveTo(104,60);x.lineTo(152,60);x.lineTo(148,112);x.lineTo(128,130);x.lineTo(108,112);x.fill();},
 petrel:x=>{x.strokeStyle='#d8d3c2';x.lineWidth=12;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(14,62);x.quadraticCurveTo(84,34,122,96);x.quadraticCurveTo(168,34,242,70);x.stroke();x.fillStyle='#d8d3c2';x.beginPath();x.ellipse(126,106,13,34,.15,0,7);x.fill();stencil(x,'VESTA-6',128,166,34,'#d8d3c2');},
 stripes:x=>{x.save();x.beginPath();x.rect(12,56,232,80);x.clip();x.fillStyle='#c59a22';x.fillRect(0,0,W,H);x.fillStyle=PEN;for(let i=-3;i<9;i++){x.beginPath();x.moveTo(i*44,140);x.lineTo(i*44+22,140);x.lineTo(i*44+94,50);x.lineTo(i*44+72,50);x.fill();}x.restore();},
 // Stitched pieces.
 cross:x=>{x.fillStyle='#dcd8cb';x.beginPath();x.ellipse(128,96,122,92,0,0,7);x.fill();x.fillStyle='#a5241c';x.fillRect(100,24,56,144);x.fillRect(32,75,192,42);},
 flares:x=>{x.fillStyle='#b3a51f';x.font='bold 44px Arial';x.textAlign='center';['M-94','MARKING','FLARES'].forEach((t,i)=>x.fillText(t,128,60+i*46));},
 flag:x=>{for(let i=0;i<13;i++){x.fillStyle=i%2?'#cfcabb':'#8f2a26';x.fillRect(0,i*H/13,W,H/13+1);}x.fillStyle='#24345a';x.fillRect(0,0,112,H*7/13);x.fillStyle='#d6d2c4';for(let r=0;r<5;r++)for(let c=0;c<6;c++){x.beginPath();x.arc(12+c*17.5,12+r*19,4,0,7);x.fill();}x.strokeStyle='#3b3a2c';x.lineWidth=8;x.strokeRect(0,0,W,H);},
 wing:x=>{x.fillStyle='#5f93b5';x.beginPath();x.ellipse(128,96,122,92,0,0,7);x.fill();x.strokeStyle='#1c2436';x.lineWidth=8;x.stroke();x.fillStyle='#c9b04a';for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.arc(128+Math.cos(a)*100,96+Math.sin(a)*74,5,0,7);x.fill();}x.fillStyle='#14161c';for(const s of [-1,1]){x.beginPath();x.moveTo(128,66);x.quadraticCurveTo(128+s*48,22,128+s*76,52);x.quadraticCurveTo(128+s*56,66,128+s*40,88);x.lineTo(128,92);x.fill();}x.fillStyle='#35508a';x.fillRect(100,82,56,26);x.fillStyle='#a5281f';x.beginPath();x.moveTo(100,108);x.lineTo(156,108);x.lineTo(128,148);x.fill();},
 // Marine chevrons: points up, rockers below; bars for officers.
 rank:(x,o)=>{const r=Math.min(9,o.rank??0),up=[0,1,1,2,3,3,3][r]??0,down=[0,0,0,0,0,1,2][r]??0;if(!r)return;if(r>=7){x.fillStyle=r===7?'#b8923a':'#c9ccd0';const n=r===9?2:1;for(let i=0;i<n;i++)x.fillRect(128-n*26+i*56,40,40,112);return;}x.strokeStyle='#b7b48f';x.lineWidth=13;x.lineJoin='miter';for(let i=0;i<up;i++){const y=92-i*26;x.beginPath();x.moveTo(52,y+34);x.lineTo(128,y-8);x.lineTo(204,y+34);x.stroke();}for(let i=0;i<down;i++){x.beginPath();x.moveTo(52,130+i*22);x.quadraticCurveTo(128,168+i*24,204,130+i*22);x.stroke();}if(r===2){x.lineWidth=6;x.beginPath();x.moveTo(98,140);x.lineTo(158,176);x.moveTo(158,140);x.lineTo(98,176);x.stroke();}},
 tape:(x,o)=>{x.fillStyle='#4a4732';x.fillRect(0,30,W,132);stencil(x,(o.name||'USCM').toUpperCase().slice(0,14),128,98,72,'#14140f');},
 bandana:x=>{x.fillStyle='#8f1c2c';x.fillRect(0,0,W,H);const r=rng('bandana');x.strokeStyle='#e2d6cf';x.fillStyle='#e2d6cf';for(let i=0;i<9;i++){const X=20+(i%5)*54+(i>4?26:0),Y=i>4?140:52,a=r()*6;x.lineWidth=5;if(i%2){x.beginPath();x.arc(X,Y,11,0,7);x.stroke();}else for(let p=0;p<4;p++){x.beginPath();x.ellipse(X+Math.cos(a+p*1.57)*13,Y+Math.sin(a+p*1.57)*13,10,5,a+p*1.57,0,7);x.lineWidth=3.5;x.stroke();}}x.fillRect(0,8,W,4);x.fillRect(0,180,W,4);}
};
const cache=new Map();
const personal=name=>name?.startsWith('stamp-')?stampById(name.slice(6)):null;
export const hasSign=n=>Boolean(SIGNS[n]||personal(n));
export function signMaterial(T,sign,o={}){
 const stamp=personal(sign);if(stamp)return inkMaterial(T,stamp,true);
 const key=[sign,['name','tape'].includes(sign)?o.name:'',sign==='rank'?o.rank:''].join('|');let m=cache.get(key);if(m)return m;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');SIGNS[sign](x,o);const solid=sign==='bandana';
 // Paint wears off: small chips, never on cloth.
 if(!solid&&!['cross','flag','wing','rank','tape','flares'].includes(sign)){const r=rng('worn'+sign);x.globalCompositeOperation='destination-out';for(let i=0;i<150;i++){x.globalAlpha=.5+r()*.5;x.beginPath();x.ellipse(r()*W,r()*H,.6+r()*2.6,.5+r()*1.4,r()*3,0,7);x.fill();}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;if(solid)t.wrapS=t.wrapT=T.RepeatWrapping;
 m=new T.MeshStandardMaterial({map:t,roughness:.88,transparent:!solid,depthWrite:solid,polygonOffset:!solid,polygonOffsetFactor:-2,polygonOffsetUnits:-2});cache.set(key,m);return m;}
