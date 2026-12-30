import test from 'node:test';
import assert from 'node:assert/strict';
import {createHubSite,createMissionSite,createNav,HUB_STATIONS} from '../src/spee/game/site.mjs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {fixtures,aimedFixture} from '../src/spee/game/aboard.mjs';
import {HANGAR_C,HANGAR_MODEL_PARTS,hangarVehicleBoxes,parkedVehicleBoxes} from '../src/spee/game/aboard-plan.mjs';
import {panelsOf,doorShut} from '../src/spee/game/devices.mjs';
import {moveBody} from '../src/spee/core/collision.mjs';

// Declared route controller: ordinary walker inputs and the actual door-panel action, no position injection after spawn.
function walkTo(w,to){
 const field=w.nav.field(to.x,to.z);let travelled=0,steps=0,panels=0;
 assert.ok(field[w.nav.snap(w.player.x,w.player.z)]>=0,'goal is connected before walking');
 for(;steps<12000;steps++){
  const p=w.player,d=Math.hypot(to.x-p.x,to.z-p.z);if(d<.12){for(let i=0;i<8;i++)w.step(.05,{});break;}
  for(const door of w.site.doors)if(doorShut(door)&&door.held<=0&&door.mode==='panel'){
   const side=Math.sign(door.axis==='x'?p.x-door.x:p.z-door.z)||1,q=panelsOf(door).find(q=>q.side===side);
   if(Math.hypot(q.x-p.x,q.z-p.z)<2.5){w.step(.05,{yaw:Math.atan2(q.x-p.x,q.z-p.z)});if(w.press()==='pressed')panels++;}
  }
  const next=w.nav.toward(field,p.x,p.z);assert.ok(next,'route remains available');const dx=next.left===0?to.x-p.x:next.x,dz=next.left===0?to.z-p.z:next.z,before=[p.x,p.z];
  w.step(.05,{yaw:Math.atan2(dx,dz),forward:Math.min(.5,d/.15)});travelled+=Math.hypot(p.x-before[0],p.z-before[1]);
 }
 assert.ok(steps<12000,`physical walker stalled before ${JSON.stringify(to)} at ${w.player.x},${w.player.z}`);assert.ok(Math.hypot(w.player.x-to.x,w.player.z-to.z)<.25);
 return {steps,travelled,panels};
}
function standingPoint(site,list,id){const n=createNav(site),f=n.field(site.spawn.x,site.spawn.z),q=list.find(q=>q.id===id);assert.ok(q,id);const candidates=[];
 for(let k=0;k<n.open.length;k++)if(f[k]>=0){const p=n.center(k),d=Math.hypot(p.x-q.x,p.z-q.z);if(d<1.05||d>1.8)continue;p.yaw=Math.atan2(q.x-p.x,q.z-p.z);p.pitch=Math.atan2(q.y-1.66,d);if(aimedFixture(list,p)?.id===id)candidates.push({...p,score:Math.abs(d-1.35)});}
 assert.ok(candidates.length,`physical operating point for ${id}`);return candidates.sort((a,b)=>a.score-b.score)[0];
}

test('VESTA-6 C keeps its stations and a continuous full-height working hangar',()=>{
 const s=createHubSite('C'),bays=s.rooms.filter(r=>r.kind==='hangar');assert.equal(bays.length,16);assert.equal(s.rooms.length,19);assert.equal(s.height,HANGAR_C.height);assert.ok(s.height>=9.2);assert.deepEqual(s.bounds,{minX:-15,maxX:25,minZ:-5,maxZ:45});
 assert.deepEqual(s.stations.map(q=>q.id),[...HUB_STATIONS.C,'lift']);assert.deepEqual(s.crew.map(q=>q.id),['lindholm','zielinski']);assert.deepEqual(s.ship,HANGAR_C.ship);assert.deepEqual(s.apc,HANGAR_C.apc);
 assert.ok(bays.every(r=>r.props.length===0&&r.fit.length===0),'equipment placement is authored outside the craft envelopes');const ids=new Set(bays.map(r=>r.id));for(const l of s.links)if(ids.has(l.a)&&ids.has(l.b))assert.ok(l.wide&&l.gap===10,'no seven-metre partition left between landing cells');
 assert.equal(s.boxes.filter(b=>b.mat==='wall'&&b.min[0]>-14.79&&b.max[0]<24.79&&b.min[2]>5.21&&b.max[2]<44.79).length,0);
 for(const b of parkedVehicleBoxes('m577',s.cargoStaging))assert.ok(b.min[0]>=s.bounds.minX&&b.max[0]<=s.bounds.maxX&&b.min[2]>=5&&b.max[2]<=s.bounds.maxZ,'full-size staging body fits the added cargo lane');
 const nav=createNav(s),field=nav.field(s.spawn.x,s.spawn.z);for(const q of [...s.stations,...s.crew,s.cargoStaging,s.cargoPanel])assert.ok(field[nav.snap(q.x,q.z)]>=0,q.id);
});

test('the actual walker reaches the rack, dispatch, motor service and relocated hold, then returns to the lift',()=>{
 const c=createCareer({name:'Hangar route'}),s=createHubSite('C'),list=fixtures('C',c),w=createWalker(s,{fixtures:list,absent:['lindholm','zielinski']}),routes=[];
 for(const id of ['gun:m41a_pulse_rifle','launch','sortie','eva','ride:skerry','ridefuel','ridefix','load:parts','unload:parts']){
  const at=standingPoint(s,list,id);routes.push({id,...walkTo(w,at)});w.step(.05,{yaw:Math.atan2(list.find(q=>q.id===id).x-w.player.x,list.find(q=>q.id===id).z-w.player.z),pitch:Math.atan2(list.find(q=>q.id===id).y-1.66,Math.hypot(list.find(q=>q.id===id).x-w.player.x,list.find(q=>q.id===id).z-w.player.z))});w.work(.01,{});assert.equal(w.player.device?.id,id);
 }
 for(const [x,z] of [[-12.5,40],[12.5,40],[22.5,40],[22.5,19],[18.3,25.3],[0,-3]])routes.push({id:`lane:${x}:${z}`,...walkTo(w,{x,z})});
 assert.ok(routes.some(q=>q.panels>0),'the armory threshold is opened by its actual panel action');assert.ok(routes.reduce((n,q)=>n+q.travelled,0)>100);assert.ok(Math.hypot(w.player.x,w.player.z+3)<.25);console.log('HANGAR PHYSICAL ROUTE',JSON.stringify(routes));
});

test('full-size parked APC has solid body and wheel proxies instead of a ghost chassis',()=>{
 const s=createHubSite('C'),parts=hangarVehicleBoxes().filter(b=>b.id.startsWith('hangar:m577:'));assert.equal(parts.length,HANGAR_MODEL_PARTS.m577.length);assert.equal(parts.length,8);
 const n=createNav(s);assert.equal(n.free(n.cell(s.apc.x,s.apc.z)),false);assert.equal(n.free(n.cell(s.apc.x+3,s.apc.z)),true);
 const p=moveBody([s.apc.x+3,.05,s.apc.z],[-4,0,0],parts,{radius:.34,height:1.75});assert.equal(p.blocked[0],true);assert.ok(p.position[0]>s.apc.x+1.8);assert.ok(parts.some(b=>b.id.endsWith('hull'))&&parts.filter(b=>b.id.includes('wheel_')).length===4);
});


test('Sulaco adds a rear working apron without moving the loader, queen, airlock or original six rooms',()=>{
 const s=createMissionSite(MISSIONS.find(m=>m.id==='archive-sulaco'),77);assert.equal(s.rooms.length,10);assert.deepEqual(s.rooms.slice(0,6).map(r=>[r.id,r.x,r.z]),[['pad',0,0],['h2',10,0],['h3',0,10],['h4',10,10],['h5',0,20],['h6',10,20]]);
 assert.deepEqual(s.points.map(p=>[p.x,p.z]),[[2.4,-2.2],[10,10],[3.9,12.4]]);assert.deepEqual(s.bounds,{minX:-5,maxX:15,minZ:-5,maxZ:45});assert.deepEqual(s.ship,{x:5,z:34,yaw:0,full:true});assert.equal(s.airlock.x,-2.5);assert.equal(s.airlock.z,12.5);assert.ok(s.parkedLoaderCollider);
 const nav=createNav(s),field=nav.field(s.spawn.x,s.spawn.z);for(const q of [...s.points,...s.spots,s.exit])assert.ok(field[nav.snap(q.x,q.z)]>=0,q.room??'exit');assert.ok(s.boxes.some(b=>b.id.startsWith('sulaco:sulaco_dropship_crane:')));assert.ok(!s.boxes.some(b=>b.id==='ship'));
});
