import { getXenoTrialsOperatorV261 as operator, getXenoTrialsOperatorsV261 as operators } from './xeno-trials-operators-v261.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_ARENA_V105 as arena } from './xeno-trials-geometry-v105.js';
import { currentLanguageV185 } from './i18n-v185.js';

// The receiver is a strip on the floor. One sample per native tick,
// twice as strong when the operator is alone in the strip.
const warning = 180, sweep = 300, feedback = 120, returnAge = warning + sweep;
const layouts = [
  {
    id: 'xth257-bridge-link', stageId: 'xt179-bridge', reward: 455, roundSeconds: 180,
    title: ['ÉCHO 01 · PASSERELLE', 'ECHO 01 · BRIDGE'],
    description: ['Suivez la balise du poste de commandement. Le premier signal part vers l’est. Repoussez les intrus pour accélérer la charge.',
      'Follow the command station beacon. The first signal travels east. Drive intruders out to charge faster.'],
    radius: 116, distance: 310, target: 270,
    waves: [
      ['VEILLE', 'WATCH', 'right', 'LLRLLR', 4, 15, .11, ['runner', 'prowler']],
      ['LIAISON', 'UPLINK', 'left', 'RLLRRRLL', 5, 17, .12, ['runner', 'synth-trooper', 'prowler']],
      ['RETRANSMISSION', 'RELAY', 'right', 'LLRRLRRLRL', 6, 19, .13, ['synth-sniper', 'runner', 'panther']]
    ]
  },
  {
    id: 'xth257-archive-link', stageId: 'xt179-archives', reward: 500, roundSeconds: 190,
    title: ['ÉCHO 02 · BANDE TÉMOIN', 'ECHO 02 · RECORDING STRIP'],
    description: ['Le lecteur des archives balaie une bande plus étroite. Les synthétiques ouvrent le feu depuis les deux accès.',
      'The archive reader scans a narrower strip. Synthetics fire from both entrances.'],
    radius: 108, distance: 355, target: 300,
    waves: [
      ['LECTURE', 'READ', 'left', 'RRLLRLLR', 5, 16, .11, ['synth-trooper', 'runner', 'prowler']],
      ['COPIE', 'COPY', 'right', 'LRRRLLLR', 6, 18, .12, ['synth-sniper', 'runner', 'synth-guard']],
      ['VÉRIFICATION', 'VERIFY', 'left', 'RLLLRRLRLR', 6, 20, .13, ['synth-trooper', 'panther', 'runner', 'prowler']]
    ]
  },
  {
    id: 'xth257-extraction-link', stageId: 'xt179-ship-extraction', reward: 570, roundSeconds: 210,
    title: ['ÉCHO 03 · COULOIR DE SORTIE', 'ECHO 03 · EXIT CORRIDOR'],
    description: ['La balise d’extraction file entre deux fronts. Gardez la bande libre pour la verrouiller avant le retour du signal.',
      'The extraction beacon races between two fronts. Clear the strip to secure the lock before the signal returns.'],
    radius: 98, distance: 400, target: 330,
    waves: [
      ['EMBARQUEMENT', 'BOARDING', 'right', 'LRRLRRLL', 5, 17, .10, ['prowler', 'runner', 'armored-runner']],
      ['REPLI', 'FALLBACK', 'right', 'RLLRRLLRRL', 6, 19, .11, ['runner', 'panther', 'spitter']],
      ['DÉCOLLAGE', 'LIFTOFF', 'left', 'LLRRRLLRLRRL', 8, 21, .12, ['runner', 'prowler', 'synth-trooper', 'warrior']]
    ]
  }
];
const local = pair => pair[currentLanguageV185() === 'en' ? 1 : 0];
export const XENO_TRIALS_HORDE_ECHO_V257 = Object.freeze(layouts.map(layout => {
  const { id, stageId, reward, roundSeconds, radius, distance, target } = layout;
  const waves = Object.freeze(layout.waves.map(([fr, en, side, gatesV256, concurrent, hp, damageScale, ids], index) =>
    Object.freeze({ index, get label() { return currentLanguageV185() === 'en' ? en : fr; },
      ingressV213: 'split', side, gatesV256, total: gatesV256.length, concurrent, hp, damageScale, opponentIds: Object.freeze(ids) })));
  return Object.freeze({ id, stageId, reward, roundSeconds, waves, echoV257: Object.freeze({ radius, distance, target }),
    get title() { return local(layout.title); }, get label() { return local(layout.title); },
    get description() { return local(layout.description); },
    get orders() {
      return currentLanguageV185() === 'en'
        ? 'Stay on the moving strip for up to 2.5 seconds. A hostile on the strip halves the charge rate. A full charge stops incoming shots in the strip and restores up to 24 stamina on return. If the charge falls short, jump or step out on return to avoid losing 12 stamina. Clear all three waves to win.'
        : 'Restez au sol dans la bande mobile pendant le balayage de 2,5 s. Un ennemi dans la bande ralentit la charge de moitié. À pleine charge, la bande intercepte les tirs et le retour du signal rend jusqu’à 24 points d’endurance. Sinon, sautez ou sortez de la bande au retour pour éviter de perdre 12 points. Éliminez les trois vagues pour gagner.';
    },
    difficulty: 'easy', factionId: 'containment', rules: Object.freeze({}),
    opponentIds: Object.freeze([...new Set(waves.flatMap(wave => wave.opponentIds))]),
    totalEnemies: waves.reduce((n, w) => n + w.total, 0), canonExact: false, canonStatus: 'original-tantalus-simulation' });
}));
const byId = new Map(XENO_TRIALS_HORDE_ECHO_V257.map(p => [p.id, p]));
export const getXenoTrialsHordeEchoProtocolV257 = id => byId.get(id) || null;
export const createXenoTrialsHordeEchoV257 = () => ({ anchor: null, held: 0, contested: 0, locks: [] });

function waveAge(match, protocol) {
  // The first wave's spawn happens before the intro. Only the active timer
  // includes combat ticks. Subsequent waves have a saved admission tick.
  const h = match.hordeV180;
  return h.wave === 1 ? Math.round((protocol.roundSeconds - match.timeRemaining) * 120) - 1 : match.tick - h.nextWaveTick;
}

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const charge = state => 2 * state.held - state.contested;
const inside = (fighter, x, radius) => fighter.hp > 0 && fighter.y === 0 && Math.abs(fighter.x - x) <= radius;
function field(match, protocol, age) {
  const h = match.hordeV180, state = h.echoV257;
  const { radius, distance, target } = protocol.echoV257;
  let direction = protocol.waves[h.wave - 1].side === 'right' ? 1 : -1;
  const end = state.anchor + distance * direction;
  // Reverse near a wall before the warning. The destination stays fixed
  // for the whole scan even if the operator switches sides or is hit.
  if (end - radius < arena.left || end + radius > arena.right) direction *= -1;
  const x = state.anchor + direction * distance * clamp((age - warning) / sweep, 0, 1);
  return { x, radius, target, side: direction === 1 ? 'right' : 'left', destination: state.anchor + direction * distance };
}

function eligible(match) {
  return match?.phase === 'active' && !match.paused && !match.result && !match.operationV188
    && match.timeRemaining > 0 && operator(match)?.hp > 0 && match.hordeV180?.phase === 'active';
}

function charging(team, x, radius) {
  return team.filter(actor => inside(actor, x, radius) && actor.stun <= 0 && !actor.movesetV207?.evade).length;
}

export function advanceXenoTrialsHordeEchoV257(match, notify) {
  if (!eligible(match) || match.tick < 1) return;
  const h = match.hordeV180, state = h.echoV257, protocol = byId.get(h.protocolId);
  if (!state || !protocol) return;
  const age = waveAge(match, protocol);
  if (age < 0 || age >= returnAge + feedback) return;
  const team = operators(match);
  if (!age) {
    const center = team.reduce((sum, actor) => sum + actor.x, 0) / team.length;
    state.anchor = clamp(Math.round(center / 100) * 100, -600, 1600);
  }
  const { x, side, target, radius } = field(match, protocol, age);
  const wave = h.wave;
  if (!age) notify('horde-echo-warning-v257', { wave, x, side, startTick: match.tick + warning, endTick: match.tick + returnAge });
  if (age < warning) return;
  if (age === warning) notify('horde-echo-open-v257', { wave, x, side });
  // Two grounded operators resist contest without accelerating the clock.
  const count = charging(team, x, radius);
  if (age < returnAge && charge(state) < target && count) {
    state.held++;
    if (count === 1 && match.fighters.some(f => f.side === 'opponent' && inside(f, x, radius))) state.contested++;
  }
  const locked = charge(state) >= target;
  // Only live hostile projectiles in the strip are intercepted. Resolved
  // impacts and residue, the player's shots and all actor stats are intact.
  if (locked && match.projectiles.length) {
    const previous = match.projectiles.length;
    match.projectiles = match.projectiles.filter(p => p.owner !== 'opponent' || Math.abs(p.x - x) > radius);
    const count = previous - match.projectiles.length;
    if (count) notify('horde-echo-intercept-v257', { wave, x, count });
  }
  if (age !== returnAge || state.locks.includes(wave)) return;
  const affected = locked ? team : team.filter(actor => inside(actor, x, radius));
  const outcome = locked ? 'locked' : affected.length ? 'drained' : 'evaded';
  let stamina = 0;
  for (const actor of affected) {
    const delta = locked ? Math.min(24, getXenoTrialsFighterV96(actor.id).stamina - actor.stamina)
      : -Math.min(actor.stamina, 12);
    actor.stamina += delta;
    if (Math.abs(delta) > Math.abs(stamina)) stamina = delta;
  }
  if (locked) state.locks.push(wave);
  notify('horde-echo-v257', { wave, x, side, outcome, stamina, held: state.held });
}

export function validXenoTrialsHordeEchoV257(snapshot) {
  const h = snapshot.hordeV180, state = h.echoV257, protocol = byId.get(h.protocolId);
  if (!protocol) return state === undefined;
  if (!state || Object.keys(state).length !== 4 || !Array.isArray(state.locks) || state.locks.length > h.wave
    || state.locks.some((w, i) => !Number.isSafeInteger(w) || w < 1 || w > h.wave || i > 0 && w <= state.locks[i - 1])
    || !Number.isSafeInteger(state.held) || !Number.isSafeInteger(state.contested)
    || state.contested < 0 || state.contested > state.held || state.held > sweep) return false;
  const age = waveAge(snapshot, protocol);
  if (h.phase === 'intermission' || age < 0 || snapshot.phase === 'intro')
    return state.anchor === null && !state.held && (h.phase === 'intermission' || h.wave === 1 && !state.locks.length);
  const { target } = protocol.echoV257;
  return Number.isSafeInteger(state.anchor) && state.anchor >= -600 && state.anchor <= 1600 && state.anchor % 100 === 0
    && (h.wave !== 1 || state.anchor === 500) && state.held <= Math.max(0, age - warning + 1)
    && charge(state) <= target + 1
    && state.locks.includes(h.wave) === (age >= returnAge && charge(state) >= target);
}

export function forwardXenoTrialsHordeEchoV257(a, b) {
  const from = a.hordeV180.echoV257, to = b.hordeV180.echoV257;
  if (!from || !to) return from === to;
  const wave = a.hordeV180.wave;
  if (from.locks.some((w, i) => w !== to.locks[i]) || to.locks.slice(from.locks.length).some(w => w < wave)) return false;
  const protocol = byId.get(a.hordeV180.protocolId);
  const age = waveAge(a, protocol), nextAge = waveAge(b, protocol);
  if (a.hordeV180.phase === 'intermission') return !to.locks.slice(from.locks.length).includes(wave);
  const changed = wave !== b.hordeV180.wave || b.hordeV180.phase === 'intermission';
  if (!changed && (nextAge - age !== b.tick - a.tick && age >= 0 || from.anchor !== null && from.anchor !== to.anchor)) return false;
  const now = Math.min(sweep, Math.max(0, age - warning + 1));
  const then = Math.min(sweep, Math.max(0, age + b.tick - a.tick - warning + 1));
  if (to.locks.slice(from.locks.length).includes(wave) && (age >= returnAge || age + b.tick - a.tick < returnAge
    || charge(from) + 2 * (then - now) < protocol.echoV257.target)) return false;
  if (changed) return true;
  const held = to.held - from.held, contested = to.contested - from.contested;
  return held >= 0 && held <= then - now && contested >= 0 && contested <= held
    && (!held || charge(from) < protocol.echoV257.target);
}

export function getXenoTrialsHordeEchoV257(match) {
  if (!eligible(match) || match.presentation?.blocksSimulation) return null;
  const h = match.hordeV180, state = h.echoV257, protocol = byId.get(h.protocolId);
  if (!protocol?.waves[h.wave - 1] || !Number.isFinite(state?.anchor) || !Array.isArray(state.locks)) return null;
  const age = waveAge(match, protocol);
  if (!Number.isSafeInteger(age) || age < 0 || age >= returnAge + feedback) return null;
  const lane = field(match, protocol, age), team = operators(match);
  const player = team.find(a => inside(a, lane.x, lane.radius)) ?? team[0];
  const linkedV261 = charging(team, lane.x, lane.radius) === 2;
  const remaining = (age < warning ? warning : returnAge) - age;
  const progress = Math.min(1, charge(state) / lane.target);
  const recent = type => match.events?.findLast(e => e.type === type && e.wave === h.wave
    && e.tick <= match.tick && match.tick - e.tick < feedback);
  // The event ring is presentation only. It never authorizes a lock.
  const receipt = age >= returnAge && recent('horde-echo-v257');
  if (age >= returnAge && !state.locks.includes(h.wave) && !['evaded', 'drained'].includes(receipt?.outcome)) return null;
  const phase = age < warning ? 'warning' : age < returnAge
    ? progress === 1 ? 'shield' : remaining <= 72 ? 'return' : 'scan'
    : state.locks.includes(h.wave) ? 'locked' : receipt?.outcome === 'drained' ? 'drained' : 'evaded';
  const occupied = inside(player, lane.x, lane.radius);
  const contested = !linkedV261 && match.fighters.some(f => f.side === 'opponent' && inside(f, lane.x, lane.radius));
  const flash = progress === 1 && recent('horde-echo-intercept-v257');
  return { ...lane, phase, age, remaining: Math.max(0, remaining), progress, occupied, contested,
    ...(match.coopV234 ? { linkedV261, pivots: team.map(actor => actor.x) } : {}),
    playerX: player.x, locks: state.locks.length, intercepted: Boolean(flash && match.tick - flash.tick < 30),
    stamina: Number.isFinite(receipt?.stamina) ? Math.floor(clamp(Math.abs(receipt.stamina), 0, 24)) : 0 };
}

export function getXenoTrialsHordeEchoLabelV257(view, language) {
  if (view.phase === 'scan' && view.linkedV261) return language === 'en' ? 'DUO · FULL RATE' : 'DUO · PLEIN DÉBIT';
  const east = view.side === 'right';
  const labels = {
    warning: [east ? 'BALISE VERS L’EST' : 'BALISE VERS L’OUEST', east ? 'BEACON MOVING EAST' : 'BEACON MOVING WEST'],
    scan: ['SUIVEZ LA BANDE AU SOL', 'FOLLOW THE FLOOR STRIP'],
    return: ['RETOUR · SORTEZ OU SAUTEZ', 'RETURN · STEP OUT OR JUMP'],
    shield: ['ÉCRAN ANTI-TIRS ACTIF', 'SHOT SHIELD ACTIVE'],
    locked: ['BALISE VERROUILLÉE', 'BEACON LOCKED'],
    drained: ['RETOUR SUBI', 'FEEDBACK HIT'],
    evaded: ['RETOUR ÉVITÉ', 'FEEDBACK AVOIDED']
  };
  return labels[view.phase][language === 'en' ? 1 : 0];
}

export function drawXenoTrialsHordeEchoV257(ctx, match, camera, language, reducedMotion = false) {
  const v = getXenoTrialsHordeEchoV257(match);
  if (!v) return;
  const en = language === 'en', dir = v.side === 'left' ? -1 : 1;
  const project = x => camera.translateX + x * camera.zoom;
  const x = project(v.x), left = project(v.x - v.radius), right = project(v.x + v.radius);
  const endpoint = project(v.destination), floor = camera.floor;
  const safe = '#96ffe1', ice = '#a4ddff', amber = '#ffce83', dark = '#06151df5';
  const alarm = v.phase === 'return' || v.phase === 'drained';
  const tint = v.progress === 1 ? safe : alarm ? '#ffa788' : v.occupied && v.contested ? amber : ice;
  ctx.save();
  // A narrow floor ruler follows the actual world-space field. A separate
  // pointer identifies the operator even when several bodies overlap.
  ctx.fillStyle = dark; ctx.fillRect(16, floor + 6, 968, 24);
  ctx.fillStyle = '#365568'; ctx.fillRect(16, floor + 17, 968, 2);
  ctx.fillStyle = tint;
  const start = clamp(x, 16, 984), end = clamp(endpoint, 16, 984);
  if (left < 984 && right > 16) {
    const a = Math.max(16, left), b = Math.min(984, right);
    ctx.fillStyle = v.progress === 1 ? '#205550' : '#254053';
    ctx.fillRect(a, floor + 6, b - a, 24);
    ctx.fillStyle = tint;
    ctx.fillRect(a, floor + 6, b - a, 3);
    ctx.fillRect(a, floor + 27, b - a, 3);
    for (const edge of [a, b - 3]) ctx.fillRect(edge, floor + 1, 3, 30);
    if (v.progress === 1) {
      ctx.fillStyle = v.intercepted && !reducedMotion ? '#96ffe14a' : '#96ffe116';
      ctx.fillRect(a, floor - 90, b - a, 90);
      ctx.fillStyle = tint;
      for (const edge of [a, b - 3]) {
        ctx.fillRect(edge, floor - 90, 2, 90);
        ctx.fillRect(edge, floor - 90, edge === a ? 12 : -12, 2);
      }
    }
  }
  if (v.remaining > 0) {
    const offset = reducedMotion ? 0 : (v.age / 3) % 26;
    ctx.strokeStyle = tint; ctx.lineWidth = 2; ctx.beginPath();
    for (let d = 8 + offset; d < Math.abs(end - start) - 8; d += 26) {
      const tip = start + dir * d;
      ctx.moveTo(tip - dir * 5, floor + 13); ctx.lineTo(tip, floor + 18); ctx.lineTo(tip - dir * 5, floor + 23);
    }
    ctx.stroke();
    ctx.fillStyle = amber; ctx.fillRect(clamp(end - 2, 16, 980), floor + 7, 4, 22);
  }
  for (const x of v.pivots ?? [v.playerX]) {
    const pivot = clamp(project(x), 24, 976);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(pivot, floor + 19);
    ctx.lineTo(pivot - 8, floor + 7); ctx.lineTo(pivot + 8, floor + 7); ctx.closePath(); ctx.fill();
  }
  let label = getXenoTrialsHordeEchoLabelV257(v, language);
  if (v.phase === 'scan' && v.occupied && v.contested) label = en ? 'CONTESTED · HALF RATE' : 'BANDE CONTESTÉE · DÉBIT ½';
  if (v.phase === 'shield' && v.intercepted) label = en ? 'SHOT INTERCEPTED' : 'TIR INTERCEPTÉ';
  if (v.phase === 'scan' && !v.occupied) label = v.playerX < v.x
    ? en ? 'MOVE EAST →' : 'REJOIGNEZ LA BALISE →' : en ? '← MOVE WEST' : '← REJOIGNEZ LA BALISE';
  const time = (Math.ceil(v.remaining / 12) / 10).toFixed(1).replace('.', en ? '.' : ',') + ' s';
  const result = v.stamina ? (v.phase === 'locked' ? '+' : '−') + v.stamina + (en ? ' STA' : ' END') : '✓ ' + v.locks;
  ctx.fillStyle = dark; ctx.fillRect(140, 486, 720, 52);
  ctx.fillStyle = tint; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'left';
  ctx.fillText((en ? 'ECHO ' : 'ÉCHO ') + Math.floor(v.progress * 100) + '%', 156, 515);
  ctx.textAlign = 'center'; ctx.fillText(label, 500, 515);
  ctx.textAlign = 'right'; ctx.fillText(v.remaining ? time : result, 844, 515);
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = (i + 1) / 24 <= v.progress ? tint : '#2b414b';
    ctx.fillRect(156 + i * 29, 525, 24, 6);
  }
  ctx.restore();
}
