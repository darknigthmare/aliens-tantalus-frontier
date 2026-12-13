import { getXenoTrialsCharacterRouteViewV253 as routeView } from './xeno-trials-character-routes-v253.js';

// Each station logged twelve intervals on two independent clocks. The order
// and amplitudes are authored data. Only an aligned offset is persisted.
const tracks = [
  { id: 'roll', routes: ['commando-dd', 'jerri-first'], reference: '310201103020', tape: '020110302031',
    title: ['Appel du quai', 'Dock roll call'],
    hint: ['Comparez les bracelets à la liste d’appel.', 'Compare the wristbands with the roll call.'],
    evidence: ['Douze bracelets ont répondu au portique. Leurs titulaires avaient déjà disparu de la feuille d’appel.',
      'Twelve wristbands answered at the gate. Their owners had already vanished from the roll call.'] },
  { id: 'med', routes: ['newborn-resurrection', 'offspring-romulus'], reference: '101203100202', tape: '002021012031',
    title: ['Fret médical', 'Medical cargo'],
    hint: ['Retrouvez le certificat de quarantaine et la pesée des caissons.', 'Find the quarantine certificate and the pod weights.'],
    evidence: ['La balance indique douze sièges vides. Le cachet du service médical a été apposé après sa fermeture.',
      'The scales show twelve empty seats. The infirmary stamp was used after closing.'] },
  { id: 'delay', routes: ['space-jockey', 'predalien-primal-hunt'], reference: '023110230001', tape: '023000102311',
    title: ['Boucle d’attente', 'Holding pattern'],
    hint: ['Recoupez le journal du pilote et les transmissions du remorqueur.', 'Cross-check the pilot log and the tug transmissions.'],
    evidence: ['Le Nérée est resté neuf minutes en attente. Le dernier ordre d’achat et le départ portent la même seconde.',
      'The Nereid held for nine minutes. The final bid and the departure order share the same second.'] },
  { id: 'seal', routes: ['rogue-king', 'pathogen-queen'], reference: '321010012030', tape: '030321010012',
    title: ['Compte séquestre', 'Escrow account'],
    hint: ['Identifiez qui encaisse les paiements et qui ordonne la destruction.', 'Identify who took payment and who ordered the recorder destroyed.'],
    evidence: ['La direction a encaissé douze paiements. La même signature clôt le virement et autorise la destruction de cet enregistreur.',
      'Management collected twelve payments. The same signature clears the transfer and orders this recorder destroyed.'] }
];

function trackById(id) { return tracks.find(track => track.id === id); }
const busy = profile => Boolean(profile?.pending || profile?.modesV119?.challengeRun);
function channels(track, profile) {
  return track.routes.map(id => routeView(id, profile?.modesV119));
}
function available(pair, profile) {
  return pair.every(route => route?.completed && profile?.unlocked?.includes(route.fighterId));
}

export function sampleXenoTrialsRecorderV253(id, offset) {
  const track = trackById(id);
  if (!track || !Number.isInteger(offset) || offset < 0 || offset >= track.tape.length) return null;
  const tape = track.tape.slice(offset) + track.tape.slice(0, offset);
  const matches = [...tape].filter((value, i) => value === track.reference[i]).length;
  return { reference: track.reference, tape, offset, matches, aligned: matches === tape.length };
}

export function normalizeXenoTrialsRecorderV253(value, profile) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const seals = {};
  for (const track of tracks) {
    if (Object.hasOwn(value, track.id) && sampleXenoTrialsRecorderV253(track.id, value[track.id])?.aligned
      && available(channels(track, profile), profile)) seals[track.id] = value[track.id];
  }
  return Object.keys(seals).length ? seals : null;
}

export function sealXenoTrialsRecorderV253(profile, id, offset) {
  const track = trackById(id);
  if (!track || busy(profile) || !sampleXenoTrialsRecorderV253(id, offset)?.aligned
    || !available(channels(track, profile), profile)) return { state: profile, applied: false };
  const seals = normalizeXenoTrialsRecorderV253(profile.recorderV253, profile);
  if (seals?.[id] === offset) return { state: profile, applied: false };
  return { state: { ...profile, recorderV253: { ...seals, [id]: offset } }, applied: true };
}

export function readXenoTrialsRecorderV253(profile, language = 'fr') {
  const en = language === 'en', lang = Number(en);
  const seals = normalizeXenoTrialsRecorderV253(profile?.recorderV253, profile);
  const stations = tracks.map(track => {
    const pair = channels(track, profile);
    const lead = pair.filter(route => !route.completed).sort((a,b) => b.clearedCount - a.clearedCount)[0];
    const released = available(pair, profile);
    const sealed = seals?.[track.id] !== undefined;
    return {
      id: track.id, title: track.title[lang], text: (sealed ? track.evidence : track.hint)[lang],
      count: pair[0].clearedCount + pair[1].clearedCount, lead: lead?.id ?? null,
      sealed, released, ...(released ? { members: pair.map(route => ({
        id: route.fighterId, name: (en ? route.labelEn : route.label).split(' · ')[0]
      })) } : {})
    };
  });
  const count = stations.filter(row => row.sealed).length;
  return { stations, count, complete: count === tracks.length, busy: busy(profile) };
}
