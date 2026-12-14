import { atWreckPass17, landWrecksPass17, normalizeWrecksPass17 } from './nacre-wrecks-pass17.js';
import { createProbePass17, ART_PASS17 } from './nacre-wrecks-ui-pass17.js';
import { drawMantaArtV188, MANTA_ART_V188, preloadMantaArtV188 } from './manta-art-v188.js';
import { FIELD_PASS16 as field, SITES_PASS16 as sites, REEFS_PASS16, CURRENTS_PASS16, canReturnPass16,
  depthLockPass16, depthPatchPass16, hasSitePass16, newRunPass16, normalizeDepthsPass16,
  lostPass16, steerPass16 } from './nacre-depths-pass16.js';

export const ART_PASS16 = {
  water: '/assets/abyss/pass16/nacre-depths.png',
  trawler: '/assets/abyss/pass16/nacre-trawler.png'
};
const [W, H] = field.viewport, lime = '#b6f6d0', amber = '#ffcf75';
const images = new Map();
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const siteIds = Object.keys(sites);
const markers = { dock: 'P', west: 'A', east: 'B', beacon: '◆', charge: '+' };
const rand = n => Math.abs(Math.sin(n * 91.8) * 25321) % 1;
function preload() {
  preloadMantaArtV188(images);
  for (const [k, path] of Object.entries({ ...ART_PASS16, east: ART_PASS17.east })) {
    const old = images.get(k);
    if (old && (!old.complete || old.naturalWidth)) continue;
    const image = new Image();
    image.decoding = 'async'; image.src = path; images.set(k, image);
  }
}
const loaded = k => images.get(k)?.complete && images.get(k)?.naturalWidth;
export function cameraPass16(run) {
  return { x: clamp(run.x - W / 2, 0, field.width - W), y: clamp(run.y - H / 2, 0, field.height - H) };
}

// The plane in the back is a source painting. Every gameplay object is
// projected separately. Rocks on the small chart use the same body centres.
function paint(canvas, run, target, calm) {
  const c = canvas.getContext('2d'), cam = cameraPass16(run);
  const clock = calm ? 0 : run.ticks;
  const box = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const circle = (x, y, r, color, width = 0, end = Math.PI * 2) => {
    c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + end);
    if (width) { c.lineWidth = width; c.strokeStyle = color; c.stroke(); }
    else { c.fillStyle = color; c.fill(); }
  };
  const line = (points, color, width = 1) => {
    c.beginPath(); c.moveTo(...points[0]);
    for (const xy of points.slice(1)) c.lineTo(...xy);
    if (width) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
    else { c.closePath(); c.fillStyle = color; c.fill(); }
  };
  const text = (word, x, y, color, px) => {
    c.font = 'bold ' + px + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = color; c.fillText(word, x, y);
  };
  const water = images.get('water');
  box(0, 0, W, H, '#083d47');
  if (loaded('water')) {
    const scale = 1180 / water.naturalWidth;
    c.drawImage(water, -cam.x * .20, -cam.y * .25, 1180, water.naturalHeight * scale);
  }
  box(0, 0, W, H, 'rgba(0,16,29,' + (.18 + .39 * run.y / field.height) + ')');
  c.save(); c.translate(-cam.x, -cam.y);
  // Dock pylons, cable and marker lights.
  for (const x of [82, 186, 258]) {
    box(x, 0, 16, 153, '#06171ddd'); box(x + 2, 0, 3, 153, '#638486');
    for (let i = 0; i < 5; i++) box(x - 3, 6 + i * 28, 22, 4, '#223b44');
  }
  box(55, 134, 246, 29, '#10282e');
  box(58, 136, 240, 3, '#749792');
  for (let i = 0; i < 12; i++) box(66 + 20 * i, 152, 10, 5, i % 2 ? amber : '#9e6e3b');
  for (const flow of CURRENTS_PASS16) {
    if (Math.abs(flow.x - run.x) > 1180 || Math.abs(flow.y - run.y) > 670) continue;
    c.save(); c.translate(flow.x, flow.y); c.rotate(Math.atan2(flow.v, flow.u));
    const size = Math.max(flow.rx, flow.ry);
    for (let j = 0; j < 4; j++) {
      const x = ((clock * .6 + j * size * .45) % (1.8 * size)) - size * .9;
      line([[x - 12, -9], [x, 0], [x - 12, 9]], '#6fced75a', 3);
      line([[x - 23, 0], [x - 4, 0]], '#a3edf27a', 2);
    }
    c.restore();
  }
  for (const [i, [x, y, rx, ry]] of REEFS_PASS16.entries()) {
    if (x + rx < cam.x || x - rx > cam.x + W || y + ry < cam.y || y - ry > cam.y + H) continue;
    c.save(); c.translate(x, y);
    const gradient = c.createLinearGradient(0, -ry, 0, ry);
    gradient.addColorStop(0, '#28525d'); gradient.addColorStop(.34, '#0b2631'); gradient.addColorStop(1, '#03131c');
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = gradient; c.fill(); c.lineWidth = 3; c.strokeStyle = '#55949a'; c.stroke();
    c.clip();
    for (let j = 0; j < 18; j++) {
      const px = rx * (j / 8 - 1.1);
      const gy = -ry + rand(j * 17 + i) * ry;
      line([[px - 32, ry], [px + 23, gy], [px + 48, gy - 13], [px + 36, ry]], '#010b166e', 0);
      line([[px - 32, ry], [px + 23, gy], [px + 48, gy - 13]], '#92c0b91b', 2);
    }
    for (let j = 0; j < 33; j++) {
      const angle = (j * .093 + Math.PI);
      box(Math.cos(angle) * rx * .93, Math.sin(angle) * ry * .92, 3 + rand(i + j) * 5, 3, j % 3 ? '#568d8f' : '#8de0ba');
    }
    c.restore();
  }
  {
    for (const key of ['west', 'east']) {
      const sprite = key === 'east' && loaded('east') ? 'east' : 'trawler';
      if (!loaded(sprite)) continue;
      const { x, y } = sites[key];
      c.save(); c.translate(x, y + 83);
      c.rotate(key === 'west' ? -.11 : .15);
      if (key === 'east' && sprite === 'trawler') c.scale(-1, 1);
      c.globalAlpha = .93; c.drawImage(images.get(sprite), -168, -56, 336, 112);
      c.restore();
    }
  }
  if (loaded('east') && canvas.dataset.secondBoat !== 'ready') canvas.dataset.secondBoat = 'ready';
  for (const id of ['charge', 'beacon']) {
    const { x, y } = sites[id];
    box(x - 4, y + 26, 8, 168, '#243e48');
    box(x - 16, y + 57, 32, 55, '#223c40'); box(x - 13, y + 57, 5, 55, '#739696');
    for (let i = 0; i < 4; i++) box(x - 7, y + 65 + i * 10, 19, 4, id === 'charge' ? lime : amber);
  }
  for (let i = 0; i < 85; i++) {
    const x = (rand(i) * field.width + clock * .27) % field.width;
    const y = (rand(i + 14) * field.height + 4 * field.height - clock * .082) % field.height;
    circle(x, y, 1 + rand(i) * 1.6, '#c2efe680');
  }
  for (const [id, site] of Object.entries(sites)) {
    const done = hasSitePass16(run, id), main = hasSitePass16(run, 'beacon') ? id === 'dock' : id === 'beacon';
    const color = done ? '#6abcac' : main ? amber : lime;
    if (main || run.holding === id) circle(site.x, site.y, 67 + Math.sin(clock / 14) * 5, color + '6e', 2);
    circle(site.x, site.y, 20, '#071a24dd'); circle(site.x, site.y, 20, color, 2);
    text(done ? '✓' : markers[id], site.x, site.y + 1, color, 25);
    if (run.holding === id) circle(site.x, site.y, 65, '#ffffff', 5, Math.PI * 2 * run.dwell / 40);
  }
  if (target) {
    c.setLineDash([6, 10]); line([[run.x, run.y], [target.x, target.y]], '#ffda83a0', 2); c.setLineDash([]);
    circle(target.x, target.y, 12, amber, 2); circle(target.x, target.y, 3, amber);
  }
  c.save(); c.translate(run.x, run.y);
  c.rotate(Math.atan2(run.vy * .34, 230) * run.facing);
  c.scale(run.facing, 1);
  const light = c.createLinearGradient(46, 0, 276, 0);
  light.addColorStop(0, '#e2ffff66'); light.addColorStop(1, '#e1ffff00');
  line([[41, 5], [275, -59], [275, 73]], light, 0);
  for (let j = 0; j < 11; j++) {
    const shift = (clock * 1.6 + j * 15) % 115;
    circle(-52 - shift, Math.cos(j + clock * .05) * 8 - shift * .2, 1 + rand(j) * 2, '#e2ffff9f', 1);
  }
  const ready = drawMantaArtV188(c, images, { x: -56, y: -27, w: 112, h: 54, active: true });
  if (!ready) circle(0, 0, 18, lime, 3);
  c.restore();
  if (run.immunity) circle(run.x, run.y, 59, '#ff9989', 3);
  c.restore();
  // Compact chart at the upper right. Kept outside the centre of the
  // viewport so steering near an edge remains possible.
  const sx = W - 218, sy = 16, unit = .099;
  box(sx - 6, sy - 5, 212, 121, '#061823e6');
  for (const [x, y, rx, ry] of REEFS_PASS16) {
    c.beginPath(); c.ellipse(sx + x * unit, sy + y * unit, rx * unit, ry * unit, 0, 0, Math.PI * 2);
    c.fillStyle = '#385963'; c.fill();
  }
  for (const [id, { x, y }] of Object.entries(sites)) {
    if (hasSitePass16(run, id) && !['west', 'east'].includes(id)) continue;
    text(markers[id], sx + x * unit, sy + y * unit, id === 'beacon' ? amber : lime, 17);
  }
  circle(sx + run.x * unit, sy + run.y * unit, 6, '#ffffff', 2);
  box(13, 14, 223, 48, '#021720da');
  text(Math.round(run.y / 2) + ' m   ' + Math.round(Math.hypot(run.vx, run.vy) / 10) + ' m/s', 124, 39, lime, 22);
  if (canvas.dataset.art !== 'ready' && ready && loaded('trawler') && loaded('water')) canvas.dataset.art = 'ready';
}

function openDepths(options, trigger) {
  const { owner, canAct, getSave, commit, music, restore, refresh, make, button, t, lang } = options;
  const timeline = owner();
  if (!canAct(timeline) || depthLockPass16(getSave(), lang) || document.querySelector('dialog[open]')) return;
  const ix = lang === 'en' ? 1 : 0;
  let state = normalizeDepthsPass16(getSave());
  let run = state.run || newRunPass16(), paused = false, stale = false, finished = false;
  let last = null, carry = 0, raf, target, dirty = false, feedback = '', feedbackUntil = 0;
  const keys = new Set(), fingers = new Map(), reduced = getSave().settings?.reducedMotion === true || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const modal = make('dialog', '', 'background:#071b22;border:1px solid #438c92;box-shadow:0 0 0 100vmax #000b;' +
    'font:inherit;color:#def5ed;width:min(998px,96vw);max-width:96vw;max-height:95dvh;padding:clamp(10px,2vw,20px);' +
    'line-height:1.4;box-sizing:border-box;border-radius:8px;overflow:auto;overscroll-behavior:contain');
  modal.dataset.frontPass13 = 'nacre-depths';
  modal.setAttribute('aria-labelledby', 'nacre-depths-caption');
  const top = make('header', '', 'display:flex;align-items:center;gap:8px;flex-wrap:wrap');
  const heading = make('strong', 'NACRE-7  /  ' + t('La fosse', 'The trench'), 'color:#a2e2d8;font:700 clamp(15px,2vw,21px) monospace;flex:1');
  heading.id = 'nacre-depths-caption';
  const pause = button(t('Pause', 'Pause'), toggle);
  pause.dataset.depthPause = '';
  let offerDiscard = false;
  function tryClose() {
    if (!canAct(timeline) || persist()) return true;
    if (offerDiscard) return true;
    offerDiscard = true;
    close.textContent = t('Quitter sans enregistrer', 'Leave without saving');
    return false;
  }
  const close = button(t('Fermer', 'Close'), () => {
    if (tryClose()) modal.close();
  });
  for (const el of [close, pause]) el.style.flexShrink = '0';
  top.append(heading, pause, close);
  const gauges = make('div', '', 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;' +
    'font:600 clamp(12px,1.5vw,15px) monospace;gap:8px 16px;margin:10px 0;color:#a6d5d6');
  const energy = make('span'), hull = make('span'), boxes = make('span');
  gauges.append(energy, hull, boxes);
  const canvas = make('canvas', '', 'width:100%;height:auto;display:block;touch-action:none;cursor:crosshair;border-radius:5px');
  canvas.width = W; canvas.height = H; canvas.tabIndex = -1;
  canvas.setAttribute('aria-label', t('Ponton P, chalutiers A et B, borne +, balise en losange.',
    'Pier P, trawlers A and B, service buoy +, diamond beacon.'));
  const goal = make('p', '', 'font-weight:600;color:#ffdc98;margin:10px 0 6px');
  const message = make('p', '', 'min-height:1.5em;margin:6px 0;line-height:1.42;color:#c8e3dd');
  message.setAttribute('role', 'status');
  const pad = make('div', '', 'display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;touch-action:none;user-select:none');
  const choices = make('div', '', 'display:flex;gap:8px;flex-wrap:wrap');
  const help = make('small', t('Touchez l’eau pour fixer un cap. Flèches ou ZQSD pour piloter. Espace pour freiner. Restez près d’un signal à moins de 6 m/s.',
    'Tap the water to set a course. Steer with arrows or WASD. Hold Space to brake. Stay by a signal below 6 m/s.'), 'display:block;color:#9bbbc3;margin-top:8px');
  const inputMap = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    q: 'left', a: 'left', d: 'right', z: 'up', w: 'up', s: 'down', ' ': 'brake' };
  for (const [key, glyph, label] of [['left','←',t('Gauche','Left')], ['up','↑',t('Monter','Ascend')],
    ['down','↓',t('Descendre','Descend')], ['right','→',t('Droite','Right')], ['brake',t('Frein','Brake'),t('Freiner','Brake')]]) {
    const control = button(glyph, () => {});
    control.dataset.depthSteer = key;
    control.style.cssText += ';font-size:' + (key === 'brake' ? '12px' : '21px') + ';touch-action:none;padding:5px';
    control.setAttribute('aria-label', label);
    control.addEventListener('pointerdown', e => {
      if (paused || finished) return;
      control.setPointerCapture(e.pointerId);
      target = null; fingers.set(e.pointerId, key);
    });
    for (const event of ['pointerup','pointercancel','lostpointercapture']) control.addEventListener(event, e => fingers.delete(e.pointerId));
    pad.append(control);
  }
  const chart = make('section');
  chart.append(gauges, canvas, goal, choices, pad, message, help);
  modal.append(top, chart);
  const active = () => modal.open && canAct(timeline);
  const clear = () => { target = null; keys.clear(); fingers.clear(); };
  const chartTitle = heading.textContent;
  const probe = createProbePass17({
    ...options, host: modal, active, revision: () => state.revision,
    checkpoint: () => !!atWreckPass17(run) && persist(),
    failure: error => { clear(); paused = true; message.textContent = error; pause.textContent = t('Reprendre', 'Resume'); },
    enter: title => {
      clear(); paused = true; chart.hidden = true; pause.hidden = true;
      heading.textContent = title; modal.scrollTop = 0;
    },
    leave: text => {
      chart.hidden = false; heading.textContent = chartTitle; pause.hidden = false;
      pause.textContent = 'Pause'; paused = false; last = null; carry = 0; mode = '';
      feedback = text; feedbackUntil = run.ticks + 220; modal.scrollTop = 0;
      panel(); canvas.focus({ preventScroll: true });
    }
  });
  function persist(decision = 'save') {
    if (finished || decision === 'save' && !dirty) return true;
    if (!canAct(timeline) || stale) return false;
    const patch = ['save', 'retry'].includes(decision)
      ? depthPatchPass16(getSave(), state.revision, run, decision)
      : landWrecksPass17(getSave(), state.revision, probe.state().revision, run, decision);
    if (!patch || !commit(patch)) {
      stale = !patch;
      paused = true; clear();
      message.textContent = t('Sauvegarde impossible. La dernière relève enregistrée est conservée.', 'Could not save. The last accepted checkpoint is intact.');
      pause.textContent = t('Réessayer', 'Retry');
      return false;
    }
    state = normalizeDepthsPass16(getSave());
    dirty = false;
    offerDiscard = false;
    close.textContent = t('Fermer', 'Close');
    return true;
  }
  function checkpoint() {
    clear(); paused = true;
    pause.textContent = t('Reprendre', 'Resume');
    if (persist()) message.textContent = t('Position enregistrée. La batterie est en veille.', 'Position saved. Battery on standby.');
  }
  function toggle() {
    if (lostPass16(run) || finished) return;
    if (!paused) checkpoint();
    else if (!stale && persist()) {
      last = null; paused = false; canvas.focus({ preventScroll: true });
      pause.textContent = t('Pause', 'Pause'); message.textContent = '';
    }
  }
  function land(decision) {
    if (!active() || !canReturnPass16(run)) return;
    const first = !state.report, extra = !state.trawlers && hasSitePass16(run, 'west') && hasSitePass16(run, 'east');
    const records = probe.state();
    const bonus = records.west && records.east && !records.delivered;
    if (!persist(decision)) return;
    clear(); paused = true; finished = true; modal.dataset.depthFinished = decision;
    pause.hidden = true; choices.replaceChildren(); pad.style.display = 'none'; help.style.display = 'none';
    goal.textContent = t('Retour à Sous-Récif', 'Return to Under-Reef');
    message.textContent = (first ? decision === 'fleet'
      ? t('La flottille reprend la passe. Carburant +3, stabilité +5 au maximum.', 'The fleet reopens the pass. Up to +3 fuel, +5 stability.')
      : t('Navarre reconstitue le relevé des profondeurs. Recherche +7 au maximum.', 'Navarre reconstructs the depth survey. Up to +7 research.')
      : t('Le ponton reçoit votre nouveau relevé.', 'The pier receives your latest survey.')) +
      (extra ? t(' Les familles reçoivent les deux journaux. Prime de 140 crédits.', ' The families receive both logs. 140-credit bonus.') : '') +
      (bonus ? t(' Navarre rapproche les deux boîtes noires. Recherche +6 au maximum.',
        'Navarre matches both recorders. Up to +6 research.') : '');
  }
  function addChoice(id, label, go) {
    const item = button(label, go);
    item.dataset.depthChoice = id; item.style.marginBottom = '8px'; choices.append(item);
  }
  let mode = '';
  function panel() {
    if (finished) return;
    const beacon = hasSitePass16(run, 'beacon'), count = Number(hasSitePass16(run, 'west')) + Number(hasSitePass16(run, 'east'));
    const wreck = atWreckPass17(run);
    const next = lostPass16(run) ? 'lost' : canReturnPass16(run) ? 'return' : wreck || 'pilot';
    if (next !== mode) {
      mode = next; choices.replaceChildren();
      pause.hidden = mode === 'lost'; pad.style.display = mode === 'lost' ? 'none' : 'grid';
      if (mode === 'lost') {
        addChoice('retry', t('Repartir du ponton', 'Restart at the pier'), () => {
          if (!active() || !persist() || !persist('retry')) return;
          run = state.run; paused = false; last = null; message.textContent = ''; feedbackUntil = 0;
          pause.textContent = 'Pause'; panel();
        });
      } else if (wreck) {
        const done = probe.state()[wreck];
        addChoice('explore-' + wreck, (done ? t('Revisiter', 'Revisit') : t('Explorer', 'Explore')) +
          ' · ' + sites[wreck].label[ix] + ' [E]', () => probe.launch());
      } else if (mode === 'return') {
        if (state.report) addChoice('return', t('Rendre le rapport', 'File survey'), () => land('return'));
        else {
          addChoice('fleet', t('Flottille · carburant +3, stabilité +5', 'Fleet · fuel +3, stability +5'), () => land('fleet'));
          addChoice('archive', t('Navarre · recherche +7', 'Navarre · research +7'), () => land('archive'));
        }
      }
    }
    energy.textContent = t('Batterie ', 'Battery ') + Math.ceil(run.battery) + '%';
    hull.textContent = t('Coque ', 'Hull ') + run.hull + '%';
    boxes.textContent = t('Journaux ', 'Logs ') + count + '/2';
    energy.style.color = run.battery < 22 ? '#ff9b80' : lime;
    hull.style.color = run.hull < 35 ? '#ff9b80' : lime;
    goal.textContent = mode === 'lost' ? t('La mission est interrompue.', 'Mission interrupted.')
      : mode === 'return' ? t('Au ponton. Choisissez la destination du relevé.', 'At the pier. Choose where to send the survey.')
      : wreck ? probe.state()[wreck] ? t('Boîte noire récupérée. Vous pouvez poursuivre la plongée.', 'Recorder recovered. Continue the dive.')
        : t('Envoyez la sonde chercher la boîte noire.', 'Send the probe to retrieve the recorder.')
      : beacon ? t('Balise à bord. Revenez au ponton P.', 'Beacon aboard. Return to pier P.')
      : t('Récupérez la balise ◆ au fond de la fosse.', 'Recover the beacon ◆ at the bottom of the trench.');
    if (!paused) {
      const note = run.holding ? sites[run.holding].label[ix] + ' · ' + Math.floor(run.dwell * 2.5) + '%'
        : feedbackUntil > run.ticks ? feedback
          : t('A et B · journaux et boîtes noires. La borne + recharge et répare une fois.', 'A and B · logs and recorders. The + buoy recharges and repairs once.');
      if (message.textContent !== note) message.textContent = note;
    }
  }
  function tick() {
    const held = key => keys.has(key) || [...fingers.values()].includes(key);
    const event = steerPass16(run, { x: Number(held('right')) - Number(held('left')),
      y: Number(held('down')) - Number(held('up')), target, brake: held('brake') });
    dirty = true;
    if (event === 'lost') {
      paused = true; clear();
      if (persist()) message.textContent = run.hull ? t('Batterie vide.', 'Battery depleted.') : t('Coque hors service.', 'Hull failure.');
    } else if (event) {
      feedback = event === 'impact' ? t('Contact avec le récif. Freinez avant les arêtes.', 'Reef contact. Brake before the ridges.')
        : event === 'charge' ? t('Réserve restaurée. La borne est vide.', 'Power restored. Buoy depleted.')
          : event === 'beacon' ? t('Signal retrouvé. Le ponton répond.', 'Signal recovered. The pier answers.')
            : sites[event].label[ix] + t(' · Journal récupéré.', ' · Log recovered.');
      feedbackUntil = run.ticks + 165;
      if (event !== 'impact') persist();
    } else if (run.ticks % 480 === 0) persist();
  }
  function frame(now) {
    if (!active()) return;
    if (probe.state().active) { raf = requestAnimationFrame(frame); return; }
    const delta = last === null ? 0 : Math.max(0, Math.min(200, now - last));
    last = now;
    if (!paused) {
      carry += delta * .06;
      while (carry >= 1 && !paused) { tick(); carry--; }
    }
    if (!paused || canvas.dataset.art !== 'ready' || canvas.dataset.tick !== String(run.ticks)) {
      paint(canvas, run, target, reduced);
      panel();
      canvas.dataset.tick = String(run.ticks);
      canvas.dataset.x = String(Math.round(run.x)); canvas.dataset.y = String(Math.round(run.y));
      canvas.dataset.events = run.events.map(e => e.id).join(' ');
    }
    if (!finished) raf = requestAnimationFrame(frame);
  }
  canvas.addEventListener('pointerdown', event => {
    if (paused || finished || !active()) return;
    const box = canvas.getBoundingClientRect(), cam = cameraPass16(run);
    const x = (event.clientX - box.left) * W / box.width, y = (event.clientY - box.top) * H / box.height;
    target = { x: cam.x + x, y: cam.y + y };
  });
  modal.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (probe.key(event, key)) return;
    if (key === 'e' && !event.repeat && atWreckPass17(run) && !finished) { probe.launch(); return; }
    if (key === 'p' && !event.repeat) { toggle(); return; }
    if (!Object.hasOwn(inputMap, key) || paused || finished) return;
    if (key === ' ' && event.target.closest('button') && !event.target.hasAttribute('data-depth-steer')) return;
    event.preventDefault(); target = null; keys.add(inputMap[key]);
  });
  modal.addEventListener('keyup', event => {
    event.stopPropagation(); keys.delete(inputMap[event.key.length === 1 ? event.key.toLowerCase() : event.key]);
  });
  modal.addEventListener('cancel', event => { if (!tryClose()) event.preventDefault(); });
  const suspend = () => { if (active() && !paused && !finished) checkpoint(); };
  const hide = () => { if (document.hidden) suspend(); };
  window.addEventListener('blur', suspend); document.addEventListener('visibilitychange', hide);
  modal.addEventListener('close', () => {
    cancelAnimationFrame(raf); clear(); modal.remove();
    window.removeEventListener('blur', suspend); document.removeEventListener('visibilitychange', hide);
    if (!canAct(timeline)) return;
    restore(); refresh();
    (document.querySelector('[data-depths-open]') || trigger)?.focus({ preventScroll: true });
  }, { once: true });
  document.body.append(modal); modal.showModal(); canvas.focus({ preventScroll: true });
  music('deep'); preload();
  if (lostPass16(run)) paused = true;
  panel(); probe.resume(); raf = requestAnimationFrame(frame);
}

export function mountDepthsPass16(options) {
  const { getSave, panel, button, make, t, lang } = options;
  const s = normalizeDepthsPass16(getSave()), lock = depthLockPass16(getSave(), lang);
  const wrecks = normalizeWrecksPass17(getSave());
  const action = wrecks.active ? t('Reprendre la sonde', 'Resume probe') : s.run ? t('Reprendre', 'Resume') : s.report ? t('Replonger', 'Dive again') : t('Plonger', 'Dive');
  const trigger = button(t('La fosse · Pilotage libre · ', 'The trench · Free dive · ') + action,
    () => openDepths(options, trigger));
  trigger.dataset.depthsOpen = ''; trigger.disabled = Boolean(lock);
  trigger.style.cssText += ';width:100%;margin-top:10px';
  panel.append(trigger);
  if (!lock) {
    const completed = Number(!!wrecks.west) + Number(!!wrecks.east);
    panel.append(make('p', t('Boîtes noires ', 'Recorders ') + completed + '/2 · ' +
      (wrecks.delivered ? t('Archives transmises à Navarre.', 'Archives sent to Navarre.')
        : t('Explorez A et B puis rendez la balise au ponton pour gagner 6 de recherche.',
          'Explore A and B and return the beacon to the pier to earn 6 research.'))));
  }
  if (lock) panel.append(make('p', lock, 'color:#b1c6ba'));
  else if (s.report) panel.append(make('p', (s.report.choice === 'fleet' ? t('Relevé remis à la flottille.', 'Survey sent to the fleet.')
    : t('Relevé confié à Navarre.', 'Survey sent to Navarre.')) +
    (s.trawlers ? t(' Les deux journaux sont à terre.', ' Both logs are ashore.') : t(' Journaux à retrouver.', ' Recover the missing logs.'))));
}
