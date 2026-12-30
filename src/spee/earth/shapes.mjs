// V224 — Plane geometry of a real place: projection, rings, tile seams, buckets. y grows southward, so a positive area turns clockwise on a map.
// Taken over from the author's own project "Triarche : Ciel rouge".
// WGS84 curvature at the zone centre: under 2 cm of error inside 300 m, under 1 m at 2 km.
export function projection(lat, lon) {
  const rad = Math.PI / 180, s = Math.sin(lat * rad), w = 1 - .00669437999014 * s * s;
  const north = 6378137 * (1 - .00669437999014) / w ** 1.5 * rad, east = 6378137 / Math.sqrt(w) * Math.cos(lat * rad) * rad;
  return { metres: (x, y) => [(x - lon) * east, (lat - y) * north], degrees: (x, y) => [lat - y / north, lon + x / east] };
}

export function area(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  return sum / 2;
}

export function centroid(ring) {
  const total = area(ring) * 6, [ox, oy] = ring[0];
  let x = 0, y = 0;
  if (Math.abs(total) < 1e-9) return [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const ax = ring[j][0] - ox, ay = ring[j][1] - oy, bx = ring[i][0] - ox, by = ring[i][1] - oy, cross = ax * by - bx * ay;
    x += (ax + bx) * cross; y += (ay + by) * cross;
  }
  return [ox + x / total, oy + y / total];
}

export function contains(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

export function bounds(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
}

export function segmentDistance(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], span = dx * dx + dy * dy;
  const t = span ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / span)) : 0;
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}

// Douglas-Peucker, without recursion.
export function simplifyLine(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length), stack = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (stack.length) {
    const [from, to] = stack.pop();
    let far = tolerance, at = 0;
    for (let i = from + 1; i < to; i++) { const d = segmentDistance(points[i][0], points[i][1], points[from], points[to]); if (d > far) { far = d; at = i; } }
    if (at) { keep[at] = 1; stack.push([from, at], [at, to]); }
  }
  return points.filter((_, i) => keep[i]);
}

export function simplifyRing(ring, tolerance) {
  if (ring.length < 5) return ring;
  let split = 0, far = 0;
  for (let i = 1; i < ring.length; i++) { const d = Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]); if (d > far) { far = d; split = i; } }
  const loop = [...simplifyLine(ring.slice(0, split + 1), tolerance).slice(0, -1), ...simplifyLine([...ring.slice(split), ring[0]], tolerance).slice(0, -1)];
  // The starting vertex is kept by construction: drop it when it lies on a straight wall.
  if (loop.length > 3 && segmentDistance(loop[0][0], loop[0][1], loop.at(-1), loop[1]) < tolerance) loop.shift();
  return loop.length > 2 ? loop : ring;
}

// Parts of a line inside a tile box, or null when it lies fully inside.
function split(points, closed, box) {
  const inside = ([x, y]) => x > box[0] && x < box[2] && y > box[1] && y < box[3];
  if (points.every(inside)) return null;
  const chains = [], count = closed ? points.length : points.length - 1;
  let chain = null;
  for (let i = 0; i < count; i++) {
    const a = points[i], b = points[(i + 1) % points.length], dx = b[0] - a[0], dy = b[1] - a[1];
    let from = 0, to = 1;
    for (const [p, q] of [[-dx, a[0] - box[0]], [dx, box[2] - a[0]], [-dy, a[1] - box[1]], [dy, box[3] - a[1]]]) {
      if (!p) { if (q < 0) to = -1; } else if (p < 0) from = Math.max(from, q / p); else to = Math.min(to, q / p);
    }
    if (from >= to) { chain = null; continue; }
    if (!chain || from > 0) chains.push(chain = [[a[0] + from * dx, a[1] + from * dy]]);
    chain.push(to < 1 ? [a[0] + to * dx, a[1] + to * dy] : b);
    if (to < 1) chain = null;
  }
  if (closed && chains.length > 1 && chain && inside(points[0])) chains[0] = [...chains.pop(), ...chains[0].slice(1)];
  return chains;
}

// Tiles repeat a buffer around their square and cut what crosses it. Every outline is cut again on the
// exact shared border, then its parts are linked end to start: the original ring comes back whole.
// Towards a tile that was not loaded, the buffer stays: its edge already closes the ring.
// pieces: [{ tile: [x, y], key, properties, type: 2|3, lines }], coordinates in tiles.
export function join(pieces, tiles, tolerance = 4 / 4096) {
  const whole = [], groups = new Map(), loaded = new Set(tiles.map(String)), open = (x, y) => loaded.has(x + ',' + y) ? 0 : 1, nudge = .37 / 4096; // no vertex ever sits on the border itself
  const pool = (piece, points, closed) => {
    if (!groups.has(piece.key)) groups.set(piece.key, []);
    groups.get(piece.key).push({ piece, points, closed, tile: piece.tile.join(), next: null, taken: false });
  };
  for (const piece of pieces) {
    const [x, y] = piece.tile, box = [x - nudge - open(x - 1, y), y - nudge - open(x, y - 1), x + 1 - nudge + open(x + 1, y), y + 1 - nudge + open(x, y + 1)], closed = piece.type === 3;
    const parts = piece.lines.filter(line => line.length > (closed ? 2 : 1)).map(line => [line, split(line, closed, box)]);
    if (!closed) {
      for (const [line, chains] of parts) if (!chains) whole.push({ ...piece, lines: [line] }); else for (const chain of chains) pool(piece, chain, false);
      continue;
    }
    // A multi-polygon lists each outer ring followed by its holes.
    for (let i = 0; i < parts.length;) {
      let end = i + 1;
      while (end < parts.length && area(parts[end][0]) < 0) end++;
      const polygon = parts.slice(i, end); i = end;
      if (polygon.every(([, chains]) => !chains)) whole.push({ ...piece, lines: polygon.map(([line]) => line) });
      else for (const [line, chains] of polygon) if (!chains) pool(piece, line, true); else for (const chain of chains) pool(piece, chain, false);
    }
  }
  for (const group of groups.values()) {
    const cut = group.filter(part => !part.closed), type = group[0].piece.type, outers = [], holes = [];
    // Second pass: around the corner of a missing tile, two buffers meet a few dozen metres apart.
    for (const reach of [tolerance, .04]) for (const part of cut) if (!part.next) {
      const [x, y] = part.points.at(-1);
      let best = null, near = reach;
      for (const other of cut) {
        if (other.taken || other.tile === part.tile) continue;
        const d = Math.hypot(other.points[0][0] - x, other.points[0][1] - y);
        if (d < near) { near = d; best = other; }
      }
      if (best) { part.next = best; best.taken = true; }
    }
    const done = new Set();
    const follow = first => {
      const points = [];
      for (let part = first; part && !done.has(part); part = part.next) { done.add(part); points.push(...part.points.slice(0, part.next ? -1 : undefined)); }
      return points;
    };
    const finished = group.filter(part => part.closed).map(part => part.points);
    for (const part of cut) if (!part.taken) finished.push(follow(part));
    for (const part of cut) if (!done.has(part)) finished.push(follow(part));
    const { piece } = group[0];
    if (type !== 3) { for (const line of finished) if (line.length > 1) whole.push({ ...piece, lines: [line] }); continue; }
    for (const ring of finished) if (ring.length > 2) (area(ring) > 0 ? outers : holes).push(ring);
    const polygons = outers.map(ring => ({ ...piece, lines: [ring] }));
    for (const hole of holes) polygons.find(({ lines }) => contains(lines[0], hole[0][0], hole[0][1]))?.lines.push(hole);
    whole.push(...polygons);
  }
  return whole;
}

// Items bucketed by their bounding box, in metres.
export function grid(items, box, cell = 40) {
  const cells = new Map();
  for (const item of items) {
    const b = box(item);
    for (let y = Math.floor(b.y0 / cell); y <= Math.floor(b.y1 / cell); y++) for (let x = Math.floor(b.x0 / cell); x <= Math.floor(b.x1 / cell); x++) {
      const key = x + ',' + y;
      if (cells.has(key)) cells.get(key).push(item); else cells.set(key, [item]);
    }
  }
  return { at: (x, y) => cells.get(Math.floor(x / cell) + ',' + Math.floor(y / cell)) || [],
    near(x, y, radius) {
      const found = new Set();
      for (let j = Math.floor((y - radius) / cell); j <= Math.floor((y + radius) / cell); j++) for (let i = Math.floor((x - radius) / cell); i <= Math.floor((x + radius) / cell); i++)
        for (const item of cells.get(i + ',' + j) || []) found.add(item);
      return found;
    } };
}

// The parts of a line that lie inside a box, cut exactly on its border.
export const clipLine = (points, box) => split(points, false, box) ?? [points];

// The same buckets for things that come and go. `boxes(item)` gives one or several boxes: a street is filed under its stretches.
export function liveGrid(boxes, cell = 40) {
  const cells = new Map(), key = (i, j) => (i + 32768) * 65536 + j + 32768, at = v => Math.floor(v / cell);
  const visit = (item, fn) => { for (const b of [].concat(boxes(item))) for (let j = at(b.y0); j <= at(b.y1); j++) for (let i = at(b.x0); i <= at(b.x1); i++) fn(key(i, j)); };
  return { add: item => visit(item, k => { const c = cells.get(k); if (!c) cells.set(k, [item]); else if (c.at(-1) !== item && !c.includes(item)) c.push(item); }),
    remove: item => visit(item, k => { const c = cells.get(k), n = c ? c.indexOf(item) : -1; if (n >= 0) { c.splice(n, 1); if (!c.length) cells.delete(k); } }),
    at: (x, y) => cells.get(key(at(x), at(y))) || [], get size() { return cells.size; },
    near(x, y, radius) {
      const found = new Set();
      for (let j = at(y - radius); j <= at(y + radius); j++) for (let i = at(x - radius); i <= at(x + radius); i++) { const c = cells.get(key(i, j)); if (c) for (const item of c) found.add(item); }
      return found;
    } };
}

// Inside test for one large outline asked thousands of times: its edges are sorted into bands first. Holes count as outside.
export function insider(rings) {
  const b = bounds(rings[0]), edges = rings.flatMap(r => r.map((p, i) => [r[(i + r.length - 1) % r.length], p])), n = Math.max(1, Math.min(400, edges.length >> 3)), h = (b.y1 - b.y0) / n || 1, bands = Array.from({ length: n }, () => []);
  for (const e of edges) for (let k = Math.max(0, Math.floor((Math.min(e[0][1], e[1][1]) - b.y0) / h)); k <= Math.min(n - 1, Math.floor((Math.max(e[0][1], e[1][1]) - b.y0) / h)); k++) bands[k].push(e);
  return (x, y) => {
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) return false;
    let inside = false;
    for (const [p, q] of bands[Math.min(n - 1, Math.floor((y - b.y0) / h))]) if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
    return inside;
  };
}
