import test from 'node:test';
import assert from 'node:assert/strict';
import {createFieldEquipment} from '../tools/spee-preview/field-equipment.mjs';

function fixture(near=null){
 const G={mode:'field',panel:null,op:{sentryNear:near}},buttons=[],panels=[];
 const controls=createFieldEquipment({G,h:(tag,props,...children)=>({tag,props,children}),btn:(label,click,props)=>{const b={label,click,props};buttons.push(b);return b;},sheet:(...args)=>panels.push(args),hide:()=>{G.panel=null;},L:k=>k});
 return {G,buttons,panels,controls};
}

test('equipment controls preserve deploy and weapon reload away from a sentry',()=>{
 const {controls}=fixture(),input={turret:true,reload:true};controls.input(input,code=>code==='KeyJ');
 assert.equal(input.turret,true);assert.equal(input.reload,true);assert.equal(input.smartgunMode,true);assert.equal(input.sentryAction,undefined);
});

test('nearby sentry uses the accepted action without also firing or reloading the weapon',()=>{
 const {controls}=fixture({id:'s1'}),input={reload:true,fire:true,use:true,usePressed:true};controls.input(input,()=>false);
 assert.equal(input.sentryAction,'reload');assert.equal(input.reload,false);assert.equal(input.fire,false);assert.equal(input.use,false);assert.equal(input.usePressed,false);
 for(const [code,action] of [['KeyO','orient'],['KeyK','recover'],['KeyY','toggle']]){const i={};controls.input(i,c=>c===code);assert.equal(i.sentryAction,action);}
});

test('a gamepad smartgun-mode edge survives keyboard input processing',()=>{
 const {controls}=fixture(),input={smartgunMode:true,reload:false};controls.input(input,()=>false);
 assert.equal(input.smartgunMode,true);assert.equal(input.reload,false);
 controls.input(input,()=>false);assert.equal(input.smartgunMode,true);
 const next={};controls.input(next,()=>false);assert.equal(next.smartgunMode,false);
});

test('keyboard, gamepad and touch turret input opens actions and queues one real operation action',async()=>{
 const {controls,buttons,panels}=fixture({id:'s1',rounds:20,reserve:480,enabled:true}),input={turret:true};controls.input(input,()=>false);
 assert.equal(input.turret,false);await Promise.resolve();assert.equal(panels.length,1);
 buttons.find(b=>b.label==='ua_recover').click();const next={};controls.input(next,()=>false);assert.equal(next.sentryAction,'recover');
 const later={};controls.input(later,()=>false);assert.equal(later.sentryAction,undefined);
});

test('an equipment action queued for a previous mission cannot reach the next operation',async()=>{
 const {G,controls,buttons}=fixture({id:'s1',rounds:20,reserve:480,enabled:true});controls.input({turret:true},()=>false);await Promise.resolve();buttons.find(b=>b.label==='ua_recover').click();G.op={sentryNear:{id:'s2'}};
 const next={};controls.input(next,()=>false);assert.equal(next.sentryAction,undefined);
});

// Declared UI fixture: the real equipment controller, a paused panel and an authoritative command stub.
function commandFixture({available=true,near=null}={}){
 const units=[{id:'a',rounds:500,capacity:500,enabled:true,state:'searching',yaw:0,halfArc:Math.PI/2},{id:'b',rounds:73,capacity:500,enabled:false,state:'hold',yaw:.4,halfArc:Math.PI/2}],calls=[],buttons=[],panels=[],checkpoints=[];
 const context={id:'console',available,point:{x:0,y:1,z:0},units};
 const op={sentryNear:near,sentryCommandContext:()=>({...context,units:context.available?units.map(q=>({...q})):[]}),commandSentry:(id,command)=>{
  calls.push({id,command});if(!context.available)return {ok:false,reason:'range'};const q=units.find(q=>q.id===id);if(!q)return {ok:false,reason:'unit'};
  const enabled=command==='enable';if(q.enabled===enabled)return {ok:true,changed:false};q.enabled=enabled;return {ok:true,changed:true};
 }};
 const G={mode:'field',panel:null,op};
 const controls=createFieldEquipment({G,h:(tag,props,...children)=>({tag,props,children}),btn:(label,click,props)=>{const q={label,click,props};buttons.push(q);return q;},sheet:(...args)=>{panels.push(args);G.panel='panel';},hide:()=>{G.panel=null;},L:k=>k,checkpoint:current=>checkpoints.push({op:current,panel:G.panel,units:structuredClone(units)})});
 return {G,op,context,units,calls,buttons,panels,checkpoints,controls};
}

test('physical console E/touch-use and T edges open command controls and suppress competing actions',async()=>{
 for(const trigger of [{use:true,usePressed:true},{turret:true}]){
  const f=commandFixture(),input={fire:true,grenade:true,reload:true,...trigger};f.controls.input(input,()=>false);
  for(const key of ['fire','grenade','reload','use','usePressed','turret'])assert.equal(input[key],false,key);
  await Promise.resolve();assert.equal(f.G.panel,'panel');assert.equal(f.panels.length,1);assert.equal(f.panels[0][0],'ua_command');
  assert.equal(f.buttons.length,4);assert.deepEqual(f.calls,[]);assert.deepEqual(f.checkpoints,[]);
 }
});

test('holding use without a new edge cannot reopen the command panel or work an underlying device',async()=>{
 const f=commandFixture(),input={use:true,usePressed:false};f.controls.input(input,()=>false);await Promise.resolve();
 assert.equal(input.use,false);assert.equal(input.usePressed,false);assert.equal(f.panels.length,0);
});

test('the CRT has priority over a nearby emplacement menu and offers no remote reload or recovery',async()=>{
 const f=commandFixture({near:{id:'local',rounds:50,reserve:500,enabled:true}});f.controls.input({turret:true},()=>false);await Promise.resolve();
 assert.equal(f.panels.length,1);assert.equal(f.panels[0][0],'ua_command');assert.deepEqual(f.buttons.map(q=>q.label),['ua_enable','ua_disable','ua_enable','ua_disable']);
 assert.equal(f.buttons[0].props.disabled,true);assert.equal(f.buttons[1].props.disabled,false);assert.equal(f.buttons[2].props.disabled,false);assert.equal(f.buttons[3].props.disabled,true);
});

test('paused console changes save the accepted individual state immediately and avoid duplicate checkpoints',async()=>{
 const f=commandFixture();f.controls.input({usePressed:true},()=>false);await Promise.resolve();
 f.buttons[1].click();assert.deepEqual(f.calls,[{id:'a',command:'standby'}]);assert.equal(f.units[0].enabled,false);assert.equal(f.units[1].enabled,false);
 assert.equal(f.G.panel,'panel');assert.equal(f.checkpoints.length,1);assert.equal(f.checkpoints[0].panel,'panel');assert.equal(f.checkpoints[0].op,f.op);assert.equal(f.checkpoints[0].units[0].enabled,false);
 f.buttons[1].click();assert.equal(f.checkpoints.length,1);assert.deepEqual(f.units.map(q=>q.rounds),[500,73]);
});

test('a lost physical command context refuses a stale button and redraws without saving',async()=>{
 const f=commandFixture();f.controls.input({turret:true},()=>false);await Promise.resolve();const click=f.buttons[1].click;f.context.available=false;click();
 assert.deepEqual(f.calls,[{id:'a',command:'standby'}]);assert.equal(f.units[0].enabled,true);assert.deepEqual(f.checkpoints,[]);assert.equal(f.panels.length,2);assert.equal(f.buttons.length,4);
});

test('an old operation cannot open or receive a queued console interaction in a new mission',async()=>{
 const f=commandFixture();f.controls.input({usePressed:true},()=>false);f.G.mode='hub';await Promise.resolve();assert.equal(f.panels.length,0);
 f.G.mode='field';f.controls.input({usePressed:true},()=>false);await Promise.resolve();const click=f.buttons[1].click;f.G.op={sentryNear:null};click();assert.deepEqual(f.calls,[]);assert.deepEqual(f.checkpoints,[]);
});

test('unavailable consoles leave normal use and deployment inputs intact',async()=>{
 const f=commandFixture({available:false}),input={use:true,usePressed:true,turret:true,fire:true,reload:true};f.controls.input(input,()=>false);await Promise.resolve();
 for(const key of ['use','usePressed','turret','fire','reload'])assert.equal(input[key],true,key);assert.equal(f.panels.length,0);
});

test('a queued console edge is bound to the operation that received the native input',async()=>{
 const f=commandFixture();f.controls.input({usePressed:true},()=>false);f.G.op=commandFixture().op;await Promise.resolve();
 assert.equal(f.panels.length,0);assert.deepEqual(f.calls,[]);assert.deepEqual(f.checkpoints,[]);
});
