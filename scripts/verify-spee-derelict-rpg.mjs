import test from 'node:test';
import assert from 'node:assert/strict';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {physicalPoint,climbStep,CLIMB_SECONDS,twinOf} from '../src/spee/game/wells.mjs';
import {derelictHullBoxes} from '../src/spee/game/derelict-hull-envelope.mjs';

const film=missionById('homage-derelict'),mission=missionById('homage-derelict-rpg');
const clear=(site,p)=>!site.boxes.some(b=>p.x+.36>b.min[0]+1e-7&&p.x-.36<b.max[0]-1e-7&&p.z+.36>b.min[2]+1e-7&&p.z-.36<b.max[2]-1e-7&&(p.y??0)+1.8>b.min[1]+1e-7&&(p.y??0)+.05<b.max[1]-1e-7);

test('RPG keeps the eleven film footprints and puts a separately identified biological hold below the pilot',()=>{
 const s=createMissionSite(mission,7),p=s.points[2],eggs=s.points[3],old=createMissionSite(film,7);
 assert.equal(s.derelict.variant,'rpg');assert.equal(s.derelict.officialRpgPlan,false);assert.equal(s.derelict.layoutAuthority,'FILM_PLUS_AUTHORIZED_SPEE_EXTRAPOLATION');
 assert.equal(s.rooms.length,15);assert.deepEqual(s.points.map(q=>s.deckAt(q.x)),['mid','mid','mid','low','mid']);
 assert.deepEqual(s.rooms.filter(q=>q.deck==='mid').map(q=>[q.x,q.z,q.tall??s.height]),old.rooms.map(q=>[q.x,q.z,q.tall??old.height]));
 assert.deepEqual(s.boxes.filter(q=>q.id.startsWith('derelict-hull:')),derelictHullBoxes());
 assert.deepEqual(physicalPoint(s,{...eggs,y:0}),{x:-30,y:-10.6,z:9});assert.deepEqual(physicalPoint(s,{...p,y:0}),{x:-26.9,y:0,z:12.7});
 assert.deepEqual(s.deckNames.low,['Soute biologique','Biological hold']);assert.ok(s.rooms.every(q=>q.id.startsWith('rpg_')));
});

test('both levels have real routes and can connect only through the native paired wells',()=>{
 for(const seed of [7,2179]){
  const s=createMissionSite(mission,seed),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);
  for(const p of [...s.points,...s.wells.map(w=>w.foot)]){assert.ok(f[n.snap(p.x,p.z)]>=0);assert.ok(clear(s,{...p,y:0}));}
  const shut=createNav({...s,wells:[]}),g=shut.field(s.spawn.x,s.spawn.z);assert.ok(g[shut.snap(s.points[2].x,s.points[2].z)]>=0);assert.equal(g[shut.snap(s.points[3].x,s.points[3].z)],-1);
  assert.equal(s.wells.length,2);for(const w of s.wells){const t=twinOf(s,w);assert.equal(t.twin,w.id);assert.equal(t.dir,-w.dir);assert.equal(s.deckAt(w.x),w.deck);}
 }
});

test('the descending shaft has a continuous physical frame throughout both native climb halves',()=>{
 const s=createMissionSite(mission,7);
 for(const w of s.wells){const twin=twinOf(s,w),c={t:0,dir:w.dir};let previous=physicalPoint(s,{...w,y:0});
  while(c.t<CLIMB_SECONDS){const k=climbStep(c,.02,s.height),at=k.half?w:twin,p=physicalPoint(s,{x:at.x,y:k.y,z:at.z});assert.ok(Math.abs(p.y-previous.y)<.3);assert.ok(Math.abs(p.x-previous.x)<1e-8);previous=p;}
  assert.ok(Math.abs(previous.y-physicalPoint(s,{...twin,y:0}).y)<1e-8);
 }
});

test('the actual FIELD pilot descends, surveys the hold, resumes there and climbs back to extraction',()=>{
 for(const seed of [7,2179]){
  let op=createFieldOperation({mission,seed,squad:['lindholm','marceau']}),bot=createAutopilot(op,{immortal:true}),saved=false;
  const decks=new Set(),directions=new Set(),stages=new Set();let frames=0;
  // Existing reference-pilot immunity only. Obstacles, nav, real actions and real climb timing remain intact.
  for(;frames<24000&&op.status==='active';frames++){
   if(op.objective)stages.add(op.objective.stage);bot(.05);decks.add(op.site.deckAt(op.player.x));if(op.player.climb)directions.add(op.player.climb.dir);
   if(!op.player.climb)assert.ok(clear(op.site,op.player),`solid at ${op.player.x},${op.player.y},${op.player.z}`);
   if(!saved&&op.objectiveIndex===4){const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.missionId,mission.id);op=createFieldOperation({mission,resume:cp,squad:['lindholm','marceau']});assert.equal(op.site.deckAt(op.player.x),'low');assert.ok(clear(op.site,op.player));bot=createAutopilot(op,{immortal:true});saved=true;}
  }
  assert.equal(op.status,'complete',`${seed}: blocked at ${op.objective?.stage} / ${op.player.x},${op.player.z} after ${frames} frames`);assert.ok(saved);
  assert.deepEqual([...stages],mission.objectives.map(o=>o.stage));assert.deepEqual([...decks].sort(),['low','mid']);assert.deepEqual([...directions].sort(),[-1,1]);
  assert.equal(op.site.deckAt(op.player.x),'mid');assert.ok(Math.hypot(op.player.x-op.site.exit.x,op.player.z-op.site.exit.z)<3.4);
 }
});

test('film mission anchors and checkpoints remain separate and unchanged',()=>{
 const s=createMissionSite(film,7);assert.deepEqual(s.points.map(q=>[q.x,q.z,q.room]),[[-30,-31,'ridge'],[-30,-22,'entry'],[-26.9,12.7,'pilot'],[-30,30,'eggs'],[-30,-41,'pad']]);
 const original=createFieldOperation({mission:film,seed:7}),cp=JSON.parse(JSON.stringify(original.checkpoint()));assert.equal(cp.missionId,'homage-derelict');
 assert.throws(()=>createFieldOperation({mission,resume:cp}),/Invalid field resume/);assert.equal(createFieldOperation({mission:film,resume:cp}).mission.id,film.id);
 const newCp=createFieldOperation({mission,seed:7}).checkpoint();assert.throws(()=>createFieldOperation({mission:film,resume:newCp}),/Invalid field resume/);
});

function stepFoot(op,input,label){
 const p=op.player,before=physicalPoint(op.site,p);p.health=p.suit=p.oxygen=100;
 if(p.latched){p.latched.left=5;input={...input,use:true,usePressed:true};}op.step(.05,input);
 assert.ok(clear(op.site,p),label);const now=physicalPoint(op.site,p);assert.ok(Math.hypot(now.x-before.x,now.y-before.y,now.z-before.z)<.6,`${label}: discontinuous walking`);
 assert.ok(Math.abs(p.y-op.site.ground(p.x,p.z))<1e-7,`${label}: physical floor`);
}
function walkTo(op,target,label){
 for(let n=0;n<3000;n++){
  const p=op.player,dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d<.18)return;
  stepFoot(op,{yaw:Math.atan2(dx,dz),pitch:0,forward:Math.min(1,d/1.2),sprint:d>2},label);
 }
 assert.fail(`${label}: blocked at ${op.player.x},${op.player.z}`);
}

test('MID exterior bounds enclose the film hull and LOW remains a separate closed interior chart',()=>{
 const s=createMissionSite(mission,7),{mid,low}=s.deckBounds;
 assert.deepEqual(mid,{minX:-60,maxX:60,minZ:-45,maxZ:81});assert.ok(mid.maxX<low.minX);assert.deepEqual(s.exterior.bounds,mid);
 assert.equal(s.boxes.filter(b=>b.id.startsWith('rpg-mid-perimeter:')).length,4);assert.equal(s.boxes.filter(b=>b.id.startsWith('rpg-low-perimeter:')).length,4);
 for(const x of [mid.minX+6,mid.maxX-6])for(const z of [mid.minZ+6,mid.maxZ-6]){assert.equal(s.deckAt(x),'mid');assert.equal(s.outdoorAt(x,z),true);assert.ok(clear(s,{x,y:0,z}));}
 for(const q of s.rooms.filter(q=>q.deck==='low'))assert.equal(s.outdoorAt(q.x,q.z),false);
 assert.equal(s.outdoorAt((mid.maxX+low.minX)/2,10),false);
 const n=createNav({...s,wells:[]}),f=n.field(s.spawn.x,s.spawn.z);for(const q of s.rooms.filter(q=>q.deck==='low'))assert.equal(f[n.snap(q.x,q.z)],-1);
});

test('both native exterior tours stay MID, save safely, reject walking into LOW and still reach the shaft',()=>{
 for(const clockwise of [true,false]){
  const op=createFieldOperation({mission,seed:2179}),s=op.site,b=s.deckBounds.mid,left=b.minX+6,right=b.maxX-6,south=b.minZ+6,north=b.maxZ-6,approach=b.minZ+1.5;
  const ring=[{x:left,z:south},{x:left,z:north},{x:right,z:north},{x:right,z:south}];
  walkTo(op,{x:s.spawn.x,z:approach},'south approach');walkTo(op,{x:left,z:approach},'leave pad');walkTo(op,ring[0],'join MID ring');
  for(const [i,p]of (clockwise?[...ring.slice(1),ring[0]]:[...ring.slice(1).reverse(),ring[0]]).entries()){
   walkTo(op,p,'native MID tour');assert.equal(s.deckAt(op.player.x),'mid');assert.equal(s.outdoorAt(op.player.x,op.player.z),true);
   if(i===0){
    // Existing FIELD resume semantics: checkpoint at the exterior returns to objective zero's pad.
    const cp=JSON.parse(JSON.stringify(op.checkpoint())),again=createFieldOperation({mission,resume:cp});assert.deepEqual([again.player.x,again.player.z],[s.spawn.x,s.spawn.z]);assert.ok(clear(again.site,again.player));
    walkTo(again,{x:s.spawn.x,z:approach},'resumed approach');walkTo(again,{x:left,z:approach},'resumed MID access');walkTo(again,ring[0],'resumed MID ring');
   }
  }
  walkTo(op,ring[3],'eastern approach');walkTo(op,{x:right,z:0},'eastern MID side');
  for(let n=0;n<60;n++)stepFoot(op,{yaw:Math.PI/2,forward:1,sprint:true},'press MID boundary');
  assert.ok(op.player.x<=b.maxX-.36+1e-7);assert.equal(s.deckAt(op.player.x),'mid');assert.ok(op.player.x<s.deckBounds.low.minX);
  walkTo(op,ring[3],'return to south ring');walkTo(op,{x:s.spawn.x,z:south},'return to entrance side');walkTo(op,s.spawn,'return to pad');
  const bot=createAutopilot(op,{immortal:true});let low=false,climbedUp=false;
  for(let n=0;n<24000&&op.status==='active';n++){bot(.05);if(!op.player.climb)assert.ok(clear(s,op.player));low ||= s.deckAt(op.player.x)==='low';climbedUp ||= op.player.climb?.dir===1;}
  assert.ok(low&&climbedUp);assert.equal(op.status,'complete');assert.equal(s.deckAt(op.player.x),'mid');
 }
});
