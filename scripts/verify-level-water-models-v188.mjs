// V188 — levels that stand on something, water, and the models drawn by code (geometry and rules; pixels need a browser).
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { CAMPAIGNS, LEVEL_SEEDS, WORLDS } from '../src/content.js';
import { LEVEL_ARCHITECTURE_V188, LevelArchitectureV188, levelColumnsV188, levelShaftsV188, withLevelArchitectureV188 } from '../src/level-architecture-v188.js';
import { WaterBodyV188, WaterFieldV188, waterSpecsV188, withWaterV188 } from '../src/water-v188.js';
import { drawSauriaV188 } from '../src/sauria-paint-v188.js';
import * as machines from '../src/machine-paint-v188.js';
import * as models from '../src/model-paint-v188.js';
import { MECHA_LOADOUTS_V131, createMechaSystemsV131, drawMechaPrototypeV131 } from '../src/mecha-systems-v131.js';
import { GameEngine } from '../src/game-production-runtime.js';

// Fiorina 161 keeps its own prison scenery (ownsArchitectureV188), so its mine levels are not measured here.
const plans = CAMPAIGNS.filter(c => c.worldId && !/fiorina/.test(c.id)).map(campaign => { const world = WORLDS.find(w => w.id === campaign.worldId); return world && { world, campaign, plan: buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS }) }; }).filter(Boolean);
const build = ({ plan, world, campaign }) => new LevelArchitectureV188({ platforms: plan.geometry.platforms, ladders: plan.geometry.ladders, lifts: plan.geometry.lifts, templateId: plan.templateId, width: Math.max(...plan.geometry.platforms.map(p => p.x + p.w)), height: 1440, groundY: plan.anchors?.spawn?.y, world, campaign, seed: 7 });

test('no deck hangs in the air: each one is the ground, the floor of a gallery, or a crest on pillars that reach the ground', () => {
  const seen = new Set();
  for (const entry of plans) {
    const built = build(entry), { columns } = built; seen.add(built.templateId);
    for (const deck of entry.plan.geometry.platforms) {
      if (deck.kind === 'lift' || deck.controlledV130 || !columns.parts.has(deck)) continue; const i = Math.min(columns.count - 1, Math.round((deck.x + deck.w / 2) / LEVEL_ARCHITECTURE_V188.step));
      assert.ok([columns.above[i], columns.ground[i], columns.below[i]].some(y => y !== null && y <= deck.y), `${entry.campaign.id} ${deck.id} belongs to the terrain`);
      assert.notEqual(built.supportBelow(deck.x + deck.w / 2, deck.y - 14), null, `${entry.campaign.id} ${deck.id} carries a shadow`);
    }
    if (built.templateId !== 'ship-interior-vertical') for (const [a, b] of built.runs(columns.above, 1)) { const x0 = a * LEVEL_ARCHITECTURE_V188.step, x1 = (b + 1) * LEVEL_ARCHITECTURE_V188.step; if (x1 - x0 < 100) continue; assert.ok(built.posts.some(p => p.x + p.w / 2 > x0 - 60 && p.x - p.w / 2 < x1 + 60), `${entry.campaign.id}: the crest ${x0}–${x1} has a support`); }
    for (const y of built.top) assert.ok(Number.isFinite(y));
  }
  assert.deepEqual([...seen].sort(), [...LEVEL_ARCHITECTURE_V188.templates].sort(), 'the three templates are covered');
});

test('a second level of the surface is a crest; ladders and lifts open their shaft', () => {
  const platforms = [{ id: 'a', x: 0, y: 570, w: 4000, h: 40, floor: true }, { id: 'b', x: 600, y: 355, w: 1200, h: 20 }];
  const columns = levelColumnsV188({ platforms, templateId: 'planet-exterior', width: 4000, groundY: 570 }); assert.equal(columns.above[Math.round(1000 / LEVEL_ARCHITECTURE_V188.step)], 355); assert.equal(columns.ground[Math.round(1000 / LEVEL_ARCHITECTURE_V188.step)], 570);
  const [ladder, lift] = levelShaftsV188({ ladders: [{ x: 700, top: 355, bottom: 570 }], lifts: [{ x: 900, y: 570, w: 120, topY: 200 }] }); assert.ok(ladder.y0 < 355 && ladder.y1 === 570); assert.ok(lift.lift && lift.y0 < 200);
});

test('water: a splash travels, stays bounded and comes to rest; hazards keep their rules', () => {
  const body = new WaterBodyV188({ id: 'w', x: 0, w: 600, surface: 100, bed: 260, kind: 'pool', closed: true }); body.push(300, 9999); let far = 0;
  for (let i = 0; i < 1200; i++) { body.update(1 / 60); far = Math.max(far, Math.abs(body.h[4])); assert.ok(body.h.every(n => Number.isFinite(n) && Math.abs(n) <= body.limit + 1e-6)); } assert.ok(far > .01, 'the wave reaches the edge'); assert.ok(Math.max(...body.h.map(Math.abs)) < .5, 'then calms');
  const hazards = Object.freeze([Object.freeze({ id: 'pool', kind: 'flood', active: true, x: 0, y: 100, w: 300, h: 120, damage: 4, slow: .5 }), Object.freeze({ id: 'fire', kind: 'fire', active: true, x: 0, y: 0, w: 90, h: 30 }), Object.freeze({ id: 'off', kind: 'flood', active: false, x: 0, y: 0, w: 90, h: 30 })]), specs = waterSpecsV188(hazards); assert.deepEqual(specs.map(s => s.id), ['pool']); assert.equal(specs[0].bed, 220);
  const field = new WaterFieldV188(); field.sync(specs); const kept = field.bodies[0]; field.sync(specs); assert.equal(field.bodies[0], kept, 'the surface survives from frame to frame'); field.update(1 / 60, { actors: [{ x: 40, y: 80, w: 30, h: 70, vx: 200, vy: 0 }] }); field.sync([]); assert.equal(field.bodies.length, 0);
});

const strict = () => { // refuses any number that is not finite
  let paints = 0; const gradient = { addColorStop: (at, color) => { assert.ok(at >= 0 && at <= 1); assert.doesNotMatch(color, /NaN|undefined/); } }, store = {};
  return { get paints() { return paints; }, ctx: new Proxy(store, { get(target, key) { if (key in target) return target[key]; if (/^create.*Gradient$/.test(key)) return (...n) => { assert.ok(n.every(Number.isFinite), key); return gradient; }; if (key === 'measureText') return text => ({ width: text.length * 7 }); return (...args) => { for (const n of args) if (typeof n === 'number') assert.ok(Number.isFinite(n), `${String(key)} ${args}`); if (/^(fill|stroke|fillRect)$/.test(key)) paints++; }; }, set(target, key, value) { if (typeof value === 'string') assert.doesNotMatch(value, /NaN|undefined/); target[key] = value; return true; } }) };
};
test('every model drawn by code paints finite shapes, in both directions and in each state', () => {
  const box = { x: 100, y: 200, w: 120, h: 140 };
  for (const id of Object.keys(MECHA_LOADOUTS_V131)) for (const broken of [false, true]) { const s = strict(), state = createMechaSystemsV131(id, false); if (broken) { for (const key of Object.keys(state.systems)) state.systems[key] = 0; state.overheated = true; state.secondaryClock = state.primaryClock = 1; } drawMechaPrototypeV131(s.ctx, { ...box, vx: broken ? 90 : 0, facing: broken ? -1 : 1 }, state, 1.3); assert.ok(s.paints > 60, id); }
  for (const shape of [undefined, 'warrior', 'core', 'raptor', 'horns', 'sail', 'wings', 'spikes', 'fin', 'plates']) for (const flags of [{}, { healthy: true }, { boss: true, windup: true }, { target: true }]) { const s = strict(); drawSauriaV188(s.ctx, { w: 58, h: 70, vx: flags.healthy ? 80 : 0 }, { shape, ...flags }, 2.1); assert.ok(s.paints > 10); }
  for (const flags of [{}, { titan: true }, { finish: true, windup: true }]) { const s = strict(); machines.drawSiegeBossV188(s.ctx, { ...box, facing: flags.titan ? 1 : -1, vx: 30 }, flags, 3); assert.ok(s.paints > 80); }
  const s = strict(); machines.drawConsoleV188(s.ctx, 10, 20, 36, 48, { floor: 90 }); machines.drawConsoleV188(s.ctx, 10, 20, 36, 48, { floor: 900 }); machines.drawConsoleV188(s.ctx, 10, 20, 36, 48, { used: true }); machines.drawGantryV188(s.ctx, box, 'HANGAR'); machines.drawObstacleV188(s.ctx, { ...box, material: 'crate' }); machines.drawObstacleV188(s.ctx, { ...box, w: 12, material: 'panel' }); machines.drawDiveBellV188(s.ctx, box, 'CLOCHE', 1); machines.drawFernV188(s.ctx, 50, 600, 220, 3, 1);
  models.drawRearHatchV188(s.ctx, box, { open: true, rock: true }); models.drawEvidenceV188(s.ctx, box, 1); models.drawPowerRelayV188(s.ctx, box, 1); models.drawLiftPostV188(s.ctx, 5, 5); assert.ok(s.paints > 100); assert.equal(machines.canPaintV188({ fillRect() {} }), false, 'a bare context keeps the plain drawing');
});

test('the decor and the water are options of the drawing only, once each, in the production chain', () => {
  assert.equal(GameEngine.levelArchitectureV188, true); assert.equal(GameEngine.waterV188, true); assert.equal(withLevelArchitectureV188(GameEngine), GameEngine); assert.equal(withWaterV188(GameEngine), GameEngine);
  class Base { start() { this.running = true; } drawPlatform() { return 'grating'; } drawHazard() { return 'flat'; } } const engine = new (withWaterV188(withLevelArchitectureV188(Base)))(), hazard = { id: 'pool', kind: 'flood', active: true, x: 0, y: 0, w: 200, h: 90 };
  engine.start({ levelArchitectureV188: false, waterV188: false }); engine.hazards = [hazard]; engine.missionLevelRuntime = { templateId: 'planet-exterior' }; assert.equal(engine.architectureV188(), null); assert.equal(engine.drawPlatform({}, {}), 'grating'); assert.equal(engine.drawHazard({}, hazard), 'flat');
  engine.start({ editorProject: { id: 'forge' } }); assert.equal(engine.architectureV188(), null, 'Forge projects keep their drawing');
});

test('each Sauria caste has the body of its own host, never one shared silhouette with an accessory', () => {
  const trace = (shape, flags = {}) => { const calls = []; const ctx = new Proxy({}, { get: (t, key) => key in t ? t[key] : (...args) => { if (/To$|^arc$/.test(key)) calls.push(`${key}:${args.map(n => Math.round(n)).join()}`); }, set: (t, key, value) => { t[key] = value; return true; } }); drawSauriaV188(ctx, { w: 58, h: 70, vx: 0 }, { shape, ...flags }, 0); return new Set(calls); };
  const shapes = ['raptor', 'horns', 'sail', 'wings', 'spikes', 'fin', 'plates', 'warrior'], traces = shapes.map(shape => trace(shape));
  for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) { const shared = [...traces[i]].filter(call => traces[j].has(call)).length / Math.min(traces[i].size, traces[j].size); assert.ok(shared < .5, `${shapes[i]} / ${shapes[j]}: ${shared.toFixed(2)}`); }
  assert.notDeepEqual(trace('raptor'), trace('raptor', { healthy: true })); assert.notDeepEqual(trace('core', { boss: true }), trace('raptor', { boss: true }), 'the planetary core is an organ, not an animal');
});

test('on a phone held in landscape every mission control has its own cell beside the picture', () => {
  const css = fs.readFileSync(new URL('../styles-v50.css', import.meta.url), 'utf8'), html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), block = css.slice(css.indexOf('V188 phone held in landscape')), cells = [...block.matchAll(/^  \.mission-touch-controls (\S+) \{ grid-area: (\d) \/ (\d); \}/gm)].map(m => ({ target: m[1], cell: `${m[2]}/${m[3]}` }));
  const buttons = html.match(/<div class="mission-touch-controls.*?<\/div>/s)[0].match(/<button[^>]*>/g); assert.equal(cells.length, buttons.length); assert.equal(new Set(cells.map(c => c.cell)).size, cells.length, 'one control per cell'); assert.ok(cells.every(c => !c.cell.endsWith('/3')), 'the middle column is the picture');
  for (const button of buttons) { const id = button.match(/ id="([^"]+)"/)?.[1], key = button.match(/data-mission-key="([^"]+)"/)?.[1]; assert.ok(cells.some(c => c.target === `#${id}` || c.target === `[data-mission-key="${key}"]`), button); }
});
