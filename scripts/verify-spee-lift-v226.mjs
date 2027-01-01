import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLift,liftThreshold,liftAim,HEIGHTS,CAB,LIFT_BUTTONS,cabinWalls} from '../src/spee/game/lift.mjs';
import {createShipboard,DECK_IDS} from '../src/spee/game/shipboard.mjs';
import {createHubSite} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {fixtures} from '../src/spee/game/aboard.mjs';

const copy=q=>JSON.parse(JSON.stringify(q));
const passenger=()=>({x:.22,z:-3.39,y:0,yaw:3.1,pitch:-.11});
const place=(q,p)=>Object.assign(p,{yaw:Math.atan2(q.x-p.x,q.z-p.z),pitch:Math.atan2(q.y-1.66,Math.hypot(q.x-p.x,q.z-p.z))});
function ship(c,deck,from=null){
 const site=createHubSite(deck),list=fixtures(deck,c),sys=c.decks;
 const access=sys.mount(site,list);
 const w=createWalker(site,{lift:sys.lift,access,systems:sys,fixtures:list});
 sys.board(w.player,from);
 w.npcs.splice(0);
 return w;
}
test('all twelve journeys move vertically, brake before levelling and keep the deck locked until loaded',()=>{
 for(const a of DECK_IDS)for(const b of DECK_IDS){
  if(a===b)continue;
  const p=passenger(),events=[],l=createLift(null,{deck:a,signal:(type,e)=>events.push(e.what)});
  const bag={x:-1.1,z:-4,y:.56},s=l.s;
  assert.ok(l.push(b,a,p).ok);
  let move=0,prev=HEIGHTS[a],destination;
  for(let i=0;i<1200;i++){
   destination=l.step(.02,{site:a,player:p});
   const offset=Math.abs(s.y-prev);assert.ok(offset<=.073);
   if(offset>0){
    move++;assert.ok(l.locked);assert.equal(s.rider,true);assert.equal(liftThreshold(s,a),0);
    assert.ok(Math.abs((l.position(bag).y-l.position(p).y)-.56)<.00001);
    assert.equal(l.position(p).z,p.z);
    const x=createLift(copy(l.checkpoint()));assert.deepEqual(x.s,s);
   }
   prev=s.y;if(destination)break;
  }
  assert.ok(move>80);assert.equal(destination,b);assert.equal(s.y,HEIGHTS[b]);assert.equal(s.v,0);
  assert.equal(l.step(2,{site:a,player:p}),b);assert.ok(l.locked);
  l.step(1.46,{site:b,player:p});
  assert.equal(s.at,b);assert.equal(s.rider,false);assert.equal(liftThreshold(s,b),CAB.halfGate);
  assert.equal(liftThreshold(s,a),0);
  assert.deepEqual(events,['button','queued','closing','locked','run','level','arrival']);
 }
});
test('landing calls deduplicate, an empty car serves three requests even when two decks are unloaded',()=>{
 const l=createLift(),p={x:1.21,z:-1.04};
 assert.equal(l.push('A','B',p).ok,false);
 assert.equal(l.push('call','C',p).ok,true);
 assert.equal(l.push('call','C',p).reason,'queued');
 assert.equal(l.request('A').ok,true);assert.equal(l.request('D').ok,true);
 assert.deepEqual(l.s.queue,['C','A','D']);
 const stops=[];
 for(let i=0;i<1500&&stops.length<3;i++){
  const n=l.s.stops;
  assert.equal(l.step(.04,{site:'B',player:p}),null);
  if(l.s.stops!==n)stops.push(l.s.at);
 }
 assert.deepEqual(stops,['C','A','D']);assert.equal(l.s.queue.length,0);
});
test('the sill reverses on the marine, luggage or a crew member, with no crushing or teleport',()=>{
 for(const man of [true,false]){
  const l=createLift(),p=passenger(),bag={x:-.55,z:-1.95,radius:.16};
  assert.ok(l.push('A','B',p).ok);l.step(.9,{site:'B',player:p});
  assert.equal(l.s.phase,'closing');
  if(man)Object.assign(p,bag);
  l.step(.42,{site:'B',player:p,actors:man?[]:[bag]});
  assert.equal(l.s.obstructed,true);
  l.step(4,{site:'B',player:p,actors:man?[]:[bag]});
  assert.equal(l.s.at,'B');assert.equal(l.s.door,1);assert.equal(l.s.landing,1);
  Object.assign(p,passenger());l.step(9,{site:'B',player:p});
  assert.equal(l.arrival('B'),'A');
 }
});
test('emergency brake and loss of power stop, survive saving and allow the local reserve to resume',()=>{
 for(const trigger of ['break','power']){
  const p=passenger();let l=createLift();const info={site:'B',player:p};l.push('D','B',p);
  l.step(4,info);assert.ok(l.running);
  if(trigger==='power')l.setPower(false);else l.push('stop','B',p);
  l.step(1,info);let y=l.s.y;
  l=createLift(copy(l.checkpoint()));l.step(5,info);
  assert.equal(l.s.y,y);assert.ok(y>HEIGHTS.D&&y<HEIGHTS.B);assert.equal(l.s.v,0);
  assert.equal(l.power(),false);assert.equal(l.push('spread','B',p).ok,false);
  assert.ok(l.push('reset','B',p).ok);assert.equal(l.power(),true);
  assert.equal(l.s.backup,trigger==='power');
  for(let n=0;n<4&&!l.arrival('B');n++)l.step(5,info);
  assert.equal(l.arrival('B'),'D');
 }
});
test('every panel is a separate physical target and quarantine never lets a rider select another deck',()=>{
 const l=createLift(),p=passenger();
 for(const q of LIFT_BUTTONS){
  const pos=q.inside?{...p}:{...p,x:q.x,z:-.46};place(q,pos);
  assert.equal(liftAim(pos,l,'B')?.panel,q,q.id);
  if(DECK_IDS.includes(q.id)&&q.id!=='B')assert.equal(l.push(q.id,'B',pos,{blocked:true}).reason,'sealed');
 }
 assert.ok(!l.s.queue.length);assert.equal(liftAim({x:0,z:1,yaw:Math.PI,pitch:0},l,'B'),null);
});
test('the active cabin keeps the same feet and heading in career saves at every mechanical phase',()=>{
 let c=createCareer(),deck='B',w=ship(c,deck);
 Object.assign(w.player,passenger());const p=copy(w.player);
 w.lift.push('D',deck,w.player);
 const saved=new Set();
 for(let i=0;i<420;i++){
  w.step(.04,{});const l=w.lift.s;
  if(!saved.has(l.phase)||i%11===5){
   saved.add(l.phase);
   const v=copy(c.save());c=createCareer({},v);const pose=c.decks.passage;
   assert.equal(pose.deck,deck);w=ship(c,deck,pose);
   assert.deepEqual(w.lift.s,l);assert.equal(w.player.x,p.x);assert.equal(w.player.z,p.z);
   assert.equal(w.player.yaw,p.yaw);assert.equal(w.player.pitch,p.pitch);
  }
  const to=w.lift.arrival(deck);
  if(to){deck=to;w=ship(c,to,w.player);continue;}
  if(deck==='D'&&l.phase==='hold')break;
 }
 assert.equal(deck,'D');assert.equal(w.lift.s.phase,'hold');
 assert.deepEqual([...saved].sort(),['closing','hold','idle','level','moving','opening']);
 for(let i=0;i<28;i++)w.step(.04,{forward:1,yaw:0});
 assert.ok(w.player.z>-1.46);assert.equal(c.save().decks.passage,null);
});
test('the visible gate opening is the only clearance to walk into a cabin and a missing car leaves solid landing doors',()=>{
 const w=ship(createCareer(),'C');
 w.player.z=-.52;
 for(let i=0;i<25;i++)w.step(.05,{forward:1,yaw:Math.PI});
 assert.ok(w.player.z>-1.6);
 w.lift.request('C');
 for(let i=0;i<230&&(w.lift.s.door<1||w.lift.s.at!=='C');i++)w.step(.05,{});
 assert.equal(w.lift.s.at,'C');
 for(let i=0;i<15;i++)w.step(.05,{forward:1,yaw:Math.PI});
 assert.ok(w.lift.inside('C',w.player));assert.ok(w.player.z>-4.3);
 for(let i=0;i<45;i++)w.step(.05,{side:1,yaw:0});assert.ok(w.player.x<1.4);
 assert.ok(cabinWalls().length>=5);
});
test('invalid saved cabins never place a marine or loose object in an open shaft',()=>{
 const l=createLift(),p=passenger();l.push('D','B',p);l.step(3,{site:'B',player:p});
 for(const change of [{target:null},{door:.1},{landing:.3},{y:51},{v:44},{queue:['C','C']},{queue:['D']},{v:.6}])
  assert.throws(()=>createLift({...l.checkpoint(),...change}));
 assert.throws(()=>createShipboard({version:1,lift:l.checkpoint()}));
 assert.throws(()=>createShipboard({version:1,lift:l.checkpoint(),passage:{x:10,z:-3,yaw:0,pitch:0,deck:'B'}}));
});
