import {viewOf,detailCamera,project,linePoint,nameOf,prettyDistance,distanceM,inBox} from './orbit-plane.mjs';
import {MINT,GOLD,ICE,DIM,INK,PI,TAU,font,stroke,line,circle,text,diamond,brackets,symbol} from './orbit-glyphs.mjs';

const J2000=Date.UTC(2000,0,1,12);
const nice=n=>{
 const u=10**Math.floor(Math.log10(n)),v=n/u;
 return u*(v>=5?5:v>=2?2:1);
};
const overlaps=(a,b,pad=1)=>a.x+a.w+pad>b.x&&a.x<b.x+b.w+pad&&a.y+a.h+pad>b.y&&a.y<b.y+b.h+pad;

function background(g,view,side,quality){
 const {x,y,w,h,scale}=view;
 const grad=g.createRadialGradient(x+w*.46,y+h*.52,0,x+w*.52,y+h*.5,Math.max(h,w)*.72);
 grad.addColorStop(0,side?'#11323a':'#0d2b32');grad.addColorStop(.7,side?'#051820':'#04151d');grad.addColorStop(1,'#020a10');
 g.fillStyle=grad;g.fillRect(x,y,w,h);
 // A sparse static star field stays distinct from the navigable symbols.
 if(quality){
  let seed=714567;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<Math.floor(w*h/670);i++){
   const k=rnd()*.8+.39;
   g.fillStyle=i%8?'#d9faff49':'#bde6d28f';
   g.fillRect(x+Math.floor(w*rnd()),y+Math.floor(h*rnd()),k,k);
  }
 }
 const step=nice(scale*(side?58:86))/scale;
 const originX=x+w/2-view.u/scale,originY=y+h/2-view.v/scale;
 const sx=x+(originX-x)%step,sy=y+(originY-y)%step;
 g.beginPath();
 for(let tx=sx;tx<x+w;tx+=step)stroke(g,tx,y,tx,y+h);
 for(let ty=sy;ty<y+h;ty+=step)stroke(g,x,ty,x+w,ty);
 g.strokeStyle='#84bcc419';g.lineWidth=.85;g.stroke();
 g.beginPath();
 for(let tx=sx;tx<x+w;tx+=step)for(let ty=sy;ty<y+h;ty+=step){
  stroke(g,tx-1.6,ty,tx+1.6,ty);stroke(g,tx,ty-1.6,tx,ty+1.6);
 }
 g.strokeStyle='#94c5be36';g.lineWidth=.8;g.stroke();
 g.beginPath();
 for(let t=0;t<h/2;t+=9){
  const n=t%45===0?5:2;
  for(const sign of [-1,1]){
   const j=y+h*.5+sign*t;
   stroke(g,x,j,x+n,j);stroke(g,x+w,j,x+w-n,j);
  }
 }
 g.strokeStyle='#87b5b477';g.lineWidth=1;g.stroke();
}

function path(g,r,view,current,target,focus){
 const q=r.orbit;
 if(!q||q.rx<view.scale*2.7)return;
 if((view.mode==='moons'||view.mode==='planet')&&r.id===view.anchor)return;
 const {x,y}=linePoint(view,q),rx=q.rx/view.scale,ry=q.ry/view.scale;
 const dx=q.width/view.scale,dy=q.height/view.scale;
 if(x+dx<view.x||x-dx>view.x+view.w||y+dy<view.y||y-dy>view.y+view.h)return;
 if(rx>view.w*70)return;
 g.beginPath();g.ellipse(x,y,rx,Math.max(ry,.25),q.angle,0,TAU);
 g.lineWidth=target||current||focus?1.28:.89;
 g.strokeStyle=target?'#fabe649c':current?'#55e6bdab':focus?'#dcfffdb2':
  r.moon?'#80aebb78':r.body.type==='planet'?'#7eaeba7c':'#80a6b765';
 if(['asteroid','dwarf'].includes(r.body.type)&&!target&&!current&&!focus)g.setLineDash([3,5]);
 g.stroke();g.setLineDash([]);
}
function markers(model,view,state,small){
 const visible=[],projected=new Map(),d=small ? .84 : 1;
 for(const r of model.rows)projected.set(r.id,project(view,r));
 for(const row of model.rows){
  const {id,body}=row,{x,y}=projected.get(id);
  const target=id===state.targetId,current=id===state.bodyId,focus=id===state.hoverId;
  const special=target||current||id===state.focusId;
  const anchor=id===view.anchor;
  const important=special||anchor||row.star;
  const base=(row.star?5.6:row.moon?2.45:body.type==='planet'?4.1:2.8)*d;
  const physical=body.radiusM/view.scale;
  const r=Math.max(base,physical);
  if(!inBox(view,x,y,-r)||r>Math.max(view.w,view.h)*4)continue;
  if(row.moon&&!important){
   const parent=projected.get(row.parent.id);
   if(Math.hypot(parent.x-x,parent.y-y)<Math.max(8,row.parent.body.radiusM/view.scale+r+1))continue;
  }
  const priority=(id===state.focusId?10000:0)+(target?9000:0)+(current?8000:0)+(anchor?4000:0)+
   (row.star?2900:row.moon?300:body.type==='planet'?1250:670)+Math.log1p(body.radiusM);
  visible.push({id,row,x,y,r,target,current,focus,important,special,priority});
 }
 visible.sort((a,b)=>b.priority-a.priority);
 const shown=[];
 for(const a of visible){
  if(!a.important&&shown.some(b=>Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+1.5))continue;
  shown.push(a);
 }
 // Preserve real positions in a compressed conjunction. Draw only the
 // small stellar core under overlapping priorities, with distinct locks.
 const highlights=shown.filter(q=>q.current||q.target);
 for(const q of shown){
  if(q.row.star&&highlights.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<q.r+p.r+4))q.compressed=true;
  if(q.current&&highlights.some(p=>p.target&&p!==q&&Math.hypot(p.x-q.x,p.y-q.y)<p.r+q.r+6))q.pair=true;
 }
 return shown;
}
function scaleBar(g,view,fr,small){
 const {x,y,w,h,scale}=view;
 const length=nice(scale*Math.min(small?61:84,w*.34)),px=length/scale;
 const left=x+11,bottom=y+h-11;
 g.beginPath();stroke(g,left,bottom,left+px,bottom);
 for(let i=0;i<=4;i++)stroke(g,left+px*i/4,bottom+1,left+px*i/4,bottom-(i%2?2:4));
 g.strokeStyle='#a5c9cc';g.lineWidth=1;g.stroke();
 text(g,prettyDistance(length,fr),left,bottom-12,ICE,small?9:10);
 return {x:left-3,y:bottom-20,w:px+11,h:25};
}

function shorten(g,label,bound){
 if(g.measureText(label).width<=bound)return label;
 let title=label;
 while(title.length>2&&g.measureText(title+'…').width>bound)title=title.slice(0,-1);
 return title+'…';
}
function displayName(row,model,fr){
 const name=nameOf(row,fr);
 if(model.system.point?.source!=='procedural')return name;
 if(row.star)return fr?'Étoile':'Star';
 const prefix=model.system.name+' ';
 if(!name.startsWith(prefix))return name;
 const suffix=name.slice(prefix.length);
 return row.moon?suffix:(fr?'Planète ':'Planet ')+suffix;
}
function labelBoxes(g,view,rows,obstacles,fr,small,side,model){
 const accepted=[],circles=rows.map(({x,y,r,special})=>({x,y,r:r+(special?6:1)}));
 const limit=small?8:side?8:15,maxLength=(side ? .57 : .42)*view.w;
 for(const mark of rows){
  if(accepted.length>=limit)break;
  const {x,y,r,row,special,focus}=mark;
  if(!inBox(view,x,y,-2))continue;
  const size=small?special?10:9:special?12:side?10:11;
  g.font=font(size);
  const name=shorten(g,displayName(row,model,fr),maxLength);
  const width=Math.ceil(g.measureText(name).width)+9,height=size+5,reach=r*(mark.target&&r>9?1.42:1)+(special?9:5);
  const options=[];
  const raise=y>view.y+.7*view.h?1:-1;
  const preferred=x>view.x+view.w*.69?-1:1;
  for(const distance of [0,1,2,3,4,5,6]){
   for(const a of [preferred,-preferred])for(const b of [raise,-raise]){
    const gap=reach+Math.min(distance,2)*4;
    const dy=b*(distance===0?0:distance===1?10:10+(distance-1)*(height+1));
    options.push({x:x+a*gap-(a<0?width:0),y:y+dy-height/2,w:width,h:height});
    if(!distance)break;
   }
   if(!distance)for(const b of [-1,1]){
    options.push({x:x-width/2,y:y+b*(reach+height*.5)-height/2,w:width,h:height});
   }
  }
  const box=options.find(q=>{
   if(!inBox(view,q.x,q.y,4)||!inBox(view,q.x+q.w,q.y+q.h,4))return false;
   if(obstacles.some(o=>overlaps(o,q,2)))return false;
   return !circles.some(p=>{
    const d=Math.max(0,Math.abs(p.x-q.x-q.w/2)-q.w/2),e=Math.max(0,Math.abs(p.y-q.y-q.h/2)-q.h/2);
    return d*d+e*e<(p.r+.8)**2;
   });
  });
  if(!box)continue;
  obstacles.push(box);
  accepted.push({mark,box,name,size,color:focus?'#fff':mark.target?GOLD:mark.current?MINT:row.star?'#ffde9e':ICE});
 }
 return accepted;
}

function labels(g,list){
 for(const {mark,box,color} of list){
  const {x,y,r}=mark,tipX=Math.max(box.x,Math.min(x,box.x+box.w)),tipY=box.y+box.h/2;
  const a=Math.atan2(tipY-y,tipX-x),d=Math.hypot(tipX-x,tipY-y),offset=r+(mark.special?7:2);
  if(d>offset+4)line(g,x+Math.cos(a)*offset,y+Math.sin(a)*offset,tipX,tipY,color+'97',.95);
 }
 for(const {mark,box,name,size,color} of list){
  const {x,y,w,h}=box;
  g.fillStyle=mark.special?'#031118f5':'#04151ce8';g.fillRect(x,y,w,h);
  if(mark.special){
   g.strokeStyle=color+'85';g.lineWidth=.9;g.strokeRect(x+.5,y+.5,w-1,h-1);
  }
  text(g,name,x+w/2,y+h/2+.5,color,size,'center');
 }
}

function detailTitle(model,view,fr){
 const row=model.byId.get(view.anchor);
 if(view.mode==='system')return fr?'SYSTÈME':'SYSTEM';
 if(view.mode==='inner')return fr?'ORB. INTERNES':'INNER ORBITS';
 return displayName(row,model,fr).toUpperCase();
}
function transfer(g,model,state,view){
 const a=model.byId.get(state.bodyId),b=model.byId.get(state.targetId);
 if(!a||!b||a===b)return;
 const from=project(view,a),to=project(view,b);
 if(!inBox(view,from.x,from.y)||!inBox(view,to.x,to.y)||Math.hypot(from.x-to.x,from.y-to.y)<23)return;
 g.setLineDash([4,4]);
 line(g,from.x,from.y,to.x,to.y,'#ffc571c0',1.2);g.setLineDash([]);
}
function diameter(g,view,mark,fr){
 if(!mark||mark.r<16)return null;
 const {r,x,y,row}=mark;
 const baseline=y+(mark.target?r*1.42:r)+16;
 if(!inBox(view,x+r,baseline+18,5)||!inBox(view,x-r,baseline,5))return null;
 const d=row.body.radiusM*2,km=d/1000;
 const value=km>=1?km.toLocaleString(fr?'fr-FR':'en-US',{maximumFractionDigits:km<100?1:0})+' km':
  Math.round(d)+' m';
 const title='Ø '+value;
 g.beginPath();
 for(const sign of [-1,1]){
  const end=x+sign*r;
  stroke(g,end,baseline-5,end,baseline+4);
  stroke(g,end,baseline,end-sign*4,baseline-2);
  stroke(g,end,baseline,end-sign*4,baseline+2);
 }
 stroke(g,x-r,baseline,x+r,baseline);g.lineWidth=.85;g.strokeStyle='#8cc6cc';g.stroke();
 text(g,title,x,baseline+12,ICE,10,'center');
 const half=Math.max(r,g.measureText(title).width/2)+4;
 return {x:x-half,y:baseline-7,w:2*half,h:26};
}

function bearings(g,view,state,scene,obstacles){
 const {model,bodyId,targetId}=state;
 const cx=view.x+view.w/2,cy=view.y+view.h/2;
 const plotted=[];
 for(const id of new Set([targetId,bodyId])){
  const row=model.byId.get(id);
  if(!row)continue;
  const p=project(view,row);
  if(inBox(view,p.x,p.y))continue;
  const dx=p.x-cx,dy=p.y-cy;
  const t=Math.min((view.w/2-13)/Math.abs(dx),(view.h/2-12)/Math.abs(dy));
  const a=Math.atan2(dy,dx),color=id===targetId?GOLD:MINT;
  let x=cx+dx*t,y=cy+dy*t;
  if(plotted.some(q=>Math.hypot(q.x-x,q.y-y)<19)){
   x-=20*Math.cos(a);y-=20*Math.sin(a);
  }
  const safe=obstacles.every(o=>!inBox(o,x,y,-10));
  if(!safe){x-=21*Math.cos(a);y-=21*Math.sin(a);}
  g.save();g.translate(x,y);g.rotate(a);
  circle(g,0,0,8.5);g.fillStyle=INK;g.fill();
  g.beginPath();g.moveTo(6,0);g.lineTo(-4,-5);g.lineTo(-1,0);g.lineTo(-4,5);g.closePath();
  g.fillStyle=color;g.fill();g.restore();
  plotted.push({id,x,y});scene.bearings.push({id,x,y});
  obstacles.push({x:x-9,y:y-9,w:18,h:18});
 }
}
// The planet-centred offset stays in metres until projection. At system
// scale the service orbit is deliberately unresolved, never moved off-body.
function serviceMark(g,view,state,scene,obstacles,marks){
 const q=state.port,row=state.model.byId.get(state.bodyId);
 if(!q||!row?.pos||q.orbit.radiusM/view.scale<26)return null;
 const o=project(view,row),at=p=>({x:o.x+p.z/view.scale,y:o.y-p.x/view.scale});
 const p=at(q.offset),color='#ffcf91';
 const u=q.orbit.up,v=q.orbit.tangent,r=q.orbit.radiusM;
 g.save();g.strokeStyle='#dda969a6';g.lineWidth=.85;g.setLineDash([4,3]);g.beginPath();
 for(let j=0;j<=96;j++){
  const a=TAU*j/96,c=r*Math.cos(a),s=r*Math.sin(a);
  const x=at({x:u.x*c+v.x*s,z:u.z*c+v.z*s});if(j)g.lineTo(x.x,x.y);else g.moveTo(x.x,x.y);
 }
 g.stroke();g.restore();
 if(!inBox(view,p.x,p.y,12)||obstacles.some(k=>inBox(k,p.x,p.y,-10))||
    marks.some(k=>k.id!==state.bodyId&&Math.hypot(k.x-p.x,k.y-p.y)<k.r+5))return null;
 const box={x:p.x-12,y:p.y-12,w:24,h:24,action:'port'};
 const offsets=[16,-72];
 let label=null;
 for(const d of offsets){
  const k={x:p.x+d,y:p.y-9,w:56,h:18,action:'port'};
  if(!inBox(view,k.x,k.y,4)||!inBox(view,k.x+k.w,k.y+k.h,4)||obstacles.some(a=>overlaps(k,a)))continue;
  if(marks.some(m=>Math.hypot(m.x-k.x-28,m.y-p.y)<m.r+20))continue;
  label=k;scene.controls.push(k);obstacles.push(k);break;
 }
 scene.controls.push(box);obstacles.push(box);
 return ()=>{
  g.fillStyle='#061820';g.fillRect(p.x-5,p.y-5,10,10);
  brackets(g,p.x,p.y,5.3,color,1.3);
  g.fillStyle=color;g.fillRect(p.x-1.6,p.y-1.6,3.2,3.2);
  if(label){
   g.fillStyle='#04121be8';g.fillRect(label.x,label.y,label.w,label.h);
   text(g,q.code,label.x+28,p.y,color,10,'center',51);
  }
 };
}
function plot(g,view,state,scene,side){
 const {model,panels,fr}=state,{phone,tiny}=panels;
 const small=tiny||side&&view.w<185;
 const {x,y,w,h}=view;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 background(g,view,side,state.quality);
 for(const r of model.rows)path(g,r,view,r.id===state.bodyId,r.id===state.targetId,r.id===state.hoverId);
 transfer(g,model,state,view);
 const marks=markers(model,view,state,small);
 const obstacles=[scaleBar(g,view,fr,small)];
 if(view.mode==='planet'||view.mode==='free'){
  const bound=diameter(g,view,marks.find(m=>m.id===view.anchor),fr);
  if(bound)obstacles.push(bound);
 }
 if(side){
  const title=detailTitle(model,view,fr);
  const control={x:x+7,y:y+6,w:w-14,h:21,action:'detail'};
  g.fillStyle='#061820e2';g.fillRect(control.x,control.y,w-14,21);
  text(g,title,x+14,y+17,MINT,10,'left',w-51);
  brackets(g,x+w-20,y+16,4.7,MINT,1.1);
  scene.controls.push(control);obstacles.push(control);
 }else if(!phone){
  // Projection reference in the same inertial axes as the star atlas.
  const a=x+18,b=y+32;
  line(g,a,b,a+17,b,DIM);line(g,a,b,a,b-17,DIM);
  text(g,'+X',a,b-23,DIM,9,'center');text(g,'+Z',a+28,b,DIM,9,'center');
  obstacles.push({x:x+5,y:y+2,w:55,h:39});
 }
 if(!side)bearings(g,view,state,scene,obstacles);
 const service=serviceMark(g,view,state,scene,obstacles,marks);
 const list=labelBoxes(g,view,marks,obstacles,fr,small,side,model);
 labels(g,list);
 const sun=project(view,model.star);
 for(let i=marks.length-1;i>=0;i--)symbol(g,marks[i],sun);
 service?.();
 scene.marks.push(...marks.map(m=>({panel:side?'inset':'main',id:m.id,x:m.x,y:m.y,r:m.r})));
 scene.labels.push(...list.map(({mark,box,name})=>({panel:side?'inset':'main',id:mark.id,name,...box})));
 g.restore();
}
function header(g,state,scene){
 const {model,panels,fr}=state,{w,bar,phone,tiny}=panels,y=bar/2;
 const system=model.system,title=String(system.id==='sol'?'Sol':system.point?.[fr?'fr':'en']??system.name).toUpperCase();
 const sub=String(system.bodies.length)+(fr?' CORPS':' BODIES');
 g.fillStyle='#0a1e25';g.fillRect(0,0,w,bar);
 for(let i=0;i<3;i++)line(g,9+i*4,y+4,12+i*4,y-4,i===2?MINT:'#5b9b9c',2);
 const size=tiny?10:11;
 g.font=font(size);
 const name=shorten(g,title,w*(phone ? .42 : .43));
 text(g,name,27,y+.5,ICE,size);
 const end=27+g.measureText(name).width;
 if(!tiny)text(g,sub,end+16,y+.5,DIM,10);
 if(!phone){
  const when=new Date(J2000+model.stamp*1000);
  const date=Number.isFinite(when.getTime())?when.toISOString().slice(0,16).replace('T','  '):'J2000';
  text(g,date,w-13,y+.5,'#abd4d6',11,'right');
 }else{
  const action=scene.detail.mode==='system'?'home':'detail';
  const label=action==='detail'?(fr?'DÉTAIL':'FOCUS'):(fr?'SYSTÈME':'SYSTEM');
  const box={x:w-78,y:0,w:78,h:bar,action};
  scene.controls.push(box);
  g.fillStyle='#14433f';g.fillRect(box.x,0,box.w,bar);
  brackets(g,w-65,y,4.2,MINT,1);
  text(g,label,w-33,y+.5,MINT,10,'center');
 }
 line(g,0,bar-.5,w,bar-.5,'#366366');
}
function footer(g,state){
 const {model,fr,panels}=state,{w,h,bar,tiny,phone}=panels,y=h-bar/2;
 g.fillStyle='#071b22';g.fillRect(0,h-bar,w,bar);
 line(g,0,h-bar+.5,w,h-bar+.5,'#386166');
 const current=model.byId.get(state.bodyId),target=model.byId.get(state.targetId);
 const focus=model.byId.get(state.hoverId);
 const a=focus&&focus!==target&&focus!==current?focus:current;
 const b=target&&target!==a?target:null,size=tiny?9:phone?10:11;
 const ref=a??model.star;
 const dist=distanceM(ref,b??model.star);
 const caption=(b||a&&!a.star)?(b&&a?'Δ ':'r ')+prettyDistance(dist,fr,4):'';
 g.font=font(size);
 const reserve=g.measureText(caption).width+16;
 let cursor=11;
 for(const [row,color,isTarget] of [[a,a===current?MINT:ICE,false],[b,GOLD,true]]){
  if(!row)continue;
  const title=displayName(row,model,fr);
  const max=(w-reserve)/(a&&b?2:1)-31;
  const label=shorten(g,title,Math.max(28,max));
  if(isTarget)diamond(g,cursor+5,y,4.4,color,1.3);
  else brackets(g,cursor+5,y,4.1,color,1.35);
  text(g,label,cursor+17,y+.5,color,size);
  cursor+=g.measureText(label).width+34;
 }
 if(!a&&!b)text(g,fr?'SÉLECTIONNER UN ASTRE':'SELECT A BODY',10,y+.5,DIM,size);
 if(caption)text(g,caption,w-12,y+.5,b?GOLD:ICE,size,'right');
}
export function drawOrbitChart(g,state){
 const {panels,model,camera}=state;
 const row=model.byId.get(state.detailId)??model.byId.get(state.targetId)??model.byId.get(state.bodyId)??
  model.byId.get(model.system.home?.id)??model.primary[0]??model.star;
 const main=viewOf(model,panels.main,camera);
 const detail=detailCamera(model,row,main,panels.inset??panels.main);
 const inset=panels.inset?viewOf(model,panels.inset,detail):null;
 const scene={main,detail,inset,marks:[],labels:[],controls:[],bearings:[]};
 g.save();g.lineCap='round';g.lineJoin='round';g.textBaseline='middle';
 plot(g,main,state,scene,false);
 if(inset){
  plot(g,inset,state,scene,true);
  line(g,inset.x-.5,inset.y,inset.x-.5,inset.y+inset.h,'#37646b',1.1);
 }
 header(g,state,scene);footer(g,state);
 g.restore();
 return scene;
}

export function hitChart(scene,x,y,touch=false){
 if(!scene)return null;
 const ctrl=scene.controls.find(o=>inBox(o,x,y));
 if(ctrl)return ctrl;
 const panel=scene.inset&&inBox(scene.inset,x,y)?'inset':'main';
 if(!inBox(scene[panel],x,y))return null;
 if(panel==='main'){
  const arrow=scene.bearings?.find(q=>Math.hypot(q.x-x,q.y-y)<(touch?14:9));
  if(arrow)return {id:arrow.id,panel};
 }
 const label=scene.labels.find(o=>o.panel===panel&&inBox(o,x,y));
 if(label)return {id:label.id,panel};
 let best=null,rank=Infinity;
 for(const item of scene.marks){
  if(item.panel!==panel)continue;
  const d=Math.hypot(x-item.x,y-item.y);
  if(d<Math.max(touch?15:7,item.r+5)&&d<rank){rank=d;best=item;}
 }
 return best;
}
