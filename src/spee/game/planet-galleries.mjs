// Galleries occupy a bounded cut in the local tangent ground. Each entrance
// is a real slope, continuous with the natural surface at the threshold.
import {rng} from './site.mjs';
import {clamp} from './patrol-chart.mjs';
import {fictionalGround,GEOSURVEY_VERSION} from './planet-biomes.mjs';

export const GALLERY=Object.freeze({width:13,length:28,roof:3.26,depth:5.12,gate:4.01});
const labels={
 cave:['Galerie minérale','Mineral gallery'],
 ruin:['Station de relevé abandonnée','Abandoned survey station']
};
// Heights are cached on the same triangles that are sent to the renderer.
// The two barycentric forms agree on the shared diagonal b–c.
export function heightPatch(x,z,w,d,n,m,height){
 const heights=new Float64Array((n+1)*(m+1)),stepX=w/n,stepZ=d/m;
 const west=x-w/2,south=z-d/2;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)heights[j*(n+1)+i]=height(west+i*stepX,south+j*stepZ);
 const inside=(a,b,r=0)=>Math.abs(a-x)<=w*.5+r&&Math.abs(b-z)<=d*.5+r;
 function floor(a,b){
  const u=clamp((a-west)/stepX,0,n),v=clamp((b-south)/stepZ,0,m);
  const i=Math.min(n-1,Math.floor(u)),j=Math.min(m-1,Math.floor(v)),k=j*(n+1)+i;
  const f=u-i,g=v-j;
  if(f+g<=1)return heights[k]*(1-f-g)+heights[k+1]*f+heights[k+n+1]*g;
  return heights[k+n+2]*(f+g-1)+heights[k+n+1]*(1-f)+heights[k+1]*(1-g);
 }
 return {x,z,w,d,n,m,west,south,stepX,stepZ,heights,inside,floor};
}
function clearance(land,plan,other,x,z){
 if(plan.reserved(x,z,16)||other.some(a=>Math.abs(a.x-x)<18&&Math.abs(a.z-z)<35))return null;
 let min=Infinity,max=-Infinity;
 for(let j=-15;j<=15;j+=3)for(let i=-7;i<=7;i+=3.5){
  const p=land.sample(x+i,z+j);
  if(p.sea)return null;
  min=Math.min(min,p.y);max=Math.max(max,p.y);
  if(max-min>3.1)return null;
 }
 return {min,max};
}
function structure(land,kind,x,z,bounds,side,random){
 const boxes=[],port=[],traces=[],r=GALLERY;
 const [fr,en]=labels[kind],low=bounds.min-r.depth,high=bounds.max+1.27;
 const patch=heightPatch(x,z,r.width,r.length,26,56,(a,b)=>{
  const t=clamp((b-z+14)/11,0,1);
  return t===1?low:land.sample(a,b).y*(1-t)+low*t;
 });
 function box(tag,u,v,w,d,top,mat='rock',bottom=low-.19){
  const k={id:'geology:'+kind+'/'+tag,mat,tag,owner:kind,
   min:[x+u-w/2,bottom,z+v-d/2],max:[x+u+w/2,top,z+v+d/2]};
  boxes.push(k);return k;
 }
 function point(tag,u,v,height=1.18,box=null){
  return {x:x+u,z:z+v,y:patch.floor(x+u,z+v),height,id:box?.id??kind+'/'+tag,part:tag};
 }
 const entry=point('entrance',0,-14,1.42);
 const inner=point('hall',0,-1.23);
 const ruin=kind==='ruin',mat=ruin?'alloy':'rock';
 for(const sign of [-1,1]){
  box('post'+sign,sign*1.35,-13.6,.37,.79,high+.5,mat);
  box('bank'+sign,sign*4.08,-8.51,5.08,11.38,high+.48,mat);
  box('wall'+sign,sign*6.19,5.5,.9,17.41,high+.45,mat);
 }
 box('rear',0,13.69,13.3,.99,high+.45,mat);
 box('roof',0,5.47,12.9,17.04,high+.38,'lintel',low+r.roof);
 if(ruin){
  for(const sign of [-1,1]){
   box('bulkhead'+sign,sign*3.59,r.gate,4.78,.44,low+r.roof,'alloy');
   const door=box('shutter'+sign,sign*.6,r.gate,1.2,.23,low+2.73,'alloy');
   port.push({leaf:door,sign});
   box('support'+sign,sign*4.96,9.52,.62,.65,low+r.roof,'alloy');
  }
  box('arch',0,r.gate,2.52,.45,low+r.roof,'lintel',low+2.73);
  box('shelving',-4.81,10.75,1.48,3.98,low+1.26,'alloy');
  const breaker=box('breaker',side*4.42,1.72,.81,.94,low+1.26,'alloy');
  traces.push(point('breaker',side*4.42,1.72,1.45,breaker));
  const rack=box('recorder',2.43,11.69,1.93,1.36,low+1.42,'alloy');
  traces.push(point('recorder',2.43,11.69,1.45,rack));
 }else{
  for(const sign of [-1,1]){
   box('column'+sign,sign*(3.74+random()*.56),1.46+random()*3,1.37,1.77,low+r.roof);
   box('ledge'+sign,sign*5.11,9.64,1.73,3.22,low+.56+random()*.87);
  }
  const seam=box('seam',side*2.7,10.56,1.9,1.65,low+1.33);
  traces.push(point('seam',side*2.7,10.56,1.43,seam));
 }
 return {id:kind,kind,x,z,y:low,high,side,fr,en,entry,inner,boxes,port,patch,traces};
}
export function createGalleries(land,plan,siteId,R,legacy=false){
 const rooms=[],boxes=[],seed='gallery/'+GEOSURVEY_VERSION+'/'+land.body.seed+'/'+siteId;
 const live=!legacy&&fictionalGround(land.body);
 if(live){
  const random=rng(seed);
  // Only inhabited fictional regions have buried human stations. Neither
  // historical hardware nor a campaign landmark is used as building stock.
  const occupied=land.body.source==='ophir'&&land.body.kind!=='moon';
  for(const kind of occupied?['cave','ruin']:['cave']){
   const side=kind==='ruin'?1:-1;
   for(const [a,b] of [[31,42],[45,31],[29,7],[59,54],[42,-22],[33,66],[64,-14],[-55,37]]){
    const x=side*(a+random()*3),z=b+4*random();
    if(Math.max(Math.abs(x),Math.abs(z))+18>=R)continue;
    const c=clearance(land,plan,rooms,x,z);if(!c)continue;
    const q=structure(land,kind,x,z,c,random()<.5?1:-1,random);
    rooms.push(q);boxes.push(...q.boxes);break;
   }
  }
 }
 const ruin=rooms.find(q=>q.kind==='ruin');
 function doors(gate){
  if(!ruin)return;
  for(const {leaf,sign} of ruin.port){
   const x=ruin.x+sign*(.6+1.23*gate);
   leaf.min[0]=x-.6;leaf.max[0]=x+.6;
  }
 }
 function contains(x,z){
  return rooms.find(q=>q.patch.inside(x,z));
 }
 function sheltered(p){
  const q=contains(p.x,p.z);
  return !!q&&p.z>=q.z-3.04&&p.y<q.y+GALLERY.roof;
 }
 function contain(p,previous){
  const q=contains(p.x,p.z);
  if(!q||p.z<q.z-3.04)return;
  const roof=q.y+GALLERY.roof;
  if(previous>=roof){
   if(p.y<q.high+.38){p.y=q.high+.38;p.vy=0;p.grounded=true;}
  }else if(p.y>roof-(p.crouch?1.13:1.81)){
   p.y=roof-(p.crouch?1.13:1.81);p.vy=Math.min(0,p.vy);
  }
 }
 function reserved(x,z,r=0){
  for(const q of rooms){
   if(q.patch.inside(x,z,r+.33))return true;
   // Keep the walk from the ship to the south lip free of boulders.
   if(Math.abs(x-q.x)<2.13+r&&z>Math.min(3,q.z-18)-r&&z<Math.max(3,q.z-13)+r)return true;
   if(Math.abs(z-4.7)<2.3+r&&Math.abs(x)<Math.abs(q.x)+2.21+r&&x*q.x>0)return true;
  }
  return false;
 }
 return {rooms,boxes,live,ruin,doors,sheltered,contain,contains,reserved};
}
