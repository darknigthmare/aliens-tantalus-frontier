import test from 'node:test';
import assert from 'node:assert/strict';
import {VESTA6_DECKS,createVesta6HubDeck,createVesta6HubSession} from '../src/spee/core/hub-vesta6.mjs';

test('VESTA-6 hub defines 4 traversable decks A..D with elevator power gate and emergency ladder fallback',()=>{
 assert.deepEqual(VESTA6_DECKS,['A','B','C','D']);
 for(const d of VESTA6_DECKS){
  const layout=createVesta6HubDeck(d);
  assert.equal(layout.deck,d);
  assert.ok(layout.stations.length>=3);
 }
 const hub=createVesta6HubSession();
 assert.equal(hub.state.deck,'B');
 assert.equal(hub.travelToDeck('A').method,'elevator');
 assert.equal(hub.state.deck,'A');
 // Cutting Deck D power disables elevator, forcing emergency ladder
 hub.setDeckPower('D',false);
 assert.equal(hub.state.lighting.D,'emergency');
 assert.equal(hub.travelToDeck('C').moved,false);
 const viaLadder=hub.travelToDeck('C',{useLadder:true});
 assert.equal(viaLadder.moved,true);
 assert.equal(viaLadder.method,'emergency_ladder');
});

test('VESTA-6 Deck D enforces strict EVA airlock interlock and Deck C prepares dropship kit',()=>{
 const hub=createVesta6HubSession();
 assert.equal(hub.requestPortal('eva-inner',true).accepted,true);
 hub.tick(1);
 assert.equal(hub.requestPortal('eva-outer',true).reason,'interlock');
 assert.equal(hub.requestPortal('eva-inner',false).accepted,true);
 hub.tick(1);
 assert.equal(hub.requestPortal('eva-outer',true).accepted,true);

 hub.travelToDeck('C');
 assert.equal(hub.state.readyForDrop,false);
 assert.equal(hub.interactStation('armory-m41a').ok,true);
 assert.equal(hub.state.readyForDrop,true);
});

test('VESTA-6 hub checkpoint restores exact deck, power, visited stations, and rejects malformed saves',()=>{
 const hub=createVesta6HubSession();
 hub.travelToDeck('C');
 hub.interactStation('armory-m41a');
 hub.setDeckPower('A',false);
 const saved=hub.checkpoint();
 const restored=createVesta6HubSession(saved);
 assert.equal(restored.state.deck,'C');
 assert.equal(restored.state.readyForDrop,true);
 assert.equal(restored.state.lighting.A,'emergency');
 assert.deepEqual(restored.state.stationsVisited,['armory-m41a']);
 assert.throws(()=>createVesta6HubSession({...saved,version:99}),/Invalid VESTA-6 hub checkpoint/);
});
