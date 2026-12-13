import { getXenoTrialsCharacterRouteViewV254 } from './xeno-trials-character-routes-v254.js';
import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV239 } from './xeno-trials-exhibition-ui-v239.js';

// Each transfer window fields the two operators from its mirrored route finales.
// The starter reserve keeps the first window playable with only one pair cleared.
const stations = [
  {
    id: 'gate', routes: ['stalker-arcade', 'synthetic-dd'], difficulty: 'easy', seconds: 45,
    title: ['Portique d’entrée', 'Entry Gate'],
    brief: ['Reprenez le portique au Synthetic. Le chef du personnel a décalé la pointeuse d’une heure.',
      'Retake the gate from the Synthetic. The personnel chief moved the time clock forward an hour.'],
    proof: ['Le premier badge et le journal du Synthetic donnent la même heure. Le service de paie rétablit la première heure du quart.',
      'The first badge and the Synthetic’s log agree. Payroll restores the first hour of the shift.']
  },
  {
    id: 'weighbridge', routes: ['ape-porter', 'snake-kenner'], difficulty: 'normal', seconds: 60,
    title: ['Pesée du fret', 'Weighbridge'],
    brief: ['Chassez le Snake Alien de la balance. Les caisses à risque passent pour des retours à vide.',
      'Drive the Snake Alien off the scale. Hazardous crates are passing as empty returns.'],
    proof: ['La trace du gant correspond au double carbone. Chaque caisse à risque rapporte de nouveau sa prime aux manutentionnaires.',
      'The glove print matches the carbon copy. Each hazardous crate earns the handlers their premium again.']
  },
  {
    id: 'conveyor', routes: ['ultramorph', 'mechanoid'], difficulty: 'normal', seconds: 75,
    title: ['Convoyeur', 'Conveyor'],
    brief: ['Délogez le Mechanoid du dernier lecteur. La direction détourne la prime de rendement à la relève.',
      'Dislodge the Mechanoid from the last reader. Management diverts the output bonus at handover.'],
    proof: ['Le trait de craie sur la bande date la livraison du dernier lot. Les frais sont annulés et la prime revient à l’équipe de nuit.',
      'The chalk mark on the belt dates the last delivery. The fees are cancelled and the bonus goes back to the night crew.']
  },
  {
    id: 'payroll', routes: ['engineer-wararmor', 'tecsek'], difficulty: 'hard', seconds: 90,
    title: ['Guichet de paie', 'Pay Window'],
    brief: ['Écartez le TecSek du guichet. Le trésorier a placé le solde du quart dans la caisse des paris.',
      'Push the TecSek back from the pay window. The treasurer put the balance of the shift’s wages in the betting fund.'],
    proof: ['La clef ouvre la caisse du vendredi. Le trésorier signe le remboursement des retenues devant les deux équipes.',
      'The key opens Friday’s cashbox. The treasurer signs the refund of deductions in front of both shifts.']
  }
];

const busy = profile => Boolean(profile?.pending || profile?.modesV119?.challengeRun);
function pair(station, profile) {
  return station.routes.map(id => getXenoTrialsCharacterRouteViewV254(id, profile?.modesV119));
}
function released(members, profile) {
  return Array.isArray(profile?.unlocked) && members.every(route => route?.completed && profile.unlocked.includes(route.fighterId));
}

export function normalizeXenoTrialsShiftV254(value, profile) {
  if (!Array.isArray(value) || !value.length) return null;
  const won = stations.filter(station => value.includes(station.id) && released(pair(station, profile), profile));
  return won.length ? won.map(station => station.id) : null;
}

function readStations(profile, language) {
  const en = language === 'en', locale = Number(en);
  const won = normalizeXenoTrialsShiftV254(profile?.shiftV254, profile) || [];
  const list = stations.map(station => {
    const members = pair(station, profile);
    const lead = members.filter(route => !route.completed).sort((a,b) => b.clearedCount - a.clearedCount)[0];
    const name = route => (en ? route.labelEn : route.label).split(' · ')[0];
    const cleared = won.includes(station.id);
    return { id: station.id, title: station.title[locale], text: (cleared ? station.proof : station.brief)[locale],
      lead: lead?.id ?? null, count: members[0].clearedCount + members[1].clearedCount,
      released: released(members, profile), won: cleared,
      playerId: members[0].fighterId, opponentId: members[1].fighterId,
      playerLabel: name(members[0]), opponentLabel: name(members[1]),
      difficulty: station.difficulty, seconds: station.seconds };
  });
  return list;
}

function reserves(list, station, profile) {
  if (!station.released) return [];
  const options = [];
  if (profile.unlocked.includes('runner') && profile.unlocked.includes('warrior'))
    options.push({ id: 'runner', opponentId: 'warrior', label: 'Runner', opponentLabel: 'Warrior', slot: 0 });
  list.forEach((other, i) => {
    if (other.released && station !== other) options.push({ id: other.playerId, opponentId: other.opponentId,
      label: other.playerLabel, opponentLabel: other.opponentLabel, slot: i + 1 });
  });
  return options;
}

export function readXenoTrialsShiftV254(profile, language = 'fr') {
  const rows = readStations(profile, language);
  const count = rows.filter(row => row.won).length;
  return { busy: busy(profile), count, complete: count === stations.length,
    stations: rows.map(row => {
      const { playerId, opponentId, ...station } = row;
      return { ...station, partners: reserves(rows, row, profile).map(({ id, label, opponentLabel }) => ({ id, label, opponentLabel })) };
    }) };
}

function build(profile, stationId, partnerId) {
  if (busy(profile)) return null;
  const list = readStations(profile);
  const index = list.findIndex(row => row.id === stationId), station = list[index];
  if (!station?.released) return null;
  const partner = reserves(list, station, profile).find(option => option.id === partnerId);
  if (!partner) return null;
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const member = id => catalog.find(entry => entry.id === id)?.value;
  return buildExhibitionConfigV239({
    mode: 'tag', controls: 'cpu', assists: true, player0: member(station.playerId), player1: member(partner.id),
    opponent0: member(station.opponentId), opponent1: member(partner.opponentId), stageId: 'xt254-orsay',
    seed: 254001 + 10 * index + partner.slot, difficulty: station.difficulty, roundsToWin: 1, roundSeconds: station.seconds
  }, profile);
}

// Only the live launch object can settle. An exhibition or a replay can use
// identical parameters without receiving a shift proof. The config remains
// native, with no custom replay fields or changes to the engine.
const launches = new WeakMap();
export function getXenoTrialsShiftMatchV254(profile, stationId, partnerId) {
  const config = build(profile, stationId, partnerId);
  if (config) launches.set(config, { stationId, partnerId });
  return config;
}

function matches(actual, expected) {
  if (actual === expected) return true;
  if (!expected || !actual || typeof expected !== 'object' || typeof actual !== 'object'
    || Array.isArray(expected) !== Array.isArray(actual) || Array.isArray(actual) && actual.length !== expected.length) return false;
  const keys = Object.keys(expected);
  return keys.length === Object.keys(actual).length && keys.every(key =>
    Object.hasOwn(actual, key) && matches(actual[key], expected[key]));
}
const required = ['hits', 'damage', 'blocks', 'specials'];
const stats = new Set([...required, 'supersV148', 'acidTicksV152', 'grapplesV153', 'grappleTicksV153', 'grappleEscapesV153']);
function validStats(value, ticks) {
  return value && typeof value === 'object' && !Array.isArray(value) && required.every(key => Object.hasOwn(value, key))
    && Object.entries(value).every(([key, n]) => stats.has(key) && Number.isSafeInteger(n) && n >= 0 && n <= ticks * 2)
    && value.damage >= value.hits + (value.acidTicksV152 ?? 0) + (value.grappleTicksV153 ?? 0);
}
const fields = ['matchId', 'seed', 'factionId', 'stageId', 'difficulty', 'rulesV119', 'exhibitionV232'];
const resultKeys = [...fields, 'version', 'completed', 'winner', 'reason', 'rounds', 'wins', 'durationTicks',
  'playerId', 'playerVariant', 'opponentId', 'opponentVariant', 'playerStats', 'opponentStats'];

function validWin(result, config) {
  if (!result || Object.keys(result).length !== resultKeys.length || !resultKeys.every(key => Object.hasOwn(result, key))
    || result.version !== 96 || result.completed !== true || result.winner !== 'player'
    || !matches(result.wins, { player: 1, opponent: 0 }) || !['ko', 'time'].includes(result.reason)
    || !fields.every(key => matches(result[key], config[key]))) return false;
  const { rounds, durationTicks: ticks } = result, limit = config.roundSeconds * 120;
  // First to one can take extra rounds after a draw. The result stores the
  // active member at the bell, including a reserve that entered after a KO.
  if (!Number.isSafeInteger(rounds) || rounds < 1 || rounds > 3 || !Number.isSafeInteger(ticks) || ticks < 1
    || ticks > (rounds === 1 ? limit + 1 : 1800 * 120) || result.reason === 'time' && ticks < limit) return false;
  const hp = {};
  for (const side of ['player', 'opponent']) {
    const team = config.exhibitionV232[side + 'Team'];
    if (!team.some(member => member.id === result[side + 'Id'] && member.variant === result[side + 'Variant'])
      || !validStats(result[side + 'Stats'], ticks)) return false;
    hp[side] = team.reduce((sum, member) => sum + getXenoTrialsFighterV96(member.id).hp, 0);
  }
  const dealt = result.playerStats.damage, taken = result.opponentStats.damage;
  if (dealt > hp.opponent * rounds || taken >= hp.player * rounds || dealt <= 0) return false;
  if (rounds === 1) {
    if (result.reason === 'ko') return dealt === hp.opponent;
    return dealt < hp.opponent && dealt / hp.opponent - taken / hp.player >= .00001;
  }
  return result.reason !== 'ko' || dealt >= hp.opponent;
}

export function settleXenoTrialsShiftV254(profile, stationId, partnerId, config, result) {
  const issued = launches.get(config);
  const rejected = { state: profile, applied: false };
  if (!issued || issued.stationId !== stationId || issued.partnerId !== partnerId) return rejected;
  const expected = build(profile, stationId, partnerId);
  const won = normalizeXenoTrialsShiftV254(profile?.shiftV254, profile) || [];
  if (!expected || won.includes(stationId) || !matches(config, expected) || !validWin(result, expected)) return rejected;
  launches.delete(config);
  const shiftV254 = normalizeXenoTrialsShiftV254([...won, stationId], profile);
  return { state: { ...profile, shiftV254 }, applied: true };
}
