// V188 spec 017 — how the missions outside the campaigns are written (bible §22-§26, §39). Pure data helpers.
// They run on the annex mission layer (annex-missions-runtime-v188.js) and use the same steps; what differs is that no
// campaign drives them: each one names the state of the save it needs (`cond`, world-missions-state-v188.js).
import { tx } from './annex-mission-kit-v188.js';
export { tx, look, hold, reach, escort, defend, clear, boss, choice, triage, phase, back, fx } from './annex-mission-kit-v188.js';

const F = Object.freeze, TEMPLATES = F({ colony: 'colony-multiroute', ship: 'ship-interior-vertical', planet: 'planet-exterior' });
/** Creatures and people of the catalogue, by the name used in the mission files. */
export const E = F({ EGG: 'enemy-001-ovomorph', HUGGER: 'enemy-002-facehugger', BURSTER: 'enemy-003-chestburster', DRONE: 'enemy-004-drone-big-chap', WARRIOR: 'enemy-005-warrior', RUNNER: 'enemy-006-runner', PRAETORIAN: 'enemy-007-praetorian', CRUSHER: 'enemy-009-crusher',
  SPITTER: 'enemy-010-spitter', LURKER: 'enemy-011-lurker', PROWLER: 'enemy-015-prowler', FOUNDRY: 'enemy-025-foundry-drone', FOUNDRY_CRUSHER: 'enemy-026-foundry-crusher', REEF: 'enemy-027-reef-stalker', REEF_SPITTER: 'enemy-028-reef-spitter', DUST: 'enemy-031-dust-runner',
  BRUTE: 'enemy-032-salvage-hive-brute', ARCOLOGY: 'enemy-033-arcology-lurker', CARAVAN: 'enemy-034-caravan-stalker', DEACON: 'enemy-036-deacon-line', NEO: 'enemy-037-neomorph', PROTO: 'enemy-038-protomorph', ABOMINATION: 'enemy-039-abomination', MIMIC: 'enemy-040-pathogen-mimic',
  JOE: 'enemy-041-working-joe', SYNTH: 'enemy-042-combat-synthetic', COMMANDO: 'enemy-043-weyland-yutani-commando', SEEGSON: 'enemy-045-seegson-security', RAIDER: 'enemy-046-colonial-raider', BOAR: 'enemy-049-wild-boar-host', KORARI: 'enemy-050-korari-stalker', CETO: 'enemy-051-ceto-reef-predator', VERMIN: 'enemy-052-tantalus-tunnel-vermin' });

export const place = (worldId, name) => F({ worldId, name: tx(name) });
/**
 * Mission writer of one group: `m(id, kind, place, cond, name, objective, template, register, summary, briefing, returned, data)`.
 * kind: 'A' (written once), 'L' (local, replayable), 'R' (archive, replayable) or 'D' (challenge: hard, one reward).
 * data: { roster, env, art, phases, year?, fx?: { stepKey: { value: fx } }, reward?: fx, alt?: { when, brief, returned?, phases, roster?, art? } }.
 */
export const worldWriterV188 = group => (id, kind, where, cond, name, objective, template, register, summary, briefing, returned, data) => {
  const title = tx(name), sum = tx(summary), brief = tx(briefing), alt = data.alt;
  return F({
    catalog: F({ id, pairId: null, mode: 'FRONTIER', name: `${where.name.fr.toUpperCase()} · ${title.fr.toUpperCase()}`, source: 'Tantalus Frontier', worldId: where.worldId, objective, year: data.year || 2204, canon: 'project-continuity', routes: 2,
      templateId: TEMPLATES[template], registerV188: register, worldMissionV188: group, summary: sum.fr, description: brief.fr, ...('LR'.includes(kind) ? { replayableV188: true } : {}) }),
    id, group, kind, cond, worldId: where.worldId, place: where.name, title, nameEn: `${where.name.en.toUpperCase()} · ${title.en.toUpperCase()}`, summary: sum, brief, returned: returned ? tx(returned) : null,
    template, roster: F(data.roster || []), env: F(data.env || {}), art: data.art || null, phases: F(data.phases), fx: F(data.fx || {}), reward: data.reward || null, after: data.after || null,
    alt: alt ? F({ when: alt.when, brief: tx(alt.brief), returned: alt.returned ? tx(alt.returned) : null, phases: F(alt.phases), ...(alt.roster ? { roster: F(alt.roster) } : {}), ...(alt.art ? { art: alt.art } : {}) }) : null
  });
};
