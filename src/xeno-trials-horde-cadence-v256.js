import { getXenoTrialsOperatorV261 as operator, getXenoTrialsOperatorsV261 as operators } from './xeno-trials-operators-v261.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { currentLanguageV185 } from './i18n-v185.js';

// One half-second beat on the native 120 Hz clock. The soundtrack can follow
// this clock, but latency, volume, pause or a muted device never gate play.
const beatTicks = 60, perPair = 20;
const layouts = [
  {
    id: 'xth256-dock-pulse', stageId: 'tantalus-cargo', beats: 4, reward: 440, roundSeconds: 180,
    title: ['CADENCE 01 · QUAI DE TRANSIT', 'CADENCE 01 · TRANSIT DOCK'],
    description: ['Les deux sas du quai libèrent leurs dernières troupes par paires.',
      'Both dock gates release their final troops in pairs.'],
    waves: [
      ['TRANSIT OUEST', 'WEST TRANSFER', 'LLLRLL', 4, 15, .12, ['runner', 'prowler']],
      ['RELÈVE EST', 'EAST RELIEF', 'RRRLLRRL', 5, 16, .13, ['runner', 'armored-runner', 'prowler']],
      ['DOUBLE ARRIVÉE', 'TWIN ARRIVAL', 'LLRRLLRRLL', 6, 18, .14, ['prowler', 'runner', 'panther']]
    ]
  },
  {
    id: 'xth256-transfer-pulse', stageId: 'xt179-logistics', beats: 3, reward: 490, roundSeconds: 195,
    title: ['CADENCE 02 · VOIES CROISÉES', 'CADENCE 02 · CROSSING LANES'],
    description: ['Les renforts changent de flanc. Pendant le souffle, rassemblez les synthétiques avec la garde basse.',
      'Reinforcements switch flanks. During airflow, use low guard to draw the synthetics together.'],
    waves: [
      ['VOIE NORD', 'NORTH LANE', 'LRRLLRRL', 5, 16, .12, ['synth-trooper', 'runner', 'prowler']],
      ['VOIE SUD', 'SOUTH LANE', 'LLLRRRLL', 5, 18, .14, ['runner', 'synth-guard', 'prowler']],
      ['TRIAGE', 'SORTING BAY', 'RRLLLRRLLR', 6, 20, .15, ['synth-sniper', 'runner', 'panther', 'prowler']]
    ]
  },
  {
    id: 'xth256-core-pulse', stageId: 'xt179-reactor', beats: 2, reward: 560, roundSeconds: 210,
    title: ['CADENCE 03 · SURRÉGIME', 'CADENCE 03 · OVERDRIVE'],
    description: ['Visez le meneur, puis frappez les cibles regroupées. Jusqu’à huit contacts au cœur du réacteur.',
      'Target the leader, then strike clustered troops. The reactor core holds up to eight contacts.'],
    waves: [
      ['ADMISSION', 'INTAKE', 'RRRLLLRR', 5, 18, .11, ['runner', 'prowler', 'warrior']],
      ['COMPRESSION', 'COMPRESSION', 'LLLRRRLRRL', 6, 21, .12, ['panther', 'armored-runner', 'runner']],
      ['SURRÉGIME', 'OVERDRIVE', 'RRRRLLLLRLLR', 8, 24, .13, ['prowler', 'runner', 'warrior', 'armored-runner']]
    ]
  }
];
const localized = pair => pair[currentLanguageV185() === 'en' ? 1 : 0];
const seconds = (ticks, en) => (Math.ceil(ticks / 12) / 10).toFixed(1).replace('.', en ? '.' : ',');

export const XENO_TRIALS_HORDE_CADENCE_V256 = Object.freeze(layouts.map(layout => {
  const { id, stageId, beats, reward, roundSeconds } = layout;
  const waves = Object.freeze(layout.waves.map(([fr, en, gatesV256, concurrent, hp, damageScale, opponents], index) =>
    Object.freeze({ index, get label() { return currentLanguageV185() === 'en' ? en : fr; },
      ingressV213: 'split', gatesV256, total: gatesV256.length, concurrent, hp, damageScale, opponentIds: Object.freeze(opponents) })));
  return Object.freeze({ id, stageId, beatsV256: beats, reward, roundSeconds, waves,
    get title() { return localized(layout.title); }, get label() { return localized(layout.title); },
    get description() {
      const en = currentLanguageV185() === 'en';
      return (en ? 'Bonus for two KOs in ' : 'Bonus pour deux KO en ') + seconds(beats * beatTicks, en) + ' s. ' + localized(layout.description);
    },
    get orders() {
      return currentLanguageV185() === 'en'
        ? `Down two contacts within ${beats} beats (${seconds(beats * beatTicks, true)} s) to recover up to 20 stamina. A sweep counts. When time runs out, the next takedown starts a new pair. Clear all three waves to win.`
        : `Neutralisez deux contacts en ${beats} temps (${seconds(beats * beatTicks, false)} s) pour récupérer jusqu’à 20 points d’endurance. Une frappe groupée compte. Hors délai, la prochaine élimination ouvre une nouvelle paire. Éliminez les trois vagues pour gagner.`;
    },
    difficulty: 'easy', factionId: 'containment', rules: Object.freeze({}),
    opponentIds: Object.freeze([...new Set(waves.flatMap(wave => wave.opponentIds))]),
    totalEnemies: waves.reduce((sum, wave) => sum + wave.total, 0),
    canonExact: false, canonStatus: 'original-tantalus-simulation' });
}));
const byId = new Map(XENO_TRIALS_HORDE_CADENCE_V256.map(p => [p.id, p]));

// The director supplies the casualties it removed on this step. Pair the
// entire batch before announcing anything, including several simultaneous
// KOs, without counting the same target twice or trusting saved event logs.
export function advanceXenoTrialsHordeCadenceV256(match, kills, notify) {
  const horde = match.hordeV180, state = horde.cadenceV256;
  const protocol = byId.get(horde.protocolId);
  if (!state || !protocol || horde.phase !== 'active' || match.phase !== 'active' || match.paused || match.result
    || match.operationV188 || !(operator(match)?.hp > 0) || !(match.timeRemaining > 0)) return;
  const beats = protocol.beatsV256, ticks = beats * beatTicks, wave = horde.wave;
  const elapsed = match.tick - state.openedTick;
  // A KO exactly on the final beat is still a success.
  if (state.openedTick && (elapsed > ticks || elapsed === ticks && !kills)) {
    state.openedTick = 0;
    notify('horde-cadence-missed-v256', { wave, beats });
  }
  if (!kills) return;
  const contacts = kills + (state.openedTick ? 1 : 0);
  state.openedTick = 0;
  const pairs = Math.floor(contacts / 2);
  if (pairs) {
    // A pair belongs to the team, including a KO by each operator.
    let stamina = 0;
    for (const actor of operators(match)) {
      const gain = Math.min(getXenoTrialsFighterV96(actor.id).stamina - actor.stamina, pairs * perPair);
      actor.stamina += gain;
      stamina = Math.max(stamina, gain);
    }
    state.pairs += pairs;
    notify('horde-cadence-v256', { wave, beats, kills: pairs * 2, stamina });
  }
  if (contacts % 2 && horde.waveKills < protocol.waves[wave - 1].total) {
    state.openedTick = match.tick;
    notify('horde-cadence-start-v256', { wave, beats, endTick: match.tick + ticks });
  }
}

export function validXenoTrialsHordeCadenceV256(snapshot) {
  const horde = snapshot.hordeV180, protocol = byId.get(horde.protocolId);
  const state = horde.cadenceV256;
  if (!protocol) return state === undefined;
  if (!state || Object.keys(state).length !== 2 || !Number.isSafeInteger(state.pairs) || state.pairs < 0
    || !Number.isSafeInteger(state.openedTick) || state.openedTick < 0 || state.openedTick > snapshot.tick
    || state.pairs * 2 + Number(!!state.openedTick) > horde.totalKills) return false;
  return !state.openedTick || snapshot.phase === 'active' && horde.phase === 'active' && horde.waveKills > 0
    && state.openedTick > horde.nextWaveTick && snapshot.tick - state.openedTick < protocol.beatsV256 * beatTicks;
}

export function forwardXenoTrialsHordeCadenceV256(a, b) {
  const from = a.hordeV180.cadenceV256, to = b.hordeV180.cadenceV256;
  if (!from || !to) return from === to;
  const kills = b.hordeV180.totalKills - a.hordeV180.totalKills;
  const completed = to.pairs - from.pairs;
  if (completed < 0 || completed * 2 + Number(!!to.openedTick) > kills + Number(!!from.openedTick)) return false;
  if (to.openedTick && to.openedTick <= a.tick && (to.openedTick !== from.openedTick || kills)) return false;
  const limit = byId.get(a.hordeV180.protocolId).beatsV256 * beatTicks;
  if (kills) {
    // While the previous opening is still live, even a single new casualty
    // must complete it. It cannot silently restart a longer window.
    return !from.openedTick || b.tick - from.openedTick > limit || completed > 0;
  }
  return to.openedTick === (b.tick - from.openedTick >= limit ? 0 : from.openedTick);
}

export function getXenoTrialsHordeCadenceV256(match) {
  const horde = match?.hordeV180, state = horde?.cadenceV256, protocol = state && byId.get(horde.protocolId);
  if (!protocol || match.phase !== 'active' || match.paused || match.result || match.presentation?.blocksSimulation
    || match.operationV188 || !(match.timeRemaining > 0) || !(operator(match)?.hp > 0)) return null;
  const beats = protocol.beatsV256;
  const remaining = state.openedTick ? state.openedTick + beats * beatTicks - match.tick : 0;
  // Only short feedback uses the event ring. Losing it never clears a pair.
  const last = match.events?.findLast(e => e.wave === horde.wave && e.tick <= match.tick && match.tick - e.tick < 96
    && (e.type === 'horde-cadence-v256' || e.type === 'horde-cadence-missed-v256'));
  const success = last?.type === 'horde-cadence-v256';
  const phase = remaining > 0 ? 'open' : success ? 'success' : last ? 'missed' : 'ready';
  const stamina = success && Number.isFinite(last.stamina) ? Math.floor(Math.max(0, Math.min(80, last.stamina))) : 0;
  return { beats, remaining, pairs: state.pairs, phase, stamina };
}

export function getXenoTrialsHordeCadenceLabelV256(view, language) {
  const en = language === 'en';
  if (view.phase === 'open') return en ? 'One more takedown!' : 'Encore un contact !';
  if (view.phase === 'success') return en ? 'Pair secured.' : 'Paire validée.';
  if (view.phase === 'missed') return en ? 'Time up. Start a new pair.' : 'Délai écoulé. Recommencez une paire.';
  return en ? `Two takedowns in ${view.beats} beats.` : `Deux contacts en ${view.beats} temps.`;
}

export function drawXenoTrialsHordeCadenceV256(ctx, match, language, reducedMotion = false) {
  const view = getXenoTrialsHordeCadenceV256(match);
  if (!view) return;
  const en = language === 'en', active = view.phase === 'open';
  const green = '#92f9dc', tint = active ? '#ffdb8d' : view.phase === 'success' ? green : '#cae0e4';
  const time = seconds(active ? view.remaining : view.beats * beatTicks, en) + ' s';
  const label = active ? (en ? '1 MORE' : 'ENCORE 1') + ' · ' + time
    : view.phase === 'success' ? view.stamina ? '+' + view.stamina + (en ? ' STAMINA' : ' ENDURANCE') : en ? 'PAIR SECURED' : 'PAIRE VALIDÉE'
      : view.phase === 'missed' ? en ? 'TIME UP' : 'DÉLAI ÉCOULÉ' : '2 KO · ' + time;
  ctx.save();
  ctx.fillStyle = '#07151cf2';
  ctx.fillRect(303, 142, 394, 38);
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = tint;
  ctx.textAlign = 'left';
  ctx.fillText('CADENCE', 313, 165);
  ctx.textAlign = 'center';
  ctx.fillText(label, 500, 165);
  ctx.textAlign = 'right';
  ctx.fillStyle = green;
  ctx.fillText((en ? 'PAIRS ' : 'PAIRES ') + view.pairs, 687, 165);
  const width = 374 / view.beats;
  for (let i = 0; i < view.beats; i++) {
    const x = 313 + i * width;
    ctx.fillStyle = '#2d4347';
    ctx.fillRect(x, 171, width - 3, 5);
    const remaining = active ? Math.max(0, Math.min(1, view.remaining / beatTicks - i)) : 1;
    ctx.fillStyle = tint;
    ctx.fillRect(x, 171, (width - 3) * (reducedMotion ? Math.ceil(remaining) : remaining), 5);
  }
  ctx.restore();
}
