// V224 — A real place made walkable. Footprints, streets, water, greens and relief are the mapped ones; what the map does not say
// (unknown heights, facade family, roof shape, single trees, street lamps) is estimated here and flagged as such.
// Input: metres from the landing request, x east and y south. Output: game metres around the craft, +z north and +x west.
//
// The zone grows tile by tile (stream.mjs) and stays valid everywhere it is `ready(x,z)`; the origin never moves.
//  zone.version            rises whenever a tile comes or goes; arrays (roads, rails, buildings, water, covers, squares) keep their identity
//  zone.land(x,z)          ground, same value whoever asks and whenever; zone.far(x,z) the coarse relief, out to the horizon
//  zone.ready(x,z)         the plan of this spot is loaded; zone.tiles lists the loaded squares {key,x0,z0,x1,z1}
//  zone.roadsNear / buildingsNear / wetAt / blocked / onRoad / streetAt / coverAt / urbanAt   ask anywhere
//  zone.dress(ix,iz)       trees, lamps, parked things of one sector of SECTOR metres; made on demand, always the same
//  zone.hold(bloc)         gives the place to a bloc and raises what the century added; zone.centuries lists it by tile, 'home' around the craft
//  zone.moved              boxes whose ground changed after a new shore was read: whoever drew them draws them again
//  building.id             stable name; its walls are the solids of the same id (solids.mjs); building.open=true lets people in
//  zone.jobs               work spread over frames: zone.jobs.add(generator,{rank,key}), a few milliseconds a frame
import {area,bounds,centroid,contains,grid,insider,liveGrid,segmentDistance} from './shapes.mjs';
import {tileSteps,tileBox} from './sources.mjs';
import {heightSteps} from './measured.mjs';
import {createJobs} from './jobs.mjs';
import {guessSteps} from './heights.mjs';
import {centuryOf,towersOf} from './century.mjs';
import {joinSteps,lowerShore} from './shore.mjs';
import {brooksOf,layPiers,raiseSteps} from './decks.mjs';

export const PLAY=320,NEAR=345,WIDE=1700,SECTOR=160;
export const UNKNOWN_HEIGHT=5;// What the tiles write when nobody measured the building.
export const BLOCS=Object.freeze({
 wy:{fr:'Zone Weyland-Yutani',en:'Weyland-Yutani zone',colour:0xe0b43a,light:0xffc864,glyph:0},prodigy:{fr:'Zone Prodigy',en:'Prodigy zone',colour:0x49b6a6,light:0x6fe8dc,glyph:1},
 threshold:{fr:'Zone Threshold',en:'Threshold zone',colour:0x7f8fe0,light:0xa9b6ff,glyph:2},lynch:{fr:'Zone Lynch',en:'Lynch zone',colour:0xd0603f,light:0xff9a72,glyph:3},
 dynamic:{fr:'Zone Dynamic',en:'Dynamic zone',colour:0xb873c4,light:0xe6a8f0,glyph:4},none:{fr:'Hors zone',en:'Outside the zones',colour:0x8d8f88,light:0xd8dccf,glyph:5}});
export const ROAD_WIDTH=Object.freeze({motorway:11,trunk:10,primary:9.5,secondary:8.5,tertiary:7.5,minor:5.8,service:3.8,busway:7,track:3,raceway:9,path:2,pedestrian:6,footway:2,cycleway:2.2,steps:2.4,pier:3,rail:3.2,transit:3.2});
const LAND_USE={industrial:'industrial',commercial:'commercial',education:'school',medical:'hospital',military:'military'};// Use written on the building itself, in the words of the plan.
const KINDS=Object.freeze({stone:{storey:3.2,bay:2.6},plaster:{storey:3.1,bay:2.9},brick:{storey:3.3,bay:2.6},slab:{storey:3,bay:3.2},glass:{storey:3.8,bay:3},chalet:{storey:2.8,bay:3.2},shed:{storey:4.5,bay:5}});
export const FACADES=KINDS;
// What stands in the streets, [width, height, length]: working vehicles left along the kerb, goods against the walls. Ours, not the map's.
export const PARKED=Object.freeze({rover:[3,3.4,5.4],truck:[3,3.3,8.3],forklift:[1.6,2.3,3.7],sciencerover:[2.9,3,4.6],crate:[1.3,1.3,1.3],barrel:[.8,1.1,.8]});
const TINTS={stone:[0xd9ceb6,0xcbbfa5,0xc8c0b0,0xb9ad95],plaster:[0xdac7a4,0xdccfb4,0xcfae92,0xd2cabb,0xc4a288,0xcfc19a,0xc9beb0],brick:[0x8a5240,0x9a6248,0x744a3c,0xa07a5e,0x8d8478],slab:[0xb4b0a6,0xa8a9a4,0xc0b8a6,0x9aa09e],glass:[0x8fa3ac,0x9aa6a4,0x7f929c,0xa8a498],chalet:[0xb09068,0x9a7650,0xc4b496,0x86643f],shed:[0x8d9698,0x7c8a86,0x9a8f7a,0x6f7c84]};
const hash=n=>{let h=(n|0)^0x9e3779b9;h=Math.imul(h^h>>>16,0x45d9f3b);h=Math.imul(h^h>>>16,0x45d9f3b);return ((h^h>>>16)>>>0)/4294967296;};
export const luck=(x,z,k=0)=>hash(Math.round(x*7)*73856093^Math.round(z*7)*19349663^k*83492791);
// Building tradition by position on the globe: a rough guess, never a survey.
export function regionOf(lat,lon,altitude=0){
 const eu=lon>-11&&lon<40&&lat>35.5&&lat<72;
 if(eu&&altitude>650&&lat>43&&lat<48.5&&lon>5&&lon<17)return 'alpine';
 if(eu&&(lat<45.2||lon>7&&lon<19&&lat<45.8))return 'med';
 if(eu&&(lat>50.4&&lon<15||lat>55))return 'north';if(eu&&lon<8.5)return 'west';if(eu)return 'centre';
 if(lat>24&&lon<-50)return 'america';if(lon>95&&lat>-11)return 'asia';if(lat>11&&lat<39&&lon>-18&&lon<62)return 'arid';return 'tropic';
}
const FAMILY={alpine:['chalet','plaster'],med:['plaster','stone'],north:['brick','brick'],west:['stone','plaster'],centre:['plaster','stone'],america:['brick','slab'],asia:['slab','slab'],arid:['plaster','slab'],tropic:['slab','plaster']};
const PITCHED={alpine:.62,med:.3,north:.85,west:.7,centre:.8,america:0,asia:.35,arid:0,tropic:.2};
// Square height field. The split of each cell is the one the mesh draws, so a foot is always on the surface.
export function heightField(half,step,read){
 const n=Math.round(half*2/step)+1,h=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=read(i*step-half,j*step-half);
 return {half,step,n,h,at(x,z){const u=Math.max(0,Math.min(n-1.0001,(x+half)/step)),v=Math.max(0,Math.min(n-1.0001,(z+half)/step)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=j*n+i,q=h[p+1],r=h[p+n];return a+b<1?h[p]+a*(q-h[p])+b*(r-h[p]):h[p+n+1]+(1-a)*(r-h[p+n+1])+(1-b)*(q-h[p+n+1]);}};
}
const boxOf=p=>p.box??=bounds(p.rings[0]),insideOf=(p,x,z)=>{const b=boxOf(p);return x>=b.x0&&x<=b.x1&&z>=b.y0&&z<=b.y1&&contains(p.rings[0],x,z)&&!p.rings.slice(1).some(h=>contains(h,x,z));};
export const within=insideOf;
const edgeGap=(rings,x,z)=>{let d=1e9;for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++)d=Math.min(d,segmentDistance(x,z,r[j],r[i]));return d;};

// The clearest level spot near the point asked for: far enough from walls for the wings, dry, almost flat.
export function landingSpot(buildings,waters,relief,{reach=300,half=9.5,tracks=[]}={}){
 const box=p=>bounds(p.lines[0]),near=l=>l.filter(p=>{const b=box(p);return b.x0<reach+30&&b.x1>-reach-30&&b.y0<reach+30&&b.y1>-reach-30;}),B=grid(near(buildings),box,30),W=near(waters).map(p=>({rings:p.lines}));let best=null,dry=0;
 for(let r=0;r<=reach;r+=7)for(let k=0,n=Math.max(1,Math.round(r*6.283/7));k<n;k++){const a=k/n*6.283,x=Math.cos(a)*r,y=Math.sin(a)*r;
  let wet=99;for(const w of W){if(insideOf(w,x,y)){wet=-1;break;}const b=boxOf(w);if(x>b.x0-20&&x<b.x1+20&&y>b.y0-20&&y<b.y1+20)wet=Math.min(wet,edgeGap(w.rings,x,y));}if(wet<0)continue;dry++;if(wet<half)continue;
  let gap=24;for(const q of B.near(x,y,24)){if(contains(q.lines[0],x,y)){gap=-1;break;}gap=Math.min(gap,edgeGap(q.lines,x,y));}if(gap<half*.62)continue;
  const h=[[0,0],[8,0],[-8,0],[0,8],[0,-8]].map(([u,v])=>relief(x+u,y+v)),slope=Math.max(...h)-Math.min(...h),score=Math.min(gap,14)*2.2+(gap>=half?14:0)-slope*5-r*.07;if(best&&score<=best.score)continue;
  // Never across a railway while another place exists.
  const onTrack=tracks.some(l=>l.some((p,i)=>i&&segmentDistance(x,y,l[i-1],p)<half)),kept=onTrack?score-60:score;if(!best||kept>best.score)best={x,y,score:kept,gap,slope};}
 return best?{...best,ok:true}:{ok:false,reason:dry?'packed':'water'};
}

const segments=(pts,m=0)=>{const out=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];out.push({x0:Math.min(a[0],b[0])-m,y0:Math.min(a[1],b[1])-m,x1:Math.max(a[0],b[0])+m,y1:Math.max(a[1],b[1])+m});}return out;};
// Ground heights on one lattice of five metres for the whole visit, worked out square by square when somebody asks.
function lattice(raw,spot,alt,salts,tides,seaY){
 const N=SECTOR/5+1,M=N+4,made=new Map(),a=new Float32Array(M*M),b=new Float32Array(M*M);let field=null,last=null,lx=NaN,lz=NaN;
 const soft=(p,q,m)=>{for(let j=m;j<M-m;j++)for(let i=m;i<M-m;i++){const k=j*M+i;q[k]=(p[k]*4+(p[k-1]+p[k+1]+p[k-M]+p[k+M])*2+p[k-M-1]+p[k-M+1]+p[k+M-1]+p[k+M+1])/16;}};
 const make=(ci,cj)=>{const X=ci*SECTOR,Z=cj*SECTOR;if(!raw.patch?.(spot.x-X+10,spot.y-Z+10,5,M,a))for(let j=0;j<M;j++)for(let i=0;i<M;i++){if(raw.patch&&a[j*M+i]===a[j*M+i])continue;const h=raw.relief(spot.x-X+10-i*5,spot.y-Z+10-j*5);a[j*M+i]=Number.isFinite(h)?h:alt;}
  soft(a,b,1);soft(b,a,2);const h=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)h[j*N+i]=a[(j+2)*M+i+2]-alt;
  for(const p of salts){const q=boxOf(p);if(X>q.x1+50||X+SECTOR<q.x0-50||Z>q.y1+50||Z+SECTOR<q.y0-50)continue;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=X+i*5,z=Z+j*5,k=j*N+i;if(h[k]<seaY+1.2&&x>=q.x0-50&&x<=q.x1+50&&z>=q.y0-50&&z<=q.y1+50)h[k]=seaY+1.2;}}
  // The built shore comes down to its water; whole squares agree at their edges, as each looks 145 m around itself.
  const R=145,shore=tides.filter(p=>{const q=boxOf(p);return X<=q.x1+R&&X+SECTOR>=q.x0-R&&Z<=q.y1+R&&Z+SECTOR>=q.y0-R;});if(shore.length){let top=-1e9;for(const v of h)if(v>top)top=v;if(top>seaY+1.7){const n=N+58,w=field??=new Float32Array(n*n);w.fill(-1e9);for(let j=0;j<N;j++)w.set(h.subarray(j*N,j*N+N),(j+29)*n+29);lowerShore({n,step:5,h:w,x0:X-R,z0:Z-R},shore,seaY);for(let j=0;j<N;j++)h.set(w.subarray((j+29)*n+29,(j+29)*n+29+N),j*N);}}
  return h;};
 const chunk=(i,j)=>{if(i===lx&&j===lz)return last;const k=(i+32768)*65536+j+32768;let h=made.get(k);if(!h){if(made.size>2600)made.clear();made.set(k,h=make(i,j));}last=h;lx=i;lz=j;return h;};
 return {chunk,get size(){return made.size;},
  forget(b){last=null;lx=NaN;for(const k of made.keys()){const i=Math.floor(k/65536)-32768,j=k%65536-32768;if(i*SECTOR<b.x1+150&&(i+1)*SECTOR>b.x0-150&&j*SECTOR<b.z1+150&&(j+1)*SECTOR>b.z0-150)made.delete(k);}},
  at(x,z){const ci=Math.floor(x/SECTOR),cj=Math.floor(z/SECTOR),h=chunk(ci,cj),u=(x-ci*SECTOR)/5,v=(z-cj*SECTOR)/5,i=Math.min(N-2,Math.floor(u)),j=Math.min(N-2,Math.floor(v)),s=u-i,t=v-j,p=j*N+i,q=h[p+1],r=h[p+N];return s+t<1?h[p]+s*(q-h[p])+t*(r-h[p]):h[p+N+1]+(1-s)*(r-h[p+N+1])+(1-t)*(q-h[p+N+1]);}};
}
const LOAD=60;// Rough cost of one step of work, in outline points.
const COVER={wood:'wood',grass:'grass',farmland:'field',sand:'sand',rock:'rock',ice:'ice',wetland:'grass'},USE={pitch:'pitch',cemetery:'grass',playground:'sand',track:'pitch',quarry:'rock',railway:'gravel',industrial:'yard'};
export const buildZone=(raw,opts)=>{const g=zoneSteps(raw,opts);for(;;){const r=g.next();if(r.done)return r.value;}};
export function* zoneSteps(raw,{name='',bloc=null}={}){
 const {lat,lon,projection}=raw,parts=[],flat=l=>(l??[]).filter(q=>q.type===3&&q.lines[0]?.length>2);
 for(const [key,l] of raw.decoded){const at=key.split(',').map(Number),b=tileBox(at,projection);parts.push({key,b,d:Math.hypot(Math.max(b.x0,-b.x1,0),Math.max(b.y0,-b.y1,0)),layers:yield* tileSteps(l,at,projection)});yield* heightSteps(parts.at(-1).layers.building,key,raw.measured,projection);}
 parts.sort((a,b)=>a.d-b.d);const round=n=>parts.filter(q=>q.d<340).flatMap(q=>q.layers[n]),dryland=q=>q.properties.brunnel!=='tunnel',standing=q=>!q.properties.hide_3d;
 const spot=landingSpot(flat(round('building')).filter(standing),flat(round('water')).filter(dryland),raw.relief,{tracks:round('transportation').filter(q=>['rail','transit'].includes(q.properties.class)&&dryland(q)).flatMap(q=>q.lines)});if(!spot.ok)return {ok:false,reason:spot.reason};yield;
 const sea=raw.relief(spot.x,spot.y),alt=Number.isFinite(sea)?sea:0,read=(f,x,z)=>{const h=f(spot.x-x,spot.y-z);return Number.isFinite(h)?h-alt:0;},seaY=-alt,region=regionOf(lat,lon,alt),luckAt=luck,cold=region==='alpine'||Math.abs(lat)>58;
 const turn=r=>r.map(([x,y])=>[spot.x-x,spot.y-y]),shape=q=>({rings:q.lines.map(turn),kind:q.properties.class??'',sub:q.properties.subclass??''}),inBox=(b,x,z)=>x>=b.x0&&x<b.x1&&z>=b.z0&&z<b.z1;
 // Everything the map says, tile after tile. The arrays keep their identity for the whole visit.
 const water=[],roads=[],rails=[],squares=[],covers=[],buildings=[],trees=[],lamps=[],parked=[],posts=[],piers=[],brooks=[],salts=[],tides=[],banks=new Set(),moved=[],centuries=new Map(),tiles=[],held={water,roads,rails,squares,covers,buildings,piers,brooks},ground=lattice(raw,spot,alt,salts,tides,seaY),land=ground.at;
 const waterIx=liveGrid(boxOf,40),homeIx=liveGrid(b=>b.box,24),roadIx=liveGrid(r=>segments(r.pts,6),30),coverIx=liveGrid(boxOf,80),useIx=liveGrid(boxOf,120),nameIx=liveGrid(q=>segments(q.pts),40),loose=new Set();
 const wetNow=(x,z)=>waterIx.at(x,z).find(p=>(p.test??=insider(p.rings))(x,z))??null;let settled=new Map(),density=new Map();
  // Far from any bank the answer is the same for the whole four-metre cell.
 const wetAt=(x,z)=>{const near=waterIx.at(x,z);if(!near.length)return null;const i=Math.floor(x/4),j=Math.floor(z/4),k=(i+1e6)*2e6+j+1e6;let c=settled.get(k);if(!c){const u=i*4+2,v=j*4+2;c={sure:near.every(p=>edgeGap(p.rings,u,v)>3),body:wetNow(u,v)};if(settled.size>60000)settled.clear();settled.set(k,c);}return c.sure?c.body:wetNow(x,z);};
 const streetAt=(x,z,d=18)=>{let best=null,g=d;for(const q of nameIx.near(x,z,d))for(let i=1;i<q.pts.length;i++){const k=segmentDistance(x,z,q.pts[i-1],q.pts[i]);if(k<g){g=k;best=q.name;}}return best;};
 const blocked=(x,z,r=0)=>{for(const b of homeIx.near(x,z,r+.01)){if(b.low>2.4||b.open)continue;if(contains(b.rings[0],x,z)&&!b.rings.slice(1).some(h=>contains(h,x,z)))return true;if(r&&edgeGap(b.rings,x,z)<r)return true;}return false;};
 const onRoad=(x,z,m=0,not=null)=>{for(const r of roadIx.near(x,z,m+6)){if(r===not||r.w<3.5)continue;for(let i=1;i<r.pts.length;i++)if(segmentDistance(x,z,r.pts[i-1],r.pts[i])<r.w/2+m)return true;}return false;};
 const coverAt=(x,z)=>{let k=null;for(const c of coverIx.at(x,z))if(insideOf(c,x,z)&&(!k||c.size<k.size))k=c;return k?.cover??null;};
 // How built-up a place is, 0 to 1: roofs within 300 m, read between the corners of the sectors.
 const dense=(i,j)=>{const k=i+','+j;let v=density.get(k);if(v===undefined){let s=0;const x=i*SECTOR,z=j*SECTOR;for(const b of homeIx.near(x,z,300))if(!b.low&&(b.x-x)**2+(b.z-z)**2<9e4)s+=b.size;density.set(k,v=Math.min(1,s/(Math.PI*9e4)/.28));}return v;};
 const urbanAt=(x,z)=>{const u=x/SECTOR,v=z/SECTOR,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return (dense(i,j)*(1-a)+dense(i+1,j)*a)*(1-b)+(dense(i,j+1)*(1-a)+dense(i+1,j+1)*a)*b;};
 const zone={ok:true,version:0,name,bloc:BLOCS[bloc]?bloc:null,id:`earth:${lat.toFixed(4)}:${lon.toFixed(4)}`,lat,lon,altitude:alt,region,urban:0,spot,seaY,raw,jobs:createJobs(),tiles,ground,land,far:(x,z)=>read(raw.far,x,z),rough:(x,z)=>read(raw.relief,x,z),hasFar:raw.wide,water,roads,rails,squares,covers,buildings,trees,lamps,parked,posts,piers,brooks,moved,centuries,century:null,hold,wetAt,blocked,onRoad,streetAt,coverAt,urbanAt,homeIx,
  roadsNear:(x,z,d)=>[...roadIx.near(x,z,d)],buildingsNear:(x,z,d)=>[...homeIx.near(x,z,d)],coversNear:(x,z,d)=>[...coverIx.near(x,z,d)],watersNear:(x,z,d)=>[...waterIx.near(x,z,d)],
  ready:(x,z)=>tiles.some(b=>inBox(b,x,z)),covered:b=>{for(const x of [b.x0,b.x1])for(const z of [b.z0,b.z1])if(!tiles.some(t=>x>=t.x0-1&&x<=t.x1+1&&z>=t.z0-1&&z<=t.z1+1))return false;return true;},
  boxOfTile:at=>{const b=tileBox(at,projection);return {x0:spot.x-b.x1,x1:spot.x-b.x0,z0:spot.y-b.y1,z1:spot.y-b.y0};},take,drop,dropSteps,dress,dressSteps,undress,woodSteps};
 // One more tile of the map, in steps; nothing of it shows before the last one.
 // Water first, for one tile or several at once: the relief next to it depends on it.
 const flooded=new Map();
 function* flood(list){
  let work=0;const due=c=>(work+=c)>LOAD?(work=0,true):false,all=[];
  for(const {key,box,layers} of list){const mine=[];for(const q of flat(layers.water).filter(dryland)){const p={...shape(q),t:key,tile:box};mine.push(p);all.push(p);if(p.kind==='ocean')salts.push(p);if(due(p.rings[0].length/4))yield;}flooded.set(key,mine);}
  for(const {box} of list)ground.forget(box);yield;for(const p of all){const box=p.tile;if(p.kind==='ocean'){p.level=seaY;continue;}if(due(p.rings[0].length))yield;
   // A lake cut by a tile border keeps the level it already has on the other side.
   const b=boxOf(p),twin=water.find(o=>{if(o.kind!==p.kind||o.t===p.t)return false;const c=boxOf(o);return c.x0<b.x1&&c.x1>b.x0&&c.y0<b.y1&&c.y1>b.y0&&(b.x0<box.x0||b.x1>box.x1||b.y0<box.z0||b.y1>box.z1)&&(p.rings[0].some(([x,z])=>insideOf(o,x,z))||o.rings[0].some(([x,z])=>insideOf(p,x,z)));});if(twin){p.level=twin.level;p.flows=twin.flows;continue;}
   const hs=p.rings[0].map(([x,z])=>land(x,z)).sort((a,b)=>a-b),low=hs[Math.floor(hs.length*.05)];p.flows=p.kind==='river'&&hs.at(-1)-low>5;p.level=low<seaY+2.5?seaY:low-(p.kind==='river'?1:.45);}
  yield;const sea=yield* joinSteps(all,seaY,banks);yield;if(sea.size){tides.push(...sea);for(const {box} of list)ground.forget(box);
   // Houses already standing across the border follow the ground down, and what was drawn there is drawn again.
   for(const {box} of list){const near=[...sea].filter(p=>p.tile===box).map(boxOf);for(const t of tiles){const b={x0:Math.max(t.x0,box.x0-150),x1:Math.min(t.x1,box.x1+150),z0:Math.max(t.z0,box.z0-150),z1:Math.min(t.z1,box.z1+150)};if(b.x0>=b.x1||b.z0>=b.z1||!near.some(q=>q.x0<b.x1+150&&q.x1>b.x0-150&&q.y0<b.z1+150&&q.y1>b.z0-150))continue;moved.push(b);for(const h of homeIx.near((b.x0+b.x1)/2,(b.z0+b.z1)/2,Math.max(b.x1-b.x0,b.z1-b.z0)/2))if(inBox(b,h.x,h.z)){seat(h);if(due(h.rings[0].length*3))yield;}}}}
 }
 // Where a building stands on the ground, and how high that takes it.
 const seat=b=>{const hs=b.rings[0].map(([x,z])=>land(x,z));b.y0=Math.min(...hs)-.4;b.yb=hs.reduce((a,c)=>a+c,0)/hs.length;b.y1=Math.max(b.yb+b.h,Math.max(...hs)+.8);b.floor=b.low>0?b.yb+b.low:b.y0;};
 function* take(key,box,layers){
  if(tiles.some(t=>t.key===key))return;if(!flooded.has(key))yield* flood([{key,box,layers}]);
  for(let j=Math.floor(box.z0/SECTOR);j*SECTOR<box.z1;j++)for(let i=Math.floor(box.x0/SECTOR);i*SECTOR<box.x1;i++){ground.chunk(i,j);yield;}
 const mine=key,batch={water:flooded.get(key),roads:[],rails:[],squares:[],covers:[],buildings:[],piers:[],brooks:[]},uses=[],names=[];flooded.delete(key);let work=0;const due=c=>(work+=c)>LOAD?(work=0,true):false,edge=([x,z])=>Math.min(Math.abs(x-box.x0),Math.abs(x-box.x1),Math.abs(z-box.z0),Math.abs(z-box.z1))<.4;
  for(const p of batch.water){waterIx.add(p);water.push(p);if(due(10))yield;}settled=new Map();yield;
  // Streets. A bridge sliced by the border is put back together with its other half.
  const spent=new Set();
  for(const q of layers.transportation??[]){const p=q.properties,kind=p.class==='path'?(ROAD_WIDTH[p.subclass]?p.subclass:'path'):p.class?.replace('_construction','');if(p.brunnel==='tunnel'||['ferry','aerialway'].includes(p.class))continue;
   if(q.type===3){if(q.lines[0]?.length>2&&p.class!=='bridge')batch.squares.push({...shape(q),kind:p.class==='pier'?'pier':'square',t:mine});continue;}
   if(q.type!==2||!(kind in ROAD_WIDTH))continue;for(const l of q.lines){const r={pts:turn(l),kind,w:ROAD_WIDTH[kind]*(p.ramp?.6:1),bridge:p.brunnel==='bridge',level:p.layer??0,oneway:Boolean(p.oneway),dirt:p.surface==='unpaved',t:mine};
     if(r.bridge)for(let again=true;again;){again=false;for(const o of loose){if(o.kind!==kind||o.t===mine||spent.has(o))continue;const m=[[0,0],[0,1],[1,0],[1,1]].find(([a,b])=>{const u=r.pts.at(a?-1:0),v=o.pts.at(b?-1:0);return Math.hypot(u[0]-v[0],u[1]-v[1])<1.5;});if(!m)continue;const was=o.pts;r.pts=m[0]?[...r.pts,...(m[1]?[...was].reverse():was).slice(1)]:[...(m[1]?was:[...was].reverse()).slice(0,-1),...r.pts];spent.add(o);if(o.ys)(r.held??=[]).push([m[1]?o.pts[0]:o.pts.at(-1),m[1]?o.ys[0]:o.ys.at(-1)]);again=true;break;}}
     (['rail','transit'].includes(kind)?batch.rails:batch.roads).push(r);if(due(r.pts.length+loose.size))yield;}}
  yield;for(const r of yield* raiseSteps([...batch.roads,...batch.rails],{land,wetAt:wetNow})){r.t=mine;(['rail','transit'].includes(r.kind)?batch.rails:batch.roads).push(r);}yield;
  // A bridge put back together arrives at the height its first half already had.
  for(const r of [...batch.roads,...batch.rails])if(r.held&&r.ys){for(const [p,y] of r.held)for(const e of [0,1]){const n=r.pts.length,q=e?r.pts[n-1]:r.pts[0];if(Math.hypot(q[0]-p[0],q[1]-p[1])>1.5)continue;const gap=y-(e?r.ys[n-1]:r.ys[0]),run=20+Math.abs(gap)*16;let d=0;for(let k=0;k<n&&d<run;k++){const i=e?n-1-k:k,j=e?i+1:i-1;if(k)d+=Math.hypot(r.pts[i][0]-r.pts[j][0],r.pts[i][1]-r.pts[j][1]);if(d<run)r.ys[i]+=gap*(1-d/run);}}delete r.held;}
  for(const l of [batch.roads.filter(r=>r.kind==='pier'),batch.squares.filter(q=>q.kind==='pier')])for(const o of l){for(const p of layPiers(o.pts?[o]:[],o.pts?[]:[o],{land,wetAt:wetNow,seaY})){p.t=mine;batch.piers.push(p);}if(due((o.pts??o.rings[0]).length*2))yield;}for(const q of layers.waterway??[]){for(const b of brooksOf([q],{turn,land,wetAt:wetNow,half:1e9})){b.t=mine;batch.brooks.push(b);if(due(b.pts.length))yield;}}yield;
  for(const q of layers.transportation_name??[])if(q.type===2&&q.properties.name)for(const l of q.lines)names.push({name:q.properties.name,pts:turn(l),t:mine});
  // Greens and bare ground.
  for(const [src,table] of [[layers.landcover,COVER],[layers.landuse,USE]])for(const q of flat(src)){const cover=table[q.properties.class];if(!cover)continue;const c={...shape(q),cover,t:mine};c.size=Math.abs(area(c.rings[0]));batch.covers.push(c);if(due(c.rings[0].length/3))yield;}
  for(const q of flat(layers.landuse))if(['industrial','commercial','retail','school','hospital','railway','military'].includes(q.properties.class))uses.push({...shape(q),use:q.properties.class,t:mine});for(const u of uses)useIx.add(u);
  // Buildings: each belongs to the tile its middle stands in, so none comes twice.
  const list=batch.buildings;for(const q of flat(layers.building)){if(!standing(q))continue;const rings=q.lines.map(turn),[x,z]=centroid(rings[0]);if(due(rings[0].length/3))yield;if(!inBox(box,x,z))continue;const size=Math.abs(area(rings[0]))-rings.slice(1).reduce((a,r)=>a+Math.abs(area(r)),0);if(size<6)continue;const h=q.properties.render_height??UNKNOWN_HEIGHT;list.push({id:`b${Math.round(x*2)}_${Math.round(z*2)}_${Math.round(size)}`,rings,box:bounds(rings[0]),size,x,z,d:Math.hypot(x,z),h,low:q.properties.render_min_height??0,known:h!==UNKNOWN_HEIGHT&&h>0&&q.properties.height_from!=='image',tags:q.properties,colour:q.properties.colour??null,near:true,t:mine});}
  // How dense the place around its typical roof is, 0 to 1.
  yield;const cells=new Map();for(const b of list)if(!b.low){const k=Math.floor(b.x/200)+','+Math.floor(b.z/200);cells.set(k,(cells.get(k)??0)+b.size);}const built=[...cells.values()],urban=Math.min(1,built.reduce((a,v)=>a+v*v,0)/(built.reduce((a,v)=>a+v,0)||1)/4e4/.28),guess=yield* guessSteps(list,{region,urban,luck:luckAt});yield;
  for(const b of list){if(due(2+b.rings[0].length/2+(b.known?0:4)))yield;const k=luckAt(b.x,b.z),use=useIx.at(b.x,b.z).find(u=>insideOf(u,b.x,b.z))?.use??LAND_USE[b.tags.use]??null;b.seed=k;b.use=use;
   if(!b.known)b.h=guess(b,k);
   const [main,other]=FAMILY[region],tall=region!=='alpine'&&(b.h>45||b.h>30&&k>.45);b.kind=tall?(k>.3||b.h>90?'glass':'slab'):(use==='industrial'||use==='railway'||b.size>1500&&b.h<13)?'shed':b.h>24&&region!=='west'&&region!=='med'?'slab':b.size<26&&b.h<4?'shed':luckAt(b.x,b.z,1)<.74?main:other;if(b.kind==='chalet'&&b.h>15)b.kind='plaster';
   const T=TINTS[b.kind];b.tint=/^#[0-9a-f]{6}$/i.test(b.colour??'')?parseInt(b.colour.slice(1),16):T[Math.floor(luckAt(b.x,b.z,2)*T.length)];
   seat(b);
   b.roof=b.kind==='chalet'?'gable':b.low||b.h>27||['glass','slab','shed'].includes(b.kind)&&b.size>60||b.size<20?'flat':luckAt(b.x,b.z,3)<PITCHED[region]?(b.kind==='stone'?'mansard':'pitch'):'flat';b.poor=Math.min(1,Math.max(0,.5+.55*Math.sin(b.x*.011+lat*9)*Math.cos(b.z*.013+lon*7)));}
  // The indexes are filled before anything is announced.
  for(const b of list){homeIx.add(b);if(due(.5))yield;}for(const r of batch.roads){roadIx.add(r);if(due(r.pts.length))yield;}for(const c of batch.covers){coverIx.add(c);if(due(3))yield;}for(const q of names){nameIx.add(q);if(due(q.pts.length))yield;}
  if(spent.size){for(const r of spent){r.gone=true;roadIx.remove(r);loose.delete(r);}for(const a of [roads,rails])sift(a,r=>!spent.has(r));}for(const r of [...batch.roads,...batch.rails])if(r.bridge&&(edge(r.pts[0])||edge(r.pts.at(-1))))loose.add(r);
  batch.covers.sort((a,b)=>b.size-a.size);for(const k of ['roads','rails','squares','covers','buildings','piers','brooks'])for(const o of batch[k])held[k].push(o);density=new Map();if(zone.century)zone.century.towers.push(...skyline(key,list,urban));tiles.push({key,...box,uses,names});zone.version++;
 }
 const sift=(a,keep)=>{let n=0;for(const o of a)if(keep(o))a[n++]=o;a.length=n;};
 // Leaving: the plan of the tile is gone at once, its things are taken out a few at a time.
 function* dropSteps(key){const i=tiles.findIndex(t=>t.key===key);if(i<0)return;const [t]=tiles.splice(i,1),mine=o=>o.t===key;let work=0;density=new Map();
  for(const [ix,a] of [[waterIx,water],[homeIx,buildings],[roadIx,roads],[coverIx,covers],[useIx,t.uses],[nameIx,t.names]])for(const o of a.filter(mine)){ix.remove(o);if((work+=(o.pts?.length??4))>400){work=0;yield;}}
  for(const a of [roads,rails,piers,brooks])for(const o of a)if(mine(o))o.gone=true;for(const a of [...Object.values(held),salts,tides])sift(a,o=>!mine(o));centuries.delete(key);if(zone.century)sift(zone.century.towers,t=>!mine(t.b));for(const r of loose)if(mine(r))loose.delete(r);settled=new Map();density=new Map();ground.forget(t);zone.version++;}
 function drop(key){const g=dropSteps(key);while(!g.next().done);}
 // Trees and lamps: the tiles do not carry them one by one. Each sector is always planted the same way, whoever walks in first.
 const dressed=new Map(),free=(x,z,r)=>!blocked(x,z,r)&&!wetAt(x,z)&&Math.hypot(x,z)>15,tree=(x,z,conifer,wild)=>{const k=luckAt(x,z,5),poor=.5+.5*Math.sin(x*.011+lat*9)*Math.cos(z*.013+lon*7);return {x,z,y:land(x,z),yaw:k*6.28,scale:(conifer?.7:.62)+luckAt(x,z,6)*.6,kind:!wild&&k<.16+poor*.34?'dead':conifer?'conifer':'leaf'};};
 // `thin` keeps two trees in five: enough for a wood seen from afar.
 function* woodSteps(ix,iz,thin=false){const x0=ix*SECTOR,z0=iz*SECTOR,out=[],seen=new Set();for(const c of coverIx.near(x0+SECTOR/2,z0+SECTOR/2,SECTOR/2-.1)){const wood=c.cover==='wood';if(!wood&&(thin||c.cover!=='grass'))continue;const b=boxOf(c),s=wood?8:cold?30:21;let n=0;for(let j=Math.ceil(Math.max(z0,b.y0)/s);j*s<Math.min(z0+SECTOR,b.y1);j++)for(let i=Math.ceil(Math.max(x0,b.x0)/s);i*s<Math.min(x0+SECTOR,b.x1);i++){const x=i*s,z=j*s,k=s+','+i+','+j;if(++n%40===0)yield;if(thin&&luckAt(x,z,9)>.4||seen.has(k))continue;const u=x+(luckAt(x,z,7)-.5)*s*.9,v=z+(luckAt(x,z,8)-.5)*s*.9;if(insideOf(c,u,v)&&free(u,v,1.6)&&!onRoad(u,v,1.4)){seen.add(k);out.push(tree(u,v,cold&&(wood||luckAt(u,v,4)<.7),wood));}}}return out;}
 function* dressSteps(ix,iz){const key=ix+','+iz,had=dressed.get(key);if(had)return had;
  const x0=ix*SECTOR,z0=iz*SECTOR,cx=x0+SECTOR/2,cz=z0+SECTOR/2,here=(x,z)=>x>=x0&&x<x0+SECTOR&&z>=z0&&z<z0+SECTOR,d={key,ix,iz,trees:yield* woodSteps(ix,iz),lamps:[],parked:[]},town=urbanAt(cx,cz),streets=[...roadIx.near(cx,cz,SECTOR/2)].filter(r=>!r.bridge&&r.w>=5&&r.kind!=='motorway');
  for(const r of streets){yield;let run=r.w*1.7,n=0;const avenue=r.w>=8.4,every=avenue?9.5:28;
   for(let i=1;i<r.pts.length;i++){const [a,b]=[r.pts[i-1],r.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;if(Math.max(a[0],b[0])<x0-8||Math.min(a[0],b[0])>x0+SECTOR+8||Math.max(a[1],b[1])<z0-8||Math.min(a[1],b[1])>z0+SECTOR+8){const k=Math.max(0,Math.ceil((L-run)/every));run+=k*every-L;n+=k;continue;}const u=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(;run<L;run+=every){n++;for(const s of avenue&&n%3?[-1,1]:[n%2?1:-1]){const o=s*(r.w/2+1.15),x=a[0]+u[0]*run-u[1]*o,z=a[1]+u[1]*run+u[0]*o;if(!here(x,z)||!free(x,z,avenue&&n%3?1.9:.35)||onRoad(x,z,.25))continue;
      if(avenue&&n%3){if(town>.2)d.trees.push(tree(x,z,false,false));}else if(!d.lamps.some(l=>Math.hypot(l.x-x,l.z-z)<17))d.lamps.push({x,z,y:land(x,z)+5.6,yaw:Math.atan2(u[1]*s,-u[0]*s),outdoor:true,flicker:luckAt(x,z,4)<.12});}}run-=L;}}
  const room=(x,z,g)=>here(x,z)&&Math.hypot(x,z)>19&&!d.parked.some(p=>Math.hypot(p.x-x,p.z-z)<g)&&!posts.some(p=>Math.hypot(p.x-x,p.z-z)<11);let cars=0;
  if(town>.12)for(const r of streets){if(r.w<5.5||cars>5)continue;yield;for(let i=1;i<r.pts.length&&cars<6;i++){const [a,b]=[r.pts[i-1],r.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<14||Math.max(a[0],b[0])<x0||Math.min(a[0],b[0])>x0+SECTOR||Math.max(a[1],b[1])<z0||Math.min(a[1],b[1])>z0+SECTOR)continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(let t=8;t<L-7&&cars<6;t+=12){const k=luckAt(a[0]+t,a[1],61);if(k>.42)continue;const s=k<.21?-1:1,kind=['sciencerover','rover','sciencerover','truck','forklift','rover'][Math.floor(k/.42*36)%6],o=s*(r.w/2-(r.w>=8?1.75:.35)),x=a[0]+u[0]*t-u[1]*o,z=a[1]+u[1]*t+u[0]*o;if(!room(x,z,10)||blocked(x,z,2.1)||wetAt(x,z)||onRoad(x,z,1.2,r))continue;cars++;d.parked.push({kind,x,z,y:land(x,z),yaw:Math.atan2(u[0]*s,u[1]*s),size:PARKED[kind]});}}}
  let goods=0;if(town>.12)for(const b of homeIx.near(cx,cz,SECTOR/2)){if(goods>5)break;if(b.low||b.size<60||!here(b.x,b.z))continue;const r=b.rings[0];yield;for(let i=0,j=r.length-1;i<r.length&&goods<6;j=i++){const a=r[j],c=r[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),k=luckAt(a[0],a[1],62);if(L<5||k>.3)continue;const g=Math.sign(area(r)),n=[(c[1]-a[1])/L*g,-(c[0]-a[0])/L*g],kind=k<.16?'crate':'barrel',t=.2+k*2,x=a[0]+(c[0]-a[0])*t+n[0]*.95,z=a[1]+(c[1]-a[1])*t+n[1]*.95;if(!room(x,z,1.6)||blocked(x,z,.7)||onRoad(x,z,1)||wetAt(x,z))continue;goods++;d.parked.push({kind,x,z,y:land(x,z),yaw:Math.atan2(n[0],n[1])+(k-.15),size:PARKED[kind]});}}
  sift(d.trees,t=>!d.parked.some(p=>p.size[2]>2&&Math.hypot(p.x-t.x,p.z-t.z)<p.size[2]/2+.6));
  if(!dressed.has(key)){dressed.set(key,d);trees.push(...d.trees);lamps.push(...d.lamps);parked.push(...d.parked);}return dressed.get(key);}
 function dress(ix,iz){const g=dressSteps(ix,iz);for(;;){const r=g.next();if(r.done)return r.value;}}
 // Sectors left behind are forgotten; they come back identical.
 function undress(x,z,reach){const gone=new Set();for(const [k,d] of dressed)if(Math.max(Math.abs((d.ix+.5)*SECTOR-x),Math.abs((d.iz+.5)*SECTOR-z))>reach){dressed.delete(k);for(const o of [...d.trees,...d.lamps,...d.parked])gone.add(o);}if(gone.size)for(const a of [trees,lamps,parked])sift(a,o=>!gone.has(o));return gone.size;}
 // What the bloc built since: towers tile by tile, always the same ones; the guided line, covered bridges and sea walls once, around the craft.
 function skyline(key,list,urban){const towers=towersOf({...zone,urban,buildings:list});if(towers.length)centuries.set(key,{towers,bridges:[],line:null,walls:[]});return towers;}
 function hold(bloc){zone.bloc=BLOCS[bloc]?bloc:null;if(zone.century)return;const home=centuryOf({...zone,buildings:buildings.filter(b=>b.d<900)});centuries.set('home',{...home,towers:[]});zone.century=home;home.towers=[];for(const t of tiles){const list=buildings.filter(b=>b.t===t.key);home.towers.push(...skyline(t.key,list,urbanAt((t.x0+t.x1)/2,(t.z0+t.z1)/2)));}}
 for(const q of parts)q.box=zone.boxOfTile(q.key.split(',').map(Number));yield* flood(parts);for(const q of parts)yield* take(q.key,q.box,q.layers);
 zone.urban=Math.min(1,buildings.filter(b=>b.d<300&&!b.low).reduce((a,b)=>a+b.size,0)/(Math.PI*300*300)/.28);
 // Checkpoints of whoever holds the zone: a booth beside the two nearest real streets.
 for(const r of roads.filter(r=>!r.bridge&&r.w>=5&&r.kind!=='motorway')){if(posts.length>1)break;for(let i=1;i<r.pts.length;i++){const [a,b]=[r.pts[i-1],r.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=Math.hypot(x,z);if(L<9||d<24||d>95||posts.some(p=>Math.hypot(p.x-x,p.z-z)<45))continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],s=[1,-1].find(s=>{const X=x-u[1]*s*(r.w/2+1.5),Z=z+u[0]*s*(r.w/2+1.5);return free(X,Z,1.25)&&!onRoad(X,Z,1.1);});if(!s)continue;posts.push({x,z,w:r.w,yaw:Math.atan2(u[0],u[1]),booth:{x:x-u[1]*s*(r.w/2+1.5),z:z+u[0]*s*(r.w/2+1.5)},side:s});break;}}
 for(let j=-1;j<1;j++)for(let i=-1;i<1;i++)yield* dressSteps(i,j);
 if(bloc)hold(bloc);
 zone.stats={buildings:buildings.length,known:buildings.filter(b=>b.known).length,roads:roads.length,water:water.length};
 return zone;
}
