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
