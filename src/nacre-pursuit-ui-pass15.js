import { MANTA_ART_V188, preloadMantaArtV188, drawMantaArtV188 } from './manta-art-v188.js';
import { divePositionPass15, diveStepPass15, trenchPass15, SPAN_PASS15 } from './nacre-pursuit-pass15.js';
import { divePatchPass15, pursuitLockPass15 } from './fronts-pass15.js';

const images = new Map();
const width = 960, height = 432;
const clamp = n => Math.min(392, Math.max(40, Math.round(n)));
const amber = '#ffd47d', ice = '#96f7e5';
const hash = seed => Math.abs(Math.sin(seed * 48.377) * 37452.773) % 1;

function draw(canvas, pos, body, target, moving, t) {
  const ctx = canvas.getContext('2d');
  const shade = [['#15546b', '#041423'], ['#344941', '#050f19'], ['#266379', '#091431']][Math.floor(pos.index / 5)];
  const camera = body.x - 186, gate = (pos.index + 1) * SPAN_PASS15 - camera;
  const box = (x, y, w, h, paint) => { ctx.fillStyle = paint; ctx.fillRect(x, y, w, h); };
  const path = (pts, color, thickness = 0) => {
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (const p of pts.slice(1)) ctx.lineTo(...p);
    if (thickness) { ctx.strokeStyle = color; ctx.lineWidth = thickness; ctx.stroke(); }
    else { ctx.closePath(); ctx.fillStyle = color; ctx.fill(); }
  };
  const ring = (x, y, radius, color, lineWidth, from = 0, to = Math.PI * 2) => {
    ctx.beginPath(); ctx.arc(x, y, radius, from, to);
    ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.stroke();
  };
  const beam = ctx.createLinearGradient(0, 0, 0, height);
  beam.addColorStop(0, shade[0]); beam.addColorStop(1, shade[1]);
  box(0, 0, width, height, beam);
  for (let n = 0; n < 10; n++) {
    const x = (n * 297 - body.x * .13 + 2400) % 1300;
    path([[x, 0], [x + 65, 0], [x - 122, 432], [x - 260, 432]], '#a0e4ef09');
  }
  // Distant basalt pinnacles and reflected glints move at different speeds.
  for (let n = 0; n < 22; n++) {
    const x = (n * 92 - body.x * .28 + 2400) % 1210 - 135, y = 92 + hash(n) * 183;
    path([[x - 45, 432], [x + 2, y], [x + 28, y - 20], [x + 72, 432]], '#03131d46');
    path([[x + 2, y], [x + 28, y - 20], [x + 29, 432]], '#6ca2a51c');
  }
  for (let i = 0; i < 105; i++) {
    const x = (hash(i + 30) * 969 - body.x * .63 + 4845) % 969;
    box(x, hash(i) * 431, 1 + hash(i * 17) * 2, 2, '#bdfff788');
  }
  // Match the navigable edges to the simulation, including during a turn.
  for (const top of [false, true]) {
    const sign = top ? -1 : 1, edge = top ? -8 : 440;
    const outline = [];
    for (let x = -8; x <= width + 12; x += 7) {
      const rock = trenchPass15(camera + x);
      outline.push([x, top ? rock.top : rock.bottom]);
    }
    path([[-8, edge], ...outline, [width + 12, edge]], '#050f19');
    for (let i = 0; i < outline.length - 1; i++) {
      const [x, y] = outline[i], [end, level] = outline[i + 1];
      const band = 11 + 5 * Math.cos((camera + x) / 33);
      path([[x, y], [end, level], [end + 10, level + sign * band], [x + 10, y + sign * band]], '#1f474c');
      path([[x + 10, y + sign * band], [end + 10, level + sign * band], [x + 29, y + sign * 62]], '#122c39');
    }
    path(outline, '#59969a', 2);
    for (let k = Math.floor(camera / 57); k <= Math.ceil((camera + 960) / 57); k++) {
      const x = k * 57 - camera, rock = trenchPass15(k * 57);
      const y = (top ? rock.top : rock.bottom) + sign * 11;
      for (let i = 0; i < 4; i++) {
        const len = 12 + 38 * hash(k * 101 + i);
        path([[x, y], [x + i * 7 - 8, y + sign * len], [x + 9, y]], i % 2 ? '#29505b' : '#0a2632');
      }
      if (hash(k) > .58) box(x + 4, y - 2, 7, 3, '#7ee4b5');
    }
  }
  // Sonar gate and guide cable, with a floating reference for the pilot.
  const y = pos.gate;
  if (!pos.done) {
    const bounds = trenchPass15(camera + gate);
    path([[gate, bounds.top], [gate, y - pos.radius]], '#79babe', 3);
    path([[gate, y + pos.radius], [gate, bounds.bottom]], '#79babe', 3);
    for (const side of [-1, 1]) {
      const cy = y + side * (pos.radius + 4);
      box(gate - 20, cy - 5, 40, 10, '#183842'); box(gate - 15, cy - 2, 30, 4, ice);
      box(gate - 4, cy - 6, 8, 12, ice);
    }
    for (let k = 0; k < 3; k++) ring(gate, y, 13 + k * 13, ice + (k ? '50' : 'b0'), 2);
    ring(gate, y, 3, ice, 4);
    if (!moving) {
      ctx.setLineDash([6, 8]); path([[44, target], [gate + 24, target]], amber, 1.8); ctx.setLineDash([]);
      path([[34, target], [16, target - 8], [16, target + 8]], amber);
      ring(gate, target, 9, amber, 2);
    }
  }
  ctx.save(); ctx.translate(186, body.y); ctx.rotate(body.pitch);
  const lights = ctx.createLinearGradient(42, 0, 365, 0);
  lights.addColorStop(0, '#c8fafd63'); lights.addColorStop(1, '#c8fafd00');
  path([[41, 3], [367, -56], [368, 67]], lights);
  for (let n = 0; n < 12; n++) {
    const q = (n * 23 + body.x * .45) % 131;
    ring(-56 - q, Math.sin(q + n) * 9 - q * .11, 1 + hash(n) * 2, '#95dedf80', 1);
  }
  const ready = drawMantaArtV188(ctx, images, { x: -58, y: -28, w: 116, h: 56, active: true });
  if (!ready) ring(0, 0, 17, ice, 2);
  ctx.restore();
  canvas.dataset.hull = ready ? 'manta-6' : 'sonar';
  for (let i = 0; i < 15; i++) {
    const x = 19 + i * 24;
    box(x, 20, 19, 6, pos.done || pos.index > i ? ice : pos.index === i ? amber : '#38565e');
  }
  if (!pos.done) {
    box(744, 16, 200, 46, '#021019d9');
    ctx.fillStyle = ice; ctx.font = 'bold 21px monospace'; ctx.textAlign = 'center';
    ctx.fillText(t('Porte ', 'Gate ') + (pos.index + 1) + ' / 15', 844, 46);
  }
}

export function openPursuitPass15(options, trigger) {
  const { getSave, owner, canAct, commit, music, restore, refresh, make, button, t, lang } = options;
  const timeline = owner();
  if (!canAct(timeline) || pursuitLockPass15(getSave()) || document.querySelector('dialog[open]')) return;
  const modal = make('dialog', '', 'width:min(970px,95vw);max-width:95vw;max-height:94dvh;padding:clamp(12px,2vw,24px);' +
    'background:#051821;color:#d7eae9;border:1px solid #5c9fa3;border-radius:8px;overflow:auto;overscroll-behavior:contain;' +
    'box-shadow:0 0 0 100vmax #000b,0 18px 90px #000c;font:inherit;line-height:1.42;box-sizing:border-box');
  modal.dataset.frontPass13 = 'nacre-pilot';
  modal.setAttribute('aria-labelledby', 'nacre-stage-pass15');
  const header = make('header', '', 'display:flex;align-items:center;justify-content:space-between;gap:10px');
  const title = make('h2', '', 'font:700 clamp(16px,2vw,22px) monospace;color:#b3edd8;margin:0');
  title.id = 'nacre-stage-pass15';
  const close = button(t('Fermer', 'Close'), () => modal.close());
  close.style.flexShrink = '0';
  header.append(title, close);
  const text = make('p', '', 'margin:8px 0 10px;line-height:1.4');
  const canvas = make('canvas', '', 'display:block;width:100%;height:auto;touch-action:none;cursor:crosshair;border-radius:4px');
  canvas.width = width; canvas.height = height;
  canvas.setAttribute('aria-hidden', 'true');
  const readings = make('div', '', 'display:flex;flex-wrap:wrap;gap:6px 20px;color:#a9e3df;font:600 15px/1.5 monospace;margin:10px 0 6px');
  const controls = make('div', '', 'display:flex;align-items:center;gap:10px;flex-wrap:wrap');
  const label = make('label', '', 'display:flex;flex:auto;gap:10px;align-items:center;flex-wrap:wrap');
  const setpoint = make('span', '', 'font:600 14px monospace;color:#ffda9f');
  const slider = make('input', '', 'flex:1 1 145px;max-width:100%;min-width:120px;min-height:44px;accent-color:#ffd47d');
  slider.type = 'range'; slider.min = '40'; slider.max = '392'; slider.step = '1';
  slider.setAttribute('aria-label', t('Profondeur de consigne', 'Target depth'));
  label.append(setpoint, slider);
  const engage = button('', launch);
  engage.dataset.nacreGo = '';
  const help = make('small', t('Touchez l’eau ou utilisez les flèches. Réglez la profondeur pour que la dérive vous amène dans l’anneau. Espace pour partir.',
    'Touch the water or use the arrows. Set your depth so the drift carries you through the ring. Press Space to depart.'), 'display:block;color:#9cbdcb;margin-top:8px');
  const message = make('p', '', 'margin:5px 0;color:#ffd491');
  message.setAttribute('role', 'status');
  controls.append(label, engage);
  modal.append(header, text, canvas, readings, controls, help, message);

  let log = [], pos, trim = 216, moving = false, raf = null, lastScore = '';
  const valid = () => modal.open && canAct(timeline);
  const paint = (body = pos) => draw(canvas, pos, body, trim, moving, t);
  function update(value) {
    if (moving || pos.done) return;
    trim = clamp(value); slider.value = String(trim);
    setpoint.textContent = t('Consigne ', 'Target ') + trim + ' m';
    paint();
  }
  function show() {
    log = getSave().frontsPass15.dive.slice();
    pos = divePositionPass15(log);
    modal.dataset.mission = pos.stage.id;
    modal.dataset.crossings = String(log.length);
    title.textContent = 'NACRE-7  /  ' + (pos.done ? t('Retour au pont', 'Back on deck') : t(...pos.stage.title));
    text.textContent = pos.done ? t('Le câble ressort dans le jour. Navarre transmet les quinze relevés à la flottille.',
      'The cable emerges into daylight. Navarre sends all fifteen readings to the fleet.') : t(...pos.stage.briefing);
    label.style.display = pos.done ? 'none' : 'flex';
    help.style.display = pos.done ? 'none' : 'block';
    readings.replaceChildren();
    const field = (key, value) => readings.append(make('span', key + value));
    if (pos.done) field('15 / 15 · ', t('Premier retour uniquement · quarantaine +4 au maximum', 'First return only · up to +4 quarantine'));
    else {
      field(t('Profondeur ', 'Depth '), pos.y + ' m');
      field(t('Porte ', 'Gate '), pos.gate + ' ±' + pos.radius + ' m');
      field(t('Dérive ', 'Drift '), (pos.drift > 0 ? '+' : '') + pos.drift + ' m');
      slider.dataset.gate = String(pos.gate);
      slider.dataset.drift = String(pos.drift);
    }
    engage.textContent = pos.done ? t('Replonger', 'Dive again') : t('Franchir la porte', 'Cross the gate');
    if (lastScore !== pos.stage.score) { music(pos.stage.score); lastScore = pos.stage.score; }
    if (pos.done) paint(); else update(pos.y);
  }
  function resume() {
    moving = false; slider.disabled = false; engage.disabled = false; raf = null;
  }
  function saveOrder(order) {
    const patch = divePatchPass15(getSave(), order, log);
    if (!patch || !commit(patch)) {
      message.textContent = t('Échec de sauvegarde. La dernière porte validée reste le point de reprise.',
        'Save failed. The last accepted gate remains your checkpoint.');
      paint(); return;
    }
    message.textContent = order === 'again' ? '' : t('Passage enregistré.', 'Crossing saved.');
    show();
  }
  function launch() {
    if (!valid() || moving) return;
    if (pos.done) { saveOrder('again'); return; }
    const trip = diveStepPass15(log, trim);
    if (!trip) return;
    moving = true; engage.disabled = true; slider.disabled = true;
    message.textContent = t('Traversée en cours…', 'Crossing…');
    const brief = getSave().settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let started;
    function frame(now) {
      if (!valid()) { resume(); return; }
      started ??= now;
      const k = Math.min(trip.frames.length - 1, Math.floor((now - started) * (brief ? .48 : .061)));
      paint(trip.frames[k]);
      if (k < trip.frames.length - 1) { raf = requestAnimationFrame(frame); return; }
      resume();
      if (!trip.success) {
        message.textContent = trip.hit ? t('Contact avec la paroi. Rectifiez la profondeur.', 'Rock contact. Adjust your depth.')
          : t('Porte manquée. Compensez la dérive et réessayez.', 'Missed the gate. Compensate for drift and retry.');
        paint();
      } else saveOrder(trim);
    }
    raf = requestAnimationFrame(frame);
  }
  slider.addEventListener('input', () => update(+slider.value));
  canvas.addEventListener('pointerdown', event => {
    const bounds = canvas.getBoundingClientRect();
    update((event.clientY - bounds.top) * height / bounds.height);
  });
  modal.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault(); update(trim + (event.key === 'ArrowDown' ? 1 : -1) * (event.shiftKey ? 1 : 5));
    } else if (event.key === ' ' && event.target !== close) {
      event.preventDefault(); if (!event.repeat) launch();
    }
  });
  modal.addEventListener('close', () => {
    if (raf !== null) cancelAnimationFrame(raf);
    modal.remove();
    if (!canAct(timeline)) return;
    restore(); refresh();
    (document.querySelector('[data-nacre-open]') || trigger)?.focus({ preventScroll: true });
  }, { once: true });
  document.body.append(modal);
  modal.showModal();
  show();
  preloadMantaArtV188(images);
  const art = images.get(MANTA_ART_V188.imageKey);
  if (art?.complete) paint();
  else art?.addEventListener('load', () => { if (valid() && !moving) paint(); }, { once: true });
}
