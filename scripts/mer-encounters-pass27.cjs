'use strict';
// Select reusable save points from ordinary exploration tours. No manual
// alteration of rooms, actors, time, inventory or progress flags.
const {Game} = require('../dlc/sea-of-sorrows/src/core.js');
const {traverse} = require('../dlc/sea-of-sorrows/qa/tactical.cjs');

const targets = new Map([
  ['s21','s21-e0'], ['s32','s32-e2'], ['s33','s33-e0'], ['s37','s37-e0']
]);

// Locate the last usable checkpoint before each encounter. Store a short history
// so the renderer also sees the approach, including the start of the stationary cue.
function sample(raw, enemyId) {
  const g = new Game();
  g.importSave(raw);
  const e = g.rs.enemies.find(actor=>actor.id===enemyId);
  const history = [];
  let started = false;
  for (let i=0;i<160;i++) {
    if (!started) {
      history.push(g.exportSave());
      if (history.length>10) history.shift();
    }
    const approach = e.kind==='facehugger' && g.distance(g.p,e)>165;
    g.step(1/30,approach ? {right:true,run:true} : {});
    g.drainEvents();
    if (g.state.failed || e.hp<=0) break;
    if (e.attack) started = true;
    else if (started && e.cooldown>0 && history.length>=3) {
      const result = {kind:e.kind,room:g.room.id,enemyId,save:history[0],frames:e.kind==='facehugger' ? 36 : 54};
      if (replays(result)) return result;
      break;
    }
  }
}

// After the checkpoint the simulation receives no further input.
function replays({save,enemyId,frames}) {
  const g = new Game();
  g.importSave(save);
  const e = g.rs.enemies.find(actor=>actor.id===enemyId);
  let reached = false;
  for (let i=0;i<frames;i++) {
    g.step(1/30,{});
    g.drainEvents();
    if (e.attack && e.attack.remaining <= .25*e.attack.duration) reached = true;
    if (reached && !e.attack && e.cooldown>0 && e.hp>0) return i<=frames-11;
  }
  return false;
}

function encounters(mode) {
  if (!['HYBRID','CLASSIC'].includes(mode)) throw Error('Présentation inconnue');
  const candidates = new Map([...targets.values()].map(id=>[id,[]]));
  let tick = 0;
  const tour = traverse(mode,false,'exploration',{
    fullTour:true, defensive:true, fieldFeatures:true, pursuitTour:true,
    sensorTour:true, lightingTour:true, storageTour:true,
    observe(g) {
      if (!targets.has(g.room.id) || tick++%6!==0) return;
      const id = targets.get(g.room.id);
      const e = g.rs.enemies.find(actor=>actor.id===id);
      if (e?.hp>0 && !e.attack && !['stunned','captured'].includes(e.mode) && g.validate(g.state))
        candidates.get(id).push(g.exportSave());
    }
  });
  if (!tour.passed || tour.objectives!==33 || new Set(tour.rooms).size!==50) throw Error('Parcours incomplet');
  return [...candidates].map(([id,saves])=>{
    for (const save of saves.reverse()) {
      const result = sample(save,id);
      if (result) return result;
    }
    throw Error('Aucune sauvegarde rejouable pour '+id);
  });
}
module.exports = {encounters};
if (require.main===module)
  process.stdout.write(JSON.stringify(Object.fromEntries(['HYBRID','CLASSIC'].map(m=>[m,encounters(m)]))));
