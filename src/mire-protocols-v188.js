// V188 spec 017 — MIRE protocols (bible §26.9): one small bonus per original archive, chosen at the briefing table, one at a
// time, never required. Owned as soon as the last mission of its archive is done. All values are [PROPOSÉ].
const t = (fr, en) => Object.freeze({ fr, en }), P = (id, mission, name, effect) => Object.freeze({ id, mission, name, effect });
export const MIRE_PROTOCOLS_V188 = Object.freeze([
  P('seegson', 'mire-sevastopol-4', t('Procédure Seegson', 'Seegson procedure'), t('Les Working Joe attaquent moins souvent (délai +20 %).', 'Working Joes attack less often (delay +20%).')),
  P('cold-chain', 'mire-renaissance-4', t('Chaîne du froid', 'Cold chain'), t('Capture d’un organisme vivant : 15 secondes gagnées sur l’attente.', 'Capturing a live organism: 15 seconds off the wait.')),
  P('colony', 'mire-acheron-5', t('Routine coloniale', 'Colonial routine'), t('Les civils escortés résistent plus longtemps avant d’être emportés.', 'Escorted civilians hold out longer before being taken.')),
  P('foundry', 'mire-fiorina-4', t('Fonderie', 'Foundry'), t('Feu et métal en fusion : dégâts reçus −20 %.', 'Fire and molten metal: damage taken −20%.')),
  P('refinery', 'mire-katanga-4', t('Raffinerie', 'Refinery'), t('Vapeur, chaleur et pression : dégâts reçus −20 %.', 'Steam, heat and pressure: damage taken −20%.'))
]);
export const MIRE_PROTOCOL_RULES_V188 = Object.freeze({ seegsonDelay: 1.2, captureSeconds: 15, captureFloor: 10, holdOut: 1.5, damage: .8,
  foundry: /fire|molten|lava|plasma|burn/i, refinery: /steam|heat|pressure|thermal/i });
const done = save => (Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : []);
export const mireProtocolsOwnedV188 = save => MIRE_PROTOCOLS_V188.filter(entry => done(save).includes(entry.mission));
/** The equipped protocol, or null (none chosen, or not owned). */
export const mireProtocolV188 = save => (mireProtocolsOwnedV188(save).some(entry => entry.id === save?.worldMissionsV188?.protocol) ? save.worldMissionsV188.protocol : null);
export function chooseMireProtocolV188(save, id) {
  if (id && !mireProtocolsOwnedV188(save).some(entry => entry.id === id)) return false;
  save.worldMissionsV188 = { ...save.worldMissionsV188, protocol: id || null }; return true;
}
/** Damage factor of one hit, from what caused it. */
export const mireProtocolDamageV188 = (protocol, source) => (MIRE_PROTOCOL_RULES_V188[protocol] instanceof RegExp && MIRE_PROTOCOL_RULES_V188[protocol].test(String(source || '')) ? MIRE_PROTOCOL_RULES_V188.damage : 1);
