import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import pilot from '../dlc/sea-of-sorrows/qa/tactical.cjs';
import core from '../dlc/sea-of-sorrows/src/core.js';

const read = path => readFileSync(new URL('../'+path,import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const receipt = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_25.json')).doors;
const modes = ['HYBRID','CLASSIC'];

// Rebuild the paused maps from genuine saves. The gallery and the availability
// of the travel picker cannot demonstrate which paths the room plan displays.
function collect(mode) {
  const saves = new Map();
  const tour = pilot.traverse(mode,false,'exploration',{
    fullTour:true,defensive:true,fieldFeatures:true,storageTour:true,sensorTour:true,
    lightingTour:true,pursuitTour:true,
    featureSnapshot(g,event) {
      if (event.startsWith('closed-') && ['s13','s15','s18'].includes(g.room.id)) saves.set(g.room.id,g.exportSave());
    },
    observe(g) {
      if (!saves.has(g.room.id) && g.validate(g.state)) saves.set(g.room.id,g.exportSave());
    }
  });
  assert.ok(tour.passed);
  assert.equal(tour.objectives,33);
  assert.equal(saves.size,50);
  return saves;
}

for (const mode of modes) test('Les 113 sélections du plan concordent avec les salles parcourues · '+mode,()=>{
  const {rooms,doors} = receipt.modes[mode];
  const recorded = new Map(doors.map(d=>[d.id,d]));
  const saves = collect(mode);
  assert.equal(rooms,saves.size);
  assert.equal(doors.length,113);
  assert.equal(recorded.size,113);
  const game = new core.Game();
  for (const [room,save] of saves) {
    game.importSave(save);
    assert.equal(game.room.id,room);
    const before = game.exportSave();
    for (const door of game.room.doors) {
      const row = recorded.get(door.id);
      const barrier = game.routeBarrier([door]);
      const open = game.doorStatus(door).open;
      const path = barrier ? [] : game.pathTo(game.p,door);
      assert.deepEqual(row,{
        room,id:door.id,to:door.to,mount:door.portal.mount,type:door.portal.type,open,
        barrier:barrier?.id??null,points:path.length,
        status:barrier?'blocked':!path.length?'unreachable':open?'open':'locked'
      });
      if (barrier) assert.equal(game.rs.shutters[barrier.id].status,'closed');
      recorded.delete(door.id);
    }
    assert.equal(game.exportSave(),before);
  }
  assert.equal(recorded.size,0);
  for (const status of ['open','locked','blocked']) assert.ok(doors.some(d=>d.status===status));
});

test('Les vues tactiles et clavier gardent le marquage réversible',()=>{
  assert.deepEqual(receipt.errors,[]);
  assert.deepEqual(receipt.coverage,{before:0,after:113,total:113});
  const layouts = new Set(['1366x768','390x844','844x390','320x568']);
  for (const view of receipt.views) {
    assert.ok(layouts.delete(view.width+'x'+view.height));
    assert.equal(view.touch,[390,844].includes(view.width));
    assert.ok(view.mark && view.clear && view.unchanged);
    const exit = receipt.modes[view.mode].doors.find(d=>d.id===view.id);
    assert.equal(view.room,exit.room);
    assert.equal(exit.status,'open');
    const file = 'plan-'+view.width+'.png';
    assert.match(receipt.captures[file],/^[a-f0-9]{64}$/);
    if (process.env.MER_DOORS_DIR) assert.equal(sha(readFileSync(resolve(process.env.MER_DOORS_DIR,file))),receipt.captures[file]);
  }
  assert.equal(layouts.size,0);
  assert.equal(new Set(Object.values(receipt.captures)).size,4);
});
