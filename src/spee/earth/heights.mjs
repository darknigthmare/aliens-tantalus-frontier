// What a building measures when nobody wrote it on the map. An estimate, flagged `known:false` on the building.
import {grid} from './shapes.mjs';
export function heightGuess(list,{region,urban,luck}){
 const sure=grid(list.filter(b=>b.known&&!b.low&&b.size>25),b=>({x0:b.x,y0:b.z,x1:b.x,y1:b.z}),60);
 // A small thing on its own in a built-up place is a kiosk or a pavilion, not a sliver of apartment block.
 const boxes=grid(list,b=>b.box,40),alone=b=>b.size<180&&urban>.12&&![...boxes.near(b.x,b.z,20)].some(q=>q!==b&&q.box.x0<b.box.x1+4&&q.box.x1>b.box.x0-4&&q.box.y0<b.box.y1+4&&q.box.y1>b.box.y0-4);
 return (b,k)=>{const n=[...sure.near(b.x,b.z,110)].map(q=>q.h).sort((p,q)=>p-q);return b.size<30?2.6+k:alone(b)?3.4+k*.8:n.length>2?n[n.length>>1]*(.85+k*.3):b.size>1400?7+k*3:region==='alpine'||urban<.35?5.6+Math.floor(k*3)*2.7:9+Math.floor(k*4)*3;};
}
