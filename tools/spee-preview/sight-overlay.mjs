// A curved near-eye mask in CSS pixels. The simulation owns motion, sight
// lines, ammunition and acquisition. This module only projects accepted data.
import {armProfile} from '../../src/spee/core/armory.mjs';
const ink='#a8f4ff',aqua='#54d8f4',hot='#ff7655',amber='#ffbd68',paper='#e8fdff',glass='#031621cf';
const digits=(n,w=2)=>String(Math.round(n)).padStart(w,'0');
export function projection(v,w,h){
 if(!v||!(v.z>-1&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1))return null;
 return {x:w*(.5+v.x*.5),y:h*(.5-v.y*.5)};
}
export function bridgeHeading(yaw){return (Math.round(yaw*180/Math.PI)%360+360)%360;}
export function createSightOverlay({hud,opt,L,keyName,touchDevice}){
 const screen=document.createElement('canvas'),g=screen.getContext('2d');
 screen.id='hms-optics';screen.setAttribute('aria-hidden','true');screen.hidden=true;hud.prepend(screen);
 let live=false,last='',wide=0,high=0,unit=1;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const path=(points,c,thickness=1,fill=null)=>{
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
  if(fill){g.closePath();g.fillStyle=fill;g.fill();}
  g.lineWidth=thickness;g.strokeStyle=c;g.stroke();
 };
 const label=(s,x,y,px,color=ink,align='left',max=1000)=>{
  g.fillStyle=color;g.textAlign=align;g.font='600 '+Math.round(px)+'px ui-monospace,Consolas,monospace';g.fillText(s,x,y,max);
 };
 const arc=(x,y,r,a,b,c,k=1)=>{
  g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=k;g.stroke();
 };
 function reticle(x,y,p,locked,dim){
  const tone=dim?'#aaf4ffae':locked?hot:amber;
  const r=dim?10*unit:(37-15*p)*unit;
  for(const i of [-1,1])for(const j of [-1,1]){
   path([[x+i*r*.48,y+j*r],[x+i*r,y+j*r],[x+i*r,y+j*r*.48]],tone,dim?1.1:2.1);
  }
  if(!dim)arc(x,y,r+6,-Math.PI/2,Math.PI*(p*2-.5),tone,1.5);
 }
 function edge(w,h,x0,y0,sign,live,bars){
  g.save();g.translate(sign===1?0:w,0);g.scale(sign,1);
  const a=Math.min(w*.22,256),b=Math.max(40,a*.29),y=h*.41,low=h*.69;
  path([[a+23,y0],[a,y0+10],[b,y0+10],[x0,y0+b],[x0,y-18],[x0+9,y],[x0+9,h*.585],[x0,h*.585+16],[x0,low],[x0+24,low+25]],'#00bbe847',5);
  path([[a+23,y0],[a,y0+10],[b,y0+10],[x0,y0+b],[x0,y-18],[x0+9,y],[x0+9,h*.585],[x0,h*.585+16],[x0,low],[x0+24,low+25]],aqua,1.3);
  path([[x0+6,y0+b+26],[x0+6,y0+b],[b+1,y0+16],[a-28,y0+16]],'#91dcffa0');
  path([[x0+3,y0+b+29],[x0+3,y-31]],'#59d7fb91',2.2);
  for(let i=0;i<6;i++)path([[a-i*8-15,y0+6],[a-i*8-10,y0]],i<live?paper:'#5dc5ee4a',2);
  const n=20,dy=Math.min(9,h*.158/n);
  for(let i=0;i<n;i++)rect(x0+13,y+dy*(n-1-i),i%5===0?10:5,Math.max(1.5,dy-1.6),i/n<bars?bars<.2?hot:aqua:'#5283997a');
  g.restore();
 }
 function compass(w,h,y,yaw){
  const r=Math.min(w*.196,217),b=w/2,a=bridgeHeading(yaw),small=w<680;
  path([[b-r-8,y],[b-r+9,y+8],[b+r-9,y+8],[b+r+8,y]],'#67e1ff99',1);
  for(let i=-16;i<=16;i++){
   const off=i*2-(a%2),deg=(a+off+360)%360,x=b+r*off/36,major=deg%10===0;
   if(Math.abs(x-b)<30)continue;
   rect(x,y+9,1,major?9:4,major?ink:'#74ddff99');
   if(major&&!small)label(digits(deg,3),x,y+32,11,ink,'center');
  }
  path([[b-32,y],[b+32,y],[b+32,y+18],[b+22,y+28],[b-22,y+28],[b-32,y+18],[b-32,y]],aqua,1.25,glass);
  label(digits(a,3)+'°',b,y+20,15,paper,'center');
  path([[b-3,y+32],[b,y+36],[b+3,y+32]],amber,2);
 }
 function paint(op,s,project){
  const third=!!opt.third,small=wide<720||high<456,portrait=wide<high*.86,w=wide,h=high,b=w/2,y=h/2;
  const p=op.player,manual=s.mode==='manual',scarce=s.rounds<=.12*s.capacity,critical=s.link==='weak';
  const aimed=s.phase==='locked',tint=scarce||critical||aimed?hot:manual?amber:ink;
  const a=Math.max(8,Math.min(22,w*.014)),f=Math.max(11,Math.min(w/75,16,h/41));
  const cross=unit*13+(opt.calm?0:(p.recoil??0)*5);
  g.lineJoin='round';g.lineCap='butt';g.shadowColor='#01131ee3';g.shadowBlur=3;
  if(!third){
   const shade=g.createRadialGradient(b,y,Math.min(w,h)*.34,b,y,Math.hypot(w,h)*.526);
   shade.addColorStop(0,'#051c2f00');shade.addColorStop(.82,'#13628a16');shade.addColorStop(1,'#0a1c30b0');
   rect(0,0,w,h,shade);
   edge(w,h,a,8,1,s.contacts.length,s.integrity/100);
   edge(w,h,a,8,-1,s.contacts.length,s.rounds/s.capacity);
   compass(w,h,8,p.yaw);
   if(!p.aiming||!op.optic){
   const dot=aimed?hot:paper;
   for(const i of [-1,1])for(const j of [-1,1]){
    const theta=Math.atan2(i,j);
    arc(b,y,cross,theta-.5,theta+.5,ink,1.4);
   }
   for(const i of [-1,1]){
    path([[b+i*cross*.68,y],[b+i*cross*1.78,y]],dot,1.8);
    path([[b,y+i*cross*.7],[b,y+i*cross*1.35]],aqua,1.4);
   }
   rect(b-1.5,y-1.5,3,3,dot);
   }
   if(!small&&!touchDevice){
    for(const i of [-1,1])for(const j of [-2,-1,0,1,2]){
     const shift=Math.round((p.pitch*100)%10)*1.45;
     rect(b+i*cross*5.7,y+j*14.5+shift,(j?-8:-18)*i,1,'#93f1ff8a');
    }
   }
  }
  for(const t of s.contacts){
   const q=projection(project(t.target),w,h);if(!q)continue;
   const locked=t.id===s.targetId;
   if(!locked&&!third)reticle(q.x,q.y,0,false,true);
   else if(locked){
    reticle(q.x,q.y,s.progress,aimed,false);
    label(t.distance.toFixed(1)+' m',q.x,q.y-42*unit,f,aimed?hot:amber,'center');
   }
  }
  const station=armProfile(s.weapon),model=station.base===5?'M56':station.name.split(' ')[0];
  const left=portrait?12:w-Math.min(345,Math.max(214,w*.31))-Math.max(a*2,22);
  const bw=portrait?w-24:w-left-Math.max(a*2,22),bh=small?62:86;
  const x=touchDevice&&!portrait?b-bw/2:left,t=touchDevice?h-bh-12:portrait?h-bh-13:h-bh-18;
  const status=L('sg_'+s.phase);
  const mode=L(manual?'sg_manual':'sg_auto');
  path([[x,t+12],[x+12,t],[x+bw,t],[x+bw,t+bh-13],[x+bw-13,t+bh],[x,t+bh],[x,t+12]],aqua,1.3,glass);
  rect(x+18,t+2,bw-18,2,'#90dcff63');
  const ty=t+bh*.295;
  label(model+'   '+mode,x+12,ty,f+1,ink,'left',bw*.58);
  label(digits(s.rounds,3),x+bw-11,ty+bh*.13,f*2.35,scarce?hot:paper,'right',bw*.32);
  label(status,x+12,t+bh*.576,f,tint,'left',bw*.613);
  label('/ '+s.reserve,x+bw-11,t+bh*.593,f,ink,'right',bw*.28);
  const brace=s.mount&&!s.mount.ready;
  const st=brace?s.mount.extension:s.phase==='acquiring'?s.progress:s.phase==='reloading'?1-p.reloading/Math.max(.001,op.handling?.duration??4.2):s.rounds/s.capacity;
  const m=24,u=(bw-26)/m;
  for(let i=0;i<m;i++)rect(x+11+u*i,t+bh*.656,u-1.35,4,i/m<st?scarce?hot:aqua:'#234251');
  label('HMS '+s.integrity+'%   '+digits(s.contacts.length)+' '+L('sg_contacts'),x+11,t+bh-6,Math.max(10,f-1),critical?hot:ink,'left',bw*.66);
  label(touchDevice?'× '+s.capacity:keyName('KeyJ')+'  /  L3+Y',x+bw-16,t+bh-6,Math.max(10,f-1),amber,'right',bw*.27);
  if(s.mount&&!touchDevice){
   const cap=L(s.mount.tight?'sg_push':'sg_pull');
   const note=keyName('AltLeft')+'   '+cap.toUpperCase()+'    L3+R3';
   const tone=s.mount.obstructed?hot:brace?amber:aqua;
   rect(x+18,t-20,bw-18,18,'#04121ab8');
   label(note,x+bw-8,t-7,Math.max(10,f-1),tone,'right',bw-31);
  }
  g.shadowBlur=0;
 }
 function update(op,s,visible,project){
  if(!visible){if(live){hud.removeAttribute('data-hms');screen.hidden=true;live=false;last='';}return;}
  if(!live){live=true;screen.hidden=false;}
  const mode=opt.third?'third':'first';
  if(hud.dataset.hms!==mode)hud.dataset.hms=mode;
  const w=hud.clientWidth,h=hud.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(globalThis.devicePixelRatio||1,1.6,2048/Math.max(w,h));
  if(w!==wide||h!==high||screen.width!==Math.round(w*dpr)){
   wide=w;high=h;unit=Math.max(.78,Math.min(1.34,h/730));
   screen.width=Math.round(w*dpr);screen.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);last='';
  }
  const stamp=[s.phase,s.mount?.tight,Math.round((s.mount?.extension??1)*24),s.weapon,s.mode,s.rounds,s.reserve,s.integrity,Math.round(s.progress*50),bridgeHeading(op.player.yaw),
   Math.round(op.player.pitch*100),op.player.aiming,opt.third,opt.lang,Math.round(op.player.recoil*100),Math.round(op.player.reloading*20)].join('/');
  if(!s.contacts.length&&stamp===last)return;
  last=s.contacts.length?'':stamp;g.clearRect(0,0,w,h);paint(op,s,project);
 }
 return {update,screen};
}
