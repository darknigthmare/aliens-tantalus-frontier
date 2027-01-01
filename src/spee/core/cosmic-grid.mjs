// Two scales of addressing. A 48-bit stellar address is local to a galaxy.
// LY coordinates are for interstellar baselines only. Always keep local craft
// offsets in the system frame, never as metres added to a cosmological float.
import {LIGHT_YEAR} from './spatial.mjs';
export const CELL_LY=8,HALF_CELLS=32768,SECTOR_LY=4194304;
export const LOCAL='MW',UNIVERSE_RADIUS_LY=46_500_000_000;
export const PARSEC_M=3.085677581491367e16;
const R=Math.PI/180,EPS=23.4392911*R,TAU=Math.PI*2;
const frozen=Object.freeze,validCell=c=>Array.isArray(c)&&c.length===3&&c.every(v=>Number.isInteger(v)&&v>=-HALF_CELLS&&v<HALF_CELLS);
const point=(ra,dec,d)=>{
 const x=d*Math.cos(dec*R)*Math.cos(ra*R),y=d*Math.cos(dec*R)*Math.sin(ra*R),z=d*Math.sin(dec*R);
 return [y*Math.cos(EPS)+z*Math.sin(EPS),z*Math.cos(EPS)-y*Math.sin(EPS),x];
};
// Approximate J2000 centre directions and rounded distances. Galaxies are
// landmarks, not measured catalogues of their stellar populations.
export const LANDMARKS=frozen([
 [LOCAL,'Voie lactée','Milky Way',0,0,0],
 ['LMC','Grand Nuage de Magellan','Large Magellanic Cloud',80.9,-69.756,163000],
 ['SMC','Petit Nuage de Magellan','Small Magellanic Cloud',13.18,-72.83,203700],
 ['M31','Andromède','Andromeda',10.6847,41.269,2537000],
 ['M33','Galaxie du Triangle','Triangulum Galaxy',23.462,30.66,2730000],
 ['M81','Galaxie de Bode','Bode Galaxy',148.889,69.065,11800000],
 ['M82','Galaxie du Cigare','Cigar Galaxy',148.969,69.68,12000000],
 ['M51','Galaxie du Tourbillon','Whirlpool Galaxy',202.47,47.195,23160000],
 ['M87','Vierge A','Virgo A',187.706,12.391,53500000]
].map(([id,fr,en,ra,dec,distanceLy])=>frozen({id,fr,en,origin:frozen(point(ra,dec,distanceLy)),distanceLy,authored:true})));
const localMap=new Map(LANDMARKS.map(row=>[row.id,row]));
const check=(v,why)=>{if(!v)throw Error('Invalid '+why);};
export function skyHash(s){
 let h=0x65fe31;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x45d9f3b);}
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^h>>>16)>>>0;
}
export function randomSky(id){
 let v=skyHash(String(id))||193;
 return ()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)/4294967296;};
}
export function sectorAt(cell){
 check(validCell(cell),'galaxy cell');
 if(cell.every(x=>x===0))return localMap.get(LOCAL);
 const id=cell.join(','),r=randomSky('cohort-1/'+id);
 const origin=cell.map(n=>(n+.46*(r()-.5))*SECTOR_LY);
 const distanceLy=Math.hypot(...origin);
 check(distanceLy+Math.sqrt(3)*HALF_CELLS*CELL_LY<=UNIVERSE_RADIUS_LY,'observable volume');
 return {id,fr:'Secteur '+id,en:'Sector '+id,origin,distanceLy,authored:false};
}
export function sectorOf(id){
 if(localMap.has(id))return localMap.get(id);
 check(typeof id==='string'&&/^-?\d{1,5},-?\d{1,5},-?\d{1,5}$/.test(id),'galaxy');
 return sectorAt(id.split(',').map(Number));
}
export function addressOf(cell,sector=LOCAL){
 check(validCell(cell),'stellar cell');
 const name=sectorOf(sector).id;
 return (name===LOCAL?'':name+'/')+cell.map(i=>(i+HALF_CELLS).toString(16).padStart(4,'0').toUpperCase()).join('-');
}
export function parseAddress(id){
 check(typeof id==='string'&&id.length<=55,'stellar address');
 const code=id.trim().toUpperCase().split('/');
 check(code.length<=2,'sector syntax');
 const sector=sectorOf(code.length===2?code[0]:LOCAL),fields=code.at(-1);
 check(/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(fields),'stellar address');
 const cell=fields.split('-').map(x=>parseInt(x,16)-HALF_CELLS);
 return {sector,cell,id:addressOf(cell,sector.id)};
}
export function randomAddress(seed,{cosmic=false,sector=LOCAL}={}){
 const r=randomSky('route/'+String(seed));
 const cell=Array.from({length:3},()=>Math.floor(r()*65536)-HALF_CELLS);
 if(cosmic){
  const max=(UNIVERSE_RADIUS_LY-2*SECTOR_LY)/SECTOR_LY,u=2*r()-1,a=TAU*r(),b=Math.sqrt(1-u*u),d=max*Math.cbrt(r());
  sector=sectorAt([Math.sin(a)*b,u,Math.cos(a)*b].map(v=>Math.round(v*d))).id;
 }
 return addressOf(cell,sector);
}
export function sectorSeed(seed,sector){
 check(Number.isSafeInteger(seed),'stellar seed');
 return sector===LOCAL?seed:skyHash('spee-sector-v1/'+seed+'/'+sector);
}
export function galacticOffset(seed,cell){
 check(validCell(cell),'stellar coordinates');
 const gen=randomSky(seed+'|'+cell.join('|'));
 return cell.map(n=>(n+.4*(gen()-.5))*CELL_LY);
}
export function localLy(position,offsetM=[0,0,0]){
 return position.map((x,i)=>x+offsetM[i]/LIGHT_YEAR);
}
export const vectorLy=(from,to)=>from.sector===to.sector?
 to.localLy.map((x,i)=>x-from.localLy[i]):to.positionLy.map((x,i)=>x-from.positionLy[i]);
export const distanceLy=(from,to)=>Math.hypot(...vectorLy(from,to));

// Multi-scale representatives form a nested hierarchy. When a block splits,
// one of the children contains the same star, so that a selected contact does
// not slide around while approaching it or opening a finer chart.
export function representative(seed,base,stride){
 check(validCell(base)&&Number.isSafeInteger(stride)&&stride>=1&&stride<=65536&&
  Number.isInteger(Math.log2(stride))&&base.every(x=>(x+HALF_CELLS)%stride===0),'stellar block');
 const cell=[...base];
 for(let m=stride;m>1;m/=2){
  let bits=seed^Math.imul(m,0x7f4a7c15);
  bits^=Math.imul(cell[0],0x57e8e4d7)^Math.imul(cell[1],0x495a51ab)^Math.imul(cell[2],0x810b093d);
  bits^=bits>>>16;bits=Math.imul(bits,0x45d9f3b);bits^=bits>>>16;
  for(let i=0;i<3;i++)cell[i]+=(bits>>i&1)*m/2;
 }
 return cell;
}
export function* starBlockStream(seed,center,quality=1){
 check(Number.isSafeInteger(seed)&&Array.isArray(center)&&center.length===3&&center.every(Number.isFinite),'stellar window');
 const radius=[2,3,4][quality]??3;
 const steps=[1,4,16,64,256,1024,4096,16384],seen=new Set();
 const levelCenter=center.map(n=>Math.floor(n/CELL_LY+.5));
 for(let k=0;k<steps.length;k++){
  const stride=steps[k];
  const anchor=levelCenter.map(n=>Math.floor(n/stride)*stride);
  const a=anchor.map(n=>Math.max(-HALF_CELLS,n-stride*radius)),b=anchor.map(n=>Math.min(HALF_CELLS-1,n+stride*radius));
  for(let x=a[0];x<=b[0];x+=stride)for(let y=a[1];y<=b[1];y+=stride)for(let z=a[2];z<=b[2];z+=stride){
   const cell=stride===1?[x,y,z]:representative(seed,[x,y,z],stride);
   // All 48 bits are representable exactly by a JavaScript number.
   const packed=((cell[0]+HALF_CELLS)*65536+cell[1]+HALF_CELLS)*65536+cell[2]+HALF_CELLS;
   if(seen.has(packed))continue;seen.add(packed);yield {cell,level:k};
  }
 }
}
export const starBlocks=(...args)=>Array.from(starBlockStream(...args));
