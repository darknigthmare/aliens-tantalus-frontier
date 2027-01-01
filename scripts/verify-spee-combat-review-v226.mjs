import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELD_HZ,createFieldClock,recordField,replayField,fieldSample} from '../src/spee/game/field-recorder.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {missionById,TRAINING} from '../src/spee/game/catalog.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
import {createCareer,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
const m56='m56_smartgun',m41='m41a_pulse_rifle',pistol='m4a3_service_pistol';
const range=(id=m56,course='line')=>rangeOptions(loanGun(id),{},course);
const check=(op,run)=>{
 assert.equal(run.error,null);
 assert.equal(run.verified,true);
 assert.equal(fieldSample(run.op),fieldSample(op));
 assert.deepEqual(run.op.checkpoint(),op.checkpoint());
 assert.deepEqual(run.op.result(),op.result());
 assert.deepEqual(run.op.enemies.map(q=>[q.id,q.x,q.y,q.z,q.yaw,q.hp]),op.enemies.map(q=>[q.id,q.x,q.y,q.z,q.yaw,q.hp]));
};

test('fixed steps retain a tap between 144 Hz frames and never replay edges on catch-up',()=>{
 for(const rate of [15,30,50,59,60,90,120,144,240]){
  const clock=createFieldClock(),rows=[];
  for(let f=0;f<rate*4;f++){
   const i={yaw:.25,side:.42,aim:true,smartgunBrace:!f,fire:!f,dropMag:!f,gripR:!f,usePressed:!f,
    sentryAction:f?null:'reload',instrument:f?null:'pups'};
   clock.run(1/rate,i,p=>rows.push(p));
   assert.equal(i.dropMag,!f);
  }
  assert.equal(rows.length,4*FIELD_HZ,rate+' Hz');
  for(const key of ['smartgunBrace','dropMag','gripR','usePressed','sentryAction','instrument']){
   assert.ok(rows[0][key]);assert.equal(rows.filter(p=>p[key]).length,1,key);
  }
  assert.ok(rows[0].fire&&rows.every(p=>p.yaw===.25&&p.aim&&p.side===.42));
  assert.equal(clock.run(3.9,{use:true},()=>true),6);
  assert.equal(clock.run(.1,{},()=>false),1);
  assert.equal(clock.run(0,{},()=>true),0);
 }
});

test('one continuous burst has identical accepted bullets and weapon state at 15, 60 and 144 frames/s',()=>{
 const final=[];
 for(const rate of [15,60,144]){
  const opts=range(),op=createFieldOperation(opts),rec=recordField(op,opts);
  for(let f=0;f<rate*4;f++)rec.step(1/rate,{pitch:.14,yaw:.24,aim:f>=rate&&f<2*rate,
    fire:f>=rate&&f<3*rate,smartgunBrace:f===0});
  assert.ok(op.player.shots>9);assert.equal(rec.length,FIELD_HZ*4);
  const clip=rec.finish();assert.ok(clip.rows.length<=7);assert.equal(clip.cues.length,1);
  final.push([fieldSample(op),op.player.shots,op.arsenal.rounds()]);
  const run=replayField(clip);
  run.advance(9999);check(op,run);
 }
 assert.deepEqual(final[0],final[1]);assert.deepEqual(final[1],final[2]);
});

test('M56 fold, fire, transfer to a pistol and recoverable weapon serial survive rewinds and scrubbing',()=>{
 const opts=range(),op=createFieldOperation(opts),rec=recordField(op,opts);
 const checkpoints=[],events=[];
 for(let f=0;f<342;f++){
  if(f===173)assert.equal(op.switchWeapon(pistol),true);
  if(f===257)assert.equal(op.dropWeapon(),true);
  rec.tick({forward:f>110?-.13:.05,side:f>220?-.3:0,smartgunBrace:f===0,fire:f>35&&f<120,aim:f>60&&f<97,
    yaw:.1+Math.sin(f*.008)*.5,pitch:-.17,checkAmmo:f===280});
  checkpoints.push(fieldSample(op));events.push(...op.drain().map(q=>q.type));
 }
 const expected=op.checkpoint(),clip=rec.finish(),run=replayField(clip),played=[];
 assert.equal(clip.actions.length,2);
 assert.ok(op.arsenal.isDropped(pistol));assert.ok(events.includes('weaponDrop'));
 for(const n of [3,65,191,120,63])run.advance(n,list=>played.push(...list.map(q=>q.type)));
 assert.deepEqual(played,events);check(op,run);
 for(const t of [0,1,132,22,126,244,258,342,340,122,342]){
  do{run.seek(t,17);}while(run.tick<t&&run.error===null);
  assert.equal(run.tick,t);assert.equal(run.error,null);
  if(t)assert.equal(fieldSample(run.op),checkpoints[t-1]);
 }
 run.op.player.health=1;
 assert.deepEqual(op.checkpoint(),expected);
 run.rewind();run.advance(342);check(op,run);
});

test('the recorder retains between-step decisions and real scoped shots in several C-02 courses',()=>{
 for(const [weapon,course] of [[m41,'recovery'],['m42a_scope_rifle','select'],['m83_sadar','drift'],[m41,'blackout']]){
  const opts=range(weapon,course),op=createFieldOperation(opts),rec=recordField(op,opts);
  for(let n=0;n<128;n++){
   rec.tick({fire:n===37,aim:n<62,pitch:.055,yaw:.21,torch:n===8,jump:n<16,tracker:n===72,
    toggleOptic:n===8,instrument:n===94?'pups':null});
   op.drain();
  }
  const run=replayField(rec.finish());run.advance(1000);check(op,run);
 }
 const choice={...TRAINING[0],objectives:[{id:'decision',type:'choice',options:[['yes','Oui','Yes']]}]};
 const opts={mission:choice,seed:113},op=createFieldOperation(opts),rec=recordField(op,opts);
 rec.tick({});assert.equal(op.choose('yes'),true);
 rec.tick({forward:.2});
 const run=replayField(rec.finish());run.advance(10);check(op,run);
});

test('a saved career can replay a fresh operation and a resumed squad without writing progress',()=>{
 const slot=new Map(),storage={getItem:k=>slot.get(k),setItem:(k,v)=>slot.set(k,v)};
 const c=createCareer({name:'Playback',seed:2199});saveCareer(storage,'1',c);
 const first=structuredClone(slot);
 const source={mission:missionById('ch08-solstice-hive'),squad:['mensah','marceau','alden3'],seed:426};
 const start=createFieldOperation(source);
 for(let i=0;i<34;i++)start.step(.03,{yaw:.32,forward:.4});
 for(const opts of [source,{...source,resume:start.checkpoint()}]){
  const op=createFieldOperation(opts);
  op.player.health=77;
  const rec=recordField(op,opts);
  op.command('hold');op.fireteam.rearm(op.mates[0].id,false);
  const view={x:op.player.x-1,z:op.player.z+3};
  for(let f=0;f<147;f++){
   if(f===54){op.command('advance',view);view.z+=40;}
   rec.tick({torch:f===31,tracker:f===101,forward:f<73?.3:0,pitch:0,yaw:.12});op.drain();
  }
  const clip=rec.finish();assert.equal(clip.actions.length,2);
  const run=replayField(clip);run.advance(Infinity);check(op,run);
 }
 assert.deepEqual(slot,first);assert.equal(loadCareer(storage,'1').profile.name,'Playback');
});

test('a diverging feed is stopped at the next control sample, a local rewind reconstructs a clean timeline',()=>{
 const opts=range(),op=createFieldOperation(opts),rec=recordField(op,opts);
 for(let i=0;i<260;i++)rec.tick({});
 const clip=rec.snapshot(),run=replayField(clip);
 run.advance(17);run.op.player.shots++;
 run.advance(50000);assert.equal(run.error,120);assert.equal(run.verified,false);assert.equal(run.tick,120);
 run.seek(0);run.advance(50000);check(op,run);
 assert.throws(()=>replayField(structuredClone(clip)),/Unknown field/);
 assert.equal(recordField(op,{...opts,m577Cargo:{}}),null);
 assert.equal(recordField(op,{...opts,patrolSite:{}}),null);
 assert.equal(recordField(op,{...opts,onLiveUpdate(){}}),null);
});

test('capped recording releases command listeners and never interrupts the original mission',()=>{
 const opts=range(),op=createFieldOperation(opts),original=op.command,rec=recordField(op,opts,{limit:36});
 for(let i=0;i<64;i++)rec.tick({forward:.37});
 assert.equal(rec.length,36);assert.ok(rec.full);assert.ok(op.time>1);assert.equal(op.command,original);
 const clip=rec.finish(),run=replayField(clip);run.advance(64);
 assert.ok(clip.truncated);assert.equal(run.verified,true);
 assert.ok(run.op.time<op.time);
});
