/* PNG presentation adapter for the immutable Sea of Sorrows 0.10 campaign.
 * Coordinates, collisions, targeting, story, inventory and saves remain owned by
 * the original simulation. Missing or unusable presentation falls back to its
 * existing vector renderer. Crops and attachment points use source-image pixels.
 */
(function (root) {
  'use strict';
  if (!root.SoSRenderer || !root.SoSArtPack || root.SoSPngRenderer) return;
  const R = root.SoSRenderer.prototype;
  const pack = root.SoSArtPack.assets || {};
  const native = Object.fromEntries([
    'human', 'alien', 'corpse', 'decor', 'prop', 'egg', 'archive', 'supply',
    'locker', 'armoryRack', 'sensor', 'emitter', 'object', 'device', 'weakpoint',
    'stretcher', 'stasisDisplay', 'door', 'shutter', 'lightPanel',
    'tacticalGround', 'drawEffects', 'floor', 'backdrop',
  ].map(name => [name, R[name]]));
  const states = new Map(), used = new Map(), methods = new Map();
  let drawCount = 0;
  const finite = n => typeof n === 'number' && Number.isFinite(n);
  const pair = a => Array.isArray(a) && a.length === 2 && a.every(finite);
  const entries = () => Object.entries(pack).flatMap(([category, group]) =>
    Object.entries(group).map(([id, entry]) => ({ category, id, entry })));
  const point = (entry, name) => {
    const p = entry[name];
    return pair(p) && p[0] >= 0 && p[0] <= entry.width && p[1] >= 0 && p[1] <= entry.height ? p : null;
  };
  const box = (entry, name) => {
    const a = entry[name];
    return Array.isArray(a) && a.length === 4 && a.every(finite) &&
      a[0] >= 0 && a[1] >= 0 && a[2] > 0 && a[3] > 0 &&
      a[0] + a[2] <= entry.width && a[1] + a[3] <= entry.height ? a : null;
  };
  function valid(entry) {
    if (!entry || typeof entry.src !== 'string' || !entry.src ||
        !Number.isInteger(entry.width) || !Number.isInteger(entry.height) ||
        entry.width < 1 || entry.height < 1 || entry.width > 16384 || entry.height > 16384 ||
        !finite(entry.worldHeight) || entry.worldHeight <= 0 || entry.worldHeight > 2000 ||
        !['left', 'right', 'none'].includes(entry.facing) || !point(entry, 'pivot')) return false;
    const a = entry.crop;
    return Array.isArray(a) && a.length === 4 && a.every(finite) &&
      a[0] >= 0 && a[1] >= 0 && a[2] > 0 && a[3] > 0 &&
      a[0] + a[2] <= entry.width && a[1] + a[3] <= entry.height;
  }
  function load(category, id) {
    const key = category + '/' + id;
    if (states.has(key)) return states.get(key);
    const entry = pack[category]?.[id];
    if (!entry) return null;
    const state = { key, entry, status: 'invalid', image: null, promise: Promise.resolve() };
    states.set(key, state);
    if (!valid(entry)) return state;
    if (typeof root.Image !== 'function') { state.status = 'unavailable'; return state; }
    state.status = 'loading';
    state.promise = new Promise(resolve => {
      const image = new root.Image();
      state.image = image;
      let settled = false;
      const finish = status => {
        if (settled) return;
        settled = true;
        state.status = status;
        image.onload = image.onerror = null;
        resolve();
      };
      image.onload = () => finish(image.naturalWidth === entry.width && image.naturalHeight === entry.height ? 'ready' : 'wrong-size');
      image.onerror = () => finish('failed');
      try { image.src = entry.src; }
      catch { finish('failed'); }
    });
    return state;
  }
  function asset(category, id, facing = 1) {
    const state = load(category, id);
    if (!state || state.status !== 'ready') return null;
    const entry = state.entry;
    const authored = entry.facing === 'left' ? -1 : 1;
    const flip = entry.facing === 'none' ? 1 : (facing < 0 ? -1 : 1) * authored;
    return { state, entry, flip, scale: entry.worldHeight / entry.crop[3] };
  }
  function localPoint(png, name) {
    const p = point(png.entry, name);
    return p ? { x: (p[0] - png.entry.pivot[0]) * png.scale * png.flip, y: (p[1] - png.entry.pivot[1]) * png.scale } : null;
  }
  function paint(c, png) {
    const a = png.entry, [x, y, w, h] = a.crop, k = png.scale;
    c.save();
    try {
      c.scale(png.flip, 1);
      c.drawImage(png.state.image, x, y, w, h,
        (x - a.pivot[0]) * k, (y - a.pivot[1]) * k, w * k, h * k);
      used.set(png.state.key, (used.get(png.state.key) || 0) + 1);
      drawCount++;
      return true;
    } catch {
      png.state.status = 'failed';
      return false;
    } finally { c.restore(); }
  }
  function atWorld(renderer, png, q, sx = renderer.unit, sy = sx) {
    const c = renderer.ctx;
    c.save(); c.translate(q.x, q.y); c.scale(sx, sy);
    const drawn = paint(c, png);
    c.restore();
    return drawn;
  }
  function emission(renderer, png, from, to, stretchToTarget = false) {
    const anchor = localPoint(png, 'emissionAnchor');
    if (!anchor || png.entry.facing !== 'right') return false;
    const dx = to.x - from.x, dy = to.y - from.y, distance = Math.hypot(dx, dy);
    if (!(distance > 0)) return false;
    const right = (png.entry.crop[0] + png.entry.crop[2] - png.entry.pivot[0]) * png.scale;
    const length = right - anchor.x;
    if (!(length > 0)) return false;
    const c = renderer.ctx;
    c.save(); c.translate(from.x, from.y); c.rotate(Math.atan2(dy, dx));
    c.scale(stretchToTarget ? distance / length : renderer.unit, renderer.unit);
    c.translate(-anchor.x, -anchor.y);
    const drawn = paint(c, png);
    c.restore();
    return drawn;
  }
  function atSource(renderer, png, origin, sx, sy) {
    // A pair authored on the same source canvas (door and frame) must keep
    // that common transform; their individual crops/heights are not two scales.
    const c = renderer.ctx, k = png.scale;
    c.save(); c.translate(origin.x, origin.y); c.scale(sx / k, sy / k);
    c.translate(png.entry.pivot[0] * k, png.entry.pivot[1] * k);
    const drawn = paint(c, png);
    c.restore();
    return drawn;
  }
  function coverHand(c, png, name) {
    const p = localPoint(png, name);
    if (!p) return;
    // Recompose only the existing pixels around a verified hand; source images
    // stay untouched. This lets a compact foreground pistol remain visible
    // without painting its grip over the actor's fingers.
    c.save(); c.beginPath(); c.ellipse(p.x, p.y, 3.2, 4.1, 0, 0, Math.PI * 2); c.clip();
    paint(c, png); c.restore();
  }
  const fallback = (name, self, args) => native[name]?.apply(self, args);
  const near = (r, a, n) => r.game.distance(a, r.game.p) < n;
  const profileFor = role => root.SoSData.fidelity.characters[role] || root.SoSData.fidelity.characters.worker;

  // Use only accepted changes in the simulation. A pickup is not a gesture,
  // and loading an older save must never re-play a transient action.
  const fieldUse = new WeakMap();
  function observeField(renderer) {
    const g = renderer.game, s = g?.state;
    if (!s?.stats || !g.p || !g.room) return;
    if (g.room.id === 's02' && s.flags.accident) {
      load('characters', 'decker-medical-seated');
      load('characters', 'decker-medical-rising');
    }
    if (!s.flags.equipped) return;
    const before = fieldUse.get(s);
    const { time, medkitsUsed, filtersUsed } = s.stats;
    const { trackerOn, moving, crouch, dodgeTime } = g.p;
    const tracker = !!s.inventory.tracker;
    const room = g.room.id;
    if (!before) {
      load('characters', 'decker-medkit');
      load('characters', 'decker-filter');
    }
    if (tracker && !before?.tracker) load('characters', 'decker-tracker');
    let pose = null, until = 0;
    if (before?.room === room && time >= before.time && !s.failed && !s.finished &&
        !moving && !crouch && !dodgeTime && !g.activeWork && !renderer.reduced) {
      const item = medkitsUsed > before.medkitsUsed ? 'medkit' : filtersUsed > before.filtersUsed ? 'filter' :
        tracker && before.tracker && before.trackerOn !== trackerOn ? 'tracker' : null;
      if (item) {
        pose = 'decker-' + item;
        until = time + .95;
      } else if (before.until > time) {
        pose = before.pose;
        until = before.until;
      }
    }
    fieldUse.set(s, { time, medkitsUsed, filtersUsed, tracker, trackerOn, room, pose, until });
  }

  // The room timer belongs to the save. An interrupted arrival can resume,
  // but an ordinary visit to the doctor cannot restart it.
  function arrivalPose(renderer) {
    const g = renderer.game;
    if (renderer.reduced || g.activeWork || g.p.moving || g.state.flags.report_sent ||
        g.current?.id !== 'o02-01' || g.state.failed) return null;
    const at = g.room.arrivalAnchors?.find(a => a.id === 'link-02-arrival');
    if (!at || g.p.x !== at.x || g.p.z !== at.z) return null;
    const t = g.rs.localTime;
    if (!finite(t) || t < 0 || t >= 1.35) return null;
    const key = t < .8 ? 'decker-medical-seated' : 'decker-medical-rising';
    return pack.characters[key]?.arrivalScope === at.id ? key : null;
  }

  // The room event is also emitted after a save import. Only continuity of
  // this actor, a new door count and the paired landing prove a live arrival.
  const arrivals = new WeakMap();
  const steps = ['lift', 'stride', 'land'];
  function observeArrival(renderer) {
    const g = renderer.game, s = g.state, p = g.p, room = g.room;
    const { time, doors } = s?.stats || {};
    if (!p || !room || !finite(time) || !Number.isSafeInteger(doors) || s.failed || s.finished ||
        s.flags.equipped || s.inventory.pistol || renderer.reduced) {
      arrivals.delete(renderer);
      return;
    }
    const last = arrivals.get(renderer);
    const continuous = last?.state === s && last.actor === p && time >= last.time;
    if (!continuous) for (const phase of steps) load('characters', 'decker-cross-' + phase);
    const seen = { state:s, actor:p, room, time, doors };
    arrivals.set(renderer, seen);
    if (!continuous || room.id === 's03' || p.moving || p.crouch || p.dodgeTime ||
        g.activeWork || renderer.focus) return;

    let start;
    if (room === last.room && doors === last.doors) {
      start = last.start;
    } else if (doors === last.doors + 1 && time - last.time <= .1) {
      const exit = last.room.doors?.find(d => d.to === room.id);
      if (!exit) return;
      const back = room.doors.find(d => d.pair === exit.pair && d.to === last.room.id);
      const at = back ? g.portalLanding(back) : room.arrivalAnchors?.find(a => a.pair === exit.pair);
      if (!at || p.x !== at.x || p.z !== g.zFor(at)) return;
      // Stay at rest for the whole arrival if a frame is not ready. A
      // delayed load must not start a partial gesture after the crossing.
      if (!steps.every(phase => {
        const entry = asset('characters', 'decker-cross-' + phase)?.entry;
        return entry?.pose === 'cross' && entry.phase === phase && entry.stateSource === 'characters/decker' &&
          entry.unarmedOnly === true && entry.facing === 'right' &&
          entry.sceneScope?.includes(room.id) && entry.portalScope?.includes(exit.pair);
      })) return;
      start = last.time;
    }
    if (!finite(start)) return;
    const phase = steps[Math.floor((time - start + 1e-9) / .15)];
    if (phase) {
      seen.start = start;
      seen.pose = 'decker-cross-' + phase;
    }
  }

  function breathingFrame(renderer, actor, kind) {
    const g = renderer.game, s = g.state;
    if (!s.rescue?.active || s.rescue.aboard || renderer.reduced || s.failed ||
        actor.status !== 'following' || actor.room !== g.room.id || !s.rescue.actors.includes(actor)) return null;
    const key = kind + '-inhale', alternate = pack.parasites[key];
    if (alternate?.hostPatient !== actor.id || alternate.worldHeight !== pack.parasites[kind]?.worldHeight ||
        !alternate.sceneScope.includes(g.room.id)) return null;
    const phase = (s.stats.time + (kind === 'royal' ? .65 : 0)) % 2.8;
    const frame = asset('parasites', key);
    return phase < 1.05 ? frame : null;
  }

  // Running drains stamina only on accepted movement. Observe its change
  // on the simulation clock so pauses, touch input and slow analogue motion
  // have the same semantics, without adding a field to the save.
  const strides = new WeakMap();
  const runningPoses = ['decker-run-a', 'decker-run-pass-a', 'decker-run-b', 'decker-run-pass-b'];
  const workingPoses = ['decker-interact-lift', 'decker-interact-reach'];
  function civilianPose(renderer, walking) {
    const g = renderer.game, p = g.p, state = g.state;
    const time = state.stats?.time, room = g.room.id;
    if (renderer.reduced || state.failed || state.finished || !finite(time)) {
      strides.delete(renderer);
      return null;
    }
    const last = strides.get(renderer);
    const same = last?.state === state && last.room === room && last.mode === g.mode &&
      last.actor === p && time >= last.time && time - last.time <= .25;
    if (!same) {
      for (const id of [...runningPoses, ...workingPoses]) load('characters', id);
    }
    const running = walking && !g.activeWork && same &&
      (time === last.time ? last.running : p.stamina < last.stamina);
    const start = running && last.running && p.facing === last.facing ? last.start : time;
    strides.set(renderer, {state, room, time, actor:p, mode:g.mode, stamina:p.stamina, facing:p.facing, running, start});
    let id;
    if (running) {
      id = runningPoses[Math.floor((time - start) * 10 + 1e-7) % runningPoses.length];
    } else {
      const job = g.activeWork;
      if (p.moving || !job || job.id !== g.current?.id || !finite(job.progress) ||
          job.progress < .08 || job.progress >= .94) return null;
      id = workingPoses[job.progress >= .28 && job.progress < .74 ? 1 : 0];
      if (!pack.characters?.[id]?.actionScope?.includes(job.id)) return null;
    }
    const entry = pack.characters?.[id];
    return entry?.unarmedOnly === true && entry.sceneScope?.includes(room) ? id : null;
  }

  function bodyAsset(renderer, actor, role, portrait, time) {
    const g = renderer.game, actualPlayer = actor === g.p && role === 'decker';
    const armed = !portrait && (role === 'manning' || actualPlayer && g.state.inventory.pistol);
    const posture = actualPlayer && g.p.dodgeTime > 0 ? '-dodge' : actualPlayer && g.p.crouch ? '-crouch' : '';
    // Chapter-four medical variants belong only to the existing sanitary
    // transit scene. The generic medic/civilian portraits and all simulation
    // identities remain unchanged in every other room.
    const medicalPose = !portrait && g.room.id === 's03' ?
      actualPlayer && !armed ? 'decker-medical-gown' : role === 'medic' ? 'carlyle-physician' : null : null;
    const reportEntry = pack.characters?.['decker-medical-report'];
    const report = medicalPose === 'decker-medical-gown' && !posture && !actor.moving &&
      g.current?.id === 'o02-01' && !g.state.flags.report_sent && g.activeWork?.id === 'o02-01' &&
      finite(g.activeWork.progress) && g.activeWork.progress >= 0 && g.activeWork.progress <= 1 &&
      reportEntry?.heldProp === 'objectives/icc-handheld' && reportEntry.sceneScope?.includes('s03') &&
      reportEntry.actionScope?.includes('o02-01');
    const focus = !portrait && actualPlayer && !armed && !posture && !medicalPose &&
      !actor.moving && !g.activeWork && renderer.focus;
    // Contact and passing poses share the same half-second presentation cycle.
    // The native simulation clock pauses with the game; reduced motion keeps
    // the existing static pose. This does not create a locomotion state.
    const walking = !portrait && actualPlayer && !armed && !posture && !medicalPose && actor.moving && !renderer.reduced;
    const clock = Math.max(0, finite(time) ? time : finite(g.time) ? g.time : 0);
    const phase = Math.floor(clock * 8) % 4;
    const walk = ['decker-walk-a', 'decker-walk-pass-a', 'decker-walk-b', 'decker-walk-pass-b'];
    // These poses only follow movement already owned by the real actors. A
    // portrait/copy, another weapon or a player's work/reload is not a gait.
    const armedWalking = !portrait && armed && g.state.flags.equipped && actor.moving && !renderer.reduced &&
      (actualPlayer ? !posture && g.p.weapon === 'pistol' && g.p.reload <= 0 && !g.activeWork :
        role === 'manning' && actor === g.state.companion && g.chapter.number < 17);
    const armedWalk = armedWalking ? actualPlayer ?
      'decker-walk-' + (Math.floor(clock * 4) % 2 ? 'b' : 'a') + '-ready' :
      ['manning-walk-a-ready', 'manning-walk-pass-a-ready', 'manning-walk-b-ready', 'manning-walk-pass-b-ready'][phase] : null;
    const talking = !portrait && actor.id === role && root.SoSEquipmentArt?.speaker?.(g) === actor;
    const speech = talking ? (medicalPose || role) + '-dialogue' : null;
    const pose = speech && pack.characters?.[speech];
    const arrival = !posture && medicalPose === 'decker-medical-gown' && arrivalPose(renderer);
    const field = !posture && !portrait && !medicalPose && actualPlayer && !renderer.focus && fieldUse.get(g.state)?.pose;
    let civil = null;
    if (actualPlayer && !portrait) {
      if (!armed && !posture && !medicalPose) {
        civil = civilianPose(renderer, walking);
        const arrivalStep = arrivals.get(renderer);
        if (arrivalStep?.state === g.state && !actor.moving && !g.activeWork && !renderer.reduced)
          civil ||= arrivalStep.pose;
      }
      else strides.delete(renderer);
    }
    const candidates = portrait ? [role] : [...new Set([
      ...(pose && pose.speaker === role && pose.sceneScope?.includes(g.room.id) &&
        pose.facing === 'right' && pose.worldHeight === 110 ? [speech] : []),
      ...(report ? ['decker-medical-report'] : []),
      ...(arrival ? [arrival] : []),
      ...(field && pack.characters[field]?.sceneScope.includes(g.room.id) ? [field] : []),
      ...(medicalPose ? [medicalPose] : []),
      ...(focus ? ['decker-focus'] : []),
      ...(civil ? [civil] : []),
      ...(walking ? [walk[phase], 'decker-walk-' + (phase >= 2 ? 'b' : 'a')] : []),
      ...(armedWalk ? [armedWalk] : []),
      ...(armed ? [role + posture + '-ready'] : []), role + posture,
      ...(armed ? [role + '-ready'] : []), role,
    ])];
    for (const id of candidates) {
      const png = asset('characters', id, actor.facing || 1);
      if (!png || armed && png.entry.weaponHidden !== true && !point(png.entry, 'handAnchor')) continue;
      if (id === armedWalk && (png.entry.armedOnly !== true || !png.entry.weaponScope?.includes('pistol') ||
          !png.entry.roleScope?.includes(role) || !png.entry.motionScope?.includes('walk') ||
          png.entry.weaponHidden === true || !point(png.entry, 'handAnchor') || !point(png.entry, 'supportHandAnchor'))) continue;
      if (!portrait && actualPlayer && g.state.flags.equipped && g.p.lamp && !point(png.entry, 'lampAnchor')) continue;
      png.pose = id;
      png.armed = armed;
      png.postureScale = posture && !id.includes(posture) ? .78 : 1;
      return png;
    }
    return null;
  }
  const portraitWaits = new WeakMap();
  function redrawPortraitWhenReady(renderer, actor, t, role) {
    const canvas = renderer.canvas, pending = load('characters', role);
    if (!pending || pending.status !== 'loading' || portraitWaits.has(canvas)) return;
    portraitWaits.set(canvas, true);
    pending.promise.then(() => {
      portraitWaits.delete(canvas);
      if (pending.status !== 'ready' || canvas.isConnected === false) return;
      const c = renderer.ctx;
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = '#132a36'; c.fillRect(0, 0, canvas.width, canvas.height);
      renderer.human(actor, t, role);
      c.restore();
    });
  }
  R.human = function (a, t, role) {
    // The composite behind the S38 window never replaces a cast portrait.
    if (role === 'worker') return fallback('human', this, arguments);
    const g = this.game, c = this.ctx;
    const portrait = this.canvas.classList?.contains('castPortrait') === true;
    if (!portrait && (a === g.p || a === g.state.companion)) {
      this._pngMuzzles ||= Object.create(null);
      delete this._pngMuzzles[role];
    }
    const png = bodyAsset(this, a, role, portrait, t);
    if (!png) {
      if (portrait) redrawPortraitWhenReady(this, a, t, role);
      return fallback('human', this, arguments);
    }
    let weapon = null, grip = null, hand = null;
    if (png.armed && png.entry.weaponHidden !== true) {
      const id = role === 'decker' ? g.p.weapon : 'pistol';
      weapon = asset('weapons', id, a.facing || 1);
      grip = weapon && localPoint(weapon, 'gripAnchor');
      hand = localPoint(png, 'handAnchor');
      if (!weapon || !grip || !hand) return fallback('human', this, arguments);
    }
    const q = this.pos(a.x, g.zFor(a)), s = this.unit * (.82 + g.zFor(a) * .30) * png.postureScale;
    this.shadow(q, 24 * s);
    c.save(); c.translate(q.x, q.y); c.scale(s, s);
    const frontWeapon = weapon?.entry.bodyLayer === 'front';
    const paintWeapon = () => {
      c.save(); c.translate(hand.x - grip.x, hand.y - grip.y); const ok = paint(c, weapon); c.restore(); return ok;
    };
    if (weapon && !frontWeapon && !paintWeapon()) { c.restore(); return fallback('human', this, arguments); }
    // Empty hands in the body image cover the mounted weapon, keeping its grip
    // behind the fingers instead of painting a firearm across them.
    if (!paint(c, png)) { c.restore(); return fallback('human', this, arguments); }
    if (frontWeapon) {
      if (!paintWeapon()) { c.restore(); return fallback('human', this, arguments); }
      coverHand(c, png, 'handAnchor'); coverHand(c, png, 'supportHandAnchor');
    }
    const muzzle = weapon && localPoint(weapon, 'muzzleAnchor');
    if (muzzle && !portrait && (a === g.p || a === g.state.companion)) {
      this._pngMuzzles[role] = {
        weapon: role === 'manning' ? 'ally' : g.p.weapon,
        x: (hand.x - grip.x + muzzle.x) * s,
        y: (hand.y - grip.y + muzzle.y) * s,
      };
    }
    if (!portrait && a === g.p && g.state.flags.equipped) {
      let p = localPoint(png, 'lampAnchor');
      const lamp = p && asset('equipment', 'lamp', a.facing || 1);
      const mount = lamp && localPoint(lamp, 'mountAnchor'), tip = lamp && localPoint(lamp, 'emitterAnchor');
      if (mount && tip) {
        c.save(); c.translate(p.x - mount.x, p.y - mount.y);
        const mounted = paint(c, lamp); c.restore();
        if (mounted) p = { x: p.x - mount.x + tip.x, y: p.y - mount.y + tip.y };
      }
      if (g.p.lamp && p) {
        const f = a.facing < 0 ? -1 : 1;
        this.ellipse(p.x, p.y, 3, 3, '#e0d08b');
        const beam = c.createLinearGradient(p.x, p.y, p.x + f * 330, p.y);
        beam.addColorStop(0, '#e1e6ad19'); beam.addColorStop(1, '#e1e6ad00');
        this.path([[p.x, p.y], [p.x + f * 330, p.y - 50], [p.x + f * 330, p.y + 70]], beam);
      }
    }
    c.restore();
    if (!portrait && role !== 'decker' && near(this, a, 290)) this.text(
      png.pose === 'carlyle-physician' ? 'Médecin du Carlyle' : profileFor(role).name,
      q.x, q.y - 126 * this.unit, 11, '#d4dcce', 'center');
  };

  // A brief diagram replays an observed mine crossing. The landing itself
  // stays instantaneous in the simulation. A save opened at either station
  // cannot trigger the replay. Suspension, speed and scale are illustrative.
  const shafts = new WeakMap();
  function showLiftTravel(renderer) {
    const g = renderer.game, state = g?.state;
    if (!state?.stats || !g.room || renderer.canvas?.id !== 'scene') return;
    const room = g.room.id, clock = state.stats.time;
    const previous = shafts.get(renderer);
    const same = previous?.state === state && previous.clock <= clock;
    let departure = same ? previous.departure : null;
    if (!same || previous.room !== room) {
      const landing = same && g.room.doors.find(d => d.to === previous.room && d.pair === 'link-14' &&
        d.kind === 'lift' && d.portal?.type === 'lift-cage');
      departure = landing && state.flags.lift_ready && g.distance(g.p, landing) < 160 ? clock : null;
    }
    if (renderer.reduced || state.failed || departure !== null && clock - departure >= 2.1) departure = null;
    shafts.set(renderer, { state, room, clock, departure });
    if (departure === null) return;
    const cage = asset('doors', 'lift-cage');
    if (!cage || !box(cage.entry, 'apertureBounds')) return;
    const elapsed = clock - departure;
    const t = Math.min(1, Math.max(0, (elapsed - .22) / 1.38));
    const progress = t * t * (3 - 2 * t);
    const down = room === 's15';
    const y = 120 + (down ? progress : 1 - progress) * 116;
    const c = renderer.ctx;
    const scale = Math.min(1.15, renderer.W / 530, renderer.H / 530);
    c.save();
    c.translate((renderer.W - 286 * scale) / 2, 14);
    c.scale(scale, scale);
    if (elapsed > 1.85) c.globalAlpha = Math.max(0, (2.1 - elapsed) / .25);
    renderer.rect(0, 0, 286, 260, '#07191ef5', '#728981');
    renderer.text('CAGE  /  ' + (down ? 'DESCENTE' : 'REMONTÉE'), 143, 24, 15, '#ead19f', 'center');
    renderer.line(10, 37, 276, 37, '#355350', 1);
    for (const x of [17, 110]) renderer.line(x, 45, x, 246, '#798f8b', 2);
    for (const x of [55, 72]) renderer.line(x, 44, x, y - 59, '#c4c7a8', 2);
    for (const [i, name] of ['Tête de puits', 'Recette'].entries()) {
      const stop = 120 + 116 * i, aligned = Math.abs(y - stop) < 1;
      const color = aligned ? '#b9edca' : '#a9b9b5';
      renderer.line(12, stop, 116, stop, color, 2);
      renderer.text(name, 129, stop - 17, 16, color);
      if (aligned) renderer.text(t < .5 ? 'DÉPART' : 'ARRIVÉE', 129, stop + 2, 11, '#efca90');
    }
    atWorld(renderer, cage, { x: 63.5, y }, .37);
    c.restore();
  }

  // The simulation changes rooms immediately. Draw the approach or departure
  // only after observing the matching transition on this live game state.
  const flights = new WeakMap();
  function showShuttle(renderer) {
    const g = renderer.game, state = g?.state;
    if (!state?.stats || !g.room || renderer.canvas?.id !== 'scene') return;
    const room = g.room.id, clock = state.stats.time;
    const prev = flights.get(renderer);
    const same = prev?.state === state && prev.clock <= clock;
    let start = same ? prev.start : null;
    if (!same || prev.room !== room) {
      const inbound = same && prev.room === 's10' && room === 's11';
      const outbound = same && prev.room === 's37' && room === 's38' && state.flags.live_capture;
      start = inbound || outbound ? clock : null;
      if (!renderer.reduced && (room === 's10' || room === 's37')) {
        for (const id of ['dropship', 'shuttle-flight', 'shuttle-descent']) load('decor', id);
      }
    }
    if (renderer.reduced || state.failed || start !== null && clock - start >= 3.2) start = null;
    flights.set(renderer, { room, state, clock, start });
    if (start === null) return;

    const elapsed = clock - start, inbound = room === 's11';
    const t = Math.min(1, Math.max(0, (elapsed - (inbound ? .1 : .65)) / 2.25));
    const progress = t * t * (3 - 2 * t);
    const altitude = inbound ? 1 - progress : progress;
    const phase = altitude === 0 ? 'dropship' : altitude < .53 ? 'shuttle-descent' : 'shuttle-flight';
    const craft = asset('decor', phase);
    if (!craft) return;
    const c = renderer.ctx, scale = Math.min(1.15, renderer.W / 430, renderer.H / 465);
    c.save();
    c.translate((renderer.W - 330 * scale) / 2, 14);
    c.scale(scale, scale);
    if (elapsed > 2.95) c.globalAlpha = (3.2 - elapsed) / .25;
    renderer.rect(0, 0, 330, 178, '#07191ef5', '#728981');
    renderer.text(inbound ? 'APPROCHE' : 'DÉPART', 14, 21, 14, '#f3cb8e');
    renderer.text(altitude === 0 ? 'Accès à la soute' : altitude < .53 ? 'Train sorti' : 'En vol',
      315, 21, 14, '#c5e6d6', 'right');
    renderer.line(12, 36, 318, 36, '#355350', 1);
    renderer.line(12, 158, 318, 158, '#c6ad7a', 2);
    const width = 145 - 34 * altitude;
    const [left, top, w, h] = craft.entry.crop;
    const x = 165 + (inbound ? -84 : 84) * altitude;
    const y = 158 - 68 * Math.sqrt(altitude);
    const size = width / (w * craft.scale);
    // Match the centreline and ground contact even when the ramp is lowered.
    const [px, py] = craft.entry.pivot;
    atWorld(renderer, craft, { x: x + (px - left - w / 2) * width / w,
      y: y + (py - top - h) * width / w }, size);
    c.restore();
  }

  // The short effects can expire before an image decodes. Start loading
  // when the relevant room or inventory becomes available, never on a card.
  function primeEffect(renderer, id) {
    load('effects', id);
    if (!renderer.reduced) {
      load('effects', id + '-rise');
      load('effects', id + '-fade');
    }
  }
  function drawEffect(base, frame, draw) {
    if (frame !== base) {
      const png = asset('effects', frame);
      if (png && png.entry.stateSource === 'effects/' + base &&
          frame === base + '-' + png.entry.phase && draw(png)) return true;
    }
    const original = asset('effects', base);
    return !!original && draw(original);
  }
  const riseEnd = .65, fadeStart = .36;
  function flashFrame(renderer, base, event) {
    if (renderer.reduced) return base;
    const remaining = event.ttl / event.max;
    return remaining > riseEnd ? base + '-rise' : remaining > fadeStart ? base : base + '-fade';
  }
  // The presentation queue owns a copy of the event. At the 50 ms frame
  // cap a step can cross an entire phase. Sample the missed interval at
  // its midpoint once, including on an uneven cadence. Do not stretch a
  // static fallback, a paused frame or an explicit large time jump.
  function flashTime(renderer, id, event, dt) {
    const { ttl, max } = event, next = ttl - dt;
    if (!id || renderer.reduced || dt <= 0 || dt > .05) return next;
    const rise = max * riseEnd, fade = max * fadeStart;
    let sample;
    if (ttl === max && next <= rise) sample = (max + rise) / 2;
    else if (ttl > rise && next <= fade) sample = (rise + fade) / 2;
    else if (ttl > fade && next <= 0) sample = fade / 2;
    else return next;
    return [id, id + '-rise', id + '-fade'].every(key => states.get('effects/' + key)?.status === 'ready')
      ? sample : next;
  }

  const nativeDraw = R.draw;
  R.draw = function (time, dt) {
    this._pngMuzzles = Object.create(null);
    observeArrival(this);
    observeField(this);
    if (this.canvas?.id === 'scene' && this.game.state?.flags?.equipped) {
      if (this.game.room.enemySpawns?.length) {
        primeEffect(this, 'impact');
        primeEffect(this, 'muzzle');
      }
      if (this.game.state.inventory?.flame) primeEffect(this, 'flame');
      if (this.game.state.inventory?.foam) primeEffect(this, 'foam');
    }
    const result = nativeDraw.call(this, time, dt);
    showLiftTravel(this);
    showShuttle(this);
    return result;
  };
  R.drawEffects = function (dt) {
    for (const e of this.effects) {
      const id = e.type !== 'shot' ? null :
        e.weapon === 'flame' ? 'flame' : ['pistol', 'pulse', 'ally'].includes(e.weapon) ? 'muzzle' : null;
      e.ttl = flashTime(this, id, e, dt);
      if (e.ttl <= 0) continue;
      const c = this.ctx; c.save(); c.globalAlpha = e.ttl / e.max;
      if (e.type === 'shot') {
        const a = this.pos(e.from.x, this.game.mode === 'SIDE' ? .55 : e.from.z);
        const b = this.pos(e.to.x, this.game.mode === 'SIDE' ? .55 : e.to.z);
        const muzzle = this._pngMuzzles?.[e.weapon === 'ally' ? 'manning' : 'decker'];
        const attached = muzzle?.weapon === e.weapon;
        const x = a.x + (attached ? muzzle.x : 25), y = a.y + (attached ? muzzle.y : -61 * this.unit);
        const color = e.weapon === 'flame' ? '#f7c268' : e.weapon === 'foam' ? '#c9d4b0' : '#e8dcb2';
        // Flame follows the accepted shot's exact endpoint. The foam PNG is a
        // settled mass, so it belongs to an enemy's real foam state below.
        const target = { x: b.x, y: b.y - 62 * this.unit };
        const drawn = id === 'flame' && drawEffect(id, flashFrame(this, id, e),
          image => emission(this, image, { x, y }, target, true));
        if (!drawn) {
          this.line(x, y, target.x, target.y, color, e.weapon === 'flame' ? 13 : e.weapon === 'foam' ? 9 : 1.7);
          const flash = id === 'muzzle' && drawEffect(id, flashFrame(this, id, e),
            image => emission(this, image, { x, y }, target));
          if (!flash) {
            this.ellipse(attached ? x : a.x + 29, y, 13, 6, color);
          }
        }
      } else {
        const a = this.pos(e.x, this.game.mode === 'SIDE' ? .55 : e.z);
        const id = e.type === 'hit' ? 'impact' : e.type === 'spark' ? 'spark' : null;
        const frame = id === 'impact' ? flashFrame(this, id, e) : id;
        const contact = { x: a.x, y: a.y - 60 * this.unit };
        if (!id || !anchoredEffect(this, id, frame, contact, 'impactAnchor')) {
          for (let j = 0; j < 7; j++) {
            const angle = j * .89, radius = (1 - e.ttl / e.max) * 60;
            this.line(a.x, a.y - 60 * this.unit, a.x + Math.cos(angle) * radius, a.y - 60 * this.unit + Math.sin(angle) * radius, '#c2cf82', 2);
          }
        }
      }
      c.restore();
    }
    this.effects = this.effects.filter(e => e.ttl > 0);
  };

  // Work belongs to the original engine. Read the stored duration on each
  // frame, including after a load. A released control holds its last angle.
  function machineFor(game, kind) {
    const key = kind + '-rotor', a = pack.decor?.[key];
    const id = a?.operations?.[game.room.id];
    if (!id) return null;
    const objective = root.SoSCore.OBJECTIVES[id];
    const raw = objective || game.room.devices.find(d => d.id === id);
    if (!raw) return null;
    const finished = !!(objective ? game.state.flags[raw.flag] : game.state.optional[id]);
    if (objective && !finished && game.current?.id !== id) return null;
    const target = { ...raw, action: objective ? 'objective' : 'device' };
    const { duration } = game.operation(target);
    const elapsed = Math.min(duration, game.rs.work[id] || 0);
    return { key, target, duration, finished, elapsed, fraction: finished ? 1 : elapsed / duration };
  }

  function rotor(renderer, kind, host) {
    const action = machineFor(renderer.game, kind);
    if (!action) return;
    const wheel = asset('decor', action.key);
    if (!wheel) return;
    const c = renderer.ctx, a = wheel.entry, original = host.entry;
    if (a.hostSize[0] !== original.width || a.hostSize[1] !== original.height) return;
    const [x, y] = a.hostCenter, k = host.scale;
    c.save();
    try {
      // Preserve the immobile guards in front of the wheel. Coordinates
      // refer to the host PNG, before the projected axis and rotation.
      c.translate(-original.pivot[0] * k, -original.pivot[1] * k);
      c.scale(k, k);
      c.beginPath();
      c.rect(0, 0, original.width, original.height);
      if (kind === 'generator') {
        c.rect(120, 640, 500, 18);
        c.rect(120, 746, 500, 20);
      } else if (kind === 'pump') {
        c.moveTo(415, 666); c.lineTo(486, 666); c.lineTo(590, 776);
        c.lineTo(590, 825); c.lineTo(415, 825); c.closePath();
      } else if (kind === 'hoist-drive') {
        c.rect(902, 704, 51, 111);
      } else if (kind === 'winch') {
        c.moveTo(740, 419); c.lineTo(830, 419); c.lineTo(830, 850);
        c.lineTo(605, 850); c.lineTo(640, 600); c.lineTo(740, 600); c.closePath();
      }
      c.clip('evenodd');
      c.translate(x, y);
      c.scale(a.axisRatio / k, 1 / k);
      if (!renderer.reduced && action.fraction < 1) c.rotate(action.fraction * a.turns * 2 * Math.PI);
      c.scale(a.crop[3] / a.crop[2], 1);
      paint(c, wheel);
    } finally { c.restore(); }
  }

  // The survey marker is uncovered as the crew works. Read the campaign's
  // saved work, so stopping, pausing or reloading holds the bucket in place.
  function excavatorPhase(game) {
    const target = game.current;
    if (game.room.id !== 's21' || target?.id !== 'o07-02' || game.state.flags[target.flag]) return 'idle';
    const duration = game.operation({ ...target, action: 'objective' })?.duration;
    const seconds = game.rs.work[target.id];
    if (!(duration > 0) || !finite(seconds)) return 'idle';
    const progress = seconds / duration;
    if (progress < 1 / 6 || progress >= 5 / 6) return 'idle';
    return progress < .5 ? 'lower' : 'curl';
  }

  function trenchPose(renderer) {
    if (renderer.reduced) return null;
    // Request both PNGs on approach. A partial set keeps the parked machine.
    const lower = asset('decor', 'excavator-lower'), curl = asset('decor', 'excavator-curl');
    if (![lower, curl].every(png => png?.entry.stateSource === 'decor/excavator' &&
        png.entry.operationId === 'o07-02' && png.entry.sceneScope?.includes('s21'))) return null;
    const phase = excavatorPhase(renderer.game);
    return phase === 'lower' ? lower : phase === 'curl' ? curl : null;
  }

  function drawTrenchExcavator(renderer, t) {
    const c = renderer.ctx, base = asset('decor', 'excavator'), pose = trenchPose(renderer);
    // The camera reserves 40% of the view behind the player. Use the extra
    // room on wide screens to clear the crew labels above the survey case.
    const margin = Math.min(245, Math.max(0, (renderer.W - 1100) / 2));
    const station = renderer.game.room.dressing?.find(a => a.kind === 'survey');
    c.save();
    try {
      if (margin && station?.scale) c.translate(-margin / (renderer.unit * station.scale), 0);
      if (base && ((pose && paint(c, pose)) || paint(c, base))) return;
      return fallback('decor', renderer, ['excavator', t]);
    } finally { c.restore(); }
  }

  R.decor = function (kind, t) {
    // Exchange the two non-colliding background machines only in the trench.
    // The survey rig marks the approach (614). The working bucket must be
    // visible at the survey station (1690), beside the objective (1715).
    if (this.game.room.id === 's21') {
      if (kind === 'excavator') kind = 'survey';
      else if (kind === 'survey') return drawTrenchExcavator(this, t);
    }
    const png = asset('decor', kind);
    if (!png || !paint(this.ctx, png)) return fallback('decor', this, arguments);
    const c = this.ctx;
    rotor(this, kind, png);
    // The chart rests against the cot rail; cups sit on its instrument cabinet.
    // Source anchors are calibrated only for this existing, unmodified medical
    // drawing. Both remain scenery outside the playable strip in s03.
    if (kind === 'medical' && this.game.room.id === 's03' && png.entry.width === 1536 && png.entry.height === 1024) {
      for (const [id, anchor] of [['medical-chart', [785, 568]], ['medical-cups', [1325, 653]]]) {
        const prop = asset('decor', id);
        if (!prop || !prop.entry.sceneScope?.includes('s03')) continue;
        c.save();
        c.translate((anchor[0] - png.entry.pivot[0]) * png.scale, (anchor[1] - png.entry.pivot[1]) * png.scale);
        paint(c, prop); c.restore();
      }
    }
    if (kind === 'viewport' && this.game.room.id === 's39' && png.entry.width === 1536 && png.entry.height === 1024) {
      const planet = asset('planets', 'lv178-orbital');
      if (!planet || !planet.entry.sceneScope?.includes('s39')) return;
      const source = ([x, y]) => [(x - png.entry.pivot[0]) * png.scale, (y - png.entry.pivot[1]) * png.scale];
      // Replace only the glass aperture. The original frame and other ship
      // windows remain intact; this globe is an explicitly interpretive view.
      const corners = [[274, 229], [1192, 229], [1282, 301], [1282, 695], [1202, 766], [271, 766], [193, 696], [193, 311]].map(source);
      c.save(); c.beginPath(); c.moveTo(...corners[0]);
      for (const p of corners.slice(1)) c.lineTo(...p);
      c.closePath(); c.clip();
      const top = source([180, 220]);
      c.fillStyle = '#07151c'; c.fillRect(top[0], top[1], 1120 * png.scale, 560 * png.scale);
      const center = source([805, 525]); c.save(); c.translate(...center); paint(c, planet); c.restore();
      if (this.game.state.flags.strike_seen) {
        const strike = source([922, 563]);
        this.ellipse(strike[0], strike[1], 8, 5, '#ffe0a8');
        this.ellipse(strike[0], strike[1], 14, 9, '#ffe0a844');
      }
      c.restore();
    }
  };
  const interiorFloors = new Set(['medical', 'office', 'decon', 'power', 'relay', 'workshop']);
  const panoramas = new Set(['sand', 'camp', 'ruins', 'bridge', 'lift', 'hangar',
    'home', 'ship', 'armory', 'derelict', 'alien', 'ossuary', 'silica', 'hive', 'stairs', 'queen']);
  // Only the rear plane follows the slower native wall parallax. The existing
  // roof pipes, pillars, signs and entrances are drawn afterward at world speed.
  const footprint = new Map();
  let restingRadius = 0;
  for (const group of ['creatures', 'corpses']) {
    for (const [id, a] of Object.entries(pack[group] || {})) {
      if (!valid(a)) continue;
      const [x, , w, h] = a.crop, pivot = a.pivot[0] - x;
      const radius = Math.max(pivot, w - pivot) * a.worldHeight / h;
      const form = id.replace(/-(?:step-\d+|ready|reach|fold)$/, '');
      if (id === form) restingRadius = Math.max(restingRadius, radius);
      const key = group + '/' + form;
      footprint.set(key, Math.max(footprint.get(key) || 0, radius));
      // A collapse is drawn by the remains pass before the final ground pose.
      if (group === 'creatures' && id.endsWith('-fold')) {
        const corpse = 'corpses/' + form;
        footprint.set(corpse, Math.max(footprint.get(corpse) || 0, radius));
      }
    }
  }
  // Keep the full cast on one scale for every phase of an encounter. Only
  // the queen's chamber needs the reserve for her outstretched silhouette.
  const portraitUnits = new WeakMap();
  const widest = 2 * Math.max(0, ...footprint.values()) * (.85 + .33);
  function fitPortrait(renderer) {
    const unit = portraitUnits.get(renderer);
    if (unit) renderer.unit = renderer.game.room.id === 's33'
      ? Math.min(unit, (renderer.W - 24) / widest) : unit;
  }
  const nativeResize = R.resize;
  R.resize = function () {
    nativeResize.call(this);
    portraitUnits.delete(this);
    if (this.W >= this.H) return;
    const aspect = this.H / this.W;
    this.W = Math.max(this.W, 800);
    this.H = this.W * aspect;
    if (restingRadius) {
      portraitUnits.set(this, Math.min(this.unit, (this.W - 24) / (2 * restingRadius * 1.18)));
      fitPortrait(this);
    }
  };

  // Bound the camera between the native pan and the first world painting.
  // Reserve the same footprint for both facings and all poses, even while
  // textures are loading. The floor, pointer and actors share this camera.
  function frameEncounter(r) {
    if (!(r.W < r.H) || !r.game.p || !r.game.rs) return;
    fitPortrait(r);
    const g = r.game, player = g.p.x, width = r.W;
    const margin = 96 * r.unit;
    let left, right;
    let nearest = Infinity;
    function consider(actor, group) {
      const distance = Math.abs(actor.x - player);
      if (distance >= nearest || distance > width * .66) return;
      const kind = morphology(actor.kind);
      const radius = footprint.get(group + '/' + kind);
      if (!radius) return;
      // Reserve the whole pose while both participants fit. Release the
      // margin proportionally near the outer limit, even for small bodies.
      const depth = group === 'corpses' && kind === 'facehugger' ? 1 : .85 + g.zFor(actor) * .33;
      const weight = Math.min(1, (width * .66 - distance) / (width * .08));
      const span = (radius * r.unit * depth + 10) * weight;
      if (span <= 0) return;
      nearest = distance;
      left = actor.x - span;
      right = actor.x + span;
    }
    for (const e of g.rs.enemies || []) {
      if (e.hp > 0 && e.mode !== 'captured' && e.mode !== 'dead') consider(e, 'creatures');
    }
    if (!finite(nearest)) for (const e of g.rs.corpses || []) consider(e, 'corpses');
    if (!finite(nearest)) return;
    const playerMin = player + margin - width, playerMax = player - margin;
    const frame = Math.max(right - width, Math.min(left, r.camera));
    const bounded = Math.max(playerMin, Math.min(playerMax, frame));
    r.camera = Math.max(0, Math.min(g.room.width - width, bounded));
  }

  // Room 38 already describes personnel behind glass. Reuse the ship window
  // as a sealed observation bay, on the back wall between the two patients.
  // Its attendant is scenery, not a speaker or a new campaign actor.
  function receptionWindow(r) {
    // Older packs retain the original wall. Request the figure only on delivery.
    const entry = pack.characters?.worker;
    if (!valid(entry) || !entry.sceneScope?.includes('s38') || !entry.actionScope?.includes('o17-01')) return;
    const { game: g, ctx: c, unit: u } = r;
    const frame = asset('decor', 'viewport');
    const worker = g.state.flags.specimens_delivered && asset('characters', 'worker');
    if (!frame || frame.entry.width !== 1536 || frame.entry.height !== 1024) return;
    const x = 858 - r.camera, y = r.H * .56;
    if (x + 120 * u < 0 || x - 120 * u > r.W) return;
    c.save();
    try {
      c.translate(x, y); c.scale(u, u);
      if (!atWorld(r, frame, { x: 0, y: 0 }, .56)) return;
      // The glass aperture is calibrated against the frame, leaving the
      // border and seals visible. All coordinates below are local to the aperture.
      const k = .56 * frame.scale;
      c.translate((737 - frame.entry.pivot[0]) * k, (497 - frame.entry.pivot[1]) * k);
      c.beginPath();
      c.moveTo(-76, -44); c.lineTo(76, -44); c.lineTo(89, -32);
      c.lineTo(89, 32); c.lineTo(76, 44); c.lineTo(-76, 44);
      c.lineTo(-89, 32); c.lineTo(-89, -32); c.closePath(); c.clip();
      const pane = c.createLinearGradient(0, -44, 0, 44);
      pane.addColorStop(0, '#173840'); pane.addColorStop(.34, '#70958e');
      pane.addColorStop(.92, '#385454'); pane.addColorStop(.93, '#132729');
      c.fillStyle = pane; c.fillRect(-90, -44, 180, 88);
      for (let i = -72; i <= 72; i += 36) r.line(i, -43, i, 38, '#0f303952', 1);
      r.rect(-60, -39, 120, 3, '#d3fdf2'); r.rect(-89, 14, 178, 4, '#243d42');
      if (worker) atWorld(r, worker, { x: -3, y: 39 }, .68);
      r.rect(22, 7, 45, 28, '#152c31'); r.rect(25, 10, 39, 13, '#60958d');
      r.rect(30, 13, 22, 2, '#c6f3dd'); r.rect(30, 18, 14, 2, '#90bdac');
      r.rect(13, 32, 75, 4, '#0a252b'); r.rect(13, 32, 75, 1, '#719394');
      r.line(-48, -44, -80, 44, '#bbf6ed22', 14);
      r.line(-33, -44, -65, 44, '#bbf6ed22', 4);
      r.line(70, -44, 38, 44, '#bbf6ed17', 32);
    } finally { c.restore(); }
  }

  R.backdrop = function (t) {
    frameEncounter(this);
    const { id, kind } = this.game.room;
    this.paintedBackdrop = null;
    const panoramic = panoramas.has(kind);
    const png = panoramic || interiorFloors.has(kind) ? asset('backdrop', kind) : null;
    if (!png || !png.entry.sceneScope?.includes(id) || !png.entry.terrainScope?.includes(kind))
      return fallback('backdrop', this, arguments);

    const c = this.ctx, height = this.H * .605, scale = height / png.entry.height;
    const span = png.entry.width * scale;
    const offset = this.camera * .34;
    // Keep the native underpainting at the floor seam, even on a fractional
    // pixel. Rounded outer edges meet exactly, including left of the origin.
    fallback('backdrop', this, arguments);
    let ok = true;
    c.save();
    try {
      c.globalAlpha *= this.highContrast ? .52 : 1;
      if (panoramic) {
        // Keep the sun, falls and ruins unique, even on a wide viewport.
        // Leave extra image width for a single uninterrupted camera pan.
        const travel = Math.max(0, this.game.room.width - this.W);
        const ratio = travel ? Math.max(0, Math.min(1, this.camera / travel)) : .5;
        const drift = Math.min(this.W * .24, travel * (kind === 'sand' ? .19 : .34));
        const zoom = Math.max(scale, (this.W + drift) / png.entry.width);
        const x = (this.W - zoom * png.entry.width) / 2 + (.5 - ratio) * drift;
        const y = (height - zoom * png.entry.height) * (kind === 'sand' ? .22 : .5);
        c.beginPath(); c.rect(0, 0, this.W, height); c.clip();
        ok = atSource(this, png, { x, y }, zoom, zoom);
        if (ok && kind === 'sand') {
          // Carry the native wind across the painted dunes.
          for (let i = 0; i < 6; i++) this.ellipse(
            (i * 313 - this.camera * .05 + (this.reduced ? 0 : t * 3)) % (this.W + 250),
            this.H * (.22 + i * .031), 200, 9, '#ddd0a512');
        }
      } else for (let tile = Math.floor(offset / span); tile * span - offset < this.W; tile++) {
        const x = Math.round(tile * span - offset);
        const end = Math.round((tile + 1) * span - offset);
        if (!atSource(this, png, { x, y: 0 }, (end - x) / png.entry.width, scale)) {
          ok = false;
          break;
        }
      }
    } finally { c.restore(); }
    if (ok && id === 's38') receptionWindow(this);
    if (ok) this.paintedBackdrop = id;
    else fallback('backdrop', this, arguments);
  };
  const additionalFloors = new Set(['home', 'ship', 'armory', 'derelict', 'alien', 'ossuary', 'stairs', 'queen', 'camp', 'ruins', 'bridge', 'lift', 'hangar']);
  R.floor = function (t) {
    fallback('floor', this, arguments);
    const kind = this.game.room.kind;
    const interior = interiorFloors.has(kind);
    const continuous = additionalFloors.has(kind);
    if (!interior && !continuous && !['sand', 'silica', 'hive'].includes(kind)) return;
    const png = asset('terrain', kind);
    if (!png || !png.entry.terrainScope?.includes(kind) || continuous && !png.entry.sceneScope?.includes(this.game.room.id)) return;
    const c = this.ctx, spacing = continuous ? 112 : interior ? 140 : 440;
    c.save(); c.beginPath(); c.rect(0, this.H * .605, this.W, this.H * .395); c.clip();
    c.globalAlpha *= this.highContrast ? .2 : continuous ? .32 : .38;
    // Fixed world positions prevent texture swimming when the camera moves.
    // Native hazards, footprints and actors are painted at later draw stages.
    const first = Math.max(0, Math.floor((this.camera - 600) / spacing));
    const last = Math.min(Math.ceil(this.game.room.width / spacing), Math.ceil((this.camera + this.W + 600) / spacing));
    for (let row = 0; row < 3; row++) for (let i = first; i <= last; i++) {
      const x = i * spacing + (row % 2) * spacing / 2 - this.camera;
      atWorld(this, png, { x, y: this.H * (.70 + row * .105) }, this.unit * (.78 + row * .16));
    }
    c.restore();
  };
  R.prop = function (b) {
    const png = asset('obstacles', b.kind);
    if (!png) return fallback('prop', this, arguments);
    const q = this.pos(b.x, b.z), depth = .83 + b.z * .3;
    const w = b.w * depth, h = b.h * this.unit * depth;
    this.shadow(q, w * .58);
    // The image's visible rectangle follows the native obstacle's dimensions;
    // the collision rectangle itself remains unchanged in the original core.
    const naturalWidth = png.entry.crop[2] * png.scale;
    if (!atWorld(this, png, q, w / naturalWidth, h / png.entry.worldHeight)) return fallback('prop', this, arguments);
  };
  // The shuttle specimen keeps its simulation ID at every stage. Only the
  // appearance (including the final resting pose) follows the adult artwork.
  const morphology = kind => kind === 'captureAdult' ? 'adult' : kind;
  const tracks = new WeakMap();
  function previousTrack(renderer, actor) {
    const last = tracks.get(actor), game = renderer.game;
    if (!last || last.renderer !== renderer || last.state !== game.state ||
        last.room !== game.room.id || last.mode !== game.mode) return null;
    const dt = game.state.stats.time - last.time;
    return dt >= 0 && dt < .45 ? last : null;
  }
  function creaturePose(kind, facing, phase) {
    if (!phase) return null;
    const suffix = typeof phase === 'number' ? 'step-' + phase : phase;
    const pose = asset('creatures', kind + '-' + suffix, facing);
    return pose?.entry.phase === phase && pose.entry.morphology === kind ? pose : null;
  }
  function creaturePhase(renderer, actor, kind) {
    const game = renderer.game, time = game.state.stats.time;
    if (renderer.reduced || game.state.failed || !['adult', 'queen', 'facehugger'].includes(kind)) {
      tracks.delete(actor);
      return 0;
    }
    const last = previousTrack(renderer, actor), queen = kind === 'queen';
    const action = actor.attack, stopped = actor.mode === 'stunned' || actor.foam >= .95;
    const hunt = actor.mode === 'hunt' && actor.alert > .05;
    const now = { renderer, state: game.state, room: game.room.id, mode: game.mode, time,
      x: actor.x, z: actor.z, stride: 0, action: !!action, stopped, hunt,
      alerted: last?.alerted ?? -Infinity, recovering: last?.recovering ?? -Infinity };
    tracks.set(actor, now);
    // Request the whole set on first sight. A short contact may otherwise
    // finish before its individual PNG has decoded.
    if (!last) {
      for (const suffix of ['step-1', 'step-2', 'reach', 'fold']) load('creatures', kind + '-' + suffix);
      if (!queen) load('creatures', kind + '-ready');
      load('corpses', kind);
    }
    if (stopped) return 'fold';
    if (action?.duration > 0) {
      const progress = 1 - action.remaining / action.duration;
      if (progress >= .75) return 'reach';
      return queen ? (progress < .18 ? 1 : 2) : 'ready';
    }
    // Only a completed wind-up starts recovery. Releasing a restraint or
    // loading a save without the previous actor must not replay that contact.
    if (last?.action && actor.cooldown > 0 && !last.stopped) now.recovering = time;
    const recovery = time - now.recovering;
    if (recovery < .22) return queen ? (recovery < .1 ? 2 : 1) : 'ready';
    if (recovery < .32 || last?.stopped) return 0;
    if (queen) return actor.cooldown <= 0 && hunt ? 1 : 0;
    if (hunt && last && !last.hunt && actor.cooldown <= 0) now.alerted = time;
    if (hunt && time - now.alerted < .18) return 'ready';
    if (!actor.moving || !finite(actor.x) || !finite(actor.z)) return 0;
    // Four contacts per stride, measured in distance, never display frames.
    const span = kind === 'facehugger' ? 14 : 26;
    if (last) {
      const travel = time === last.time ? 0 : game.distance(actor, last);
      if (travel < 76) now.stride = (last.stride + travel) % (span * 4);
    }
    return [0, 1, 0, 2][Math.floor(now.stride / span)];
  }
  // A fresh deposit expands only on the affected actor. Its short onset
  // is cosmetic. Imported saves keep the actual amount and never replay it.
  const deposits = new WeakMap();
  function foamFrame(renderer, actor) {
    const time = renderer.game.state.stats.time, last = deposits.get(actor);
    const fresh = actor.foam > (last?.amount || 0) && renderer.effects?.some(
      f => f.type === 'shot' && f.weapon === 'foam' && f.ttl === f.max);
    const until = fresh ? time + .34 : last && time >= last.time ? last.until : -1;
    deposits.set(actor, { time, amount: actor.foam, until });
    if (renderer.reduced) return 'foam';
    return time < until ? 'foam-rise' : actor.foam < .18 ? 'foam-fade' : 'foam';
  }
  R.alien = function (e, t) {
    if (e.hp <= 0 || e.mode === 'captured' || e.mode === 'dead') return;
    const kind = morphology(e.kind), facing = e.facing || 1;
    const base = asset('creatures', kind, facing);
    const phase = creaturePhase(this, e, kind);
    const pose = base && creaturePose(kind, facing, phase);
    const q = this.pos(e.x, this.game.zFor(e)), s = this.unit * (.85 + this.game.zFor(e) * .33);
    let body = false;
    if (base) {
      this.shadow(q, (e.kind === 'queen' ? 85 : e.kind === 'facehugger' ? 30 : 45) * this.unit);
      body = (pose && atWorld(this, pose, q, s)) || atWorld(this, base, q, s);
    }
    if (!body) fallback('alien', this, arguments);
    if (e.foam > .1) {
      const c = this.ctx; c.save(); c.globalAlpha *= root.SoSCore.clamp(e.foam, .2, .85);
      const drawn = anchoredEffect(this, 'foam', foamFrame(this, e), q, 'groundAnchor', s);
      // The vector alien already includes its restraint. Only a PNG body
      // needs this native fallback when the foam texture is unavailable.
      if (!drawn && body) this.ellipse(q.x, q.y - 13 * s, 30 * s, 13 * s, '#c6cba3');
      c.restore();
    } else deposits.delete(e);
  };
  // Keep the local guide behind the party and all hazard warnings. Use
  // only the game pathfinder, with no straight-line fallback through walls.
  const guides = new WeakMap();
  function routeGuide(renderer) {
    const g = renderer.game, target = g.state.waypoint;
    const contact = root.SoSEquipmentArt?.selectedContact?.(g) || root.SoSEquipmentArt?.selectedMachine?.(g);
    if (!contact && (!target || target === g.room.id)) { guides.delete(renderer); return; }
    const route = contact ? null : g.routeTo(target);
    const door = contact || route?.[0];
    if (!door || (!contact && g.routeBarrier(route))) { guides.delete(renderer); return; }
    const now = g.state.stats.time;
    let guide = guides.get(renderer);
    if (!guide || guide.state !== g.state || guide.door !== door || guide.mode !== g.mode ||
        now < guide.time || now - guide.time >= .24 || g.distance(guide.start, g.p) > 48) {
      guide = { state: g.state, door, mode: g.mode, time: now, start: { x: g.p.x, z: g.p.z },
        points: g.pathTo(g.p, door), ready: !!contact || g.doorStatus(door).open };
      guides.set(renderer, guide);
    }
    if (!guide.points.length) return;
    const u = renderer.unit, ink = contact ? '#f3c584' : guide.ready ? '#89eddb' : '#ffcb75';
    let start = g.p, length = 0, next = 32;
    for (const end of guide.points) {
      if (!g.navigable(start, end)) return;
      const distance = g.distance(start, end);
      for (; next <= length + distance && distance > 0; next += 34) {
        const ratio = (next - length) / distance;
        const p = renderer.pos(start.x + (end.x - start.x) * ratio, g.zFor(start) + (g.zFor(end) - g.zFor(start)) * ratio);
        if (p.x < -8 || p.x > renderer.W + 8) continue;
        renderer.ellipse(p.x, p.y, 5 * u, 3 * u, '#071e24');
        renderer.ellipse(p.x, p.y, 3.4 * u, 1.8 * u, ink);
      }
      length += distance;
      start = end;
    }
    const p = renderer.pos(door.x, g.zFor(door));
    renderer.ellipse(p.x, p.y, 26 * u, 8 * u, ink + '44');
  }
  function anchoredEffect(renderer, base, frame, q, anchor, size = renderer.unit) {
    return drawEffect(base, frame, png => {
      const point = localPoint(png, anchor);
      return !!point && atWorld(renderer, png, { x: q.x - point.x * size, y: q.y - point.y * size }, size);
    });
  }
  // Floor effects share the native simulation clock. Pausing or loading a
  // save never advances the artwork or starts an independent event.
  function floorEffect(renderer, base, frame, q, anchor, alpha) {
    const c = renderer.ctx;
    c.save();
    try {
      c.globalAlpha *= alpha;
      anchoredEffect(renderer, base, frame, q, anchor);
    } finally { c.restore(); }
  }
  function electricFloor(renderer, hazard, status) {
    if (status.phase === 'stopped' || status.phase === 'safe') return;
    // Start decoding during the warning. The arc still has exactly its native
    // active window and its three authored contact points in world-art.js.
    load('effects', 'spark');
    if (!renderer.reduced) {
      load('effects', 'spark-rise');
      load('effects', 'spark-fade');
    }
    if (status.phase !== 'active' || !(status.remaining > 0)) return;
    const g = renderer.game;
    const q = renderer.pos(hazard.x, g.mode === 'SIDE' ? .55 : hazard.z);
    const age = 1 - status.remaining / hazard.active;
    for (let i = 0; i < 3; i++) {
      const point = { x: q.x - 55 + 48 * i, y: q.y };
      // The central filament heats first. The outer two cool first.
      const lead = i === 1 ? .15 : .25;
      const frame = renderer.reduced ? 'spark' :
        age < lead ? 'spark-rise' : age < 1 - lead ? 'spark' : 'spark-fade';
      const opacity = renderer.reduced ? .78 : Math.min(1, (1 - age) * 6);
      floorEffect(renderer, 'spark', frame, point, 'impactAnchor', opacity);
    }
  }
  function liquidFloor(renderer, pool) {
    const g = renderer.game;
    const q = renderer.pos(pool.x, g.zFor(pool));
    // The seven-second lifetime is stored with each pool. Keep the full
    // footprint on arrival and use the original sprite for reduced motion.
    let frame = 'acid';
    if (!renderer.reduced) {
      load('effects', 'acid-rise');
      load('effects', 'acid-fade');
      if (pool.time < 1.6) frame = 'acid-fade';
      else if (pool.time < 6.85 && pool.time > 5.65) frame = 'acid-rise';
    }
    const opacity = renderer.reduced ? 1 : Math.min(1, pool.time / .65);
    floorEffect(renderer, 'acid', frame, q, 'groundAnchor', opacity);
  }
  R.tacticalGround = function (t) {
    // The campaign's world-art pass replaces the old repeated egg rows.
    // Place one non-interactive egg on the rear lip of the passage, clear
    // of the survey marker. Its draw order stays behind the route and cast.
    const room = this.game.room;
    if (room.id === 's32') {
      const site = room.interactables?.find(o => o.id === 'o12-02' && o.type === 'brood');
      if (site) this.egg({ x: site.x + 156, z: .2, operationId: site.id }, 1.25);
    }
    routeGuide(this);
    fallback('tacticalGround', this, arguments);
    // Match the native cycle from the room clock. Its footprint, effects,
    // warning text and damage logic remain entirely owned by the campaign.
    const g = this.game, u = this.unit;
    for (const hazard of g.room.hazards || []) {
      const status = g.hazardStatus(hazard);
      if (hazard.kind === 'arc') electricFloor(this, hazard, status);
      const { phase } = status;
      const panel = asset('equipment', 'hazard-' + phase);
      if (panel?.entry.phase !== phase || !panel.entry.sceneScope?.includes(g.room.id)) continue;
      const q = this.pos(hazard.x, g.mode === 'SIDE' ? .55 : hazard.z);
      atWorld(this, panel, { x: q.x + 54 + 28 * u, y: q.y - 144 * u });
    }
    // This native stage runs before corpses and actors. The original draw()
    // still paints acid's bubbles, footprint and ACIDE warning over the PNG.
    for (const a of g.rs.acid) if (a.time > 0) liquidFloor(this, a);
  };
  function liftDoor(renderer, d) {
    const g = renderer.game, c = renderer.ctx, u = renderer.unit, p = d.portal || {}, m = p.mount || 'back';
    const png = asset('doors', 'lift-cage'), aperture = png && box(png.entry, 'apertureBounds');
    if (!aperture || png.entry.facing !== 'none' || !['left', 'right', 'back', 'front'].includes(m)) return false;
    const approach = renderer.pos(d.x, g.zFor(d)), q = renderer.pos(d.x, p.apertureZ ?? g.zFor(d));
    const h = 152 * u, w = (p.width || 110) * u, status = g.doorStatus(d), color = status.open ? '#abc9bb' : '#d39474';
    c.save();
    if (m === 'front' && Math.abs(g.p.x - d.x) < 170) c.globalAlpha = .42;
    // Preserve the native enclosing wall, including the oblique walls at both
    // authored mine stops. Their cage interior is frontal in the native art.
    if (m === 'left' || m === 'right') {
      const sign = m === 'left' ? -1 : 1, outer = renderer.pos(m === 'left' ? 0 : g.room.width, .94), back = renderer.pos(m === 'left' ? 0 : g.room.width, .105);
      renderer.path([[back.x, back.y - h * 1.3], [q.x, q.y - h], [q.x, q.y], [outer.x, outer.y], [back.x, back.y]], '#1c303b', '#687e86', 1.5);
      renderer.path([[q.x - sign * 16 * u, q.y - h], [q.x + sign * 40 * u, q.y - h - 29 * u], [q.x + sign * 40 * u, q.y - 16 * u], [q.x - sign * 16 * u, q.y]], '#0a1a22', '#b0c2bf', 3 * u);
      for (let j = 0; j < 4; j++) renderer.line(q.x + sign * 45 * u, q.y - h - 24 * u + j * 36 * u, q.x + sign * 84 * u, q.y - h - 45 * u + j * 36 * u, '#7c93914d', 1);
    } else {
      const front = m === 'front', wallZ = front ? .95 : .10, left = renderer.pos(0, wallZ), right = renderer.pos(g.room.width, wallZ), keep = c.globalAlpha, wallH = h * 1.13;
      if (front) c.globalAlpha = .48;
      renderer.rect(left.x, q.y - wallH, Math.max(0, q.x - w * .61 - left.x), wallH + renderer.H * .12, '#243e49');
      renderer.rect(q.x + w * .61, q.y - wallH, Math.max(0, right.x - q.x - w * .61), wallH + renderer.H * .12, '#243e49');
      for (let x = left.x + 25 * u; x < right.x; x += 140 * u) {
        if (Math.abs(x - q.x) < w * .8) continue;
        renderer.line(x, q.y - wallH + 5 * u, x, q.y + renderer.H * .11, '#718a91', 4 * u);
        renderer.line(x + 7 * u, q.y - wallH + 5 * u, x + 7 * u, q.y + renderer.H * .11, '#0c2028', 2 * u);
      }
      renderer.line(left.x, q.y, right.x, q.y, '#9bafa7', 4 * u); c.globalAlpha = keep;
      renderer.line(left.x, q.y - h * 1.13, right.x, q.y - h * 1.13, '#758c93', 3 * u);
      renderer.rect(q.x - w * .60, q.y - h * 1.08, w * 1.2, h * 1.08, '#52666a', '#adc0b9');
      renderer.rect(q.x - w * .5, q.y - h, w, h, '#081a23', '#8fa8a7');
      renderer.line(approach.x - 28 * u, approach.y, q.x - 28 * u, q.y, '#e6c48c99', 2 * u);
      renderer.line(approach.x + 28 * u, approach.y, q.x + 28 * u, q.y, '#e6c48c99', 2 * u);
    }
    for (const sign of [-1, 1]) renderer.line(q.x + sign * w * .68, 0, q.x + sign * w * .68, q.y, '#a0b5b3', 3 * u);
    renderer.rect(q.x - w * .55, q.y - h, w * 1.1, h, '#1c343f', '#a2b9b5');
    const sx = w * .9 / aperture[2], sy = (h - 18 * u) / aperture[3];
    const origin = { x: q.x - (aperture[0] + aperture[2] / 2) * sx, y: q.y - 10 * u - (aperture[1] + aperture[3]) * sy };
    if (!atSource(renderer, png, origin, sx, sy)) { c.restore(); return false; }
    renderer.rect(q.x - w * .65, q.y - 5 * u, w * 1.3, 9 * u, '#c5bc93');
    if (!status.open) {
      for (let j = 0; j < 8; j++) renderer.line(q.x - w * .45 + j * w * .13, q.y - h + 8 * u, q.x - w * .45 + j * w * .13, q.y - 10 * u, '#93aaa7', 2 * u);
      renderer.text('CAGE INDISPONIBLE', q.x, q.y - h - 15 * u, 9 * u, '#e7b18e', 'center');
    }
    c.globalAlpha = 1; renderer.ellipse(approach.x, approach.y, 23 * u, 5 * u, color + '66');
    if (near(renderer, d, 175)) {
      const tx = Math.max(renderer.camera + 155, Math.min(g.room.width - 150, d.x)) - renderer.camera;
      renderer.rect(tx - 148, q.y - h - 49 * u, 296, 39 * u, '#071923eb');
      renderer.text(d.label, tx, q.y - h - 32 * u, 11 * u, color, 'center');
      renderer.text(({ left: 'PAROI GAUCHE', right: 'PAROI DROITE', back: 'PAROI DE FOND', front: 'PREMIER PLAN' })[m] + ' · CAGE', tx, q.y - h - 17 * u, 9 * u, '#a7bfbc', 'center');
    }
    c.restore(); return true;
  }
  // A full-width enclosing wall is useful over the native backdrop, but
  // masks the dunes and the sunken arches in the painted version. Bound
  // each frontal facade to its own bay. Keep its paired approach uncut.
  function limitBay(renderer, left, right, x, w) {
    if (!renderer.paintedBackdrop || renderer.paintedBackdrop !== renderer.game.room.id) return;
    left.x = Math.max(left.x, x - w * 1.34);
    right.x = Math.min(right.x, x + w * 1.34);
  }
  // A short pair of buttresses grounds the rim or the loading ramp when
  // the rear plane has actually drawn. Their bases stop at the aperture.
  function portalSupports(renderer, q, w, h, rock) {
    const u = renderer.unit;
    renderer.ellipse(q.x, q.y, w * 1.32, 8 * u, '#07151880');
    for (const sign of [-1, 1]) {
      const point = (x, y) => [q.x + sign * w * x, q.y - h * y];
      const facet = (vertices, color, edge) => renderer.path(vertices.map(v => point(...v)), color, edge, 1.2 * u);
      if (rock) {
        facet([[.45,0],[.55,.63],[.13,1],[.4,1.15],[.83,.96],[1.02,.51],[.98,.32],[1.25,0]], '#434b41', '#848872');
        facet([[.82,.96],[.66,.61],[.53,.46],[.4,1.15]], '#69705d');
        facet([[1.02,.51],[.98,.32],[.69,.26],[.66,.61],[.83,.96]], '#525b4d');
        facet([[.57,.17],[.95,.39],[1.17,.12],[1.25,0],[.48,0]], '#363f35', '#7c806b');
        facet([[.9,0],[1,.17],[1.24,.12],[1.34,0]], '#565e51', '#717966');
      } else {
        facet([[.55,0],[.56,1.03],[.74,1.04],[.92,.7],[.92,.1],[1,0]], '#30434a', '#98a8a4');
        facet([[.74,.99],[.88,.71],[.88,.18],[.75,.18]], '#1a2f36');
        facet([[.57,0],[.69,.28],[.86,.28],[1,.05],[1,0]], '#576769', '#899a96');
        for (let j = 0; j < 4; j++) renderer.line(...point(.75,.38 + j * .08),
          ...point(.86,.38 + j * .08), '#819598', 3 * u);
      }
    }
    if (!rock) renderer.rect(q.x - w * .74, q.y - h * 1.12, w * 1.48, h * .08, '#31444c', '#819698');
  }
  function frontalPortal(renderer, d, type, mount) {
    const g = renderer.game, c = renderer.ctx, u = renderer.unit, p = d.portal || {};
    const png = asset('doors', type), rock = type === 'rock-breach';
    if (!png || !['back', 'front'].includes(mount) || png.entry.facing !== 'none' ||
        !png.entry.portalScope?.includes(type) || !png.entry.mountScope?.includes(mount) ||
        !rock && !png.entry.sceneScope?.includes(g.room.id)) return false;
    const bounds = box(png.entry, rock ? 'apertureBounds' : 'rampBounds'), polygon = png.entry.aperturePolygon;
    if (!bounds || rock && (!Array.isArray(polygon) || polygon.length < 3 ||
        !polygon.every(a => pair(a) && a[0] >= 0 && a[0] <= png.entry.width && a[1] >= 0 && a[1] <= png.entry.height))) return false;
    const approach = renderer.pos(d.x, g.zFor(d)), q = renderer.pos(d.x, p.apertureZ ?? g.zFor(d));
    const h = 152 * u, w = (p.width || 110) * u, front = mount === 'front', status = g.doorStatus(d);
    const left = renderer.pos(0, front ? .95 : .10), right = renderer.pos(g.room.width, front ? .95 : .10);
    const sx = w * (rock ? 1.392 : 1.6) / bounds[2], sy = h * (rock ? 1.10 : .47) / bounds[3];
    const origin = { x: q.x - w * (rock ? .732 : .8) - bounds[0] * sx,
      y: q.y - h * (rock ? 1.10 : .47) - bounds[1] * sy };
    c.save();
    if (front && Math.abs(g.p.x - d.x) < 170) c.globalAlpha = .42;
    // Lateral portals retain their own art. On a missing backdrop, use
    // the full native facade with the same opening and approach.
    const keep = c.globalAlpha, wallH = h * 1.13;
    if (front) c.globalAlpha = .48;
    if (renderer.paintedBackdrop && renderer.paintedBackdrop === g.room.id) {
      portalSupports(renderer, q, w, h, rock);
      c.globalAlpha = keep;
    } else {
      const fill = rock ? '#273d38' : '#243e49';
      renderer.rect(left.x, q.y - wallH, Math.max(0, q.x - w * .61 - left.x), wallH + renderer.H * .12, fill);
      renderer.rect(q.x + w * .61, q.y - wallH, Math.max(0, right.x - q.x - w * .61), wallH + renderer.H * .12, fill);
      for (let x = left.x + 25 * u; x < right.x; x += 140 * u) {
        if (Math.abs(x - q.x) < w * .8) continue;
        renderer.line(x, q.y - wallH + 5 * u, x, q.y + renderer.H * .11, rock ? '#5d796e' : '#718a91', 4 * u);
        renderer.line(x + 7 * u, q.y - wallH + 5 * u, x + 7 * u, q.y + renderer.H * .11, '#0c2028', 2 * u);
      }
      renderer.line(left.x, q.y, right.x, q.y, '#9bafa7', 4 * u); c.globalAlpha = keep;
      renderer.line(left.x, q.y - h * 1.13, right.x, q.y - h * 1.13, '#758c93', 3 * u);
    }
    if (!rock) {
      renderer.rect(q.x - w * .60, q.y - h * 1.08, w * 1.2, h * 1.08, '#52666a', '#adc0b9');
      renderer.rect(q.x - w * .5, q.y - h, w, h, '#081a23', '#8fa8a7');
    }
    renderer.line(approach.x - 28 * u, approach.y, q.x - 28 * u, q.y, '#e6c48c99', 2 * u);
    renderer.line(approach.x + 28 * u, approach.y, q.x + 28 * u, q.y, '#e6c48c99', 2 * u);
    if (rock) renderer.path(polygon.map(a => [origin.x + a[0] * sx, origin.y + a[1] * sy]), '#0c1b20');
    if (!atSource(renderer, png, origin, sx, sy)) { c.restore(); return false; }
    if (rock && !status.open) for (let j = 0; j < 5; j++) renderer.line(
      q.x - w * .6, q.y - h * .12 - j * h * .15, q.x + w * .6, q.y - h * .86 + j * h * .16, '#7c8269', 3 * u);
    // Paint the native approach marker last: at the front boarding threshold
    // its ground position lies inside the ramp image's projected footprint.
    c.globalAlpha = 1;
    const color = status.open ? '#abc9bb' : '#d39474';
    renderer.ellipse(approach.x, approach.y, 23 * u, 5 * u, color + '66');
    if (near(renderer, d, 175)) {
      const tx = Math.max(renderer.camera + 155, Math.min(g.room.width - 150, d.x)) - renderer.camera;
      renderer.rect(tx - 148, q.y - h - 49 * u, 296, 39 * u, '#071923eb');
      renderer.text(d.label, tx, q.y - h - 32 * u, 11 * u, color, 'center');
      renderer.text((front ? 'PREMIER PLAN' : 'PAROI DE FOND') + (rock ? ' · BRÈCHE' : ' · RAMPE'),
        tx, q.y - h - 17 * u, 9 * u, '#a7bfbc', 'center');
    }
    c.restore(); return true;
  }
  R.door = function (d) {
    const g = this.game, c = this.ctx, u = this.unit, p = d.portal || {};
    const mount = p.mount || 'back', type = p.type || 'bulkhead';
    if (type === 'lift-cage') {
      if (!liftDoor(this, d)) return fallback('door', this, arguments);
      return;
    }
    if (type === 'rock-breach' || type === 'boarding-ramp') {
      if (!frontalPortal(this, d, type, mount)) return fallback('door', this, arguments);
      return;
    }
    if (['building-entrance', 'crawl-opening', 'stairwell'].includes(type) &&
        ['front', 'back'].includes(mount) && this.paintedBackdrop && this.paintedBackdrop === g.room.id) {
      // These three supports belong to the native renderer. Keep its roof,
      // approach lines, marker and labels, but stop its wall at the pier.
      const q = this.pos(d.x, p.apertureZ ?? g.zFor(d));
      const half = Math.max(186, (p.width || 110) * u * 1.55);
      c.save();
      try {
        c.beginPath(); c.rect(q.x - half, 0, half * 2, this.H); c.clip();
        return fallback('door', this, arguments);
      } finally { c.restore(); }
    }
    // Oblique walls and travel keep their authored native
    // geometry. This front-facing pair only fits actual industrial bays.
    if (type !== 'bulkhead' || !['back', 'front'].includes(mount)) return fallback('door', this, arguments);
    const status = g.doorStatus(d), frame = asset('doors', 'bulkhead-frame');
    const panel = status.open ? null : asset('doors', 'bulkhead-panel');
    const aperture = frame && box(frame.entry, 'apertureBounds');
    if (!aperture || frame.entry.facing !== 'none' || !status.open && (!panel ||
        panel.entry.facing !== 'none' || panel.entry.canvasMatch !== 'bulkhead-frame' ||
        panel.entry.width !== frame.entry.width || panel.entry.height !== frame.entry.height)) return fallback('door', this, arguments);
    const approach = this.pos(d.x, g.zFor(d)), q = this.pos(d.x, p.apertureZ ?? g.zFor(d));
    const h = 152 * u, w = (p.width || 110) * u, front = mount === 'front';
    const left = this.pos(0, front ? .95 : .10), right = this.pos(g.room.width, front ? .95 : .10);
    limitBay(this, left, right, q.x, w);
    const sx = w / aperture[2], sy = h / aperture[3];
    const origin = { x: q.x - (aperture[0] + aperture[2] / 2) * sx, y: q.y - (aperture[1] + aperture[3]) * sy };
    c.save();
    if (front && Math.abs(g.p.x - d.x) < 170) c.globalAlpha = .42;
    // Preserve the native height and approach. Only the frame
    // and leaf are replaced, so transparency is not composited twice.
    const keep = c.globalAlpha, wallH = h * 1.13;
    if (front) c.globalAlpha = .48;
    this.rect(left.x, q.y - wallH, Math.max(0, q.x - w * .61 - left.x), wallH + this.H * .12, '#243e49');
    this.rect(q.x + w * .61, q.y - wallH, Math.max(0, right.x - q.x - w * .61), wallH + this.H * .12, '#243e49');
    for (let x = left.x + 25 * u; x < right.x; x += 140 * u) {
      if (Math.abs(x - q.x) < w * .8) continue;
      this.line(x, q.y - wallH + 5 * u, x, q.y + this.H * .11, '#718a91', 4 * u);
      this.line(x + 7 * u, q.y - wallH + 5 * u, x + 7 * u, q.y + this.H * .11, '#0c2028', 2 * u);
    }
    this.line(left.x, q.y, right.x, q.y, '#9bafa7', 4 * u); c.globalAlpha = keep;
    this.line(left.x, q.y - h * 1.13, right.x, q.y - h * 1.13, '#758c93', 3 * u);
    this.rect(q.x - w * .5, q.y - h, w, h, '#081a23');
    this.line(approach.x - 28 * u, approach.y, q.x - 28 * u, q.y, '#e6c48c99', 2 * u);
    this.line(approach.x + 28 * u, approach.y, q.x + 28 * u, q.y, '#e6c48c99', 2 * u);
    if (panel && !atSource(this, panel, origin, sx, sy) || !atSource(this, frame, origin, sx, sy)) {
      c.restore(); return fallback('door', this, arguments);
    }
    c.globalAlpha = 1;
    const color = status.open ? '#abc9bb' : '#d39474';
    this.ellipse(approach.x, approach.y, 23 * u, 5 * u, color + '66');
    if (near(this, d, 175)) {
      const tx = Math.max(this.camera + 155, Math.min(g.room.width - 150, d.x)) - this.camera;
      this.rect(tx - 148, q.y - h - 49 * u, 296, 39 * u, '#071923eb');
      this.text(d.label, tx, q.y - h - 32 * u, 11 * u, color, 'center');
      this.text((front ? 'PREMIER PLAN' : 'PAROI DE FOND') + ' · PASSAGE', tx, q.y - h - 17 * u, 9 * u, '#a7bfbc', 'center');
    }
    c.restore();
  };
  R.shutter = function (s, t) {
    fallback('shutter', this, arguments);
    const g = this.game, far = this.pos(s.x, g.mode === 'SIDE' ? .55 : .13);
    if (far.x < -180 || far.x > this.W + 180) return;
    const a = g.rs.shutters[s.id], u = this.unit;
    const name = { open: 'shutter-control', closed: 'shutter-closed', broken: 'shutter-broken' }[a.status];
    const png = name && asset('equipment', name), status = png && localPoint(png, 'statusAnchor');
    if (!status || (a.status !== 'open' &&
        (png.entry.shutterState !== a.status || !png.entry.sceneScope?.includes(g.room.id)))) return;
    const color = a.status === 'closed' ? '#c1a680' : a.status === 'broken' ? '#925f50' : '#97bab3';
    // Keep the real shutter, integrity/progress, supports and G/E prompts.
    // The native prompt sits at -127 units. Keep each box between -77
    // and -50 on both supports, including the lowered and broken handles.
    for (const n of g.shutterControls(s)) {
      const q = this.pos(n.x, g.zFor(n)), panel = { x: q.x, y: q.y - 50 * u };
      if (atWorld(this, png, panel)) {
        this.ellipse(panel.x + status.x * u, panel.y + status.y * u, 2.3 * u, 2.3 * u, '#11242a');
        this.ellipse(panel.x + status.x * u, panel.y + status.y * u, 1.5 * u, 1.5 * u, color);
      }
    }
  };
  R.lightPanel = function (l, t) {
    const png = asset('equipment', 'light-panel');
    const onAnchor = png && localPoint(png, 'onAnchor'), offAnchor = png && localPoint(png, 'offAnchor');
    if (!onAnchor || !offAnchor) return fallback('lightPanel', this, arguments);
    const g = this.game, c = this.ctx, q = this.pos(l.x, g.zFor(l)), u = this.unit, on = g.rs.lighting.on;
    const panel = { x: q.x, y: q.y - 62 * u };
    c.save();
    this.rect(q.x - 5 * u, q.y - 74 * u, 10 * u, 74 * u, '#435e65');
    if (!atWorld(this, png, panel)) { c.restore(); return fallback('lightPanel', this, arguments); }
    // Neutralise both painted bulbs before lighting only the real state's bulb.
    for (const a of [onAnchor, offAnchor]) this.ellipse(panel.x + a.x * u, panel.y + a.y * u, 2.1 * u, 2.1 * u, '#11242a');
    const a = on ? onAnchor : offAnchor;
    this.ellipse(panel.x + a.x * u, panel.y + a.y * u, 1.5 * u, 1.5 * u, on ? '#9ebca0' : '#d3a66c');
    this.text('LUX', q.x, q.y - 110 * u, 10, '#d7dfc7', 'center');
    if (near(this, l, 140)) this.text('E · MAINTENIR', q.x, q.y + 28 * u, 10, '#e7d5ad', 'center');
    c.restore();
  };
  R.corpse = function (e) {
    // Legacy saves retain position and kind, but omit facing on remains.
    // Recover it only from a matching dead actor at exactly this position.
    const kind = morphology(e.kind);
    const original = this.game.rs.enemies.find(a => a.kind === e.kind && a.mode === 'dead' &&
      a.hp === 0 && a.x === e.x && a.z === e.z);
    const facing = e.facing || original?.facing || 1;
    const base = asset('corpses', kind, facing);
    if (!base) return fallback('corpse', this, arguments);
    // A corpse in a restored profile has no preceding live observation.
    // An uninterrupted transition briefly shows the last loss of support.
    const last = original && previousTrack(this, original);
    const fold = !this.reduced && last && this.game.state.stats.time - last.time < .28 &&
      creaturePose(kind, facing, 'fold');
    const z = this.game.zFor(e), q = this.pos(e.x, z);
    const depth = this.unit * (.85 + z * .33);
    const paintBody = png => {
      const scale = png === base && kind === 'facehugger' ? this.unit : depth;
      // A grounded queen can cover the party. Preserve the native cues
      // behind her body throughout both stages of the descent.
      if (kind === 'queen') {
        const g = this.game, [left, , width] = png.entry.crop;
        const half = width * png.scale * scale / 2;
        const centre = e.x + (left + width / 2 - png.entry.pivot[0]) * png.flip * png.scale * scale;
        const covered = actor => actor && g.zFor(actor) < z && Math.abs(actor.x - centre) < half + 18 * this.unit;
        if (covered(g.p) || covered(g.state.companion)) {
          const c = this.ctx;
          c.save();
          try {
            c.globalAlpha *= .42;
            return atWorld(this, png, q, scale);
          } finally { c.restore(); }
        }
      }
      return atWorld(this, png, q, scale);
    };
    if (!(fold && paintBody(fold)) && !paintBody(base)) return fallback('corpse', this, arguments);
  };
  // The survey, its persisted elapsed time and its completion flag all belong
  // to the original campaign. A release or reload cannot restart the opening.
  function broodPhase(game) {
    if (game.room.id !== 's32') return 'closed';
    if (game.state.flags.brood_seen) return 'open';
    const site = game.current;
    if (site?.id !== 'o12-02') return 'closed';
    const duration = game.operation({ ...site, action: 'objective' })?.duration;
    const elapsed = game.rs.work[site.id];
    if (!(duration > 0) || !finite(elapsed)) return 'closed';
    const fraction = elapsed / duration + 1e-9;
    return fraction < .2 ? 'closed' : fraction < .5 ? 'tense' : fraction < .8 ? 'opening' : 'open';
  }

  function broodPose(renderer) {
    const game = renderer.game;
    const frame = phase => {
      const pose = asset('organic', 'egg-' + phase);
      const entry = pose?.entry;
      return entry?.stateSource === 'organic/egg' && entry.phase === phase &&
        entry.operationId === 'o12-02' && entry.sceneScope?.includes('s32') ? pose : null;
    };
    // Preload the final state even in reduced motion. There the single
    // change happens on completion, with no intermediate movement.
    const open = frame('open');
    if (game.state.flags.brood_seen) return open;
    if (renderer.reduced) return null;
    const tense = frame('tense'), opening = frame('opening');
    if (!open || !tense || !opening) return null;
    const phase = broodPhase(game);
    return phase === 'tense' ? tense : phase === 'opening' ? opening : phase === 'open' ? open : null;
  }

  R.egg = function (a, scale = 1) {
    const base = asset('organic', 'egg'), q = this.pos(a.x, a.z), size = this.unit * scale;
    if (a.operationId === 'o12-02' && this.game.room.id === 's32') {
      this.shadow(q, 20 * size);
      const pose = broodPose(this);
      if (pose && atWorld(this, pose, q, size)) return;
    }
    if (!base || !atWorld(this, base, q, size)) return fallback('egg', this, arguments);
  };
  R.archive = function (a) {
    const png = asset('equipment', 'archive');
    if (!png || !atWorld(this, png, this.pos(a.x, this.game.zFor(a)))) return fallback('archive', this, arguments);
  };
  R.supply = function () {
    const png = asset('equipment', this.game.rs.supplyUsed ? 'supply-empty' : 'supply');
    if (!png || !atWorld(this, png, this.pos(320, .55))) return fallback('supply', this, arguments);
  };
  R.locker = function (l) {
    const g = this.game, state = g.rs.lockers[l.id];
    const empty = state.opened && Object.values(state.contents).every(n => n === 0);
    const png = !(state.progress > 0 && !state.opened) &&
      asset('equipment', state.opened ? empty ? 'locker-open' : 'locker-stocked' : 'locker');
    if (!png) return fallback('locker', this, arguments);
    const q = this.pos(l.x, l.bodyZ), u = this.unit;
    this.shadow(q, 68 * u);
    if (!atWorld(this, png, q)) return fallback('locker', this, arguments);
    const color = state.opened ? empty ? '#738589' : '#91c9b1' : '#dfb679';
    const labelHeight = Math.max(112, png.entry.worldHeight + 12);
    this.text(l.id.slice(-2), q.x, q.y - labelHeight * u, 12 * u, color, 'center');
    if (near(this, l, 230)) this.text(state.opened ? empty ? 'VIDE · DÉPÔT POSSIBLE' : 'OUVERT · RÉSERVES' : 'SCELLÉ', q.x, q.y - (labelHeight + 22) * u, 10 * u, color, 'center');
  };
  R.armoryRack = function (a) {
    // Both rooms reflect the same saved allocation. Never substitute the
    // opposite state while a sprite is loading or when its source is missing.
    const claimed = this.game.state.armory.claimed;
    const stocked = pack.equipment?.['armory-rack-stocked'];
    if (!claimed && (stocked?.stateSource !== 'equipment/armory-rack' ||
        !Array.isArray(stocked.sceneScope) || !stocked.sceneScope.includes(this.game.room.id))) {
      return fallback('armoryRack', this, arguments);
    }
    const png = asset('equipment', claimed ? 'armory-rack' : 'armory-rack-stocked');
    if (!png) return fallback('armoryRack', this, arguments);
    // In the workshop the right exit caption crosses the wall at x=1662.
    // Keep both silhouettes left of it and the plaque above the work light.
    // The floor marker stays on the campaign's actual interaction point.
    const workshop = this.game.room.id === 's17';
    const q = this.pos(workshop ? a.x - 40 - 88 * this.unit : a.x, a.bodyZ);
    const at = this.pos(a.x, this.game.zFor(a));
    if (!atWorld(this, png, q)) return fallback('armoryRack', this, arguments);
    // Keep the plaque legible in the shallow play area of landscape phones.
    const pixel = this.H * Math.min(root.devicePixelRatio || 1, 2) / this.canvas.height;
    const size = Math.max(13 * this.unit, 11 * pixel), y = q.y - (workshop ? 186 : 159) * this.unit;
    const color = claimed ? '#c2d1cd' : '#f3d9a1';
    this.rect(q.x - 6 * size, y - 1.1 * size, 12 * size, 1.45 * size, '#102322ef', color);
    this.text(claimed ? 'ALLOCATION RETIRÉE' : 'DOTATION SCELLÉE', q.x, y, size, color, 'center');
    this.line(q.x, q.y, at.x, at.y, '#acb99555', 1.5); this.ellipse(at.x, at.y, 24, 5, '#c3a86f55');
  };
  R.sensor = function (b, t) {
    const powered = b.powered && b.charge > 0;
    const png = asset('equipment', powered ? 'sensor' : 'sensor-off');
    if (!png) return fallback('sensor', this, arguments);
    const g = this.game, q = this.pos(b.x, g.zFor(b)), u = this.unit, c = this.ctx;
    this.shadow(q, 21 * u);
    if (!atWorld(this, png, q)) return fallback('sensor', this, arguments);
    const signal = powered && b.lastPulse >= 0 && g.state.stats.time - b.lastPulse < 2;
    // The historical source row stays byte-for-byte intact. Its inspected
    // 1425x1104 lens calibration is kept here; new variants carry an anchor.
    const statusPoint = point(png.entry, 'statusAnchor') ||
      (png.state.key === 'equipment/sensor' && png.entry.width === 1425 && png.entry.height === 1104 ? [924, 571] : null);
    const status = statusPoint ? { x: (statusPoint[0] - png.entry.pivot[0]) * png.scale * png.flip,
      y: (statusPoint[1] - png.entry.pivot[1]) * png.scale } : { x: 9, y: -8 };
    const radius = (statusPoint ? .8 : 3) * u;
    this.ellipse(q.x + status.x * u, q.y + status.y * u, radius, radius, signal ? '#efd28a' : powered ? '#8bc9b3' : '#665e4e');
    if (signal) {
      c.save(); c.strokeStyle = '#e5cb91'; c.lineWidth = 1.4; c.beginPath();
      c.ellipse(q.x, q.y, (this.reduced ? 37 : 30 + Math.sin(t * 4) * 8) * u, 12 * u, 0, 0, Math.PI * 2); c.stroke(); c.restore();
    }
    if (near(this, b, 300)) {
      this.text('CAPTEUR ' + b.id.slice(-1) + ' · ' + Math.ceil(b.charge) + ' s', q.x, q.y - 56 * u, 10, '#d0e0ce', 'center');
      if (near(this, b, 85)) this.text('P · RÉCUPÉRER', q.x, q.y + 25 * u, 10, '#e0ce9b', 'center');
    }
  };
  R.emitter = function (n, t) {
    const png = asset('equipment', 'decoy');
    if (!png) return fallback('emitter', this, arguments);
    const q = this.pos(n.x, this.game.zFor(n)), u = this.unit, c = this.ctx;
    if (!atWorld(this, png, q)) return fallback('emitter', this, arguments);
    if (!this.reduced) {
      const radius = 12 + (t % 1) * 35;
      c.save(); c.globalAlpha *= .4 * (1 - t % 1); c.beginPath(); c.ellipse(q.x, q.y, radius, radius * .3, 0, 0, Math.PI * 2);
      c.strokeStyle = '#dabc83'; c.lineWidth = 1.3; c.stroke(); c.restore();
    }
    this.ellipse(q.x, q.y - 17 * u, 3, 3, '#deb97a');
  };
  R.object = function (o) {
    const g = this.game;
    if (['boss', 'rescue'].includes(o.type) || g.state.flags[o.flag]) return fallback('object', this, arguments);
    if (g.room.id === 's03' && o.id === 'o02-01' && o.type === 'analyse') {
      const handheld = asset('objectives', 'icc-handheld');
      if (handheld) {
        // Keep the native reporting pedestal, objective marker and physical
        // interaction. The handheld rests in its display cradle, not in space.
        fallback('object', this, arguments);
        const pose = bodyAsset(this, g.p, 'decker', false, g.time);
        if (pose?.pose === 'decker-medical-report' && pose.entry.heldProp === 'objectives/icc-handheld') return;
        const q = this.pos(o.x, g.zFor(o));
        atWorld(this, handheld, { x: q.x, y: q.y - 64 * this.unit });
        return;
      }
    }
    const id = o.type === 'capture' ? 'capture' : o.type === 'sleep' ? 'sleep' :
      ['sample', 'scan', 'survey', 'recover', 'brood', 'sense'].includes(o.type) ? 'case' : 'console';
    const png = asset('objectives', id), q = this.pos(o.x, g.zFor(o)), u = this.unit;
    if (!png || !atWorld(this, png, q)) return fallback('object', this, arguments);
    if (g.current?.id === o.id) {
      const yy = q.y - 148 * u;
      this.path([[q.x, yy + 9], [q.x - 5, yy], [q.x + 5, yy]], '#f0d385'); this.ellipse(q.x, q.y, 25, 4, '#d8c77044');
    }
  };
  R.device = function (d, t) {
    const id = ['isolation', 'parts'].includes(d.kind) ? d.kind : 'console';
    const complete = this.game.state.optional[d.id];
    const completeId = { parts: 'parts-empty', isolation: 'isolation-closed', console: 'console-complete' }[id];
    const png = asset('devices', complete ? completeId : id);
    if (!png) return fallback('device', this, arguments);
    const q = this.pos(d.x, this.game.zFor(d)), u = this.unit;
    this.shadow(q, 37);
    if (!atWorld(this, png, q)) return fallback('device', this, arguments);
    if (complete && near(this, d, id === 'console' ? 125 : 145)) this.text(
      { parts: 'VIDE', isolation: 'CONSIGNÉ', console: 'TERMINÉ' }[id],
      q.x, q.y - (id === 'parts' ? 95 : id === 'isolation' ? 133 : 77) * u, 10, '#a8c8b2', 'center');
    if (!complete && near(this, d, 145)) this.text('MAINTENIR E', q.x, q.y - (id === 'parts' ? 95 : id === 'isolation' ? 133 : 77) * u, 10, '#e4c690', 'center');
  };
  R.weakpoint = function (w) {
    const png = asset('equipment', w.hp > 0 ? 'weakpoint' : 'weakpoint-destroyed');
    if (!png || !atWorld(this, png, this.pos(w.x, this.game.zFor(w)))) return fallback('weakpoint', this, arguments);
  };

  // Chassis accessories use coordinates measured on the two original hosts.
  // No operation below moves a patient, their face or the attached parasite.
  const wheelTravel = new WeakMap();
  function chassisState(g, a) {
    const convoy = g.state.rescue;
    if (convoy.aboard && a.status === 'aboard') return 'dock';
    if (convoy.active && convoy.order === 'hold' && g.activeWork?.id === 'repair-' + a.id &&
        g.state.repair?.actor === a.id && g.activeWork.progress > 0) return 'service';
    if (a.status === 'waiting' || a.status === 'ready' || convoy.order === 'hold') return 'brake';
    return a.moving ? 'hub' : 'idle';
  }
  function wheelAngle(renderer, a, state) {
    const game = renderer.game;
    const previous = wheelTravel.get(a);
    let angle = 0;
    if (previous && previous.room === game.room.id && previous.mode === game.mode &&
        previous.state === game.state && previous.time <= game.time && !renderer.reduced) {
      angle = previous.angle;
      if (state === 'hub' && game.time > previous.time) {
        // Use measured travel, including depth. Never count a portal arrival or
        // a discontinuous repositioning as wheel travel between adjacent frames.
        const dx = a.x - previous.x, depth = (game.zFor(a) - previous.z) * 470;
        const distance = Math.hypot(dx, depth);
        if (distance <= (game.time - previous.time) * game.formation().speed + 1) {
          angle += (Math.sign(dx) || Math.sign(depth)) * distance / 7.7;
        }
      }
    }
    wheelTravel.set(a, { state: game.state, room: game.room.id, mode: game.mode,
      time: game.time, angle, x: a.x, z: game.zFor(a) });
    return angle;
  }
  function chassis(renderer, a, host) {
    const g = renderer.game, c = renderer.ctx, part = chassisState(g, a);
    const angle = wheelAngle(renderer, a, part);
    function place(key, rotation = 0) {
      const image = asset('stretchers', key);
      const mounts = image?.entry.hostMounts?.[a.id];
      if (!Array.isArray(mounts) || image.entry.chassisState !== key) return;
      for (const p of mounts) {
        if (!pair(p) || p[0] < 0 || p[0] > host.entry.width || p[1] < 0 || p[1] > host.entry.height) continue;
        c.save();
        c.translate((p[0] - host.entry.pivot[0]) * host.scale, (p[1] - host.entry.pivot[1]) * host.scale);
        if (rotation) c.rotate(rotation);
        paint(c, image);
        c.restore();
      }
    }
    place('hub', angle);
    if (part === 'brake' || part === 'service') place('brake');
    if (part === 'service' || part === 'dock') place(part);
  }

  R.stretcher = function (a, t) {
    const png = asset('stretchers', a.id);
    const kind = a.id === 'adams' ? 'royal' : 'normal';
    const parasite = breathingFrame(this, a, kind) || asset('parasites', kind);
    const face = png && localPoint(png, 'faceAnchor');
    // The parasite must remain visible; a stretcher lacking a verified head
    // attachment cannot silently remove the original contamination rendering.
    if (!png || !parasite || !face) return fallback('stretcher', this, arguments);
    const g = this.game, depth = a.displayZ ?? g.zFor(a), q = this.pos(a.x, depth);
    const s = this.unit * (.83 + depth * .3), c = this.ctx;
    this.shadow(q, 76 * s);
    c.save(); c.translate(q.x, q.y); c.scale(s, s);
    if (!paint(c, png)) { c.restore(); return fallback('stretcher', this, arguments); }
    c.save(); c.translate(face.x, face.y); paint(c, parasite); c.restore();
    chassis(this, a, png);
    // royal.worldHeight already includes the 1.27 size relation. No extra
    // multiplier belongs here (nor in the vector fallback).
    if (near(this, a, 270) || a.status === 'waiting' || a.status === 'ready') {
      this.text(a.name.toUpperCase(), 0, -90, 10, '#d5dbc2', 'center');
      this.rect(-33, -84, 66, 3, '#18372d'); this.rect(-33, -84, 66 * a.integrity / 100, 3, a.integrity < 40 ? '#d77c5c' : '#a4b591');
    }
    c.restore();
  };
  R.stasisDisplay = function (slot, t) {
    const canopy = asset('equipment', 'stasis-canopy');
    if (!canopy) return fallback('stasisDisplay', this, arguments);
    const a = this.game.state.rescue.actors.find(actor => actor.id === slot.id);
    if (!a) return;
    this.stretcher({ ...a, x: slot.x, z: slot.z, displayZ: slot.z, moving: false }, t);
    const q = this.pos(slot.x, slot.z), u = this.unit;
    atWorld(this, canopy, q);
    this.text(a.name + ' · STASE / PARASITE CONSERVÉ', q.x, q.y - 139 * u, 10 * u, '#c1d7ce', 'center');
  };

  for (const name of Object.keys(native)) {
    const render = R[name];
    if (render === native[name]) continue;
    methods.set(name, { calls: 0, pngCalls: 0, vectorCalls: 0 });
    R[name] = function (...args) {
      const metric = methods.get(name), before = drawCount;
      metric.calls++;
      const result = render.apply(this, args);
      metric[drawCount > before ? 'pngCalls' : 'vectorCalls']++;
      return result;
    };
  }
  root.SoSPngRenderer = Object.freeze({
    version: 1, chassisState, machineFor, excavatorPhase, broodPhase,
    // Loading is demand-driven during play. The gallery and QA may explicitly
    // preload every image; gameplay never waits on the network to start.
    preload(categories) {
      const selection = categories ? new Set(categories) : null;
      return Promise.all(entries().filter(a => !selection || selection.has(a.category)).map(a => load(a.category, a.id)?.promise));
    },
    status() {
      return {
        total: entries().length,
        requested: states.size,
        ready: [...states.values()].filter(s => s.status === 'ready').length,
        assets: Object.fromEntries([...states].map(([key, state]) => [key, state.status])),
        drawn: Object.fromEntries(used),
        methods: Object.fromEntries([...methods].map(([name, metric]) => [name, { ...metric }])),
      };
    },
  });
})(globalThis);
