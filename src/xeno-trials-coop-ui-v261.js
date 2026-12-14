import { getXenoTrialsBodyBoundsV105, getXenoTrialsGeometryV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsOperatorsV261 } from './xeno-trials-operators-v261.js';
import { autoTranslateV185 } from './i18n-auto-v185.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { XENO_TRIALS_STAGES_V96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsHudNameV253 } from './xeno-trials-hud-names-v253.js';
import { getXenoTrialsExhibitionCatalogV232 } from './xeno-trials-exhibition-ui-v232.js';
import { buildXenoTrialsCoopConfigV236 } from './xeno-trials-coop-ui-v236.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V261 as protocols } from './xeno-trials-coop-v261.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const byId = new Map(protocols.map(protocol => [protocol.id, protocol]));
const stages = new Map(XENO_TRIALS_STAGES_V96.map(stage => [stage.id, stage]));
const groups = [
  ['standard', 'Standard', 'Standard'], ['boss', 'Boss', 'Boss'],
  ['games', 'Mini-jeux', 'Minigames'], ['cadence', 'Cadence', 'Cadence'], ['echo', 'Écho', 'Echo'],
].map(([id, fr, en]) => ({ id, fr, en, entries: protocols.filter(p => family(p) === id) }));

// A minigame can have its own boss (Hangar Sentinel). Only the forty
// variants of standard events belong to the separate boss category.
function family(protocol) {
  if (protocol.eventFamily) return protocol.bossFinaleV186 ? 'boss' : 'standard';
  if (protocol.echoV257) return 'echo';
  return protocol.beatsV256 ? 'cadence' : 'games';
}

function seedOf(value) {
  if (typeof value === 'string' && /^\d+$/.test(value)) value = Number(value);
  return Number.isSafeInteger(value) && value > 0 && value <= 0xffffffff ? value : null;
}

export function buildXenoTrialsCoopConfigV261(selection, profile) {
  const protocol = byId.get(selection?.protocolId), seed = seedOf(selection?.seed);
  if (!protocol || !seed) return null;
  if (protocol.eventFamily) return buildXenoTrialsCoopConfigV236(selection, profile);
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const player = catalog.find(item => item.value === selection.player);
  const partner = catalog.find(item => item.value === selection.partner);
  if (!player || !partner) return null;
  return { playerId: player.id, playerVariant: player.variant, opponentId: protocol.opponentIds[0],
    stageId: protocol.stageId, factionId: protocol.factionId, difficulty: protocol.difficulty,
    seed, matchId: `coop-v261-${seed}`, introSeconds: 0, holdRoundTransition: true,
    coopV234: { partnerId: partner.id, partnerVariant: partner.variant, protocolId: protocol.id } };
}

function tactics(protocol, en) {
  if (protocol.echoV257) return en
    ? 'One player on the moving beam charges it. Stand together to cancel the slowdown from one enemy. A full charge blocks shots and restores up to 24 stamina each.'
    : 'Au sol, un joueur suffit à charger le faisceau mobile. À deux, vous annulez le ralentissement causé par un ennemi. Une charge complète bloque les tirs et rend jusqu’à 24 points d’endurance à chacun.';
  if (protocol.eventFamily) {
    const hp = protocol.waves.map(wave => wave.hp);
    const range = Math.min(...hp) === Math.max(...hp) ? hp[0] : Math.min(...hp) + '–' + Math.max(...hp);
    return en
      ? `Troops have ${range} HP. Up to ${Math.max(...protocol.waves.map(w => w.concurrent))} enemies can attack at once. Cover opposite sides to avoid being surrounded.`
      : `Les troupes ont ${range} PV. Jusqu’à ${Math.max(...protocol.waves.map(w => w.concurrent))} ennemis peuvent attaquer en même temps. Couvrez chacun un flanc pour éviter l’encerclement.`;
  }
  let combo = '';
  if (protocol.beatsV256) {
    const seconds = (protocol.beatsV256 / 2).toFixed(1);
    combo = en ? `Two KOs in ${seconds} s restore up to 20 stamina each. `
      : `Deux KO en ${seconds.replace('.', ',')} s rendent jusqu’à 20 points d’endurance à chacun. `;
  }
  return combo + (en
    ? 'Between waves, guard on a pad to recover stamina and technique. Use separate pads for +12 Super each. In the last wave, one player crouching on a valve reverses the purge for both.'
    : 'Entre les vagues, maintenez la garde sur une dalle pour récupérer endurance et technique. Sur deux dalles distinctes, chacun gagne 12 points de Super. En finale, un seul joueur accroupi sur une vanne inverse la purge pour vous deux.');
}

function brief(protocol, language, tile) {
  const en = language === 'en', boss = protocol.bossFinaleV186;
  const stage = stages.get(protocol.stageId).label;
  const difficulty = (en ? { easy: 'Easy', normal: 'Normal', hard: 'Hard' }
    : { easy: 'Facile', normal: 'Normal', hard: 'Difficile' })[protocol.difficulty];
  const seconds = protocol.roundSeconds, time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const sides = en ? { left: 'West', right: 'East', split: 'Both' } : { left: 'Ouest', right: 'Est', split: 'Deux sas' };
  const route = protocol.waves.map(wave => sides[wave.ingressV213]).filter(Boolean);
  return `<div class="xt-coop-arena-v261" data-xt-coop-stage="${esc(protocol.stageId)}">
    ${tile?.('stage', protocol.stageId) || ''}
    <span class="xt-coop-waves-v261">${en ? 'Enemies per wave' : 'Ennemis par vague'}
      <b>${protocol.waves.map(wave => wave.total).join(' · ')}</b></span>
    <h3><small>${esc(difficulty)}</small>${esc((en ? autoTranslateV185(stage) : stage).replace(/ \/ Simulation$/, ''))}</h3>
  </div>
  <dl><div><dt>${en ? 'Waves' : 'Vagues'}</dt><dd>${protocol.waves.length}</dd></div>
    <div><dt>${en ? 'Enemies' : 'Ennemis'}</dt><dd>${protocol.totalEnemies}</dd></div>
    <div><dt>${en ? 'Time' : 'Temps'}</dt><dd>${time}</dd></div></dl>
  ${boss ? `<strong>Boss · ${esc(getXenoTrialsHudNameV253(boss.fighterId, language))} · ${boss.hp} ${en ? 'HP' : 'PV'}</strong>` : ''}
  ${family(protocol) === 'games' ? `<strong>${en ? 'Entry' : 'Arrivées'} · ${route.join(' → ')}</strong>` : ''}
  <p>${tactics(protocol, en)}</p>`;
}

function checkpoint(receipt, en) {
  const saved = receipt.checkpoint?.replay, blocked = receipt.reason === 'checkpoint-source';
  const seconds = Math.floor(saved?.durationSeconds);
  let message = en ? 'No local checkpoint for this operator.' : 'Aucune liaison conservée pour cet opérateur.';
  if (blocked) message = en ? 'This checkpoint belongs to another version of MIRE. It is still stored.'
    : 'Cette reprise appartient à une autre version de MIRE. Elle reste conservée.';
  else if (saved) message = en ? `Checkpoint at ${seconds} s. Both players will return with their saved states.`
    : `Liaison conservée à ${seconds} s. Les deux modèles retrouveront leur état précédent.`;
  else if (receipt.reason && receipt.reason !== 'checkpoint-missing') message = en
    ? 'Checkpoint unavailable. Check your roster and local storage.' : 'Reprise indisponible. Vérifiez votre registre et le stockage local.';
  return `<section data-xt-coop-checkpoint>
    <p role="status" data-xt-coop-checkpoint-status>${message}</p>
    <button type="button" class="button" data-xt-coop-resume${saved && !blocked ? '' : ' disabled'}>${en ? 'Resume together' : 'Reprendre à deux'}</button>
    <button type="button" class="button" data-xt-coop-forget${saved || blocked ? '' : ' disabled'}>${en ? 'Delete checkpoint' : 'Effacer cette reprise'}</button>
  </section>`;
}

export function renderXenoTrialsCoopFormV261(profile, selection = {}, receipt = {}, language = currentLanguageV185(), tile) {
  const en = language === 'en', lang = en ? 'en' : 'fr';
  const protocol = byId.get(selection.protocolId) || protocols[0];
  const catalog = getXenoTrialsExhibitionCatalogV232(profile);
  const players = ['player', 'partner'].map((key, index) => {
    const chosen = catalog.find(entry => entry.value === selection[key]) || catalog[index] || catalog[0];
    return `<label class="xt-coop-operator-v261">
      <span aria-hidden="true" data-xt-coop-model="${key}">${chosen && tile?.('fighter', chosen.id, chosen.variant) || ''}</span>
      ${en ? 'Operator' : 'Opérateur'} 0${index + 1}
      <select data-xt-coop="${key}" required>${catalog.map(item =>
        `<option value="${esc(item.value)}"${item === chosen ? ' selected' : ''}>${esc(en ? autoTranslateV185(item.label) : item.label)}</option>`).join('')}</select>
    </label>`;
  }).join('');
  const tabs = groups.map(group => `<button type="button" data-i18n-skip data-xt-coop-group="${group.id}" aria-pressed="${group.id === family(protocol)}">
    ${group[lang]} <b>${group.entries.length}</b></button>`).join('');
  const options = groups.map(group => `<optgroup label="${group[lang]}">${group.entries.map(entry =>
    `<option value="${esc(entry.id)}"${entry === protocol ? ' selected' : ''}>${esc(en ? autoTranslateV185(entry.title) : entry.title)}</option>`).join('')}</optgroup>`).join('');
  return `<form data-xt-coop-form>
    <header><div><small>MIRE / ${en ? 'Local co-op' : 'Coopération locale'} · ${protocols.length} ${en ? 'protocols' : 'protocoles'}</small>
      <h2>${en ? 'Co-op hordes' : 'Hordes coopératives'}</h2></div>
      <button class="button" type="button" data-xt-coop-home>← ${en ? 'Programs' : 'Programmes'}</button>
    </header>
    <div class="xt-coop-groups-v261" role="group" aria-label="${en ? 'Protocol groups' : 'Familles de protocoles'}">${tabs}</div>
    <div class="xt-coop-picker-v261">
      <button type="button" data-xt-coop-step="-1" aria-label="${en ? 'Previous protocol' : 'Protocole précédent'}">‹</button>
      <select required aria-label="${en ? 'Protocol' : 'Protocole'}" data-xt-coop="protocolId">${options}</select>
      <button type="button" data-xt-coop-step="1" aria-label="${en ? 'Next protocol' : 'Protocole suivant'}">›</button>
    </div>
    <section data-xt-coop-brief aria-live="polite" aria-atomic="true">${brief(protocol, lang, tile)}</section>
    <div class="xt-coop-crew-v261">
      <p>${en ? 'Clear every wave before time runs out. If both players fall, the team loses.'
        : 'Éliminez toutes les vagues avant la fin du temps imparti. Si les deux joueurs tombent, l’équipe perd.'}</p>
      ${players}
      <label>${en ? 'Simulation seed' : 'Référence de simulation'}<input type="number" data-xt-coop="seed" value="${seedOf(selection.seed) ?? 235}" min="1" max="4294967295" step="1" required></label>
      <button class="button primary" type="submit"${catalog.length ? '' : ' disabled'}>${en ? 'Start co-op' : 'Lancer à deux'}</button>
      <small>${en ? 'No friendly fire · No campaign rewards' : 'Sans tir allié · Aucun gain de campagne'}</small>
      <details><summary>${en ? 'Controls and checkpoints' : 'Commandes et reprise'}</summary>
        <p>${en ? 'Share one keyboard or connect controllers to ports 1 and 2. Open Controls in the pause menu to remap inputs. Save a checkpoint from pause and resume here.'
          : 'Partagez un clavier ou branchez deux manettes sur les ports 1 et 2. Dans le menu Pause, ouvrez Commandes pour modifier les touches. Conservez la liaison depuis la pause pour reprendre ici.'}</p>
      </details>
      <p role="status" data-xt-coop-status></p>
    </div>
  </form>
  ${checkpoint(receipt, en)}`;
}

// Keep focus and the local checkpoint intact when cycling through the board.
export function bindXenoTrialsCoopPreviewV261(panel, tile, onChange) {
  panel.addEventListener('click', event => {
    const control = event.target.closest('[data-xt-coop-group],[data-xt-coop-step]');
    if (!control) return;
    const select = panel.querySelector('[data-xt-coop="protocolId"]'), active = byId.get(select.value);
    if (!active) return;
    const group = groups.find(item => item.id === (control.dataset.xtCoopGroup || family(active)));
    if (!group || control.dataset.xtCoopGroup === family(active)) return;
    const entries = group.entries;
    const index = control.dataset.xtCoopGroup ? 0 : (entries.indexOf(active) + Number(control.dataset.xtCoopStep) + entries.length) % entries.length;
    select.value = entries[index].id;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  panel.addEventListener('change', event => {
    const field = event.target.dataset.xtCoop;
    if (!field) return;
    if (field === 'protocolId') {
      const protocol = byId.get(event.target.value);
      if (!protocol) return;
      panel.querySelector('[data-xt-coop-brief]').innerHTML = brief(protocol, currentLanguageV185(), tile);
      for (const control of panel.querySelectorAll('[data-xt-coop-group]')) {
        control.setAttribute('aria-pressed', String(control.dataset.xtCoopGroup === family(protocol)));
      }
    } else if (field === 'player' || field === 'partner') {
      const [id, variant] = event.target.value.split('::');
      panel.querySelector(`[data-xt-coop-model="${field}"]`).innerHTML = tile('fighter', id, variant || null) || '';
    }
    onChange(Object.fromEntries([...panel.querySelectorAll('[data-xt-coop]')].map(input => [input.dataset.xtCoop, input.value])));
  });
}

// In a mirror match both operators and several enemies may share a sprite.
// Anchor the tags to body centres, independent of facing and camera zoom.
export function drawXenoTrialsCoopMarkersV261(ctx, match, camera, language) {
  if (!match.coopV234 || match.phase !== 'active' || match.paused || match.result) return;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const tags = getXenoTrialsOperatorsV261(match).map(actor => {
    const top = actor.y + getXenoTrialsGeometryV105(actor.id, actor.variant).visibleHeight;
    const x = camera.translateX + getXenoTrialsBodyBoundsV105(actor).center * camera.zoom;
    const y = camera.floor - top * camera.zoom;
    return { slot: actor.controlSideV234 === 'player' ? 1 : 2, target: clamp(x, 4, 996),
      x: clamp(x, 21, 979), y: Math.max(match.hordeV180.cadenceV256 ? 210 : 164, y - 14) };
  }).sort((a, b) => a.x - b.x);
  const [left, right] = tags;
  if (right && right.x - left.x < 42 && Math.abs(left.y - right.y) < 30) {
    const centre = clamp((left.x + right.x) / 2, 42, 958);
    left.x = centre - 21;
    right.x = centre + 21;
  }
  ctx.save();
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  for (const { slot, target, x, y } of tags) {
    const tint = slot === 1 ? '#ffdc8a' : '#96dfff';
    ctx.fillStyle = '#05141bf5';
    ctx.fillRect(x - 18, y - 20, 36, 20);
    ctx.fillStyle = tint;
    ctx.fillRect(x - 18, y - 2, 36, 2);
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y);
    ctx.lineTo(target, y + 7); ctx.closePath(); ctx.fill();
    ctx.fillText((language === 'en' ? 'P' : 'J') + slot, x, y - 6);
  }
  ctx.restore();
}
