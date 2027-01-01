// Short-range geological and vegetation scatter. The coordinates live in
// the landing tangent frame. Only changed deposit IDs are saved.
import {rng,clearLine} from './site.mjs';
import {planar,at} from './patrol-chart.mjs';
import {localBiome,mineralAt} from './planet-biomes.mjs';
import {SURFACE_VERSION} from './planet-terrain.mjs';
import {cellKey,createSurfaceCells} from './planet-cells.mjs';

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
 const atlas=createSurfaceCells(land,SCATTER_CELL,SCATTER_RADIUS);
 let objects=[],boxes=[],centre='',revision=0,loads=0,retired=0,basis=land.current;
 const start=at(deck,-6.35,0,8.9);
 function cell({i,j,face='',ring=0},publish=true){
  const key=cellKey(i,j,face),r=rng(source+'|'+key),items=[],metric=[];
  const eco=geology?.live?rng(source+'|ecology|'+key):null;
  const region=!eco?null:face?atlas.world(i,j,face,.5,.5):land.home.sample((i+.5)*SCATTER_CELL,(j+.5)*SCATTER_CELL);
  const biota=region?localBiome(body,region.lat,region.lon):null;
  function append(x,z,index,lode=false,geodetic=null){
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
   const at=geodetic??land.home.sample(x,z);
   if(at.sea||geodetic&&atlas.legacy(at))return;
   const projected=geodetic||land.away;
   const live=!projected||land.current.contains(at,1400);
   if(geodetic){
    if(metric.some(a=>Math.hypot(a.x-x,a.z-z)<radius+a.radius+.2))return;
    metric.push({x,z,radius});
    if(live){
     const p=land.current.project(at);
     if(land.reserved?.(p.x,p.z,radius))return;
    }
   }else if(!lode){
    if(land.homeReserved?.(x,z,radius)??land.reserved?.(x,z,radius))return;
    const c=land.local(x,z);
    if(Math.abs(c.x)<6.6+radius&&c.z>-12-radius&&c.z<21+radius||Math.hypot(x-start.x,z-start.z)<2.5)return;
   }
   if(!geodetic&&items.some(a=>Math.hypot(a.x-x,a.z-z)<radius+a.radius+.2))return;
   const q={id:key+'/'+index,x,y:at.y,z,radius,orientation,variant,
    height:vegetation?height*2.7:height,kind:vegetation?'shrub':'rock',mineral,ore};
   if(projected){q.geo=at;q.offWindow=!live;}
   items.push(q);

  }
  if(face){
   const count=atlas.count(i,j,face);
   for(let k=0;k<count;k++){
    const u=r(),v=r();append(u*SCATTER_CELL,v*SCATTER_CELL,k,false,atlas.world(i,j,face,u,v));
   }
  }else{
   if(Math.floor(start.x/SCATTER_CELL)===i&&Math.floor(start.z/SCATTER_CELL)===j)append(start.x,start.z,'s',true);
   for(let k=0;k<15;k++)append((i+r())*SCATTER_CELL,(j+r())*SCATTER_CELL,k);
  }
  // Filter after seeding every neighbouring stone. A service approach
  // never rerolls the resources along its margins.
  const path=land.track;
  if(path)for(let k=items.length-1;k>=0;k--){
   const a=items[k];
   if(!a.id.endsWith('/s')&&path.clear(a.geo??land.home.sample(a.x,a.z),a.radius))items.splice(k,1);
  }
  for(const a of items){
   if(a.ore&&publish)resources.set(a.id,a);
   if(!a.geo)continue;
   if(a.offWindow){a.y=-24000;continue;}
   Object.assign(a,land.current.project(a.geo));
  }
  if(publish){cells.set(key,{i,j,face,items,ring});loads++;revision++;}
  return items;
 }
 function resolve(id){
  const q=resources.get(id);if(q)return q;
  const key=atlas.decode(id);
  if(!key)return null;
  return cell(key,false).find(a=>a.ore&&a.id===id)??null;
 }
 function rebuild(){
  boxes=Array.from(cells.values()).filter(c=>c.ring<=ACTIVE)
   .flatMap(c=>c.items.filter(a=>a.radius>.30&&a.kind==='rock'&&!a.offWindow&&!geology?.removed(a.id)).map(obstacleBox));
  revision++;
 }
 function update(p){
  const region=atlas.address(p),key=region.id;
  if(centre!==key||basis!==land.current){
   const rows=atlas.window(region),retain=new Map(rows.map(a=>[a.key,a]));
   centre=key;queue.length=0;
   for(const [id,c] of cells){
    const row=retain.get(id);
    if(row&&basis===land.current){c.ring=row.ring;continue;}
    for(const a of c.items)resources.delete(a.id);
    cells.delete(id);retired++;
   }
   basis=land.current;
   for(const row of rows){
    if(cells.has(row.key))continue;
    if(row.ring<=ACTIVE)cell(row);else queue.push(row);
   }
   rebuild();
  }else if(!queue.length)return;
  for(let k=0;k<2&&queue.length;k++)cell(queue.shift());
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
