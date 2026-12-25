import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createSquad,
 recruit,
 TACTICAL_ORDERS,
 issueTacticalOrder,
 stepSquadStress,
 triggerSquadCallout
} from '../src/spee/core/squad.mjs';

test('USCM fireteam orders, individual stress mitigation by leader, synthetic immunity, and callouts',()=>{
 assert.equal(TACTICAL_ORDERS.length,5);
 let sq=createSquad('fireteam-ophir-1',4);
 sq=recruit(sq,{id:'lindholm',name:'Sgt. Henrik Lindholm',kit:'gunner',rank:'sergeant',role:'leader'});
 sq=recruit(sq,{id:'zielinski',name:'Cpl. Tomasz Zielinski',kit:'recon',rank:'corporal',role:'rifleman'});
 sq=recruit(sq,{id:'alden3',name:'ALDEN-3',kit:'technician',rank:'synthetic',role:'synthetic'});

 // Tactical order succeeds when steady
 const weld=issueTacticalOrder(sq,{type:'weld_airlock',assigneeId:'alden3',targetId:'airlock-north-outer'});
 assert.equal(weld.accepted,true);
 assert.equal(weld.squad.tacticalOrder.type,'weld_airlock');

 // High stress escalates humans (mitigated by Lindholm leadership) while ALDEN-3 stays 0 stress
 let stressed=weld.squad;
 for(let i=0;i<5;i++)stressed=stepSquadStress(stressed,1,{threatLevel:1,darkness:true,empJammed:true});
 const z=stressed.members.find(m=>m.id==='zielinski');
 const a=stressed.members.find(m=>m.id==='alden3');
 assert.ok(z.vitals.stress>=75);
 assert.equal(z.stressState,'panicked');
 assert.equal(a.vitals.stress,0);
 assert.equal(a.stressState,'steady');

 // Panicked human refuses isolated tactical weld order while synthetic accepts it
 assert.equal(issueTacticalOrder(stressed,{type:'weld_airlock',assigneeId:'zielinski',targetId:'admin-service'}).reason,'panicked');
 assert.equal(issueTacticalOrder(stressed,{type:'weld_airlock',assigneeId:'alden3',targetId:'admin-service'}).accepted,true);

 // Safe zone recovers stress cleanly
 const calm=stepSquadStress(stressed,5,{safeZone:true});
 assert.ok(calm.members.find(m=>m.id==='zielinski').vitals.stress<z.vitals.stress);

 // Reactive callouts pick synthetic for EMP and leader for turret bypass
 const empLine=triggerSquadCallout(stressed,'emp_jam');
 assert.equal(empLine.memberId,'alden3');
 const turretLine=triggerSquadCallout(stressed,'turret_bypassed');
 assert.equal(turretLine.memberId,'lindholm');
});
