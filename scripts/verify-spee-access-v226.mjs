import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {fixtures} from '../src/spee/game/aboard.mjs';
import {createHubSite,clearLine,rayDistance} from '../src/spee/game/site.mjs';
import {doorWanted,panelsOf,workPanel} from '../src/spee/game/devices.mjs';
import {gripController,latchPoint,fitMechanism,stepDoor,doorSolids,nearestGrip} from '../src/spee/game/bulkheads.mjs';
import {attachAccess,LINK_SECONDS,AUTH_SECONDS,LOCK_SECONDS,KEY_ORDER} from '../src/spee/game/access-control.mjs';
const clone=o=>JSON.parse(JSON.stringify(o));
function ship(deck='C',c=createCareer()){
 const s=createHubSite(deck),list=fixtures(deck,c),access=c.decks.mount(s,list),w=createWalker(s,{fixtures:list,access});
 w.npcs.splice(0);
 const d=s.doors.find(d=>d.pad),p=w.player,focus=q=>{
  const x=q.x+1.13*Math.sin(q.yaw),z=q.z+1.13*Math.cos(q.yaw);
  Object.assign(p,{x,z,yaw:Math.atan2(q.x-x,q.z-z),pitch:Math.atan2(q.y-1.66,1.13)});
 };
 const run=(n,input={})=>{for(let i=0;i<Math.round(n*30);i++)w.step(1/30,input);};
 return {s,d,w,list,access,p,focus,run,c};
}
function code(a){
 const k=a.active.pad;
 for(const n of k.number)assert.ok(a.press(n).ok);
 assert.ok(a.press('accept').accepted);
}
test('both jambs on both faces use the same keyboard, with no one-press release',()=>{
 const {w,d,focus,access,run}=ship();
 assert.equal(new Set(KEY_ORDER).size,12);assert.equal(panelsOf(d).length,4);
 for(const q of panelsOf(d)){
  focus(q);const here=w.focus();
  assert.equal(here.type,'door');assert.equal(here.door,d);assert.deepEqual(here.panel,q);
  assert.equal(w.press(),'keypad');run(.15);assert.equal(d.open,0);assert.equal(d.held,0);
  assert.equal(workPanel(here,{pressed:true}),'keypad');assert.ok(access.cancel());
 }
 w.press();access.press('1');access.press('erase');assert.equal(access.active.entry,'');
 code(access);run(.23);assert.equal(d.open,0);
 run(.95);assert.equal(d.open,1);assert.equal(w.press(),'pressed');run(.91);assert.equal(d.open,0);
});
test('refusal and lockout survive unloading the deck, interrupted entries never become a grant',()=>{
 const a=ship();a.focus(panelsOf(a.d)[0]);a.w.press();
 for(let i=0;i<3;i++){a.access.press('1');assert.equal(a.access.press('accept').reason,i===2?'locked':'denied');}
 assert.equal(a.d.pad.lock,LOCK_SECONDS);a.run(1.25);
 const b=ship('C',createCareer({},clone(a.c.save())));
 assert.ok(b.d.pad.lock>9);assert.equal(b.access.active,null);
 b.focus(panelsOf(b.d)[2]);b.w.press();assert.equal(b.access.press('3').reason,'locked');
 b.run(LOCK_SECONDS);assert.ok(b.access.press('5').ok);b.access.cancel();
 b.w.press();assert.equal(b.access.active.entry,'');code(b.access);b.run(.56);
 const c=ship('C',createCareer({},clone(b.c.save())));assert.equal(c.d.open,b.d.open);
 assert.equal(c.d.held,b.d.held);c.run(8);assert.equal(c.d.open,0);
});
test('service lead requires a powered, authorised socket and a valid pulse sequence',()=>{
 const {access:a,d,focus,w,run}=ship();focus(panelsOf(d)[0]);w.press();
 assert.ok(a.press('opener').ok);run(.36);a.cancel();assert.equal(a.charge,1);
 w.press();a.press('opener');run(LINK_SECONDS+.1);assert.equal(a.active.mode,'sequence');assert.equal(a.charge,0);
 for(const digit of a.active.pad.sequence)assert.ok(a.press(digit).ok);
 assert.equal(a.active.mode,'verifying');run(AUTH_SECONDS+.89);assert.equal(d.open,1);
 run(7);w.press();assert.equal(a.press('opener').reason,'spent');
 const q=ship('D');q.focus(panelsOf(q.d)[0]);q.w.press();assert.equal(q.access.press('opener').reason,'incompatible');
 q.d.pressureDelta=.5;assert.equal(q.access.press('4').reason,'sealed');assert.equal(q.d.open,0);
});
test('damage, power loss, an incorrect pulse or a seal applied during connection cancel the release',()=>{
 for(const why of ['health','wrong','seal','power','leave']){
  const s=createHubSite('C');let power=true;
  const a=attachAccess(s,{aboard:true,power:()=>power}),d=s.doors.find(d=>d.pad),pos=panelsOf(d)[0],p={...pos,health:100};
  a.start(d,pos,p);a.press('opener');a.step(p,LINK_SECONDS+.02);
  if(why==='health')p.health=79;
  if(why==='seal')d.welded=true;
  if(why==='wrong')assert.equal(a.press('0').reason,'denied');
  if(why==='power')power=false;
  if(why==='leave')p.x+=4;
  a.step(p,.04);assert.equal(d.open,0);assert.equal(d.held,0);
  assert.equal(a.charge,0);assert.equal(a.active?.mode??'entry','entry');
  assert.equal(a.checkpoint().pads[0].errors,why==='wrong'?1:0);
 }
});
test('an accepted code works the targeted fixture only once and cannot spill into a neighbour',()=>{
 const a=ship('C'),q=a.list.find(f=>f.id==='stores');
 a.focus(q);assert.equal(a.w.work(.03,{use:true,usePressed:true}),null);
 assert.equal(a.access.active.owner,q);code(a.access);a.run(.7);
 assert.equal(a.w.work(.03),q);assert.equal(a.w.work(.03),null);
 assert.equal(a.d.held,0);
});
test('operation terminals need an actual code and a clear uninterrupted handoff',()=>{
 const mission=MISSIONS.find(m=>m.id==='ch03-uscss-alcor'),op=createFieldOperation({mission,seed:3,squad:[]});
 const d=op.devices.find(d=>d.index===0),p=op.player;
 assert.equal(d.kind,'keypad');assert.equal(op.objectiveIndex,0);
 const x=d.x+Math.sin(d.yaw)*1.46,z=d.z+Math.cos(d.yaw)*1.46;
 Object.assign(p,{x,z,yaw:Math.atan2(d.x-x,d.z-z),pitch:-.22});
 const advance=(n,input={})=>{for(let i=0;i<n;i++){for(const e of op.enemies){e.awake=false;e.cool=30;}op.step(.03,{yaw:p.yaw,pitch:p.pitch,...input});}};
 advance(100,{use:true});assert.equal(op.objectiveIndex,0);
 advance(1,{use:true,usePressed:true});assert.equal(op.access.active?.owner,d);
 code(op.access);advance(155);assert.equal(op.objectiveIndex,1);assert.ok(d.picked);
 const cp=clone(op.checkpoint());assert.equal(cp.access.pads.some(q=>q.id==='post/0'),true);
 assert.equal(createFieldOperation({mission,resume:cp}).objectiveIndex,1);
});

function leafFixture(swing=false){
 const d=fitMechanism({x:0,z:0,width:2.4,id:'bay',mode:'auto',open:.27,held:0},{swing,jammed:true});
 const p={x:.31,z:-.81,y:0,yaw:0,pitch:-.42};
 const sounds=[],hand=gripController([d],(_,what)=>sounds.push(what));
 const move=(seconds,force=1,people=[p])=>{
  for(let i=0;i<Math.round(seconds*60);i++)hand.step(p,1/60,{grasp:true,forward:force},people);
 };
 return {d,p,move,sounds,hand};
}
test('a moving leaf uses its real aperture for hands, projectiles, sight and obstructions',()=>{
 const {d,p,hand,sounds,move}=leafFixture(),site={doors:[d],boxes:[]};
 const a={x:0,z:-2},b={x:0,z:2};
 assert.ok(clearLine(site,a,b));assert.ok(!clearLine(site,{...a,x:.58},{...b,x:.58}));
 assert.ok(rayDistance(site,[.58,1.3,-2],[0,0,1],10)<2);
 move(.1);const first=d.open;assert.ok(first>.27&&first<.3);
 move(1);const half=d.open;assert.ok(half>.64&&half<1);
 assert.deepEqual([p.grip.x,p.grip.z],[latchPoint(d,1,-1).x,latchPoint(d,1,-1).z]);
 assert.ok(clearLine(site,{...a,x:.58},{...b,x:.58}));assert.ok(sounds.includes('scrape'));
 hand.release(p);stepDoor(d,false,1,[p]);assert.equal(d.open,half);
 p.x=.7;p.yaw=.4;
 move(1.7,-1,[p,{x:0,z:0}]);assert.ok(p.grip.blocked);assert.ok(d.open>.37);
 const blocked=d.open;move(.12,-1);assert.ok(d.open<blocked);
 hand.release(p);assert.equal(p.grip,null);
});
test('a hinged pair sweeps into the adjoining room and respects actual occupants',()=>{
 const {d,p,move,hand}=leafFixture(true);
 p.x=.22;p.z=-.42;
 const pos=latchPoint(d,1,-1);p.yaw=Math.atan2(pos.x-p.x,pos.z-p.z);
 assert.ok(nearestGrip([d],p));const bystander={x:.61,z:.84};
 move(.9,1,[p,bystander]);
 const stop=d.open;assert.ok(stop>.28&&stop<.46);assert.equal(p.grip.blocked,true);
 move(.26,1,[p,bystander]);assert.equal(d.open,stop);
 move(.64);assert.ok(d.open>stop+.1);
 assert.equal(doorSolids(d).length,20);hand.release(p);
 const before=d.open;d.pressureDelta=1;move(1);assert.equal(d.open,before);assert.equal(p.grip,null);
});
test('a power switch, weld, interlock or out-of-reach handle cannot be forced by hand',()=>{
 const {d,p,move}=leafFixture();
 for(const props of [{mode:'panel'},{mode:'crank'},{mode:'auto',welded:true},{welded:false,interlocked:true},{interlocked:false,sealed:true}]){
  Object.assign(d,props);move(.75);assert.equal(d.open,.27);assert.ok(!p.grip);
 }
 d.sealed=false;p.z=-4;assert.equal(nearestGrip([d],p),null);
 assert.equal(doorWanted(d,p,[],.05),null);
});
test('a crew member in the closing plane stops an automatic pair',()=>{
 const {d}=leafFixture();d.motion.jammed=false;d.open=1;
 for(let i=0;i<90;i++)stepDoor(d,false,.02,[{x:0,z:.12}]);
 assert.ok(d.motion.blocked&&d.open>.34);
 for(let i=0;i<90;i++)stepDoor(d,false,.02,[]);
 assert.equal(d.open,0);
});
test('deck B keeps the position of a manual door without restoring the previous holder',()=>{
 const {s,c}=ship('B'),d=s.doors.find(d=>d.motion.swing);
 assert.ok(d);d.open=.55;d.motion.hand=true;d.motion.velocity=.15;
 const b=ship('B',createCareer({},clone(c.save()))),v=b.s.doors.find(k=>k.id===d.id);
 assert.equal(v.open,.55);assert.equal(v.motion.velocity,0);assert.equal(v.motion.hand,false);
});
test('invalid plate, duplicated lock, invalid timers and invalid leaf travel fail before interaction',()=>{
 const {c}=ship();
 for(const mutate of [s=>s.pads[0].id='door/fake',s=>s.pads.push(s.pads[0]),s=>s.pads[0].lock=500,s=>s.doors[0].open=-1]){
  const raw=clone(c.save());mutate(raw.decks.doors.C);assert.throws(()=>ship('C',createCareer({},raw)));
 }
});
