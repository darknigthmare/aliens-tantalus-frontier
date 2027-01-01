// The same packet list that survived the horizon and all camera frusta
// supplies the coverage samples. No synchronous GPU readback per frame.
import {PAGE} from './planet-pages-source.mjs';
const tau=2*Math.PI;
const wrap=t=>t-Math.floor(t);
const clamp=t=>Math.max(0,Math.min(1,t));
export function pageRequests(cols){
 const rows=cols/2,area=cols*rows;
 const records=Array.from({length:area+area/4},(_,id)=>{
  const level=id>=area?1:0,c=cols>>level,k=level?id-area:id;
  return {id,x:k%c,y:Math.floor(k/c),level,score:0,visible:false,rank:0};
 });
 const wanted=[];
 let last=null;
 function page(level,x,y,score,visible){
  const n=cols>>level,m=rows>>level;
  if(y<0||y>=m)return;
  const rec=records[(level?area:0)+y*n+((x+n)%n)];
  if(!rec.score)wanted.push(rec);
  rec.score=Math.max(rec.score,score);
  rec.visible||=visible;
 }
 function point(u,v,footprint,weight,visible){
  const lng=wrap(u),lat=clamp(v);
  for(let level=0;level<2;level++){
   // A parent is a useful fallback while full-detail pages are in flight.
   const demand=level?clamp((4.8-footprint)*.58):clamp((2.5-footprint)*.81);
   if(!demand)continue;
   const colsAtLevel=cols>>level,a=lng*colsAtLevel,b=Math.min((colsAtLevel>>1)-1e-8,lat*(colsAtLevel>>1));
   const x=Math.floor(a),y=Math.floor(b);
   const priority=weight*demand*(level?(footprint<.55?.34:1.06):1);
   if(priority<=0)continue;
   page(level,x,y,priority,visible);
   // Fetch the adjacent guards before the filter footprint meets the edge.
   const dx=a-x<.17?-1:a-x>.83?1:0,dy=b-y<.17?-1:b-y>.83?1:0;
   if(dx)page(level,x+dx,y,priority*.82,visible);
   if(dy)page(level,x,y+dy,priority*.82,visible);
   if(dx&&dy)page(level,x+dx,y+dy,priority*.72,visible);
  }
 }
 function predict(f,foot){
  const {lat,lon,heightM:h,body}=f,now=f.time??0;
  let u=lon/tau+.5,v=.5-lat/Math.PI;
  const scale=1/(tau*body.radiusM),cos=Math.max(.006,Math.cos(lat));
  const footprint=foot*Math.max(h,2)/cos;
  if(footprint<4.8)point(u,v,footprint,1.82,true);
  // A paused frame, teleport or time reversal starts a fresh track. Longitude
  // differences cross the date line in the shorter direction.
  const dt=now-last?.time,dl=last?wrap(u-last.u+.5)-.5:0,dv=last?v-last.v:0;
  const speed=Math.max(0,Math.abs(f.speedMps||0)),heading=f.heading??f.yaw??0;
  let east=-Math.sin(heading)*speed,north=Math.cos(heading)*speed;
  if(dt>0&&dt<2&&Math.hypot(dl*cos,dv*.5)<(speed*dt*2+600)*scale){
   east=.22*east+.78*dl*cos/(dt*scale);
   north=.22*north-.39*dv/(dt*scale);
  }
  if(!last||last.time!==now||last.u!==u||last.v!==v)last={time:now,u,v};
  const travel=Math.hypot(east,north);
  if(travel<2)return;
  const advance=Math.min(1.1/cols,scale*travel*6);
  // Reserve only spare slots for the expected next cell on sustained
  // high-speed runs. Near contact defer to immediate station coverage.
  for(const distance of [advance,Math.min(.86/cols,advance*18)]){
   const fwd=distance/travel;
   let a=u+east*fwd/cos,b=v-2*north*fwd;
   if(b<0||b>1){a+=.5;b=b<0?-b:2-b;}
   point(a,b,footprint*.82,.17,false);
  }
 }
 function sample(f,packets,eye,live){
  for(const r of wanted){r.score=0;r.visible=false;}
  wanted.length=0;
  const r=f.body.radiusM,ground=tau*r/(cols*PAGE);
  const height=Math.max(144,Math.min(2160,f.viewportHeight||globalThis.innerHeight||720));
  const fov=(f.camera?.fov||64)*Math.PI/180,foot=2*Math.tan(fov*.5)/(height*ground);
  predict(f,foot);
  const [ex,ey,ez]=eye;
  for(const packet of packets){
   const n=packet.n,s=packet.position,level=packet.t.level;
   // Large parents cover more than one texture page. Tiny contact patches
   // already fit inside a guard so their centre suffices.
   const m=level<=2?4:level<=4?2:level<=6?1:0;
   for(let j=0;j<=m;j++)for(let i=0;i<=m;i++){
    const k=3*((m?Math.round(j*n/m):n>>1)*(n+1)+(m?Math.round(i*n/m):n>>1));
    const x=s[k],y=s[k+1],z=s[k+2],dx=ex-x,dy=ey-y,dz=ez-z;
    const d=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(d*foot>5.6)continue;
    const horizon=(x*dx+y*dy+z*dz)/(Math.max(1,d)*r);
    if(horizon<-.09&&d>420000)continue;
    const flat=Math.sqrt(x*x+z*z);
    const footprint=d*foot/(Math.max(.018,flat/r)*Math.max(.46,Math.sqrt(Math.max(0,horizon))));
    if(footprint>4.8)continue;
    point(.5+Math.atan2(x,z)/tau,.5-Math.atan2(y,flat)/Math.PI,footprint,1/(1+footprint*.46),true);
   }
  }
  // Existing pages win close ties and preserve residency at LOD boundaries.
  for(const p of wanted)p.rank=(p.visible?1:0)+p.score*(live.has(p.id)?1.11:1);
  wanted.sort((a,b)=>b.rank-a.rank||a.id-b.id);
  return wanted;
 }
 return {sample,reset(){last=null;}};
}
