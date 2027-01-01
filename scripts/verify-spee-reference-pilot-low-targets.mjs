import test from 'node:test';
import assert from 'node:assert/strict';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
const mission=missionById('homage-derelict-rpg');
for(const seed of [7,2179])test(`reference pilot hits a naturally hatched low facehugger, resumes the biological scan and preserves its real checkpoint (${seed})`,()=>{
 const op=createFieldOperation({mission,seed,squad:['lindholm','marceau']}),read=op.drain.bind(op),packets=[];
 // Observe the packets already drained by the native reference pilot. No event,
 // actor, collision, ammunition, position, perception or objective is altered.
 op.drain=()=>{const events=read();packets.push(...events);return events;};const bot=createAutopilot(op,{immortal:true});
 let frame=0;for(;frame<24000&&op.status==='active';frame++){
  const low=op.site.deckAt(op.player.x)==='low',visible=op.enemies.some(e=>e.kind==='facehugger'&&e.hp>0&&!e.hidden&&!e.surrendered&&e.visible);if(low&&visible)break;bot(.05);
 }
 assert.ok(frame<24000,'the native mission reaches its low biological hold');assert.equal(op.objective.stage,'de_eggs');
 const before=new Map(op.enemies.filter(e=>e.kind==='facehugger').map(e=>[e.id,e.hp])),ammo=op.arsenal.state.loaded.m41a_pulse_rifle+op.arsenal.state.reserve.m41a_pulse_rifle,shots=op.player.shots;
 for(let n=0;n<160&&op.status==='active'&&op.objectiveIndex<4;n++)bot(.05);op.drain();
 assert.ok(packets.some(e=>e.type==='shot'&&e.kind==='facehugger'&&e.hit),'an accepted native player shot really hits the low anatomy');assert.ok(packets.some(e=>e.type==='kill'&&e.kind==='facehugger'&&e.by==='player'),'native player damage kills the target rather than bypassing it');assert.ok(op.enemies.some(e=>before.has(e.id)&&e.hp<before.get(e.id)),'a real target loses HP');
 assert.ok(op.player.shots>shots);assert.equal(op.arsenal.state.loaded.m41a_pulse_rifle+op.arsenal.state.reserve.m41a_pulse_rifle,ammo-(op.player.shots-shots),'every accepted shot spends native ammunition');assert.equal(op.objectiveIndex,4,'the unmodified scan action completes after combat');
 const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.missionId,mission.id);assert.ok(cp.hiveLife);const resumed=createFieldOperation({mission,resume:cp,squad:['lindholm','marceau']});assert.equal(resumed.objectiveIndex,4);assert.equal(resumed.site.deckAt(resumed.player.x),'low');assert.deepEqual(resumed.arsenal.checkpoint(),op.arsenal.checkpoint());assert.deepEqual(resumed.checkpoint().hiveLife,cp.hiveLife);
});
