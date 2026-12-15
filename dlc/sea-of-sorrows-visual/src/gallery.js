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

  let current = null;
  let timer = null;
  function showState(item) {
    $('detail-title').textContent = item.title;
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
      !current.ready ? 'Chargement…' : timer === null ? 'Lire' : 'Pause';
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
    current.index = (index + current.frames.length) % current.frames.length;
    current.buttons[current.index].setAttribute('aria-pressed', 'true');
    showState(current.frames[current.index]);
    if (current.interval) $('position').textContent = (current.index + 1) + ' / ' + current.frames.length;
  }
  function togglePlayback() {
    if (timer !== null) return pause();
    if (!current?.interval || play.disabled || !dialog.open || document.hidden) return;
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
  function reset() {
    pause();
    current = null;
    if (states) {
      states.hidden = true;
      states.replaceChildren();
    }
    if (player) player.hidden = true;
  }
  function compareStates(item) {
    reset();
    showState(item);
    const sequence = series.get(item);
    if (!states || !sequence) return;
    current = { ...sequence, index: sequence.frames.indexOf(item) };
    current.buttons = current.captions.map((caption, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = caption;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => select(index));
      return button;
    });
    states.append(...current.buttons);
    states.hidden = false;
    select(current.index);
    if (current.interval) {
      player.hidden = false;
      prepare(current);
    }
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
    if (!current || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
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
      badge.textContent = '▶ ' + series.get(item).frames.length + ' images';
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
