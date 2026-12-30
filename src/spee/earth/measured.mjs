// V225 — What others already measured: heights, counted floors, use and roof shape of buildings, from the open Overture Maps tiles.
// A complement to the plan. A place without it stands all the same, with estimated heights. Requests carry byte ranges only.
import {vectorSteps,longitude,latitude} from './tiles.mjs';
import {area,centroid,grid} from './shapes.mjs';
import {openArchive} from './archive.mjs';

export const MEASURED=Object.freeze({index:'https://stac.overturemaps.org/catalog.json',host:'https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/',label:'Overture Maps Foundation',licence:'ODbL 1.0',page:'https://docs.overturemaps.org/attribution/'});
export const ZOOM=14;
const USES=['','residential','commercial','industrial','civic','education','religious','medical','transportation','agricultural','entertainment','outbuilding','service','military'],
 ROOFS=['','flat','gabled','hipped','half_hipped','pyramidal','mansard','gambrel','skillion','dome','onion','round','saltbox','sawtooth'],
 // Hand-surveyed first; `image` is a height read by a model on aerial pictures, never called known.
 ORIGIN={OpenStreetMap:'survey','Microsoft ML Buildings':'image'};
export const ORIGINS=['none','survey','lidar','image'];
// Keeps the little that matters of a tile: one short row per building that says something.
export const distil=bytes=>{const g=distilSteps(bytes);for(;;){const r=g.next();if(r.done)return r.value;}};
function* distilSteps(bytes){
 const {building=[],building_part=[]}=yield* vectorSteps(bytes,['building','building_part']),out=[];let turn=0;
 for(const [part,list] of [[0,building],[1,building_part]])for(const f of list){if(++turn%200===0)yield;const p=f.properties,ring=f.lines[0];if(f.type!==3||!ring||ring.length<3||p.is_underground)continue;const h=Number(p.height)||0,n=Number(p.num_floors)||0,use=Math.max(0,USES.indexOf(p.subtype??'')),roof=Math.max(0,ROOFS.indexOf(p.roof_shape??'')),low=Number(p.min_height)||0;if(!h&&!n&&!use&&!roof)continue;
  const [x,y]=centroid(ring);if(x<0||y<0||x>=1||y>=1)continue;const s=p['@height_source']??'',from=!h?0:ORIGINS.indexOf(ORIGIN[s]??(/lidar|3DEP|USGS/i.test(s)?'lidar':'survey'));
  out.push([Math.round(x*1e6)/1e6,Math.round(y*1e6)/1e6,Math.round(Math.abs(area(ring))*1e12),Math.round(h*10)/10,n,use,roof,from,part,Math.round(low*10)/10]);}
 return out;
}
// Tiles arrive while someone is walking: read a few milliseconds at a time.
async function gently(g){for(let t=performance.now();;){const r=g.next();if(r.done)return r.value;if(performance.now()-t>4){await new Promise(ok=>setTimeout(ok,0));t=performance.now();}}}
const pack=rows=>new TextEncoder().encode(JSON.stringify(rows)),unpack=b=>JSON.parse(new TextDecoder().decode(b));
export function createMeasured({fetch=globalThis.fetch?.bind(globalThis),cache,timeout=9000}={}){
 const ask=async(url,range)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),timeout);try{const r=await fetch(url,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer',...(range?{headers:{Range:`bytes=${range[0]}-${range[0]+range[1]-1}`}}:{})});
   // A server that ignores the range would send the whole planet: refused before reading a byte.
   if(range?r.status!==206:!r.ok){c.abort();throw Error('HTTP '+r.status);}return new Uint8Array(await r.arrayBuffer());}finally{clearTimeout(t);}};
 let archive=null,dead=0;
 // Releases live about two months: the current one is read from the public catalogue, the one before is the spare.
 const open=()=>archive??=(async()=>{const c=JSON.parse(new TextDecoder().decode(await ask(MEASURED.index))),all=(c.links??[]).filter(l=>l.rel==='child').map(l=>/(\d{4}-\d\d-\d\d\.\d+)\/catalog\.json$/.exec(l.href??'')?.[1]).filter(Boolean).sort().reverse();let last;for(const v of all.slice(0,2)){const a=openArchive((from,n)=>ask(`${MEASURED.host}${v}/buildings.pmtiles`,[from,n]));try{await a.zoom();return a;}catch(e){last=e;}}throw last??Error('no release');})().catch(e=>{archive=null;throw e;});
 return {async tile(x,y){const key=`tall/${ZOOM}/${x}/${y}`,had=await cache?.get(key);if(had)return unpack(had);if(dead>2)return null;
  try{const raw=await (await open()).tile(ZOOM,x,y);const rows=raw.length?await gently(distilSteps(raw)):[];await cache?.set(key,pack(rows));return rows;}catch{dead++;return null;}}};
}
// Rows of one tile to metres. `place(x,y)` turns tile coordinates into metres, `scale` is the side of the tile in metres.
export const toMetres=(rows,place,scale)=>rows.map(([x,y,a,h,floors,use,roof,from,part,low])=>{const [mx,my]=place(x,y);return {x:mx,y:my,size:a*1e-12*scale*scale,h,floors,use:USES[use]??'',roof:ROOFS[roof]??'',from:ORIGINS[from]??'none',part:Boolean(part),low};});
// Writes on each outline of the plan what was measured for the same building. The plan's own height always wins.
export const enrich=(features,records,o)=>{const g=enrichSteps(features,records,o);for(;;){const r=g.next();if(r.done)return r.value;}};
export function* enrichSteps(features,records,{unknown=5}={}){
 if(!records?.length)return {matched:0,raised:0};const ix=grid(records,r=>({x0:r.x,y0:r.y,x1:r.x,y1:r.y}),30);let matched=0,raised=0,n=0;yield;
 for(const f of features){if(++n%50===0)yield;if(f.type!==3||!f.lines[0]||f.lines[0].length<3)continue;const p=f.properties,[x,y]=f.at??=centroid(f.lines[0]),size=f.lines.reduce((a,l,i)=>a+Math.abs(area(l))*(i?-1:1),0),reach=Math.min(12,1.5+Math.sqrt(size)*.12);let best=null,bs=1;
  for(const r of ix.near(x,y,reach)){const d=Math.hypot(r.x-x,r.y-y),k=Math.abs(Math.log(Math.max(r.size,1)/Math.max(size,1))),s=d/reach*.6+k/.5*.4+(r.part?.05:0);if(d>reach||k>.5)continue;if(s<bs){bs=s;best=r;}}
  if(!best)continue;matched++;const q={...p};if(best.use)q.use=best.use;if(best.roof)q.roof=best.roof;if(best.floors)q.floors=best.floors;
  const mine=p.render_height??unknown;if(mine===unknown||mine<=0){if(best.h>1.5&&best.h<830){q.render_height=best.h;q.height_from=best.from;raised++;}else if(best.floors>0&&best.floors<170){q.height_from='floors';raised++;}}
  f.properties=q;}
 return {matched,raised};
}
// Asked for together with the plan; the landing never waits more than `patience` for it once the plan is there.
//  const m=measure.start(tile,[[x,y,wrapped]]); await m.write(features,p)   or, tile by tile: rows=await m.rows() -> Map('x,y' -> rows), then heightSteps(features,'x,y',rows,p)
export const measure=Object.freeze({start(tile,list,{patience=5000}={}){
 const got=new Map(),all=tile?Promise.all(list.map(async([x,y,wrapped=x])=>{const r=await tile(wrapped,y).catch(()=>null);if(r)got.set(x+','+y,r);})):Promise.resolve();
 const rows=async()=>{let t;await Promise.race([all,new Promise(ok=>{t=setTimeout(ok,patience);})]);clearTimeout(t);return got;};
 return {rows,async write(features,p){if(!tile)return {matched:0,raised:0};return enrich(features??[],[...await rows()].flatMap(([k,r])=>placed(k,r,p)));}};
}});
const placed=(key,rows,p)=>{const [x,y]=key.split(',').map(Number),at=(u,v)=>p.metres(longitude(x+u,ZOOM),latitude(y+v,ZOOM));return toMetres(rows,at,at(1,0)[0]-at(0,0)[0]);};
export function* heightSteps(features,key,rows,p){const r=rows?.get(key);return r?.length?yield* enrichSteps(features??[],placed(key,r,p)):null;}
