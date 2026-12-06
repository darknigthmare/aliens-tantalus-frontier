import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as DT,
  setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyBoundsV105 as body, getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207 as hurt } from '../src/xeno-trials-moveset-v207.js';
import { xenoTrialsSegmentContactV147 } from '../src/xeno-trials-signatures-v147.js';
import { hashXenoTrialsReplayStateV232 as digest } from '../src/xeno-trials-replay-v232.js';
import { getXenoTrialsLabDiagnosticsV237 as view, drawXenoTrialsLabDiagnosticsV237 as draw,
  XENO_TRIALS_LAB_DIAGNOSTICS_V237 as CONTRACT } from '../src/xeno-trials-lab-diagnostics-v237.js';

// Actual native simulation and logical input streams. Setups below move, jump,
// strike and earn meter through the fixed-step engine. No live HP, position,
// meter, event, CPU, attack or result injection is used. Only malformed-copy
// refusal checks and Canvas paint/restore spies are explicit doubles.
const create = (config = {}) => createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'runner',
  introSeconds: 0, roundSeconds: 180, roundsToWin: 1, seed: 237, ...config });
function step(match, count = 1, input = {}, opponent = {}) {
  for (let i = 0; i < count; i++) stepXenoTrialsMatchV96(match, DT, input, opponent);
}
function until(match, predicate, input = {}, opponent = {}, budget = 1200) {
  while (!predicate(match) && budget-- > 0) step(match, 1,
    typeof input === 'function' ? input(match) : input, typeof opponent === 'function' ? opponent(match) : opponent);
  assert.ok(predicate(match), 'native input budget reached its requested state');
}
function approach(match, distance = 12) {
  until(match, m => gap(m.fighters[0], m.fighters[1], 1) <= distance, { right: true }); step(match);
}
const rectangle = value => ({ left: value.left, right: value.right, bottom: value.bottom, top: value.top });
function canvas() {
  const commands = [], stack = [];
  return { commands, stack, globalAlpha: .3, lineWidth: 9, strokeStyle: '#123', dash: [8],
    save() { stack.push({ globalAlpha: this.globalAlpha, lineWidth: this.lineWidth, strokeStyle: this.strokeStyle, dash: [...this.dash] }); commands.push(['save']); },
    restore() { Object.assign(this, stack.pop()); commands.push(['restore']); },
    setLineDash(value) { this.dash = [...value]; commands.push(['dash', ...value]); },
    strokeRect(...args) { commands.push(['rect', ...args]); }, beginPath() { commands.push(['begin']); },
    moveTo(...args) { commands.push(['move', ...args]); }, lineTo(...args) { commands.push(['line', ...args]); },
    stroke() { commands.push(['stroke']); } };
}

test('native body and hurt bounds are detached observations, with no whole-silhouette claim', () => {
  const m = create(), before = digest(m), d = view(m);
  assert.equal(d.version, 237); assert.equal(d.readOnly, true); assert.equal(d.rewardEligible, false);
  assert.deepEqual(d.actors[0].body, rectangle(body(m.fighters[0])));
  assert.deepEqual(d.actors[1].hurt, rectangle(hurt(m.fighters[1])));
  assert.ok(d.limitations.includes('authored-bounds-not-pixel-anatomy'));
  d.actors[0].body.left = 90000; d.actors[0].hp = 0; d.legend[0].dash.push(999);
  assert.equal(digest(m), before); assert.equal(CONTRACT.legend[0].dash.includes(999), false);
});

test('crouch changes only the actual hurt height and keeps push/body width', () => {
  const m = create(), original = view(m).actors[0]; step(m, 1, { crouch: true });
  const low = view(m).actors[0];
  assert.equal(low.crouched, true); assert.deepEqual(low.body, original.body);
  assert.equal(low.hurt.left, original.hurt.left); assert.equal(low.hurt.right, original.hurt.right);
  assert.ok(low.hurt.top < original.hurt.top); assert.deepEqual(low.hurt, rectangle(hurt(m.fighters[0])));
});

test('physical light progresses through its real startup, contact, recovery and idle', () => {
  const m = create(); approach(m); const hp = m.fighters[1].hp;
  step(m, 1, { light: true }); const first = view(m).actors[0].attack;
  assert.equal(first.phase, 'startup'); assert.equal(first.frame, 1); assert.equal(first.startupFrames, 11);
  assert.equal(first.supported, true); assert.ok(first.shape); assert.equal(first.consumed, false);
  until(m, value => value.fighters[0].attack?.hit === true);
  const hit = view(m); assert.equal(hit.actors[0].attack.phase, 'active');
  assert.equal(hit.actors[0].attack.consumed, true); assert.ok(m.fighters[1].hp < hp);
  assert.equal(hit.lastContacts.at(-1).type, 'hit'); assert.equal(hit.lastContacts.at(-1).attacker, 'player');
  assert.equal(hit.actors[0].attack.contact.availableNow, false, 'a consumed strike cannot promise a second contact');
  until(m, value => view(value).actors[0].attack?.phase === 'recovery');
  assert.equal(view(m).actors[0].attack.contact.windowOpen, false);
  until(m, value => !value.fighters[0].attack); assert.equal(view(m).actors[0].attack, null);
});

test('a real guarded contact remains geometry rather than a promise of full damage', () => {
  const m = create(); approach(m); const hp = m.fighters[1].hp;
  step(m, 1, { heavy: true }, { guard: true }); until(m, value => value.fighters[1].stats.blocks === 1, {}, { guard: true });
  const d = view(m), receipt = d.lastContacts.at(-1);
  assert.equal(receipt.type, 'block'); assert.ok(receipt.damage < 5); assert.equal(m.fighters[1].hp, hp - receipt.damage);
  assert.equal(d.actors[0].attack.phase, 'active'); assert.equal(d.actors[0].attack.supported, true);
  assert.ok(d.limitations.includes('contact-geometry-does-not-guarantee-damage'));
});

test('a whiff can expose its active band without reporting contact', () => {
  const m = create(); step(m, 1, { light: true }); until(m, value => view(value).actors[0].attack?.phase === 'active');
  const d = view(m), attack = d.actors[0].attack;
  assert.equal(attack.contact.withinReach, false); assert.equal(attack.contact.geometryMatches, false);
  assert.equal(attack.contact.availableNow, false); assert.deepEqual(d.lastContacts, []);
  until(m, value => !value.fighters[0].attack); assert.equal(m.fighters[0].stats.hits, 0);
});

test('a native precision parry remains a zero-damage contact receipt, not a predicted strike hit', () => {
  const m = create(); approach(m); const hp = m.fighters[0].hp;
  step(m, 1, {}, { heavy: true }); step(m, 22); step(m, 1, { parry: true });
  until(m, value => value.events.some(event => event.type === 'parry-v208'));
  const d = view(m), receipt = d.lastContacts.at(-1);
  assert.equal(receipt.type, 'parry-v208'); assert.equal(receipt.side, 'player');
  assert.equal(receipt.damage, 0); assert.equal(m.fighters[0].hp, hp);
  const before = digest(m); receipt.damage = 999; assert.equal(digest(m), before);
});

test('native low and anti-air bands retain their distinct target admission', () => {
  const low = create(); step(low, 1, { crouch: true, light: true });
  const a = view(low).actors[0]; assert.equal(a.attack.kind, 'low');
  assert.ok(a.attack.band.top < a.body.top * .5); assert.equal(a.attack.band.bottom, a.body.bottom);
  const anti = create(); step(anti, 1, { antiAir: true });
  const b = view(anti).actors[0]; assert.equal(b.attack.kind, 'anti-air');
  assert.ok(b.attack.band.top > b.body.top); assert.equal(b.attack.contact.targetGate, false, 'a grounded target does not become a valid anti-air');
});

test('airborne heavy and descending air-light use actual vertical body and descending reach', () => {
  const m = create(); step(m, 1, { jump: true }); step(m, 1, { heavy: true });
  const heavy = view(m).actors[0]; assert.equal(heavy.airborne, true); assert.equal(heavy.attack.kind, 'heavy');
  assert.ok(heavy.body.bottom > 0); assert.equal(heavy.attack.band.bottom, heavy.body.bottom);
  const descending = create(); step(descending, 1, { jump: true });
  until(descending, v => v.fighters[0].y > 0 && v.fighters[0].vy < 0); step(descending, 1, { light: true });
  const air = view(descending).actors[0]; assert.equal(air.attack.kind, 'air-hit'); assert.equal(air.airborne, true);
  assert.ok(air.attack.band.bottom < air.body.bottom); assert.equal(air.attack.supported, true);
});

test('earned Runner super keeps its binary native31-frame startup instead of rounding to30', () => {
  const m = create({ playerId: 'runner', opponentId: 'queen' });
  until(m, v => v.fighters[0].superMeterV148 >= 100, value => {
    const [a, b] = value.fighters;
    return gap(a, b, 1) > 14 ? { right: true } : !a.attack && a.stamina >= 25 ? { heavy: true } : {};
  }, {}, 4000);
  until(m, v => !v.fighters[0].attack && v.fighters[0].stamina >= 70);
  step(m, 1, { super: true }); assert.equal(m.fighters[0].attack?.kind, 'super');
  step(m, 29); const d = view(m).actors[0].attack;
  assert.equal(d.frame, 30); assert.equal(d.phase, 'startup'); assert.equal(d.startupFrames, 31);
  step(m); assert.equal(view(m).actors[0].attack.phase, 'active'); assert.equal(view(m).actors[0].attack.frame, 31);
});

test('both Arachnoid variants observe their own native bounds without substituting a palette', () => {
  for (const variant of ['grey', 'purple']) {
    const m = create({ playerId: 'arachnoid', playerVariant: variant }); const d = view(m);
    assert.equal(d.actors[0].variant, variant); assert.deepEqual(d.actors[0].body, rectangle(body(m.fighters[0])));
    const before = digest(m); const ctx = canvas(); assert.equal(draw(ctx, d), 4); assert.equal(digest(m), before);
  }
});

test('signature projectile diagnostic uses the real swept expanded AABB and predicts the stationary native contact', () => {
  const m = create({ playerId: 'import-game-afe2-warden', opponentId: 'warrior' });
  step(m, 1, { special: true }); until(m, value => value.projectiles.length > 0);
  const native = m.projectiles[0], projectile = view(m).projectiles[0];
  assert.equal(projectile.method, 'segment-expanded-hurt-aabb'); assert.equal(projectile.marginX, native.radiusV147);
  assert.equal(projectile.marginY, native.radiusV147); assert.equal(projectile.forecastIncludesTargetMotion, false);
  const target = hurt(m.fighters[1]); assert.equal(projectile.targets[0].box.left, target.left - native.radiusV147);
  let found = false;
  for (let i = 0; i < 200 && m.projectiles.length; i++) {
    const p = view(m).projectiles[0];
    const hit = xenoTrialsSegmentContactV147(p.position.x, p.position.y, p.next.x, p.next.y, p.targets[0].box, 0);
    const hp = m.fighters[1].hp; step(m);
    if (hit !== null) { assert.ok(m.fighters[1].hp < hp); found = true; break; }
  }
  assert.equal(found, true); assert.equal(view(m).lastContacts.at(-1).type, 'hit');
});

test('legacy pulse shows target-side9-unit horizontal margin instead of inventing a projectile circle', () => {
  const m = create({ playerId: 'synth-trooper', opponentId: 'warrior' }); step(m, 1, { special: true });
  until(m, value => value.projectiles.length > 0);
  const d = view(m), p = d.projectiles[0]; assert.equal(p.method, 'horizontal-sweep-current-y');
  assert.equal(p.marginX, 9); assert.equal(p.marginY, 0); assert.equal(p.targets[0].box.left, hurt(m.fighters[1]).left - 9);
  assert.equal(p.targets[0].box.top, hurt(m.fighters[1]).top); assert.equal('radius' in p, false);
  assert.equal(d.actors[0].attack.shape, null); assert.equal(d.actors[0].attack.reason, 'projectile-emission');
});

test('paired grabs, flame and explosions retain timing but do not receive fabricated rectangular hitboxes', () => {
  for (const [id, reason] of [['prowler', 'paired-grapple'], ['synth-incinerator', 'flame-cone'], ['import-game-afe2-exploder', 'radial-detonation']]) {
    const m = create({ playerId: id }); step(m, 1, { special: true });
    const a = view(m).actors[0].attack; assert.ok(a, id); assert.equal(a.reason, reason); assert.equal(a.supported, false);
    assert.equal(a.shape, null); assert.equal(a.phase, 'startup'); assert.equal(a.contact.geometryMatches, false);
  }
});

test('observing and painting every native frame preserves an unobserved twin simulation and the Canvas transform', () => {
  const a = create(), b = create(), ctx = canvas();
  for (let i = 0; i < 500; i++) {
    const input = i < 90 ? { right: true } : i === 91 ? { heavy: true } : i === 180 ? { jump: true }
      : i === 230 ? { light: true } : i > 350 && i < 400 ? { crouch: true } : {};
    step(a, 1, input); step(b, 1, input); const before = digest(a); const d = view(a);
    draw(ctx, d); assert.equal(digest(a), before);
  }
  assert.deepEqual(a, b); assert.equal(ctx.stack.length, 0); assert.equal(ctx.globalAlpha, .3);
  assert.equal(ctx.lineWidth, 9); assert.equal(ctx.strokeStyle, '#123'); assert.deepEqual(ctx.dash, [8]);
  const d = view(a), first = ctx.commands.find(c => c[0] === 'rect');
  assert.ok(first); assert.equal(first[2], 450 - body(create().fighters[0]).top);
  assert.equal(d.readOnly, true);
});

test('pause observations freeze native frame age, and malformed or multi-actor modes fail closed', () => {
  const m = create(); step(m, 1, { light: true }); setXenoTrialsPausedV96(m, true);
  const before = digest(m), first = view(m); step(m, 60, { heavy: true });
  assert.equal(digest(m), before); assert.deepEqual(view(m), first);
  for (const mutate of [v => { v.fighters[0].id = 'not-a-fighter'; }, v => { v.fighters[0].x = Infinity; },
    v => { v.tagV232 = {}; }, v => { v.hordeV180 = {}; }, v => { v.operationV188 = {}; }, v => { v.fighters.pop(); }]) {
    const copy = structuredClone(m); mutate(copy); assert.equal(view(copy), null);
  }
  assert.equal(view(null), null); assert.equal(draw(null, first), 0); assert.equal(draw(canvas(), null), 0);
});
