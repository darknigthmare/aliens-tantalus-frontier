// A filed expedition is a choice of outcome. Replaying a map cannot replace
// the filed version, award it again or rewrite a concluded campaign council.
import { EXPEDITIONS_PASS14 as routes, normalizeFrontsPass14, frontViewPass14 } from './fronts-pass14.js';
import { cleanDivePass15, diveStepPass15 } from './nacre-pursuit-pass15.js';

const names = Object.keys(routes);
const local = lang => (fr, en) => lang === 'en' ? en : fr;
const clamp = (n, max = 100) => Math.min(max, Math.max(0, n));
const COCYTE = 'world-05-lethe';
const study = 'crew-09-inez-harlow', care = 'crew-04-noor-okafor';
const filings = {
  clemence: ['seal', 'clemence-register', 'Registre scellé du Clémence', 'Sealed Clémence register'],
  transport: ['read', 'transport-log', 'Déposition du commandant du Bonne-Espérance', 'Bonne-Espérance captain’s statement'],
  acheron: ['icc', 'acheron-beacons', 'Transmission des balises d’Acheron', 'Acheron beacon transmission'],
  fury: ['anonymous', 'fury-inventory', 'Inventaire anonyme de Fiorina', 'Anonymised Fiorina inventory']
};
export const emptyFrontsPass15 = () => ({ schema: 15, filed: {}, dive: [], firstDive: [] });

export function normalizeFrontsPass15(save, raw = save?.frontsPass15) {
  const state = emptyFrontsPass15();
  if (!raw || raw.schema !== 15 || save?.storyCampaignV188?.act5?.phase !== 'complete') return state;
  const active = save.frontsPass14;
  if (!active?.reports) return state;
  if (raw.filed && typeof raw.filed === 'object' && Object.keys(raw.filed).length) {
    // A valid earlier result may differ from the current replay. Verify
    // submitted histories together, including their branch prerequisites.
    const reports = { ...active.reports };
    for (const id of names) if (active.reports[id] && Array.isArray(raw.filed[id])) reports[id] = raw.filed[id];
    const checked = normalizeFrontsPass14(save, { ...active, journals: {}, reports });
    for (const id of names) {
      if (active.reports[id] && Array.isArray(raw.filed[id]) && checked.reports[id]) state.filed[id] = checked.reports[id];
    }
  }
  if (active.reports.reef) {
    state.dive = cleanDivePass15(raw.dive);
    const proof = cleanDivePass15(raw.firstDive);
    if (proof.length === 15) state.firstDive = proof;
    else if (state.dive.length === 15) state.firstDive = state.dive.slice();
  }
  return state;
}

export function frontExhibitsPass15(save, language) {
  const t = local(language), result = [];
  for (const [source, [choice, id, fr, en]] of Object.entries(filings)) {
    const receipt = save?.frontsPass15?.filed?.[source];
    if (Array.isArray(receipt) && receipt.includes(choice)) result.push({ id, source, label: t(fr, en), held: true });
  }
  return result;
}

// Changes are expressed in existing resource, crew and planetary units.
// No phantom recruits, repeated payments, or credit for a lateral mission.
function outcome(id, f, t) {
  const base = routes[id].world;
  switch (id) {
    case 'reef': return f.trace === 'nest'
      ? { text: t('Les pêcheurs reprennent les passes balisées.', 'Fishers return to the marked channels.'), world: base, stability: 5, fuel: 2 }
      : { text: t('Navarre livre le relevé complet à Inez.', 'Navarre gives Inez the full recording.'), research: 5, person: study, loyalty: 2 };
    case 'clemence': return f.ward === 'seal'
      ? { text: t('Szabo place le registre au greffe.', 'Szabo deposits the ledger at the registry.'), medical: 3, world: base, quarantine: 4 }
      : { text: t('Les familles retrouvent les disparus sur la liste.', 'Families locate the missing on the list.'), medical: 2, world: base, stability: 5, person: care, loyalty: 2 };
    case 'directive': {
      const effect = {
        coexistence: { text: t('Les caravanes retrouvent leurs équipes.', 'The caravans recover their crews.'), stability: 6, fuel: 3 },
        severance: { text: t('Les relais se taisent. Des unités restent au dépôt.', 'The relays fall silent. Units remain at the depot.'), quarantine: 7, stability: -2 },
        crown: { text: t('Le signal gagne les relais du désert.', 'The signal reaches the desert relays.'), stability: -4, research: 7 },
        sacrifice: { text: t('Le convoi évacué arrive au relais.', 'The evacuated convoy reaches the relay.'), stability: 4, medical: 2 }
      }[f.ending];
      return { world: base, ...effect, ...(f.joe === 'save' ? { alloy: 2 } : {}) };
    }
    case 'builders': return f.end === 'erase'
      ? { text: t('Noor approuve la fermeture de la chambre.', 'Noor approves closing the chamber.'), person: care, loyalty: 4, world: base, quarantine: 5 }
      : f.end === 'keep'
        ? { text: t('Inez classe la carte. Les quais de Cocyte restent en alerte.', 'Inez files the chart. The Cocyte docks remain on alert.'),
          research: 9, person: study, loyalty: 3, world: COCYTE, quarantine: -3 }
        : { text: t('Le client paie. Ses équipes s’installent à Khepri.', 'The client pays. Its teams move into Khepri.'),
          credits: 180, world: 'world-32-khepri-forge', stability: -4 };
    case 'transport': return f.port === 'asphodel'
      ? { text: t('La station reçoit les dormeurs en secteur isolé.', 'The station receives the sleepers in isolation.'),
        world: COCYTE, quarantine: 6, medical: 4 }
      : { text: t('Port-Méridien reçoit le convoi de deux mille personnes.', 'Port-Méridien receives the convoy of two thousand people.'),
        world: COCYTE, population: 2000, stability: 4, quarantine: -3 };
    case 'acheron': return f.proof === 'icc'
      ? { text: t('Le greffe conserve les horaires du dépôt.', 'The registry keeps the depot timetable.'), research: 3, world: base, stability: 3 }
      : { text: t('Crucible partage le sauvetage.', 'Crucible shares the salvage.'), alloy: 6, credits: 75 };
    case 'fury': return f.records === 'sealed'
      ? { text: t('Les noms restent confidentiels à l’infirmerie.', 'The infirmary keeps the names confidential.'), person: care, loyalty: 3, medical: 3 }
      : { text: t('Les chiffres anonymisés sont déposés au greffe.', 'The anonymous figures enter the registry.'), research: 4, medical: 1 };
    case 'sevastopol': return f.unit === 'embark'
      ? { text: t('Le synthétique remet les panneaux du bord en service.', 'The synthetic restores the ship panels.'), alloy: 4, fuel: 2 }
      : { text: t('La copie du journal rejoint les archives techniques.', 'The log copy enters the technical archive.'), research: 4, credits: 40 };
  }
}

const labels = {
  research: ['R&D', 'R&D'], credits: ['Crédits', 'Credits'], fuel: ['Carburant', 'Fuel'], alloy: ['Alliage', 'Alloy'],
  medical: ['Médical', 'Medical'], stability: ['Stabilité', 'Stability'], population: ['Population', 'Population'],
  quarantine: ['Quarantaine', 'Quarantine'], loyalty: ['Loyauté', 'Loyalty']
};
const people = { [study]: 'Inez', [care]: 'Noor' };
const worlds = Object.fromEntries(Object.values(routes).map(r => [r.world, r.name]));
Object.assign(worlds, { [COCYTE]: 'Cocyte', 'world-02-lv-223': 'LV-223', 'world-29-pallas-rift': 'Pallas Rift',
  'world-30-sable-meridian': 'Sable Meridian', 'world-32-khepri-forge': 'Khepri Forge' });

function preview(save, id, language) {
  if (!names.includes(id)) return null;
  const state = normalizeFrontsPass15(save), t = local(language);
  const current = normalizeFrontsPass14(save);
  const filed = Boolean(state.filed[id]);
  const report = state.filed[id] || current.reports[id];
  if (!report) return null;
  const snapshot = { ...save, frontsPass14: { ...current, journals: { [id]: report } } };
  const view = frontViewPass14(snapshot, id, language);
  if (!view?.done) return null;
  const effect = outcome(id, view.flags, t);
  const changes = [];
  const member = save.crew?.find(m => m.id === effect.person && !['missing', 'captured', 'deceased'].includes(m.status));
  for (const [key, label] of Object.entries(labels)) {
    if (!effect[key]) continue;
    const social = key === 'loyalty', planetary = ['stability', 'population', 'quarantine'].includes(key);
    const target = social ? member : planetary ? save.galaxy.worldState[effect.world] : save.galaxy.resources;
    if (!target || !Number.isFinite(target[key])) continue;
    const next = clamp(target[key] + effect[key], social || planetary && key !== 'population' ? 100 : 999999999);
    const delta = filed ? effect[key] : next - target[key];
    const scope = social ? people[effect.person] : planetary ? worlds[effect.world] : '';
    changes.push({ key, next, delta, scope: social ? 'crew' : planetary ? 'world' : 'resources',
      text: [scope, t(...label), (delta > 0 ? '+' : '') + delta].filter(Boolean).join(' ') });
  }
  const copy = { ...state, filed: { ...state.filed, [id]: report.slice() } };
  const exhibit = frontExhibitsPass15({ frontsPass15: copy }, language).find(p => p.source === id);
  return { id, name: routes[id].name, lock: view.lock, filed, report, changes, effect, copy, exhibit, body: view.body };
}

export function returnsPass15(save, lang = 'fr') {
  return names.filter(id => save?.frontsPass14?.reports?.[id]).map(id => preview(save, id, lang)).filter(Boolean);
}

export function filePass15(save, id, expectedReport) {
  const v = preview(save, id, 'fr');
  if (!v || v.lock || v.filed || !Array.isArray(expectedReport) || v.report.length !== expectedReport.length ||
    v.report.some((order, i) => expectedReport[i] !== order)) return null;
  const galaxy = structuredClone(save.galaxy), crew = structuredClone(save.crew);
  for (const c of v.changes) {
    const target = c.scope === 'crew' ? crew.find(m => m.id === v.effect.person)
      : c.scope === 'world' ? galaxy.worldState[v.effect.world] : galaxy.resources;
    target[c.key] = c.next;
  }
  return { frontsPass15: v.copy, galaxy, crew };
}

export function pursuitLockPass15(save, language = 'fr') {
  const view = frontViewPass14(save, 'reef', language);
  if (view.lock) return view.lock;
  return normalizeFrontsPass14(save).reports.reef ? '' : local(language)('Terminez la carte de Nacre-7.', 'Finish the Nacre-7 map.');
}

export function divePatchPass15(save, order, expected) {
  if (!Array.isArray(expected) || pursuitLockPass15(save)) return null;
  const state = normalizeFrontsPass15(save);
  if (state.dive.length !== expected.length || state.dive.some((y, i) => y !== expected[i])) return null;
  if (order === 'again' && state.dive.length === 15) {
    state.dive = [];
    return { frontsPass15: state };
  }
  if (!diveStepPass15(state.dive, order)?.success) return null;
  state.dive.push(order);
  if (state.dive.length !== 15 || state.firstDive.length) return { frontsPass15: state };
  state.firstDive = state.dive.slice();
  const galaxy = structuredClone(save.galaxy);
  const world = galaxy.worldState[routes.reef.world];
  world.quarantine = clamp(world.quarantine + 4);
  return { frontsPass15: state, galaxy };
}
