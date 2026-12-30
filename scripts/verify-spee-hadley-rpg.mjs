import test from 'node:test';import assert from 'node:assert/strict';
import {createHadleyRpgSite,HADLEY_RPG_POLICY} from '../src/spee/game/hadley-rpg-site.mjs';
import {HADLEY_RPG_SOURCE as source,HADLEY_RPG_FLOOR_POLYGONS as polygons,HADLEY_RPG_ATC_SAMPLING as sampling,HADLEY_RPG_LADDERS as markers,HADLEY_RPG_LOCKS as locks,pdfToPlan} from '../src/spee/game/hadley-rpg-plan.mjs';
import {unionRects,subtractRect,polygonRects} from '../src/spee/game/authored-plan.mjs';
import {createNav} from '../src/spee/game/site.mjs';
import {moveBody} from '../src/spee/core/collision.mjs';
const mission=defence=>({id:defence?'homage-hadley-sentries-rpg':'homage-hadley-rpg',objectives:(defence?['hh_sentry_setup','hh_sentry_hold','hh_sentry_relay']:['hh_ops','hh_barricade','hh_medlab','hh_sentry_relay']).map(stage=>({stage}))});
const inside=(b,p,r=.36)=>p.x+r>b.min[0]+1e-7&&p.x-r<b.max[0]-1e-7&&p.z+r>b.min[2]+1e-7&&p.z-r<b.max[2]-1e-7&&b.min[1]<1.75&&b.max[1]>0;
const area=r=>(r.maxX-r.minX)*(r.maxZ-r.minZ);
test('source facts and unknown vertical dimensions survive the prototype',()=>{
 assert.equal(source.pages,2);assert.equal(source.scale.unitMetres,5);assert.deepEqual(source.levels.map(l=>l.id),['L1','L2','S1']);assert.equal(source.unknown.includes('vertical dimensions'),true);
 assert.deepEqual(['L1','L2','S1'].map(l=>markers.filter(m=>m.level===l).length),[12,11,5]);assert.equal(locks.length,4);assert.ok(markers.every(m=>m.destination==='UNDOCUMENTED'));
 assert.ok(Math.abs(pdfToPlan('L1',369+8.16,300).x-5)<1e-10);assert.equal(HADLEY_RPG_POLICY.height,3.4);assert.equal(HADLEY_RPG_POLICY.provenance,'SPEE_TECHNICAL_ADAPTATION');
});
test('rectangle unions and outdoor subtraction retain area without coincident floors',()=>{
 const a={minX:0,maxX:10,minZ:0,maxZ:10},b={minX:5,maxX:15,minZ:5,maxZ:15};assert.equal(unionRects([a,b]).reduce((n,r)=>n+area(r),0),175);assert.equal(subtractRect(a,b).reduce((n,r)=>n+area(r),0),75);
 const s=createHadleyRpgSite(mission(false));
 for(let i=0;i<s.floorRects.length;i++)for(let j=i+1;j<s.floorRects.length;j++){const a=s.floorRects[i],b=s.floorRects[j];assert.ok(!(a.minX<b.maxX-1e-8&&a.maxX>b.minX+1e-8&&a.minZ<b.maxZ-1e-8&&a.maxZ>b.minZ+1e-8),`floor overlap ${i}/${j}`);}
});
test('new mission/save ids, stage bindings and the welded door remain separate from the film variant',()=>{
 const s=createHadleyRpgSite(mission(false));assert.ok(s.rooms.every(r=>r.id.startsWith('hh-rpg:')));assert.equal(s.points.length,4);assert.ok(s.points.every(p=>p.provenance==='RPG_GAMEPLAY_ADAPTATION'));assert.ok(s.doors.some(d=>d.id===s.points[1].doorId));assert.equal(s.specimens.length,2);assert.ok(s.specimens.every(q=>q.id.startsWith('hh-rpg:')));assert.equal(s.sentryPositions.length,2);
 const d=createHadleyRpgSite(mission(true));assert.equal(d.points.length,3);assert.equal(d.specimens.length,0);assert.throws(()=>createHadleyRpgSite({...mission(false),id:'homage-hadley'}),/Wrong/);
});
test('every named zone, objective and return has a navigation route with the new source boxes',()=>{
 for(const defence of [false,true]){const s=createHadleyRpgSite(mission(defence)),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);
  for(const p of [...s.spots,...s.passageSamples,...s.points,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,JSON.stringify(p));
  assert.equal(s.wells.length,24);assert.equal(new Set(s.wells.map(w=>n.snap(w.foot.x,w.foot.z))).size,s.wells.length,'distinct usable ladder feet');
 }
});
test('real FIELD body collision follows each draft zone route and returns, using explicit ladder transitions',()=>{
 const s=createHadleyRpgSite(mission(false)),n=createNav(s);let p={...s.spawn},steps=0,transitions=0;
 // Geometry harness only: doors are explicitly open; no claim to have executed FIELD objectives.
 s.doors.forEach(d=>d.open=1);
 const check=()=>assert.ok(!s.boxes.some(b=>inside(b,p)),`body intersects solid at ${p.x},${p.z}`);
 for(const target of [...s.spots,...s.passageSamples,...s.points,s.exit]){const f=n.field(target.x,target.z);let arrived=false;
  for(let i=0;i<20000;i++){check();const v=n.toward(f,p.x,p.z);assert.ok(v,`no path to ${target.room}`);if(v.left===0){arrived=true;break;}
   if(v.well){const t=s.wells.find(w=>w.id===v.well.twin);p={...t.foot};transitions++;check();continue;}
   const q=moveBody([p.x,0,p.z],[v.x*.15,0,v.z*.15],s.boxes,{radius:.36,height:1.75});p={x:q.position[0],z:q.position[2]};steps++;
  }assert.ok(arrived,`stalled on route to ${target.room}`);
 }assert.ok(steps>1000);assert.ok(transitions>=4);
});

test('courts remain open, corridor ceilings exist and the active-deck renderer receives bounds',()=>{
 const s=createHadleyRpgSite(mission(false));for(const d of ['L1','L2','S1']){const b=s.deckBounds[d];assert.ok(b&&b.minX<b.maxX&&b.minZ<b.maxZ);}
 assert.equal(s.exterior.deck,'L1');
 for(const [d,x,z]of [['L1',435,315],['L1',435,348],['L2',423,320],['L2',423,352]]){const p=pdfToPlan(d,x,z);p.x+=HADLEY_RPG_POLICY.deckOffsets[d];assert.equal(s.ceilingAt(p.x,p.z),Infinity);}
 for(const r of s.roofRects)assert.equal(s.ceilingAt((r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2),3.4);
 for(const w of s.wells){const twin=s.wells.find(q=>q.id===w.twin);assert.equal(w.dir,Math.sign(s.deckFrames[twin.deck].y-s.deckFrames[w.deck].y));}
});
test('the physical stasis windows face the supplied scan approaches and the command CRT is live',()=>{
 const s=createHadleyRpgSite(mission(false));assert.equal(s.sentryConsole.prop.live,true);assert.equal(s.props.find(p=>p.id===s.sentryConsole.id).live,true);
 for(const q of s.specimens){assert.ok((q.approach.x-q.x)*Math.sin(q.yaw)+(q.approach.z-q.z)*Math.cos(q.yaw)>.5);assert.equal(s.props.find(p=>p.id===q.propId).yaw,q.yaw);assert.ok(!s.boxes.some(b=>inside(b,q.approach)));}
});
test('closing the NORTH LOCK barricade preserves every compartment route and extraction',()=>{
 const s=createHadleyRpgSite(mission(false)),n=createNav(s),door=s.doors.find(d=>d.id===s.points[1].doorId);assert.equal(door.id,'hh-rpg:lock:north');door.welded=true;n.setDoor(door,true);const f=n.field(s.spawn.x,s.spawn.z);
 for(const p of [...s.spots,...s.passageSamples,...s.points,s.exit])assert.ok(f[n.snap(p.x,p.z)]>=0,JSON.stringify(p));
});

function relayBreaker(op){
 const index=op.mission.objectives.findIndex(o=>o.stage==='hh_sentry_relay'),point=op.site.points[index],panel=op.devices.find(d=>d.index===index&&d.kind==='breaker');
 assert.ok(panel,'relay objective must have an authoritative breaker device');assert.deepEqual([panel.x,panel.z],[point.x,point.z]);assert.equal(panel.yaw,Math.PI/2);assert.equal(op.site.deckAt(panel.x),'S1');return panel;
}
function workedRelayBreaker(op){
 const panel=relayBreaker(op);if(op.objectiveIndex!==panel.index||op.player.device!==panel||!(op.player.use>0))return false;
 const dx=panel.x-op.player.x,dz=panel.z-op.player.z;assert.ok(Math.hypot(dx,dz)<2.3,'hands are within real device reach');assert.ok(Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-op.player.yaw),Math.cos(Math.atan2(dx,dz)-op.player.yaw)))<.95,'eyes face the real breaker');return true;
}
test('the normal RPG operation welds, scans both tubes, resumes JSON and extracts through another exit',async()=>{
 const {missionById}=await import('../src/spee/game/catalog.mjs'),{createFieldOperation}=await import('../src/spee/game/field-sim.mjs'),{createAutopilot}=await import('../src/spee/game/autopilot.mjs');
 const m=missionById('homage-hadley-rpg');let op=createFieldOperation({mission:m,seed:2179}),bot=createAutopilot(op,{immortal:true}),resumed=false,last=-1,changed=0;
 // Fixture: immortal reference pilot. All objective actions, doors and movement use the real FIELD engine.
 const fuel=op.arsenal.state.welderFuelPct;let weldContactSeen=false,breakerContactSeen=false;relayBreaker(op);
 for(let i=0;i<10000&&op.status==='active';i++){
  bot(.05);weldContactSeen||=Boolean(op.player.welding);breakerContactSeen||=workedRelayBreaker(op);if(op.objectiveIndex!==last){last=op.objectiveIndex;changed=i;}
  if(!resumed&&op.specimens.filter(q=>q.recorded).length===1){const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.missionId,m.id);assert.equal(cp.specimens.length,1);op=createFieldOperation({mission:m,resume:cp});bot=createAutopilot(op,{immortal:true});resumed=true;}
  assert.ok(i-changed<3000,`FIELD stalled at ${op.objective?.stage}, position ${op.player.x},${op.player.z}, prompt ${op.player.prompt}`);
 }
 assert.equal(op.status,'complete');assert.ok(breakerContactSeen,'relay was worked through its real breaker');assert.equal(relayBreaker(op).picked,true);assert.ok(weldContactSeen,'real welder contact was maintained');assert.ok(op.arsenal.state.welderFuelPct<fuel,'welder fuel was consumed');assert.ok(resumed);assert.equal(op.specimens.filter(q=>q.recorded).length,2);assert.equal(op.site.doors.find(d=>d.id==='hh-rpg:lock:north').welded,true,'return uses another real exit');
});
test('RPG defence deploys a supplied sentry, holds the wave, reaches the relay and extracts',async()=>{
 const {missionById}=await import('../src/spee/game/catalog.mjs'),{createFieldOperation}=await import('../src/spee/game/field-sim.mjs'),{createAutopilot}=await import('../src/spee/game/autopilot.mjs');
 const m=missionById('homage-hadley-sentries-rpg'),op=createFieldOperation({mission:m,seed:2179}),bot=createAutopilot(op,{immortal:true});let hold=false,breakerContactSeen=false;relayBreaker(op);
 for(let i=0;i<10000&&op.status==='active';i++){bot(.05);hold||=op.objectiveIndex===1;breakerContactSeen||=workedRelayBreaker(op);}
 assert.equal(op.status,'complete');assert.ok(breakerContactSeen,'defence relay was worked through its real breaker');assert.equal(relayBreaker(op).picked,true);assert.ok(hold);assert.ok(op.turrets.length>=1);assert.ok(op.time>=40);assert.ok(op.turrets.every(t=>op.site.deckAt(t.x)==='S1'));
});

test('ATC uses the rotated white footprint, excludes the upper grey ghost and bounds its stair approximation',()=>{
 const s=createHadleyRpgSite(mission(false)),k=source.scale.unitMetres/source.scale.squarePdfPoints;
 const distance=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);};
 for(const points of Object.values(polygons)){const poly=points.map(([x,z])=>({x:x*k,z:z*k})),rects=polygonRects(poly,sampling.stripMetres);
  const inside=p=>{let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)yes=!yes;}return yes;};
  for(const r of rects){assert.ok(r.maxZ-r.minZ<=sampling.stripMetres+1e-8);for(const x of [r.minX,r.maxX])for(const z of [r.minZ,r.maxZ]){const p={x,z};assert.ok(inside(p)||Math.min(...poly.map((a,i)=>distance(p,a,poly[(i+1)%poly.length])))<=sampling.maxHorizontalOvershootMetres+1e-7);}}
 }
 const ghost=pdfToPlan('L2',145,181);ghost.x+=HADLEY_RPG_POLICY.deckOffsets.L2;assert.equal(s.ceilingAt(ghost.x,ghost.z),Infinity);
 assert.equal(s.reference.atcSampling.hiddenClosure,'SPEE_SUPPORT_IN_MASKED_ICON_REGION');
});

test('native climbers stay grounded in the open D1 court and still climb in a covered room',async()=>{
 const {missionById}=await import('../src/spee/game/catalog.mjs'),{createFieldOperation}=await import('../src/spee/game/field-sim.mjs');
 const run=(pointPdf,covered)=>{
  const op=createFieldOperation({mission:missionById('homage-hadley-rpg'),seed:2179}),p=pdfToPlan('L1',...pointPdf),e=op.enemies.find(e=>['drone','warrior'].includes(e.kind)&&Number(e.id.slice(1))%2===0);
  assert.ok(e);assert.equal(Number.isFinite(op.site.ceilingAt(p.x,p.z)),covered);assert.equal(op.site.outdoorAt(p.x,p.z),!covered);
  // Declared perception fixture: an existing awake climber, a target 10 m north,
  // no other threats, and a stationary roaming goal. The real FIELD step decides climbing.
  for(const q of op.enemies)if(q!==e)q.hp=0;
  Object.assign(op.player,{x:p.x,z:p.z-10,y:0});Object.assign(e,{x:p.x,z:p.z,y:0,climb:0,awake:true,hidden:false,visible:false,think:100,attack:0,goal:{...p},goalAt:999});e.ai.memory=null;
  for(let i=0;i<20;i++){op.step(.05,{yaw:0});if(!covered){assert.equal(e.climb,0);assert.equal(e.y,0);}}
  return e;
 };
 run([435,315],false);
 const covered=run([353,282],true);assert.ok(covered.climb>.6);assert.ok(covered.y>0);
});

test('native HUD guidance chooses a connected arrival and escapes the isolated ATC upper chart',async()=>{
 const {missionById}=await import('../src/spee/game/catalog.mjs'),{createFieldOperation}=await import('../src/spee/game/field-sim.mjs');
 const make=()=>{const op=createFieldOperation({mission:missionById('homage-hadley-rpg'),seed:2179});for(const e of op.enemies)e.hp=0;return op;};
 const markedWell=op=>{const p=op.waypoint;return p?.well?op.site.wells.find(w=>Math.abs(w.x-p.x)<1e-7&&Math.abs(w.z-p.z)<1e-7):null;};
 const drive=(op,done)=>{
  let field=null,key='';const traversed=[];
  for(let i=0;i<7000;i++){
   if(done(op))return traversed;
   const marker=op.waypoint,w=markedWell(op),goal=w?.foot??marker,p=op.player,input={yaw:p.yaw,forward:0,side:0,pitch:0};
   assert.ok(goal);const nextKey=goal.x+','+goal.z;if(nextKey!==key){key=nextKey;field=op.nav.field(goal.x,goal.z);}
   if(w&&Math.hypot(p.x-w.foot.x,p.z-w.foot.z)<1.2){input.yaw=Math.atan2(w.x-p.x,w.z-p.z);input.use=true;}
   else if(!w&&Math.hypot(p.x-goal.x,p.z-goal.z)<1.5){input.yaw=Math.atan2(goal.x-p.x,goal.z-p.z);input.use=true;}
   else{const v=op.nav.toward(field,p.x,p.z);assert.ok(v,'guided destination must be reachable');if(v.well){input.yaw=Math.atan2(v.well.x-p.x,v.well.z-p.z);input.use=true;}else{input.yaw=Math.atan2(v.x,v.z);input.forward=1;input.sprint=true;}}
   const before=p.climb?.from;op.step(.05,input);if(!before&&p.climb?.from)traversed.push(p.climb.from);
  }
  assert.fail(`HUD guidance stalled at ${op.player.x},${op.player.z}`);
 };
 // Navigation fixture only: threats removed; controls and shaft use run through real FIELD steps.
 const normal=make(),raw=normal.nav.field.bind(normal.nav);let builds=0;normal.nav.field=(...a)=>{builds++;return raw(...a);};
 const first=markedWell(normal);assert.ok(first);assert.notEqual(first.id,'hh-rpg:vertical:atc:L1');for(let i=0;i<60;i++)normal.waypoint;assert.equal(builds,1,'repeated HUD reads reuse the existing field cache');normal.nav.field=raw;
 const outward=drive(normal,op=>op.site.deckAt(op.player.x)==='L2'&&!op.player.climb);assert.equal(outward[0],first.id);
 const atc=make(),entry=atc.site.wells.find(w=>w.id==='hh-rpg:vertical:atc:L2');Object.assign(atc.player,entry.foot);
 assert.equal(atc.site.deckAt(atc.target.x),'L2');assert.equal(markedWell(atc)?.id,entry.id,'same nominal deck still requires a real descent');
 const route=drive(atc,op=>op.objectiveIndex>0);assert.equal(route[0],entry.id);assert.ok(route.some(id=>id.endsWith(':L1')&&!id.includes(':atc:')),'return via a shaft connected to the main upper rooms');
});
