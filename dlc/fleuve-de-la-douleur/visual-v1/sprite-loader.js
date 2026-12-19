/* Optional PNG presentation. One complete image per asset; no atlas cells.
 * This module owns only decoded images and renderer observations, never saves. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    try {
      root.ROP_SPRITES = api.createRegistry(root.ROP_SPRITE_MANIFEST, {
        Image: root.Image,
        baseURL: root.document && root.document.baseURI,
        createImageBitmap: typeof root.createImageBitmap === 'function'
          ? root.createImageBitmap.bind(root) : null
      });
    } catch (error) {
      root.ROP_SPRITES = api.createRegistry({ schema: 1, id: 'river-of-pain-visual-v1', assets: [] });
      root.ROP_SPRITES.error = String(error.message || error);
    }
  }
})(globalThis, function () {
  'use strict';
  const categories = {
    person: new Set(['idle', 'crouch', 'stowed', 'walk1', 'walk2', 'walk3', 'walk4', 'sneak1', 'sneak2', 'sneak3', 'sneak4',
      'run1', 'run2', 'run3', 'run4']),
    creature: new Set(['idle']),
    weapon: new Set(['inventory']),
    prop: new Set(['static']),
    item: new Set(['inventory'])
  };
  const itemIds = new Set(['cell', 'wire', 'casing', 'decoy', 'ration', 'medkit', 'ammo', 'flare',
    'tracker', 'weld', 'light']);
  // Fixed v0.9 resident identities. A unit check compares this admission rule
  // against the recovered data.js definitions; it is not a new population.
  const residentAccessories = Object.freeze({ vale: 'tools', rhee: 'mug', arden: 'tablet',
    becker: 'tablet', ferris: 'tools', corban: 'tablet', hale: 'tools', doran: 'tablet',
    sato: 'linen', bell: 'tools', kent: 'tablet', voss: 'tablet' });
  // Body envelopes measured from the frozen v0.9 renderer, in its local model
  // coordinates. They exclude cast shadows and captions; all four values are
  // meaningful, including wall mounting and wheel bottoms below the origin.
  // A test derives the corresponding geometry from the native Canvas calls.
  const propEnvelopeRows = {
    'natal-unit': [-93, 111, -109, 3], 'white-monitor': [-26, 27, -103, 0],
    microscope: [-40, 50, -78, 0], 'fire-cabinet': [-31, 31, -128, -26],
    oxygen: [-18, 18, -99, 1], 'privacy-screen': [-57, 57, -154, 3],
    gurney: [-77, 77, -82, 5], 'glass-cabinet': [-57, 57, -154, 3],
    'medical-cross': [-25, 25, -142, -90], sink: [-50, 60, -107, 0],
    'hose-reel': [-37, 37, -107, -4], 'tool-board': [-53, 53, -139, -78],
    'hand-truck': [-37, 38, -100, 11], 'cable-spool': [-51, 51, -67, -9],
    'tape-reel': [-51, 51, -142, -84], radio: [-40, 50, -135, 0],
    monitor: [-40, 50, -78, 0], locker: [-45, 45, -158, 0],
    chair: [-24, 24, -86, 0], 'wall-clock': [-25, 25, -159, -109],
    'warning-board': [-36, 36, -148, -99], noticeboard: [-36, 36, -148, -99],
    plant: [-33, 33, -101.8414519259386, 0], 'hanging-coat': [-36, 36, -145, -33],
    'lab-bench': [-77, 77, -114, -3], 'pump-motor': [-70, 79, -83, 0],
    bench: [-64, 61, -69, 0], vending: [-41, 51, -176, 0],
    rack: [-62, 62, -170, 1], shelf: [-62, 62, -170, 1], medicine: [-62, 62, -170, 1],
    cupboard: [-45, 45, -158, 0], fridge: [-45, 45, -158, 0],
    table: [-87, 90, -57, 0], stove: [-50, 60, -87, 0], linen: [-41.5, 51.5, -89, 0],
    console: [-40, 50, -78, 0], arcade: [-41, 51, -176, 0], washer: [-52.5, 62.5, -104, 0],
    grille: [-67, 67, -65, 0], hatch: [-52.5, 62.5, -170, 0], crate: [-48, 58, -73, 0],
    gantry: [-110, 123, -237, 0], valve: [-120, 98, -131, 0], turbine: [-112, 112, -173, -1],
    bed: [-81, 81, -40, 9], tank: [-55, 55, -182, 2],
    beacon: [-18, 18, -142, 0], fuel: [-48, 58, -73, 0],
    antenna: [-40, 40, -230, 0], pipe: [-120, 98, -117, 0], cable: [-120, 98, -117, 0],
    gauge: [-25, 25, -159, -109], mug: [-9, 17, -23, 0],
    'vent-cover': [-66, 66, -175, -123], 'cable-tray': [-66, 66, -175, -123],
    barrier: [-62, 60, -68, 0], 'bolt-panel': [-36, 36, -148, -99],
    'pipe-elbow': [-60, 52, -145, -24], 'duct-junction': [-66, 66, -175, -123],
    'kitchen-hood': [-66, 66, -175, -123], 'chain-hoist': [-25, 25, -225, -41],
    window: [-105, 105, -175, -53], shower: [-52.5, 62.5, -170, 0],
    tractor: [-180, 180, -143, 15],
    shuttle: [-230, 230, -178, 11],
    rock: [-86, 89, -73, 3],
    'rock-fragment': [-25, 35, -32, 0],
    'survey-stake': [-64, 64, -124, 4],
    screen: [-90, 90, -160, -56],
    map: [-90, 90, -160, -56],
    'radio-mast': [-64, 64, -266, 0],
    'hab-door': [-45, 45, -158, 0],
    'door-plaque': [-36, 36, -148, -99],
    drawing: [-33, 34, -117, -60],
    toy: [-20, 20, -49, 7],
    photo: [-36, 36, -148, -99],
    tray: [-35, 38, -16, -5],
    tools: [-29, 39, -40, 0],
    pallet: [-48, 58, -73, 0],
    transformer: [-55, 75, -182, 2],
    coil: [-55, 55, -182, 2],
    tower: [-55, 55, -182, 2],
    cocoon: [-38, 38, -170, -6],
    'trace-mark': [-36, 36, -148, -99],
    blanket: [-50, 53, -25, 2],
    ration: [-29, 39, -40, 0],
    seat: [-64, 61, -69, 0],
    planter: [-110, 115, -84.30515485383202, 19],
    sign: [-85, 85, -170, -130],
    panel: [-40, 50, -78, 0],
    'rifle-case': [-53, 53, -139, -78],
    'rifle-rack': [-58, 58, -134, -11],
    'weapon-rack': [-65, 65, -139, 0]
  };
  const propLayouts = Object.freeze(Object.fromEntries(Object.entries(propEnvelopeRows)
    .map(([kind, [left, right, top, bottom]]) => [kind, Object.freeze({
      left, right, top, bottom, width: right - left, height: bottom - top,
      centerX: (left + right) / 2, mountHeight: -bottom
    })])));
  // Presentation only, in model units. A few crowded wall fixtures need
  // separate mounting points. Keys are exact room placement ids. The sole
  // downward correction returns the briefing case to its declared floor
  // mount. The native fallback draws it at the height of a wall panel.
  const decorativeMounts = Object.freeze({
    'pad-detail-3': Object.freeze([-120, 0]),
    'concourse-set-3': Object.freeze([-24, 0]),
    'concourse-detail-4': Object.freeze([48, 0]),
    'ops-set-2': Object.freeze([56, 0]),
    'ops-set-4': Object.freeze([-24, -128]),
    'ops-detail-1': Object.freeze([0, -64]),
    'briefing-set-1': Object.freeze([-68, 0]),
    'briefing-detail-1': Object.freeze([150, 78]),
    'briefing-detail-2': Object.freeze([0, -64]),
    'briefing-detail-3': Object.freeze([-40, 0]),
    'hab-detail-2': Object.freeze([-112, 0]),
    'mess-detail-0': Object.freeze([104, 0]),
    'recreation-set-0': Object.freeze([24, 0]),
    'med-detail-2': Object.freeze([-48, 0]),
    'med-v09-15': Object.freeze([0, -80]),
    'isolation-detail-0': Object.freeze([144, 0]),
    'science-set-3': Object.freeze([56, 0]),
    'science-detail-0': Object.freeze([-92, 0]),
    'science-detail-1': Object.freeze([-36, 0]),
    'science-detail-2': Object.freeze([48, 0]),
    'records-detail-2': Object.freeze([0, -64]),
    'garage-detail-2': Object.freeze([48, 0]),
    'garage-detail-3': Object.freeze([96, 0]),
    'stores-detail-1': Object.freeze([40, 0]),
    'power-set-3': Object.freeze([-72, 0]),
    'power-set-4': Object.freeze([104, 0]),
    'power-detail-4': Object.freeze([-32, -40]),
    'pump-detail-2': Object.freeze([40, 0]),
    'service-detail-2': Object.freeze([0, -96]),
    'service-detail-3': Object.freeze([0, -96]),
    'road-detail-2': Object.freeze([-120, 0]),
    'processor6-detail-1': Object.freeze([-80, 0]),
    'approach-detail-2': Object.freeze([136, 0]),
    'coolant-set-2': Object.freeze([-56, 0]),
    'vent_med-detail-0': Object.freeze([0, -48]),
    'vent_med-detail-2': Object.freeze([0, -48]),
    'vent_med-detail-4': Object.freeze([112, 0]),
    'vent_survey-detail-0': Object.freeze([8, -96]),
    'vent_survey-detail-1': Object.freeze([-104, -96]),
    'refuge-detail-3': Object.freeze([80, 0]),
    'hangar-detail-0': Object.freeze([-96, 0]),
    'shuttle-set-2': Object.freeze([72, 0]),
    'shuttle-detail-0': Object.freeze([-80, 0]),
    'wash-detail-0': Object.freeze([-88, -128]),
    'wash-detail-4': Object.freeze([-24, -104]),
    'pantry-set-4': Object.freeze([-48, 0]),
    'workshop-set-0': Object.freeze([-108, 0]),
    'wash-detail-1': Object.freeze([-40, -32]),
    'relay-detail-4': Object.freeze([72, 0]),
    'clinic_store-detail-3': Object.freeze([32, 0]),
    'biomed-set-5': Object.freeze([-144, 0]),
    'drain-set-1': Object.freeze([-160, 0])
  });
  const identifier = /^[a-z][a-z0-9_-]{0,95}$/;
  const fileName = /^assets\/[a-z0-9][a-z0-9_/-]*\.png$/;
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  function requireValue(condition, message) {
    if (!condition) throw new Error('Sprite manifest: ' + message);
  }
  function validateManifest(manifest) {
    requireValue(record(manifest) && manifest.schema === 1, 'schema must be 1.');
    requireValue(manifest.id === 'river-of-pain-visual-v1', 'unexpected visual identity.');
    requireValue(Array.isArray(manifest.assets) && manifest.assets.length <= 512, 'assets must be a bounded array.');
    const ids = new Set(), coverage = new Set(), walkers = new Set();
    for (const asset of manifest.assets) {
      requireValue(record(asset) && identifier.test(asset.id || ''), 'invalid asset id.');
      requireValue(!ids.has(asset.id), 'duplicate id: ' + asset.id);
      ids.add(asset.id);
      requireValue(typeof asset.file === 'string' && fileName.test(asset.file)
        && !asset.file.includes('//') && !asset.file.split('/').some(part => !part || part === '.' || part === '..'),
      'asset paths must name relative PNG files under assets/.');
      requireValue(Object.hasOwn(categories, asset.category) && categories[asset.category].has(asset.pose),
        'unsupported category or pose for ' + asset.id);
      requireValue(Array.isArray(asset.targetIds) && asset.targetIds.length > 0 && asset.targetIds.length <= 64
        && asset.targetIds.every(id => typeof id === 'string' && identifier.test(id))
        && new Set(asset.targetIds).size === asset.targetIds.length, 'invalid targetIds for ' + asset.id);
      requireValue(['person', 'creature'].includes(asset.category)
        ? asset.facing === 1 || asset.facing === -1 : asset.facing === 0,
      'facing must be 1/-1 for actors, 0 for objects and inventory.');
      requireValue(finite(asset.height) && asset.height > 0 && asset.height <= 2048, 'invalid display height.');
      if (Object.hasOwn(asset, 'groundClearance'))
        requireValue(['run1', 'run3'].includes(asset.pose) && finite(asset.groundClearance)
          && asset.groundClearance > 0 && asset.groundClearance <= asset.height * .25,
        'ground clearance is reserved for the two airborne sprint poses.');
      const b = asset.bounds, a = asset.anchor;
      requireValue(record(b) && ['x', 'y', 'w', 'h'].every(key => Number.isInteger(b[key]))
        && b.x >= 0 && b.y >= 0 && b.w > 0 && b.h > 0, 'invalid alpha bounds.');
      requireValue(record(a) && finite(a.x) && finite(a.y)
        && a.x >= b.x && a.x <= b.x + b.w && a.y >= b.y && a.y <= b.y + b.h,
      'anchor must be inside the declared image bounds (bottom edge allowed).');
      if (asset.category === 'prop') for (const id of asset.targetIds) {
        if (!Object.hasOwn(propLayouts, id)) continue;
        requireValue(Math.abs(asset.height - propLayouts[id].height) < 1e-6,
          'decorative prop height must match its native body envelope: ' + id);
        requireValue(Math.abs(a.x - (b.x + b.w / 2)) < 1e-6 && a.y === b.y + b.h,
          'decorative prop anchor must be the bottom centre of its alpha bounds: ' + id);
      }
      requireValue(['none', 'pulse', 'flame'].includes(asset.weapon), 'invalid weapon selector.');
      requireValue(!['creature', 'prop', 'item'].includes(asset.category) || asset.weapon === 'none',
        'creatures, props and inventory items cannot carry a weapon selector.');
      requireValue(asset.category !== 'item' || asset.targetIds.every(id => itemIds.has(id)),
        'inventory items must target a native life item or equipment control.');
      requireValue(asset.category !== 'weapon' || ['pulse', 'flame'].includes(asset.weapon),
        'inventory weapon selector must be pulse or flame.');
      const gait = asset.pose.slice(0, -1);
      if (['sneak', 'walk', 'run'].includes(gait)) {
        const actors = gait === 'walk' ? ['anne', 'newt', 'brackett', 'paris'] : ['anne', 'newt'];
        requireValue(asset.targetIds.length === 1 && actors.includes(asset.targetIds[0])
          && asset.weapon === 'none' && asset.facing === 1, 'walk frames must be right-facing individual unarmed poses.');
        walkers.add([asset.targetIds[0], asset.state, gait].join('|'));
      }
      if (Object.hasOwn(asset, 'accessory'))
        requireValue(asset.category === 'person' && asset.pose === 'idle' && asset.weapon === 'none'
          && typeof asset.accessory === 'string'
          && asset.targetIds.every(id => Object.hasOwn(residentAccessories, id)
            && residentAccessories[id] === asset.accessory),
        'accessory must match the native tool of each targeted idle, unarmed resident.');
      const lateOutfit = asset.state === 'late' && asset.category === 'person'
        && asset.targetIds.length === 1 && asset.targetIds[0] === 'newt'
        && asset.weapon === 'none' && asset.facing === 1 && asset.pose !== 'stowed';
      requireValue(asset.state === 'normal' || lateOutfit || asset.state === 'dead'
        && asset.category === 'creature' && asset.pose === 'idle'
        && asset.targetIds.every(id => ['adult', 'facehugger'].includes(id)),
      'only normal images, Newt’s late wardrobe or explicit native creature dead states are admitted.');
      requireValue(record(asset.fidelity) && typeof asset.fidelity.status === 'string'
        && asset.fidelity.status.length > 0 && asset.fidelity.status.length <= 120
        && typeof asset.fidelity.note === 'string' && asset.fidelity.note.length <= 2400,
      'fidelity needs a status and a note.');
      requireValue(typeof asset.sha256 === 'string' && /^[a-f0-9]{64}$/.test(asset.sha256), 'invalid SHA-256.');
      for (const id of asset.targetIds) {
        const key = [asset.category, id, asset.pose, asset.weapon, asset.state, asset.facing].join('|');
        requireValue(!coverage.has(key), 'ambiguous visual coverage: ' + key);
        coverage.add(key);
      }
    }
    for (const key of walkers) {
      const [id, state, gait] = key.split('|');
      for (let n = 1; n <= 4; n++) {
        requireValue(coverage.has(['person', id, gait + n, 'none', state, 1].join('|')),
          'incomplete walk cycle: ' + key);
      }
    }
    return manifest;
  }
  function createRegistry(input, options) {
    options = options || {};
    const manifest = validateManifest(input);
    const entries = manifest.assets.map(asset => ({ asset, image: null, status: 'pending', error: null }));
    const listeners = new Set(), observations = new WeakMap();
    const ImageClass = options.Image;
    const announce = entry => {
      for (const listener of listeners) {
        try { listener(entry); } catch (_) { /* Presentation listeners cannot stop gameplay. */ }
      }
    };
    const load = entry => new Promise(resolve => {
      if (typeof ImageClass !== 'function' || !options.baseURL) {
        entry.status = 'error'; entry.error = 'Image loading is unavailable.'; resolve(entry); return;
      }
      const image = new ImageClass();
      entry.image = image;
      let done = false;
      const dimensionsFit = () => {
        const b = entry.asset.bounds, a = entry.asset.anchor;
        return image.naturalWidth > 0 && image.naturalHeight > 0
          && b.x + b.w <= image.naturalWidth && b.y + b.h <= image.naturalHeight
          && a.x <= image.naturalWidth && a.y <= image.naturalHeight;
      };
      const finish = error => {
        if (done) return;
        done = true;
        const valid = dimensionsFit();
        entry.status = !error && valid ? 'ready' : 'error';
        entry.error = entry.status === 'error' ? String(error || 'PNG dimensions do not contain the declared bounds.') : null;
        announce(entry); resolve(entry);
      };
      image.decoding = 'async';
      image.onload = () => {
        Promise.resolve().then(() => typeof image.decode === 'function' ? image.decode() : undefined)
          .then(async () => {
            if (!dimensionsFit() || typeof options.createImageBitmap !== 'function') {
              finish(); return;
            }
            // Preserve and verify the original full PNG, then retain only a
            // bounded whole-image render texture. Authored pixel coordinates
            // still calibrate scale/anchors; no source file or crop changes.
            const width = image.naturalWidth, height = image.naturalHeight, url = image.src;
            const factor = Math.min(1, 1024 / Math.max(width, height));
            const textureWidth = Math.max(1, Math.round(width * factor));
            const textureHeight = Math.max(1, Math.round(height * factor));
            let bitmap;
            try {
              bitmap = await options.createImageBitmap(image, {
                resizeWidth: textureWidth, resizeHeight: textureHeight, resizeQuality: 'high'
              });
              if (!bitmap || bitmap.width !== textureWidth || bitmap.height !== textureHeight)
                throw new Error('Render texture dimensions differ from the requested whole image.');
              // UI icons still use the original URL. Source dimensions stay
              // explicit and distinct from the resident texture dimensions.
              Object.defineProperties(bitmap, {
                src: { value: url }, naturalWidth: { value: width }, naturalHeight: { value: height }
              });
              entry.image = bitmap;
              entry.texture = { width: textureWidth, height: textureHeight, sourceWidth: width, sourceHeight: height };
              finish();
              image.onload = image.onerror = null;
              if (typeof image.removeAttribute === 'function') image.removeAttribute('src');
            } catch (error) {
              try { if (bitmap && typeof bitmap.close === 'function') bitmap.close(); } catch (_) {}
              throw error;
            }
          }).catch(finish);
      };
      image.onerror = () => finish('PNG could not be loaded.');
      try { image.src = new URL(entry.asset.file, options.baseURL).href; } catch (error) { finish(error); }
    });
    // Decoding every full-resolution PNG at once can exhaust Chromium's
    // decoded-image budget. Keep four image requests/decodes in flight while
    // retaining the authored PNG bytes, dimensions and fallback behavior.
    let nextEntry = 0;
    const jobs = Array.from({ length: Math.min(4, entries.length) }, async () => {
      while (nextEntry < entries.length) await load(entries[nextEntry++]);
    });
    // Admit a cycle as a single unit. A pending or failed frame must not
    // make the actor alternate between two render styles on every step.
    const cycles = new Map();
    for (const entry of entries) {
      const { pose, targetIds } = entry.asset;
      if (!['sneak', 'walk', 'run'].includes(pose.slice(0, -1))) continue;
      const key = [targetIds[0], entry.asset.state, pose.slice(0, -1)].join('|');
      if (!cycles.has(key)) cycles.set(key, []);
      cycles.get(key)[Number(pose.slice(-1)) - 1] = entry;
    }
    const registry = {
      manifest,
      entries,
      propLayouts, decorativeMounts,
      settled: Promise.all(jobs).then(() => entries),
      subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
      walking(id, phase, state = 'normal', crouch = false, sprint = false) {
        const frames = cycles.get([id, state, crouch ? 'sneak' : sprint ? 'run' : 'walk'].join('|'));
        if (!frames || !Number.isFinite(phase) || phase < 0 || frames.some(e => e.status !== 'ready')) return null;
        // The simulation integrates walk in radians as distance / 18.
        return frames[Math.floor(phase * frames.length / (2 * Math.PI)) % frames.length];
      },
      select(query) {
        const matches = entries.filter(entry => entry.status === 'ready'
          && entry.asset.category === query.category && entry.asset.targetIds.includes(query.targetId)
          && entry.asset.pose === query.pose && entry.asset.weapon === query.weapon
          && entry.asset.state === query.state
          && (entry.asset.accessory || null) === (query.accessory || null));
        return matches.find(entry => entry.asset.facing === query.facing) || matches[0] || null;
      },
      /* Samples coordinates and authored walk phase without changing the entity.
       * A resumed actor with an unknown nonzero phase keeps its original pose for
       * the first observation. No animation frames are fabricated. */
      moving(renderer, key, body) {
        let states = observations.get(renderer);
        if (!states) { states = new Map(); observations.set(renderer, states); }
        const state = renderer.fidelitySim?.s;
        const sample = { x: body.x, z: body.z, walk: body.walk || 0, stamina: body.stamina,
          room: state?.room, chapter: state?.chapter, elapsed: state?.elapsed };
        const previous = states.get(key);
        const local = previous && previous.room === sample.room && previous.chapter === sample.chapter;
        const changed = local
          ? Math.abs(sample.x - previous.x) > 0.0001 || Math.abs(sample.z - previous.z) > 0.000001
            || Math.abs(sample.walk - previous.walk) > 0.0001
          : Math.abs(sample.walk) > 0.0001;
        // core.js advances walk by speed * dt / 18 only on a successful
        // step. Check both pace and stamina, so walking after a sprint,
        // merely holding Shift at a wall, and spending stamina while
        // walking do not masquerade as running. No input hooks or save data.
        const baseSpeed = state?.character === 'newt' ? 200 : 250;
        sample.sprinting = Boolean(local && !body.crouch && sample.elapsed > previous.elapsed
          && sample.stamina < previous.stamina && (sample.x !== previous.x || sample.z !== previous.z)
          && (sample.walk - previous.walk) * 18 > baseSpeed * 1.2 * (sample.elapsed - previous.elapsed));
        states.set(key, sample);
        return Boolean(changed);
      },
      sprinting(renderer, key) {
        return observations.get(renderer)?.get(key)?.sprinting === true;
      },
      draw(context, entry, placement) {
        if (!entry || entry.status !== 'ready') return false;
        const asset = entry.asset, image = entry.image;
        const unit = asset.height / asset.bounds.h;
        const mirrored = asset.facing && placement.facing && asset.facing !== placement.facing ? -1 : 1;
        context.save();
        try {
          // Lift the entire airborne pose. The shadow and the simulation's
          // contact point stay on the ground throughout the stride.
          context.translate(placement.x, placement.y - (asset.groundClearance || 0) * placement.scale);
          context.scale(placement.scale * mirrored, placement.scale);
          // Draw the complete PNG. Bounds are alpha bounds for scale calibration,
          // never a spritesheet source rectangle.
          context.drawImage(image, -asset.anchor.x * unit, -asset.anchor.y * unit,
            image.naturalWidth * unit, image.naturalHeight * unit);
        } catch (error) {
          entry.status = 'error';
          entry.error = 'PNG draw failed: ' + String(error && error.message || error);
          try { if (typeof image.close === 'function') image.close(); } catch (_) {}
          return false;
        } finally { context.restore(); }
        return true;
      }
    };
    return registry;
  }
  return { validateManifest, createRegistry, propLayouts, decorativeMounts };
});
