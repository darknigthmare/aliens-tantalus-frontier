// V224 — Readers of the two public tile formats behind the real Earth: vector tiles (Mapbox Vector Tile 2.1) and Terrarium relief.
// Taken over from the author's own project "Triarche : Ciel rouge". Pure functions.
let text = null;
const decode = bytes => (text ||= new TextDecoder()).decode(bytes);

function reader(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0;
  const varint = () => {
    let value = 0, scale = 1, byte;
    do {
      if (at >= bytes.length) throw new RangeError('Truncated vector tile');
      byte = bytes[at++]; value += (byte & 127) * scale; scale *= 128;
    } while (byte > 127);
    return value;
  };
  const slice = () => {
    const size = varint(), start = at;
    at += size;
    if (at > bytes.length) throw new RangeError('Truncated vector tile');
    return bytes.subarray(start, at);
  };
  const skip = wire => {
    if (wire === 0) varint(); else if (wire === 1) at += 8; else if (wire === 2) slice(); else if (wire === 5) at += 4;
    else throw new RangeError('Unknown tile field');
  };
  return { varint, slice, skip, get done() { return at >= bytes.length; },
    float: () => view.getFloat32((at += 4) - 4, true), double: () => view.getFloat64((at += 8) - 8, true) };
}

function fields(bytes, read) {
  const r = reader(bytes);
  while (!r.done) { const key = r.varint(); if (!read(Math.floor(key / 8), r, key & 7)) r.skip(key & 7); }
}
const packed = bytes => { const r = reader(bytes), list = []; while (!r.done) list.push(r.varint()); return list; };
const signed = value => value % 2 ? -(value + 1) / 2 : value / 2;

function value(bytes) {
  let result = null;
  fields(bytes, (field, r) => {
    if (field === 1) result = decode(r.slice()); else if (field === 2) result = r.float(); else if (field === 3) result = r.double();
    else if (field === 4 || field === 5) { const n = r.varint(); result = n > 2 ** 63 ? n - 2 ** 64 : n; }
    else if (field === 6) result = signed(r.varint()); else if (field === 7) result = !!r.varint(); else return false;
    return true;
  });
  return result;
}

function lines(commands, close) {
  const list = [];
  let x = 0, y = 0, line;
  for (let i = 0; i < commands.length;) {
    const command = commands[i] & 7, count = commands[i++] >> 3;
    if (command === 7) continue; // rings stay open
    for (let n = 0; n < count && i < commands.length; n++, i += 2) {
      if (command === 1 && (!close || n === 0)) list.push(line = []);
      line.push([x += signed(commands[i]), y += signed(commands[i + 1])]);
    }
  }
  return list;
}

// -> { layer: [{ id, type: 1|2|3, properties, lines: [[[x, y]...]...] }] }, coordinates as fractions of the tile.
export function vector(bytes, wanted) {
  const job = vectorSteps(bytes, wanted);
  for (;;) { const r = job.next(); if (r.done) return r.value; }
}

// The same reader, handing back control every few hundred features so that a frame never waits for a whole tile.
export function* vectorSteps(bytes, wanted, every = 160) {
  const layers = {}, blocks = [];
  fields(bytes, (field, r) => { if (field !== 3) return false; blocks.push(r.slice()); return true; });
  yield;
  for (const raw of blocks) {
    const keys = [], values = [], decoded = [], features = [];
    let name = '', extent = 4096;
    fields(raw, (part, s) => {
      if (part === 1) name = decode(s.slice()); else if (part === 2) features.push(s.slice()); else if (part === 3) keys.push(decode(s.slice()));
      else if (part === 4) values.push(s.slice()); else if (part === 5) extent = s.varint(); else return false;
      return true;
    });
    if (wanted && !wanted.includes(name)) continue;
    const list = layers[name] = [];
    let spent = 0;
    yield;
    for (const feature of features) {
      const out = { id: 0, type: 0, properties: {}, lines: [] };
      let tags = [], commands = [];
      fields(feature, (part, s) => {
        if (part === 1) out.id = s.varint(); else if (part === 2) tags = packed(s.slice()); else if (part === 3) out.type = s.varint();
        else if (part === 4) commands = packed(s.slice()); else return false;
        return true;
      });
      for (let i = 0; i < tags.length; i += 2) {
        const n = tags[i + 1];
        if (!(n in decoded)) decoded[n] = value(values[n]);
        out.properties[keys[tags[i]]] = decoded[n];
      }
      const huge = commands.length > 3000;
      if (huge) yield;
      out.lines = lines(commands, out.type > 1);
      if (huge) yield;
      for (const line of out.lines) for (const point of line) { point[0] /= extent; point[1] /= extent; }
      list.push(out);
      spent += 1 + commands.length / 40;
      if (spent > every) { spent = 0; yield; }
    }
    yield;
  }
  return layers;
}

// Minimal PNG reader (8-bit, not interlaced): a canvas would alter the encoded metres through colour management.
export async function png(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), parts = [];
  if (view.getUint32(0) !== 0x89504e47) throw new TypeError('Unreadable relief tile');
  let width = 0, height = 0, channels = 0;
  for (let at = 8; at < bytes.length;) {
    const size = view.getUint32(at), kind = view.getUint32(at + 4), body = at + 8;
    if (kind === 0x49484452) {
      width = view.getUint32(body); height = view.getUint32(body + 4); channels = { 0: 1, 2: 3, 6: 4 }[bytes[body + 9]];
      if (bytes[body + 8] !== 8 || !channels || bytes[body + 12]) throw new TypeError('Unsupported relief tile');
    } else if (kind === 0x49444154) parts.push(bytes.subarray(body, body + size));
    at = body + size + 4;
  }
  const raw = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const stride = width * channels, data = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], from = y * (stride + 1) + 1, to = y * stride;
    for (let i = 0; i < stride; i++) {
      const left = i >= channels ? data[to + i - channels] : 0, up = y ? data[to + i - stride] : 0, corner = y && i >= channels ? data[to + i - stride - channels] : 0;
      let guess = 0;
      if (filter === 1) guess = left; else if (filter === 2) guess = up; else if (filter === 3) guess = (left + up) >> 1;
      else if (filter === 4) { const p = left + up - corner, a = Math.abs(p - left), b = Math.abs(p - up), c = Math.abs(p - corner); guess = a <= b && a <= c ? left : b <= c ? up : corner; }
      data[to + i] = raw[from + i] + guess;
    }
  }
  return { width, height, channels, data };
}

export async function terrarium(bytes) {
  const { width, height, channels, data } = await png(bytes), metres = new Float32Array(width * height);
  for (let i = 0, p = 0; i < metres.length; i++, p += channels) metres[i] = data[p] * 256 + data[p + 1] + data[p + 2] / 256 - 32768;
  return { width, height, metres };
}

export const column = (lon, zoom) => (lon + 180) / 360 * 2 ** zoom;
export const row = (lat, zoom) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** zoom;
export const longitude = (x, zoom) => x / 2 ** zoom * 360 - 180;
export const latitude = (y, zoom) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** zoom))) * 180 / Math.PI;
