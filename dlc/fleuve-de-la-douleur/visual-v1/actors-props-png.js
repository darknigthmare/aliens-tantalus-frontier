/* Install after fidelity-ui.js and before ui.js. Only covered presentation
 * states are replaced; world sorting, model state and persistence stay native. */
(function (root) {
  'use strict';
  const P = root.ROP_Renderer.prototype;
  const roomPlanes = Object.freeze({
    pad: { file: 'planes/pad.png', width: 1672, height: 941 },
    airlock: { file: 'planes/airlock.png', width: 1672, height: 941 },
    concourse: { file: 'planes/concourse.png', width: 1672, height: 941 },
    mess: { file: 'planes/mess.png', width: 1672, height: 941 },
    records: { file: 'planes/records.png', width: 1672, height: 941 },
    pump: { file: 'planes/pump.png', width: 1672, height: 941 },
    wash: { file: 'planes/wash.png', width: 1672, height: 941 },
    garage: { file: 'planes/garage.png', width: 1672, height: 941 },
    ops: { file: 'planes/ops.png', width: 1672, height: 941 },
    hab: { file: 'planes/hab.png', width: 1672, height: 941 },
    recreation: { file: 'planes/recreation.png', width: 1672, height: 941 },
    isolation: { file: 'planes/isolation.png', width: 1672, height: 941 },
    science: { file: 'planes/science.png', width: 1672, height: 941 },
    survey: { file: 'planes/survey.png', width: 1672, height: 941 },
    stores: { file: 'planes/stores.png', width: 1672, height: 941 },
    service: { file: 'planes/service.png', width: 1672, height: 941 },
    briefing: { file: 'planes/briefing.png', width: 1672, height: 941 },
    jorden: { file: 'planes/jorden.png', width: 1672, height: 941 },
    power: { file: 'planes/power.png', width: 1672, height: 941 },
    road: { file: 'planes/road.png', width: 1672, height: 941 },
    plateau: { file: 'planes/plateau.png', width: 1672, height: 941 },
    derelict: { file: 'planes/derelict.png', width: 1672, height: 941 },
    processor6: { file: 'planes/processor6.png', width: 1672, height: 941 },
    approach: { file: 'planes/approach.png', width: 1672, height: 941 },
    lift: { file: 'planes/lift.png', width: 1672, height: 941 },
    hive: { file: 'planes/hive.png', width: 1672, height: 941 },
    coolant: { file: 'planes/coolant.png', width: 1672, height: 941 },
    vent_hab: { file: 'planes/vent_hab.png', width: 1672, height: 941 },
    vent_med: { file: 'planes/vent_med.png', width: 1672, height: 941 },
    vent_survey: { file: 'planes/vent_survey.png', width: 1672, height: 941 },
    refuge: { file: 'planes/refuge.png', width: 1672, height: 941 },
    hangar: { file: 'planes/hangar.png', width: 1672, height: 941 },
    shuttle: { file: 'planes/shuttle.png', width: 1672, height: 941 },
    relay: { file: 'planes/relay.png', width: 1672, height: 941 },
    clinic_store: { file: 'planes/clinic_store.png', width: 1672, height: 941 },
    pantry: { file: 'planes/pantry.png', width: 1672, height: 941 },
    biomed: { file: 'planes/biomed.png', width: 1672, height: 941 },
    aerial: { file: 'planes/aerial.png', width: 1672, height: 941 },
    workshop: { file: 'planes/workshop.png', width: 1672, height: 941 },
    drain: { file: 'planes/drain.png', width: 1672, height: 941 },
    nest: { file: 'planes/nest.png', width: 1672, height: 941 },
    armory: { file: 'planes/armory.png', width: 1672, height: 941 },
    derelict_gallery: { file: 'planes/derelict_gallery.png', width: 1672, height: 941 },
    pilot_chamber: { file: 'planes/pilot_chamber.png', width: 1672, height: 941 },
    egg_vault: { file: 'planes/egg_vault.png', width: 1672, height: 941 },
    med: { file: 'planes/med.png', width: 1672, height: 941 },
    greenhouse: { file: 'planes/greenhouse.png', width: 1774, height: 887 }
  });
  // Passing a painted study through the existing wall layer preserves all live
  // floor, threshold, fog, foreground and character draws. Cache only the last
  // three rooms, including failed requests, so a missing PNG never spins.
  const plates = new Map();
  function plateFor(roomId) {
    if (!Object.hasOwn(roomPlanes, roomId) || !root.Image) return null;
    const plate = roomPlanes[roomId];
    let image = plates.get(roomId);
    if (!image) {
      image = new root.Image();
      image.decoding = 'async';
      image.src = new URL(plate.file, root.document.baseURI).href;
      if (plates.size >= 3) plates.delete(plates.keys().next().value);
    } else plates.delete(roomId);
    plates.set(roomId, image);
    return image.complete && image.naturalWidth === plate.width && image.naturalHeight === plate.height ? image : null;
  }

  const originalArchitecture = P.architecture;
  P.architecture = function (room, state) {
    originalArchitecture.call(this, room, state);
    const image = plateFor(room.id);
    if (!image) return;
    const exterior = room.kind === 'exterior';
    const g = this.ctx, w = this.w, h = this.h, unit = this.scale;
    const top = exterior ? 0 : h * room.architecture.ceilingRatio + 18 * unit;
    const bottom = h * .681 - (exterior ? 0 : 18 * unit);
    const height = bottom - top;
    if (!(height > 0 && w > 0 && unit > 0)) return;
    const travel = Math.max(0, room.width * unit - w);
    const fraction = travel > 0 ? Math.max(0, Math.min(1, this.cam * unit / travel)) : .5;
    const drift = Math.min(travel * (exterior ? .11 : .23), w * .17);
    const scale = Math.max((w + drift) / image.naturalWidth, height / image.naturalHeight);
    const span = scale * image.naturalWidth, full = scale * image.naturalHeight;
    const offset = (span - w) * .5 + (fraction - .5) * drift;
    const live = root.ROP_COLONY.isPowered(state, room);
    g.save();
    try {
      g.beginPath(); g.rect(0, top, w, height); g.clip();
      g.drawImage(image, -offset, top - (full - height) * (exterior ? .37 : .44), span, full);
      const veil = g.createLinearGradient(0, top, 0, bottom);
      veil.addColorStop(0, '#03151f40'); veil.addColorStop(.38, '#03212d18'); veil.addColorStop(1, '#061921b0');
      g.fillStyle = veil; g.fillRect(0, top, w, height);
      if (!live) { g.fillStyle = '#041520a3'; g.fillRect(0, top, w, height); }
    } catch { return; }
    finally { g.restore(); }
    if (exterior) return;
    // Near window supports scroll at the speed of the extensible architecture
    // and stay anchored at the floor seam. The distant painting moves slowly.
    const spacing = room.width * unit / room.architecture.wallModules;
    if (spacing > 0) for (let x = -(this.cam * unit % spacing); x < w; x += spacing) {
      this.rect(x, top, 10 * unit, height, '#11252b', '#67807b');
      for (let y = top + 20 * unit; y < bottom; y += 65 * unit)
        this.circle(x + 5 * unit, y, 1.6 * unit, '#a3b8a188');
    }
    const sign = this.project(room.width * .52, .25).x;
    this.rect(sign - 145 * unit, top + 11 * unit, 290 * unit, 27 * unit, '#14282feb', '#869c7655');
    this.text(room.name.toUpperCase(), sign, top + 29 * unit, 11 * unit, '#c4d1b4', 'center');
  };


  const originalPerson = P.person, originalResident = P.resident;
  const originalProp = P.prop, originalExtraProp = P.extraProp;
  const propKinds = new Set(['case', 'glass', 'egg', 'sealed-egg', 'egg-bed', 'specimen']);
  // Keep the per-door address derived by render.js from the placement id.
  function housingLabel(prop) {
    const seed = [...prop.id].reduce((value, letter) => (value * 31 + letter.charCodeAt(0)) >>> 0, 97);
    return 'HAB ' + (seed % 50 + 1);
  }
  const propCaptions = Object.freeze({
    'weapon-rack': ['DOTATION / 6', 0, -146, 9, '#d2d8b6'],
    'natal-unit': ['UNITÉ OBSTÉTRICALE', 0, -123, 9, '#d4dfc8'],
    'fire-cabinet': ['FIRE', 0, -112, 8, '#c0cbaa'],
    locker: ['STOCK', 0, -98, 9, '#c3c4a2'],
    cupboard: ['STOCK', 0, -98, 9, '#c3c4a2'],
    fridge: ['STOCK', 0, -98, 9, '#c3c4a2'],
    crate: ['W-Y', 0, -37, 10, '#2d3e39'],
    fuel: ['FUEL', 0, -37, 10, '#2d3e39'],
    'warning-board': ['!', 0, -115, 17, '#daca8c'],
    'hab-door': [housingLabel, 0, -98, 9, '#c3c4a2'],
    drawing: ['HOME', 0, -75, 9, '#667250'],
    tools: ['SERVICE', 0, -18, 7, '#314a3f'],
    pallet: ['W-Y', 0, -37, 10, '#2d3e39'],
    ration: ['FOOD', 0, -18, 7, '#314a3f'],
    sign: ['HADLEY’S HOPE', 0, -144, 13, '#cbd6bc']
  });
  // Mirrors the phase boundary in the native overalls drawing. Both still
  // and moving poses must revert to that drawing when the matching PNG fails.
  function outfit(id, state) {
    return id === 'newt' && state?.phase >= 3 ? 'late' : 'normal';
  }
  P.person = function (body, id, player, multiplier) {
    player = Boolean(player);
    if (multiplier === undefined) multiplier = 1;
    const sprites = root.ROP_SPRITES, sim = this.fidelitySim, state = sim && sim.s;
    // Residents deliberately arrive with id "anne"; their supplied appearance
    // is the real identity. Never replace them with Anne's portrait.
    const identity = body.appearance ? body.appearance.id : id;
    const key = (body.appearance ? 'resident:' : player ? 'player:' : 'person:') + identity;
    const moving = sprites && sprites.moving(this, key, body);
    if (!sprites || !identity || body.aim || body.hurt > 0 || body.hp <= 0
      || body.reload > 0
      || state && state.passages && state.passages.transit
      || player && state && state.status === 'dead'
      || player && sim && sim.cooldown > 0) return originalPerson.call(this, body, id, player, multiplier);
    const armed = !body.appearance && (id === 'brackett' || id === 'paris');
    const weapon = armed && !body.stowed ? player && state
      ? root.ROP_ARMORY.active(state) : 'pulse' : 'none';
    // Crouching is a real body state, including when a Marine has put away
    // their weapon. A standing stowed PNG cannot represent that lower pose.
    const pose = body.crouch ? 'crouch' : body.stowed ? 'stowed' : 'idle';
    const facing = body.facing || 1, wardrobe = outfit(identity, state);
    // A low step uses the same distance clock as an upright one. Standing
    // back up never resets that clock. Stationary crouch remains a still.
    const entryForMotion = moving && !this.reduced && player && !body.appearance
      && weapon === 'none' && body.walk > 0
      && sprites.walking(identity, body.walk, wardrobe, Boolean(body.crouch), sprites.sprinting(this, key));
    if (moving && !entryForMotion) return originalPerson.call(this, body, id, player, multiplier);
    let entry = entryForMotion || sprites.select({ category: 'person', targetId: identity,
      pose, weapon, state: wardrobe, facing });
    // In both native person renderers, stowed only changes an armed Marine's
    // hands/weapon. Unarmed standing portraits have the exact idle silhouette.
    // Keep explicit stowed art first; never borrow idle for crouch or motion.
    if (!entry && !armed && body.stowed && !body.crouch)
      entry = sprites.select({ category: 'person', targetId: identity,
        pose: 'idle', weapon: 'none', state: wardrobe, facing });
    if (!entry) return originalPerson.call(this, body, id, player, multiplier);
    const position = this.project(body.x, body.z), scale = this.scale * (.82 + body.z * .28) * multiplier;
    let drawn = false;
    this.ctx.save();
    try {
      this.ellipse(position.x, position.y + 2 * scale, (armed ? 24 : 18) * scale, 5 * scale, '#01080dc0');
      drawn = sprites.draw(this.ctx, entry, { x: position.x, y: position.y, scale, facing });
    } finally { this.ctx.restore(); }
    if (!drawn) return originalPerson.call(this, body, id, player, multiplier);
  };
  // In the dedicated stair view the traveller has free hands. Preserve
  // the connector's own projection, timing and reduced-motion setting.
  // Climbing, boarding, lifts and accompanying residents stay native.
  const originalConnector = P.connectorActor;
  if (originalConnector) P.connectorActor = function (x, y, id, walk, facing = 1, stowed = false) {
    const state = this.fidelitySim?.s, transit = state?.passages?.transit;
    const frame = transit?.stage === 'travel' && transit.type === 'stairs'
      && state.character === id && !this.reduced
      && root.ROP_SPRITES?.walking(id, walk, outfit(id, state));
    if (frame) {
      const scale = this.scale * (.82 + .7 * .28) * 1.02;
      if (root.ROP_SPRITES.draw(this.ctx, frame, { x, y, scale, facing })) return;
    }
    return originalConnector.call(this, x, y, id, walk, facing, stowed);
  };
  if (originalResident) P.resident = function (body, definition, sim) {
    const sprites = root.ROP_SPRITES;
    const waiting = body.wait > 0 || Math.abs(body.x - sim.s.player.x) < 160;
    const cowering = body.alarm > 0 && Math.abs(body.x - definition.refuge.x) < 18;
    const moving = sprites && sprites.moving(this, 'resident-accessory:' + definition.id,
      { ...body, walk: waiting ? 0 : body.walk });
    const entry = sprites && !moving && !cowering && !body.aim && !(body.hurt > 0)
      && !(body.hp <= 0) && !(body.reload > 0)
      && !(sim.s.passages && sim.s.passages.transit)
      && sprites.select({ category: 'person', targetId: definition.id, pose: 'idle',
        weapon: 'none', state: 'normal', facing: body.facing || 1, accessory: definition.tool });
    if (!entry) return originalResident.call(this, body, definition, sim);
    const position = this.project(body.x, body.z), scale = this.scale * (.82 + body.z * .28);
    let drawn = false;
    this.ctx.save();
    try {
      this.ellipse(position.x, position.y + 2 * scale, 18 * scale, 5 * scale, '#01080dc0');
      drawn = sprites.draw(this.ctx, entry,
        { x: position.x, y: position.y, scale, facing: body.facing || 1 });
    } finally { this.ctx.restore(); }
    if (!drawn) return originalResident.call(this, body, definition, sim);
    // The PNG includes the declared tool in the resident's hands. Only this
    // successful draw omits the native tool overlay; proximity labels remain
    // at their exact native coordinates in the same depth-sorted actor pass.
    if (root.ROP_CORE.dist(body, sim.s.player) < 250) {
      const k = this.scale;
      this.text(definition.name, position.x, position.y - (definition.height + 30) * k,
        12 * k, '#d2dccc', 'center');
      this.text(body.alarm > 0 ? 'CHERCHE UN ABRI' : 'E / P · ÉCHANGER',
        position.x, position.y - (definition.height + 14) * k, 8.5 * k,
        body.alarm > 0 ? '#d6aa7b' : '#91bbb0', 'center');
    }
  };
  // A wall gauge is drawn in FIXTURES before the ACTORS tray at the same
  // depth. Leave the actual dial visible through the tray. Preserve intervening
  // actors, native sorting and both full image transforms.
  function gaugeOpening(renderer, room, tray, scale) {
    const sprites = root.ROP_SPRITES, wall = sprites.propLayouts.gauge;
    const gauge = room.props.find(p => p.kind === 'gauge' && p.layer === 'FIXTURES'
      && !p.collidable && !p.footprint && p.z === tray.z);
    if (!gauge) return null;
    const entry = sprites.select({ category: 'prop', targetId: 'gauge',
      pose: 'static', weapon: 'none', state: 'normal', facing: 0 });
    if (!entry) return null;
    const position = renderer.project(gauge.x, gauge.z), bounds = entry.asset.bounds;
    const unit = scale * Math.min(wall.width / bounds.w, wall.height / bounds.h);
    return { x: position.x + wall.centerX * scale, y: position.y + wall.bottom * scale - bounds.h * unit / 2,
      rx: bounds.w * unit / 2, ry: bounds.h * unit / 2 };
  }
  function drawPropImage(prop, room, state) {
    const sprites = root.ROP_SPRITES;
    const layout = sprites && Object.hasOwn(sprites.propLayouts, prop.kind) && sprites.propLayouts[prop.kind];
    if (!sprites || !propKinds.has(prop.kind) && !layout) return false;
    if (layout) {
      // Only a real decorative room prop can use this new presentation. Native
      // objective hardware and interactive containers also call P.prop, but
      // their synthesized bodies retain their own rendering and state cues.
      const source = room && Array.isArray(room.props)
        && room.props.find(row => row.id === prop.id && row.kind === prop.kind);
      if (!source || source.collidable || source.footprint || prop.collidable || prop.footprint) return false;
    }
    const entry = sprites.select({ category: 'prop', targetId: prop.kind,
      pose: 'static', weapon: 'none', state: 'normal', facing: 0 });
    if (!entry) return false;
    if (prop.kind === 'egg-bed') {
      // A single upright egg cannot stand in for the broad collision bed.
      // A separately authored wide floor image may decorate its exact area.
      if (!prop.footprint || entry.asset.bounds.w / entry.asset.bounds.h < 3) return false;
      originalProp.call(this, prop, room, state);
      const back = this.project(prop.x, prop.z - prop.footprint.d / 2);
      const front = this.project(prop.x, prop.z + prop.footprint.d / 2);
      const width = prop.footprint.w * this.scale, depth = front.y - back.y;
      const imageWidth = entry.asset.height * entry.asset.bounds.w / entry.asset.bounds.h;
      const scale = Math.min(this.scale, width / imageWidth, depth / entry.asset.height);
      this.ctx.save();
      try {
        this.ctx.beginPath(); this.ctx.rect(front.x - width / 2, back.y, width, depth); this.ctx.clip();
        sprites.draw(this.ctx, entry, { x: front.x, y: front.y, scale, facing: 0 });
      } finally { this.ctx.restore(); }
      return true;
    }
    // The collidable science specimen is a broad physical cover. Its original
    // footprint drawing stays authoritative; a jar image must not narrow it.
    if (prop.collidable || prop.footprint) return false;
    const position = this.project(prop.x, prop.z), scale = this.scale * (.8 + prop.z * .28);
    if (layout) {
      // The original room projection remains authoritative for gameplay.
      // Apply this offset only after confirming a real nonphysical map prop
      // and a decoded image. A failed draw still uses the native position.
      if (Object.hasOwn(sprites.decorativeMounts, prop.id)) {
        const [dx, dy] = sprites.decorativeMounts[prop.id];
        position.x += dx * this.scale;
        position.y += dy * this.scale;
      }
      const visibleWidth = entry.asset.height * entry.asset.bounds.w / entry.asset.bounds.h;
      // For the survey marks the native envelope also includes a light halo.
      // Scale the metal body to its fitting. The lamp and bloom remain live.
      const signal = prop.kind === 'radio-mast' ? 202 : prop.kind === 'survey-stake' ? 60 : 0;
      const fit = Math.min(signal ? (signal + 13) / entry.asset.height : 1, layout.width / visibleWidth);
      // Preserve aspect ratio and the complete PNG, contained in the native
      // body envelope. A wall clock must not descend to the floor, and a wide
      // generated body must not expand into a neighbouring passage.
      const placement = { x: position.x + layout.centerX * scale,
        y: position.y + layout.bottom * scale, scale: scale * fit, facing: 0 };
      const dial = prop.kind === 'cable-tray' && prop.layer === 'ACTORS'
        && gaugeOpening(this, room, prop, scale);
      let drawn;
      if (dial && Math.abs(placement.x - dial.x) < layout.width * scale / 2 + dial.rx) {
        const c = this.ctx;
        c.save();
        try {
          c.beginPath();
          c.rect(position.x + layout.left * scale, position.y + layout.top * scale,
            layout.width * scale, layout.height * scale);
          c.moveTo(dial.x + dial.rx, dial.y);
          c.ellipse(dial.x, dial.y, dial.rx, dial.ry, 0, 0, Math.PI * 2);
          c.clip('evenodd');
          c.beginPath();
          drawn = sprites.draw(c, entry, placement);
        } finally { c.restore(); }
      } else drawn = sprites.draw(this.ctx, entry, placement);
      if (drawn && Object.hasOwn(propCaptions, prop.kind)) {
        const [label, x, y, size, color] = propCaptions[prop.kind];
        const text = typeof label === 'function' ? label(prop) : label;
        this.ctx.save();
        try { this.text(text, position.x + x * scale, position.y + y * scale, size * scale, color, 'center'); }
        finally { this.ctx.restore(); }
      }
      if (drawn && (signal || ['bed', 'tank', 'beacon', 'antenna'].includes(prop.kind))) {
        // Keep the exact native state surfaces above the illustrated body.
        // In particular a collapse changes the blanket and beacon signal;
        // baking either colour into a static PNG would lose that information.
        this.ctx.save();
        try {
          this.ctx.translate(position.x, position.y); this.ctx.scale(scale, scale);
          if (signal) {
            const powered = root.ROP_COLONY.isPowered(state, room);
            this.rect(-22, -signal - 13, 44, 16, '#193139', '#adc0a0');
            this.rect(-17, -signal - 9, 34, 8, powered ? '#e4deb2' : '#9d7454');
            if (powered) this.glow(0, -signal, 64, '#dbd3a411');
          } else if (prop.kind === 'bed')
            this.rect(-73, -28, 100, 19, state.phase < 2 ? '#566d69' : '#524b3e');
          else if (prop.kind === 'tank') {
            this.rect(-13, -112, 26, 31, '#082e33', '#a7b39c');
            this.rect(-8, -108, 16, 18, '#649e8c');
          } else {
            this.glow(0, -136, 70, state.phase < 2 ? '#d8bd6d20' : '#e0814922');
            this.rect(-14, -138, 28, 10, state.phase < 2 ? '#e4d29e' : '#d79666');
          }
        } finally { this.ctx.restore(); }
      }
      return drawn;
    }
    // The isolation "glass" asset is a wall window, not a door standing on the
    // floor. Native window drawings end 53 model units above their floor anchor.
    const mountHeight = prop.kind === 'glass' ? 53 * scale : 0;
    return sprites.draw(this.ctx, entry, { x: position.x, y: position.y - mountHeight, scale, facing: 0 });
  }
  P.prop = function (prop, room, state) {
    if (!drawPropImage.call(this, prop, room, state)) return originalProp.call(this, prop, room, state);
  };
  P.extraProp = function (prop, room, state) {
    if (drawPropImage.call(this, prop, room, state)) return true;
    return originalExtraProp ? originalExtraProp.call(this, prop, room, state) : false;
  };
  const htmlEscape = value => String(value).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  function itemEntry(id) {
    return root.ROP_SPRITES && root.ROP_SPRITES.select({ category: 'item', targetId: id,
      pose: 'inventory', weapon: 'none', state: 'normal', facing: 0 });
  }
  function itemMarkup(id) {
    const entry = itemEntry(id);
    if (!entry) return '';
    return '<img class="river-item-sprite" data-river-item="' + id + '" src="' + htmlEscape(entry.image.src)
      + '" alt="" aria-hidden="true" style="width:36px;height:36px;object-fit:contain;vertical-align:middle;margin:0 6px">';
  }
  function decorateLifeMarkup(html) {
    for (const [id, definition] of Object.entries(root.ROP_DATA.life.items)) {
      const image = itemMarkup(id);
      if (!image) continue;
      const label = htmlEscape(definition.label);
      html = html.split('<strong>' + label + '</strong>').join('<strong>' + image + label + '</strong>');
      if (root.ROP_LIFE.parts.includes(id)) {
        const safe = Array.from(label).map(character =>
          '\\^$.*+?()[]{}|'.includes(character) ? '\\' + character : character).join('');
        html = html.replace(new RegExp('(<span><b>[0-9]+</b>\\s*)' + safe, 'g'),
          (_, prefix) => prefix + image + label);
      }
    }
    return html;
  }
  function appendItem(element, id, large) {
    const entry = itemEntry(id), document = root.document;
    if (!entry || !element || element.querySelector('[data-river-item="' + id + '"]')) return;
    const image = document.createElement('img');
    image.className = 'river-item-sprite'; image.dataset.riverItem = id;
    image.src = entry.image.src; image.alt = ''; image.setAttribute('aria-hidden', 'true');
    image.style.cssText = large
      ? 'display:block;width:64px;height:48px;object-fit:contain;margin:0 auto 8px'
      : 'width:36px;height:36px;object-fit:contain;vertical-align:middle;margin:0 6px';
    element.prepend(image);
    if (large) {
      const originalIcon = element.querySelector('.kit-icon');
      if (originalIcon) originalIcon.style.display = 'none';
    }
  }
  function decorateInventory() {
    const document = root.document;
    if (!document) return;
    const kitItems = { light: 'light', tracker: 'tracker', weld: 'weld',
      heal: 'medkit', flare: 'flare', decoy: 'decoy' };
    for (const button of document.querySelectorAll('[data-kit]')) {
      const id = kitItems[button.dataset.kit];
      if (id) appendItem(button, id, true);
    }
    const spans = document.querySelectorAll('.parts-row > span');
    for (let index = 0; index < spans.length; index++) appendItem(spans[index], root.ROP_LIFE.parts[index], false);
    for (const button of document.querySelectorAll('[data-supply-take]')) {
      const article = button.closest('article'), label = article && article.querySelector('strong');
      appendItem(label, button.dataset.supplyTake, false);
    }
    const sim = root.ROP_APP && root.ROP_APP.simulation;
    if (sim && sim.character.weapon && root.ROP_ARMORY.active(sim.s) === 'pulse')
      appendItem(document.querySelector('.kit-top > b'), 'ammo', false);
  }
  if (typeof root.ROP_LIFE_UI === 'function') {
    const originalLifeFactory = root.ROP_LIFE_UI;
    root.ROP_LIFE_UI = function (options) {
      const api = originalLifeFactory({
        ...options,
        openDialog: function (kind, title, body) {
          const args = Array.from(arguments);
          if (kind === 'supply' || kind === 'bench') args[2] = decorateLifeMarkup(body);
          const result = options.openDialog.apply(this, args);
          decorateInventory();
          return result;
        }
      });
      const pockets = api.pockets;
      api.pockets = function () {
        // equipment() inserts this markup synchronously; the next microtask
        // decorates the existing controls without adding or changing actions.
        Promise.resolve().then(decorateInventory);
        return decorateLifeMarkup(pockets.apply(this, arguments));
      };
      return api;
    };
  }
  function decorateArsenal() {
    const sprites = root.ROP_SPRITES, document = root.document;
    if (!sprites || !document) return;
    for (const weapon of ['pulse', 'flame']) {
      const button = document.querySelector('[data-armory="' + weapon + '"]');
      const article = button && button.closest('article');
      if (!article || article.querySelector('.river-weapon-sprite')) continue;
      const entry = sprites.select({ category: 'weapon', targetId: weapon,
        pose: 'inventory', weapon, state: 'normal', facing: 0 });
      const label = article.querySelector('.weapon-symbol');
      if (!entry || !label) continue;
      const image = document.createElement('img');
      image.className = 'river-weapon-sprite';
      image.alt = weapon === 'pulse' ? 'M41A — fusil à impulsion' : 'M240 — lance-flammes';
      image.src = entry.image.src;
      image.style.cssText = 'display:block;width:100%;height:112px;object-fit:contain;margin:0 0 8px';
      image.dataset.spriteId = entry.asset.id;
      label.before(image);
    }
  }
  // Decorate the already existing armory dialog. Its controls and entitlement
  // checks are still created by the unmodified v0.9 UI factory.
  if (typeof root.ROP_FIDELITY_UI === 'function') {
    const originalFactory = root.ROP_FIDELITY_UI;
    root.ROP_FIDELITY_UI = function (options) {
      return originalFactory({
        ...options,
        openDialog: function () {
          const result = options.openDialog.apply(this, arguments);
          if (arguments[0] === 'armory') decorateArsenal();
          return result;
        }
      });
    };
  }
  if (root.ROP_SPRITES) {
    root.ROP_SPRITES.subscribe(decorateArsenal);
    root.ROP_SPRITES.subscribe(decorateInventory);
  }

  // The menu uses static studies only. Keep these requests separate from the
  // sprite loader, simulation, save format and rendering of active characters.
  function installPortraits(doc) {
    const menu = doc?.querySelector?.('#menu .menu-actions');
    if (!menu || !doc.createElement || !doc.body) return;
    const dialog = doc.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;
    const studies = [
      {"id": "otto-finch", "name": "Otto Finch", "role": "Prospecteur, l’un des frères Finch.", "group": "Prospection", "file": "portraits/prospection.png", "side": 0},
      {"id": "curtis-finch", "name": "Curtis Finch", "role": "Prospecteur distinct d’Otto.", "group": "Prospection", "file": "portraits/prospection.png", "side": 1},
      {"id": "coughlin", "name": "Sergent Coughlin", "role": "Marine de la garnison.", "group": "La garnison", "file": "portraits/garnison.png", "side": 0},
      {"id": "stamovich", "name": "Soldat Stamovich", "role": "Marine de la garnison.", "group": "La garnison", "file": "portraits/garnison.png", "side": 1},
      {"id": "marvin-draper", "name": "Sergent Marvin Draper", "role": "Marine identifié dans le chapitre 7.", "group": "Équipe de quart", "file": "portraits/quart.png", "side": 0},
      {"id": "yousseff", "name": "Yousseff", "role": "Membre de la garnison cité dans l’extrait.", "group": "Équipe de quart", "file": "portraits/quart.png", "side": 1},
      {"id": "reese", "name": "Dr Reese", "role": "Chercheur de la Compagnie.", "group": "Les chercheurs", "file": "portraits/recherche.png", "side": 0},
      {"id": "hidalgo", "name": "Dr Hidalgo", "role": "Chercheur distinct de Mori et Reese.", "group": "Les chercheurs", "file": "portraits/recherche.png", "side": 1},
      {"id": "monet", "name": "Samantha Monet", "role": "Identité du registre historique, sans profil individuel.", "group": "Arrivées", "file": "portraits/arrivees.png", "side": 0},
      {"id": "tressa", "name": "Tressa", "role": "Pilote du véhicule de descente de Brackett.", "group": "Arrivées", "file": "portraits/arrivees.png", "side": 1},
      {"id": "jernigan", "name": "Jernigan", "role": "Membre de la récupération spatiale.", "group": "Récupération spatiale", "file": "portraits/recuperation.png", "side": 0},
      {"id": "landers", "name": "Landers", "role": "Membre de la récupération.", "group": "Récupération spatiale", "file": "portraits/recuperation.png", "side": 1},
      {"id": "fleet", "name": "Fleet", "role": "Membre de la récupération.", "group": "À bord", "file": "portraits/equipage.png", "side": 0},
      {"id": "moore", "name": "Moore", "role": "Reste au poste de pilotage pendant que les trois autres récupérateurs descendent.", "group": "À bord", "file": "portraits/equipage.png", "side": 1}
    ];
    const open = doc.createElement('button');
    open.type = 'button';
    open.id = 'rop-open-portraits';
    open.textContent = 'VISAGES DU RÉCIT';
    open.setAttribute('aria-haspopup', 'dialog');
    const style = doc.createElement('style');
    style.textContent = [
      '#rop-portraits{padding:clamp(14px,3vw,30px);background:#0e2025;color:var(--ink);border:1px solid #537269;width:min(790px,95vw);max-width:95vw;max-height:95dvh;overflow:auto}',
      '#rop-portraits::backdrop{background:#010809de}',
      '#rop-portraits header,#rop-portraits footer{display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '#rop-portraits header{margin-bottom:18px;color:var(--green);font:12px monospace;letter-spacing:.14em}',
      '#rop-portraits button{padding:11px 14px;font-size:11px;min-height:40px}',
      '#rop-portraits article{display:grid;grid-template-columns:1fr 1fr;gap:clamp(15px,3vw,34px);align-items:center}',
      '#rop-portraits figure{margin:0;overflow:hidden;aspect-ratio:1;display:grid;place-items:center;background:#193137}',
      '#rop-portraits img{width:200%;height:auto;max-width:none;display:block;justify-self:start}',
      '#rop-portraits img[data-side="1"]{transform:translateX(-50%)}',
      '#rop-portraits h2{font:400 clamp(23px,3.4vw,34px)/1.12 Arial,sans-serif;margin:9px 0 12px}',
      '#rop-portraits p{font:15px/1.5 Arial,sans-serif;margin:0 0 16px}',
      '#rop-portraits small{display:block;color:var(--gold);font:12px monospace;letter-spacing:.06em;text-transform:uppercase}',
      '#rop-portraits select{background:#12282c;color:var(--ink);font-size:14px;padding:10px;border:1px solid #537269;width:100%;text-transform:none;letter-spacing:0}',
      '#rop-portraits footer{border-top:1px solid #36514d;margin-top:18px;padding-top:16px}',
      '#rop-portraits footer span{max-width:300px;color:var(--muted);font-size:12px;line-height:1.4;text-align:center}',
      '@media(max-width:590px){#rop-portraits article{grid-template-columns:100%}#rop-portraits figure{width:min(94%,34dvh);margin:auto}#rop-portraits footer{flex-wrap:wrap}#rop-portraits footer span{order:3;max-width:100%;width:100%}#rop-portraits button{padding:9px}}'
    ].join('\n');
    dialog.id = 'rop-portraits';
    dialog.setAttribute('aria-labelledby', 'rop-portrait-title');
    dialog.innerHTML = '<header><span id="rop-portrait-title">VISAGES DU RÉCIT</span><button type="button" autofocus>FERMER ×</button></header>'
      + '<article><figure></figure><div><div aria-live="polite" aria-atomic="true"><small></small><h2></h2><p></p></div>'
      + '<select aria-label="Choisir un personnage"></select></div></article>'
      + '<footer><button type="button">← PRÉCÉDENT</button><span>Études originales sur les tenues du projet. Les visages sont imaginés.</span>'
      + '<button type="button">SUIVANT →</button></footer>';
    const [close, prev, next] = dialog.querySelectorAll('button');
    const figure = dialog.querySelector('figure'), select = dialog.querySelector('select');
    for (const row of studies) {
      const option = doc.createElement('option');
      option.textContent = row.name;
      option.value = row.id;
      select.append(option);
    }
    let index = 0;
    function show(requested) {
      index = (requested + studies.length) % studies.length;
      const row = studies[index];
      select.selectedIndex = index;
      dialog.querySelector('small').textContent = String(index + 1).padStart(2, '0') + ' / ' + studies.length + ' · ' + row.group;
      dialog.querySelector('h2').textContent = row.name;
      dialog.querySelector('p').textContent = row.role;
      const img = doc.createElement('img');
      img.alt = 'Portrait proposé pour ' + row.name;
      img.dataset.side = row.side;
      img.onerror = () => { if (img.parentNode === figure) figure.textContent = 'Portrait indisponible'; };
      figure.replaceChildren(img);
      img.src = row.file;
    }
    select.onchange = () => show(select.selectedIndex);
    open.onclick = () => { show(index); dialog.showModal(); };
    close.onclick = () => dialog.close();
    dialog.onclose = () => open.focus();
    prev.onclick = () => show(index - 1);
    next.onclick = () => show(index + 1);
    dialog.onkeydown = event => {
      event.stopPropagation();
      if (event.target === select || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    };
    doc.head.append(style);
    doc.body.append(dialog);
    menu.append(open);
  }
  installPortraits(root.document);
})(globalThis);
