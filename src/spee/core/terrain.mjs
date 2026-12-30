// Deterministic spherical terrain foundation. No renderer dependency.
export const TERRAIN_VERSION='alien-terrain-v1';
const faces=['px','nx','py','ny','pz','nz'];
export function direction(face,u,v){
 if(!faces.includes(face)||![u,v].every(Number.isFinite)||Math.abs(u)>1||Math.abs(v)>1)throw Error('Invalid cube coordinates');
 const p={px:[1,v,-u],nx:[-1,v,u],py:[u,1,-v],ny:[u,-1,v],pz:[u,v,1],nz:[-u,v,-1]}[face];const n=Math.hypot(...p);return p.map(x=>x/n);
}
function hash(seed,x,y,z){let h=seed|0;for(const n of [x,y,z])h=Math.imul(h^n,0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295;}
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
function noise(seed,x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=smooth(x-a),v=smooth(y-b),w=smooth(z-c);const layer=k=>mix(mix(hash(seed,a,b,k),hash(seed,a+1,b,k),u),mix(hash(seed,a,b+1,k),hash(seed,a+1,b+1,k),u),v);return mix(layer(c),layer(c+1),w);}
export function sampleTerrain(seed,d,amplitude=4000){
 if(!Number.isSafeInteger(seed)||!Array.isArray(d)||d.length!==3||!d.every(Number.isFinite)||Math.abs(Math.hypot(...d)-1)>1e-8||!Number.isFinite(amplitude)||amplitude<0)throw Error('Invalid terrain sample');
 let h=0,weight=0;for(let i=0;i<6;i++){const f=3*2**i,a=.5**i;h+=(noise(seed+i,...d.map(x=>x*f))*2-1)*a;weight+=a;}
 const elevationM=h/weight*amplitude;
 const moisture=noise(seed+71,...d.map(x=>x*5));
 const temperature=1-Math.abs(d[2]);
 const biome=elevationM<0?'ocean':temperature<.2?'ice':elevationM>amplitude*.45?'mountain':moisture<.3?'desert':moisture>.65?'forest':'plain';
 return {elevationM,moisture,temperature,biome};
}
export function tile(face,level,x,y){
 if(!faces.includes(face)||!Number.isInteger(level)||level<0||level>24||![x,y].every(n=>Number.isInteger(n)&&n>=0&&n<2**level))throw Error('Invalid tile');
 return {face,level,x,y,id:face+':'+level+':'+x+':'+y};
}
export function children(t){t=tile(t.face,t.level,t.x,t.y);return [0,1,2,3].map(i=>tile(t.face,t.level+1,t.x*2+i%2,t.y*2+Math.floor(i/2)));}
export function meshTile(seed,t,radius,resolution=16,amplitude=4000){
 t=tile(t.face,t.level,t.x,t.y);if(!Number.isFinite(radius)||radius<=amplitude||!Number.isInteger(resolution)||resolution<2||resolution>128)throw Error('Invalid mesh');
 const positions=new Float64Array((resolution+1)**2*3),indices=new Uint32Array(resolution**2*6);let p=0,k=0;const n=2**t.level;
 for(let j=0;j<=resolution;j++)for(let i=0;i<=resolution;i++){const d=direction(t.face,2*(t.x+i/resolution)/n-1,2*(t.y+j/resolution)/n-1);const r=radius+sampleTerrain(seed,d,amplitude).elevationM;for(const v of d)positions[p++]=v*r;}
 for(let j=0;j<resolution;j++)for(let i=0;i<resolution;i++){const a=j*(resolution+1)+i,b=a+1,c=a+resolution+1,d=c+1;indices.set([a,b,c,b,d,c],k);k+=6;}
 return {id:t.id,positions,indices};
}
