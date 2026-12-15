(function (root) {
  'use strict';
  const labels = {
    series: 'Séries animées', characters: 'Personnages', decor: 'Décors', obstacles: 'Obstacles',
    creatures: 'Créatures', corpses: 'Restes', equipment: 'Équipement',
    weapons: 'Armes', effects: 'Effets', devices: 'Dispositifs', doors: 'Portes',
    objectives: 'Objectifs', organic: 'Organismes', parasites: 'Parasites', stretchers: 'Brancards',
    terrain: 'Terrains', planets: 'Planètes', backdrop: 'Horizons et parois',
  };
  const names = {
    foam: 'Mousse', cryo: 'Capsule de stase', valve: 'Vanne', crate: 'Caisse',
    rack: 'Râtelier', pipe: 'Canalisation', rib: 'Nervure', resin: 'Résine',
    'silica-rubble': 'Débris de silice', facehugger: 'Facehugger', sensor: 'Capteur',
    normal: 'Parasite standard', royal: 'Parasite royal', 'bulkhead-frame': 'Cadre de cloison',
    'bulkhead-panel': 'Panneau de cloison', 'decker-ready': 'Decker · prêt',
    'decker-crouch': 'Decker · accroupi', 'decker-crouch-ready': 'Decker · accroupi, prêt',
    'decker-dodge': 'Decker · esquive', 'decker-dodge-ready': 'Decker · esquive, prêt',
    'armory-rack': 'Étagère de réserve · vide',
    'manning-ready': 'Manning · prêt',
    'decker-walk-a': 'Decker · marche, contact A', 'decker-walk-b': 'Decker · marche, contact B',
    excavator: 'Excavateur', filter: 'Masque respiratoire', medkit: 'Trousse de terrain', radio: 'Radio de liaison',
    tracker: 'Détecteur de mouvement', lamp: 'Lampe personnelle',
    'light-panel': 'Commande d’éclairage', 'shutter-control': 'Commande de cloison',
    acid: 'Nappe d’acide', flame: 'Flamme', impact: 'Impact', muzzle: 'Éclair de bouche', spark: 'Étincelles',
  };
  const $ = id => document.getElementById(id);
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const title = (id, entry) => entry.label || names[id] || id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/-/g, ' ').replace(/^./, x => x.toUpperCase());
  const entries = Object.entries(root.SoSArtPack?.assets || {}).flatMap(([group, values]) =>
    Object.entries(values).map(([id, entry]) => ({ group, id, entry, title: title(id, entry) }))
  ).filter(({ entry }) => /^sprites\/[a-z-]+\/[A-Za-z0-9-]+\.png$/.test(entry.src));
  let category = 'all';
  let opener = null;
  const count = $('count');
  const grid = $('grid');
  const dialog = $('detail');
  // Only complete series from the public pack may be played. The original
  // gallery cards, dimensions and download URLs remain individual PNGs.
  const states = $('states');
  const player = $('player');
  const play = $('play');
  const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)');
  const byKey = new Map(entries.map(item => [item.group + '/' + item.id, item]));
  const series = new Map();
  function register(group, ids, captions, interval) {
    const frames = ids.map(id => byKey.get(group + '/' + id));
    if (!frames.every(Boolean)) return;
    const sequence = { frames, captions, interval };
    for (const item of frames) series.set(item, sequence);
  }
  // Preview timings are for inspecting the art independently of simulation.
  for (const {group, id} of entries) {
    if (group === 'effects' && id.endsWith('-rise')) {
      const base = id.slice(0, -5);
      register(group, [id, base, base + '-fade'], ['Début', 'Maximum', 'Fin'], 300);
    } else if (group === 'characters' && id.endsWith('-dialogue')) {
      register(group, [id.slice(0, -9), id], ['Repos', 'Dialogue'], 700);
    } else if (group === 'characters' && id.endsWith('-archive-1')) {
      register(group, [id, id.slice(0, -1) + '2'], ['Pose 1', 'Pose 2'], 700);
    }
  }
  register('characters', ['decker-walk-a', 'decker-walk-pass-a', 'decker-walk-b', 'decker-walk-pass-b'],
    ['Appui A', 'Pas A', 'Appui B', 'Pas B'], 200);
  register('characters', ['decker-medical-seated', 'decker-medical-rising', 'decker-medical-gown'],
    ['Assis', 'Lever', 'Debout'], 700);
  register('decor', ['excavator', 'excavator-lower', 'excavator-curl'], ['Repos', 'Descente', 'Godet'], 550);
  register('equipment', ['armory-rack-stocked', 'armory-rack'], ['Mallettes', 'Vide'], 0);

  // Each morphology uses one scale and one origin, even when the source
  // canvases differ in size. This is the same pivot and crop-height ratio
  // as the world renderer, with enough room for every original PNG.
  const sequencePicker = $('sequence');
  const reference = $('reference');
  const frame = $('frame');
  const compare = $('compare');
  function aligned(entry) {
    const {width, height, crop, pivot, worldHeight, facing} = entry;
    return [width, height, worldHeight].every(n => Number.isFinite(n) && n > 0) &&
      ['right', 'none'].includes(facing) && Array.isArray(crop) && crop.length === 4 &&
      crop.every(Number.isFinite) && crop[0] >= 0 && crop[1] >= 0 && crop[2] > 0 && crop[3] > 0 &&
      crop[0] + crop[2] <= width && crop[1] + crop[3] <= height && Array.isArray(pivot) &&
      pivot.length === 2 && pivot.every(Number.isFinite) && pivot[0] >= 0 && pivot[0] <= width &&
      pivot[1] >= 0 && pivot[1] <= height;
  }
  function registration(items) {
    const bounds = items.map(({entry}) => {
      const scale = entry.worldHeight / entry.crop[3];
      const [x, y] = entry.pivot;
      return [x, entry.width - x, y, entry.height - y].map(n => n * scale);
    });
    const [left, right, top, bottom] = [0, 1, 2, 3].map(i => Math.max(...bounds.map(box => box[i])));
    return {left, top, width:left + right, height:top + bottom};
  }
  function place(image, item, box) {
    const {width, height, pivot, crop, worldHeight} = item.entry;
    const scale = worldHeight / crop[3];
    image.style.left = 100 * (box.left - pivot[0] * scale) / box.width + '%';
    image.style.top = 100 * (box.top - pivot[1] * scale) / box.height + '%';
    image.style.width = 100 * width * scale / box.width + '%';
    image.style.height = 100 * height * scale / box.height + '%';
  }
  function registerCreature(kind) {
    const queen = kind === 'queen';
    const base = 'creatures/' + kind;
    const ready = base + (queen ? '-step-1' : '-ready');
    const prep = queen ? [base, ready, base + '-step-2'] : [base, ready];
    const choices = [];
    function add(action, label, keys, captions, interval) {
      const frames = keys.map(key => byKey.get(key));
      if (!frames.every(item => item && aligned(item.entry))) return;
      choices.push({id:kind + '/' + action, label, frames, captions, interval, once:action !== 'move'});
    }
    if (!queen) add('move', 'Déplacement', [base, base + '-step-1', base, base + '-step-2'],
      ['Veille', 'Appui 1', 'Passage', 'Appui 2'], 280);
    add('reach', 'Préparation', [...prep, base + '-reach', ...prep.reverse()],
      queen ? ['Veille', 'Tension', 'Levée', 'Élan', 'Retour', 'Détente', 'Veille'] :
        ['Veille', 'Tension', 'Élan', 'Retour', 'Veille'], 360);
    add('fold', 'Repli', [base, ready, base + '-fold', base],
      ['Veille', 'Tension', 'Repli', 'Repos'], 400);
    add('fall', 'Chute', [base, base + '-fold', 'corpses/' + kind],
      ['Veille', 'Repli', 'Au sol'], 600);
    if (!choices.length) return;
    const box = registration([...new Set(choices.flatMap(choice => choice.frames))]);
    for (const choice of choices) {
      choice.box = box;
      choice.choices = choices;
      // Shared poses open in the first matching sequence. The picker keeps
      // related sequences reachable from any drawing, including remains.
      for (const item of choice.frames) if (!series.has(item)) series.set(item, choice);
    }
  }
  for (const kind of ['adult', 'facehugger', 'queen']) registerCreature(kind);

  let current = null;
  let timer = null;
  function showState(item) {
    $('detail-title').textContent = item.title;
    if (current?.box) place($('detail-image'), item, current.box);
    $('detail-image').src = item.entry.src;
    $('detail-image').alt = item.title;
    $('detail-meta').textContent = (labels[item.group] || item.group) + ' · ' + item.entry.width + ' × ' + item.entry.height + ' px';
    $('detail-download').href = item.entry.src;
    $('detail-download').download = item.group + '-' + item.id + '.png';
  }
  function updatePlay() {
    if (!current?.interval) return;
    play.disabled = !current.ready || reduced.matches;
    play.textContent = reduced.matches ? 'Pas à pas' : current.failed ? 'Indisponible' :
      !current.ready ? 'Chargement…' : timer !== null ? 'Pause' :
      current.once && current.index === current.frames.length - 1 ? 'Rejouer' : 'Lire';
    play.title = reduced.matches ? 'Animations réduites dans les réglages du système' :
      current.failed ? 'Une image de la série est indisponible' : 'Lecture ou pause (K)';
  }
  function pause() {
    if (timer !== null) root.clearInterval(timer);
    timer = null;
    $('detail-title').setAttribute('aria-live', 'polite');
    updatePlay();
  }
  function select(index, manual = true) {
    if (manual) pause();
    current.buttons[current.index].setAttribute('aria-pressed', 'false');
    current.index = current.once ? Math.max(0, Math.min(index, current.frames.length - 1)) :
      (index + current.frames.length) % current.frames.length;
    current.buttons[current.index].setAttribute('aria-pressed', 'true');
    showState(current.frames[current.index]);
    if (current.interval) $('position').textContent = (current.index + 1) + ' / ' + current.frames.length;
    if (current.once && current.index === current.frames.length - 1) pause();
    else if (manual) updatePlay();
  }
  function togglePlayback() {
    if (timer !== null) return pause();
    if (!current?.interval || play.disabled || !dialog.open || document.hidden) return;
    if (current.once && current.index === current.frames.length - 1) select(0);
    $('detail-title').setAttribute('aria-live', 'off');
    timer = root.setInterval(() => select(current.index + 1, false), current.interval);
    updatePlay();
  }
  async function prepare(sequence) {
    // Keep decoded frames for this dialog only. Closing, then opening even
    // the same card creates a new session and invalidates pending callbacks.
    try {
      sequence.images = await Promise.all(sequence.frames.map(async ({entry}) => {
        const image = new Image();
        image.src = entry.src;
        await image.decode();
        if (image.naturalWidth !== entry.width || image.naturalHeight !== entry.height) throw new Error(entry.src);
        return image;
      }));
      sequence.ready = true;
    } catch {
      sequence.failed = true;
    }
    if (current === sequence) updatePlay();
  }
  function overlay(enabled) {
    reference.hidden = !enabled;
    compare.setAttribute('aria-pressed', String(enabled));
  }
  function reset() {
    pause();
    current = null;
    if (states) {
      states.hidden = true;
      states.replaceChildren();
    }
    if (player) player.hidden = true;
    if (sequencePicker) {
      $('motions').hidden = true;
      sequencePicker.replaceChildren();
      overlay(false);
      reference.removeAttribute('src');
      frame.removeAttribute('style');
      $('detail-image').removeAttribute('style');
    }
  }
  function startSequence(sequence, index) {
    pause();
    current = { ...sequence, index };
    current.buttons = current.captions.map((caption, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = caption;
      if (sequence.choices) {
        button.dataset.step = String(i + 1);
        button.setAttribute('aria-label', (i + 1) + ' · ' + caption);
      }
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => select(i));
      return button;
    });
    states.replaceChildren(...current.buttons);
    states.hidden = false;
    select(index);
    if (current.interval) {
      player.hidden = false;
      prepare(current);
    }
  }
  function compareStates(item) {
    reset();
    const sequence = series.get(item);
    if (!states || !sequence) return showState(item);
    if (sequence.choices) {
      for (const choice of sequence.choices) {
        const option = document.createElement('option');
        option.value = choice.id;
        option.textContent = choice.label;
        sequencePicker.append(option);
      }
      sequencePicker.value = sequence.id;
      $('motions').hidden = false;
      const { box, frames } = sequence;
      frame.style.setProperty('--ratio', String(box.width / box.height));
      reference.src = frames[0].entry.src;
      place(reference, frames[0], box);
    }
    startSequence(sequence, sequence.frames.indexOf(item));
  }
  if (sequencePicker) {
    sequencePicker.addEventListener('change', () => {
      const choice = current?.choices?.find(choice => choice.id === sequencePicker.value);
      if (choice) startSequence(choice, 0);
    });
    compare.addEventListener('click', () => overlay(reference.hidden));
  }
  if (player) {
    play.addEventListener('click', togglePlayback);
    $('previous').addEventListener('click', () => select(current.index - 1));
    $('next').addEventListener('click', () => select(current.index + 1));
    $('detail-download').addEventListener('click', pause);
    reduced.addEventListener('change', pause);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    root.addEventListener('pagehide', pause);
  }
  dialog.addEventListener('keydown', event => {
    if (!current || (sequencePicker && event.target === sequencePicker) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (current.interval && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!event.repeat) togglePlayback();
      return;
    }
    const positions = { ArrowLeft: current.index - 1, ArrowRight: current.index + 1,
      Home: 0, End: current.frames.length - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    select(positions[event.key]);
    current.buttons[current.index].focus();
  });
  const cards = entries.map(item => {
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.asset = item.group + '/' + item.id;
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'preview';
    preview.setAttribute('aria-label', 'Agrandir : ' + item.title);
    const img = document.createElement('img');
    img.src = item.entry.src;
    img.alt = item.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = item.entry.width;
    img.height = item.entry.height;
    img.addEventListener('error', () => { card.dataset.error = 'true'; });
    preview.append(img);
    const animated = series.get(item)?.interval > 0;
    if (animated) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      const sequence = series.get(item);
      badge.textContent = sequence.choices ? '▶ ' + sequence.choices.length + ' séquences' :
        '▶ ' + sequence.frames.length + ' images';
      preview.append(badge);
      preview.setAttribute('aria-label', 'Agrandir la série · ' + item.title);
    }
    preview.addEventListener('click', () => {
      opener = preview;
      compareStates(item);
      dialog.showModal();
    });
    const caption = document.createElement('div');
    caption.className = 'caption';
    const heading = document.createElement('h2');
    heading.textContent = item.title;
    const meta = document.createElement('p');
    meta.textContent = (labels[item.group] || item.group) + ' · ' + item.entry.width + ' × ' + item.entry.height;
    const download = document.createElement('a');
    download.href = item.entry.src;
    download.download = item.group + '-' + item.id + '.png';
    download.textContent = 'Télécharger le PNG';
    caption.append(heading, meta, download);
    card.append(preview, caption);
    grid.append(card);
    return { ...item, card, animated, search: normalize(item.title + ' ' + item.id + ' ' + item.group + ' ' + labels[item.group]) };
  });
  const filterButtons = [];
  function applyFilter() {
    const query = normalize($('search').value.trim());
    let shown = 0;
    for (const item of cards) {
      const visible = (category === 'all' || category === item.group || (category === 'series' && item.animated)) && (!query || item.search.includes(query));
      item.card.hidden = !visible;
      if (visible) shown++;
    }
    count.textContent = shown + ' / ' + cards.length + ' sprites';
    $('empty').hidden = shown !== 0;
    for (const [key, button] of filterButtons) button.setAttribute('aria-pressed', String(key === category));
  }
  for (const group of ['all', ...(cards.some(card => card.animated) ? ['series'] : []), ...new Set(entries.map(item => item.group))]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = group === 'all' ? 'Tout voir' : labels[group] || group;
    button.dataset.category = group;
    button.addEventListener('click', () => { category = group; applyFilter(); });
    $('filters').append(button);
    filterButtons.push([group, button]);
  }
  $('search').addEventListener('input', applyFilter);
  for (const button of document.querySelectorAll('button[data-backdrop]')) {
    button.addEventListener('click', () => {
      document.body.dataset.backdrop = button.dataset.backdrop;
      for (const other of document.querySelectorAll('button[data-backdrop]')) other.setAttribute('aria-pressed', String(other === button));
    });
  }
  $('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    reset();
    $('detail-image').removeAttribute('src');
    opener?.focus();
    opener = null;
  });
  applyFilter();
})(globalThis);
