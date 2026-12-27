// V225 — Draws the surfaces of the city away from the main thread, with the very same drawing code. One message per surface.
import {bakeLayer,bakeGround} from './earth-sectors.mjs';
globalThis.document??={createElement:()=>new OffscreenCanvas(8,8)};
// The drawing code only wraps its canvases in textures: a bare holder is enough here.
const T=new Proxy({},{get:(_,k)=>k.endsWith?.('Texture')?class{constructor(image){this.image=image;this.repeat={set(){}};this.offset={set(){}};}}:0});
self.onmessage=async({data:{size,ground,keys}})=>{
 try{for(const key of keys){const [a,b]=bakeLayer(T,key,size);self.postMessage({key,a,b},[a.buffer,b.buffer]);}
  const G=bakeGround(T,ground),out={},give=[];for(const [k,s] of Object.entries(G)){out[k]={};for(const n of ['map','normalMap']){const i=s[n].image,b=await createImageBitmap(i);out[k][n]=b;give.push(b);}}
  self.postMessage({ground:out},give);
 }catch(e){self.postMessage({error:String(e)});}
};
