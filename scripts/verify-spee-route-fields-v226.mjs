import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clearLine,createNav} from '../src/spee/game/site.mjs';

const plan=(w,h)=>({bounds:{minX:0,maxX:w,minZ:0,maxZ:h},navStep:1,boxes:[],doors:[],wells:[]});
// Small reference graph. Every step costs one, including crossing a well.
// It uses a different representation from the sparse implementation.
function reference(nav,goal,edges){
 const distance=new Int32Array(nav.w*nav.h).fill(-1);
 if(goal<0)return distance;
 const q=[goal];distance[goal]=0;
 for(let i=0;i<q.length;i++){
  const c=q[i],x=c%nav.w;
  for(const k of [c-nav.w,c+nav.w,x?c-1:-1,x+1<nav.w?c+1:-1,edges.get(c)??-1]){
   if(!nav.free(k)||distance[k]!==-1)continue;
   distance[k]=distance[c]+1;q.push(k);
  }
 }
 return distance;
}

test('Routing · sparse queries, diagonal turns and interdeck wells match complete shortest paths',()=>{
 const site=plan(43,27);
 site.wells=[{id:'east',twin:'west',foot:{x:40.5,z:20.5}},{id:'west',twin:'east',foot:{x:1.5,z:2.5}}];
 const nav=createNav(site,0),edges=new Map();
 for(const a of site.wells){
  const b=site.wells.find(q=>q.id===a.twin);
  edges.set(nav.cell(a.foot.x,a.foot.z),nav.cell(b.foot.x,b.foot.z));
 }
 const doors=[{axis:'x',width:2,x:12.5,z:13.5},{axis:'z',width:3,x:31.5,z:11.5}];
 for(let i=0;i<nav.open.length;i++)if(i%43===21||!edges.has(i)&&(i*103+59)%127<21)nav.open[i]=0;
 nav.invalidate();
 const start=nav.paths(1.5,2.5);
 assert.equal(nav.firstWell(start,40.5,20.5).id,'east');
 assert.equal(nav.toward(start,40.5,20.5).well.id,'east');
 for(const d of doors)for(const shut of [true,false]){
  nav.setDoor(d,shut);
  for(const g of [0,30,154,255,256,257,657,904,1055,1160]){
   const {x,z}=nav.center(g),goal=nav.snap(x,z),all=reference(nav,goal,edges);
   const routes=nav.paths(x,z),flat=nav.field(x,z);
   assert.deepEqual(flat,all);
   // Probe short, distant, unreachable and already visited goals in mixed order.
   for(let j=0;j<nav.open.length;j+=5){
    const c=j*137%nav.open.length,p=nav.center(c);
    assert.equal(routes.distance(c),all[c]);
    assert.deepEqual(nav.toward(routes,p.x,p.z),nav.toward(all,p.x,p.z));
    assert.deepEqual(nav.firstWell(routes,p.x,p.z),nav.firstWell(all,p.x,p.z));
   }
  }
 }
});

test('Routing · a local order or a 19 m vent check leaves the rest of the map cold',()=>{
 const nav=createNav(plan(1600,440));
 const route=nav.paths(1100.1,220.3);
 assert.equal(route.stats().visited,1);
 assert.equal(route.distance(nav.cell(1108,222)),10);
 const short=route.stats();
 assert.equal(short.visited,221);assert.ok(short.bytes<50*1024);
 const third=nav.paths(1100.8,220.1);assert.equal(third.stats().visited,221);
 assert.equal(nav.pathStats().hits,1);
 const distant=nav.cell(1201,217);
 assert.equal(nav.distance(route,distant,19),-1);
 assert.equal(route.stats().depth,19);
 assert.equal(route.distance(distant),104);
 assert.equal(route.distance(distant,19),-1);
 assert.ok(route.stats().visited<24000);
 for(let i=0;i<1024;i++)nav.paths(13+i,3);
 assert.equal(nav.pathStats().retained,4);
 assert.equal(nav.toward(route,1109.5,220.5).left,9);
});
test('Routing · invalidation restores and blocks a corridor even for retained fields',()=>{
 const nav=createNav(plan(50,5),0),a=nav.paths(40.5,2.5),b=nav.paths(40.5,2.5);
 const d={axis:'x',width:7,x:19.5,z:2.5};
 assert.equal(nav.toward(a,5.5,2.5).left,35);
 nav.setDoor(d,true);
 assert.equal(nav.pathStats().retained,0);
 assert.equal(nav.toward(a,5.5,2.5),null);assert.equal(nav.toward(b,5.5,2.5),null);
 assert.equal(nav.field(40.5,2.5)[nav.cell(5.5,2.5)],-1);
 nav.setDoor(d,false);
 assert.equal(nav.toward(a,5.5,2.5).left,35);
 nav.open.fill(0);nav.invalidate();
 assert.equal(nav.toward(a,5.5,2.5),null);
 assert.equal(a.distance(120),-1);assert.ok(nav.field(0,0).every(k=>k===-1));
 nav.open.fill(1);nav.invalidate();
 const independent=nav.field(40.5,2.5);independent.fill(88);
 assert.equal(nav.toward(a,5.5,2.5).left,35);
 assert.equal(nav.field(40.5,2.5)[nav.cell(40,2)],0);
});
test('Routing · dense open rings grow and a long corridor has no 16-bit overflow',()=>{
 const nav=createNav(plan(200,201));
 assert.equal(nav.paths(100.5,100.5).distance(0),200);
 const long=createNav(plan(70000,1)),to=long.paths(0,0);
 assert.equal(to.distance(69999),69999);
 assert.equal(long.field(0,0)[69999],69999);
});

function lineBlocked(box,a,b){
 let low=0,high=1;
 for(let i=0;i<3;i++){
  const step=b[i]-a[i];
  if(Math.abs(step)<1e-9){
   if(a[i]<box.min[i]||a[i]>box.max[i])return false;
   continue;
  }
  const ends=[(box.max[i]-a[i])/step,(box.min[i]-a[i])/step].sort((x,y)=>x-y);
  low=Math.max(low,ends[0]);high=Math.min(high,ends[1]);
  if(low>high)return false;
 }
 return true;
}
test('Sight · compare 8,000 raised, grazing, moving and near-parallel segments',()=>{
 const box={min:[0,0,0],max:[1,3,1]},site={doors:[],boxes:[box]};
 for(let i=0;i<8000;i++){
  const a=[i%9-2,i%5,i%11-3],b=[4-i%7,3-i%4,9-i%13];
  if(i%4===0)b[i%3]=a[i%3]+(i%8===0?1e-10:-1e-10);
  box.min[0]=i%3;box.max[0]=box.min[0]+1;
  assert.equal(clearLine(site,{x:a[0],z:a[2]},{x:b[0],z:b[2]},{y0:a[1],y1:b[1]}),!lineBlocked(box,a,b));
 }
});
