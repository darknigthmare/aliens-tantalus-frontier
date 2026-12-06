import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 } from './xeno-trials-coop-v235.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function buildXenoTrialsCoopConfigV235(selection, profile) {
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const player = catalog.find(item => item.value === selection.player);
  const partner = catalog.find(item => item.value === selection.partner);
  const protocol = XENO_TRIALS_COOP_PROTOCOLS_V235.find(item => item.id === selection.protocolId);
  const seed = Number(selection.seed);
  if (!player || !partner || !protocol || !Number.isSafeInteger(seed) || seed < 1 || seed > 0xffffffff) return null;
  return { playerId: player.id, playerVariant: player.variant, opponentId: protocol.opponentIds[0],
    stageId: protocol.stageId, factionId: protocol.factionId, difficulty: protocol.difficulty,
    seed, matchId: `coop-v235-${seed}`, introSeconds: 0, holdRoundTransition: true,
    coopV234: { partnerId: partner.id, partnerVariant: partner.variant, protocolId: protocol.id } };
}

export function renderXenoTrialsCoopFormV235(profile, selection = {}) {
  const catalog = getXenoTrialsExhibitionCatalogV232(profile), second = catalog[1] || catalog[0];
  const fields = [['player', 'OPÉRATEUR 1', catalog[0]?.value], ['partner', 'OPÉRATEUR 2', second?.value]].map(([key, label, fallback]) =>
    `<label>${label}<select data-xt-coop="${key}">${catalog.map(item => `<option value="${escape(item.value)}"${(selection[key] || fallback) === item.value ? ' selected' : ''}>${escape(item.label)}</option>`).join('')}</select></label>`).join('');
  return `<form class="xt-exhibition-form-v232" data-xt-coop-form><header><p class="eyebrow">MIRE / CONFINEMENT PARTAGÉ</p><h3>DEUX OPÉRATEURS · UNE HORDE</h3></header><p>Deux modèles de votre registre affrontent les vagues ensemble. Aucun tir allié. Le protocole s’arrête si les deux modèles tombent. Les troupes conservent leurs faibles PV. Les finales réservent à leur contact majeur ses PV et ses actions propres.</p><div class="xt-exhibition-settings-v232">${fields}<label>Protocole<select data-xt-coop="protocolId">${XENO_TRIALS_COOP_PROTOCOLS_V235.map(item => `<option value="${item.id}"${selection.protocolId === item.id ? ' selected' : ''}>${item.bossFinaleV186 ? "FINALE · " : "VAGUES · "}${escape(item.label || item.title || item.id)}</option>`).join('')}</select></label><label>Référence de simulation<input type="number" data-xt-coop="seed" value="${Number.isSafeInteger(Number(selection.seed)) ? Number(selection.seed) : 235}" min="1" max="4294967295" step="1" required></label></div><p>Clavier : opérateur 1 sur Q/D/Z/S et J/K/L, opérateur 2 sur flèches et pavé numérique. Manettes standard : ports 1 et 2. Les commandes peuvent être changées dans la pause.</p><p>Simulation libre sans prime de campagne. Une sortie recommence le protocole depuis son début.</p><div class="xt-actions"><button class="button primary" type="submit"${catalog.length ? '' : ' disabled'}>ENGAGER LES DEUX MODÈLES</button><button type="button" class="button" data-xt-coop-home>RETOUR AUX PROGRAMMES</button></div><p role="status" data-xt-coop-status></p></form>`;
}
