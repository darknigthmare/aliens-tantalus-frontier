/* Covenant visual releases through 0.26. Runtime images do not change simulation data.
 * Only manifest-admitted, successfully decoded states replace Canvas artwork.
 */
(function (root) {
  'use strict';
  const ASSET_ROOT = '/assets/openai/sprites/alien-covenant-v011/';
  const ASSET_ROOT_V012 = '/assets/openai/sprites/alien-covenant-v012/';
  const ASSET_ROOT_V013 = '/assets/openai/sprites/alien-covenant-v013/';
  const ASSET_ROOT_V014 = '/assets/openai/sprites/alien-covenant-v014/';
  const ASSET_ROOT_V015 = '/assets/openai/sprites/alien-covenant-v015/';
  const ASSET_ROOT_V016 = '/assets/openai/sprites/alien-covenant-v016/';
  const ASSET_ROOT_V017 = '/assets/openai/sprites/alien-covenant-v017/';
  const ASSET_ROOT_V021 = '/assets/openai/sprites/alien-covenant-v021/';
  const ASSET_ROOT_V022 = '/assets/openai/sprites/alien-covenant-v022/';
  const ASSET_ROOT_V023 = '/assets/openai/sprites/alien-covenant-v023/';
  const ASSET_ROOT_V024 = '/assets/openai/sprites/alien-covenant-v024/';
  const ASSET_ROOT_V025 = '/assets/openai/sprites/alien-covenant-v025/';
  const ASSET_ROOT_V026 = '/assets/openai/sprites/alien-covenant-v026/';
  // Minimum runtime version per source pack. V015/V016 are catalogue packs
  // whose first reviewed promotions entered in V019 and V017 respectively.
  const PACKS = [
    [11, ASSET_ROOT], [12, ASSET_ROOT_V012], [13, ASSET_ROOT_V013], [14, ASSET_ROOT_V014],
    [19, ASSET_ROOT_V015], [17, ASSET_ROOT_V016], [17, ASSET_ROOT_V017],
    [21, ASSET_ROOT_V021], [22, ASSET_ROOT_V022], [23, ASSET_ROOT_V023],
    [24, ASSET_ROOT_V024], [25, ASSET_ROOT_V025], [26, ASSET_ROOT_V026]
  ];
  // One entry per native instance. The room paired to an instance matters,
  // even when a single source image occurs in several rooms.
  const SURFACE_PROPS_V026 = new Map([
    ['prop-landing-fieldradio', { kind: 'fieldradio', instances: ['landing-f10-fieldradio'] }],
    ['prop-landing-cargo-crate', { kind: 'cargoCrate', instances: ['landing-detail-2'] }],
    ['world-planet4-fern-crown', { kind: 'fern', instances: ['landing-detail-3', 'forest-detail-2', 'garden-detail-2', 'aqueduct-v7-p14', 'windfall-v8-p6', 'sporehollow-v8-p7'] }],
    ['world-planet4-fern-spread', { kind: 'fern', instances: ['forest-detail-4', 'aqueduct-v7-p15', 'windfall-v8-p7', 'sporehollow-v8-p6'] }],
    ['world-planet4-driftwood', { kind: 'log', instances: ['landing-detail-4', 'forest-detail-3', 'reeds-detail-5', 'windfall-v8-p12', 'sporehollow-v8-p12'] }],
  ]);
  // Additional V017 workbook rows verified against native room geometry.
  // The V026 source manifest and the checks on its original keys stay intact.
  // Each extra placement is indexed only after validating its source sprite.
  const SURFACE_PLACEMENTS_PASS12 = new Map([
    ['prop-landing-cargo-crate', ['burning-detail-3', 'plaza-detail-4', 'lifter-detail-2',
      'cargo-detail-1', 'cargo-detail-2']],
    ['world-planet4-fern-crown', ['ravine-detail-3', 'surveyblind-v8-p12',
      'windfall-v8-p8', 'sporehollow-v8-p9']],
    ['world-planet4-fern-spread', ['garden-detail-3', 'windfall-v8-p9', 'sporehollow-v8-p8']],
    ['world-planet4-driftwood', ['wheat-detail-5', 'burning-detail-4', 'surveyblind-v8-p10']]
  ]);
  // These are the actual player costume scopes; the three ducts require crawling.
  // The independent activation tableau never borrows a campaign costume or cycle.
  const WALK_ROOMS = Object.freeze({
    'daniels-work': Object.freeze(['cryo', 'service', 'cabin', 'funeralairlock', 'evaprep', 'bridge', 'comms']),
    daniels: Object.freeze(['landing', 'wheat', 'ravine', 'forest', 'juggernaut', 'pilot', 'medlander',
      'burning', 'reeds', 'necropolis', 'court', 'workshop', 'gallery', 'garden', 'crypt', 'shaw',
      'catacomb', 'nave', 'plaza', 'infirmary', 'corridor', 'returncryo', 'embryos', 'coolantwalk',
      'evaclocker', 'cistern', 'undercroft', 'stores', 'relay', 'aqueduct', 'sluiceworks', 'effigybasin',
      'reliquary', 'windfall', 'sporehollow', 'surveyblind', 'landerhold', 'landercockpit', 'landermed',
      'davidquarters', 'musicroom', 'washroom', 'colonistvault']),
    'daniels-eva': Object.freeze(['lifter', 'cargo', 'sailaccess']),
    'david-young': Object.freeze(['whiteroom'])
  });
  const NPC_WALK_SCOPES = Object.freeze({
    walter: Object.freeze({ rooms: Object.freeze(['cryo']), actors: Object.freeze(['walter-cryo']), sourceRoot: ASSET_ROOT_V014 }),
    upworth: Object.freeze({ rooms: Object.freeze(['comms']), actors: Object.freeze(['upworth-comms']), sourceRoot: ASSET_ROOT_V017 }),
    ricks: Object.freeze({ rooms: Object.freeze(['bridge']), actors: Object.freeze(['ricks-bridge']), sourceRoot: ASSET_ROOT_V015 }),
    oram: Object.freeze({ rooms: Object.freeze(['bridge']), actors: Object.freeze(['oram-bridge']), sourceRoot: ASSET_ROOT_V015 }),
    faris: Object.freeze({ rooms: Object.freeze(['landercockpit']), actors: Object.freeze(['faris-cockpit']), sourceRoot: ASSET_ROOT_V021 }),
    karine: Object.freeze({ rooms: Object.freeze(['landerhold']), actors: Object.freeze(['karine-hold']), sourceRoot: ASSET_ROOT_V022 }),
    'tennessee-eva': Object.freeze({ rooms: Object.freeze(['sailaccess']), actors: Object.freeze(['tennessee-eva']), sourceRoot: ASSET_ROOT_V023 }),
    weyland: Object.freeze({ rooms: Object.freeze(['whiteroom']), actors: Object.freeze(['weyland-opening']), sourceRoot: ASSET_ROOT_V024 }),
    'walter-injured-right': Object.freeze({ rooms: Object.freeze(['nave', 'returncryo']), actors: Object.freeze(['walter-nave', 'synthetic-return']), sourceRoot: ASSET_ROOT_V025, sourceFacing: 1, pairedKey: 'walter-injured-left', actorRooms: Object.freeze({ 'walter-nave': 'nave', 'synthetic-return': 'returncryo' }) }),
    'walter-injured-left': Object.freeze({ rooms: Object.freeze(['nave', 'returncryo']), actors: Object.freeze(['walter-nave', 'synthetic-return']), sourceRoot: ASSET_ROOT_V025, sourceFacing: -1, pairedKey: 'walter-injured-right', actorRooms: Object.freeze({ 'walter-nave': 'nave', 'synthetic-return': 'returncryo' }) })
  });
  const MANIFEST_URL = '/dlc/covenant/sprites-v011.json';
  const KINDS = new Set(['human', 'creature', 'weapon', 'prop', 'background']);
  const STATES = new Set(['idle', 'attack', 'walk', 'run', 'crawl', 'dead', 'armed']);
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  const pair = (v, label) => {
    if (!Array.isArray(v) || v.length !== 2 || !v.every(finite)) throw new Error('Invalid ' + label);
    return Object.freeze(v.slice());
  };
  function compileManifest(raw) {
    if (!raw || raw.schemaVersion !== 1 || ![11, 12, 13, 14, 17, 19, 20, 21, 22, 23, 24, 25, 26].some(v => raw.release === '0.' + v + '.0') || !Array.isArray(raw.assets)) {
      throw new Error('Invalid Covenant sprite manifest');
    }
    const version = Number(raw.release.split('.')[1]);
    const definitions = raw.cycles === undefined ? [] : raw.cycles;
    if (!Array.isArray(definitions) || definitions.length && version < 12) {
      throw new Error('Invalid Covenant sprite cycles');
    }
    const frameOwners = new Map(), cycleIds = new Set();
    for (const cycle of definitions) {
      const npc = Object.hasOwn(NPC_WALK_SCOPES, cycle?.key || '');
      if (!/^[a-z][a-zA-Z0-9-]{0,79}$/.test(cycle?.id || '') || cycleIds.has(cycle.id)
        || cycle.kind !== 'human' || !npc && !Object.hasOwn(WALK_ROOMS, cycle.key) || cycle.state !== 'walk'
        || raw.release === '0.12.0' && cycle.key !== 'daniels-work'
        || cycle.id !== cycle.key + '-walk'
        || (npc ? version < 14
          || cycle.key === 'upworth' && version < 17
          || ['ricks', 'oram'].includes(cycle.key) && version < 19
          || cycle.key === 'faris' && version < 21
          || cycle.key === 'karine' && version < 22
          || cycle.key === 'tennessee-eva' && version < 23
          || cycle.key === 'weyland' && version < 24
          || ['walter-injured-right', 'walter-injured-left'].includes(cycle.key) && version < 25 || cycle.consumer !== 'npc'
          || JSON.stringify(cycle.actors) !== JSON.stringify(NPC_WALK_SCOPES[cycle.key].actors)
          || !finite(cycle.angularFrequency) || cycle.angularFrequency <= 0 || cycle.angularFrequency > 11
          : cycle.angularFrequency !== 11 || cycle.consumer !== undefined || cycle.actors !== undefined)
        || !Array.isArray(cycle.frames) || cycle.frames.length !== 8
        || cycle.frames.some((id, index) => id !== cycle.id + '-' + String(index + 1).padStart(2, '0'))) {
        throw new Error('Invalid Covenant walk cycle');
      }
      cycleIds.add(cycle.id);
      for (const id of cycle.frames) {
        if (typeof id !== 'string' || frameOwners.has(id)) throw new Error('Duplicate cycle frame: ' + id);
        frameOwners.set(id, cycle.id);
      }
    }
    const byId = new Map(), byState = new Map(), byCycle = new Map();
    const roots = PACKS.filter(([minimum]) => version >= minimum).map(([, base]) => base);
    for (const input of raw.assets) {
      const { id, kind, key, state, path, width, height, bytes, sha256 } = input;
      if (!/^[a-z][a-zA-Z0-9-]{0,79}$/.test(id || '') || !KINDS.has(kind)
        || !/^[a-z][a-zA-Z0-9-]{0,79}$/.test(key || '') || !STATES.has(state)
        || !roots.some(base => path === base + id + '.png') || byId.has(id)
        || !Number.isInteger(width) || width < 1 || width > 8192
        || !Number.isInteger(height) || height < 1 || height > 8192
        || !Number.isSafeInteger(bytes) || bytes < 1 || !/^[a-f0-9]{64}$/.test(sha256 || '')) {
        throw new Error('Invalid Covenant sprite identity: ' + id);
      }
      if (kind === 'human' && state === 'walk'
        && [ASSET_ROOT_V012, ASSET_ROOT_V013, ASSET_ROOT_V014, ASSET_ROOT_V015, ASSET_ROOT_V017, ASSET_ROOT_V021, ASSET_ROOT_V022, ASSET_ROOT_V023, ASSET_ROOT_V024, ASSET_ROOT_V025].some(base => path.startsWith(base)) && !frameOwners.has(id)) {
        throw new Error('Walk frame is not part of a complete declared cycle: ' + id);
      }
      const b = input.alphaBounds;
      if (!Array.isArray(b) || b.length !== 4 || !b.every(Number.isInteger)
        || b[0] < 0 || b[1] < 0 || b[2] > width || b[3] > height || b[0] >= b[2] || b[1] >= b[3]) {
        throw new Error('Invalid alpha bounds: ' + id);
      }
      const anchor = pair(input.anchor, 'sprite anchor');
      if (anchor[0] < b[0] || anchor[0] > b[2] || anchor[1] < b[1] || anchor[1] > b[3]
        || !finite(input.logicalHeight) || input.logicalHeight <= 0 || input.logicalHeight > 2000
        || input.sourceFacing !== 1 && input.sourceFacing !== -1
        || input.verified1to1 !== false) throw new Error('Invalid sprite geometry/status: ' + id);
      const token = kind + ':' + key + ':' + state;
      if (!frameOwners.has(id) && byState.has(token)) throw new Error('Duplicate visual state: ' + token);
      const rooms = input.rooms === undefined ? null : input.rooms;
      if (rooms !== null && (!Array.isArray(rooms) || !rooms.every(v => /^[a-z][a-z0-9-]*$/.test(v)))) {
        throw new Error('Invalid room restriction: ' + id);
      }
      const actors = input.actors;
      const npcScope = NPC_WALK_SCOPES[key];
      if (actors !== undefined && (kind !== 'human' || !npcScope || state !== 'walk'
        || !path.startsWith(npcScope.sourceRoot)
        || JSON.stringify(actors) !== JSON.stringify(npcScope.actors))) {
        throw new Error('Invalid NPC actor restriction: ' + id);
      }
      // Catalogue roots are never admitted wholesale. The only V016 promotion
      // is the reviewed non-solid rock at this exact native shore occurrence.
      if (path.startsWith(ASSET_ROOT_V016) && (id !== 'world-planet4-shore-rock'
        || kind !== 'prop' || key !== 'landing-light2' || state !== 'idle'
        || JSON.stringify(rooms) !== JSON.stringify(['landing']) || actors !== undefined)) {
        throw new Error('Invalid V016 shore occurrence admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V017) && (kind !== 'human' || key !== 'upworth'
        || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.upworth.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.upworth.actors))) {
        throw new Error('Invalid V017 NPC admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V021) && (version < 21 || kind !== 'human'
        || key !== 'faris' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.faris.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.faris.actors))) {
        throw new Error('Invalid V021 Faris admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V022) && (version < 22 || kind !== 'human'
        || key !== 'karine' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.karine.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.karine.actors))) {
        throw new Error('Invalid V022 Karine admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V023) && (version < 23 || kind !== 'human'
        || key !== 'tennessee-eva' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES['tennessee-eva'].rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES['tennessee-eva'].actors))) {
        throw new Error('Invalid V023 Tennessee EVA admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V024) && (version < 24 || kind !== 'human'
        || key !== 'weyland' || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES.weyland.rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES.weyland.actors))) {
        throw new Error('Invalid V024 Weyland admission: ' + id);
      }
      if (path.startsWith(ASSET_ROOT_V025) && (version < 25 || kind !== 'human'
        || !['walter-injured-right', 'walter-injured-left'].includes(key) || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES[key].rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES[key].actors)
        || input.sourceFacing !== NPC_WALK_SCOPES[key].sourceFacing)) {
        throw new Error('Invalid V025 directional Walter admission: ' + id);
      }
      const surface = SURFACE_PROPS_V026.get(id);
      // Block substitution of an unreviewed sprite or source pack, and
      // generic family keys which could affect solid or active scenery.
      if ((surface || path.startsWith(ASSET_ROOT_V026)) && (!surface || version < 26
        || kind !== 'prop' || state !== 'idle' || path !== ASSET_ROOT_V026 + id + '.png'
        || key !== surface.instances[0] || actors !== undefined || input.sourceFacing !== 1
        || input.alphaThreshold !== 32 || anchor[1] !== b[3] || anchor[0] !== (b[0] + b[2]) / 2
        || JSON.stringify(input.instances) !== JSON.stringify(surface.instances)
        || JSON.stringify(rooms) !== JSON.stringify(surface.instances.map(instance => instance.split('-')[0])))) {
        throw new Error('Invalid V026 surface occurrence admission: ' + id);
      }
      const seatScopes = {
        'prop-seat-covenant-bridge': { key: 'bridge-detail-1', rooms: ['bridge'], instances: ['bridge-detail-1', 'bridge-detail-2', 'bridge-detail-3'] },
        'prop-seat-lander': { key: 'landercockpit-f10-0', rooms: ['landercockpit'], instances: ['landercockpit-f10-0'] }
      };
      const seat = seatScopes[id];
      if (!surface && input.instances !== undefined && (version < 20 || !seat || kind !== 'prop'
        || key !== seat.key || state !== 'idle' || path !== ASSET_ROOT_V015 + id + '.png'
        || JSON.stringify(rooms) !== JSON.stringify(seat.rooms)
        || JSON.stringify(input.instances) !== JSON.stringify(seat.instances) || actors !== undefined)) {
        throw new Error('Invalid V020 seat occurrence admission: ' + id);
      }
      const reviewedSeat = version >= 20 && seat && input.instances !== undefined;
      if (path.startsWith(ASSET_ROOT_V015) && !reviewedSeat && (kind !== 'human' || !['ricks', 'oram'].includes(key)
        || state !== 'walk' || !frameOwners.has(id)
        || JSON.stringify(rooms) !== JSON.stringify(NPC_WALK_SCOPES[key].rooms)
        || JSON.stringify(actors) !== JSON.stringify(NPC_WALK_SCOPES[key].actors))) {
        throw new Error('Invalid V015 NPC admission: ' + id);
      }
      const background = kind === 'background';
      if (background ? id !== 'background-planet4-lake' || key !== 'landing' || state !== 'idle'
        || path !== ASSET_ROOT_V014 + 'background-planet4-lake.png'
        || input.imagePolicy !== 'opaque-background' || input.renderLayer !== 'sky'
        || input.backgroundFit !== 'cover-bottom' || input.logicalHeight !== 555 || input.sourceFacing !== 1
        || input.alphaThreshold !== 0 || JSON.stringify(b) !== JSON.stringify([0, 0, width, height])
        || JSON.stringify(anchor) !== JSON.stringify([width / 2, height])
        || JSON.stringify(rooms) !== JSON.stringify(['landing']) || actors !== undefined
        : input.imagePolicy !== undefined && input.imagePolicy !== 'transparent-sprite'
          || input.renderLayer !== undefined || input.backgroundFit !== undefined) {
        throw new Error('Invalid opaque background admission: ' + id);
      }
      const extra = SURFACE_PLACEMENTS_PASS12.get(id) || [];
      const entry = Object.freeze({ id, kind, key, state, path, width, height, bytes, sha256,
        alphaBounds: Object.freeze(b.slice()), anchor, logicalHeight: input.logicalHeight,
        sourceFacing: input.sourceFacing, verified1to1: false,
        rooms: rooms && Object.freeze(rooms.concat(extra.map(instance => instance.split('-')[0]))),
        ...(surface ? { surfaceKind: surface.kind } : {}),
        ...(surface || reviewedSeat ? { instances: Object.freeze(input.instances.concat(extra)) } : {}),
        ...(actors ? { actors: Object.freeze(actors.slice()) } : {}),
        ...(input.imagePolicy ? { imagePolicy: input.imagePolicy } : {}),
        ...(background ? { renderLayer: input.renderLayer, backgroundFit: input.backgroundFit } : {}),
        grip: input.grip ? pair(input.grip, 'weapon grip') : null,
        muzzle: input.muzzle ? pair(input.muzzle, 'weapon muzzle') : null,
        heldGrip: input.heldGrip ? pair(input.heldGrip, 'human held grip') : null,
        heldAngle: finite(input.heldAngle) ? input.heldAngle : 0,
        note: typeof input.note === 'string' ? input.note : '' });
      byId.set(id, entry);
      if (!frameOwners.has(id)) {
        for (const instance of entry.instances || [key]) {
          const alias = kind + ':' + instance + ':' + state;
          if (byState.has(alias)) throw new Error('Duplicate visual instance: ' + instance);
          byState.set(alias, entry);
        }
      }
    }
    for (const definition of definitions) {
      const token = definition.kind + ':' + definition.key + ':' + definition.state;
      const frames = definition.frames.map(id => byId.get(id));
      const npcScope = NPC_WALK_SCOPES[definition.key];
      const rooms = npcScope?.rooms || WALK_ROOMS[definition.key];
      const sourceRoot = npcScope ? npcScope.sourceRoot : definition.key === 'daniels-work' ? ASSET_ROOT_V012 : ASSET_ROOT_V013;
      if (byState.has(token) || byCycle.has(token) || frames.some(frame => !frame)
        || frames.some(frame => frame.kind !== definition.kind || frame.key !== definition.key
          || frame.state !== definition.state || !frame.path.startsWith(sourceRoot)
          || frame.heldGrip || frame.sourceFacing !== (npcScope?.sourceFacing || 1) || !frame.rooms?.length
          || new Set(frame.rooms).size !== frame.rooms.length
          || frame.rooms.some(room => !rooms.includes(room))
          || (npcScope ? JSON.stringify(frame.actors) !== JSON.stringify(npcScope.actors)
            || JSON.stringify(frame.rooms) !== JSON.stringify(npcScope.rooms) : frame.actors !== undefined))
        || frames.some(frame => JSON.stringify(frame.rooms) !== JSON.stringify(frames[0].rooms))) {
        throw new Error('Incomplete or incompatible Covenant walk cycle: ' + definition.id);
      }
      const cycle = Object.freeze({ id: definition.id, kind: definition.kind, key: definition.key,
        state: definition.state, angularFrequency: definition.angularFrequency,
        ...(npcScope ? { consumer: 'npc', actors: npcScope.actors } : {}),
        ...(npcScope?.sourceFacing ? { sourceFacing: npcScope.sourceFacing } : {}),
        frames: Object.freeze(frames), rooms: frames[0].rooms });
      byCycle.set(token, cycle);
    }
    // Walter's asymmetric left-hand state requires both independently drawn
    // views. A one-sided production can never claim a complete admission.
    const injured = ['walter-injured-right', 'walter-injured-left'].map(key => byCycle.get('human:' + key + ':walk'));
    if (injured.some(Boolean) && !injured.every(Boolean)) throw new Error('V025 requires both Walter directions');
    const allowed = (entry, room, actorId) => entry && (!entry.rooms || entry.rooms.includes(room))
      && (!entry.actors || entry.actors.includes(actorId))
      && (!NPC_WALK_SCOPES[entry.key]?.actorRooms || NPC_WALK_SCOPES[entry.key].actorRooms[actorId] === room);
    const cycleFor = (kind, key, state = 'idle', room = null, actorId = null) => {
      const cycle = byCycle.get(kind + ':' + key + ':' + state);
      return allowed(cycle, room, actorId) ? cycle : null;
    };
    return Object.freeze({ entries: Object.freeze([...byId.values()]),
      cycles: Object.freeze([...byCycle.values()]),
      get: id => byId.get(id) || null, cycle: cycleFor,
      resolve: (kind, key, state = 'idle', room = null, time = 0, actorId = null) => {
        const entry = byState.get(kind + ':' + key + ':' + state);
        if (entry?.surfaceKind && entry.rooms[entry.instances.indexOf(key)] !== room) return null;
        if (entry) return allowed(entry, room, actorId) ? entry : null;
        const cycle = cycleFor(kind, key, state, room, actorId);
        if (!cycle || !finite(time)) return null;
        const turn = time * cycle.angularFrequency / (2 * Math.PI);
        const phase = ((turn % 1) + 1) % 1;
        return cycle.frames[Math.floor(phase * cycle.frames.length)];
      } });
  }

  function createRegistry({ ImageClass = root.Image, fetcher = root.fetch?.bind(root), manifest = null } = {}) {
    let compiled = compileManifest({ schemaVersion: 1, release: '0.11.0', assets: [] });
    let status = 'empty', error = null, pending = null;
    const images = new Map();
    function useManifest(raw) {
      const next = compileManifest(raw); // Rejection never partially replaces the admitted set.
      compiled = next; images.clear(); status = 'ready'; error = null;
      return compiled.entries.length;
    }
    if (manifest) useManifest(manifest);
    function load() {
      if (status === 'ready') return Promise.resolve(compiled.entries.length);
      if (pending) return pending;
      if (!fetcher) return Promise.resolve(0);
      status = 'loading';
      pending = fetcher(MANIFEST_URL, { credentials: 'same-origin' })
        .then(response => { if (!response.ok) throw new Error('Sprite manifest unavailable'); return response.json(); })
        .then(useManifest).catch(reason => { status = 'unavailable'; error = String(reason.message || reason); return 0; });
      return pending;
    }
    function imageFor(entry) {
      if (!entry || !ImageClass) return null;
      let item = images.get(entry.id);
      if (!item) {
        const image = new ImageClass();
        item = { image, status: 'loading' }; images.set(entry.id, item);
        image.onload = () => { item.status = image.naturalWidth === entry.width && image.naturalHeight === entry.height ? 'ready' : 'invalid-size'; };
        image.onerror = () => { item.status = 'unavailable'; };
        image.decoding = 'async';
        image.src = entry.path;
      }
      return item.status === 'ready' ? item.image : null;
    }
    function cycleFrames(cycle) {
      const peerKey = NPC_WALK_SCOPES[cycle.key]?.pairedKey;
      if (!peerKey) return cycle.frames;
      const peer = compiled.cycles.find(row => row.kind === cycle.kind && row.key === peerKey && row.state === cycle.state);
      return [...cycle.frames, ...peer.frames];
    }
    return Object.freeze({ load, useManifest,
      entries: () => compiled.entries,
      entry: (kind, key, state = 'idle', room = null, time = 0, actorId = null) => compiled.resolve(kind, key, state, room, time, actorId),
      sprite: (kind, key, state = 'idle', room = null, time = 0, actorId = null) => {
        const cycle = compiled.cycle(kind, key, state, room, actorId);
        // A partial load must never produce alternating PNG/procedural phases.
        if (cycle && cycleFrames(cycle).map(imageFor).some(image => !image)) return null;
        const entry = compiled.resolve(kind, key, state, room, time, actorId), image = imageFor(entry);
        return image ? { entry, image, ...(cycle ? { cycle: cycle.id, consumer: cycle.consumer || 'player' } : {}) } : null;
      },
      inspect: () => ({ status, error, admitted: compiled.entries.length,
        cycles: compiled.cycles.map(cycle => ({ id: cycle.id, key: cycle.key, rooms: cycle.rooms,
          consumer: cycle.consumer || 'player', actors: cycle.actors || [], angularFrequency: cycle.angularFrequency,
          frames: cycle.frames.map(frame => frame.id),
          ...(cycle.sourceFacing ? { sourceFacing: cycle.sourceFacing } : {}),
          ready: cycleFrames(cycle).every(frame => images.get(frame.id)?.status === 'ready') })),
        images: [...images].map(([id, value]) => ({ id, status: value.status })) }) });
  }
  const api = Object.freeze({ ASSET_ROOT, ASSET_ROOT_V012, ASSET_ROOT_V013, ASSET_ROOT_V014, ASSET_ROOT_V015, ASSET_ROOT_V016, ASSET_ROOT_V017, WALK_ROOMS, NPC_WALK_SCOPES,
    MANIFEST_URL, compileManifest, createRegistry });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.CovenantSpriteRegistryV011 = api;
    root.CovenantSpritesV011 = createRegistry({ manifest: root.CovenantSpriteManifestV011 || null });
    root.CovenantSpritesV011.load();
  }
})(globalThis);
