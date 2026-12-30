// V225 — Reads one tile out of a very large PMTiles (version 3) archive with partial requests: header, directory pages, then the tile alone.
// `pull(from,length)` returns the bytes asked for; it owns the network, the cache and the address.
export async function inflate(bytes){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
// Rank of a tile along the Hilbert curve that orders the archive.
export function tileRank(z,x,y){let d=(4**z-1)/3;for(let s=2**(z-1);s>=1;s/=2){const rx=(x&s)>0?1:0,ry=(y&s)>0?1:0;d+=s*s*((3*rx)^ry);if(!ry){if(rx){x=s-1-(x&(s-1));y=s-1-(y&(s-1));}else{x&=s-1;y&=s-1;}[x,y]=[y,x];}else{x&=s-1;y&=s-1;}}return d;}
export function readHeader(b){
 if(b.length<127||String.fromCharCode(...b.subarray(0,7))!=='PMTiles'||b[7]!==3)throw new TypeError('Unreadable tile archive');
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength),u=at=>v.getUint32(at,true)+v.getUint32(at+4,true)*2**32;
 return {root:[u(8),u(16)],leaves:u(40),tiles:u(56),packed:b[97]===2,zipped:b[98]===2,minZoom:b[100],maxZoom:b[101]};
}
export function readDirectory(b){
 let at=0;const next=()=>{let v=0,k=1,c;do{if(at>=b.length)throw new RangeError('Truncated directory');c=b[at++];v+=(c&127)*k;k*=128;}while(c>127);return v;};
 const n=next(),id=new Float64Array(n),run=new Float64Array(n),size=new Float64Array(n),from=new Float64Array(n);let last=0;
 for(let i=0;i<n;i++)id[i]=last+=next();for(let i=0;i<n;i++)run[i]=next();for(let i=0;i<n;i++)size[i]=next();for(let i=0;i<n;i++){const v=next();from[i]=v||!i?v-1:from[i-1]+size[i-1];}
 return {find(rank){let a=0,z=n-1;while(a<=z){const m=(a+z)>>1;if(id[m]<=rank)a=m+1;else z=m-1;}if(z<0)return null;return run[z]===0?{page:true,from:from[z],size:size[z]}:rank<id[z]+run[z]?{page:false,from:from[z],size:size[z]}:null;}};
}
export function openArchive(pull,{most=3e6}={}){
 let head=null;const pages=new Map();
 const page=(from,size,packed)=>{const k=from+':'+size;if(!pages.has(k)){const p=pull(from,size).then(async b=>readDirectory(packed?await inflate(b):b));p.catch(()=>pages.delete(k));pages.set(k,p);}return pages.get(k);};
 const start=()=>head??=pull(0,16384).then(async b=>{const h=readHeader(b),[o,n]=h.root,raw=o+n<=b.length?b.subarray(o,o+n):await pull(o,n);return {...h,dir:readDirectory(h.packed?await inflate(raw):raw)};}).catch(e=>{head=null;throw e;});
 return {
  async zoom(){return (await start()).maxZoom;},
  // Bytes of a tile, already unpacked; empty when the archive holds nothing there.
  async tile(z,x,y){const h=await start(),rank=tileRank(z,x,y);let dir=h.dir;for(let depth=0;depth<4;depth++){const e=dir.find(rank);if(!e)return new Uint8Array(0);if(!e.page){if(e.size>most)throw new RangeError('Tile too heavy');const b=await pull(h.tiles+e.from,e.size);return h.zipped?inflate(b):b;}dir=await page(h.leaves+e.from,e.size,h.packed);}return new Uint8Array(0);}
 };
}
