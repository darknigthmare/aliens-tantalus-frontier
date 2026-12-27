// V224 — Where the real Earth comes from: OpenStreetMap vector tiles served by OpenFreeMap, and the open Terrarium relief.
// Nothing is fetched before the player lands. Requests carry a tile number only: no account, no cookie, no referrer, no device position.
import {vector,terrarium,column,row} from './tiles.mjs';
import {projection,join} from './shapes.mjs';
import {MEASURED,createMeasured,measure} from './measured.mjs';

export const SOURCES=Object.freeze({
 map:Object.freeze({index:'https://tiles.openfreemap.org/planet',label:'© OpenStreetMap · OpenMapTiles · OpenFreeMap',licence:'ODbL 1.0',page:'https://www.openstreetmap.org/copyright'}),
 relief:Object.freeze({tile:'https://s3.amazonaws.com/elevation-tiles-prod/terrarium',label:'Terrarium — Mapzen, AWS Open Data',licence:'open data, per survey',page:'https://github.com/tilezen/joerd/blob/master/docs/attribution.md'})
});
export const ATTRIBUTION=`${SOURCES.map.label} · ${MEASURED.label} · ${SOURCES.relief.label}`;
export const CACHE='uscm.spee.earth',KEEP=260,ZOOM=14,FAR_ZOOM=10;
export const LAYERS=Object.freeze(['building','transportation','transportation_name','water','waterway','landcover','landuse','park','place']);
export class EarthOffline extends Error{constructor(why){super(why);this.name='EarthOffline';}}

// Raw tiles kept on the device, oldest dropped first. Without IndexedDB the game simply asks again.
export function openTileCache(idb=globalThis.indexedDB,keep=KEEP){
 const ready=!idb?Promise.resolve(null):new Promise(ok=>{try{const q=idb.open(CACHE,1);q.onupgradeneeded=()=>q.result.createObjectStore('tiles').createIndex('at','at');q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>ok(null);}catch{ok(null);}});
 const ask=(mode,fn)=>ready.then(db=>db?new Promise(ok=>{try{const q=fn(db.transaction('tiles',mode).objectStore('tiles'));q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(undefined);}catch{ok(undefined);}}):undefined);
 return {
  async get(key){return (await ask('readonly',s=>s.get(key)))?.data;},
  async set(key,data){await ask('readwrite',s=>s.put({data,at:Date.now()},key));},
  async trim(){const n=(await ask('readonly',s=>s.count()))??0;if(n<=keep)return 0;const db=await ready;return new Promise(ok=>{let left=n-keep;const q=db.transaction('tiles','readwrite').objectStore('tiles').index('at').openCursor();q.onsuccess=()=>{const c=q.result;if(!c||left--<=0)return ok(n-keep);c.delete();c.continue();};q.onerror=()=>ok(0);});}
 };
}
export function createTileLoader({fetch=globalThis.fetch?.bind(globalThis),cache=openTileCache(),timeout=15000,heights=false}={}){
 let template=null;const words=new TextDecoder();
 async function pull(url){
  let last;for(let n=0;n<2;n++){const c=new AbortController(),t=setTimeout(()=>c.abort(),timeout);
   try{const r=await fetch(url,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if([204,403,404].includes(r.status))return new Uint8Array(0);if(!r.ok)throw Error('HTTP '+r.status);return new Uint8Array(await r.arrayBuffer());}catch(e){last=e;}finally{clearTimeout(t);}}
  throw new EarthOffline(String(last?.message??last));
 }
 async function index(){if(template)return template;let raw=null;try{raw=await pull(SOURCES.map.index);if(raw.length)await cache.set('index',raw);}catch(e){raw=await cache.get('index');if(!raw)throw e;}
  const url=JSON.parse(words.decode(raw)).tiles?.[0];if(!/^https:\/\/tiles\.openfreemap\.org\//.test(url??''))throw new EarthOffline('index');return template=url;}
 return {
  async tile(kind,z,x,y){const key=`${kind}/${z}/${x}/${y}`,had=await cache.get(key);if(had)return had;
   const data=await pull(kind==='map'?(await index()).replace('{z}',z).replace('{x}',x).replace('{y}',y):`${SOURCES.relief.tile}/${z}/${x}/${y}.png`);await cache.set(key,data);return data;},
  tall:heights?createMeasured({fetch,cache}).tile:null,
  trim:()=>cache.trim()
 };
}
async function each(list,limit,work){let next=0;await Promise.all(Array.from({length:Math.min(limit,list.length)},async()=>{while(next<list.length)await work(list[next++]);}));}
// Every tile touched by a square of the given half side, nearest first, never more than `most`.
export function covering(lat,lon,radius,zoom,most=16){
 const p=projection(lat,lon),n=2**zoom,[la1,lo0]=p.degrees(-radius,-radius),[la0,lo1]=p.degrees(radius,radius),cx=column(lon,zoom),cy=row(lat,zoom),out=[];
 for(let y=Math.max(0,Math.floor(row(la1,zoom)));y<=Math.min(n-1,Math.floor(row(la0,zoom)));y++)for(let x=Math.floor(column(lo0,zoom));x<=Math.floor(column(lo1,zoom));x++)out.push([x,y]);
 return out.sort((a,b)=>Math.hypot(a[0]+.5-cx,a[1]+.5-cy)-Math.hypot(b[0]+.5-cx,b[1]+.5-cy)).slice(0,most);
}
const wrapX=(x,z)=>{const n=2**z;return (x%n+n)%n;};
// Metres above sea level at any point, read between the four nearest samples.
export function reliefSampler(tiles,zoom,p){
 const at=(x,y)=>{const t=tiles.get(Math.floor(x/256)+','+Math.floor(y/256));return t?t.metres[(y%256+256)%256*256+(x%256+256)%256]:NaN;};
 return (e,s)=>{const [lat,lon]=p.degrees(e,s),px=column(lon,zoom)*256-.5,py=row(lat,zoom)*256-.5,x=Math.floor(px),y=Math.floor(py),u=px-x,v=py-y,q=[at(x,y),at(x+1,y),at(x,y+1),at(x+1,y+1)],ok=q.find(Number.isFinite);if(ok===undefined)return NaN;const [a,b,c,d]=q.map(k=>Number.isFinite(k)?k:ok);return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;};
}
// Outlines of all tiles, sewn back together, in metres from the landing point (x east, y south).
export function gather(decoded,p,zoom=ZOOM){
 const n=2**zoom,tiles=[...decoded.keys()].map(k=>k.split(',').map(Number)),out={};
 const metres=l=>l.map(([x,y])=>p.metres(x/n*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI));
 for(const name of LAYERS){const pieces=[],points=[];
  for(const [k,layers] of decoded){const [tx,ty]=k.split(',').map(Number);for(const f of layers[name]??[]){const lines=f.lines.map(l=>l.map(([x,y])=>[x+tx,y+ty]));if(f.type===1)points.push({properties:f.properties,lines:lines.map(metres)});else pieces.push({tile:[tx,ty],key:`${f.type}|${f.id??''}|${JSON.stringify(f.properties)}`,properties:f.properties,type:f.type,lines});}}
  out[name]=[...points,...join(pieces,tiles).map(q=>({properties:q.properties,type:q.type,lines:q.lines.map(metres)}))];}
 return out;
}
export async function loadEarth({lat,lon},{loader=createTileLoader({heights:true}),radius=1700,far=21000,onStep=()=>{}}={}){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>84)throw new EarthOffline('place');
 const p=projection(lat,lon),near=covering(lat,lon,radius,ZOOM),wide=covering(lat,lon,far,FAR_ZOOM,20),total=near.length*2+wide.length;let done=0;const decoded=new Map(),fine=new Map(),broad=new Map(),tick=()=>onStep(++done/total);
 const jobs=[...near.flatMap(([x,y])=>[['map',ZOOM,x,y],['relief',ZOOM,x,y]]),...wide.map(([x,y])=>['relief',FAR_ZOOM,x,y])];
 const tall=measure.start(loader.tall,near.map(([x,y])=>[x,y,wrapX(x,ZOOM)]));
 await each(jobs,6,async([kind,z,x,y])=>{
  // The far mountains are scenery: without them the place still stands.
  let b;try{b=await loader.tile(kind,z,wrapX(x,z),y);}catch(e){if(z===FAR_ZOOM){tick();return;}throw e;}
  if(kind==='map')decoded.set(x+','+y,b.length?vector(b,LAYERS):{});else if(b.length)(z===ZOOM?fine:broad).set(x+','+y,await terrarium(b));tick();});
 loader.trim?.();
 const a=reliefSampler(fine,ZOOM,p),b=reliefSampler(broad,FAR_ZOOM,p);
 const layers=gather(decoded,p);await tall.write(layers.building,p);
 return {lat,lon,projection:p,layers,relief:(e,s)=>{const h=a(e,s);return Number.isFinite(h)?h:b(e,s);},far:(e,s)=>{const h=b(e,s);return Number.isFinite(h)?h:a(e,s);},wide:broad.size>0};
}
