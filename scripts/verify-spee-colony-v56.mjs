import test from 'node:test';import assert from 'node:assert/strict';import {createColonySession} from '../src/spee/rendering/colony-session.mjs';
test('spatial gates and extraction',()=>{const s=createColonySession();assert.equal(s.interact(),false);assert.equal(s.attack(),false);assert.equal(s.extract(),true);assert.equal(s.operation.world.mission.status,'failure');});
test('walk through door survey engage return',()=>{const s=createColonySession();s.deck.toggleDoor();for(let i=0;i<53;i++)s.deck.step({forward:1,side:0},.05);assert.equal(s.interact(),true);for(let i=0;i<27;i++)s.deck.step({forward:1,side:0},.05);for(let i=0;i<4;i++)assert.equal(s.attack(),true);for(let i=0;i<80;i++)s.deck.step({forward:-1,side:0},.05);assert.equal(s.extract(),true);assert.equal(s.operation.world.mission.status,'success');});

test('checkpoint restores pose, camera, door and survey',()=>{const s=createColonySession();s.deck.toggleDoor();for(let i=0;i<53;i++)s.deck.step({forward:1,side:0},.05);assert.equal(s.interact(),true);s.deck.setMode('tps');s.deck.turn(.25);const restored=createColonySession(JSON.parse(JSON.stringify(s.checkpoint())));assert.deepEqual(restored.deck.state,s.deck.state);assert.deepEqual(restored.operation,s.operation);assert.equal(restored.interact(),false);});
test('checkpoint rejects invalid version and intersecting pose',()=>{const s=createColonySession();const c=s.checkpoint();assert.throws(()=>createColonySession({...c,version:2}));assert.throws(()=>createColonySession({...c,deck:{...c.deck,marine:{...c.deck.marine,x:100}}}));assert.throws(()=>createColonySession({...c,deck:{...c.deck,marine:{...c.deck.marine,z:0}}}));});
test('extracted checkpoint cannot settle mission again',()=>{const s=createColonySession();assert.equal(s.extract(),true);const restored=createColonySession(s.checkpoint());assert.equal(restored.extract(),false);assert.deepEqual(restored.operation,s.operation);});

test('colony maintenance passage admits prone posture only',()=>{
 const s=createColonySession(),c=s.checkpoint();
 const atEntrance={...c.deck,open:true,doorPosition:1,doorTarget:1,marine:{...c.deck.marine,x:3,z:1,y:0,vy:0,grounded:true,yaw:0}};
 assert.throws(()=>createColonySession({...c,deck:{...c.deck,open:true}}));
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
test('colony terminals require proximity and powered source circuit',()=>{
 const s=createColonySession(),c=s.checkpoint();
 assert.equal(s.useTerminal('arrival-power'),false);
 const nearArrival=createColonySession({...c,deck:{...c.deck,marine:{...c.deck.marine,x:-2,z:-3}}});
 assert.equal(nearArrival.useTerminal('arrival-power'),true);
 assert.equal(nearArrival.deck.power.circuits.b,false);
 const nearMaint=createColonySession({...nearArrival.checkpoint(),deck:{...nearArrival.checkpoint().deck,open:true,doorPosition:1,doorTarget:1,marine:{...c.deck.marine,x:-2,z:3}}});
 assert.equal(nearMaint.useTerminal('maintenance-power'),false);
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

import {createSilentColonySixSectorSession} from '../src/spee/rendering/colony-session.mjs';
test('6-sector Silent Colony enforces north airlock interlock and loop layout',()=>{
 const s=createSilentColonySixSectorSession();
 assert.equal(s.deck.sectors.length,6);
 assert.equal(s.state.sector,'S1');
 assert.equal(s.requestPortal('airlock-north-outer',true).accepted,true);
 assert.equal(s.requestPortal('airlock-north-inner',true).reason,'interlock');
});
test('6-sector S1->S4 maintenance duct admits prone posture only',()=>{
 const base=createSilentColonySixSectorSession().checkpoint();
 for(const posture of ['standing','crouched','prone']){
  const s=createSilentColonySixSectorSession({...base,posture,marine:{...base.marine,x:-10.25,z:-11.2,yaw:0}});
  for(let i=0;i<260;i++)s.step({forward:1,side:0},.05);
  if(posture==='prone')assert.equal(s.state.sector,'S4');
  else assert.equal(s.state.sector,'S1');
 }
});
test('6-sector terminals gate circuit power, survey, contact, extraction and checkpoint v2',()=>{
 const s=createSilentColonySixSectorSession();
 const atS4=createSilentColonySixSectorSession({...s.checkpoint(),marine:{...s.state.marine,x:-5,z:5}});
 assert.equal(atS4.useTerminal('maintenance-power'),true);
 assert.equal(atS4.state.lighting.S5,'emergency');
 const atS5Unpowered=createSilentColonySixSectorSession({...atS4.checkpoint(),marine:{...atS4.state.marine,x:5,z:5}});
 assert.equal(atS5Unpowered.useTerminal('med-survey'),false);
 atS5Unpowered.setSectorPower('c',true);
 assert.equal(atS5Unpowered.useTerminal('med-survey'),true);
 const atContact=createSilentColonySixSectorSession({...atS5Unpowered.checkpoint(),marine:{...atS5Unpowered.state.marine,x:7,z:7}});
 atContact.step({forward:0,side:0},.05);
 assert.equal(atContact.state.creature.mode,'engage');
 for(let i=0;i<4;i++)assert.equal(atContact.attack(),true);
 const atS6=createSilentColonySixSectorSession({...atContact.checkpoint(),marine:{...atContact.state.marine,x:0,z:14}});
 assert.equal(atS6.useTerminal('extract-beacon'),true);
 assert.equal(atS6.operation.world.mission.status,'success');
 const restored=createSilentColonySixSectorSession(JSON.parse(JSON.stringify(atS6.checkpoint())));
 assert.deepEqual(restored.state,atS6.state);
 assert.deepEqual(restored.operation,atS6.operation);
});
test('6-sector predator AI ignores silent crouched marine in S1 and hears sprinting',()=>{
 const s=createSilentColonySixSectorSession();
 assert.equal(s.setPosture('crouched'),true);
 s.step({forward:1,side:0,sprint:true},.05);
 assert.equal(s.state.creature.mode,'patrol');
 assert.equal(s.setPosture('standing'),true);
 s.step({forward:1,side:0,sprint:true},.05);
 assert.equal(s.state.creature.mode,'investigate');
});
test('6-sector integrates torch battery, door welder blocking portal, flamethrower repelling Stalker, and EMP jamming M314',()=>{
 const base=createSilentColonySixSectorSession().checkpoint();
 // Position marine right next to airlock-north-outer (-5, -11.5)
 const s=createSilentColonySixSectorSession({...base,marine:{...base.marine,x:-5,z:-11.5}});
 assert.equal(s.toggleTorch(),true);
 for(let i=0;i<10;i++)s.step({forward:0,side:0},.05);
 assert.ok(s.state.gear.torchBattery<100);
 // Weld door seals it and blocks portal opening until cut
 const weld=s.weldNearbyDoor(1.5);
 assert.equal(weld.ok,true);
 assert.equal(s.requestPortal(weld.portalId,true).reason,'welded');
 assert.equal(s.cutNearbyDoor(2).ok,true);
 assert.equal(s.requestPortal(weld.portalId,true).accepted,true);
 // Flamethrower drives Stalker into vent
 const flame=s.fireFlamethrower(0.5);
 assert.equal(flame.ok,true);
 assert.equal(flame.stalkerMode,'flee_vent');
 // EMP storm jams Motion Tracker M314 and persists across checkpoint v2
 s.setEnvironment('emp_storm',0.85);
 assert.equal(s.scanTracker().jammed,true);
 const restored=createSilentColonySixSectorSession(JSON.parse(JSON.stringify(s.checkpoint())));
 assert.equal(restored.state.environment.kind,'emp_storm');
 assert.equal(restored.state.gear.torchOn,true);
 assert.equal(restored.state.stalker.mode,'flee_vent');
});
test('6-sector turrets trigger Stalker vent bypass, EMP stuns Working Joe, and distressSeed tracks pressured extraction',()=>{
 const s=createSilentColonySixSectorSession(null,{distressSeed:2179});
 assert.equal(s.state.distress.phase,'complex_exploration');
 // Two deployed UA 571-C turrets cause Stalker to reroute through S1<->S4 vent
 const t1=s.deployTurret();
 const t2=s.deployTurret();
 assert.equal(t1.ok,true);
 assert.equal(t2.ok,true);
 assert.equal(t2.stalkerRoute.usedVent,true);
 assert.ok(t2.stalkerRoute.path.includes('vent-s1-s4'));
 assert.equal(s.state.lastCallout.trigger,'turret_bypassed');
 // EMP pulse stuns Working Joe in S4 while WY Mercenary resists EMP
 const emp=s.triggerEmpPulse();
 assert.deepEqual(emp.stunnedIds,['working-joe-s4']);
 // Completing survey in S5 switches distress mission into pressured_extraction countdown
 const atS5=createSilentColonySixSectorSession({...s.checkpoint(),marine:{...s.state.marine,x:5,z:5}});
 assert.equal(atS5.useTerminal('med-survey'),true);
 assert.equal(atS5.state.distress.phase,'pressured_extraction');
 assert.ok(atS5.state.extractionRemainingSec>0);
 const atS6=createSilentColonySixSectorSession({...atS5.checkpoint(),marine:{...atS5.state.marine,x:0,z:14}});
 assert.equal(atS6.useTerminal('extract-beacon'),true);
 assert.equal(atS6.state.distress.phase,'extracted');
});
test('6-sector 3D squadmates accept cover_rear, ALDEN-3 weld_airlock, hold_lz and persist in checkpoint v2',()=>{
 const s=createSilentColonySixSectorSession();
 assert.deepEqual(Object.keys(s.state.squadPositions).sort(),['alden3','lindholm','zielinski']);
 // Cover rear repositions Zielinski behind marine
 const rear=s.issueSquadOrder('cover_rear','zielinski');
 assert.equal(rear.ok,true);
 assert.equal(rear.order.type,'cover_rear');
 assert.equal(s.state.squad.tacticalOrder.assigneeId,'zielinski');
 // ALDEN-3 welds nearest airlock, sealing portal and triggering door_welded callout
 const weld=s.issueSquadOrder('weld_airlock','alden3');
 assert.equal(weld.ok,true);
 assert.equal(s.requestPortal('airlock-north-outer',true).reason,'welded');
 assert.equal(s.state.lastCallout.trigger,'door_welded');
 // Under EMP storm + darkness in S2, human squadmates gain stress while ALDEN-3 remains stress=0
 const inDarkS2=createSilentColonySixSectorSession({...s.checkpoint(),marine:{...s.state.marine,x:-5,z:-5}});
 inDarkS2.setLighting('dark');
 inDarkS2.setEnvironment('emp_storm',0.85);
 for(let i=0;i<20;i++)inDarkS2.step({forward:0,side:0},0.05);
 const alden=inDarkS2.state.squad.members.find(m=>m.id==='alden3');
 const ziel=inDarkS2.state.squad.members.find(m=>m.id==='zielinski');
 assert.equal(alden.vitals.stress,0);
 assert.equal(alden.stressState,'steady');
 assert.ok(ziel.vitals.stress>0);
 // Hold LZ moves all 3 squadmates to S6 perimeter and survives checkpoint v2
 const lz=inDarkS2.issueSquadOrder('hold_lz','lindholm');
 assert.equal(lz.ok,true);
 assert.equal(inDarkS2.state.squadPositions.lindholm[2],13.5);
 assert.equal(inDarkS2.state.squadPositions.alden3[2],15);
 const restored=createSilentColonySixSectorSession(JSON.parse(JSON.stringify(inDarkS2.checkpoint())));
 assert.deepEqual(restored.state.squad,inDarkS2.state.squad);
 assert.deepEqual(restored.state.squadPositions,inDarkS2.state.squadPositions);
});
