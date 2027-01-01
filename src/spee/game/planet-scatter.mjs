// Short-range geological and vegetation scatter. The coordinates live in
// the landing tangent frame. Only changed deposit IDs are saved.
import {rng,clearLine} from './site.mjs';
import {planar,at} from './patrol-chart.mjs';
import {localBiome,mineralAt} from './planet-biomes.mjs';
import {SURFACE_VERSION} from './planet-terrain.mjs';

export const SCATTER_CELL=24;
export const SCATTER_RADIUS=4;
const ACTIVE=2;
const materialTable=Object.freeze({
 basalt:[0x474346,0x67625c,0x393435],oxide:[0x7d4230,0x9e5e3a,0x603e33],
 silicate:[0x978777,0x68605a,0xb6a895],frost:[0x83a6b1,0xc1ddd9,0x708796],
 carbon:[0x2d3934,0x615e55,0x474f48],sulfur:[0xb6a458,0x70552a,0xdec067]
});
export const rockColors=materialTable;
export function obstacleBox(p){
 const r=p.radius*.83;
 return {id:p.id,mat:'rock',min:[p.x-r,p.y-.23,p.z-r],max:[p.x+r,p.y+p.height,p.z+r]};
}
export function lineOfSight(chart,p,q,eye=1.46){
 const y0=p.y+eye,y1=q.y+q.height*.65;
 const boxes=chart.site.boxes.filter(b=>b.id!==q.id);
 if(!clearLine({boxes,doors:[]},p,q,{y0,y1}))return false;
 const n=Math.ceil(planar(p,q)/.7);
 for(let i=1;i<n;i++){
  const t=i/n;
  if(chart.ground(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t)>y0+(y1-y0)*t)return false;
 }
 return true;
}
export function createPlanetScatter(land,siteId,geology=null){
 const {profile,body,deck}=land,ice=profile.ice,dry=profile.dry,earth=body.id==='earth';
 const source=SURFACE_VERSION+'|'+body.seed+'|'+siteId;
 const palette=ice?['frost','silicate','basalt']:body.id==='mars'?['oxide','basalt','silicate']:
  ['venus','io'].includes(body.id)?['sulfur','basalt','oxide']:earth?['silicate','carbon','basalt']:['basalt','silicate','oxide'];
 const cells=new Map(),resources=new Map(),queue=[];
 let objects=[],boxes=[],centre='',revision=0,loads=0,retired=0;
 const start=at(deck,-6.35,0,8.9);
 function cell(i,j,publish=true){
  const key=i+','+j,r=rng(source+'|'+key),items=[];
  const eco=geology?.live?rng(source+'|ecology|'+key):null;
  const region=eco?land.sample((i+.5)*SCATTER_CELL,(j+.5)*SCATTER_CELL):null;
  const biota=region?localBiome(body,region.lat,region.lon):null;
  function append(x,z,index,lode=false){
   const radius=lode?.47:.06+Math.pow(r(),3.4)*1.12;
   const height=radius*(.54+r()*.97),orientation=r()*Math.PI*2;
   let mineral=palette[lode?0:Math.floor(r()*palette.length)];
   let vegetation=!dry&&!ice&&(earth||body.breathable)&&!lode&&r()<.32;
   const variant=Math.floor(r()*3);
   let ore=lode||(!vegetation&&radius>.38&&r()>.34);
   if(biota){
    mineral=lode?biota.dominant:mineralAt(biota.proportions,eco());
    vegetation=!lode&&eco()<biota.growth*.64;
    ore=ore&&!vegetation;
   }
   const at=land.sample(x,z);
   if(at.sea)return;
   if(!lode){
    if(land.reserved?.(x,z,radius))return;
    const c=land.local(x,z);
    if(Math.abs(c.x)<6.6+radius&&c.z>-12-radius&&c.z<21+radius||Math.hypot(x-start.x,z-start.z)<2.5)return;
   }
   if(items.some(a=>Math.hypot(a.x-x,a.z-z)<radius+a.radius+.2))return;
   const q={id:key+'/'+index,x,y:at.y,z,radius,orientation,variant,
    height:vegetation?height*2.7:height,kind:vegetation?'shrub':'rock',mineral,ore};
   items.push(q);
   if(ore&&publish)resources.set(q.id,q);
  }
  if(Math.floor(start.x/SCATTER_CELL)===i&&Math.floor(start.z/SCATTER_CELL)===j)append(start.x,start.z,'s',true);
  for(let k=0;k<15;k++)append((i+r())*SCATTER_CELL,(j+r())*SCATTER_CELL,k);
  if(publish){cells.set(key,{i,j,items});loads++;revision++;}
  return items;
 }
 function resolve(id){
  const q=resources.get(id);if(q)return q;
  const key=/^(-?\d{1,4}),(-?\d{1,4})\/(?:s|\d{1,2})$/.exec(id);
  if(!key)return null;
  return cell(Number(key[1]),Number(key[2]),false).find(a=>a.ore&&a.id===id)??null;
 }
 function rebuild(i,j){
  if(i===undefined)[i,j]=centre.split(',').map(Number);
  boxes=Array.from(cells.values()).filter(c=>Math.max(Math.abs(c.i-i),Math.abs(c.j-j))<=ACTIVE)
   .flatMap(c=>c.items.filter(a=>a.radius>.30&&a.kind==='rock'&&!geology?.removed(a.id)).map(obstacleBox));
  revision++;
 }
 function update(p){
  const i=Math.floor(p.x/SCATTER_CELL),j=Math.floor(p.z/SCATTER_CELL),key=i+','+j;
  if(centre!==key){
   centre=key;queue.length=0;
   for(const [id,c] of cells)if(Math.max(Math.abs(c.i-i),Math.abs(c.j-j))>SCATTER_RADIUS){
    for(const a of c.items)resources.delete(a.id);
    cells.delete(id);retired++;
   }
   for(let z=j-SCATTER_RADIUS;z<=j+SCATTER_RADIUS;z++)for(let x=i-SCATTER_RADIUS;x<=i+SCATTER_RADIUS;x++){
    if(cells.has(x+','+z))continue;
    const ring=Math.max(Math.abs(x-i),Math.abs(z-j));
    if(ring<=ACTIVE)cell(x,z);else queue.push({x,z,ring});
   }
   queue.sort((a,b)=>a.ring-b.ring||a.z-b.z||a.x-b.x);
   rebuild(i,j);
  }else if(!queue.length)return;
  for(let k=0;k<2&&queue.length;k++){const a=queue.shift();cell(a.x,a.z);}
  objects=Array.from(cells.values()).flatMap(c=>c.items);
 }
 function visibleDeposits(p,chart,used,range=16){
  const reports=[];
  for(const a of resources.values()){
   if(used.has(a.id)||Math.abs(a.x-p.x)>range||Math.abs(a.z-p.z)>range)continue;
   const distance=planar(a,p);
   if(distance<=range&&lineOfSight(chart,p,a,p.crouch?.79:1.47))reports.push({a,distance});
  }
  return reports.sort((a,b)=>a.distance-b.distance);
 }
 const stats=()=>({cells:cells.size,loads,retired,pending:queue.length,revision,objects:objects.length});
 function dispose(){cells.clear();resources.clear();objects=[];boxes=[];queue.length=0;}
 return {update,visibleDeposits,resources,stats,dispose,resolve,rebuild,get objects(){return objects;},get boxes(){return boxes;},get revision(){return revision;}};
}
