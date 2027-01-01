import {test} from 'node:test';
import assert from 'node:assert/strict';
import {surfaceEntries,groundCue,surveyed,localCourse,waypoint} from '../tools/spee-preview/ground-bearing.mjs';
import {project,coordinates} from '../tools/spee-preview/surface-ink.mjs';
import {decimal,heading} from '../tools/spee-preview/navigation-labels.mjs';

const body={radiusM:6371008.4},rad=Math.PI/180;
const pos=(a,b)=>({lat:a*rad,lon:b*rad});
test('ground map • framing the route uses the nearest seam at ±180 degrees and the polar span',()=>{
 for(const a of [-89.999,0,45,87])for(const b of [179.99897,-179.999]){
  const p=pos(a,b),q=pos(a*.96,-b),v=localCourse(body,p,q);
  for(const z of [p,q]){
   const at=project(v,z,800,400),u=coordinates(v,at.x/800,at.y/400);
   assert.ok(at.x>=0&&at.x<=800&&at.y>=0&&at.y<=400);
   assert.ok(Math.abs(u.lat-z.lat)<1e-8&&Math.abs(u.lon-z.lon)<1e-8);
  }
  if(a===0)assert.ok(v.zoom>10000);
 }
});

test('ground map • local contacts carry the correct bearing and no unrelated state is sent to the site',()=>{
 const ship={kind:'ship',id:'u4',fr:'Navette',en:'Shuttle',...pos(0,1)};
 const ore={...ship,kind:'survey',id:'vein',fr:'Gisement',en:'Deposit',...pos(1,0)};
 const route={...ore,kind:'route'};
 const list=surveyed({landmarks:()=>[ore,route,ship,ship,{...ore,lat:3},{...ship,kind:'bad'}]});
 assert.deepEqual(list.map(m=>m.kind),['ship','route','survey']);
 const entries=surfaceEntries(list,body,pos(0,0),true);
 assert.equal(entries.length,3);assert.ok(entries[0].detail.startsWith('090° · 111 km'));
 assert.equal(entries[0].name,ship.fr);assert.notEqual(entries[1].id,entries[2].id);
 assert.deepEqual(waypoint({...pos(1,2),ship:true,yaw:25},ship),{...pos(1,2),id:'u4',fr:'Navette',en:'Shuttle'});
 const broken=surveyed(null);assert.deepEqual(broken,[]);
});

test('ground map • compass cue follows the eyes, keeps west positive and never displays negative zero',()=>{
 const q={fr:'Camp',en:'Camp',distance:51.37,yaw:0};
 for(const [yaw,c] of [[0,'↑'],[45,'↗'],[90,'→'],[135,'↘'],[180,'↓'],[-135,'↙'],[-90,'←'],[-45,'↖']])
  assert.equal(groundCue(q,yaw*rad,true),c+'  000°  ·  51,4 m  ·  Camp');
 assert.equal(groundCue({...q,arrived:true},0,false),'✓  Camp  ·  Arrived');
 assert.equal(groundCue(null,0,true),'');assert.equal(groundCue(q,NaN,true),'');
 assert.equal(heading(90*rad),'270°');assert.equal(decimal(-.0001,2,true),'0,00');
 assert.equal(decimal(-.007,2,true),'-0,01');
});

import {surfaceHit} from '../tools/spee-preview/surface-ink.mjs';
import {createSurfaceRoute} from '../src/spee/game/planet-route.mjs';
test('ground map • nearby labels share touch tolerance, the exact hit wins',()=>{
 const hits=[
  {p:'apc',left:52,right:113,top:84,bottom:95},
  {p:'weapon',left:115,right:195,top:84,bottom:95}
 ];
 assert.equal(surfaceHit(hits,116,91,7),'weapon');
 assert.equal(surfaceHit(hits,111,85,7),'apc');
 assert.equal(surfaceHit(hits,48,90,7),'apc');
 assert.equal(surfaceHit(hits,48,90,2),null);
 assert.equal(surfaceHit(hits,48,75,7),null);
});
test('ground map • a live Marine, a tool or a dropped gun can be selected without rewriting the landing',()=>{
 const t={discoveries:[],target:null},domain={t,where:p=>p,land:{},parked:()=>false,route:()=>({distance:8})};
 const s={crew:[{id:'m1',name:'Mensah',...pos(.7,.3)}],survey:{beacons:[]}};
 const field={instrumentRig:{items:[{id:'c',fr:'Sonde',en:'Probe',point:pos(1,2)}]},arsenal:{dropped:[{id:'w1',weapon:'m41a_pulse_rifle',...pos(1,0)}]}};
 const hatch=pos(-1,.52),motors={present:()=>false,door:()=>hatch};
 const a=createSurfaceRoute({s,domain,field,motors,actor:()=>pos(0,0)});
 const targets=surveyed(a);
 assert.deepEqual(targets.map(p=>p.kind),['ship','crew','weapon','tool']);
 for(const q of targets.slice(1)){
  assert.ok(a.navigate(waypoint(q,q)).ok);
  assert.equal(t.target.track,q.id);assert.equal(a.destination().lat,q.lat);
 }
 const marine=targets[1];a.navigate(waypoint(marine,marine));
 s.crew[0].lat+=.00002;
 assert.equal(a.destination().lat,s.crew[0].lat);
 const before=t.target;
 assert.equal(a.navigate({...marine,track:'invalid'}).ok,false);
 assert.equal(t.target,before);assert.deepEqual(hatch,pos(-1,.52));
});
