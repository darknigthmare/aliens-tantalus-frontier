import {bakeMicrostructure} from './microstructure.mjs';

self.onmessage=({data:{profile,size}})=>{
 const layers=bakeMicrostructure(profile,size);
 self.postMessage(layers,[layers.normal.buffer,layers.orm.buffer]);
};
