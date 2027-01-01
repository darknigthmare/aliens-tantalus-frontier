import assert from 'node:assert/strict';
import {test} from 'node:test';
import {HULLS,BOARD_SYSTEMS,boardLoad} from '../src/spee/game/shipyard.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {strikeCraft,SYSTEMS} from '../src/spee/game/patrol-motion.mjs';
import {createCareer,loadCareer,saveCareer} from '../src/spee/game/career.mjs';
import {hullToDeck,patrolPlan,roomLabel,ROOM_LABELS} from '../src/spee/game/patrol-plans.mjs';
import {controlLabel,statusText} from '../src/spee/game/patrol-interior-labels.mjs';

const plans=HULLS.map(q=>patrolPlan(q)).filter(Boolean);
const duty=(key='vesta-6',opt={})=>createPatrol({trial:true,avp:true,id:'hull-'+key,...opt});
const copy=s=>JSON.parse(JSON.stringify(s.checkpoint()));
const resume=s=>createPatrol({trial:true,avp:true},copy(s));
function run(s,seconds,i={}){for(let n=0;n<Math.ceil(seconds*10);n++)s.step(.1,i);}
function command(s,key,arg){
 const result=s.command(key,arg);assert(result.ok,s.s.id+' '+key+' '+result.reason);return result;
}
function begin(s){
 command(s,'cabin');run(s,4.6);assert(s.ship.inBridge(),s.s.id);assert.equal(s.s.camera,'cockpit');
 return s;
}
const current=s=>hullToDeck(s.ship.plan,s.s.player.local);
function turn(s,yaw,pitch=0){
 const t=yaw-current(s).yaw,a=Math.atan2(Math.sin(t),Math.cos(t)),b=pitch-s.s.player.pitch;
 for(let i=0;i<2;i++)s.step(.017,{lookX:a*.5,lookY:b*.5});
}
function walk(s,x,z,crawl=false){
 const from=current(s);if(Math.hypot(x-from.x,z-from.z)<.024)return;
 turn(s,Math.atan2(x-from.x,z-from.z));
 for(let n=0;n<180;n++){
  const p=current(s),len=Math.hypot(x-p.x,z-p.z);if(len<.024)return;
  s.step(Math.min(.145,len/(crawl?1.32:2.92)),{forward:1,vertical:crawl?-1:0});
 }
 assert.fail(s.s.id+' '+s.ship.state.deck+' held at '+JSON.stringify([from,current(s),x,z]));
}
const lookup=(s,op,k)=>s.ship.plan.decks[s.ship.state.deck].consoles.find(c=>c.op===op&&(k===undefined||c.target===k));
function face(s,c){
 const d=current(s);
 turn(s,Math.atan2(c.x-d.x,c.z-d.z),Math.atan2((c.layer??1.19)-1.61,Math.hypot(d.x-c.x,d.z-c.z)));
 assert.equal(s.ship.target()?.id,c.id,s.s.id+' '+c.id+' '+c.op);
}
function visit(s,c){
 assert(c,s.s.id+' missing control');
 const plan=s.ship.plan,d=plan.decks[c.deck],r=d.rooms.find(r=>r.id===c.roomId);
 const side=c.side,x=c.x-side*(plan.compact?1.08:1.28),z=c.z+(side?0:c.back?1.3:-1.3);
 const points=[];
 if(plan.compact||!side)points.push([0,z]);
 else if(r.side)points.push([0,(r.z0+r.z1)*.5],[x,(r.z0+r.z1)*.5]);
 else points.push([0,plan.gate+(d.index===0?.81:2.16)],[x,plan.gate+(d.index===0?.81:2.16)]);
 for(const point of points)walk(s,...point);
 walk(s,x,z);face(s,c);
 return ()=>{for(const pt of [...points].reverse())walk(s,...pt);};
}
function activate(s,seconds=5){
 command(s,'use');run(s,seconds);
}
function travel(s,index,op='lift'){
 const sign=Math.sign(index-s.ship.state.deck);
 while(s.ship.state.deck!==index){
  const k=s.ship.state.deck+sign,c=lookup(s,op,k),back=visit(s,c);
  activate(s,4);
  assert.equal(s.ship.state.deck,k);assert(!s.ship.busy);
  back();
 }
}
test('V226 53 records retain their access rules, duty scopes, vehicle alias and three remote sites',()=>{
 assert.equal(HULLS.length,53);assert.equal(plans.length,49);assert.equal(plans.filter(q=>HULLS.find(h=>h.id===q.id).chapter==='service').length,7);
 assert.equal(plans.reduce((n,q)=>n+q.decks.length,0),168);
 for(const q of HULLS){
  const sim=duty(q.key);assert.equal(!!sim.ship,!!patrolPlan(q));
  if(!q.top){assert.equal(sim.role(),'remote');assert(!sim.command('cabin').ok);assert.equal(sim.model().shape,'probe');}
  if(q.key==='ud4l'){assert(sim.chart.nested);assert(sim.cargo);assert(sim.flightDeck);assert(!sim.ship);}
  if(q.trial)assert.throws(()=>createPatrol({id:q.id,avp:true}));
 }
 assert.throws(()=>createPatrol({id:'hull-avp-contact',trial:true}));assert(!duty('vesta-6',{trial:false}).ship.trial);
});
test('V226 2,097 controls approached by walking through real doorways, all 168 decks and 49 helms',()=>{
 let consoles=0;
 for(const plan of plans){
  let s=duty(plan.key);command(s,'cabin');run(s,.48);s=resume(s);run(s,4.5);
  for(const d of plan.decks){
   travel(s,d.index);
   for(const c of d.consoles){
    const exit=visit(s,c);consoles++;
    assert.equal(s.ship.read().zone.id,c.roomId,plan.id+' '+c.id);
    for(const lang of ['fr','en']){
     assert(Object.hasOwn(ROOM_LABELS,c.room));
     assert(roomLabel(c.room,lang));
     assert(controlLabel(c,lang));
     if(c.op==='socket')assert(statusText(c,s.ship.status(c),lang));
    }
    const restored=resume(s);assert.equal(restored.ship.target()?.id,c.id,plan.id+' '+c.id);
    exit();
   }
   for(const gate of d.doors)assert.equal(gate.deck,d.index);
  }
  travel(s,0,'ladder');
  walk(s,0,plan.gate+(plan.compact?.57:1.19));
  command(s,'seat',0);run(s,4.8);s=resume(s);
  assert.equal(s.role(),'driver');assert.equal(s.s.seat.index,0);assert(!s.s.crew.some(m=>m.mount?.index===0));
  assert.deepEqual(s.s.player.local,s.deck.cabs.main.seats[0]);
 }
 assert.equal(consoles,2097);
});

test('Breakers on the eight physical sockets control the fitted order and never mutate the original rack',()=>{
 const row=[0,1,2,3].flatMap(d=>BOARD_SYSTEMS.filter(m=>m.deck===d).sort((a,b)=>a.power-b.power).slice(0,2).map(m=>m.id));
 const {ports}=boardLoad(row),board={rack:row,ports,isolated:[],connected:[row[0]],reactor:100};
 const original=JSON.stringify(board);let s=begin(duty('vesta-6',{board}));
 for(const d of s.ship.plan.decks){
  travel(s,d.index);
  for(const c of d.consoles.filter(v=>v.op==='socket')){
   const exit=visit(s,c),u=s.ship.status(c),item=u.item,id=item.id,base=s.ship.power.live;
   assert(!u.isolated&&!u.shed);
   command(s,'use');run(s,.41);const r=resume(s);run(s,1);run(r,1);
   assert.deepEqual(s.ship.power,r.ship.power);assert(s.ship.status(c).isolated);
   assert.equal(s.ship.power.live,base-item.power-(id===row[0]?item.uplink:0));
   assert.deepEqual(s.s.effects,s.ship.power.effects);
   activate(s,1.3);assert.equal(s.ship.power.live,base);exit();
  }
 }
 assert.equal(JSON.stringify(board),original);
 const b={...board,rack:[...row].reverse()};
 assert.throws(()=>createPatrol({trial:true,board:b},copy(s)));
});
test('Fault exercise, low-power interlock, aft ladder, one local repair, preserved progress and no seat bypass',()=>{
 let s=begin(duty()),back=visit(s,lookup(s,'diagnose'));
 activate(s,1.6);assert(s.ship.state.confirm>0);assert(!s.ship.read().failure);
 activate(s,1.6);const f=s.ship.read().failure;assert.equal(f.key,'port');assert(f.pct<16);
 back();back=visit(s,lookup(s,'lift',1));assert.equal(s.command('use').reason,'deckBackup');back();
 travel(s,3,'ladder');
 assert.equal(s.command('leave').reason,'deckBridge');assert.equal(s.command('seat',0).reason,'deckBridge');assert(s.ship.aboard());
 back=visit(s,lookup(s,'port'));const hp=s.s.main.hp;
 activate(s,1.7);assert.equal(s.s.main.kits,3);assert.equal(s.command('patch').reason,'busy');
 turn(s,0);assert(!s.ship.busy);assert.equal(s.s.main.kits,3);
 face(s,lookup(s,'port'));activate(s,2.4);const saved=resume(s);
 run(saved,2.4);run(s,2.4);assert.deepEqual(saved.s.main,s.s.main);
 assert.equal(s.s.main.kits,2);assert.equal(s.s.main.systems.port,100);assert.equal(s.s.main.hp,hp);
 assert.equal(s.command('use').reason,'deckIntact');assert.equal(s.s.main.kits,2);
 back();back=visit(s,lookup(s,'lift',2));activate(s,.9);assert(s.ship.read().transit);
 const car=resume(s);assert.equal(s.command('seat').reason,'busy');run(car,2);run(s,2);assert.equal(s.ship.state.deck,2);
 assert.deepEqual(car.s.player.local,s.s.player.local);
 back();travel(s,3,'hoist');travel(s,0);assert.equal(s.ship.state.deck,0);
});
test('Real hull damage is local, consumes one technical kit, follows side-engine output and restores gear wheels',()=>{
 for(const key of SYSTEMS){
  const s=begin(duty()),v=s.s.main;
  strikeCraft(v,s.model(),key,30);s.step(.1);
  travel(s,s.ship.plan.consoles.find(c=>c.op===key).deck);
  const c=lookup(s,key),back=visit(s,c),prior={...v.systems};
  assert(s.ship.status(c).pct<100);activate(s);assert.equal(v.kits,2);
  assert.equal(v.systems[key],100);for(const n of SYSTEMS)if(n!==key)assert.equal(v.systems[n],prior[n]);
  if(key==='gear')assert(v.wheels.every(n=>n===100));if(key==='hull')assert.equal(v.hp,s.model().hull);
  assert.equal(v.engine,100);back();
 }
 const s=begin(duty('eev')),v=s.s.main;v.kits=1;
 strikeCraft(v,s.model(),'port',18);strikeCraft(v,s.model(),'sensors',38);
 const c=lookup(s,'restore');visit(s,c);assert.equal(s.ship.status(c).key,'sensors');
 activate(s);assert.equal(v.systems.sensors,100);assert(v.systems.port<100);assert.equal(v.kits,0);
 assert.equal(s.command('use').reason,'deckParts');
});
test('Walking in a turning automatic platform stays relative to the deck and cannot take over a route',()=>{
 const s=duty();command(s,'go');run(s,.3);const was=s.s.main.z;
 begin(s);const v=s.s.main;
 assert(v.z!==was);assert.equal(v.helm,'auto');assert(s.s.path);
 const yaw=current(s).yaw;
 run(s,2,{forward:1,takeOver:true});assert.equal(current(s).yaw,yaw);assert.equal(v.helm,'auto');
 assert(!s.ship.inBridge());assert(!s.command('seat',0).ok);
 run(s,40);assert(v.moored);assert.equal(s.s.visited.length,2);
 const other=resume(s);assert.equal(other.ship.read().zone.key,s.ship.read().zone.key);
});
test('A ladder outage cannot strand the walker in the duct or on the wrong side of a pressure door',()=>{
 const s=begin(duty());travel(s,3);const deck=s.ship.plan.decks[3],hole=deck.ducts[0];
 const z=hole.z+s.ship.plan.bay*.5;
 walk(s,0,z);walk(s,hole.x,z);turn(s,Math.PI);
 run(s,2.3,{forward:1});assert(current(s).z>hole.z+.23);
 walk(s,hole.x,hole.z,true);run(s,.25);assert(s.s.player.crouch);
 const r=resume(s);walk(r,hole.x,hole.z-1,true);run(r,.1);assert(!r.s.player.crouch);assert.equal(r.ship.read().zone.key,'cooling');
});
test('Legacy single-room saves migrate. Invalid local state, transfer destinations, forged work and sockets are rejected',()=>{
 const s=begin(duty('nostromo'));const cp=copy(s);delete cp.state.interior;
 Object.assign(cp.state.player.local,{x:1,y:6,z:0});
 const old=createPatrol({trial:true},cp);
 assert(old.ship.inBridge());assert.equal(old.ship.plan.decks.length,3);
 const t=begin(duty());visit(t,lookup(t,'lift',1));activate(t,.35);
 for(const edit of [
  b=>b.interior.deck=3,b=>b.interior.deck=4,b=>b.interior.doors[3]=3,b=>b.interior.work.elapsed=9,
  b=>b.interior.work.id='A1-200',b=>b.interior.work.key='guard',b=>b.interior.work.duration=.01,
  b=>b.interior.overrides=['bogus'],b=>b.player.local.x=44,b=>b.player.local.y+=.23,
  b=>b.interior.trim=500,b=>b.kits=8,b=>b.interior.id='hull-auriga',
 ]){
  const bad=copy(t);edit(bad.state);assert.throws(()=>createPatrol({trial:true},bad));
 }
});

test('Actual career round trips during transfers, local isolation and passage between decks keep the same duty book',()=>{
 let c=createCareer();assert(c.duty.fit('module-001').ok);
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const balance=c.state.wallet.req,progress=c.nextTask();
 let s=c.duty.launch('hull-vesta-6').patrol;
 const crew=s.s.crew.map(m=>m.id),consumed=c.duty.yard.load.live;
 function cycle(){
  const before=copy(s);saveCareer(storage,'1',c);c=loadCareer(storage,'1');
  assert(c.duty.active);assert(!c.duty.launch('hull-vesta-6').ok);
  s=c.duty.resume();assert.deepEqual(copy(s),before);
  assert.deepEqual(s.s.crew.map(m=>m.id),crew);assert.equal(c.state.wallet.req,balance);
  assert.equal(c.duty.yard.load.live,consumed);
 }
 for(const i of [1,2,0,-1]){
  command(s,i<0?'cabin':'seat',i);run(s,.26);assert(s.s.transfer);cycle();run(s,4.5);
  assert.equal(s.s.seat.index,i);
 }
 visit(s,lookup(s,'socket'));command(s,'use');run(s,.4);
 cycle();run(s,1);assert.equal(s.ship.power.live,0);assert.equal(c.duty.yard.load.live,consumed);
 walk(s,current(s).x,s.ship.plan.gate+.81);walk(s,0,s.ship.plan.gate+.81);
 visit(s,lookup(s,'lift',1));activate(s,.6);assert(s.ship.read().transit);cycle();run(s,2.4);
 assert.equal(s.ship.state.deck,1);assert.equal(s.ship.power.live,0);
 turn(s,-Math.PI*.5);face(s,lookup(s,'lift',0));activate(s,2.6);assert.equal(s.ship.state.deck,0);
 const d=s.ship.plan.decks[0],r=d.rooms.find(r=>r.key==='lift');
 walk(s,current(s).x,(r.z0+r.z1)/2);walk(s,0,(r.z0+r.z1)/2);walk(s,0,s.ship.plan.gate+1);
 command(s,'seat',0);run(s,.2);cycle();run(s,4.5);
 command(s,'leave');run(s,.21);cycle();run(s,4.5);
 assert.equal(s.role(),'marine');
 command(s,'board');run(s,.19);cycle();run(s,4.5);assert(s.pilot());
 command(s,'leave');run(s,4.5);const end=c.duty.finish();assert(end.ok);assert(!c.duty.finish().ok);
 assert.equal(c.duty.yard.load.live,consumed);assert.equal(c.nextTask(),progress);
});
test('Transfer endpoint and ownership tampering is refused before a remote seat can be taken',()=>{
 const s=begin(duty());command(s,'seat',2);run(s,.5);
 for(const edit of [
  b=>b.transfer.path.at(-1).x+=1,b=>b.transfer.path[0].z=-80,b=>b.transfer.path[1].x=5,
  b=>b.transfer.to.index=1,b=>b.transfer.kind='board',b=>b.transfer.unit='apc',b=>b.seat=null,
 ]){
  const bad=copy(s);edit(bad.state);assert.throws(()=>createPatrol({trial:true},bad));
 }
});
test('Service hull roles feed the actual cargo ledger, survey, ammunition, crew health, cooling and fuel',()=>{
 const survey=begin(duty('courlis'));
 command(survey,'scan');const initial=[...survey.s.surveyed];run(survey,3.8);
 visit(survey,lookup(survey,'scan'));activate(survey,1.3);
 assert(survey.s.surveyed.length>initial.length);assert.equal(new Set(survey.s.surveyed).size,survey.s.surveyed.length);
 const medical=begin(duty('marguerite',{crew:[{id:'patient',name:'P',hp:17}]}));travel(medical,1);
 visit(medical,lookup(medical,'triage'));activate(medical,3);assert.equal(medical.s.kits,1);assert.equal(medical.s.crew[0].hp,93);
 const triage=resume(medical);assert.equal(triage.s.crew[0].hp,93);assert.equal(triage.s.kits,1);
 const escort=begin(duty('falaise')),mount=escort.s.main;mount.rounds=5;
 travel(escort,2);visit(escort,lookup(escort,'reload'));activate(escort,4);assert.equal(mount.rounds,120);assert.equal(mount.belts,2);
 const freight=begin(duty('halde'));travel(freight,2);visit(freight,lookup(freight,'freight'));activate(freight,2);
 assert.equal(freight.s.freight.task.id,'pack-dock');assert.equal(freight.s.shipments[0].location,'dock');
 run(freight,freight.s.freight.task.duration+1);
 assert.equal(freight.s.shipments.filter(v=>v.location==='main').length,1);assert(freight.s.main.load>0);
 const freighter=begin(duty('tadorne')),v=freighter.s.main;travel(freighter,3);
 const leave=visit(freighter,lookup(freighter,'trim')),fuel=v.fuel;
 activate(freighter,2.3);assert.equal(freighter.ship.consumption,.7);assert.equal(v.fuel,fuel-1);
 assert.equal(freighter.command('use').reason,'deckLive');leave();
 command(freighter,'go');const baseline=resume(freighter);baseline.ship.state.trim=0;
 run(freighter,9);run(baseline,9);assert(freighter.s.main.fuel>baseline.s.main.fuel);
 const defender=begin(duty('brisant'));visit(defender,lookup(defender,'guard'));activate(defender,1.4);
 assert.equal(defender.ship.shield,7);
 const d=resume(defender);run(d,65);assert.equal(d.ship.shield,0);
});
