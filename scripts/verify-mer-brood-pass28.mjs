/* The original survey owns elapsed work, actor population and completion.
 * The visual adapter observes that operation and draws one rear-plane egg. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const core = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const root = 'dlc/sea-of-sorrows-visual/';
const pack = {};
vm.runInNewContext(read(root + 'src/art-pack.js').toString(), pack);
const { organic } = pack.SoSArtPack.assets;
const adapter = new vm.Script(read(root + 'src/png-renderer.js').toString());
const keys = { closed:'egg', tense:'egg-tense', opening:'egg-opening', open:'egg-open' };
const modes = ['HYBRID', 'CLASSIC'];
const operation = core.OBJECTIVES['o12-02'];
const snapshots = new Map();

function visit(mode) {
  if (snapshots.has(mode)) return snapshots.get(mode);
  const saves = {};
  const run = traverse(mode, false, 'exploration', {
    fullTour:true, defensive:true, fieldFeatures:true, pursuitTour:true,
    sensorTour:true, lightingTour:true, storageTour:true,
    observe(g) {
      const { id } = g.room;
      if (!['s32','s33'].includes(id)) return;
      if (id === 's32' && g.current?.id === operation.id && g.nearby()?.id === operation.id &&
          !g.rs.work[operation.id] && g.validate(g.state)) saves.approach = g.exportSave();
      if (g.state.flags.brood_seen && !saves[id] && g.validate(g.state)) saves[id] = g.exportSave();
    },
  });
  assert.ok(run.passed && run.rooms.length === 50 && run.objectives === 33);
  assert.deepEqual(Object.keys(saves), ['approach','s32','s33']);
  snapshots.set(mode, saves);
  return saves;
}

function load(save) {
  const g = new core.Game();
  g.importSave(save);
  g.drainEvents();
  assert.ok(g.validate(g.state));
  return g;
}

// The stub exercises the loaded production adapter. Network and Canvas
// failure cases do not affect any game state or modify the shipped pack.
function fixture(g, broken, failure) {
  const entries = { ...organic }, requests = new Set(), draws = [];
  if (failure === 'absent') delete entries[broken];
  if (failure === 'scope') entries[broken] = { ...entries[broken], sceneScope:['s33'] };
  if (failure === 'label') entries[broken] = { ...entries[broken], phase:'closed' };
  if (failure === 'operation') entries[broken] = { ...entries[broken], operationId:'other' };
  const depth = [];
  class Image {
    set src(path) {
      this.key = path.split('/').at(-1).slice(0,-4);
      requests.add(this.key);
      this.naturalWidth = entries[this.key].width;
      this.naturalHeight = entries[this.key].height;
      if (this.key === broken) {
        if (failure === 'error') return this.onerror();
        if (failure === 'loading') return;
        if (failure === 'size') this.naturalWidth++;
      }
      this.onload();
    }
  }
  class Renderer {
    constructor() {
      this.game = g;
      this.unit = 1;
      this.ctx = {
        globalAlpha:1,
        save() { depth.push(this.globalAlpha); }, restore() { this.globalAlpha = depth.pop(); },
        translate() {}, scale() {},
        drawImage(image) {
          if (image.key === broken && failure === 'draw') throw Error('PNG draw failed');
          draws.push(image.key);
        },
      };
    }
    pos(x,z) { return {x,y:z}; }
    shadow() {}
    tacticalGround() {}
    egg() { draws.push('vector'); }
  }
  const context = { SoSCore:core, Image, SoSRenderer:Renderer, SoSArtPack:{assets:{organic:entries}} };
  adapter.runInNewContext(context);
  const r = new Renderer();
  function draw({ reduced=false, clock=g.time, individual } = {}) {
    const save = g.exportSave();
    draws.length = 0;
    r.reduced = reduced;
    if (individual) r.egg(individual);
    else r.tacticalGround(clock);
    assert.equal(save, g.exportSave());
    assert.equal(depth.length, 0);
    assert.equal(r.ctx.globalAlpha, 1);
    return [...draws];
  }
  return { draw, requests, phase:() => context.SoSPngRenderer.broodPhase(g) };
}

test('Mer · quatre dessins distincts sur le repérage de 2,5 s en s32', () => {
  assert.deepEqual([operation.room,operation.type,operation.flag,operation.x,operation.operation.duration],
    ['s32','brood','brood_seen',1889,2.5]);
  const hashes = new Set();
  for (const [phase,key] of Object.entries(keys)) {
    const entry = organic[key];
    assert.equal(entry.src, 'sprites/organic/' + key + '.png');
    const bytes = read(root + entry.src);
    hashes.add(sha(bytes));
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[25]], [entry.width,entry.height,6]);
    assert.equal(entry.facing, 'none');
    if (phase === 'closed') continue;
    assert.equal(entry.stateSource, 'organic/egg');
    assert.deepEqual([...entry.sceneScope], ['s32']);
    assert.equal(entry.phase, phase);
    assert.equal(entry.operationId, operation.id);
    const [x,y,w,h] = entry.crop;
    assert.ok(entry.pivot[0] >= x && entry.pivot[0] <= x+w);
    assert.ok(entry.pivot[1] >= y && entry.pivot[1] <= y+h);
  }
  assert.equal(hashes.size, 4);
});

for (const mode of modes) test('Mer · ' + mode + ' · les seuils suivent le travail et persistent après reprise', () => {
  const saves = visit(mode);
  let g = load(saves.approach), stage = fixture(g);
  const population = () => g.rs.enemies.map(e => [e.id,e.kind,e.mode,e.hp]);
  const start = population();
  for (let step=0; step<=50; step++) {
    if (step) g.step(.05,{use:true});
    const phase = step < 10 ? 'closed' : step < 25 ? 'tense' : step < 40 ? 'opening' : 'open';
    assert.equal(stage.phase(), phase);
    assert.deepEqual(stage.draw({clock:g.time+10000}), [keys[phase]]);
    assert.deepEqual(stage.draw({reduced:true}), [step===50 ? keys.open : keys.closed]);
    assert.deepEqual(population(), start);
    if (![12,30,45].includes(step)) continue;
    const elapsed = g.rs.work[operation.id];
    for (let i=0; i<6; i++) g.step(.05,{});
    assert.equal(g.activeWork, null);
    assert.equal(g.rs.work[operation.id], elapsed);
    assert.deepEqual(stage.draw(), [keys[phase]]);
    g = load(g.exportSave());
    stage = fixture(g);
    assert.deepEqual(stage.draw(), [keys[phase]]);
  }
  assert.ok(g.state.flags.brood_seen);
  for (const raw of [g.exportSave(), saves.s32]) {
    const again = fixture(load(raw));
    assert.deepEqual(again.draw({clock:0}), [keys.open]);
    assert.deepEqual(again.draw({clock:1e8}), [keys.open]);
    assert.deepEqual(again.draw({individual:{x:1879,z:.24}}), [keys.closed]);
  }
  const other = fixture(load(saves.s33));
  assert.deepEqual(other.draw(), []);
  assert.deepEqual(other.draw({individual:{x:2045,z:.2,operationId:operation.id}}), [keys.closed]);
  assert.deepEqual([...other.requests], ['egg']);
});

test('Mer · ressources manquantes, illisibles ou hors scène, et réglage de mouvement réduit', () => {
  const saves = visit('HYBRID');
  const g = load(saves.approach);
  const quiet = fixture(g);
  assert.deepEqual(quiet.draw({reduced:true}), [keys.closed]);
  assert.deepEqual([...quiet.requests], [keys.closed, keys.open]);
  for (const failure of ['absent','loading','error','size','draw'])
    assert.deepEqual(fixture(g, keys.closed, failure).draw(), ['vector']);
  for (let tick=1; tick<=50; tick++) {
    g.step(.05,{use:true});
    const key = {15:keys.tense, 30:keys.opening, 45:keys.open, 50:keys.open}[tick];
    if (!key) continue;
    for (const failure of ['absent','loading','error','size','scope','label','operation','draw'])
      assert.deepEqual(fixture(g,key,failure).draw(), [keys.closed]);
  }
  assert.deepEqual(fixture(g,keys.opening,'error').draw(), [keys.open]);
});

const sequence = [
  ['before','closed',0,''], ['closed','closed',.25,'Pulsation sourde'],
  ['tense','tense',.75,'La membrane se tend'], ['opening','opening',1.5,'L’œuf s’entrouvre'],
  ['open','open',2.25,'Souffle humide'], ['complete','open',2.5,''], ['stable','open',2.5,''],
];
function verifyFrames(frames, staticUntilDone) {
  assert.equal(frames.length, sequence.length);
  const at = f => f.pivot[0]+f.cameraPx;
  for (const [index,frame] of frames.entries()) {
    assert.deepEqual([frame.name,frame.phase,frame.elapsed,frame.caption], sequence[index]);
    assert.equal(frame.room, 's32');
    assert.equal(frame.working, index>0 && index<5);
    assert.equal(frame.complete, index>=5);
    const expected = staticUntilDone && !frame.complete ? 'closed' : frame.phase;
    assert.equal(frame.asset, 'organic/' + keys[expected]);
    assert.ok(Math.min(...frame.edges)>=0 && frame.error<=.01);
    // Loading the next objective reflows the HUD and resizes the Canvas.
    // Its anchor is still compared to pos(2045,.2) in the new viewport
    // via frame.error. Raw pixel coordinates only match before that resize.
    if (frame.name !== 'stable') {
      assert.ok(Math.abs(at(frame)-at(frames[0]))<.003);
      assert.equal(frame.pivot[1], frames[0].pivot[1]);
    }
    assert.equal(frame.enemyCount, frames[0].enemyCount);
    assert.equal(frame.liveCount, frames[0].liveCount);
  }
}

test('Mer · Chromium, vingt vues, deux interruptions et un PNG volontairement bloqué', () => {
  const { brood } = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_24.json'));
  assert.deepEqual(brood.scope,['s32']);
  assert.equal(brood.operationId, operation.id);
  assert.deepEqual(brood.errors, []);
  assert.deepEqual(brood.blocked, ['egg-opening.png']);
  assert.equal(brood.views.length,20);
  assert.equal(Object.keys(brood.captures).length,20);
  for (const [phase,key] of Object.entries(keys))
    assert.equal(brood.sources[phase], sha(read(root+organic[key].src)));
  for (const mode of modes) {
    for (const [id,save] of Object.entries(visit(mode)))
      assert.equal(brood.saveSources[mode][id], sha(save));
    for (const [width,height] of [[1366,768],[1024,576],[390,844],[320,568],[844,390]]) {
      for (const reduced of [false,true]) {
        const { frames } = brood.views.find(v => v.mode===mode && v.width===width &&
          v.height===height && v.reduced===reduced);
        verifyFrames(frames,reduced);
      }
      if (width===1366 || width===390) for (const name of [...Object.keys(keys),'stable'])
        assert.match(brood.captures[`brood-${mode}-${width}-${name}.png`], /^[a-f0-9]{64}$/);
    }
    const {before,released,paused,resumed,opened,completed} = brood.interruptions[mode];
    for (const frame of [before,released,paused,resumed])
      assert.deepEqual([frame.asset,frame.elapsed,frame.working],['organic/egg-opening',1.5,frame===before]);
    assert.deepEqual([opened.asset,completed.asset,completed.complete],['organic/egg-open','organic/egg-open',true]);
    assert.deepEqual(brood.guards[mode],[
      {room:'s32',complete:true,scene:['organic/egg-open'],other:['organic/egg']},
      {room:'s33',complete:true,scene:[],other:['organic/egg']},
    ]);
  }
  verifyFrames(brood.fallback,true);
});
