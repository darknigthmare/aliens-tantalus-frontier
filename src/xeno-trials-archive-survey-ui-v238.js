import { renderXenoTrialsArchiveWalkV237, createXenoTrialsArchiveWalkRuntimeV237 } from './xeno-trials-archive-walk-ui-v237.js';
import { XENO_TRIALS_ARCHIVE_WALK_V237 as WALK } from './xeno-trials-archive-walk-v237.js';
import { createXenoTrialsArchiveSurveyV238, syncXenoTrialsArchiveSurveyV238,
  getXenoTrialsArchiveSurveyViewV238, interactXenoTrialsArchiveSurveyV238,
  XENO_TRIALS_ARCHIVE_SURVEY_V238 as SURVEY } from './xeno-trials-archive-survey-v238.js';

/** Optional trial uses the existing walking controls, lifecycle and V234 host
 * transactions. The ordinary V237 walk remains available without relay gates.
 */
export function renderXenoTrialsArchiveSurveyV238(map, profile, options) {
  const markup = renderXenoTrialsArchiveWalkV237(map, profile, options);
  return markup.replace('data-xt-archive-walk aria-labelledby', 'data-xt-archive-walk data-xt-archive-survey aria-labelledby')
    .replace('MIRE / PARCOURS DES ARCHIVES', 'MIRE / RECONSTITUTION DES TRANSMISSIONS')
    .replace('Déplacez l’opérateur jusqu’à une porte pour franchir une liaison, ou jusqu’à la console pour conserver un fragment validé. Ce parcours représente les archives du terminal ; ses salles sont une simulation MIRE originale.',
      'Relevez les trois relais dans l’ordre indiqué, puis revenez à la console. Les preuves de chaque épreuve restent requises pour conserver son fragment. Le relevé se réarme en changeant de salle ou en quittant ce parcours ; les fragments déjà conservés restent disponibles. Cette épreuve facultative est une simulation MIRE originale.')
    .replace('<p id="xt-archive-walk-help-v237">', '<p data-xt-archive-survey-instruction role="status" aria-live="polite"></p><p id="xt-archive-walk-help-v237">');
}

/** Pure extra wall panels above the operator's head. Camera and scale are
 * derived from the same world coordinates as V237; no art or collision changes.
 */
export function drawXenoTrialsArchiveSurveyV238(context, survey, walkView, { width = 1000, visibleWidth = 1000 } = {}) {
  if (!context || !survey || !walkView || !Number.isFinite(width) || width <= 0) return false;
  const visible = Math.max(480, Math.min(1000, visibleWidth));
  const scale = width / visible, camera = Math.max(0, Math.min(WALK.width - visible, walkView.player.x - visible / 2));
  context.save();
  try {
    context.scale(scale, scale); context.translate(-camera, 0);
    context.font = '12px monospace'; context.textAlign = 'center';
    for (const relay of survey.relays) {
      context.fillStyle = relay.scanned ? '#a8c88f' : '#172d26';
      context.fillRect(relay.x - SURVEY.relayWidth / 2, SURVEY.relayY, SURVEY.relayWidth, SURVEY.relayHeight);
      context.strokeStyle = relay.near ? '#e5d67d' : '#7f9a85'; context.lineWidth = relay.near ? 3 : 1;
      context.strokeRect(relay.x - SURVEY.relayWidth / 2, SURVEY.relayY, SURVEY.relayWidth, SURVEY.relayHeight);
      context.fillStyle = relay.scanned ? '#142016' : '#d4e1c8';
      context.fillText(relay.id, relay.x, SURVEY.relayY + 19);
      context.fillStyle = '#cad7be'; context.fillText('RELAIS', relay.x, SURVEY.relayY - 9);
    }
  } finally { context.restore(); }
  return true;
}

export function createXenoTrialsArchiveSurveyRuntimeV238(container, options = {}) {
  let survey = null, base = null;
  const context = () => ({ ownerId: options.getOwnerId?.() });
  const viewFor = walk => survey && getXenoTrialsArchiveSurveyViewV238(survey, walk, options.getMap(), options.getProfile(), context());
  const current = walk => {
    if (!survey) return null;
    survey = syncXenoTrialsArchiveSurveyV238(survey, walk, options.getMap(), options.getProfile(), context());
    return viewFor(walk);
  };
  base = createXenoTrialsArchiveWalkRuntimeV237(container, { ...options,
    onDraw(canvasContext, walkView, geometry) {
      const goal = base && current(base.getState());
      if (goal) drawXenoTrialsArchiveSurveyV238(canvasContext, goal, walkView, geometry);
      options.onDraw?.(canvasContext, walkView, geometry);
    },
    onState(walk) {
      const goal = current(walk);
      const instruction = container.querySelector?.('[data-xt-archive-survey-instruction]');
      const instructionText = goal ? goal.collected ? goal.objective
        : `${goal.objective} · ${goal.scanned.length} / 3 relais relevés. ${goal.guidance}` : 'Relevé indisponible.';
      if (instruction && instruction.textContent !== instructionText) instruction.textContent = instructionText;
      if (goal && !walk.paused) {
        const button = container.querySelector?.('[data-xt-archive-walk-interact]');
        const relay = goal.relays.find(item => item.near);
        if (button && relay) button.textContent = goal.collected ? 'FRAGMENT DÉJÀ CONSERVÉ' : `RELEVER LE RELAIS ${relay.id}`;
        else if (button && goal.atConsole && !goal.collected && !goal.ready) button.textContent = 'RECONSTITUER LA TRANSMISSION';
      }
      options.onState?.({ ...walk, surveyV238: goal });
    },
    onInteract(payload) {
      const goal = current(payload.state);
      if (!goal) return { handled: true, notice: 'Relevé indisponible. Revenez à la carte.' };
      const next = interactXenoTrialsArchiveSurveyV238(survey, payload.state, options.getMap(), options.getProfile(), context());
      if (next.state) survey = next.state;
      if (next.handled) return { handled: true, notice: next.notice };
      return options.onInteract?.(payload);
    },
    onAction(kind, id) {
      if (kind === 'claim' && (!survey || survey.nodeId !== id || survey.scanned.length !== 3)) return false;
      // The host still performs the ordinary V234 transaction/storage before
      // the base runtime adopts the room or fragment. A failed write preserves
      // the completed transient survey so a fresh console press may retry.
      return options.onAction?.(kind, id) === true;
    },
  });
  if (!base) return null;
  survey = createXenoTrialsArchiveSurveyV238(base.getState(), options.getMap(), options.getProfile(), context());
  if (!survey) { base.stop(); return null; }
  return Object.freeze({ start: base.start, stop: base.stop, pause: base.pause, resume: base.resume, sync: base.sync,
    getState() {
      const walk = base.getState();
      return { ...walk, surveyV238: viewFor(walk) };
    } });
}
