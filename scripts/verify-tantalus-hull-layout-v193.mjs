import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TANTALUS_HULL_WORLD_V193, TANTALUS_HULL_LAYOUTS_V193,
  getTantalusHullLayoutV193, pointInTantalusHullV193
} from '../src/tantalus-hull-layout-v193.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { cryoCapsulesV188 } from '../src/hub-prologue-rooms-v188.js';
import { PLAYER_VISUAL_CONTRACT_V81 } from '../src/player-visual-contract-v81.js';
import { getHubContactShadowV139 } from '../src/hub-depth-presentation-v116.js';

const inside = pointInTantalusHullV193;

test('cutaway layers enclose one another and leave space beyond the skin', () => {
  for (const layout of TANTALUS_HULL_LAYOUTS_V193) {
    for (const [inner, outer] of [
      [layout.inner, layout.structure], [layout.structure, layout.armor], [layout.armor, layout.outer]
    ]) {
      assert.equal(inner.every(point => inside(point, outer)), true, layout.deckId);
      assert.equal(outer.some(point => !inside(point, inner)), true, layout.deckId);
    }
    assert.equal(inside({ x: -180, y: 400 }, layout.outer), false);
    assert.equal(inside({ x: 5300, y: 400 }, layout.outer), false);
    assert.equal(inside({ x: 2560, y: -100 }, layout.outer), false);
  }
});

test('the hangar near floor keeps feet, visible body and contact shadows inside both keel corners', () => {
  const layout = getTantalusHullLayoutV193('engineering');
  for (const x of [24, 40, 1258, 5052]) for (const z of [0, -80]) {
    const feetY = 624 - z;
    const actor = { x, y: feetY - 92, w: 44, h: 92, grounded: true };
    const shadow = getHubContactShadowV139(actor, feetY);
    for (const edgeX of [x - 6, x, x + 44, x + 50]) {
      assert.equal(inside({ x: edgeX, y: feetY }, layout.inner), true, `feet x${x} z${z}`);
      assert.equal(inside({ x: edgeX, y: feetY - 120 }, layout.inner), true, `body x${x} z${z}`);
    }
    for (const edgeX of [shadow.x - shadow.radiusX, shadow.x + shadow.radiusX]) {
      assert.equal(inside({ x: edgeX, y: shadow.y + shadow.radiusY }, layout.inner), true, `shadow x${x} z${z}`);
    }
  }
});

test('native service landings retain the whole jump and sprite envelope', () => {
  // V51 native jump: vy=-665, gravity=1900. Its continuous apex bounds the
  // semi-implicit integrator conservatively. Use the real hub atlas pivot,
  // which sits above the physical 92px actor's head, rather than its hitbox.
  const apex = 665 ** 2 / (2 * 1900);
  const spriteRise = PLAYER_VISUAL_CONTRACT_V81.surfaces.hub.height
    * PLAYER_VISUAL_CONTRACT_V81.pivot.y / PLAYER_VISUAL_CONTRACT_V81.source.cellHeight;
  const halfSprite = PLAYER_VISUAL_CONTRACT_V81.surfaces.hub.width / 2;
  for (const [deckIndex, layout] of TANTALUS_HULL_LAYOUTS_V193.entries()) {
    for (const platform of buildHubTraversalGeometryV87(deckIndex).platforms) {
      const top = platform.y - apex - spriteRise;
      for (let x = platform.x; x <= platform.x + platform.w; x += 16) {
        // The native actor is clamped 24px from the west wall (width44).
        const centerX = Math.max(46, Math.min(5074, x));
        for (const edge of [-halfSprite, 0, halfSprite]) {
          const point = { x: Math.max(0, Math.min(5120, centerX + edge)), y: top };
          assert.equal(inside(point, layout.inner), true, `${layout.deckId} ${platform.id} sprite ${point.x}`);
        }
      }
    }
  }
  // Spare clearance above future/revised service landings down to y248,
  // where the native 120px pivot rise plus the jump leaves only ~12px.
  for (const layout of TANTALUS_HULL_LAYOUTS_V193) {
    for (const x of [128, 640, 2560, 4480, 4992]) {
      assert.equal(inside({ x, y: 248 - apex - spriteRise }, layout.inner), true);
    }
  }
});

test('near-floor cryo capsules and their contact shadows remain inside the ship', () => {
  const layout = getTantalusHullLayoutV193('command');
  for (const capsule of cryoCapsulesV188().filter(entry => entry.row === 'front')) {
    for (const x of [capsule.x - capsule.w * .02, capsule.x + capsule.w * 1.02]) {
      assert.equal(inside({ x, y: capsule.y }, layout.inner), true);
      assert.equal(inside({ x, y: capsule.feetY + 6 }, layout.inner), true);
    }
  }
});

test('all decks preserve actor clearance on the walking lane and high landings', () => {
  for (const layout of TANTALUS_HULL_LAYOUTS_V193) {
    // Cover a standing actor and the highest authored walking envelope across
    // the whole retained corridor, including both beveled end compartments.
    for (let x = 24; x <= 5096; x += 16) {
      assert.equal(inside({ x, y: 128 }, layout.inner), true, `${layout.deckId} head ${x}`);
      assert.equal(inside({ x, y: 624 }, layout.inner), true, `${layout.deckId} feet ${x}`);
    }
  }
  const engineering = getTantalusHullLayoutV193('engineering');
  // The actual hangar owns a deeper walking plane, unlike the other rooms.
  for (let x = 150; x <= 1200; x += 16) {
    assert.equal(inside({ x, y: 704 }, engineering.inner), true, `hangar depth ${x}`);
  }
});

test('reinforcement ribs remain between the inner shell and outer skin', () => {
  for (const layout of TANTALUS_HULL_LAYOUTS_V193) {
    for (const rib of layout.ribs) {
      for (let step = 0; step <= 8; step += 1) {
        const ratio = step / 8;
        const point = { x: rib.from.x + (rib.to.x - rib.from.x) * ratio,
          y: rib.from.y + (rib.to.y - rib.from.y) * ratio };
        assert.equal(inside(point, layout.outer), true, `${layout.deckId} ${rib.id}`);
        assert.equal(inside(point, layout.inner), false, `${layout.deckId} ${rib.id}`);
      }
    }
  }
});

test('deck sections retain room identities, consecutive access and save coordinates', () => {
  const expected = [
    ['bridge', 'briefing', 'combat-information', 'cryo-bay'],
    ['crew-quarters', 'mess', 'medical', 'science-lab'],
    ['quarantine', 'armory', 'workshop', 'vehicle-bay'],
    ['dropship-hangar', 'reactor', 'life-support', 'sensor-array']
  ];
  assert.equal(new Set(TANTALUS_HULL_LAYOUTS_V193.flatMap(layout => layout.sectors.map(room => room.roomId))).size, 16);
  for (const [deckIndex, layout] of TANTALUS_HULL_LAYOUTS_V193.entries()) {
    assert.equal(getTantalusHullLayoutV193(deckIndex), layout);
    assert.equal(getTantalusHullLayoutV193(layout.deckId), layout);
    assert.deepEqual(layout.sectors.map(room => room.roomId), expected[deckIndex]);
    assert.equal(layout.sectors[0].xStart, 0);
    assert.equal(layout.sectors.at(-1).xEnd, TANTALUS_HULL_WORLD_V193.worldWidth);
    for (let index = 1; index < layout.sectors.length; index += 1) {
      const previous = layout.sectors[index - 1], current = layout.sectors[index];
      assert.equal(previous.xEnd, current.xStart);
      assert.equal(previous.nextRoomId, current.roomId);
      assert.equal(current.previousRoomId, previous.roomId);
    }
  }
  assert.equal(getTantalusHullLayoutV193('asphodele'), null);
  assert.equal(getTantalusHullLayoutV193(-1), null);
  assert.equal(getTantalusHullLayoutV193(4), null);
});

test('shared envelopes are immutable and invalid membership inputs fail closed', () => {
  const layout = getTantalusHullLayoutV193(0);
  assert.throws(() => { layout.inner[0].x = 40; }, TypeError);
  assert.throws(() => { layout.sectors.push({ roomId: 'foreign' }); }, TypeError);
  assert.equal(inside({ x: NaN, y: 100 }, layout.outer), false);
  assert.equal(inside(null, layout.outer), false);
  assert.equal(inside({ x: 200, y: 300 }, []), false);
});
