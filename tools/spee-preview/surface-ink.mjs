// Symbols and geographical overlays in display pixels. The simulation
// owns validation. Its target.ok is authoritative for the amber cross.
import {outposts} from '../../src/spee/game/planet-outposts.mjs';
import {longitudeRad as wrap} from '../../src/spee/game/solar-geodesy.mjs';
import {sampleSite} from './surface-raster.mjs';
import {flightFootprint} from '../../src/spee/game/planet-maps.mjs';
const PI=Math.PI,TAU=2*PI,RAD=PI/180,DEG=180/PI;
const mint='#b1ffdb',ink='#051712',ice='#c9e8e5',orange='#ff923e',yellow='#ffdc82';
const font=n=>'600 '+n+'px ui-monospace,"Liberation Mono",Consolas,monospace';
const nice=x=>{
 const power=10**Math.floor(Math.log10(Math.max(1e-10,x))),m=x/power;
 return (m>=5?5:m>=2?2:1)*power;
};
const interval=deg=>deg>70?90:deg>34?45:deg>20?30:deg>12?15:nice(deg);
export const coordinates=(view,u,v)=>({
 lat:Math.max(-PI/2,Math.min(PI/2,view.lat+(.5-v)*PI/view.zoom)),
 lon:wrap(view.lon+(u-.5)*TAU/view.zoom)
});
export const project=(view,{lat,lon},w,h)=>({
 x:w*(.5+wrap(lon-view.lon)*view.zoom/TAU),y:h*(.5+(view.lat-lat)*view.zoom/PI)
});
const valid=q=>q&&Number.isFinite(q.lat)&&Number.isFinite(q.lon)&&Math.abs(q.lat)<=PI/2+1e-8;
const visible=(p,w,h,r=0)=>p.x>=-r&&p.y>=-r&&p.x<=w+r&&p.y<=h+r;
function segment(g,x0,y0,x1,y1){g.moveTo(x0,y0);g.lineTo(x1,y1);}
function circle(g,x,y,r){g.beginPath();g.arc(x,y,r,0,TAU);}
function outlined(g,width,color){
 g.strokeStyle=ink;g.lineWidth=width+2.6;g.stroke();
 g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function text(g,t,x,y,align='left',color=ice){
 g.fillStyle=color;g.textAlign=align;g.strokeStyle='#041514df';g.lineWidth=3.5;
 g.strokeText(t,x,y);g.fillText(t,x,y);
}
function angle(x,isLat,fr,places){
 const suffix=isLat?(x<0?'S':'N'):(x<0?(fr?'O':'W'):'E');
 const value=Math.abs(x*DEG).toFixed(places);
 return (fr?value.replace('.',','):value)+'°'+suffix;
}
function grid(g,view,w,h,fr){
 const small=w<420,step=interval((small?76:96)*360/w/view.zoom);
 const digits=Math.max(0,Math.ceil(-Math.log10(step)));
 const left=view.lon*DEG-180/view.zoom,top=view.lat*DEG+90/view.zoom;
 const lonStart=Math.ceil(left/step)*step,latStart=Math.floor(top/step)*step;
 const labels=[];
 g.save();g.beginPath();g.font=font(small?9:10);
 for(let d=lonStart;d<left+360/view.zoom;d+=step){
  const x=(d-left)*view.zoom*w/360;
  segment(g,x,0,x,h);
  if(x>38&&x<w-40)labels.push([angle(wrap(d*RAD),false,fr,digits),x,10,'center']);
 }
 for(let d=latStart;d>top-180/view.zoom;d-=step){
  const y=(top-d)*view.zoom*h/180;
  segment(g,0,y,w,y);
  if(y>29&&y<h-25)labels.push([angle(d*RAD,true,fr,digits),5,y-7,'left']);
 }
 g.lineWidth=1.4;g.strokeStyle='rgba(0,17,20,.36)';g.stroke();
 g.lineWidth=.6;g.strokeStyle='rgba(182,243,235,.34)';g.stroke();
 g.globalAlpha=.9;
 for(const args of labels)text(g,...args);
 g.restore();
}
function marker(g,p,x,y){
 if(p.kind==='city'){
  const n=p.major?4:3;
  g.fillStyle=ink;g.fillRect(x-n/2-1,y-n/2-1,n+2,n+2);
  g.fillStyle='#ffdfa1';g.fillRect(x-n/2,y-n/2,n,n);
  return;
 }
 g.save();g.translate(x,y);g.beginPath();
 switch(p.kind){
  case 'heritage':
   segment(g,-2,5,-2,-5);g.lineTo(5,-3);g.lineTo(-2,0);
   break;
  case 'fort':
   g.moveTo(-5,4);g.lineTo(-5,-4);g.lineTo(-2,-4);g.lineTo(-2,-1);
   g.lineTo(2,-1);g.lineTo(2,-4);g.lineTo(5,-4);g.lineTo(5,4);g.closePath();break;
  case 'habitat':
   g.moveTo(-5,4);g.lineTo(-5,-1);g.lineTo(0,-5);
   g.lineTo(5,-1);g.lineTo(5,4);g.closePath();break;
  case 'relay':
   segment(g,0,5,0,-3);g.moveTo(-4,-2);g.arc(0,-2,4,Math.PI,0,true);break;
  case 'wreck':
   segment(g,-4,-4,4,4);segment(g,-4,4,4,-4);break;
  case 'observatory':
   segment(g,-5,3,5,3);g.arc(0,3,5,0,-Math.PI,true);segment(g,0,2,5,-5);break;
  default:
   g.arc(0,0,4,0,TAU);segment(g,0,-6,0,-2);segment(g,0,2,0,6);break;
 }
 outlined(g,1.5,p.kind==='heritage'?'#f0e2b9':'#8de6ed');g.restore();
}
function points(g,body,view,w,h,fr,avoid){
 const max=Math.min(19,Math.ceil(w*h/19000)),sent=[];
 g.font=font(w<420?10:11);
 // The marker's landing property runs terrain probes. Only the flight
 // deck, and only on explicit selection, should ever call that getter.
 const all=outposts(body);
 for(const major of [true,false])for(const p of all){
  if(p.major!==major)continue;
  const {x,y}=project(view,p,w,h);
  if(y<29||y>h-33||x<38||x>w-14)continue;
  const name=fr?p.fr:p.en,width=g.measureText(name).width,pad=p.kind==='city'?6:11;
  const right=x+width+pad<w-7,l=right?x:x-pad-width,r=right?x+pad+width:x;
  if(l<33||avoid.some(q=>Math.abs(q.y-y)<21&&q.x>l-19&&q.x<r+19))continue;
  if(sent.some(q=>Math.abs(q.y-y)<26&&r+19>q.l&&l<q.r+19))continue;
  sent.push({l,r,y});
  marker(g,p,x,y);
  text(g,name,x+(right?pad:-pad),y+.5,right?'left':'right',p.kind==='city'||p.kind==='heritage'?'#f3e7c7':'#cefbff');
  if(sent.length>=max)return;
 }
}
// Ground party assets have precedence over distant settlement names.
// Keep their symbol at the surveyed coordinate and suppress colliding text.
function waypoints(g,state,view,w,h,fr,avoid,hits){
 const marks=state.marks;
 if(!marks?.length)return;
 const placements=[];
 g.save();g.font=font(w<420?10:11);
 for(const p of marks){
  if(!valid(p)||p.kind==='route'&&valid(state.target)&&p.lat===state.target.lat&&p.lon===state.target.lon)continue;
  const {x,y}=project(view,p,w,h);
  if(!visible({x,y},w,h,9))continue;
  const width=7,color=p.kind==='ship'?ice:p.kind==='apc'?'#ffcd76':p.kind==='survey'?'#d7adff':
   p.kind==='weapon'?'#ffc498':p.kind==='crew'?'#8accff':p.kind==='tool'?'#ebd990':mint;
  if(placements.some(o=>Math.abs(o.x-x)<12&&Math.abs(o.y-y)<14))continue;
  placements.push({x,y});
  if(avoid.every(o=>Math.abs(o.x-x)>10||Math.abs(o.y-y)>10)){
   g.beginPath();
   if(p.kind==='ship'){
    g.moveTo(x,y-width);g.lineTo(x-width,y+5);g.lineTo(x+width,y+5);g.closePath();
    segment(g,x,y-width,x,y+5);
   }else if(p.kind==='apc'){
    g.rect(x-7,y-4,14,8);segment(g,x-4,y+6,x-2,y+6);segment(g,x+2,y+6,x+4,y+6);
   }else if(p.kind==='crew'){
    g.arc(x,y-4,2.4,0,TAU);g.moveTo(x-5,y+5);g.lineTo(x-3,y);g.lineTo(x+3,y);g.lineTo(x+5,y+5);
   }else if(p.kind==='weapon'){
    g.rect(x-7,y-2,9,4);segment(g,x+1,y,x+7,y);segment(g,x-4,y+2,x-6,y+5);
   }else if(p.kind==='tool'){
    g.rect(x-5,y-5,10,10);segment(g,x-2,y,x+2,y);segment(g,x,y-2,x,y+2);
   }else if(p.kind==='beacon'){
    segment(g,x,y-4,x,y+7);segment(g,x-4,y+7,x+4,y+7);g.moveTo(x+3,y-5);g.arc(x,y-5,3,0,TAU);
   }else{
    g.moveTo(x,y-6);g.lineTo(x+6,y);g.lineTo(x,y+6);g.lineTo(x-6,y);g.closePath();
   }
   outlined(g,1.8,color);hits.push({p,left:x-8,right:x+8,top:y-8,bottom:y+8});
  }
  const value=fr?p.fr:p.en,name=value?.length>26?value.slice(0,25)+'…':value;
  if(!name)continue;
  const wide=g.measureText(name).width;
  for(const [a,b] of [[13,0],[-13-wide,0],[10,25],[10,-25],[-10-wide,25],[-10-wide,-25]]){
   const left=a+x,right=left+wide,row=y+b;
   if(left<29||right>w-12||row<24||row>h-33)continue;
   if(avoid.some(o=>Math.abs(row-o.y)<20&&o.x>=left-12&&o.x<=right+12))continue;
   text(g,name,left,row,'left',color);hits.push({p,left,right,top:row-7,bottom:row+7});
   for(let dx=0;dx<wide+10;dx+=10)avoid.push({x:left+dx,y:row});
   break;
  }
  avoid.push({x,y});
  if(placements.length>=20)break;
 }
 g.restore();
}
function detailFrame(g,body,view,w,h){
 const box=flightFootprint(body);
 if(!box)return;
 const p=project(view,box,w,h),size=w*view.zoom;
 const dx=size*box.halfLon/TAU,dy=h*view.zoom*box.halfLat/PI;
 if(dx<7||dy<7||p.y+dy<0||p.y-dy>h)return;
 g.save();g.setLineDash([6,4]);g.globalAlpha=.76;
 g.beginPath();
 for(const x of [p.x-size,p.x,p.x+size])if(x+dx>0&&x-dx<w)g.rect(x-dx,p.y-dy,2*dx,2*dy);
 outlined(g,1.3,'#87ffd4');
 g.restore();
}
function scale(g,body,view,w,h,avoid){
 const small=w<420,perPixel=body.radiusM*Math.cos(view.lat)*TAU/(view.zoom*w);
 const metres=nice(perPixel*(small?54:92)),x=w-11,len=metres/perPixel;
 const y=avoid.some(p=>p.x>x-len-16&&p.y>h-38)?41:h-10;
 if(!(len>0&&len<w/2))return;
 const label=metres>=1000?Math.round(metres/1000)+' km':metres>=1?Math.round(metres)+' m':Math.round(metres*100)+' cm';
 g.beginPath();segment(g,x-len,y,x,y);segment(g,x-len,y-4,x-len,y+1);segment(g,x,y-4,x,y+1);
 outlined(g,1.3,ice);g.font=font(small?9:10);text(g,label,x,y-11,'right');
}
function route(g,points,view,w,h){
 let prev=null;
 const world=view.zoom*w;
 g.beginPath();
 for(const p of points){
  if(!valid(p)){prev=null;continue;}
  const at=project(view,p,w,h);
  if(prev){
   const dx=at.x-prev.x;
   if(Math.abs(dx)>world/2){
    const shift=dx>0?world:-world;
    segment(g,prev.x,prev.y,at.x-shift,at.y);segment(g,prev.x+shift,prev.y,at.x,at.y);
   }else if(Math.max(at.x,prev.x)>=0&&Math.min(at.x,prev.x)<=w&&Math.max(at.y,prev.y)>=0&&Math.min(at.y,prev.y)<=h)
    segment(g,prev.x,prev.y,at.x,at.y);
  }
  prev=at;
 }
}
function course(from,to){
 const d=wrap(to.lon-from.lon),s1=Math.sin(from.lat),c1=Math.cos(from.lat);
 const s2=Math.sin(to.lat),c2=Math.cos(to.lat);
 const heading=Math.atan2(Math.sin(d)*c2,c1*s2-s1*c2*Math.cos(d));
 const arc=Math.acos(Math.max(-1,Math.min(1,s1*s2+c1*c2*Math.cos(d))));
 if(arc<.004)return [from,to];
 const line=[from],steps=Math.min(100,Math.ceil(arc*32));
 for(let k=1;k<steps;k++){
  const t=k*arc/steps,c=Math.cos(t),s=Math.sin(t);
  const a=Math.max(-1,Math.min(1,s1*c+c1*s*Math.cos(heading)));
  line.push({lat:Math.asin(a),lon:wrap(from.lon+Math.atan2(Math.sin(heading)*s*c1,c-s1*a))});
 }
 line.push(to);return line;
}
function craft(g,{x,y},yaw){
 g.save();g.translate(x,y);
 // A positive yaw in the pilot's right-handed frame turns west.
 g.rotate(-yaw);
 circle(g,0,0,11);g.fillStyle='rgba(5,28,21,.75)';g.fill();
 g.lineWidth=1;g.strokeStyle='#bcffe9';g.stroke();
 g.beginPath();g.moveTo(0,-14);g.lineTo(7,7);g.lineTo(0,3);g.lineTo(-7,7);g.closePath();
 g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.fillStyle=mint;g.fill();g.restore();
}
function targetMark(g,{x,y},blocked){
 const hue=blocked?orange:yellow;
 g.save();g.translate(x,y);
 g.beginPath();g.moveTo(0,-13);g.lineTo(13,0);g.lineTo(0,13);g.lineTo(-13,0);g.closePath();
 g.fillStyle='rgba(30,18,4,.65)';g.fill();outlined(g,1.9,hue);
 if(blocked){
  g.beginPath();segment(g,-4,-4,4,4);segment(g,4,-4,-4,4);outlined(g,2.4,hue);
 }else{circle(g,0,0,2.7);g.fillStyle=hue;g.fill();}
 g.restore();
}
function sunlight(g,{x,y}){
 g.beginPath();
 for(let i=0;i<8;i++){
  const a=Math.PI*i/4,u=Math.sin(a),v=Math.cos(a);
  segment(g,x+6*u,y+6*v,x+8.5*u,y+8.5*v);
 }
 outlined(g,1.1,yellow);
 circle(g,x,y,4.2);g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.fillStyle=yellow;g.fill();
}
function crosshair(g,{x,y}){
 g.beginPath();
 for(const sign of [-1,1]){
  segment(g,x+sign*5,y,x+sign*12,y);segment(g,x,y+sign*5,x,y+sign*12);
 }
 outlined(g,1,'#ffffff');
}
// The readout is computed at the exact pointer coordinate, independently
// of the chart's preview or final raster. No rounding before selection.
export function siteLabel(body,point,fr,zoom=1){
 const digits=Math.min(6,Math.max(1,Math.ceil(Math.log10(zoom)+1)));
 const where=angle(point.lat,true,fr,digits)+' '+angle(point.lon,false,fr,digits);
 if(body.kind==='star'||body.kind==='gas'||body.kind==='gas_giant')return where;
 const out={},h=sampleSite(body,point.lat,point.lon,out),box=flightFootprint(body);
 const fine=box&&Math.abs(wrap(point.lon-box.lon))<box.halfLon&&Math.abs(point.lat-box.lat)<box.halfLat;
 return where+' · '+(out.water?(fr?'EAU':'WATER'):Math.round(h)+' m')+(fine?(fr?' MNT':' DEM'):'');
}
export function chartInk(g,state,view,w,h,fr,cursor){
 const {body,target,sun,history}=state,at=p=>project(view,p,w,h);
 const ship=at(state),goal=valid(target)?at(target):null,day=valid(sun)&&body.kind!=='star'?at(sun):null;
 const focus=cursor?at(cursor):null;
 g.save();g.textBaseline='middle';g.lineJoin='round';g.lineCap='round';
 grid(g,view,w,h,fr);detailFrame(g,body,view,w,h);
 if(day&&visible(day,w,h,9))sunlight(g,day);
 if(history?.length){
  g.save();g.globalAlpha=.85;
  route(g,history.length>512?history.slice(-512):history,view,w,h);outlined(g,1.5,'#79d7dc');
  g.restore();
 }
 if(goal){
  g.save();g.setLineDash([4,5]);route(g,course(state,target),view,w,h);
  outlined(g,1.2,target.ok===false?orange:yellow);g.restore();
 }
 const occupied=[ship,goal,day,focus].filter(Boolean),hits=[];
 waypoints(g,state,view,w,h,fr,occupied,hits);
 points(g,body,view,w,h,fr,occupied);
 if(visible(ship,w,h,15))craft(g,ship,state.yaw||0);
 if(goal&&visible(goal,w,h,15))targetMark(g,goal,target.ok===false);
 if(focus&&visible(focus,w,h))crosshair(g,focus);
 const avoid=[focus,goal,ship].filter(p=>p&&visible(p,w,h,14));
 scale(g,body,view,w,h,avoid);
 const active=cursor??(goal?target:state);
 const source=cursor?'+':(goal?(target.ok===false?'×':'◇'):'▲');
 const message=source+' '+siteLabel(body,active,fr,view.zoom);
 const zoom=view.zoom<10?Math.round(view.zoom*10)/10:Math.round(view.zoom);
 g.font=font(w<430?10:11);
 const title=message+'  ×'+(fr?String(zoom).replace('.',','):zoom);
 const line=g.measureText(title).width<w-86?title:message;
 const maxWidth=Math.max(40,w-86),length=Math.min(maxWidth,g.measureText(line).width)+14;
 // The readout may not hide the navigation target, including a ship
 // close to the lower edge when inspecting a high-resolution patch.
 const right=Math.max(6,w-length-(w<420?74:112));
 const [x,y]=[[6,h-15],[right,h-15],[6,30],[right,30]].find(([x,y])=>
  !avoid.some(p=>Math.abs(p.y-y)<25&&p.x>x-16&&p.x<x+length+16))??[6,h-15];
 g.fillStyle='rgba(2,20,20,.87)';g.fillRect(x,y-10,length,20);
 g.fillStyle=cursor?'#fff':goal?(target.ok===false?orange:yellow):mint;
 g.textAlign='left';g.fillText(line,x+7,y,maxWidth);
 g.restore();
 return hits;
}
// Use the rectangles actually drawn. A hidden label must never steal a tap
// from a visible crew member, vehicle or piece of equipment.
export function surfaceHit(hits,x,y,pad=0){
 let best=Infinity,mark=null;
 for(const {left,right,top,bottom,p} of hits){
  const d=Math.hypot(Math.max(0,left-x,x-right),Math.max(0,top-y,y-bottom));
  if(d<=pad&&d<best){best=d;mark=p;}
 }
 return mark;
}
