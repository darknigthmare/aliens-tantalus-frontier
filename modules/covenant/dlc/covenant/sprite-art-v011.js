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
  class CovenantSpriteRenderer extends Parent {
    constructor(canvas, engine) {
      super(canvas, engine);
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
    sky(data, night = false) {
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
    creature(enemy) {
      const E = this.engine, sequence = E.state.sequence;
      if (!enemy.alive || E.room.crawl || sequence?.enemy === enemy.id || enemy.phase === 'captured'
        || enemy.phase === 'retreated' || enemy.phase === 'windup' || enemy.stun > 0) return super.creature(enemy);
      // An airborne attack sprite is valid only during the actual lunge.
      const state = enemy.phase === 'lunge' ? 'attack'
        : ['idle', 'search', 'recover'].includes(enemy.phase) ? 'idle' : 'walk';
      const sprite = this.visual('creature', enemy.kind, state);
      if (!sprite) return super.creature(enemy);
      const p = this.project(enemy.x, enemy.z);
      if (p.x < -320 || p.x > this.W + 320) return;
      this.ellipse(p.x, p.y + 6, enemy.kind === 'facehugger' ? 35 : 55 * p.s,
        enemy.kind === 'facehugger' ? 4 : 10, '#020c11ad');
      this.c.save(); this.c.translate(p.x, p.y - (enemy.y || 0));
      this.c.scale(p.s * (enemy.facing || -1) * sprite.entry.sourceFacing, p.s);
      this.drawPose(sprite, sprite.entry.logicalHeight); this.c.restore();
      this.spriteDrawsV011.creature++;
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
  function installExpeditionRecords() {
    const document = root.document, panel = document?.getElementById?.('panel');
    const body = document?.getElementById?.('panelBody');
    if (!panel || !body || !root.MutationObserver) return;
    const style = document.createElement('style');
    style.textContent = `
.expedition-record{display:flex;align-items:center;flex-wrap:wrap;gap:12px;border:1px solid var(--line);background:linear-gradient(115deg,#244037,#0a1915);padding:8px}
.expedition-record canvas{width:min(162px,45%);height:auto;background:repeating-linear-gradient(0deg,#91aa980e 0 1px,transparent 1px 20px)}
.expedition-record small{letter-spacing:.14em;color:var(--warm);font-size:10px}
.expedition-position{margin:8px 0 12px;color:var(--ink);font-variant-numeric:tabular-nums}
.expedition-record button{font-size:12px;min-height:40px;padding:8px 12px}
`;
    document.head.append(style);
    // Only react to rebuilding the page or its selected article. Updating
    // the frame counter must never start another image request.
    new root.MutationObserver(changes => {
      if (!changes.some(change => change.target === body || change.target.id === 'codexRead')) return;
      const button = selectedEntry();
      if (!button || !panel.open || !document.getElementById('codexRead')) return;
      if (document.querySelector('#codexRead .expedition-record')) return;
      expeditionRecord(panel, { button, id: button.dataset.entry, title: button.textContent });
    }).observe(body, { childList: true, subtree: true });
  }
  // The recovered voice entry is the only way to expose an expedition portrait.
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
      paint();
    };
    image.decoding = 'async';
    image.src = sheet.path;
  }
  installExpeditionRecords();
  root.CovenantRenderer = CovenantSpriteRenderer;
  root.CovenantSpriteRendererV011 = CovenantSpriteRenderer;
})(globalThis);
