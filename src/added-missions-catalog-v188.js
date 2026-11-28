// V188 — catalogue entries of the missions added by bible §5.9-§5.10 (validated 2026-11-06),
// admitted after Fiorina by the reviewed link `scripts/audit-campaigns-after-fiorina-v188.mjs`
// (owner decision LC-3, 2026-11-28). Pure data, no imports: `src/content.js` appends
// ADDED_CAMPAIGNS_V188 after Fiorina; each mission's runtime layer imports its own entry.
// Order is reviewed (append only). Registers and givers come from bible §5.9; values [PROPOSÉ].
const entry = fields => Object.freeze({ pairId: null, mode: 'FRONTIER', source: 'Tantalus Frontier', year: 2204, canon: 'project-continuity', routes: 2,
  storyAddedV188: true, ...fields });

export const STORY_QUAI_NORD_CAMPAIGN_V188 = entry({
  id: 'story-quai-nord', name: 'QZ-18 · LE QUAI NORD', worldId: 'world-05-lethe',
  objective: 'restore atmospheric processing', templateId: 'colony-multiroute', registerV188: 'horror',
  summary: 'Retour au quai nord de QZ-18, d’où la navette est partie à 18:54 sans les blessés. Asha Mbaye a lu les noms du message libéré.',
  description: 'Chercher le personnel du message libéré sur la dalle du quai nord. Rétablir l’énergie du quai ouvre la chambre froide, mais le générateur fait du bruit.'
});

export const ADDED_CAMPAIGNS_V188 = Object.freeze([STORY_QUAI_NORD_CAMPAIGN_V188]);
