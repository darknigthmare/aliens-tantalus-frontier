import { XENO_TRIALS_ARCHIVE_WALK_V237 as RULES, createXenoTrialsArchiveWalkV237,
  syncXenoTrialsArchiveWalkV237, stepXenoTrialsArchiveWalkV237,
  getXenoTrialsArchiveWalkViewV237 } from './xeno-trials-archive-walk-v237.js';

const html = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const copy = value => JSON.parse(JSON.stringify(value));
const reasons = { 'sealed-sector': 'Liaison scellée : rapprochez les fragments précédents.',
  'evidence-required': 'Cette preuve doit être validée dans son programme avant la collecte.',
  'already-collected': 'Ce fragment est déjà conservé dans votre journal.',
  'out-of-range': 'Approchez d’une porte ou de la console centrale.',
  'host-refused': 'Transmission non conservée. Revenez à la carte pour réessayer.',
  'evaluation-in-progress': 'Terminez l’évaluation en cours avant de parcourir les archives.' };

export function renderXenoTrialsArchiveWalkV237(mapState, profile, options) {
  const state = createXenoTrialsArchiveWalkV237(mapState, profile, options);
  if (!state) return '<p role="status">Le parcours de cet opérateur est indisponible.</p>';
  return `<section class="xt-archive-walk-v237" data-xt-archive-walk aria-labelledby="xt-archive-walk-title-v237"><header class="xt-activity-heading"><h2 id="xt-archive-walk-title-v237">MIRE / PARCOURS DES ARCHIVES</h2><button type="button" class="button" data-xt-archive-walk-back>RETOUR À LA CARTE</button></header><p>Déplacez l’opérateur jusqu’à une porte pour franchir une liaison, ou jusqu’à la console pour conserver un fragment validé. Ce parcours représente les archives du terminal ; ses salles sont une simulation MIRE originale.</p><p id="xt-archive-walk-help-v237">Q / A / ← et D / → : marcher. E ou Entrée : interagir. Échap : revenir à la carte. Les commandes tactiles peuvent être maintenues.</p><canvas data-xt-archive-walk-canvas width="1000" height="450" tabindex="0" role="img" aria-label="Opérateur dans un couloir des archives MIRE" aria-describedby="xt-archive-walk-help-v237" style="display:block;width:100%;height:auto;border:1px solid #71867b;background:#08110f"></canvas><p data-xt-archive-walk-room class="eyebrow"></p><div class="xt-actions" style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="button" data-xt-archive-walk-left aria-label="Marcher vers la gauche">← MARCHER</button><button type="button" class="button primary" data-xt-archive-walk-interact>INTERAGIR</button><button type="button" class="button" data-xt-archive-walk-right aria-label="Marcher vers la droite">MARCHER →</button><button type="button" class="button" data-xt-archive-walk-pause>PAUSE</button></div><p role="status" aria-live="polite" data-xt-archive-walk-status></p><section data-xt-archive-walk-reader aria-label="Console et liaisons proches"></section></section>`;
}

/** The drawing has no asset loader, state authority or physics callbacks. Three
 * modest background planes follow the operator; none changes the collision map.
 * Coordinates remain in the original MIRE corridor, never a franchise stage.
 */
export function drawXenoTrialsArchiveWalkV237(context, view, { width = 1000, visibleWidth = 1000, walking = false } = {}) {
  if (!context || !view || !Number.isFinite(width) || width <= 0) return false;
  const visible = Math.max(480, Math.min(1000, visibleWidth));
  const scale = width / visible, camera = Math.max(0, Math.min(RULES.width - visible, view.player.x - visible / 2));
  context.save(); context.scale(scale, scale);
  context.fillStyle = '#08110f'; context.fillRect(0, 0, visible, RULES.height);
  const tint = ['#203b32', '#25353e', '#343238', '#333723'][Math.floor((view.index - 1) / 3)];
  context.fillStyle = tint; context.fillRect(0, 38, visible, RULES.floorY - 38);
  context.strokeStyle = '#496555'; context.lineWidth = 1;
  for (let x = -100; x < visible + 120; x += 80) {
    const at = x - camera * .035 % 80; context.beginPath(); context.moveTo(at, 44); context.lineTo(at, RULES.floorY); context.stroke();
  }
  context.fillStyle = '#10221e';
  for (let x = -180; x < visible + 200; x += 180) context.fillRect(x - camera * .12 % 180, 70, 130, 35);
  context.translate(-camera, 0);
  context.fillStyle = '#71867b'; context.fillRect(40, 36, 920, 8); context.fillRect(40, RULES.floorY, 920, 4);
  context.fillStyle = '#111d18'; context.fillRect(40, RULES.floorY + 4, 920, 92);
  context.strokeStyle = '#324d3d';
  for (let x = 50; x <= 960; x += 60) { context.beginPath(); context.moveTo(x, RULES.floorY + 8); context.lineTo(x + 24, 444); context.stroke(); }
  context.fillStyle = '#69746b'; context.fillRect(12, 30, 28, 330); context.fillRect(960, 30, 28, 330);
  context.font = '12px monospace'; context.textAlign = 'center';
  for (const door of view.doors) {
    context.fillStyle = '#111d19'; context.fillRect(door.x - 42, 154, 84, 204);
    context.fillStyle = door.open ? '#101a16' : '#4b5146'; context.fillRect(door.x - 32, 170, 64, 184);
    context.strokeStyle = door.near ? '#dec86e' : '#849483'; context.lineWidth = door.near ? 3 : 1;
    context.strokeRect(door.x - 42, 154, 84, 204);
    if (!door.open) {
      context.strokeStyle = '#b49654'; context.beginPath(); context.moveTo(door.x - 28, 206); context.lineTo(door.x + 28, 300);
      context.moveTo(door.x + 28, 206); context.lineTo(door.x - 28, 300); context.stroke();
    }
    context.fillStyle = door.open ? '#badba5' : '#ddba76'; context.fillRect(door.x - 29, 160, 58, 5);
    context.fillText(door.open ? 'OUVERT' : 'SCELLÉ', door.x, 145);
  }
  context.fillStyle = '#516b58'; context.fillRect(470, 288, 60, 66);
  context.fillStyle = view.fragment ? '#adc99f' : '#162b21'; context.fillRect(477, 294, 46, 31);
  context.strokeStyle = view.atConsole ? '#dec86e' : '#92aa8a'; context.lineWidth = view.atConsole ? 3 : 1; context.strokeRect(470, 288, 60, 66);
  context.fillStyle = '#c5d8b6'; context.fillText('CONSOLE', 500, 278);
  const actor = view.player, phase = walking ? actor.distance / 17 : 0, swing = Math.sin(phase) * 7, x = actor.x, foot = actor.y;
  context.fillStyle = '#04090788'; context.fillRect(x - 23, foot - 1, 46, 5);
  context.strokeStyle = '#c4d7bc'; context.lineWidth = 6; context.lineCap = 'round';
  const line = (a, b, c, d) => { context.beginPath(); context.moveTo(a, b); context.lineTo(c, d); context.stroke(); };
  line(x - 5, foot - 25, x - 8 - swing, foot - 3); line(x + 5, foot - 25, x + 8 + swing, foot - 3);
  context.fillStyle = '#c4d7bc'; context.fillRect(x - 10, foot - 49, 20, 28);
  line(x - 11, foot - 44, x - 15 + swing * .4, foot - 24); line(x + 11, foot - 44, x + 15 - swing * .4, foot - 24);
  context.fillStyle = '#b6c6ac'; context.fillRect(x - 8, foot - 66, 16, 15);
  context.fillStyle = '#203e34'; context.fillRect(x + (actor.facing > 0 ? -1 : -8), foot - 63, 9, 5);
  context.fillStyle = '#e5d67d'; context.fillRect(x - 3, foot - 41, 6, 9);
  context.textAlign = 'left'; context.font = '14px monospace'; context.fillStyle = '#d1dbc8';
  context.fillText(`CANAL ${String(view.index).padStart(2, '0')} / ${view.total}`, camera + 18, 25);
  context.textAlign = 'right'; context.fillText(`${view.collected} FRAGMENTS`, camera + visible - 18, 25);
  context.restore(); return true;
}

/** No storage or campaign callback is invoked directly. The owner host must
 * synchronously confirm onAction(kind,id), and its getMap() must then expose
 * the committed map. A refused transaction leaves the operator in the old room.
 */
export function createXenoTrialsArchiveWalkRuntimeV237(container, options = {}) {
  const q = name => container?.querySelector?.(`[data-xt-archive-walk-${name}]`);
  const canvas = q('canvas'), context = canvas?.getContext?.('2d');
  if (!container || !canvas || !context || typeof options.getMap !== 'function' || typeof options.getProfile !== 'function'
    || typeof options.getOwnerId !== 'function') return null;
  const host = options.host || container.ownerDocument?.defaultView || globalThis;
  const doc = container.ownerDocument || host.document;
  const request = options.requestFrame || host.requestAnimationFrame?.bind(host);
  const cancel = options.cancelFrame || host.cancelAnimationFrame?.bind(host);
  if (typeof request !== 'function' || typeof cancel !== 'function') return null;
  const ownerId = options.getOwnerId();
  let state = createXenoTrialsArchiveWalkV237(options.getMap(), options.getProfile(), { ownerId });
  if (!state) return null;
  let stopped = false, started = false, paused = false, frameId = null, previous = null, readerKey = '', notice = '';
  const held = new Set(), pointers = new Map(), listeners = [];
  const validOwner = () => !stopped && options.getOwnerId() === ownerId && options.canAct?.() !== false;
  const available = () => doc?.hidden !== true && doc?.hasFocus?.() !== false;
  const listen = (node, type, fn, settings) => { node?.addEventListener?.(type, fn, settings); listeners.push(() => node?.removeEventListener?.(type, fn, settings)); };
  const controls = () => ({ left: held.has('left') || [...pointers.values()].includes('left'),
    right: held.has('right') || [...pointers.values()].includes('right'), interact: held.has('interact') });
  function release() { held.clear(); pointers.clear(); if (state) state = { ...state, accumulator: 0, interactHeld: false }; previous = null; }
  function view() { return state ? getXenoTrialsArchiveWalkViewV237(state, options.getMap(), options.getProfile(), { ownerId }) : null; }
  function render() {
    const current = view(); if (!current) return false;
    const cssWidth = canvas.getBoundingClientRect?.().width || canvas.clientWidth || 1000;
    const visibleWidth = Math.max(480, Math.min(1000, cssWidth)), width = 1000;
    const height = Math.round(width / visibleWidth * RULES.height);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const input = controls();
    drawXenoTrialsArchiveWalkV237(context, current, { width, visibleWidth,
      walking: !paused && input.left !== input.right });
    // Optional original-MIRE presentation layers receive detached geometry;
    // the ordinary V237 path has no hook and keeps its existing rendering.
    options.onDraw?.(context, copy(current), { width, visibleWidth });
    q('room').textContent = `${current.sector} / ${current.label} · CANAL ${current.index} / ${current.total}`;
    q('interact').textContent = current.interaction?.label || 'APPROCHEZ D’UNE PORTE OU DE LA CONSOLE';
    q('interact').disabled = paused || !validOwner() || current.evaluationInProgress;
    q('left').disabled = q('right').disabled = !validOwner() || paused;
    q('pause').textContent = paused ? 'REPRENDRE LE PARCOURS' : 'PAUSE';
    q('status').textContent = paused ? 'PARCOURS EN PAUSE · REPRENEZ POUR MARCHER.' : notice
      || (current.interaction ? `${current.interaction.label} · E / ENTRÉE` : 'Marchez jusqu’à une porte ou à la console centrale.');
    const key = JSON.stringify([current.nodeId, current.collected, current.fragment, current.evidence, current.doors.map(door => [door.id, door.open])]);
    if (key !== readerKey) {
      readerKey = key;
      q('reader').innerHTML = `<p>${html(current.clue)}</p>${current.fragment
        ? `<h3>${html(current.fragment.label)}</h3><p>${html(current.fragment.text)}</p><p>Note originale MIRE / Tantalus.</p>`
        : `<p>${html(current.evidence?.hint || '')}</p><button type="button" class="button" data-xt-archive-walk-evidence>CONSULTER L’ÉPREUVE REQUISE</button>`}<ul>${current.doors.map(door => `<li>${html(door.label)} · ${door.open ? 'liaison ouverte' : 'liaison scellée'}</li>`).join('')}</ul>`;
    }
    options.onState?.({ ...copy(state), paused, view: current }); return true;
  }
  function sync() {
    if (!validOwner()) { stop(); return false; }
    state = syncXenoTrialsArchiveWalkV237(state, options.getMap(), options.getProfile(), { ownerId });
    if (!state) { stop(); return false; }
    return render();
  }
  function advance(dt, input) {
    if (!validOwner() || paused || !available()) return false;
    let next, intercepted = null;
    // Resolve optional local interactions at the physically moved point, only
    // on a fresh edge. A handled edge cannot fall through to a claim or repeat
    // while the real key remains held. Ordinary input uses the unchanged step.
    if (typeof options.onInteract === 'function' && input.interact === true && !state.interactHeld) {
      const moved = stepXenoTrialsArchiveWalkV237(state, dt, { ...input, interact: false }, options.getMap(), options.getProfile(), { ownerId });
      const current = moved.state && getXenoTrialsArchiveWalkViewV237(moved.state, options.getMap(), options.getProfile(), { ownerId });
      if (current && !current.evaluationInProgress) {
        try { intercepted = options.onInteract({ state: copy(moved.state), view: copy(current) }); }
        catch { intercepted = { handled: true, notice: 'Interaction interrompue. Relâchez puis réessayez.' }; }
      }
      if (!validOwner()) { stop(); return false; }
      if (intercepted?.handled === true) {
        next = { state: { ...moved.state, interactHeld: true }, action: null, reason: null };
        notice = typeof intercepted.notice === 'string' ? intercepted.notice.slice(0, 240) : '';
      }
    }
    next ||= stepXenoTrialsArchiveWalkV237(state, dt, input, options.getMap(), options.getProfile(), { ownerId });
    if (!next.state) { stop(); return false; }
    if (next.action) {
      let accepted = false;
      try { accepted = options.onAction?.(next.action.kind, next.action.id) === true; } catch { accepted = false; }
      if (stopped || !validOwner()) { stop(); return false; }
      const map = options.getMap(), expectedId = next.action.kind === 'select' ? next.action.id : next.action.fromId;
      const confirmed = accepted && map?.selectedId === expectedId
        && (next.action.kind !== 'claim' || map?.claims?.includes(next.action.id));
      state = confirmed ? next.state : next.action.rejectedState;
      notice = confirmed ? next.action.kind === 'select' ? 'LIAISON FRANCHIE · ARRIVÉE DÉGAGÉE.' : 'FRAGMENT CONSERVÉ.' : reasons['host-refused'];
    } else { state = next.state; if (next.reason) notice = reasons[next.reason] || 'Parcours indisponible.'; else if (!intercepted?.handled && (input.left || input.right)) notice = ''; }
    return render();
  }
  function interact() {
    if (!validOwner() || paused) return false;
    // Button activation is one complete physical press, not a held auto-claim.
    state.interactHeld = false; const accepted = advance(0, { ...controls(), interact: true });
    if (state) state.interactHeld = false;
    return accepted;
  }
  function frame(time) {
    frameId = null;
    if (!validOwner()) { stop(); return; }
    if (!available()) { pause(); return; }
    const dt = previous === null ? 0 : Math.max(0, Math.min(.1, (time - previous) / 1000)); previous = time;
    if (!paused) advance(dt, controls());
    if (!stopped && !paused) frameId = request(frame);
  }
  function pause() {
    if (stopped || paused) return false;
    paused = true; release(); if (frameId !== null) cancel(frameId); frameId = null; render(); return true;
  }
  function resume() {
    if (!validOwner()) { stop(); return false; }
    if (!available() || !paused) return false;
    paused = false; release(); render(); if (frameId === null) frameId = request(frame); return true;
  }
  function stop() {
    if (stopped) return;
    stopped = true; release(); if (frameId !== null) cancel(frameId); frameId = null;
    for (const remove of listeners.splice(0)) remove();
  }
  function start() {
    if (started || stopped || !validOwner()) return false;
    started = true;
    const action = code => ['ArrowLeft', 'KeyQ', 'KeyA'].includes(code) ? 'left'
      : ['ArrowRight', 'KeyD'].includes(code) ? 'right' : ['KeyE', 'Enter'].includes(code) ? 'interact' : null;
    listen(container, 'keydown', event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || !validOwner()) return;
      const tag = String(event.target?.tagName || '').toLowerCase();
      if (['input', 'select', 'textarea'].includes(tag) || event.target?.isContentEditable) return;
      if (event.code === 'Escape') { event.preventDefault?.(); if (!event.repeat) { release(); options.onExit?.(); } return; }
      const command = action(event.code);
      if (!command || paused || command === 'interact' && tag === 'button' && event.code === 'Enter') return;
      event.preventDefault?.();
      if (!event.repeat && !held.has(command)) {
        held.add(command);
        // A quick physical press may start and end between two RAF callbacks.
        // Admit its edge immediately, then retain the gate until its real keyup.
        if (command === 'interact') advance(0, controls());
      }
    });
    listen(container, 'keyup', event => { const command = action(event.code); if (command) { held.delete(command); if (command === 'interact' && state) state.interactHeld = false; } });
    listen(container, 'focusout', event => { if (!container.contains?.(event.relatedTarget)) pause(); });
    listen(container, 'click', event => {
      if (!validOwner()) return;
      const move = event.target.closest?.('[data-xt-archive-walk-left]') ? 'left'
        : event.target.closest?.('[data-xt-archive-walk-right]') ? 'right' : null;
      // Keyboard/assistive activation gets a short ordinary walk. Pointer
      // holds already move through RAF and must not receive an extra stride.
      if (move && event.detail === 0) { advance(.125, { [move]: true }); return; }
      if (event.target.closest?.('[data-xt-archive-walk-back]')) { release(); options.onExit?.(); return; }
      if (event.target.closest?.('[data-xt-archive-walk-interact]')) { interact(); return; }
      if (event.target.closest?.('[data-xt-archive-walk-pause]')) { paused ? resume() : pause(); return; }
      if (event.target.closest?.('[data-xt-archive-walk-evidence]')) {
        const activity = view()?.evidence?.activity; if (activity) { release(); options.onEvidence?.(copy(activity)); }
      }
    });
    listen(container, 'pointerdown', event => {
      if (!validOwner() || paused || event.button !== undefined && event.button !== 0) return;
      const side = event.target.closest?.('[data-xt-archive-walk-left]') ? 'left'
        : event.target.closest?.('[data-xt-archive-walk-right]') ? 'right' : null;
      if (!side) return;
      event.preventDefault?.(); pointers.set(event.pointerId, side);
      try { event.target.setPointerCapture?.(event.pointerId); } catch {}
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(container, type, event => { pointers.delete(event.pointerId); });
    listen(host, 'blur', pause); listen(host, 'pagehide', pause); listen(host, 'resize', render);
    listen(doc, 'visibilitychange', () => { if (doc.hidden) pause(); });
    if (!available()) paused = true;
    render();
    if (!paused) frameId = request(frame);
    if (available()) canvas.focus?.({ preventScroll: true }); return true;
  }
  return Object.freeze({ start, stop, pause, resume, sync,
    getState() { return { ...copy(state), paused, stopped, view: view() }; } });
}
