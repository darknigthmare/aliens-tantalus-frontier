/* Supplied static poses, attack poses and explicitly admitted walk and run cycles.
 * All decisions read the existing engine; this renderer writes no game state.
 */
(function (root) {
  'use strict';
  const Parent = root.CovenantRenderer;
  const TABLETOP = new Set(['flute', 'notebook', 'necklace', 'teaset', 'medtray', 'surgicaltray']);
  const LIVE_PROPS = new Set(['console', 'navigationdisplay', 'crane', 'freight-cart', 'freight-rail', 'freight-dock',
    'maintenance-fan', 'stone-crown', 'hydraulic-lever', 'counterweight', 'sluice-gauge']);
  const SEAT_OCCURRENCES_V020 = Object.freeze({
    'bridge-detail-1': Object.freeze({ room: 'bridge', kind: 'seat', xOffset: 60 }),
    'bridge-detail-2': Object.freeze({ room: 'bridge', kind: 'seat', xOffset: 0 }),
    'bridge-detail-3': Object.freeze({ room: 'bridge', kind: 'seat', xOffset: 0 }),
    'landercockpit-f10-0': Object.freeze({ room: 'landercockpit', kind: 'chair', xOffset: 0 })
  });
  const NPC_WALK_ACTORS = Object.freeze({
    'david-necropolis': Object.freeze({ room: 'necropolis', role: 'david', profile: 'david', untilVisited: 'court' }),
    'david-court': Object.freeze({ room: 'court', role: 'david', profile: 'david' }),
    'walter-cryo': Object.freeze({ room: 'cryo', role: 'walter', profile: 'walter' }),
    'upworth-comms': Object.freeze({ room: 'comms', role: 'upworth', profile: 'upworth' }),
    'ricks-bridge': Object.freeze({ room: 'bridge', role: 'ricks', profile: 'ricks', untilVisited: 'infirmary' }),
    'oram-bridge': Object.freeze({ room: 'bridge', role: 'oram', profile: 'oram', untilVisited: 'landing' }),
    'faris-cockpit': Object.freeze({ room: 'landercockpit', role: 'faris', profile: 'faris', untilVisited: 'burning' }),
    'karine-hold': Object.freeze({ room: 'landerhold', role: 'karine', profile: 'karine', untilVisited: 'medlander' }),
    'tennessee-eva': Object.freeze({ room: 'sailaccess', role: 'tennessee-eva', profile: 'tennessee-eva', untilVisited: 'landing' }),
    'weyland-opening': Object.freeze({ room: 'whiteroom', role: 'weyland', profile: 'weyland' }),
    'walter-nave': Object.freeze({ room: 'nave', role: 'walter', profile: 'walter-injured' }),
    'synthetic-return': Object.freeze({ room: 'returncryo', role: 'walter', profile: 'walter-injured' })
  });
  const WEAPON_BOX = {
    f90: [-9, -19, 75, 21], sl40: [-9, -19, 75, 26],
    beretta: [0, -12, 34, 18], inox: [0, -12, 34, 18], eaa: [0, -12, 34, 18],
    ar15: [-11, -16, 81, 21], shotgun: [-14, -9, 79, 18]
  };
  // The research console only observes the expedition. A pin is a local
  // navigation choice. It is cleared on exit, replay or loading a new save.
  class SurveyConsole {
    constructor(renderer, sound, settings, closePanel) {
      this.renderer = renderer;
      this.sound = sound;
      this.settings = settings;
      this.closePanel = closePanel;
      this.reset();
    }
    reset() {
      const { room, state } = this.renderer.engine;
      this.session = state;
      this.room = room.id;
      this.pin = null;
      this.reading = null;
      this.echo = null;
      this.near = false;
      this.half = false;
    }
    sync() {
      const engine = this.renderer.engine;
      if (this.session !== engine.state || this.room !== engine.room.id) this.reset();
      return engine;
    }
    // Use the existing master, its volume ramp and its pause gate. The
    // console never creates an audio context or starts a repeating sound.
    chime(kind) {
      const { sound, settings, renderer } = this;
      if (!settings.audio || settings.volume <= 0 || renderer.engine.paused || renderer.engine.dead) return;
      if (!sound.context) sound.init();
      const ctx = sound.context;
      if (!ctx || !sound.master || ctx.state === 'closed') return;
      const score = {
        near: [660], start: [392, 523], half: [784], stop: [415, 311], done: [523, 659, 784]
      }[kind];
      if (!score) return;
      const now = ctx.currentTime;
      for (const [i, hz] of score.entries()) {
        const t = now + i * .078;
        const note = ctx.createOscillator(), gain = ctx.createGain();
        note.type = 'sine';
        note.frequency.value = hz;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(.11, t + .008);
        gain.gain.exponentialRampToValueAtTime(.0001, t + .15);
        note.connect(gain);
        gain.connect(sound.master);
        note.onended = () => { note.disconnect(); gain.disconnect(); };
        note.start(t);
        note.stop(t + .16);
      }
    }
    event({ type, id }) {
      if (type !== 'survey' && type !== 'sampling') return;
      const engine = this.sync(), site = engine.surveyDefs.get(id);
      if (!site || site.room !== this.room) return;
      const state = engine.state;
      if (type === 'sampling' && engine.scanning === id && this.reading !== id) {
        this.reading = id;
        this.half = state.surveyProgress[id] >= .5;
        this.echo = null;
        this.chime('start');
      } else if (type === 'survey' && state.surveys.includes(id) && this.echo?.id !== id) {
        this.reading = null;
        this.echo = { id, time: state.time };
        if (this.pin === id) this.pin = null;
        this.near = false;
        this.chime('done');
      }
    }
    observe() {
      const engine = this.sync(), state = engine.state;
      if (engine.dead || state.hidden || engine.networkSession) {
        this.reading = this.echo = null;
        return null;
      }
      if (this.reading && !engine.scanning && !engine.paused) {
        this.chime('stop');
        this.reading = null;
      }
      if (this.echo && state.time - this.echo.time >= 1.5) this.echo = null;
      const id = engine.scanning || this.echo?.id || this.pin;
      const target = id && engine.surveyDefs.get(id);
      if (!target || target.room !== engine.room.id) return null;
      const value = state.surveyProgress[id] || 0;
      if (engine.scanning === id) {
        if (!this.half && value >= .5 && !engine.paused) {
          this.chime('half');
          this.half = true;
        }
        const left = Math.ceil((1 - value) * target.duration * 10) / 10;
        return { target, mode: 'scan', value, text: 'Temps restant  ' + left.toFixed(1).replace('.', ',') + ' s' };
      }
      if (this.echo?.id === id) return { target, mode: 'done', value: 1,
        text: 'Archivé  ' + state.surveys.length + ' / ' + engine.surveyDefs.size };
      if (state.surveys.includes(id)) { this.pin = null; return null; }
      const dx = target.x - state.player.x, dz = target.z - state.player.z;
      const near = engine.nearestSurvey()?.id === id;
      if (near && !this.near && !engine.paused) this.chime('near');
      if (!engine.paused) this.near = near;
      const label = Math.abs(dx) > target.radius * .5 ? (dx > 0 ? 'À droite' : 'À gauche')
        : Math.abs(dz) > .06 ? (dz > 0 ? 'Vers le bas' : 'Vers le haut') : 'Accès à dégager';
      return { target, mode: near ? 'ready' : 'go', value,
        text: near ? (value > 0 ? 'Reprendre  ·  N' : 'Relever  ·  N') : label };
    }
    draw() {
      const cue = this.observe();
      if (!cue) return;
      const { target, mode, value, text } = cue;
      const r = this.renderer, c = r.c, p = r.project(target.x, target.z);
      const scale = Math.min(2.8, Math.max(1, 1 / r.scale), r.W / 244);
      const x = Math.max(108 * scale, Math.min(r.W - 108 * scale, p.x));
      const colour = mode === 'go' ? '#f0c57d' : '#a8efd8';
      c.save();
      try {
        if (mode === 'scan' && !r.reduceFX) {
          const y = p.y - 194 + value * 158;
          c.fillStyle = r.grad(0, y - 40, 0, y, [[0, '#97ffdd00'], [1, '#97ffdd40']]);
          c.fillRect(p.x - 53, y - 40, 106, 40);
          r.line([[p.x - 53, y], [p.x + 53, y]], colour, 2);
        }
        if (mode === 'done' && !r.reduceFX) {
          const age = r.engine.state.time - this.echo.time;
          c.globalAlpha = Math.max(0, 1 - age / 1.5);
          c.beginPath();
          c.arc(p.x, p.y - 115, 22 + 90 * age, 0, 2 * Math.PI);
          c.strokeStyle = colour; c.lineWidth = 3; c.stroke();
          c.globalAlpha = 1;
        }
        c.translate(x, 12); c.scale(scale, scale);
        c.fillStyle = '#081b1df2'; c.fillRect(-98, 0, 196, 45);
        c.fillStyle = colour; c.font = 'bold 15px sans-serif'; c.textAlign = 'center';
        c.fillText(text, 0, 24, 180);
        c.fillStyle = '#395657'; c.fillRect(-86, 34, 172, 4);
        c.fillStyle = colour; c.fillRect(-86, 34, 172 * value, 4);
      } finally { c.restore(); }
    }
    menu(body) {
      if (body.querySelector('.survey-console')) return;
      const e = this.sync(), s = e.state, d = body.ownerDocument;
      const box = d.createElement('section');
      box.className = 'survey-console';
      const summary = d.createElement('div');
      summary.className = 'survey-progress';
      for (const [label, count, max] of [
        ['Lieux visités', s.visited.length, e.data.rooms.length],
        ['Relevés', s.surveys.length, e.surveyDefs.size],
        ['Échanges', s.contacts.length, e.topicIds.size]
      ]) {
        const item = d.createElement('label'), bar = d.createElement('progress');
        bar.max = max; bar.value = count;
        item.append(label + ' · ' + count + ' / ' + max, bar);
        summary.append(item);
      }
      box.append(summary);
      const sites = e.room.surveys || [];
      if (sites.length) {
        const heading = d.createElement('h3');
        heading.textContent = 'Relevés sur place';
        box.append(heading);
        for (const [index, site] of sites.entries()) {
          const done = s.surveys.includes(site.id), pinned = this.pin === site.id;
          const row = d.createElement('div');
          row.className = 'survey-site';
          const label = d.createElement('span'), bar = d.createElement('progress');
          const pct = done ? 100 : Math.floor(100 * (s.surveyProgress[site.id] || 0));
          label.textContent = done ? site.label : 'Point ' + (index + 1) + ' · ' + pct + ' %';
          bar.setAttribute('aria-label', label.textContent);
          bar.max = 100; bar.value = pct;
          row.append(label, bar);
          if (done) {
            const stamp = d.createElement('span');
            stamp.textContent = 'Archivé';
            row.append(stamp);
          } else {
            const pin = d.createElement('button');
            pin.type = 'button';
            pin.textContent = pinned ? 'Retirer le repère' : 'Me guider';
            pin.setAttribute('aria-label', pin.textContent + ' · point ' + (index + 1));
            pin.onclick = () => {
              if (s !== e.state || e.room.id !== this.room || !row.isConnected) return;
              this.pin = pinned ? null : site.id;
              this.near = false; this.echo = null;
              this.closePanel();
            };
            row.append(pin);
          }
          box.append(row);
        }
      }
      body.insertBefore(box, body.querySelector('.journal-group'));
    }
  }

  class CovenantSpriteRenderer extends Parent {
    connectSurveyConsole(sound, settings, closePanel) {
      this.surveyConsole = new SurveyConsole(this, sound, settings, closePanel);
    }
    addEvent(event) {
      super.addEvent(event);
      this.surveyConsole?.event(event);
    }
    frame(dt, input) {
      super.frame(dt, input);
      this.surveyConsole?.draw();
    }
    constructor(canvas, engine) {
      super(canvas, engine);
      installExpeditionRecords(engine, this);
      this.faunaObservers = new WeakMap();
      this.spriteRegistry = root.CovenantSpritesV011;
      this.spriteDrawsV011 = { human: 0, creature: 0, weapon: 0, prop: 0, background: 0 };
      this.spriteFrameDrawsV012 = Object.create(null);
      this.npcWalkObservationV014 = null; // Read-only QA compatibility: most recently observed actor.
      this.npcWalkObservationsV019 = new Map();
      this.npcWalkContextV019 = null;
    }
    visual(kind, key, state = 'idle', actorId = null) {
      return this.spriteRegistry?.sprite(kind, key, state, this.engine.room.id,
        this.engine.state.time || 0, actorId) || null;
    }
    observedNpcWalk(actor, profile, gun, role) {
      const E = this.engine, time = E.state.time;
      const context = this.npcWalkContextV019;
      // The native phase is an intent set before collision handling. Only a
      // consecutive observed displacement can admit the supplied NPC cycle.
      // These observations belong to this renderer, never to an actor or save.
      if (context && (context.state !== E.state || context.room !== E.room.id
        || !Number.isFinite(time) || time < context.time || time - context.time > .1)) {
        this.npcWalkObservationsV019.clear(); this.npcWalkObservationV014 = null;
      }
      this.npcWalkContextV019 = { state: E.state, room: E.room.id, time };
      const scope = NPC_WALK_ACTORS[actor.id];
      let previous = this.npcWalkObservationsV019.get(actor.id);
      if (!scope || actor.room !== scope.room || E.room.id !== scope.room
        || role !== scope.role || profile.id !== scope.profile || gun || !Number.isFinite(time)
        || scope.untilVisited && E.state.visited?.includes(scope.untilVisited)
        || !Number.isFinite(actor.x) || !Number.isFinite(actor.z) || (actor.y || 0) !== 0) {
        this.npcWalkObservationsV019.delete(actor.id); this.npcWalkObservationV014 = null;
        return false;
      }
      const sameActor = previous?.actor === actor;
      if (sameActor && time === previous.time && actor.x === previous.x && actor.z === previous.z
        && actor.phase === previous.phase) {
        // A paused frame can draw the player or another patrol first. Restore
        // this actor's compatibility view from its unchanged keyed observation.
        this.npcWalkObservationV014 = previous;
        return previous.moving;
      }
      const moving = actor.phase === 'walk' && sameActor && time > previous.time && time - previous.time <= .1
        && Math.hypot(actor.x - previous.x, (actor.z - previous.z) * 510) > .01;
      this.npcWalkObservationsV019.set(actor.id, { actor, time,
        x: actor.x, z: actor.z, phase: actor.phase, moving: !!moving });
      this.npcWalkObservationV014 = this.npcWalkObservationsV019.get(actor.id);
      return !!moving;
    }
    drawPose(sprite, height, anchor = null) {
      const { image, entry } = sprite, [left, top, right, bottom] = entry.alphaBounds;
      const scale = height / (bottom - top), origin = anchor || entry.anchor;
      this.c.drawImage(image, left, top, right - left, bottom - top,
        (left - origin[0]) * scale, (top - origin[1]) * scale,
        (right - left) * scale, (bottom - top) * scale);
    }
    // The wreck backdrop is opaque in the base renderer. Its upper vault is
    // painted after that layer, before any props, exits, crew or actors.
    background() {
      try {
        // A fractional canvas scale can leave a translucent seam where
        // two adjacent fills meet. Back that joint even in fallback mode.
        if (root.CovenantSpriteRegistryV011?.INTERIORS?.[this.engine.room.id]) {
          this.rect(0, 340, this.W, 223, '#162c31');
        }
        super.background();
        if (this.engine.room.theme === 'juggernaut') this.drawLandscape(374);
        else this.drawInterior();
      } finally {
        this.paintedTreeline = false;
      }
    }
    tree(...args) {
      // The panoramic treeline replaces only the generic distant stand.
      // Individual trees in the playable plane still draw after background().
      if (!this.paintedTreeline) return super.tree(...args);
    }
    temple(data, theme) {
      if ((theme === 'garden' || theme === 'necropolis') && this.drawLandscape(555)) return;
      return super.temple(data, theme);
    }
    // The native background owns the playable floor. The machinery in
    // crawlspaces stops above its controls, and the sail deck has a rail.
    drawInterior() {
      const { room, state } = this.engine, id = room.id;
      const sprite = this.spriteRegistry?.interior?.(id, room.theme, room.visual?.architecture);
      if (!sprite) return false;
      const { image, entry } = sprite, c = this.c;
      const height = room.crawl ? 360 : id === 'sailaccess' ? 488 : id === 'whiteroom' ? 490
        : room.archaeology ? (room.view === 'side' ? 549 : 525)
        : ['funeralairlock','evaprep','landerhold','landercockpit','landermed','washroom','colonistvault'].includes(id)
          ? 505 : 514;
      const travel = Math.max(0, room.width - this.W);
      const camera = Math.min(travel, Math.max(0, this.camera));
      const ratio = this.reduceFX ? 0 : .16;
      const scale = Math.max((this.W + travel * ratio) / entry.width, height / entry.height);
      const w = scale * entry.width, h = scale * entry.height;
      const x = (this.W - w) * .5 + (travel * .5 - camera) * ratio;
      const light = id === 'whiteroom';
      c.save();
      try {
        c.beginPath(); c.rect(0, 0, this.W, height); c.clip();
        // Keep the existing animated aperture and radio traces, including
        // their original camera anchors, over the static back wall.
        if (id === 'cargo' || id === 'comms' || id === 'sluiceworks') {
          c.beginPath(); c.rect(0, 0, this.W, height);
          if (id === 'cargo') {
            const sx = 2220 - this.camera * .52;
            c.moveTo(sx - 161, 514);
            for (const [dx, y] of [[-161,111],[-96,36],[300,36],[367,107],[367,514]]) c.lineTo(sx + dx, y);
            c.closePath();
          } else if (id === 'sluiceworks') {
            c.rect(0, 362, this.W, 29);
          } else c.rect(1290 - this.camera * .52 - 310, 138, 480, 198);
          c.clip('evenodd');
        }
        c.drawImage(image, x, (height - h) * .51, w, h);
        this.rect(0, 0, this.W, height, this.grad(0, 0, 0, height, [
          [0, '#0818271e'], [.52, '#061b2106'], [.83, light ? '#e4ebea29' : '#06151f2c'],
          [1, light ? '#d8d9d3' : room.crawl ? '#091b24' : '#172927cf']
        ]));
        if (!this.reduceFX) this.interiorAir(id, state.time, camera, height);
      } finally { c.restore(); }
      this.spriteDrawsV011.background++;
      return true;
    }
    // Deterministic movement, based only on simulation time. No render
    // timer or changes to the expedition profile, including in the journal.
    interiorAir(id, time, camera, height) {
      const cold = ['cryo','returncryo','embryos','colonistvault','service','coolantwalk','coolantduct'].includes(id);
      const rain = ['medlander','landercockpit','washroom','cistern','sluiceworks','effigybasin'].includes(id);
      const dust = ['court','nave','workshop','gallery','crypt','shaw','catacomb','undercroft',
        'reliquary','davidquarters','musicroom','filterduct','stores','cargo'].includes(id);
      if (!cold && !rain && !dust) return;
      const span = this.W + 200;
      if (cold) {
        for (let i = 0; i < 11; i++) {
          const x = (i * 279.3 + time * (6 + i % 4) - camera * .21 + span) % span - 100;
          const y = height - 48 + 18 * Math.sin(i + time * .48);
          this.glow(x, y, 99 + (i % 4) * 17, '#c3ecff22', .60 + .23 * Math.sin(time * .81 + i));
        }
        return;
      }
      for (let i = 0; i < 44; i++) {
        const phase = i * 2.73 + time * (.6 + (i % 4) * .09);
        const x = (i * 481.07 - camera * .23 + span) % span - 100;
        if (rain) {
          const y = (phase * 412) % (height + 50) - 25;
          this.line([[x, y], [x - (id === 'medlander' ? 5 : 0), y + 15]], '#caedf846', 1);
        } else {
          const y = (i * 83.1 + time * (2 + i % 5)) % height;
          this.ellipse(x + Math.sin(phase) * 10, y, 1.2, 1.2, '#fce5b951');
        }
      }
    }
    drawLandscape(height) {
      const { room, state } = this.engine;
      const sprite = this.spriteRegistry?.landscape?.(room.id, room.theme);
      if (!sprite) return false;
      const { entry, image } = sprite, c = this.c;
      const travel = Math.max(0, room.width - this.W);
      const camera = Math.max(0, Math.min(this.camera, travel));
      const parallax = this.reduceFX ? 0 : .11;
      const scale = Math.max((this.W + travel * parallax) / entry.width, height / entry.height);
      const w = entry.width * scale, h = entry.height * scale;
      const x = (this.W - w) / 2 + (travel / 2 - camera) * parallax;
      c.save();
      try {
        c.beginPath(); c.rect(0, 0, this.W, height); c.clip();
        c.drawImage(image, x, (height - h) * (height === 374 ? .42 : .60), w, h);
        const end = height === 374 ? '#132e2b' : '#1d322de6';
        this.rect(0, 0, this.W, height, this.grad(0, 0, 0, height, [
          [0, '#0a182435'], [.54, '#061b2112'], [.82, '#10202545'], [1, end]
        ]));
        if (!this.reduceFX) this.drawLandscapeAir(room.id, state.time, camera);
      } finally { c.restore(); }
      this.spriteDrawsV011.background++;
      return true;
    }
    // Simulation time keeps the air still during a pause and restores it
    // on import. These glints have no overlap with the hazard simulation.
    drawLandscapeAir(room, time, camera) {
      const embers = room === 'burning', drops = room === 'ravine' || room === 'aqueduct';
      if (!embers && !drops && room !== 'reeds') return;
      const period = this.W + 180;
      for (let i = 0; i < 40; i++) {
        const base = (period + (i * 237.13) % period - camera * .18) % period - 90;
        const t = time * (.68 + (i % 7) * .08) + i * 2.27;
        if (drops) {
          const y = (t * 380) % 540;
          this.line([[base, y], [base - 3, y + 18]], '#ccf3ff47', 1);
        } else if (embers) {
          const rise = (t * 58) % 320;
          this.ellipse(base + rise * .21 + 10 * Math.sin(t), 468 - rise, 1.3, 2, '#ffc97fbb');
        } else {
          const x = base + 13 * Math.sin(t), y = 365 + 85 * Math.cos(t * .45 + i);
          this.glow(x, y, 9, '#f7d46759', .48 + .4 * Math.sin(t * 1.6));
          this.ellipse(x, y, 1.15, 1.15, '#ffe3a7c2');
        }
      }
    }
    sky(data, night = false) {
      // Match the original sky's lower edge. Some floors begin below 514,
      // especially the raised walkway and the side view in the shelter.
      const room = this.engine.room;
      if (room.theme !== 'juggernaut' && this.drawLandscape(555)) {
        this.paintedTreeline = !room.atmosphere;
        return;
      }
      const sprite = !night && this.engine.room.id === 'landing'
        && this.visual('background', 'landing');
      if (!sprite) return super.sky(data, night);
      const { image, entry } = sprite, height = entry.logicalHeight;
      const scale = Math.max(this.W / entry.width, height / entry.height);
      const width = entry.width * scale, drawnHeight = entry.height * scale;
      // Replace only the distant sky pass. Native trees, shore, floor, doors
      // and independent props still draw afterwards, with their own geometry.
      this.c.save(); this.c.beginPath(); this.c.rect(0, 0, this.W, height); this.c.clip();
      this.c.drawImage(image, (this.W - width) / 2, height - drawnHeight, width, drawnHeight);
      this.c.restore(); this.spriteDrawsV011.background++;
    }
    human(actor, role = 'daniels', moving = false) {
      const E = this.engine, player = role === 'daniels' && !actor.id;
      if (player && E.state.hidden) return;
      const profile = E.appearance(actor, role);
      const walking = actor.phase === 'walk' || player && (moving || E.motion?.moving);
      const special = player && (E.room.crawl || E.grip || E.work || E.scanning || E.healing
        || E.rotating || E.detector || E.reloadTime > 0 || E.shoveCooldown > 1.08
        || E.motion?.crouch || E.dead || (actor.y || 0) !== 0);
      const gun = player ? (E.state.weapon && !E.room.safePresentation ? E.currentWeapon().id : null) : profile.gun;
      const npcMoving = this.observedNpcWalk(actor, profile, gun, role);
      const state = walking ? (player && E.motion?.run ? 'run' : 'walk') : gun ? 'armed' : 'idle';
      // These are two views of the existing profile, never new characters.
      // Its anatomical left-hand state must never be horizontally reflected.
      const visualKey = !player && profile.id === 'walter-injured' && state === 'walk'
        ? profile.id + ((actor.facing || 1) === -1 ? '-left' : '-right') : profile.id;
      const useSheet = !special && !gun && (player
        ? E.motion?.moving && state === 'run' && !E.motion.haul
        : npcMoving && profile.id === 'david');
      const sheet = useSheet && this.spriteRegistry?.motionSheet?.(profile.id, state, E.room.id,
        E.state.time, actor.id || null);
      const sprite = sheet || (!special && this.visual('human', visualKey, state, actor.id || null));
      // Free hands in the neutral source do not imply a validated armed pose.
      if (!sprite || gun && !sprite.entry.heldGrip) return super.human(actor, role, moving);
      // Player cycles retain their native moved flag. The NPC cycle additionally
      // requires its exact actor/room/profile and an observed simulation step.
      if (sprite.cycle && (player ? !E.motion?.moving || (E.motion?.run && !sheet) || gun
        : sprite.consumer !== 'npc' || !npcMoving || gun))
        return super.human(actor, role, moving);
      // Mirroring would move Walter's left-hand injury to the wrong anatomical side.
      if (profile.id === 'walter-injured' && (actor.facing || 1) !== sprite.entry.sourceFacing)
        return super.human(actor, role, moving);
      const p = this.project(actor.x, actor.z);
      if (p.x < -240 || p.x > this.W + 240) return;
      this.ellipse(p.x, p.y + 6, 23 * p.s * (profile.build || 1), 6 * p.s, '#06101599');
      this.c.save(); this.c.translate(p.x, p.y - (actor.y || 0));
      this.c.scale(p.s * (actor.facing || 1) * sprite.entry.sourceFacing, p.s);
      this.drawPose(sprite, sprite.entry.logicalHeight);
      if (gun) {
        const b = sprite.entry.alphaBounds, scale = sprite.entry.logicalHeight / (b[3] - b[1]);
        this.c.save();
        this.c.translate((sprite.entry.heldGrip[0] - sprite.entry.anchor[0]) * scale,
          (sprite.entry.heldGrip[1] - sprite.entry.anchor[1]) * scale);
        this.c.rotate(sprite.entry.heldAngle); this.gun(gun, 0, 0); this.c.restore();
      }
      this.c.restore(); this.spriteDrawsV011.human++;
      if (sprite.cycle) this.spriteFrameDrawsV012[sprite.entry.id] = (this.spriteFrameDrawsV012[sprite.entry.id] || 0) + 1;
    }
    faunaPose(enemy) {
      const E = this.engine, time = E.state.time, room = E.room.id;
      // An idle animal can patrol. An investigating one can be stationary.
      // Integrate observed travel only, discarding discontinuities and warps.
      const previous = this.faunaObservers.get(enemy);
      if (enemy.room !== room || enemy.pursuit || enemy.y ||
          !['idle', 'chase', 'investigate', 'search', 'recover'].includes(enemy.phase)
          || ![time, enemy.x, enemy.z].every(Number.isFinite)) {
        this.faunaObservers.delete(enemy);
        return null;
      }
      const fresh = !previous || previous.state !== E.state || previous.room !== room
        || time < previous.time || time - previous.time > .15;
      const delta = fresh ? 0 : Math.hypot(enemy.x - previous.x, (enemy.z - previous.z) * 510);
      const held = !fresh && time === previous.time && delta === 0 && previous.action === enemy.phase;
      const moving = held ? previous.moving :
        !fresh && time > previous.time && delta > .01 && delta <= 300 * (time - previous.time) + 1;
      const distance = moving ? previous.distance + delta : 0;
      const stride = enemy.kind === 'facehugger' ? 50 : enemy.kind === 'neomorph' ? 108 : 123;
      this.faunaObservers.set(enemy, { state: E.state, room, time, x: enemy.x, z: enemy.z,
        moving, distance, action: enemy.phase });
      return this.spriteRegistry?.fauna?.(enemy.id, enemy.kind, room, moving,
        moving ? distance / stride : time / 1.6);
    }
    creature(enemy) {
      const E = this.engine, sequence = E.state.sequence;
      if (!enemy.alive || E.room.crawl || sequence?.enemy === enemy.id || enemy.phase === 'captured'
        || enemy.phase === 'retreated' || enemy.phase === 'windup' || enemy.stun > 0) {
        this.faunaObservers.delete(enemy);
        return super.creature(enemy);
      }
      // An airborne attack sprite is valid only during the actual lunge.
      const state = enemy.phase === 'lunge' ? 'attack'
        : ['idle', 'search', 'recover'].includes(enemy.phase) ? 'idle' : 'walk';
      const sprite = this.faunaPose(enemy) || this.visual('creature', enemy.kind, state);
      if (!sprite) return super.creature(enemy);
      const p = this.project(enemy.x, enemy.z);
      if (p.x < -320 || p.x > this.W + 320) return;
      this.ellipse(p.x, p.y + 6, enemy.kind === 'facehugger' ? 35 : 55 * p.s,
        enemy.kind === 'facehugger' ? 4 : 10, '#020c11ad');
      this.c.save(); this.c.translate(p.x, p.y - (enemy.y || 0));
      this.c.scale(p.s * (enemy.facing || -1) * sprite.entry.sourceFacing, p.s);
      this.drawPose(sprite, sprite.entry.logicalHeight); this.c.restore();
      this.spriteDrawsV011.creature++;
      if (sprite.cycle) this.spriteFrameDrawsV012[sprite.entry.id] = (this.spriteFrameDrawsV012[sprite.entry.id] || 0) + 1;
    }
    gun(id, x = 19, y = -73, scale = 1) {
      const sprite = this.visual('weapon', id), box = WEAPON_BOX[id];
      if (!sprite || !box) return super.gun(id, x, y, scale);
      const b = sprite.entry.alphaBounds, width = b[2] - b[0], height = b[3] - b[1];
      const fit = Math.min((box[2] - box[0]) / width, (box[3] - box[1]) / height);
      this.c.save(); this.c.translate(x, y); this.c.scale(scale, scale);
      // Preserve source aspect ratio and the original weapon footprint.
      const dx = box[0] + ((box[2] - box[0]) - width * fit) / 2;
      const dy = box[1] + ((box[3] - box[1]) - height * fit) / 2;
      this.c.drawImage(sprite.image, ...b.slice(0, 2), width, height, dx, dy, width * fit, height * fit);
      this.c.restore(); this.spriteDrawsV011.weapon++;
    }
    seatPresentationV020(o) {
      const seat = SEAT_OCCURRENCES_V020[o.id];
      return seat && this.engine.room.id === seat.room && o.kind === seat.kind && o.solid === false
        ? { ...o, x: o.x + seat.xOffset } : null;
    }
    prop(o) {
      const E = this.engine;
      const seat = this.seatPresentationV020(o);
      if (seat) {
        // Presentation only: one background seat clears the rear-wall door.
        // The same anchor and contact shadow apply to PNG and native fallback.
        o = seat;
        const p = this.propPoint(o);
        if (p.x >= -o.w && p.x <= this.W + o.w)
          this.ellipse(p.x, p.y + p.s, o.w * .44 * p.s, 3 * p.s, '#020f0b90');
      }
      if (o.renderSuppressedByExit && E.room.exits.some(e => e.id === o.renderSuppressedByExit)) return;
      if (o.renderSuppressedBy && E.room.props.some(p => p.id === o.renderSuppressedBy)) return;
      // The eight furnishings are non-solid set dressing. Select their lights
      // from the native action journal, including when returning to a room.
      const station = root.CovenantSpriteRegistryV011?.STATIONS?.[o.id];
      if (station && this.spriteRegistry?.station) {
        const plate = this.spriteRegistry.station(E.room.id, o, E.done(station.action));
        if (plate) {
          const p = this.propPoint(o);
          if (p.x < -o.w || p.x > this.W + o.w) return;
          const [l, t, r, b] = plate.entry.alphaBounds;
          const height = Math.min(o.h, (b - t) * o.w / (r - l));
          this.ellipse(p.x, p.y + p.s, (r - l) * height / (b - t) * .46 * p.s, 4 * p.s, '#06101580');
          this.c.save(); this.c.translate(p.x, p.y); this.c.scale(p.s, p.s);
          this.drawPose(plate, height);
          this.c.restore(); this.spriteDrawsV011.prop++;
          return;
        }
      }
      if (LIVE_PROPS.has(o.kind)
        || o.kind === 'terraformer' && (E.state.sequence?.kind === 'airlock' || E.done('cargo-a3'))
        || o.kind === 'lander' && E.room.id === 'burning') return super.prop(o);
      let key = o.kind;
      if (key === 'recordingscreen') key += (o.referenceIds || []).includes('ACOV-005') ? '-branson' : '-signal';
      const sprite = this.visual('prop', o.id) || this.visual('prop', key);
      // The survey shelter is the sole solid occurrence in these four
      // families. Never replace another obstacle, or a changed collision box.
      const shelterLog = o.id === 'surveyblind-v8-p10' && E.room.id === 'surveyblind';
      if (!sprite || sprite.entry.surfaceKind && (
        o.kind !== sprite.entry.surfaceKind || o.solid !== shelterLog ||
        (shelterLog && (o.x !== 655 || o.z !== .5 || o.w !== 110 || o.h !== 40))
      )) return super.prop(o);
      const p = this.propPoint(o), w = o.w, h = o.h;
      if (p.x < -w || p.x > this.W + w) return;
      this.c.save(); this.c.translate(p.x, p.y); this.c.scale(p.s, p.s);
      let maxW = w, maxH = h, ground = 0;
      if (TABLETOP.has(o.kind)) {
        // The generated image is the object, while this is the original support.
        this.line([[-w * .38, 0], [-w * .38, -h * .4], [w * .38, -h * .4], [w * .38, 0]], '#526c69', 5);
        this.poly([[-w * .5, -h * .4], [-w * .45, -h * .58], [w * .4, -h * .58], [w * .5, -h * .4]], '#acb1a1', '#d4d4bb', 1);
        maxW = w * .83; maxH = h * .4; ground = -h * .59;
      }
      const b = sprite.entry.alphaBounds;
      const fit = Math.min(maxW / (b[2] - b[0]), maxH / (b[3] - b[1]));
      this.c.translate(0, ground);
      const height = (b[3] - b[1]) * fit;
      this.drawPose(sprite, height);
      if (shelterLog) {
        // Two overlapping pieces of driftwood reach the exact top of the
        // jumpable obstacle without stretching the original narrow silhouette.
        this.c.translate(0, height - h);
        this.c.scale(-1, 1);
        this.drawPose(sprite, height);
      }
      this.c.restore(); this.spriteDrawsV011.prop++;
    }
  }

  function selectedEntry() {
    return root.document.querySelector('#codexList button.active[data-entry]');
  }
  // Conversations already carry the actor ID. Avoid guessing identities
  // by displayed names, which may be shared or translated.
  function contactPortrait(host, id, stillVisible) {
    const art = root.CovenantSpriteRegistryV011?.CREW_PORTRAITS?.[id];
    if (!art || !host) return;
    const image = new root.Image();
    image.className = 'contact-portrait';
    image.alt = ''; // The adjacent heading identifies the speaker.
    image.decoding = 'async';
    image.onload = () => {
      if (image.naturalWidth === art.width && image.naturalHeight === art.height &&
          host.isConnected && stillVisible() && !host.querySelector('.contact-portrait'))
        host.prepend(image);
    };
    image.src = art.path;
  }
  // Use only the existing visited list. An imported profile and a chapter
  // replay therefore reveal the same locations as the in-game map.
  function landscapeJournal(body, engine) {
    if (body.querySelector('.route-album')) return;
    const records = root.CovenantSpriteRegistryV011;
    const roomArt = id => records.INTERIORS[id] || records.LANDSCAPES[id] ||
      (id === 'landing' && root.CovenantSpritesV011.entry('background', 'landing', 'idle', 'landing'));
    const rooms = engine.data.rooms.filter(room => engine.state.visited.includes(room.id) && roomArt(room.id));
    if (!rooms.length) return;
    const d = body.ownerDocument, album = d.createElement('section');
    album.className = 'route-album journal-group';
    album.innerHTML = '<h3>Itinéraire photographique</h3><div class="route-tools"><button type="button" aria-label="Vue précédente">‹</button><select aria-label="Lieu visité"></select><button type="button" aria-label="Vue suivante">›</button></div><figure></figure><p class="notice" aria-live="polite"></p>';
    const [prev,next] = album.querySelectorAll('button'), menu = album.querySelector('select');
    const frame = album.querySelector('figure'), note = album.querySelector('p');
    for (const room of rooms) {
      const option = d.createElement('option');
      option.value = room.id;
      option.textContent = room.name;
      menu.append(option);
    }
    function display(i) {
      const index = (i + rooms.length) % rooms.length, room = rooms[index];
      const art = roomArt(room.id);
      menu.selectedIndex = index;
      const img = d.createElement('img');
      img.alt = room.name;
      img.decoding = 'async';
      img.width = art.width; img.height = art.height;
      const caption = 'Chapitre ' + room.chapter + ' · ' + (index + 1) + ' / ' + rooms.length;
      note.textContent = caption;
      const fail = () => {
        if (frame.firstChild !== img) return;
        frame.replaceChildren();
        note.textContent = caption + ' · Vue indisponible';
      };
      img.onerror = fail;
      img.onload = () => {
        if (img.naturalWidth !== art.width || img.naturalHeight !== art.height) fail();
      };
      frame.replaceChildren(img);
      img.src = art.path;
    }
    prev.disabled = next.disabled = rooms.length === 1;
    prev.onclick = () => display(menu.selectedIndex - 1);
    next.onclick = () => display(menu.selectedIndex + 1);
    menu.onchange = () => display(menu.selectedIndex);
    body.append(album);
    display(Math.max(0, rooms.findIndex(room => room.id === engine.room.id)));
  }
  function installExpeditionRecords(engine, renderer) {
    const document = root.document, panel = document?.getElementById?.('panel');
    const body = document?.getElementById?.('panelBody');
    if (!panel || !body || !root.MutationObserver) return;
    const style = document.createElement('style');
    style.textContent = `
.survey-console{border-block:1px solid var(--line);padding:16px 0;margin:14px 0 18px}
.survey-progress,.survey-site{display:grid;align-items:center;gap:10px 18px}
.survey-progress{grid-template-columns:repeat(3,minmax(0,1fr))}
.survey-console progress{width:100%;height:7px;accent-color:#93c6b4;display:block;margin:7px 0}
.survey-console progress{appearance:none;border:0;border-radius:5px;overflow:hidden;background:#294139}
.survey-console progress::-webkit-progress-bar{background:#294139}
.survey-console progress::-webkit-progress-value{background:#93c6b4}
.survey-console progress::-moz-progress-bar{background:#93c6b4}
.survey-progress label{font-size:13px;color:var(--ink);letter-spacing:.02em}
.survey-site{grid-template-columns:minmax(130px,1fr) minmax(100px,2fr) 155px;margin:5px 0}
.survey-site button{min-height:44px;padding:6px 9px}
.survey-site span{font-size:14px;color:var(--ink)}
.survey-console h3{margin:16px 0 8px}
@media(max-width:620px){
 .survey-progress,.survey-site{grid-template-columns:minmax(0,1fr);gap:2px}
 .survey-site{padding:9px 0}
}
.route-album.journal-group{min-width:0;grid-template-columns:minmax(250px,1fr) minmax(0,1.78fr);
 grid-template-rows:1fr auto 1fr;gap:12px 20px;border-top:1px solid var(--line);padding-top:18px;margin-top:15px}
.route-album h3{margin:0;align-self:end}
.route-album .notice{margin:0;align-self:start;letter-spacing:.08em}
.route-tools{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px}
.route-tools select{background:#10221c;color:var(--ink);border:1px solid var(--line);padding:5px;width:100%;min-width:0;font:inherit}
.route-tools button{padding:4px;font-size:21px;min-height:44px}
.route-album figure{grid-column:2;grid-row:1/4;align-self:center;margin:0}
@media(max-width:700px){
 .route-album.journal-group{grid-template-columns:minmax(0,1fr);grid-template-rows:auto}
 .route-album figure{grid-column:auto;grid-row:auto}
}
.route-album img{display:block;width:100%;height:auto;border:1px solid var(--line)}
.expedition-record{display:flex;align-items:center;flex-wrap:wrap;gap:12px;border:1px solid var(--line);background:linear-gradient(115deg,#244037,#0a1915);padding:8px}
.expedition-record canvas{width:min(162px,45%);height:auto;background:repeating-linear-gradient(0deg,#91aa980e 0 1px,transparent 1px 20px)}
.expedition-record small{letter-spacing:.14em;color:var(--warm);font-size:10px}
.expedition-position{margin:8px 0 12px;color:var(--ink);font-variant-numeric:tabular-nums}
.expedition-record button{font-size:12px;min-height:40px;padding:8px 12px}
`;
    style.textContent += `
.bay-record figure{width:min(240px,46%);margin:0;line-height:0}
.bay-record img{width:100%;height:auto;aspect-ratio:1;object-fit:contain}
.bay-record h4{font:400 20px Georgia,serif;margin:8px 0;color:var(--ink)}
.bay-record label{display:block;font-size:13px;font-variant-numeric:tabular-nums}
.bay-record input{display:block;height:34px;width:100%;margin:0 0 5px;accent-color:var(--warm)}
.bay-record output{color:var(--warm);font-weight:bold}
@media(max-width:540px){.bay-record figure{width:100%;max-width:190px}.bay-record{justify-content:center}}
`;
    style.textContent += `
.contact-portrait{display:block;aspect-ratio:1/1;object-fit:cover;border-radius:3px;border:1px solid #93aa9366}
.speaker-plate .contact-portrait{width:min(100%,206px);margin:0 auto 16px}
.expedition-record .contact-portrait{width:min(25%,128px)}
@media(max-width:800px),(max-height:520px){
  .speaker-plate .contact-portrait{float:left;width:78px;margin:0 14px 6px 0}
  .speaker-plate{display:flow-root}
}
`;
    document.head.append(style);
    // Only react to rebuilding the page or its selected article. Updating
    // the frame counter must never start another image request.
    new root.MutationObserver(changes => {
      if (!changes.some(change => change.target === body || change.target.id === 'codexRead')) return;
      if (panel.open && body.querySelector('.journal-group:not(.route-album)')) {
        renderer.surveyConsole?.menu(body);
        landscapeJournal(body, engine);
        return;
      }
      const speaker = body.querySelector('.dialogue-scene .speaker-plate');
      if (panel.open && speaker && engine.conversation) {
        const id = engine.conversation;
        contactPortrait(speaker, id, () => panel.open && engine.conversation === id);
        return;
      }
      const button = selectedEntry();
      if (!button || !panel.open || !document.getElementById('codexRead')) return;
      if (document.querySelector('#codexRead .expedition-record')) return;
      if (button.dataset.entry === 'room-juggernaut') return irisRecord(panel, button);
      expeditionRecord(panel, { button, id: button.dataset.entry, title: button.textContent });
    }).observe(body, { childList: true, subtree: true });
  }
  // A recovered voice entry also exposes the archived expedition walk.
  // Frame selection and playback are local to the panel, never persisted.
  function expeditionRecord(panel, chosen) {
    const profile = {
      'voice-lope-landing': 'lope', 'voice-ankor-expedition': 'ankor',
      'voice-cole-expedition': 'cole', 'voice-rosenthal-expedition': 'rosenthal',
      'voice-ledward-expedition': 'ledward', 'voice-hallett-expedition': 'hallett'
    }[chosen.id];
    const sheet = root.CovenantSpriteRegistryV011?.MOTION_SHEETS?.[profile];
    if (sheet?.consumer !== 'archive') return;
    const host = document.getElementById('codexRead'), image = new root.Image();
    const current = () => host.isConnected && panel.open && selectedEntry() === chosen.button;
    image.onload = () => {
      if (!current() || image.naturalWidth !== sheet.width || image.naturalHeight !== sheet.height) return;
      const box = root.document.createElement('section');
      box.className = 'expedition-record';
      box.innerHTML = '<canvas width="384" height="384" role="img"></canvas>' +
        '<div><small>ARCHIVE DE BORD</small><div class="expedition-position"></div>' +
        '<button type="button">Lire</button> <button type="button">Vue suivante</button></div>';
      const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
      canvas.setAttribute('aria-label', chosen.title + ' · tenue d’expédition');
      const [play, step] = box.querySelectorAll('button');
      const position = box.querySelector('.expedition-position');
      let frame = 0, timer = null;
      function paint() {
        const pose = sheet.frames[frame], [l, t, r, b] = pose.alphaBounds;
        const scale = 344 * pose.logicalHeight / (122 * (b - t));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, l, t, r - l, b - t, 192 + (l - pose.anchor[0]) * scale,
          364 - (b - t) * scale, (r - l) * scale, (b - t) * scale);
        position.textContent = 'Marche · ' + (frame + 1) + ' / ' + sheet.frames.length;
      }
      function pause() {
        clearInterval(timer); timer = null;
        play.textContent = 'Lire';
      }
      function next() {
        if (!current() || !box.isConnected) return pause();
        frame = (frame + 1) % sheet.frames.length;
        paint();
      }
      play.onclick = () => {
        if (timer !== null) return pause();
        timer = setInterval(next, 1000 / sheet.fps);
        play.textContent = 'Pause';
      };
      step.onclick = () => { pause(); next(); };
      host.querySelector('.expedition-record')?.remove();
      host.append(box);
      contactPortrait(box, chosen.id.slice(6), current);
      paint();
    };
    image.decoding = 'async';
    image.src = sheet.path;
  }
  // The native wreck dossier is earned on entry. The player can examine the
  // aperture at five detents. This panel does not control any map exit.
  function irisRecord(panel, button) {
    const plates = root.CovenantSpriteRegistryV011?.IRIS_PLATES;
    if (!plates || plates.length !== 5) return;
    const host = root.document.getElementById('codexRead');
    const active = () => host.isConnected && panel.open && selectedEntry() === button;
    const requests = plates.map(plate => new Promise(resolve => {
      const image = new root.Image();
      image.onload = () => resolve(image.naturalWidth === plate.width && image.naturalHeight === plate.height
        ? image : null);
      image.onerror = () => resolve(null);
      image.decoding = 'async';
      image.src = plate.path;
    }));
    Promise.all(requests).then(images => {
      if (!active() || images.some(img => !img)) return;
      const record = root.document.createElement('section');
      record.className = 'expedition-record bay-record';
      record.innerHTML = '<figure></figure><div><small>RELEVÉ DE SOUTE</small>' +
        '<h4>Iris du Juggernaut</h4><label>Ouverture · cran <output>1 / 5</output>' +
        '<input type="range" min="0" max="100" step="25" value="0"></label>' +
        '<button type="button">Fermer</button> <button type="button">Ouvrir</button></div>';
      const slider = record.querySelector('input'), value = record.querySelector('output');
      const [close, open] = record.querySelectorAll('button');
      function display(index) {
        const img = images[index];
        value.value = (index + 1) + ' / 5';
        slider.value = index * 25;
        slider.setAttribute('aria-valuetext', value.value);
        img.alt = 'Iris de soute · cran ' + value.value;
        record.querySelector('figure').replaceChildren(img);
        close.disabled = !index;
        open.disabled = index === images.length - 1;
      }
      close.onclick = () => display(Math.max(0, slider.valueAsNumber / 25 - 1));
      open.onclick = () => display(Math.min(4, slider.valueAsNumber / 25 + 1));
      slider.oninput = () => display(slider.valueAsNumber / 25);
      display(0);
      host.append(record);
    });
  }
  root.CovenantRenderer = CovenantSpriteRenderer;
  root.CovenantSpriteRendererV011 = CovenantSpriteRenderer;
})(globalThis);
