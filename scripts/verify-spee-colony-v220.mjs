import test from 'node:test';
import assert from 'node:assert/strict';
import {createCareer} from '../src/spee/game/career.mjs';
import {createColonySite,createNav} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {readYard,landAt,groundWhy,cutOff,linesOf,ROOMS,ROCKS,TERRA_MAX,WEAR_DAY,palletsOf} from '../src/spee/game/settlement.mjs';
import {openYard,yardFacts,yardWork,createYardHand,turnHand,heldPiece,aimGround,roomPlan,BERTHS} from '../src/spee/game/colony-yard.mjs';
import {createDesk,factsOf,workFixture} from '../src/spee/game/aboard.mjs';
import {getStructureProfile} from '../src/spee/core/citybuilder-catalog.mjs';
import {t} from '../src/spee/game/text.mjs';
const found=()=>{const c=createCareer({name:'T'});c.foundColony();return c;};
const ground=c=>{const v=c.cityView(),site=createColonySite(v.grid,v.progress,c.yard.state),yard=openYard(site,c),w=createWalker(site,{fixtures:yard.fixtures});yard.bind(w.nav,w.npcs);return {c,site,yard,w,p:w.player,hand:createYardHand()};};
const fx=(g,id)=>g.yard.fixtures.find(q=>q.id===id),work=(g,id)=>yardWork(g.c,g.yard,g.hand,fx(g,id),g.p);
// Stands south of a cell and looks at its middle.
const face=(g,x,z,back=7)=>{const X=(x+.5)*5,Z=(z+.5)*5;Object.assign(g.p,{x:X,z:Z-back,yaw:0,y:g.site.ground(X,Z-back)});g.p.pitch=Math.atan2(g.site.ground(X,Z)-g.p.y-1.66,back);g.yard.aim(g.p,g.hand);return g.yard.spot;};
const put=(c,id)=>{const p=getStructureProfile(id);for(let z=-1;z<12;z++)for(let x=-6;x<8;x++)if(!c.yard.why(p.cellsW,p.cellsD,x,z)){const r=c.build(id,'frontier',x,z);assert.ok(r.ok,id+' '+r.reason);return c.cityView().grid.structures.at(-1).instanceId;}assert.fail('no room for '+id);};
const days=(c,n)=>{for(let i=0;i<n;i++)c.waitColony(24);};
const grown=()=>{const c=found(),s=structuredClone(c.save());s.city.settlers=20;return createCareer(c.profile,s);}; // Old enough for the second rank of buildings.
const total=s=>s.stock.ore/4+s.stock.metal/2+s.stock.panel; // Everything counted in panels.

test('an older save opens with a yard, and a yard survives a save',()=>{
 const c=found(),s=structuredClone(c.save());delete s.city.yard;const o=createCareer(c.profile,s);assert.equal(o.cityView().grid.structures.length,6);assert.ok(o.yard.state.stock.panel>0);
 assert.ok(o.yard.lay('hall',0,-2).ok);const b=createCareer(o.profile,structuredClone(o.save()));assert.deepEqual(b.yard.state.rooms,[{x:0,z:-2,k:'hall'}]);
 const bad=readYard({rooms:[{x:1.5,z:0,k:'hall'},{x:1,z:1,k:'vault'},{x:2,z:2,k:'hall'},{x:2,z:2,k:'lock'}],stock:{ore:-4,panel:'x'},terra:900,helpers:[{id:'a',kind:'tank'}]});assert.equal(bad.rooms.length,1);assert.equal(bad.stock.ore,10);assert.equal(bad.terra,TERRA_MAX);assert.equal(bad.helpers.length,0);
 assert.equal(createCareer({name:'T'}).yard,null);});

test('ground: rock is refused, a slope is refused until it is levelled, aboard as on foot',()=>{
 const c=found(),q=ROCKS[0],x=Math.floor(q.x/5),z=Math.floor(q.z/5);assert.equal(c.yard.why(1,1,x,z),'rock');assert.equal(c.build('CB-HAB-01','frontier',x,z).reason,'rock');
 let s=null;for(let i=-12;i<12&&!s;i++)for(let j=-6;j<12&&!s;j++)if(groundWhy(1,1,i,j,[])==='slope')s=[i,j];assert.ok(s);assert.equal(c.yard.lay('hall',...s).reason,'slope');assert.ok(c.yard.level(...s).ok);assert.equal(c.yard.level(...s).reason,'flat');assert.ok(c.yard.lay('hall',...s).ok);
 assert.equal(landAt(42,42),0);});

test('aiming: the staff finds the cell under the eyes and the plan refuses for clear reasons',()=>{
 const g=ground(found());assert.ok(work(g,'tool:staff').ok);assert.equal(heldPiece(g.c,g.hand).room,'hall');let q=yardFacts(g.c,g.yard,g.hand,face(g,0,-2),g.p);assert.deepEqual([q.gx,q.gz,q.can],[0,-2,true]);assert.equal(g.w.focus().fx,g.yard.spot);const r=fx(g,'tool:staff');Object.assign(g.p,{x:r.x,z:r.z-1.5,y:0,yaw:0,pitch:-.27});g.yard.aim(g.p,g.hand);assert.equal(g.w.focus().fx,r);
 assert.equal(yardFacts(g.c,g.yard,g.hand,face(g,0,-2,1),g.p).why,'me');assert.equal(yardFacts(g.c,g.yard,g.hand,face(g,0,-7,6),g.p).why,'way');assert.equal(yardFacts(g.c,g.yard,g.hand,face(g,0,0,7),g.p).why,'clash');
 g.p.pitch=.5;assert.equal(aimGround(g.site,g.p),null);
 const n=heldPiece(g.c,g.hand).room;turnHand(g.c,g.hand,'piece');assert.notEqual(heldPiece(g.c,g.hand).room,n);turnHand(g.c,g.hand,'family');assert.ok(heldPiece(g.c,g.hand).profile);
 assert.equal(work(g,'tool:blade').reason,'swap');assert.equal(work(g,'crate').reason,'hands');});

test('one record: what is laid on foot is on the table, and the table refuses the same ground',()=>{
 const g=ground(found()),d=createDesk();work(g,'tool:staff');turnHand(g.c,g.hand,'family');turnHand(g.c,g.hand,'family');const f=face(g,2,5,9),q=yardFacts(g.c,g.yard,g.hand,f,g.p);assert.equal(q.state,'site');assert.ok(q.can,q.why);const n=g.c.cityView().grid.structures.length;assert.ok(yardWork(g.c,g.yard,g.hand,f,g.p).ok);assert.equal(g.c.cityView().grid.structures.length,n+1);
 const plot={kind:'plot',act:['plot'],desk:d,at:{x:q.gx,z:q.gz}};assert.ok(factsOf(g.c,plot).on);
 g.c.yard.lay('hall',0,-2);plot.at={x:0,z:-2};assert.equal(factsOf(g.c,plot).why,'c_clash');const r=ROCKS[0];plot.at={x:Math.floor(r.x/5),z:Math.floor(r.z/5)};assert.equal(factsOf(g.c,plot).why,'c_rock');assert.equal(workFixture(g.c,plot).ok,false);});

test('a site takes pallets, grows by each one bolted, and opens without waiting',()=>{
 const g=ground(grown()),id=put(g.c,'CB-IND-03');g.yard.sync(true);const need=palletsOf(getStructureProfile('CB-IND-03'));let was=0;
 for(let i=0;i<need;i++){assert.equal(work(g,'works:'+id).reason,'pallet');assert.ok(work(g,'crate').ok);assert.ok(work(g,'works:'+id).ok);assert.equal(g.hand.tool,null);const b=work(g,'works:'+id);assert.ok(b.ok);const p=g.c.cityView().progress[id];assert.ok(p>was);was=p;assert.equal(b.done,i===need-1);}
 assert.equal(was,1);assert.equal(g.c.yard.pallets(id),null);g.yard.sync();assert.ok(fx(g,'panel:'+id));assert.equal(fx(g,'works:'+id),undefined);});

test('rooms join: walls outside, passages inside, a lock with two doors that never open together',()=>{
 const c=found();c.yard.state.stock.panel=40;for(const a of [['lock',0,-3],['hall',0,-2],['bunk',1,-2],['shop',0,-1]])assert.ok(c.yard.lay(...a).ok);const g=ground(c),pl=g.yard.plan;assert.equal(pl.cells.length,4);assert.equal(pl.doors.length,2);assert.ok(pl.doors.some(d=>d.outer));assert.equal(pl.walls.filter(w=>w.kind==='portal').length,2);assert.ok(pl.walls.some(w=>w.kind==='collar'));
 const v=c.cityView();assert.equal(v.yard.housing,2);assert.ok(v.yard.bodies[0].sealed);
 // On foot, by the outer door, through the lock and into the corridor.
 Object.assign(g.p,{x:2.5,z:-18});let both=0,pumped=false;for(let i=0;i<900&&g.p.z<-8;i++){g.w.step(1/30,{forward:1,yaw:0});g.yard.step(1/30,g.p);both=Math.max(both,Math.min(...g.site.doors.map(d=>d.open)));pumped||=g.yard.pumping();}assert.ok(g.p.z>=-8,'stopped at '+g.p.z);assert.ok(both<.03);assert.ok(pumped);
 // The far wall of the bunk room holds.
 Object.assign(g.p,{x:4,z:-7.5});for(let i=0;i<300;i++){g.w.step(1/30,{forward:1,yaw:Math.PI/2});g.yard.step(1/30,g.p);}assert.ok(g.p.x<9.8);
 // Shut in behind the only lock: the plan will not take the last way out.
 work(g,'tool:cutter');Object.assign(g.p,{x:2.5,z:-7.5});const s=g.yard.spot;Object.assign(s,{cx:0,cz:-3});assert.equal(yardFacts(c,g.yard,g.hand,s,g.p).why,'within');});

test('a lock always keeps an outer door',()=>{const l=[{x:0,z:0,k:'lock'},{x:1,z:0,k:'hall'},{x:-1,z:0,k:'hall'},{x:0,z:1,k:'hall'}];assert.equal(roomPlan(l,[]).dead,0);assert.equal(roomPlan([...l,{x:0,z:-1,k:'hall'}],[]).dead,1);});

test('lines: one tree for each trade; shutting a valve or losing a line stops what lies beyond',()=>{
 const c=found(),v=c.cityView(),l=linesOf(v.grid.structures);for(const k of ['power','water','air'])assert.ok(l.some(q=>q.kind===k));assert.deepEqual(v.yard.lone,{});const leaf=l.find(q=>q.kind==='power'&&!l.some(o=>o.kind==='power'&&o.a===q.b));c.yard.turnLine(leaf.id);assert.equal(c.cityView().yard.lone[leaf.b],'power');assert.equal(c.cityView().grid.structures.find(b=>b.instanceId===leaf.b).enabled,false);c.yard.turnLine(leaf.id);assert.deepEqual(c.cityView().yard.lone,{});
 c.yard.state.faults[leaf.id]=0;assert.equal(cutOff(v.grid.structures,c.yard.state).get(leaf.b),'power');const g=ground(c);assert.equal(work(g,'leak:'+leaf.id).reason,'live');assert.ok(work(g,'line:'+leaf.id).ok);assert.equal(c.yard.lineState(leaf.id),'mend');assert.ok(work(g,'leak:'+leaf.id).ok);assert.equal(c.yard.lineState(leaf.id),'shut');assert.ok(work(g,'line:'+leaf.id).ok);assert.equal(c.yard.lineState(leaf.id),'open');assert.deepEqual(c.cityView().yard.lone,{});
 const b=v.grid.structures[3].instanceId;assert.ok(work(g,'panel:'+b).off);assert.equal(c.cityView().grid.structures[3].enabled,false);assert.equal(work(g,'panel:'+b).off,false);});

test('every valve and leak can be reached and seen on the ground',()=>{const g=ground(found());for(const l of g.yard.lines){const n=g.w.nav;assert.ok(n.snap(l.valve.x,l.valve.z)>=0,l.id);for(const b of g.site.boxes)assert.ok(!(l.valve.x>b.min[0]&&l.valve.x<b.max[0]&&l.valve.z>b.min[2]&&l.valve.z<b.max[2]),l.id);}});

test('stock is conserved: pressed, unloaded, smelted, taken down, never created',()=>{
 const g=ground(found()),s=()=>g.c.yard.state,t0=total(s());assert.ok(work(g,'press').ok);assert.equal(total(s()),t0);s().stock.metal=1;assert.equal(work(g,'press').reason,'stock');assert.equal(g.c.yard.unload().ok,false);
 s().stock={ore:20,metal:0,panel:0,food:0};days(g.c,3);assert.ok(total(s())<=5);
 s().stock.panel=2;assert.ok(g.c.yard.lay('hall',0,-2).ok);assert.equal(s().stock.panel,0);assert.equal(g.c.yard.lay('hall',0,-3).reason,'stock');assert.equal(g.c.yard.strip(0,-2).panels,1);
 for(const r of Object.values(ROOMS))assert.ok(Math.ceil(r.cost/2)<=r.cost);});

test('a mine, a smelter and a press shop pass goods along, day after day',()=>{
 const c=grown(),s=c.yard.state;s.stock={ore:0,metal:0,panel:0,food:30};for(const id of ['CB-IND-01','CB-IND-03']){const b=put(c,id);while(c.yard.pallets(b)){c.yard.drop(b);c.yard.bolt(b);}}
 days(c,6);const a=c.yard.state.stock;assert.ok(a.ore+a.metal+a.panel>0,JSON.stringify([a,c.cityView().budget,c.cityView().yard.lone]));});

test('helpers cost stock and credits, wear out with work and stop until they are serviced',()=>{
 const g=ground(found());g.c.yard.state.stock.metal=40;assert.ok(work(g,'berth:0').ok);g.yard.sync(true);assert.equal(BERTHS[0],'drone');const h=g.c.yard.state.helpers[0];assert.equal(work(g,'berth:0').reason,'sound');
 const l=g.yard.lines[0].id;g.c.yard.state.faults[l]=Math.floor(g.c.state.day)-3;g.c.waitColony(24);assert.equal(g.c.yard.state.faults[l],undefined);assert.equal(g.c.yard.state.helpers[0].wear,WEAR_DAY);
 g.c.yard.state.helpers[0].wear=100;const o=g.yard.lines[1].id;g.c.yard.state.faults={[o]:Math.floor(g.c.state.day)};days(g.c,2);assert.ok(g.c.yard.state.faults[o]!==undefined);assert.ok(work(g,'berth:0').ok);assert.equal(g.c.yard.state.helpers[0].wear,0);assert.equal(h.kind,'drone');});

test('taking down: half a room, credits and panels for a building; living soil is slow and capped',()=>{
 const g=ground(found());g.c.yard.lay('bunk',0,-2);g.yard.sync(true);work(g,'tool:cutter');let f=face(g,0,-2,5);assert.equal(yardFacts(g.c,g.yard,g.hand,f,g.p).back,2);assert.ok(yardWork(g.c,g.yard,g.hand,f,g.p).ok);assert.equal(g.c.yard.state.rooms.length,0);
 const p=g.c.yard.state.stock.panel,cr=g.c.state.wallet.credits,b=g.c.cityView().grid.structures[3];g.yard.sync(true);f=face(g,b.gx,b.gz,7);assert.equal(yardFacts(g.c,g.yard,g.hand,f,g.p).building.instanceId,b.instanceId);assert.ok(yardWork(g.c,g.yard,g.hand,f,g.p).ok);assert.ok(g.c.yard.state.stock.panel>p);assert.ok(g.c.state.wallet.credits>cr);
 g.c.yard.state.terra=TERRA_MAX;days(g.c,2);assert.equal(g.c.yard.state.terra,TERRA_MAX);});

test('a colony left alone for two hundred days mends its lines and keeps its people',()=>{const c=found();let seen=0,low=99;for(let i=0;i<200;i++){days(c,1);seen+=Object.keys(c.yard.state.faults).length;const v=c.cityView();low=Math.min(low,v.settlers);}assert.ok(seen>0);assert.ok(low>=6,'fell to '+low);assert.ok(c.cityView().morale>40);});

test('council and bell are levers of the board; the window is gone; every word exists in both languages',async()=>{
 const g=ground(found());for(const k of ['council:fair_shares','council:bonus_rations','council:enforce_quota','bell'])assert.ok(fx(g,k));assert.ok(!g.site.stations.some(s=>s.id==='colony-post'));const f=yardFacts(g.c,g.yard,g.hand,fx(g,'council:fair_shares'),g.p);assert.equal(f.can,g.c.colonyLife().canMeet);
 const {readFileSync}=await import('node:fs'),src=readFileSync(new URL('../tools/spee-preview/colony-mode.mjs',import.meta.url),'utf8'),main=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');assert.ok(!main.includes('colonyPost'));
 const keys=[...new Set([...src.matchAll(/'(cb_[a-zA-Z_]+[a-zA-Z])'/g)].map(m=>m[1]))];assert.ok(keys.length>40);for(const k of [...keys,...['rock','slope','clash','way','me','noexit','within','flat','bounds','tier','funds','stock','space','hands','swap','nosite','far','hold','sound','full','pallet','live','tended','met','many'].map(w=>'cb_y_'+w)])for(const l of ['fr','en'])assert.ok(t(k,l)&&t(k,l)!==k,k+' '+l);});
