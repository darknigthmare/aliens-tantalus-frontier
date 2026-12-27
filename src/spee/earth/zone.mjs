// V224 — A real place made walkable. Footprints, streets, water, greens and relief are the mapped ones; what the map does not say
// (unknown heights, facade family, roof shape, single trees, street lamps) is estimated here and flagged as such.
// Input: metres from the landing request, x east and y south. Output: game metres around the craft, +z north and +x west.
import {area,bounds,centroid,contains,grid,insider,segmentDistance,simplifyRing} from './shapes.mjs';
import {heightGuess} from './heights.mjs';
import {centuryOf} from './century.mjs';
import {settleShore} from './shore.mjs';
import {brooksOf,layPiers,raiseSpans} from './decks.mjs';

export const PLAY=320,NEAR=345,WIDE=1700;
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
function soften(f,times){const {n}=f;for(let t=0;t<times;t++){const s=f.h.slice();for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=0,w=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const I=i+x,J=j+y;if(I<0||J<0||I>=n||J>=n)continue;const k=(2-Math.abs(x))*(2-Math.abs(y));a+=s[J*n+I]*k;w+=k;}f.h[j*n+i]=a/w;}}return f;}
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

export function buildZone(raw,{name='',bloc=null,most=7000}={}){
 const {layers,lat,lon}=raw,flat=l=>l.filter(q=>q.type===3&&q.lines[0]?.length>2),waters0=flat(layers.water??[]).filter(q=>q.properties.brunnel!=='tunnel'),homes=flat(layers.building??[]).filter(q=>!q.properties.hide_3d);
 const spot=landingSpot(homes,waters0,raw.relief,{tracks:(layers.transportation??[]).filter(q=>['rail','transit'].includes(q.properties.class)&&q.properties.brunnel!=='tunnel').flatMap(q=>q.lines)});if(!spot.ok)return {ok:false,reason:spot.reason};
 const sea=raw.relief(spot.x,spot.y),alt=Number.isFinite(sea)?sea:0,read=(f,x,z)=>{const h=f(spot.x-x,spot.y-z);return Number.isFinite(h)?h-alt:0;};
 const turn=r=>r.map(([x,y])=>[spot.x-x,spot.y-y]),shape=q=>({rings:q.lines.map(turn),kind:q.properties.class??'',sub:q.properties.subclass??''}),reach=(p,d)=>{const b=boxOf(p);return b.x0<d&&b.x1>-d&&b.y0<d&&b.y1>-d;};
 const region=regionOf(lat,lon,alt),luckAt=luck;
 // Water first: the relief next to it depends on it.
 const water=waters0.map(shape).filter(p=>reach(p,WIDE+100)),salt=water.filter(p=>p.kind==='ocean'),seaY=-alt;
 const near=soften(heightField(NEAR,5,(x,z)=>read(raw.relief,x,z)),2),wide=soften(heightField(WIDE,25,(x,z)=>read(raw.relief,x,z)),1);
 for(const f of [near,wide])for(const p of salt){if(!reach(p,f.half))continue;const b=boxOf(p);for(let j=0;j<f.n;j++)for(let i=0;i<f.n;i++){const x=i*f.step-f.half,z=j*f.step-f.half,k=j*f.n+i;if(f.h[k]>=seaY+1.2||x<b.x0-50||x>b.x1+50||z<b.y0-50||z>b.y1+50)continue;f.h[k]=seaY+1.2;}}
 for(const p of water){if(p.kind==='ocean'){p.level=seaY;continue;}const hs=p.rings[0].map(([x,z])=>Math.abs(x)<NEAR&&Math.abs(z)<NEAR?near.at(x,z):wide.at(x,z)).sort((a,b)=>a-b),low=hs[Math.floor(hs.length*.05)];p.flows=p.kind==='river'&&hs.at(-1)-low>5;p.level=low<seaY+2.5?seaY:low-(p.kind==='river'?1:.45);}
 settleShore({water,fields:[near,wide],seaY});
 const surface=f=>{const h=new Float32Array(f.n*f.n).fill(NaN),sure=new Uint8Array(f.n*f.n);let any=false;for(const p of water){if(!reach(p,f.half))continue;const b=boxOf(p),s=f.step,i0=Math.max(0,Math.floor((b.x0+f.half)/s)-1),i1=Math.min(f.n-1,Math.ceil((b.x1+f.half)/s)+1),j0=Math.max(0,Math.floor((b.y0+f.half)/s)-1),j1=Math.min(f.n-1,Math.ceil((b.y1+f.half)/s)+1);
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*f.n+i;let y=p.level;if(p.flows){y=f.h[k];for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const q=f.h[(j+v)*f.n+i+u];if(i+u>=0&&i+u<f.n&&q<y)y=q;}y-=.9;}if((p.test??=insider(p.rings))(i*s-f.half,j*s-f.half)){h[k]=y;sure[k]=1;}else if(!sure[k])h[k]=Number.isNaN(h[k])?y:Math.min(h[k],y);any=true;}}return any?{...f,h}:null;};
 const water2={near:surface(near),wide:surface(wide)};
 const waterIx=grid(water.filter(p=>reach(p,NEAR)),boxOf,40),wetNow=(x,z)=>waterIx.at(x,z).find(p=>insideOf(p,x,z))??null,settled=new Map(),
  // Far from any bank the answer is the same for the whole four-metre cell.
  wetAt=(x,z)=>{const near=waterIx.at(x,z);if(!near.length)return null;const i=Math.floor(x/4),j=Math.floor(z/4),k=i+','+j;let c=settled.get(k);if(!c){const u=i*4+2,v=j*4+2;c={sure:near.every(p=>edgeGap(p.rings,u,v)>3),body:wetNow(u,v)};settled.set(k,c);}return c.sure?c.body:wetNow(x,z);};
 const land=(x,z)=>Math.abs(x)<near.half&&Math.abs(z)<near.half?near.at(x,z):wide.at(x,z);
 // Streets.
 const roads=[],squares=[],rails=[];
 for(const q of layers.transportation??[]){const p=q.properties,kind=p.class==='path'?(ROAD_WIDTH[p.subclass]?p.subclass:'path'):p.class?.replace('_construction','');if(p.brunnel==='tunnel'||['ferry','aerialway'].includes(p.class))continue;
  if(q.type===3){const s=shape(q);if(reach(s,WIDE)&&p.class!=='bridge')squares.push({...s,kind:p.class==='pier'?'pier':'square'});continue;}
  if(q.type!==2||!(kind in ROAD_WIDTH))continue;for(const l of q.lines){const pts=turn(l);if(!pts.some(([x,z])=>Math.abs(x)<WIDE&&Math.abs(z)<WIDE))continue;const r={pts,kind,w:ROAD_WIDTH[kind]*(p.ramp?.6:1),bridge:p.brunnel==='bridge',level:p.layer??0,oneway:Boolean(p.oneway),dirt:p.surface==='unpaved'};(['rail','transit'].includes(kind)?rails:roads).push(r);}}
 // Bridges are far apart and all over the map: ask every water body once per point, without the four-metre memory of wetAt.
 const allWater=grid(water,boxOf,60),wetFar=(x,z)=>allWater.at(x,z).find(p=>(p.test??=insider(p.rings))(x,z))??null;
 for(const r of raiseSpans([...roads,...rails],{land,wetAt:wetFar}))(['rail','transit'].includes(r.kind)?rails:roads).push(r);
 const piers=layPiers(roads,squares,{land,wetAt:wetFar,seaY}),brooks=brooksOf(layers.waterway??[],{turn,land,wetAt:wetFar,half:WIDE});
 const names=(layers.transportation_name??[]).filter(q=>q.type===2&&q.properties.name).flatMap(q=>q.lines.map(l=>({name:q.properties.name,pts:turn(l)}))).filter(q=>q.pts.some(([x,z])=>Math.hypot(x,z)<NEAR+60)),nameIx=grid(names,q=>bounds(q.pts),40);
 const streetAt=(x,z,d=18)=>{let best=null,g=d;for(const q of nameIx.near(x,z,d))for(let i=1;i<q.pts.length;i++){const k=segmentDistance(x,z,q.pts[i-1],q.pts[i]);if(k<g){g=k;best=q.name;}}return best;};
 // Greens and bare ground.
 const COVER={wood:'wood',grass:'grass',farmland:'field',sand:'sand',rock:'rock',ice:'ice',wetland:'grass'},USE={pitch:'pitch',cemetery:'grass',playground:'sand',track:'pitch',quarry:'rock',railway:'gravel',industrial:'yard'};
 const covers=[...flat(layers.landcover??[]).map(q=>({...shape(q),cover:COVER[q.properties.class]})),...flat(layers.landuse??[]).map(q=>({...shape(q),cover:USE[q.properties.class]}))].filter(p=>p.cover&&reach(p,WIDE)).map(p=>({...p,size:Math.abs(area(p.rings[0]))})).sort((a,b)=>b.size-a.size);
 const uses=flat(layers.landuse??[]).map(q=>({...shape(q),use:q.properties.class})).filter(p=>['industrial','commercial','retail','school','hospital','railway','military'].includes(p.use)&&reach(p,WIDE)),useIx=grid(uses,boxOf,120);
 // Buildings.
 let list=[];for(const q of homes){const rings=q.lines.map(turn),b=bounds(rings[0]);if(b.x0>WIDE||b.x1<-WIDE||b.y0>WIDE||b.y1<-WIDE)continue;const size=Math.abs(area(rings[0]))-rings.slice(1).reduce((a,r)=>a+Math.abs(area(r)),0);if(size<6)continue;const [x,z]=centroid(rings[0]),h=q.properties.render_height??UNKNOWN_HEIGHT;list.push({id:`b${Math.round(x*2)}_${Math.round(z*2)}_${Math.round(size)}`,rings,box:b,size,x,z,d:Math.hypot(x,z),h,low:q.properties.render_min_height??0,known:h!==UNKNOWN_HEIGHT&&h>0&&q.properties.height_from!=='image',tags:q.properties,colour:q.properties.colour??null});}
 const built=list.filter(b=>b.d<300&&!b.low).reduce((a,b)=>a+b.size,0)/(Math.PI*300*300),urban=Math.min(1,built/.28);
 list=list.map(b=>({...b,score:b.d<NEAR+60?1e9-b.d:b.size*Math.max(b.h,6)/(b.d+100)})).sort((a,b)=>b.score-a.score).slice(0,most);
 const guess=heightGuess(list,{region,urban,luck:luckAt});
 for(const b of list){const k=luckAt(b.x,b.z),use=useIx.at(b.x,b.z).find(u=>insideOf(u,b.x,b.z))?.use??LAND_USE[b.tags.use]??null;b.seed=k;b.use=use;
  if(!b.known)b.h=guess(b,k);
  const [main,other]=FAMILY[region],tall=region!=='alpine'&&(b.h>45||b.h>30&&k>.45);b.kind=tall?(k>.3||b.h>90?'glass':'slab'):(use==='industrial'||use==='railway'||b.size>1500&&b.h<13)?'shed':b.h>24&&region!=='west'&&region!=='med'?'slab':b.size<26&&b.h<4?'shed':luckAt(b.x,b.z,1)<.74?main:other;if(b.kind==='chalet'&&b.h>15)b.kind='plaster';
  const T=TINTS[b.kind];b.tint=/^#[0-9a-f]{6}$/i.test(b.colour??'')?parseInt(b.colour.slice(1),16):T[Math.floor(luckAt(b.x,b.z,2)*T.length)];b.near=b.d<NEAR+60;
  if(!b.near){const s=simplifyRing(b.rings[0],b.d>900?3:1.6);b.rings=[s.length>2?s:b.rings[0]];}
  const hs=b.rings[0].map(([x,z])=>land(x,z));b.y0=Math.min(...hs)-.4;b.yb=hs.reduce((a,c)=>a+c,0)/hs.length;b.y1=Math.max(b.yb+b.h,Math.max(...hs)+.8);b.floor=b.low>0?b.yb+b.low:b.y0;
  b.roof=b.kind==='chalet'?'gable':b.low||b.h>27||['glass','slab','shed'].includes(b.kind)&&b.size>60||b.size<20?'flat':luckAt(b.x,b.z,3)<PITCHED[region]?(b.kind==='stone'?'mansard':'pitch'):'flat';b.poor=Math.min(1,Math.max(0,.5+.55*Math.sin(b.x*.011+lat*9)*Math.cos(b.z*.013+lon*7)));}
 const buildings=list,homeIx=grid(list.filter(b=>b.near),b=>b.box,24),blocked=(x,z,r=0)=>{for(const b of homeIx.near(x,z,r+.01)){if(b.low>2.4||b.open)continue;if(contains(b.rings[0],x,z)&&!b.rings.slice(1).some(h=>contains(h,x,z)))return true;if(r&&edgeGap(b.rings,x,z)<r)return true;}return false;};
 const roadIx=grid(roads.filter(r=>r.pts.some(([x,z])=>Math.hypot(x,z)<NEAR+80)),r=>{const b=bounds(r.pts);return {x0:b.x0-6,y0:b.y0-6,x1:b.x1+6,y1:b.y1+6};},30),onRoad=(x,z,m=0,not=null)=>{for(const r of roadIx.near(x,z,m+6)){if(r===not||r.w<3.5)continue;for(let i=1;i<r.pts.length;i++)if(segmentDistance(x,z,r.pts[i-1],r.pts[i])<r.w/2+m)return true;}return false;};
 const coverIx=grid(covers.filter(c=>reach(c,WIDE)),boxOf,80),coverAt=(x,z)=>{let k=null;for(const c of coverIx.at(x,z))if(insideOf(c,x,z)&&(!k||c.size<k.size))k=c;return k?.cover??null;};
 // Trees and lamps: the tiles do not carry them one by one.
 const trees=[],lamps=[],free=(x,z,r)=>!blocked(x,z,r)&&!wetAt(x,z)&&Math.hypot(x,z)>15,plant=(x,z,conifer,wild)=>{const k=luckAt(x,z,5),poor=.5+.5*Math.sin(x*.011+lat*9)*Math.cos(z*.013+lon*7);trees.push({x,z,y:land(x,z),yaw:k*6.28,scale:(conifer?.7:.62)+luckAt(x,z,6)*.6,kind:!wild&&k<.16+poor*.34?'dead':conifer?'conifer':'leaf'});};
 const cold=region==='alpine'||Math.abs(lat)>58;
 for(const c of covers){if(!['wood','grass'].includes(c.cover)||!reach(c,NEAR+500))continue;const b=boxOf(c),wood=c.cover==='wood',s=wood?8:cold?30:21,lim=wood?NEAR+500:NEAR;for(let z=Math.max(-lim,b.y0);z<Math.min(lim,b.y1);z+=s)for(let x=Math.max(-lim,b.x0);x<Math.min(lim,b.x1);x+=s){if(trees.length>4200)break;const d=Math.hypot(x,z);if(wood&&d>NEAR&&luckAt(x,z,9)>.4)continue;const u=x+(luckAt(x,z,7)-.5)*s*.9,v=z+(luckAt(x,z,8)-.5)*s*.9;if(insideOf(c,u,v)&&free(u,v,1.6)&&!onRoad(u,v,1.4))plant(u,v,cold&&(wood||luckAt(u,v,4)<.7),wood);}}
 for(const r of roads){if(r.bridge||r.w<5||r.kind==='motorway'||!r.pts.some(([x,z])=>Math.hypot(x,z)<NEAR))continue;let run=r.w*1.7,n=0;const avenue=r.w>=8.4,every=avenue?9.5:28;
  for(let i=1;i<r.pts.length;i++){const [a,b]=[r.pts[i-1],r.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(;run<L;run+=every){n++;for(const s of avenue&&n%3?[-1,1]:[n%2?1:-1]){const o=s*(r.w/2+1.15),x=a[0]+u[0]*run-u[1]*o,z=a[1]+u[1]*run+u[0]*o;if(Math.hypot(x,z)>NEAR||!free(x,z,avenue&&n%3?1.9:.35)||onRoad(x,z,.25))continue;
     if(avenue&&n%3){if(urban>.2)plant(x,z,false,false);}else if(!lamps.some(l=>Math.hypot(l.x-x,l.z-z)<17))lamps.push({x,z,y:land(x,z)+5.6,yaw:Math.atan2(u[1]*s,-u[0]*s),outdoor:true,flicker:luckAt(x,z,4)<.12});}}run-=L;}}
 // Checkpoints of whoever holds the zone: a booth beside the two nearest real streets.
 const posts=[];for(const r of roads.filter(r=>!r.bridge&&r.w>=5&&r.kind!=='motorway')){if(posts.length>1)break;for(let i=1;i<r.pts.length;i++){const [a,b]=[r.pts[i-1],r.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=Math.hypot(x,z);if(L<9||d<24||d>95||posts.some(p=>Math.hypot(p.x-x,p.z-z)<45))continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],s=[1,-1].find(s=>{const X=x-u[1]*s*(r.w/2+1.5),Z=z+u[0]*s*(r.w/2+1.5);return free(X,Z,1.25)&&!onRoad(X,Z,1.1);});if(!s)continue;posts.push({x,z,w:r.w,yaw:Math.atan2(u[0],u[1]),booth:{x:x-u[1]*s*(r.w/2+1.5),z:z+u[0]*s*(r.w/2+1.5)},side:s});break;}}
 const parked=[],room=(x,z,g)=>Math.hypot(x,z)>19&&!parked.some(p=>Math.hypot(p.x-x,p.z-z)<g)&&!posts.some(p=>Math.hypot(p.x-x,p.z-z)<11);
 if(urban>.12)for(const r of roads){if(r.bridge||r.w<5.5||r.kind==='motorway'||parked.length>27)continue;for(let i=1;i<r.pts.length&&parked.length<28;i++){const [a,b]=[r.pts[i-1],r.pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<14)continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(let t=8;t<L-7;t+=12){const k=luckAt(a[0]+t,a[1],61);if(k>.42)continue;const s=k<.21?-1:1,kind=['sciencerover','rover','sciencerover','truck','forklift','rover'][Math.floor(k/.42*36)%6],o=s*(r.w/2-(r.w>=8?1.75:.35)),x=a[0]+u[0]*t-u[1]*o,z=a[1]+u[1]*t+u[0]*o;if(Math.hypot(x,z)>210||!room(x,z,10)||blocked(x,z,2.1)||wetAt(x,z)||onRoad(x,z,1.2,r))continue;parked.push({kind,x,z,y:land(x,z),yaw:Math.atan2(u[0]*s,u[1]*s),size:PARKED[kind]});}}}
 if(urban>.12)for(const b of list){if(parked.length>56)break;if(!b.near||b.low||b.d>140||b.size<60)continue;const r=b.rings[0];for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],c=r[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),k=luckAt(a[0],a[1],62);if(L<5||k>.3)continue;const g=Math.sign(area(r)),n=[(c[1]-a[1])/L*g,-(c[0]-a[0])/L*g],kind=k<.16?'crate':'barrel',t=.2+k*2,x=a[0]+(c[0]-a[0])*t+n[0]*.95,z=a[1]+(c[1]-a[1])*t+n[1]*.95;if(!room(x,z,1.6)||blocked(x,z,.7)||onRoad(x,z,1)||wetAt(x,z))continue;parked.push({kind,x,z,y:land(x,z),yaw:Math.atan2(n[0],n[1])+(k-.15),size:PARKED[kind]});}}
 for(let i=trees.length;i--;)if(Math.hypot(trees[i].x,trees[i].z)<215&&parked.some(p=>p.size[2]>2&&Math.hypot(p.x-trees[i].x,p.z-trees[i].z)<p.size[2]/2+.6))trees.splice(i,1);
 // Everything alive asks these two for what is around it; the answer may grow while the walker goes, `version` then rises.
 const roadsNear=(x,z,d)=>[...new Set(roadIx.near(x,z,d))],buildingsNear=(x,z,d)=>[...new Set(homeIx.near(x,z,d))];
 const zone={ok:true,version:0,piers,brooks,roadsNear,buildingsNear,posts,parked,id:`earth:${lat.toFixed(4)}:${lon.toFixed(4)}`,name,bloc:BLOCS[bloc]?bloc:null,lat,lon,altitude:alt,region,urban,spot,seaY,near,wide,water,water2,wetAt,land,far:(x,z)=>read(raw.far,x,z),hasFar:raw.wide,roads,rails,squares,covers,coverAt,buildings,homeIx,blocked,onRoad,streetAt,trees,lamps,
  stats:{buildings:list.length,known:list.filter(b=>b.known).length,roads:roads.length,water:water.length}};
 // The century is laid last: it looks at everything else, and its pylons and walls are solid.
 zone.century=centuryOf(zone);return zone;
}
