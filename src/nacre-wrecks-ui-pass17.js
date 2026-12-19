import { normalizeWrecksPass17, replayWreckPass17, WRECKS_PASS17, wreckStepPass17 } from './nacre-wrecks-pass17.js';

export const ART_PASS17 = {
  east: '/assets/abyss/pass17/trawler-east.png',
  wheelhouse: '/assets/abyss/pass17/wheelhouse.png',
  hold: '/assets/abyss/pass17/hold.png'
};
const centre = cell => [cell % 10 * 96 + 48, Math.floor(cell / 10) * 96 + 48];
const directions = { ArrowUp: 'U', ArrowDown: 'D', ArrowRight: 'R', ArrowLeft: 'L',
  w: 'U', z: 'U', s: 'D', a: 'L', q: 'L', d: 'R', r: 'reel', Backspace: 'reel' };

function draw(canvas, board, image) {
  const c = canvas.getContext('2d');
  const box = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const line = (points, color, stroke) => {
    c.strokeStyle = color; c.lineWidth = stroke; c.beginPath();
    for (const [index, xy] of points.entries()) index ? c.lineTo(...xy) : c.moveTo(...xy);
    c.stroke();
  };
  const circle = (x, y, r, color) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  };
  box(0, 0, 960, 480, '#092c37');
  if (image.complete && image.naturalWidth) {
    const scale = Math.max(960 / image.naturalWidth, 480 / image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    c.drawImage(image, (960 - w) / 2, (480 - h) / 2, w, h);
    canvas.dataset.art = 'ready';
  }
  box(0, 0, 960, 480, '#06131c40');
  c.font = 'bold 33px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 0; n < board.cells.length; n++) {
    const [x, y] = centre(n), tile = board.cells[n];
    c.lineWidth = 2; c.strokeStyle = '#defbff35'; c.strokeRect(x - 48, y - 48, 96, 96);
    if (tile === '#') {
      box(x - 46, y - 46, 92, 92, '#03182094');
      for (let i = -3; i <= 3; i++) {
        const a = i * 22;
        line([[x - 44 + Math.max(0,a), y + 44 + Math.min(0,a)],
          [x + 44 + Math.min(0,a), y - 44 + Math.max(0,a)]], '#acdbd845', 3);
      }
      continue;
    }
    if (tile === '=' && !board.stage) {
      box(x - 18, y - 48, 36, 96, '#0a141eeb');
      for (let i = 0; i < 5; i++) line([[x - 13,y - 35 + i * 18],[x + 13,y - 43 + i * 18]], '#f39175', 7);
    }
    if (tile === 'S' || /[1-3]/.test(tile)) {
      const active = tile === 'S' ? board.read : +tile === board.stage + 1;
      const done = tile !== 'S' && +tile <= board.stage;
      const color = active ? '#ffe296' : done ? '#85f7c2' : '#d4edee';
      circle(x, y, active ? 33 : 26, '#061922eb');
      circle(x, y, active ? 30 : 23, color);
      circle(x, y, active ? 25 : 20, '#06212a');
      c.fillStyle = color; c.fillText(done ? '✓' : tile, x, y + 1);
    }
    const [bx, by] = centre(board.pos);
    if (Math.abs(x - bx) + Math.abs(y - by) === 96 && tile !== '#' && (tile !== '=' || board.stage)) {
      if (board.trail[board.trail.length - 2] === n) c.strokeStyle = '#ffe6ac';
      else if (board.trail.includes(n) || !board.remaining) continue;
      else c.strokeStyle = '#91f4d1aa';
      c.lineWidth = 3; c.strokeRect(x - 43, y - 43, 86, 86);
    }
  }
  const cable = board.trail.map(centre);
  c.lineJoin = 'round'; line(cable, '#081d25d0', 9); line(cable, '#ffce77', 4);
  for (const [x,y] of cable.slice(1,-1)) circle(x, y, 5, '#fff5c8');
  const [x,y] = centre(board.pos);
  // A compact inspection ROV with twin floats, skids, lamps and camera.
  c.save(); c.translate(x, y);
  const cone = c.createLinearGradient(0, 0, 0, 77);
  cone.addColorStop(0, '#befff177'); cone.addColorStop(1, '#befff100');
  c.fillStyle = cone; c.beginPath(); c.moveTo(-14, 8); c.lineTo(-62, 77); c.lineTo(62, 77); c.lineTo(14, 8); c.fill();
  for (const side of [-1,1]) {
    box(-30, side * 19 - 6, 60, 12, '#08161f');
    box(-26, side * 19 - 4, 52, 8, '#e89f34');
    box(side * 20 - 4, -18, 8, 36, '#f5d572');
    circle(side * 20, 8, 6, '#dbffff');
  }
  circle(0, 0, 17, '#e5f4e7'); circle(0, 0, 13, '#07192a'); circle(0, 0, 8, '#29728d');
  circle(3, -3, 3.5, '#f0ffff');
  c.restore();
  canvas.dataset.pos = String(board.pos); canvas.dataset.stage = String(board.stage);
  canvas.dataset.remaining = String(board.remaining);
}

const hints = {
  wall: ['Cloison. Suivez les cases bordées de vert.', 'Bulkhead. Follow the green outlines.'],
  gate: ['Passage fermé. Activez le repère 1.', 'Passage closed. Activate marker 1.'],
  loop: ['Le câble se croise. Rembobinez un cran.', 'The tether crosses itself. Reel in one step.'],
  length: ['Câble tendu. Rembobinez pour changer de chemin.', 'Tether taut. Reel in and change course.'],
  station: ['Rejoignez le repère indiqué.', 'Move to the indicated marker.'],
  save: ['Écriture refusée. Position précédente conservée.', 'Save failed. Your previous position is intact.'],
  stale: ['La plongée a changé. Fermez puis reprenez.', 'The dive has changed. Close and resume.']
};

export function createProbePass17(options) {
  const { getSave, commit, make, button, t, lang, host, active, revision, checkpoint, enter, leave } = options;
  const ix = lang === 'en' ? 1 : 0;
  let state = normalizeWrecksPass17(getSave()), board, room, image, canvas, status, goal, note, use, reel, confirm;
  const focus = () => canvas.focus({ preventScroll: true });
  function render(why = '') {
    const a = state.active;
    board = replayWreckPass17(a.site, a.trace);
    const wreck = WRECKS_PASS17[a.site];
    const action = board.read ? t('Ramener la sonde au sas S', 'Return the probe to S') : wreck.stations[board.stage][ix];
    const ready = board.read ? board.home : board.cells[board.pos] === String(board.stage + 1);
    goal.textContent = board.read ? wreck.story[ix] : (board.stage + 1) + ' · ' + action;
    status.textContent = t('Câble disponible ', 'Tether left ') + board.remaining + '/' + board.cable +
      t(' m   ·   Relevés ', ' m   ·   Readings ') + board.stage + '/' + board.actions;
    use.textContent = board.read ? (board.home ? t('Transférer au MANTA-6', 'Transfer to MANTA-6')
      : t('Hisser la sonde', 'Haul probe')) : action;
    use.disabled = !ready && !board.read;
    reel.disabled = board.home;
    note.textContent = why || (board.read ? (board.home ? t('Transférez la boîte noire.', 'Transfer the recorder.') : action)
      : !board.remaining ? hints.length[ix] : ready ? t('Sur place. Validez avec E.', 'In position. Confirm with E.')
      : t('Visez le cercle doré. Rembobinez pour refaire un pas en arrière.', 'Head for the golden ring. Reel in to retrace a step.'));
    draw(canvas, board, image);
    canvas.setAttribute('aria-label', wreck.title[ix] + ' · ' + t('Colonne ', 'Column ') + (board.pos % 10 + 1) +
      t(', ligne ', ', row ') + (Math.floor(board.pos / 10) + 1) + ' · ' + goal.textContent);
  }
  function command(op) {
    if (!active()) return;
    const result = wreckStepPass17(getSave(), revision(), state.revision, op);
    if (!result.patch || !commit(result.patch)) {
      const message = (hints[result.error] || (result.error ? hints.stale : hints.save))[ix];
      if (room) note.textContent = message;
      else options.failure(message);
      return;
    }
    state = normalizeWrecksPass17(getSave());
    if (!state.active) {
      room.remove(); room = null;
      const completed = op === 'recover';
      leave(completed ? t('Boîte noire transférée au MANTA-6.', 'Recorder transferred to MANTA-6.')
        : t('Sonde rappelée. Relevé interrompu.', 'Probe recalled. Survey interrupted.'));
      return;
    }
    if (!room) open();
    else {
      const triggered = op === 'X' && board.stage === 0;
      confirm.textContent = t('Abandonner', 'Abort'); confirm.dataset.armed = '';
      render(triggered ? t('Passage dégagé. Suivez le prochain repère.', 'Passage clear. Follow the next marker.') : '');
      focus();
    }
  }
  function useStation() { command(!board.read ? 'X' : board.home ? 'recover' : 'haul'); }
  function open() {
    const a = state.active, wreck = WRECKS_PASS17[a.site];
    enter(wreck.title[ix]);
    room = make('section'); room.dataset.wreck = a.site;
    status = make('p', '', 'margin:9px 0;color:#b4f5db;font:bold clamp(12px,1.5vw,16px) monospace');
    canvas = make('canvas', '', 'display:block;width:100%;height:auto;touch-action:none;cursor:pointer;border-radius:6px');
    canvas.width = 960; canvas.height = 480; canvas.tabIndex = -1;
    canvas.addEventListener('pointerdown', event => {
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) * 10 / rect.width) - board.pos % 10;
      const y = Math.floor((event.clientY - rect.top) * 5 / rect.height) - Math.floor(board.pos / 10);
      if (Math.abs(x) + Math.abs(y) !== 1) {
        note.textContent = t('Touchez une case voisine.', 'Tap an adjacent square.'); return;
      }
      command(x ? (x < 0 ? 'L' : 'R') : y < 0 ? 'U' : 'D');
    });
    goal = make('p', '', 'font-weight:600;color:#ffdc98;margin:8px 0');
    const pad = make('div', '', 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px');
    for (const [op, glyph, name] of [['L','←',t('Gauche','Left')],['U','↑',t('Haut','Up')],
      ['D','↓',t('Bas','Down')],['R','→',t('Droite','Right')]]) {
      const key = button(glyph, () => command(op));
      key.style.cssText += ';font-size:20px;padding:4px'; key.setAttribute('aria-label', name);
      key.dataset.probeMove = op; pad.append(key);
    }
    const actions = make('div', '', 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;margin-top:6px');
    reel = button(t('Rembobiner', 'Reel in'), () => command('reel')); reel.dataset.probeReel = '';
    use = button('', useStation); use.dataset.probeAction = ''; use.style.cssText += ';grid-column:1/-1;color:#ffdd9c';
    confirm = button(t('Abandonner', 'Abort'), () => {
      if (confirm.dataset.armed === 'yes') { command('withdraw'); return; }
      confirm.dataset.armed = 'yes'; confirm.textContent = t('Confirmer', 'Confirm');
      note.textContent = t('Seul le relevé en cours sera perdu.', 'Only the current survey will be lost.');
    });
    confirm.dataset.probeAbort = '';
    for (const key of [use, reel, confirm]) key.style.cssText += ';font-size:13px;padding:5px';
    actions.append(use, reel, confirm);
    note = make('p', '', 'min-height:1.5em;line-height:1.35;margin:7px 0'); note.setAttribute('role', 'status');
    const help = make('small', t('Cases voisines ou flèches · E pour agir · R pour rembobiner. Chaque pas est enregistré. Le MANTA-6 attend au sas S.',
      'Adjacent squares or arrows · E to act · R to reel in. Each step is saved. MANTA-6 waits at hatch S.'),
      'display:block;color:#b6d1d2;line-height:1.4');
    room.append(status, canvas, goal, pad, actions, note, help); host.append(room);
    image = new Image();
    const expected = image;
    image.onload = () => { if (room && image === expected) draw(canvas, board, image); };
    image.onerror = () => { if (room && image === expected) canvas.dataset.art = 'unavailable'; };
    image.src = ART_PASS17[wreck.art]; render(); focus();
  }
  return {
    state: () => state,
    launch() { if (!state.active && active() && checkpoint()) command('launch'); },
    resume() { if (state.active) open(); },
    key(event, key) {
      if (!room) return false;
      if (key === 'e' || Object.hasOwn(directions, key)) {
        event.preventDefault();
        if (!event.repeat) key === 'e' ? useStation() : command(directions[key]);
      }
      return true;
    }
  };
}
