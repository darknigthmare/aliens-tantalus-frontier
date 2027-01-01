// Linear orthographic projection from the north ecliptic pole. The
// vernal equinox (+Z) is to the right, +X is up. Coordinates in metres.
const PI=Math.PI,TAU=2*PI;
const norm=p=>Math.hypot(p.x,p.y,p.z);
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const diff=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const mul=(a,k)=>({x:a.x*k,y:a.y*k,z:a.z*k});
const unit=a=>mul(a,1/norm(a));
export const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export const distanceM=(a,b)=>a?.pos&&b?.pos?norm(diff(a.pos,b.pos)):null;
export const nameOf=(r,fr)=>r?.body?.[fr?'fr':'en']??r?.body?.name??r?.id??'';
export const inBox=(r,x,y,pad=0)=>x>=r.x+pad&&x<=r.x+r.w-pad&&y>=r.y+pad&&y<=r.y+r.h-pad;
export const linePoint=(view,point)=>({
 x:view.x+view.w/2+(point.u-view.u)/view.scale,
 y:view.y+view.h/2+(point.v-view.v)/view.scale
});
export const worldPoint=(view,x,y)=>({
 u:view.u+(x-view.x-view.w/2)*view.scale,v:view.v+(y-view.y-view.h/2)*view.scale
});
export const project=(view,r)=>linePoint(view,{u:r.pos.z,v:-r.pos.x});

// A projected ellipse is encoded by its centre, axes and orientation.
// The two eigenvalues of A Aᵀ are its squared semiaxes. This handles
// inclined satellites, retrograde motion and near edge-on orbits.
function ellipse(parent,a,e,p,q){
 const b=a*Math.sqrt((1-e)*(1+e));
 const ux=a*p.z,uy=-a*p.x,vx=b*q.z,vy=-b*q.x;
 const xx=ux*ux+vx*vx,xy=ux*uy+vx*vy,yy=uy*uy+vy*vy;
 const rx=Math.sqrt((xx+yy+Math.hypot(xx-yy,2*xy))/2);
 const ry=Math.abs(ux*vy-uy*vx)/rx;
 const angle=.5*Math.atan2(2*xy,xx-yy);
 return {u:parent.pos.z-e*ux,v:-parent.pos.x-e*uy,rx,ry,angle,
  width:Math.sqrt(xx),height:Math.sqrt(yy),a,e};
}
function orbit(r){
 const b=r.body;
 let parent=r.parent;
 if(!parent)return null;
 // The four outer moons circle the Pluto/Charon barycentre. Treating
 // Pluto alone as their focus would distort their orbits by up to 50%.
 if(parent.id==='pluto'&&r.id!=='charon'){
  const c=parent.children.find(q=>q.id==='charon');
  if(c){
   const f=c.body.mu/(parent.body.mu+c.body.mu);
   const centre=k=>diff(parent[k],mul(diff(parent[k],c[k]),f));
   parent={pos:centre('pos'),vel:centre('vel')};
  }
 }
 if(Number.isFinite(b.node)&&Number.isFinite(b.inclination)){
  const s=Math.sin(b.node),c=Math.cos(b.node),i=b.inclination;
  return ellipse(parent,b.orbitM,b.eccentricity,{x:s,y:0,z:c},
   {x:c*Math.cos(i),y:Math.sin(i),z:-s*Math.cos(i)});
 }
 // For Sol, derive an instantaneous osculating path from the ephemeris.
 // It passes through the measured position without extrapolating centuries.
 const pos=diff(r.pos,parent.pos),velocity=diff(r.vel,parent.vel);
 const h=cross(pos,velocity),radius=norm(pos),radial=unit(pos);
 const mu=TAU**2*b.orbitM**3/b.periodS**2;
 const ev=diff(mul(cross(velocity,h),1/mu),radial);
 const e=norm(ev),a=radius/(2-radius*dot(velocity,velocity)/mu);
 if(!(norm(h)>0&&a>0&&e<1&&Number.isFinite(e)))return null;
 const p=e>1e-12?unit(ev):radial;
 return ellipse(parent,a,e,p,unit(cross(h,p)));
}

export function orbitModel(system){
 const rows=[system.star,...system.bodies].map((body,index)=>({
  id:body.id,body,index,children:[],parent:null,star:index===0,moon:body.kind==='moon'
 }));
 const byId=new Map(rows.map(row=>[row.id,row]));
 for(const r of rows.slice(1)){
  r.parent=byId.get(r.body.parentId)??rows[0];r.parent.children.push(r);
 }
 for(const r of rows)r.children.sort((a,b)=>a.body.orbitM-b.body.orbitM);
 const star=rows[0];
 return {system,rows,star,byId,stamp:null,primary:star.children};
}
export function updateOrbits(model,stamp){
 if(model.stamp===stamp)return;
 const {system,rows}=model;
 for(const r of rows){
  r.pos=system.pos(r.body,stamp);
  r.vel=system.id==='sol'?system.vel(r.body,stamp):null;
 }
 for(const r of rows)r.orbit=orbit(r);
 model.stamp=stamp;
}

export function chartPanels(w,h){
 const phone=w<505||h<218,tiny=h<180;
 const bar=tiny?19:phone?21:25;
 const side=phone?0:Math.min(274,Math.round(w*.327));
 const main={x:0,y:bar,w:w-side,h:h-2*bar};
 const inset=side?{x:w-side+1,y:bar,w:side-1,h:h-2*bar}:null;
 return {w,h,bar,main,inset,phone,tiny};
}
export function fitSystem(model,box){
 const {star}=model;
 let left=-star.body.radiusM,right=-left,top=left,bottom=right;
 for(const r of model.rows){
  const c=r.orbit;
  left=Math.min(left,r.pos.z,c?c.u-c.width:Infinity);
  right=Math.max(right,r.pos.z,c?c.u+c.width:-Infinity);
  top=Math.min(top,-r.pos.x,c?c.v-c.height:Infinity);
  bottom=Math.max(bottom,-r.pos.x,c?c.v+c.height:-Infinity);
 }
 const w=box.w-Math.min(60,box.w*.22),h=box.h-Math.min(49,box.h*.23);
 const scale=Math.max((right-left)/w,(bottom-top)/h,1);
 return {anchor:star.id,dx:(right+left)/2,dy:(top+bottom)/2,scale,mode:'system'};
}
export function viewOf(model,box,camera){
 const r=model.byId.get(camera.anchor)??model.star;
 return {...box,u:r.pos.z+camera.dx,v:-r.pos.x+camera.dy,scale:camera.scale,mode:camera.mode,anchor:r.id};
}
const focusRadius=r=>r.body.orbitM*(1+r.body.eccentricity);
export function fitLocal(row,box){
 const r=row.moon?row.parent:row;
 const moons=r.children,limit=Math.min(box.w,box.h);
 let span=r.body.radiusM*1.79;
 if(moons.length){
  // Keep the denser inner families readable even when a far retrograde
  // satellite is present. A requested satellite is always included.
  const typical=moons[Math.min(moons.length-1,Math.floor(moons.length*.78))];
  const count=moons.length;
  span=Math.max(span,focusRadius(typical),row.moon?focusRadius(row):0);
  for(const s of moons)if(count<=5||focusRadius(s)<span*1.6)span=Math.max(span,focusRadius(s));
 }
 const scale=span/Math.max(14,.5*limit-Math.min(28,.18*limit));
 return {anchor:r.id,dx:0,dy:0,scale,mode:moons.length?'moons':'planet'};
}
export function fitBody(model,row,box){
 if(!row||row.star)return fitSystem(model,box);
 const own=fitLocal(row,box);
 if(row.moon){
  const span=Math.min(row.body.radiusM*1.91,row.body.orbitM*.3);
  return {anchor:row.id,dx:0,dy:0,scale:Math.max(1,span/(Math.min(box.w,box.h)*.39)),mode:'planet'};
 }
 return own;
}
export function detailCamera(model,row,main,box){
 const r=row.moon?row.parent:row;
 const size=Math.max(14,Math.min(box.w,box.h)*.5-26);
 const compressed=r.body.orbitM/main.scale<17;
 if(!row.moon&&main.mode!=='inner'&&compressed&&model.primary.length>1){
  const first=model.primary[0],primary=model.primary.filter(p=>p.body.type==='planet');
  const end=primary[Math.min(3,primary.length-1)]??first;
  const span=Math.max(focusRadius(end),focusRadius(r))*1.13;
  return {anchor:model.star.id,dx:0,dy:0,scale:span/size,mode:'inner'};
 }
 const local=fitLocal(row,box);
 if(main.scale>local.scale*1.25)return local;
 return fitSystem(model,box);
}
export function prettyDistance(m,fr=true,precision=3){
 if(!Number.isFinite(m)||m<0)return '—';
 const [s,unit]=m>=1e12?[1e12,'Tm']:m>=1e9?[1e9,'Gm']:m>=1e6?[1e6,'Mm']:m>=1e3?[1e3,'km']:[1,'m'];
 const n=Number((m/s).toPrecision(precision));
 return (fr?String(n).replace('.',','):n)+' '+unit;
}
