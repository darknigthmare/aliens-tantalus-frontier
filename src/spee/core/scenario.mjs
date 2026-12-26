import {createOperation,advanceOperation,deployOperation,extractOperation} from './operation.mjs';
import {createMission,resolveObjective,finishMission,settleMission} from './missions.mjs';
import {createWeapon,fire,tickWeapon,resolveHit} from './combat.mjs';
import {createVitals} from './vitals.mjs';
import {encodeOperation,decodeOperation} from './operation-save.mjs';
export function createScenario(){const s=createOperation();return {...s,world:{...s.world,mission:createMission('silent-colony',[{id:'survey',required:true},{id:'contact',required:true}],50),weapon:createWeapon({id:'original-training',capacity:5,damage:25,cooldown:.5}),contact:createVitals()}};}
export function advanceScenario(s,ticks){return advanceOperation(s,ticks);}
export function deployScenario(s){return deployOperation(s);}
export function survey(s){if(s.world.phase!=='surface')throw Error('Not deployed');return {...s,world:{...s.world,mission:resolveObjective(s.world.mission,'survey',true)}};}
export function engage(s,dt=.5){if(s.world.phase!=='surface'||s.world.contact.health<=0||s.world.mission.objectives.find(o=>o.id==='survey').status!=='complete')throw Error('Contact unavailable');const r=fire(tickWeapon(s.world.weapon,dt));const contact=r.event?resolveHit(s.world.contact,'torso',r.event.damage):s.world.contact;const mission=contact.health===0?resolveObjective(s.world.mission,'contact',true):s.world.mission;return {...s,world:{...s.world,weapon:r.weapon,contact,mission}};}
export function finishScenario(s){const r=extractOperation(s),m=finishMission(r.world.mission,{extracted:true}),settled=settleMission(m,r.world.economies.base);return {...r,world:{...r.world,mission:settled.mission,economies:{...r.world.economies,base:settled.economy}}};}
export function saveScenario(s){return encodeOperation(s);}
export function loadScenario(raw){const s=decodeOperation(raw);if(s.world.mission?.id!=='silent-colony'||!s.world.weapon||!s.world.contact)throw Error('Invalid scenario');return s;}
