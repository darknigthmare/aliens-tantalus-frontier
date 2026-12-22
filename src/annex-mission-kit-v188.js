// V188 spec 016 — how the missions of the annex campaigns are written (bible §15-§18). Pure data helpers, no import.
// A text is « Français|English ». Positions are fractions of the template's main deck (0 = landing, 1 = far end).
const F = Object.freeze;
/** « fr|en » → { fr, en }. */
export const tx = text => { const cut = text.indexOf('|'); return F(cut < 0 ? { fr: text, en: text } : { fr: text.slice(0, cut), en: text.slice(cut + 1) }); };
const step = (kind, key, at, label, message, extra = {}) => F({ kind, key, at, label: tx(label), message: tx(message), ...extra });
/** Examine once. */
export const look = (key, at, label, message, extra) => step('look', key, at, label, message, extra);
/** Hold E for `seconds`; a hit interrupts it. */
export const hold = (key, at, seconds, label, message, extra = {}) => step('hold', key, at, label, message, { seconds, ...extra });
/** Walk to a place. */
export const reach = (key, at, message, extra) => step('reach', key, at, '', message, extra);
/** Bring `count` people from `at` to `to`; the first success needs at least one alive. */
export const escort = (key, at, to, count, message, extra = {}) => step('escort', key, at, '', message, { to, count, ...extra });
/** Hold a zone for `seconds`. */
export const defend = (key, at, seconds, message, extra = {}) => step('defend', key, at, '', message, { seconds, ...extra });
/** Kill (or shut down) `count` contacts drawn from the roster. */
export const clear = (key, at, count, message, extra = {}) => step('clear', key, at, '', message, { count, ...extra });
/** One named adversary. */
export const boss = (key, at, enemyId, name, message, extra = {}) => step('boss', key, at, name, message, { enemyId, ...extra });
/** A decision taken on the spot: one post per option, [value, at, label, message]. */
export const choice = (key, at, label, options) => step('choice', key, at, label, '', { options: F(options.map(([value, where, text, message]) => F({ value, at: where, label: tx(text), message: tx(message) }))) });
/** `count` people to test one by one, then to board or isolate. */
export const triage = (key, at, count, message, extra = {}) => step('triage', key, at, '', message, { count, ...extra });
export const phase = (id, label, steps, spawn = null, extra = {}) => F({ id, label: tx(label), steps: F(steps), ...(spawn ? { spawn: F({ every: spawn[0], max: spawn[1], first: spawn[2] ?? 6 }) } : {}), ...extra });
export const back = (label = 'Rejoindre le dropship|Get back to the dropship') => phase('back', label, []);

const TEMPLATES = F({ colony: 'colony-multiroute', ship: 'ship-interior-vertical', planet: 'planet-exterior' });
/**
 * Mission writer of one campaign: `m(id, role, name, objective, template, register, summary, briefing, back, data)`.
 * role: '1.1' (story step), { side: 'Giver' } or { local: 'key' }.
 */
export function campaignWriterV188(campaign, places) {
  return arc => (id, role, name, objective, template, register, summary, briefing, returned, data) => {
    const place = places[arc], title = tx(name), sum = tx(summary), brief = tx(briefing);
    const story = typeof role === 'string';
    return F({
      catalog: F({ id, pairId: null, mode: 'FRONTIER', name: `${place.name.fr.toUpperCase()} · ${title.fr.toUpperCase()}`, source: 'Tantalus Frontier', worldId: place.worldId, objective,
        year: 2204, canon: 'project-continuity', routes: 2, templateId: TEMPLATES[template], registerV188: register, sideCampaignV188: campaign, annexCampaignV188: campaign,
        summary: sum.fr, description: brief.fr, ...(role.local ? { replayableV188: true } : {}) }),
      id, campaign, arc, worldId: place.worldId, step: story ? role : null, giver: role.side ? tx(role.side) : null, contract: role.local || null,
      title, nameEn: `${place.name.en.toUpperCase()} · ${title.en.toUpperCase()}`, summary: sum, brief, returned: returned ? tx(returned) : null,
      template, roster: F(data.roster || []), env: F(data.env || {}), art: data.art || null, phases: F(data.phases)
    });
  };
}
/** Effects of a decision: resources, morale, crew loyalty and stress, people for Port-Méridien. */
export const fx = values => F(values);
