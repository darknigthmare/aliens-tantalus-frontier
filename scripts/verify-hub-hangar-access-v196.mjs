import assert from 'node:assert/strict';
import test from 'node:test';
import {HubGame,HUB_DECKS} from '../src/hub-game.js';
import {DROPSHIP_HANGAR_ART_V55} from '../src/hub-art-runtime-v55.js';
import {getHubVehiclePlacementV136} from '../src/hub-prop-placements-v136.js';
import {getHubHangarBoothAccessV196,canUseHubHangarBoothV196} from '../src/hub-hangar-access-v196.js';
const room=HUB_DECKS[3].rooms[0],actor=DROPSHIP_HANGAR_ART_V55.controlBooth;
const player=(feet=316)=>({x:1056,y:feet-92,w:44,h:92,grounded:true,climbing:false});
const native=p=>Object.assign(Object.create(HubGame.prototype),{player:p,currentRoom:()=>room}).nearestInteraction();
test('the real native booth E owner is reachable only from its actual operating deck and never the floor or a jump beneath it',()=>{
  const before=structuredClone(actor),a=getHubHangarBoothAccessV196(room,actor);assert.equal(a.supportY,316);assert.equal(a.interactionBounds.x,actor.interactionBounds.x);assert.equal(a.interactionBounds.w,actor.interactionBounds.w);
  for(const p of [player(624),player(440),{...player(400),grounded:false},{...player(),grounded:false,climbing:true}]){assert.equal(canUseHubHangarBoothV196(room,actor,p),false);assert.notEqual(native(p)?.id,actor.id);}
  for(const p of[player(),{...player(),y:264,h:52}]){assert.equal(canUseHubHangarBoothV196(room,actor,p),true);const action=native(p);assert.equal(action.id,actor.id);assert.equal(action.action,actor.action);}
  assert.deepEqual(actor,before);assert.deepEqual(getHubVehiclePlacementV136(room,actor).interactionBounds,a.interactionBounds);assert.deepEqual(a.colliders,[]);
});
test('world translation moves the native pose and access once; unrelated or incomplete scene records do not gain controls',()=>{
  const a=getHubHangarBoothAccessV196(room,actor),b=getHubHangarBoothAccessV196({...room,xStart:733},actor);assert.ok(Math.abs(b.renderBounds.x-a.renderBounds.x-733)<1e-7);assert.equal(b.interactionBounds.x-a.interactionBounds.x,733);
  for(const [r,v]of[[{id:'other'},actor],[room,{id:actor.id}],[room,{...actor,id:'unknown'}]])assert.equal(getHubHangarBoothAccessV196(r,v),null);
});
test('the actual dropship action, old boarding envelope and native aircraft supports remain untouched by the booth gate',()=>{
  const ship=DROPSHIP_HANGAR_ART_V55.dropship,before=structuredClone(ship),p=getHubVehiclePlacementV136(room,ship);assert.equal(p.actorId,ship.id);assert.equal(p.action,ship.action);assert.equal(p.collisionSegments.length,5);assert.equal(p.renderBounds.w,720);assert.deepEqual(ship,before);
});
