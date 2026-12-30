// What a building measures when nobody wrote it on the map. An estimate, flagged `known:false` on the building.
// V225: a small model of footprint, crowding, use and tradition, then corrected by the measured neighbours that resemble it.
// Weights fitted on public heights of twenty-odd cities; error measured on others (docs/spee/SPEE_USCM_V225_HOUSE.md).
import {grid} from './shapes.mjs';

import * as M from './heights-fit.mjs';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export function heightGuess(list,o){const g=guessSteps(list,o);for(;;){const q=g.next();if(q.done)return q.value;}}
// The same in small steps, for a tile read while someone walks.
export function* guessSteps(list,{region,urban}){
 const ix=grid(list,b=>b.box,40),mids=new Map();yield;for(const b of list){const k=Math.floor(b.x/40)+','+Math.floor(b.z/40);mids.has(k)?mids.get(k).push(b):mids.set(k,[b]);}
 // Crowding of the block: built share, how many walls are shared, the usual size of a house here.
 const block=new Map(),around=b=>{const i=Math.floor(b.x/40),j=Math.floor(b.z/40),k=i+','+j;if(!block.has(k)){const n=[];for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)n.push(...mids.get((i+u)+','+(j+v))??[]);const s=n.map(q=>q.size).sort((a,c)=>a-c);block.set(k,{share:Math.min(.8,s.reduce((a,c)=>a+c,0)/14400),usual:s.length?(s[s.length>>1]+s[s.length-1>>1])/2:b.size});}return block.get(k);};
 const touching=b=>{let n=0;for(const q of ix.near(b.x,b.z,Math.max(b.box.x1-b.box.x0,b.box.y1-b.box.y0)/2+1)){if(q!==b&&q.box.x0<b.box.x1+1&&q.box.x1>b.box.x0-1&&q.box.y0<b.box.y1+1&&q.box.y1>b.box.y0-1&&++n>3)break;}return n/4;};
 const plain=b=>{const s=Math.log(Math.max(b.size,6))-5,{share,usual}=around(b),t=touching(b),f=[1,s,Math.max(s-1.5,0),Math.min(s+1.3,0),share,share*s,t,t*s,Math.log(usual)-5,urban,urban*s];let v=M.REGION[region]??0;for(let i=0;i<f.length;i++)v+=f[i]*M.SHAPE[i];return v+(M.USE[b.tags?.use]??0);};
 yield;const sure=[];let turn=0;for(const b of list)if(b.known&&!b.low&&b.size>12){sure.push({x:b.x,z:b.z,s:Math.log(b.size),gap:Math.log(clamp(b.h,2,150))-plain(b)});if(++turn%80===0)yield;}yield;
 const gaps=sure.map(q=>q.gap).sort((a,c)=>a-c),town=gaps.length?clamp(gaps[gaps.length>>1],-1,1)*gaps.length/(gaps.length+25):0,near=grid(sure,q=>({x0:q.x,y0:q.z,x1:q.x,y1:q.z}),35);
 // A small thing on its own in a built-up place is a kiosk or a pavilion, not a sliver of apartment block.
 const alone=b=>b.size<180&&urban>.12&&![...ix.near(b.x,b.z,20)].some(q=>q!==b&&q.box.x0<b.box.x1+4&&q.box.x1>b.box.x0-4&&q.box.y0<b.box.y1+4&&q.box.y1>b.box.y0-4);
 return (b,k)=>{
  // Floors somebody counted, or a height a model read on a picture, are worth more than a guess by shape.
  if(b.tags?.height_from==='image'&&b.tags.render_height>1.5)return b.tags.render_height;if(b.tags?.floors>0)return b.tags.floors*M.STOREY+.6;
  if(b.size<30)return 2.6+k;if(alone(b))return 3.4+k*.8;
  const s=Math.log(b.size),v=[];for(const q of near.near(b.x,b.z,105)){const d=Math.hypot(q.x-b.x,q.z-b.z);if(d<105)v.push([q.gap-town,Math.exp(-d/25-1.4*Math.abs(q.s-s))]);}v.push([0,.02]);v.sort((a,c)=>a[0]-c[0]);
  let half=v.reduce((a,c)=>a+c[1],0)/2,mid=0;for(const [g,w] of v){half-=w;if(half<=0){mid=g;break;}}
  return clamp(Math.exp(plain(b)+town+mid)*(.95+k*.1),2.6,150);};
}
