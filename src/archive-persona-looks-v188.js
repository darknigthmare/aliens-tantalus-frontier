// V188 — who is really seen in the MIRE archives. Before this module every archive character was drawn with the head of
// the player's operator (a man with dark glasses), and those without an outfit wore the standard uniform, whose sheet has
// a pulse rifle painted in: Silas Brennan, an unarmed inmate, walked about with an M41A.
// Data only. Hair and skin follow what the works show of each character at that date (cut and colour, read by eye);
// they are adaptations at the size of the sprite, not portraits. The six inhabitants of the generated archives are ours:
// their look is [PROPOSÉ] and they borrow an outfit of the wardrobe that fits their trade.
const F = Object.freeze;
// `outfit`: working clothes of the wardrobe (player-work-outfits-v188.js) worn over the same body; `costume` stays the picture used while they load.
const who = (name, costume, look, outfit = null) => [name, F({ costume, outfit, look: F({ headgear: 'none', ...look }) })];
export const ARCHIVE_PERSONAS_V188 = F(Object.fromEntries([
  // — Characters of the works —
  who('Ellen Ripley', null, { skin: '#dcb497', hair: '#3b2519', hairStyle: 'curly' }), // Aliens, 1986: short dark curls
  who('Amanda Ripley', null, { skin: '#deb798', hair: '#3a281c', hairStyle: 'bun' }), // Alien: Isolation, 2014: tied back
  who('Rain Carradine', null, { skin: '#e2bd9f', hair: '#2e2019', hairStyle: 'bob' }), // Alien: Romulus, 2024
  who('Elizabeth Shaw', null, { skin: '#e2bb9b', hair: '#7a4527', hairStyle: 'bob' }), // Prometheus, 2012
  who('Ripley 8', null, { skin: '#d8b093', hair: '#2b1b14', hairStyle: 'long' }), // Alien Resurrection, 1997
  // — Inhabitants of the generated archives [PROPOSÉ] —
  who('Lev Marchetti', 'franchise-fireteam-nostromo-jacket', { skin: '#cf9f7c', hair: '#6f6a62', hairStyle: 'short', beard: '#77716a' }),
  who('Yara Okonedo', 'franchise-amanda-working', { skin: '#5b3b29', hair: '#18110d', hairStyle: 'braid-bun' }),
  who('Ilan Varga', 'franchise-andy-coveralls', { skin: '#d9b191', hair: '#241b16', hairStyle: 'swept' }),
  who('Ruben Akintola', 'franchise-bishop-utility', { skin: '#4c3123', hair: '#120e0c', hairStyle: 'fade' }, 'outfit-hadley-colonist-v188'),
  who('Silas Brennan', 'franchise-fury-inmate', { skin: '#cda083', hair: '#4a3a2e', hairStyle: 'shaved' }), // Fury 161: heads shaved against lice (Alien 3)
  who('Nadia Ferreira', 'franchise-fireteam-seegson-maintenance', { skin: '#b98560', hair: '#241712', hairStyle: 'bun' }, 'outfit-refinery-v188')
]));
/** The character of an archive, or null (a marine without a name, a crew member, any other mission). */
export function archivePersonaV188(env) { const name = String(env?.persona?.en || '').split(',')[0].trim(); return Object.hasOwn(ARCHIVE_PERSONAS_V188, name) ? ARCHIVE_PERSONAS_V188[name] : null; }

// — The marines who go along (Aliens, 1986): the armour of the wardrobe that is theirs, and their own head. —
const mate = (id, costume, look, slots = {}) => [`mire-${id}`, F({ costume, slots: F(slots), look: F({ headgear: 'none', ...look }) })];
export const ARCHIVE_MARINES_V188 = F(Object.fromEntries([
  mate('apone', 'franchise-hicks-combat', { skin: '#5d3f2d', hair: '#16110e', hairStyle: 'short', moustache: '#16110e' }, { back: null }),
  mate('hicks', 'franchise-hicks-combat', { skin: '#dbb394', hair: '#7b5a3a', hairStyle: 'short' }),
  mate('hudson', 'franchise-hudson-combat', { skin: '#ddb596', hair: '#8f7048', hairStyle: 'short' }),
  mate('vasquez', 'franchise-vasquez-bdu', { skin: '#bb865f', hair: '#17100d', hairStyle: 'short' }, { back: 'back-smartgun-harness-v129' }), // red headband, M56 on its harness
  mate('drake', 'franchise-hudson-combat', { skin: '#dcb18f', hair: '#b99a62', hairStyle: 'shaved' }, { helmet: null, back: 'back-smartgun-harness-v129' })
]));
