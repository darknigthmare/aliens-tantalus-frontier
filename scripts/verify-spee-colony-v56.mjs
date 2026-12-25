import test from 'node:test';import assert from 'node:assert/strict';import {createColonySession} from '../src/spee/rendering/colony-session.mjs';
test('spatial gates and extraction',()=>{const s=createColonySession();assert.equal(s.interact(),false);assert.equal(s.attack(),false);assert.equal(s.extract(),true);assert.equal(s.operation.world.mission.status,'failure');});
test('walk through door survey engage return',()=>{const s=createColonySession();s.deck.toggleDoor();for(let i=0;i<53;i++)s.deck.step({forward:1,side:0},.05);assert.equal(s.interact(),true);for(let i=0;i<27;i++)s.deck.step({forward:1,side:0},.05);for(let i=0;i<4;i++)assert.equal(s.attack(),true);for(let i=0;i<80;i++)s.deck.step({forward:-1,side:0},.05);assert.equal(s.extract(),true);assert.equal(s.operation.world.mission.status,'success');});

test('checkpoint restores pose, camera, door and survey',()=>{const s=createColonySession();s.deck.toggleDoor();for(let i=0;i<53;i++)s.deck.step({forward:1,side:0},.05);assert.equal(s.interact(),true);s.deck.setMode('tps');s.deck.turn(.25);const restored=createColonySession(JSON.parse(JSON.stringify(s.checkpoint())));assert.deepEqual(restored.deck.state,s.deck.state);assert.deepEqual(restored.operation,s.operation);assert.equal(restored.interact(),false);});
test('checkpoint rejects invalid version and intersecting pose',()=>{const s=createColonySession();const c=s.checkpoint();assert.throws(()=>createColonySession({...c,version:2}));assert.throws(()=>createColonySession({...c,deck:{...c.deck,marine:{...c.deck.marine,x:100}}}));assert.throws(()=>createColonySession({...c,deck:{...c.deck,marine:{...c.deck.marine,z:0}}}));});
test('extracted checkpoint cannot settle mission again',()=>{const s=createColonySession();assert.equal(s.extract(),true);const restored=createColonySession(s.checkpoint());assert.equal(restored.extract(),false);assert.deepEqual(restored.operation,s.operation);});

test('colony maintenance passage admits prone posture only',()=>{
 const s=createColonySession(),c=s.checkpoint();
 const atEntrance={...c.deck,open:true,marine:{...c.deck.marine,x:3,z:1,y:0,vy:0,grounded:true,yaw:0}};
 for(const posture of ['standing','crouched','prone']){
  const session=createColonySession({...c,deck:{...atEntrance,posture}});
  for(let i=0;i<60;i++)session.deck.step({forward:1,side:0},.05);
  if(posture==='prone'){
   assert.ok(session.deck.state.marine.z>2.32);
   assert.equal(session.deck.setPosture('standing'),false);
   assert.equal(session.deck.setPosture('crouched'),false);
   assert.deepEqual(createColonySession(session.checkpoint()).deck.state,session.deck.state);
  }else assert.ok(session.deck.state.marine.z<=1.68+1e-8);
 }
});
test('posture and pitch survive checkpoint; pitch remains bounded',()=>{
 const s=createColonySession();assert.equal(s.deck.setPosture('crouched'),true);
 s.deck.look(100);assert.equal(s.deck.state.pitch,1.4);
 const restored=createColonySession(s.checkpoint());assert.equal(restored.deck.state.posture,'crouched');assert.equal(restored.deck.state.pitch,1.4);
 restored.deck.look(-100);assert.equal(restored.deck.state.pitch,-1.4);
});

import {createColonyPortalNetwork,requestColonyPortal,tickColonyPortals,setCircuit,reachable} from '../src/spee/core/compartments.mjs';
test('airlock interlock covers opening and closing motion',()=>{
 let s=createColonyPortalNetwork();
 let r=requestColonyPortal(s,'inner-airlock',true);assert.equal(r.accepted,true);s=r.state;
 assert.equal(requestColonyPortal(s,'outer-airlock',true).reason,'interlock');
 s=tickColonyPortals(s,.5);assert.equal(s.portals.find(p=>p.id==='inner-airlock').position,.5);
 assert.equal(reachable(s,'service').includes('airlock'),false);
 s=tickColonyPortals(s,.5);assert.equal(reachable(s,'service').includes('airlock'),true);
 s=requestColonyPortal(s,'inner-airlock',false).state;
 assert.equal(requestColonyPortal(s,'outer-airlock',true).accepted,false);
 s=tickColonyPortals(s,1);assert.equal(requestColonyPortal(s,'outer-airlock',true).accepted,true);
});
test('portal motion pauses on power loss and resumes after restoration',()=>{
 let s=requestColonyPortal(createColonyPortalNetwork(),'service-door',true).state;
 s=tickColonyPortals(s,.25);s=setCircuit(s,'a',false);
 assert.equal(requestColonyPortal(s,'service-door',false).accepted,false);
 s=tickColonyPortals(s,1);assert.equal(s.portals[0].position,.25);
 s=setCircuit(s,'a',true);s=tickColonyPortals(s,.75);assert.equal(s.portals[0].open,true);
});
test('locked colony portal rejects requests and invalid ticks fail',()=>{
 const s=createColonyPortalNetwork();s.portals[0].locked=true;
 assert.equal(requestColonyPortal(s,'service-door',true).accepted,false);
 assert.throws(()=>requestColonyPortal(s,'unknown',true));assert.throws(()=>tickColonyPortals(s,-1));
});
