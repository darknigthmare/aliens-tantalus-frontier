import {buildPlanetTile,planetBuffers} from './planet-surface.mjs';
// Worker jobs only use deterministic procedural planets. Borrowed map views
// stay on the main thread and are never cloned or detached.
self.onmessage=({data:{id,body,t,n}})=>{
 try{
  const tile=buildPlanetTile(body,t,n);
  self.postMessage({id,tile},planetBuffers(tile));
 }catch(e){self.postMessage({id,error:e.message});}
};
