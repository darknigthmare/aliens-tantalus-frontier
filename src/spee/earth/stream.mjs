// V225 — The map follows the walker. Tiles are asked for before they are needed, read and built a few milliseconds a frame, and let go far behind.
//  const stream=createEarthStream(zone,{loader}); zone.stream=stream;
//  stream.step(eye,dt)      eye {x,z}, called every frame by the walk; asks, builds, drops
//  stream.ahead(x,z,dx,dz)  metres of loaded ground in that direction, 60 at most: whoever moves slows down before it runs out
//  stream.silent            true while the tiles wanted do not arrive (no link); it tries again by itself
import {vectorSteps,terrarium,column,row} from './tiles.mjs';
import {measure,heightSteps} from './measured.mjs';
import {ZOOM,FAR_ZOOM,LAYERS,tileSteps} from './sources.mjs';
import {SECTOR} from './zone.mjs';
export const REACH=2150,LEAVE=3300,LOOK=60,DRESSED=560;
const KEEP_WIDE=52000;
export function createEarthStream(zone,{loader=zone.raw.loader,reach=REACH,leave=LEAVE,parallel=4}={}){
 const {raw,jobs,spot}=zone,p=raw.projection,state=new Map(),stats={asked:0,failed:0,built:0,dropped:0};let busy=0,silent=false,wait=0,clock=0,px=null,pz=0,vx=0,vz=0,closed=false,sinceTrim=0;
 raw.decoded.clear();for(const t of zone.tiles)state.set('m'+t.key,{phase:'done'});for(const k of raw.broad.keys())state.set('w'+k,{phase:'done'});
 const wrap=(x,z)=>{const n=2**z;return (x%n+n)%n;},tileAt=(x,z,zoom)=>{const [la,lo]=p.degrees(spot.x-x,spot.y-z);return [column(lo,zoom),row(la,zoom)];};
 const around=(x,z,r,zoom)=>{const a=tileAt(x+r,z+r,zoom),b=tileAt(x-r,z-r,zoom),out=[];for(let j=Math.max(0,Math.floor(a[1]));j<=Math.min(2**zoom-1,Math.floor(b[1]));j++)for(let i=Math.floor(a[0]);i<=Math.floor(b[0]);i++)out.push([i,j]);return out;};
 function* build(key,at,bytes,rows){const layers=bytes.length?yield* vectorSteps(bytes,LAYERS):{};yield;const parts=yield* tileSteps(layers,at,p);yield;yield* heightSteps(parts.building,key,rows,p);yield* zone.take(key,zone.boxOfTile(at),parts);}
 async function pull(kind,at){const key=at.join(),id=(kind==='map'?'m':'w')+key,s={phase:'asked',at};state.set(id,s);busy++;stats.asked++;
  try{
   if(kind==='wide'){const b=await loader.tile('relief',FAR_ZOOM,wrap(at[0],FAR_ZOOM),at[1]);if(closed)return;if(b.length)raw.broad.set(key,await terrarium(b));s.phase='done';zone.horizon=(zone.horizon??0)+1;return;}
   const x=wrap(at[0],ZOOM),tall=measure.start(loader.tall,[[...at,x]],{patience:2500}),[m,r]=await Promise.all([loader.tile('map',ZOOM,x,at[1]),loader.tile('relief',ZOOM,x,at[1])]);if(closed)return;if(r.length)raw.fine.set(key,await terrarium(r));if(closed)return;silent=false;const rows=await tall.rows();if(closed)return;s.phase='building';
   const g=build(key,at,m,rows);jobs.add(g,{key:'tile'+key,rank:()=>{const b=s.box??=zone.boxOfTile(at);return Math.hypot(Math.max(b.x0-px,px-b.x1,0),Math.max(b.z0-pz,pz-b.z1,0))/1e3-1;},then:()=>{s.phase='done';stats.built++;}});
  }catch{stats.failed++;s.phase='failed';s.again=clock+(s.tries=(s.tries??0)+1)*4+3;if(kind==='map')silent=true;}finally{busy--;if(++sinceTrim>40){sinceTrim=0;loader.trim?.();}}
 }
 function look(){
  // Where the walker will be in some twenty seconds counts as much as where they stand.
  const k=Math.min(1,420/(Math.hypot(vx,vz)*20||1)),ax=px+vx*20*k,az=pz+vz*20*k,want=new Map();
  for(const [x,z] of [[px,pz],[ax,az]])for(const t of around(x,z,reach,ZOOM))want.set(t.join(),t);
  const list=[...want.values()].map(t=>{const b=zone.boxOfTile(t);return {t,d:Math.hypot(Math.max(b.x0-px,px-b.x1,0),Math.max(b.z0-pz,pz-b.z1,0))+.3*Math.hypot((b.x0+b.x1)/2-ax,(b.z0+b.z1)/2-az)};}).sort((a,b)=>a.d-b.d);
  for(const {t} of list){if(busy>=parallel)break;const s=state.get('m'+t);if(!s||s.phase==='failed'&&s.again<clock){const tries=s?.tries;pull('map',t);state.get('m'+t).tries=tries;}}
  if(zone.hasFar)for(const t of around(px,pz,21000,FAR_ZOOM)){if(busy>=parallel)break;const s=state.get('w'+t);if(!s||s.phase==='failed'&&s.again<clock)pull('wide',t);}
  for(const t of [...zone.tiles])if(Math.max(t.x0-px,px-t.x1,t.z0-pz,pz-t.z1)>leave){const s=state.get('m'+t.key);if(s)s.phase='leaving';jobs.add(zone.dropSteps(t.key),{key:'tile'+t.key,rank:2,then:()=>{raw.fine.delete(t.key);state.delete('m'+t.key);stats.dropped++;}});}
  for(const k of raw.broad.keys()){const n=2**FAR_ZOOM,[la,lo]=p.degrees(spot.x-px,spot.y-pz),[i,j]=k.split(',').map(Number),size=4.0075e7/n*Math.cos(la*Math.PI/180);if(Math.hypot(i+.5-column(lo,FAR_ZOOM),j+.5-row(la,FAR_ZOOM))*size>KEEP_WIDE){raw.broad.delete(k);state.delete('w'+k);}}
  zone.undress(px,pz,DRESSED);
 }
 const stream={stats,get silent(){return silent;},get busy(){return busy;},get waiting(){return [...state.values()].filter(s=>s.phase!=='done').length;},
  step(eye,dt=.016){if(closed)return;clock+=dt;if(px!==null&&dt>0){const k=Math.min(1,dt*1.5),u=(eye.x-px)/dt,v=(eye.z-pz)/dt;if(Math.hypot(u,v)<90){vx+=(u-vx)*k;vz+=(v-vz)*k;}else vx=vz=0;}px=eye.x;pz=eye.z;wait-=dt;if(wait<=0){wait=.4;look();}},
  ahead(x,z,dx,dz){const l=Math.hypot(dx,dz);if(l<1e-6)return LOOK;for(let d=6;d<=LOOK;d+=6)if(!zone.ready(x+dx/l*d,z+dz/l*d))return d-6;return LOOK;},
  // Resolves when every tile within `r` metres is in, or failed.
  async settled(x,z,r=reach){for(let n=0;n<4000&&!closed;n++){if(around(x,z,r,ZOOM).every(t=>['done','failed'].includes(state.get('m'+t)?.phase)))return true;await new Promise(ok=>setTimeout(ok,12));}return false;},
  close(){closed=true;jobs.clear();}
 };
 return stream;
}
export {SECTOR};
