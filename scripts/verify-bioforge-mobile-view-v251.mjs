import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveBioforgeCanvasViewV251, projectBioforgePointerV251, drawBioforgeMobileHudV251 } from '../src/bioforge-mobile-view-v251.js';
import { withBioforgeRuntimeV80 } from '../src/bioforge-runtime-v80.js';
import { withBioforgeContainmentLabV188 } from '../src/bioforge-lab-runtime-v188.js';
import { drawBioforgeLabFrontV188 } from '../src/bioforge-lab-render-v188.js';
import { bindCombatPointerAimV83, refreshCombatPointerAimV83 } from '../src/mission-input-v77.js';
import { resolveCombatMuzzleV83 } from '../src/combat-aim-v83.js';
import { withNextGenRenderV188 } from '../src/next-gen-render-v188.js';

const world = { width: 2880, height: 720, floorY: 620 };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≈ ${expected}`);
const lab = withBioforgeContainmentLabV188(class {}).prototype;
const draw = withBioforgeRuntimeV80(class {}).prototype.draw;
function subject(width = 390, height = width * 9 / 16) {
  const rect = { left: 17, top: 31, width, height };
  const engine = { canvas: { width: 1280, height: 720, getBoundingClientRect: () => rect },
    camera: { x: 370, y: 0 }, player: { x: 800, y: 528, w: 42, h: 92, facing: 1, alive: true }, bioforgeLevelV80: { world } };
  engine.getBioforgeCanvasViewV251 = lab.getBioforgeCanvasViewV251.bind(engine);
  engine.projectCombatPointerV251 = lab.projectCombatPointerV251.bind(engine);
  return { engine, rect };
}
function context() {
  const stack = [], texts = [], panels = [];
  const ctx = { a: 1, d: 1, e: 0, f: 0, font: '12px monospace', textAlign: 'left',
    save() { stack.push({ a: this.a, d: this.d, e: this.e, f: this.f, font: this.font, textAlign: this.textAlign }); },
    restore() { assert.ok(stack.length); Object.assign(this, stack.pop()); },
    scale(x, y) { this.a *= x; this.d *= y; }, translate(x, y) { this.e += x * this.a; this.f += y * this.d; },
    clearRect() {}, fillRect(x, y, w, h) { panels.push({ x: x * this.a + this.e, y: y * this.d + this.f, w: w * this.a, h: h * this.d }); },
    strokeRect() {}, measureText(text) { return { width: String(text).length * Number.parseFloat(this.font.replace('bold ', '')) * .6 }; },
    fillText(text, x, y) { const width = this.measureText(text).width; texts.push({ text, x: (x - (this.textAlign === 'center' ? width / 2 : 0)) * this.a + this.e,
      y: y * this.d + this.f, w: width * this.a, font: Number.parseFloat(this.font.replace('bold ', '')) * this.d }); }
  };
  return { ctx, stack, texts, panels };
}

test('390 px frame doubles marine visibility and stays within the unchanged world', () => {
  const { engine, rect } = subject(), before = structuredClone({ world, player: engine.player, camera: engine.camera });
  const frame = engine.getBioforgeCanvasViewV251();
  assert.equal(frame.mobile, true); near(frame.width, 650); near(frame.height, 365.625);
  near(frame.x, 528.5); near(frame.y, 305.5625); near(engine.player.h / frame.height * rect.height, 55.2);
  for (const [x, y] of [[0, 0], [2838, 628], [1200, 84], [800, 400]]) {
    const player = { ...engine.player, x, y };
    const view = resolveBioforgeCanvasViewV251({ rect, player, camera: engine.camera, world });
    assert.ok(view.x >= 0 && view.y >= 0 && view.x + view.width <= world.width && view.y + view.height <= world.height);
    assert.ok(player.x >= view.x && player.x + player.w <= view.x + view.width);
  }
  assert.deepEqual({ world, player: engine.player, camera: engine.camera }, before);
});

test('large/hidden canvases preserve the native desktop frame; resize needs no physical migration', () => {
  const { engine, rect } = subject(1280, 720);
  assert.deepEqual(engine.getBioforgeCanvasViewV251(), { mobile: false, x: 370, y: 0, width: 1280, height: 720, zoom: 1, cssWidth: 1280, cssHeight: 720 });
  Object.assign(rect, { width: 390, height: 219.375 }); assert.equal(engine.getBioforgeCanvasViewV251().mobile, true);
  Object.assign(rect, { width: 0, height: 0 }); assert.equal(engine.getBioforgeCanvasViewV251().mobile, false);
  Object.assign(rect, { width: 1280, height: 720 }); assert.equal(engine.getBioforgeCanvasViewV251().x, 370);
});

test('native draw projects world, actors and parallax together; HUD and backing-store DPR stay independent', () => {
  for (const cssWidth of [390, 1280]) for (const dpr of [1, 2]) {
    const { engine, rect } = subject(cssWidth), { ctx, stack } = context(), layers = {};
    engine.ctx = ctx; engine.canvas.width *= dpr; engine.canvas.height *= dpr;
    for (const name of ['Backdrop', 'World', 'Foreground', 'Actors', 'Purge', 'Hud']) engine[`drawBioforge${name}V80`] = () => { layers[name] = { a: ctx.a, d: ctx.d, e: ctx.e, f: ctx.f }; };
    draw.call(engine);
    assert.equal(stack.length, 0); assert.deepEqual(layers.World, layers.Actors); assert.deepEqual(layers.World, layers.Purge);
    assert.deepEqual(layers.Backdrop, layers.Foreground); assert.deepEqual(layers.Hud, { a: dpr, d: dpr, e: 0, f: 0 });
    const frame = engine.getBioforgeCanvasViewV251();
    near(layers.World.e, -frame.x * frame.zoom * dpr); near(layers.World.f, -frame.y * frame.zoom * dpr);
    near(engine.player.h * layers.Actors.d * rect.height / engine.canvas.height, cssWidth === 390 ? 55.2 : 92);
    const point = projectBioforgePointerV251(frame, rect.left + rect.width * .75, rect.top + rect.height * .4, rect);
    near((point.x * layers.Actors.a + layers.Actors.e) / engine.canvas.width, .75);
    near((point.y * layers.Actors.d + layers.Actors.f) / engine.canvas.height, .4);
  }
});

test('native pointer binder follows framing during movement/resize, clears on pause, and accepts a new touch after resume', () => {
  const previousDocument = globalThis.document;
  globalThis.document = Object.assign(new EventTarget(), { activeElement: null, hidden: false, hasFocus: () => true });
  try {
    const { engine, rect } = subject(), held = [];
    engine.canvas = Object.assign(new EventTarget(), engine.canvas, { focus() { document.activeElement = this; }, setPointerCapture() {}, releasePointerCapture() {} });
    Object.assign(engine, { running: true, paused: false, mission: { state: 'active' }, setHeldGameplayKeyV77: (code, active) => held.push([code, active]), canRouteGameplayKey: () => true });
    let starts = 0;
    const dispose = bindCombatPointerAimV83(engine.canvas, engine, () => starts++);
    const start = () => {
      const event = new Event('pointerdown'); Object.assign(event, { pointerId: 7, pointerType: 'touch', isPrimary: false, clientX: rect.left + rect.width * .75, clientY: rect.top + rect.height * .4 });
      engine.canvas.dispatchEvent(event);
    };
    const matches = () => {
      const point = engine.projectCombatPointerV251(rect.left + rect.width * .75, rect.top + rect.height * .4, rect);
      const shoulder = resolveCombatMuzzleV83(engine.player, { facing: engine.player.facing }, { barrelLength: 0 });
      near(engine.player.pointerAimV83.x + shoulder.x, point.x); near(engine.player.pointerAimV83.y + shoulder.y, point.y);
    };
    start(); matches(); assert.equal(starts, 1);
    engine.player.x += 120; engine.canvas.width = 2560; engine.canvas.height = 1440;
    refreshCombatPointerAimV83(engine.canvas, engine); matches();
    const fixedPointer = { x: rect.left + rect.width * .75, y: rect.top + rect.height * .4 };
    Object.assign(rect, { width: 720, height: 405 }); refreshCombatPointerAimV83(engine.canvas, engine);
    const after = engine.projectCombatPointerV251(fixedPointer.x, fixedPointer.y, rect);
    const shoulder = resolveCombatMuzzleV83(engine.player, {}, { barrelLength: 0 });
    near(engine.player.pointerAimV83.x + shoulder.x, after.x); near(engine.player.pointerAimV83.y + shoulder.y, after.y);
    engine.paused = true; refreshCombatPointerAimV83(engine.canvas, engine);
    assert.equal(engine.player.pointerAimV83, null); assert.deepEqual(held.at(-1), ['KeyF', false]);
    engine.paused = false; assert.equal(refreshCombatPointerAimV83(engine.canvas, engine), null);
    start(); matches(); assert.equal(starts, 2); dispose(); assert.equal(engine.player.pointerAimV83, null);
    for (const project of [undefined, () => ({ x: NaN, y: 1 })]) {
      engine.projectCombatPointerV251 = project; engine.camera.y = 12;
      const release = bindCombatPointerAimV83(engine.canvas, engine); start();
      near(engine.player.pointerAimV83.x + shoulder.x, engine.camera.x + 1280 * .75);
      near(engine.player.pointerAimV83.y + shoulder.y, engine.camera.y + 720 * .4);
      release();
    }
  } finally { globalThis.document = previousDocument; }
});

test('HUD and interaction text use CSS-sized fonts and stay inside the 390 px canvas', () => {
  const { engine } = subject(), frame = engine.getBioforgeCanvasViewV251(), hud = context();
  drawBioforgeMobileHudV251(hud.ctx, frame, { title: 'BIOFORGE · CONFIGURATION · STOCKAGE FROID', summary: 'DRONE BIG CHAP · 2/12 IMPRIMÉS · 1 NEUTRALISÉS',
    instruction: 'E — ANALYSE DE LA DERNIÈRE SESSION', secure: true });
  assert.equal(hud.stack.length, 0);
  for (const text of hud.texts) { const scale = frame.cssWidth / 1280; assert.ok(text.x * scale >= 8 && (text.x + text.w) * scale <= 382); assert.ok(text.font * scale >= 12 - 1e-8); }
  const front = context(); front.ctx.scale(frame.zoom, frame.zoom); front.ctx.translate(-frame.x, -frame.y);
  drawBioforgeLabFrontV188(front.ctx, { level: { world }, cameraX: frame.x, cameraY: frame.y, viewportWidth: frame.width, viewportHeight: frame.height,
    mobile: true, prompt: { x: engine.player.x, prompt: 'E — ANALYSE DE LA DERNIÈRE SESSION' } });
  assert.equal(front.stack.length, 0);
  assert.equal(front.texts.length, 0, 'mobile prompts share the HUD instead of overlapping the actor');
});

test('mobile HUD avoids the terminal after landscape rotation and when the portrait terminal is expanded', () => {
  for (const [width, height, obstruction] of [[693, 390, { left: 12, right: 322, top: 12, bottom: 192 }],
    [390, 219.375, { left: 8, right: 382, top: -300, bottom: 42 }]]) {
    const { engine } = subject(width, height), frame = engine.getBioforgeCanvasViewV251(), { ctx, panels } = context();
    drawBioforgeMobileHudV251(ctx, frame, { title: 'BIOFORGE · CONFIGURATION', summary: 'DRONE BIG CHAP · 0/1 IMPRIMÉS', instruction: 'E — OUVRIR LE SAS', obstruction });
    const panel = panels[0], scaleX = width / 1280, scaleY = height / 720;
    assert.ok(panel.x * scaleX >= obstruction.right + 8 - 1e-8 || panel.y * scaleY >= obstruction.bottom + 8 - 1e-8);
    assert.ok((panel.x + panel.w) * scaleX <= width + 1e-8 && (panel.y + panel.h) * scaleY <= height + 1e-8);
  }
});

test('ResizeObserver redraws a prepared stopped or paused lab without updating gameplay, and ignores a hidden presentation', () => {
  const previous = globalThis.ResizeObserver; let resize;
  globalThis.ResizeObserver = class { constructor(callback) { resize = callback; } observe(canvas) { assert.ok(canvas); } };
  try {
    const Lab = withBioforgeContainmentLabV188(class { constructor(canvas) { this.canvas = canvas; } });
    const engine = new Lab({}), state = { running: false, paused: false, bioforgePreparedV80: true, bioforgePresentationActiveV126: true };
    let draws = 0; Object.assign(engine, state, { draw: () => draws++ });
    resize(); assert.equal(draws, 1);
    engine.running = true; engine.paused = true; resize(); assert.equal(draws, 2);
    engine.bioforgePresentationActiveV126 = false; resize(); assert.equal(draws, 2);
    for (const [key, value] of Object.entries(state)) if (key !== 'running' && key !== 'paused' && key !== 'bioforgePresentationActiveV126') assert.equal(engine[key], value);
  } finally { globalThis.ResizeObserver = previous; }
});

test('a custom scene with its own start can run the inherited native frame loop', () => {
  const Render = withNextGenRenderV188(class { loop(time) { this.frames = (this.frames || 0) + 1; return time; } });
  const engine = new Render(); engine.running = true; engine.paused = false;
  assert.equal(engine.loop(100), 100); assert.equal(engine.renderGovernorV188, undefined);
  assert.equal(engine.loop(116), 116); assert.equal(engine.renderGovernorV188.level, 0);
  assert.equal(engine.loop(132), 132); assert.equal(engine.frames, 3);
  const governor = engine.renderGovernorV188; engine.paused = true; engine.loop(148);
  assert.equal(engine.renderGovernorV188, governor);
});
