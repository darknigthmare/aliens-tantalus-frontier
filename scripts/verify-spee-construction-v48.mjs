import test from 'node:test';import assert from 'node:assert/strict';import {createEconomy} from '../src/spee/core/economy.mjs';import {createBase,placeBuilding,setBuildingEnabled,powerBudget,removeBuilding} from '../src/spee/core/construction.mjs';
const p={id:'generator',width:2,height:2,power:10,cost:{metal:3}};const base=()=>createBase('b',createEconomy({metal:10}));
test('placement consumes materials immutably',()=>{const s=base(),r=placeBuilding(s,p,{id:'g',x:0,y:0});assert.equal(r.economy.stocks.metal,7);assert.equal(s.economy.stocks.metal,10);});
test('overlap rejected and adjacency allowed',()=>{const s=placeBuilding(base(),p,{id:'g',x:0,y:0});assert.throws(()=>placeBuilding(s,p,{id:'h',x:1,y:1}));assert.equal(placeBuilding(s,p,{id:'h',x:2,y:0}).buildings.length,2);});
test('shortage rejects placement',()=>assert.throws(()=>placeBuilding(createBase('b',createEconomy()),p,{id:'g',x:0,y:0})));
test('power budget and switching',()=>{let s=placeBuilding(base(),p,{id:'g',x:0,y:0});s=placeBuilding(s,{...p,id:'lab',power:-12},{id:'l',x:2,y:0});assert.equal(powerBudget(s).adequate,false);assert.equal(powerBudget(setBuildingEnabled(s,'l',false)).adequate,true);});
test('demolition does not refund resources',()=>{const s=placeBuilding(base(),p,{id:'g',x:0,y:0});assert.equal(removeBuilding(s,'g').economy.stocks.metal,7);});
