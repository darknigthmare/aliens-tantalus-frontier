// V188 — optional WebGL2 drawing of the clouds, fog and precipitation (owner decision 2026-12-22, RN-1:
// tried beside the Canvas 2D renderer, not instead of it). One hidden WebGL canvas paints a pass, which the
// game's 2D canvas then lays over the scene at the same place as the Canvas version. No WebGL2, no graphics card, a shader
// refused or a lost context: every method answers null and the Canvas version goes on.
import { atmosphereNoiseV188, CLOUD_SLAB_V188 } from './cloud-field-v188.js';

export const GPU_ATMOSPHERE_V188 = Object.freeze({ width: 1280, height: 720, cloudWidth: 1280, cloudHeight: 420, steps: 22, lightSteps: 4 });
const G = GPU_ATMOSPHERE_V188, S = CLOUD_SLAB_V188, f = n => Number(n).toFixed(5);
const VERTEX = `#version 300 es
in vec2 corner; void main() { gl_Position = vec4(corner, 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; uniform sampler2D noise; uniform vec2 size; out vec4 color;
float shape(vec2 p) { return texture(noise, (p + .5) / 256.).r; } float detail(vec2 p) { return texture(noise, (p + .5) / 256.).g; }`;
/** The deck of cloud-field-v188.js: same slab, same density, same light, with more steps and one ray per screen pixel. */
const CLOUDS = `${HEAD}
uniform vec3 toLight, sun, zenith, horizon, ground; uniform float coverage, density, drift;
float cloud(vec3 p, float h) {
  float body = shape(vec2((p.x + drift) * ${f(S.scale)} + h * 5., p.z * ${f(S.scale)})) * .8 + .2 - (1. - coverage) * .95 + ((h < .18 ? h / .18 : 1. - (h - .18) / .82 * .85) - 1.) * .38;
  if (body <= 0.) return 0.;
  float e = detail(vec2((p.x + drift * 1.35) * ${f(S.scale * 1.3)} - h * 21., p.z * ${f(S.scale * 1.3)} + h * 13.)) * .62 * (1.12 - body);
  return clamp((body - e) * 2.6, 0., 1.);
}
vec3 shoulder(vec3 v) { return mix(v, 110. + 110. * (1. - exp((110. - v) / 110.)), step(110., v)); }
void main() {
  vec2 uv = gl_FragCoord.xy / size; float dy = .035 + uv.y * uv.y * .35 + uv.y * .75, dx = (uv.x - .5) * 2.1, near = ${f(S.base)} / dy;
  float reach = min(${f(S.top - S.base)} / dy, 2.6), stride = reach / ${f(G.steps)}, haze = exp(-max(0., near - 1.2) * .17), thick = ${f(S.absorption)} * density;
  float mu = dot(normalize(vec3(dx, dy, 1.)), toLight), phase = .32 + .5 * .6975 / pow(1.3025 - 1.1 * mu, 1.5);
  float grain = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), through = 1.; vec3 light = vec3(0.);
  for (int i = 0; i < ${G.steps}; i++) {
    float t = near + (float(i) + grain) * stride, h = (t * dy - ${f(S.base)}) / ${f(S.top - S.base)}; if (h >= 1. || through < .03) break;
    vec3 p = vec3(dx * t, h, t); float d = cloud(p, h); if (d <= .01) continue; float depth = 0.;
    for (int l = 1; l <= ${G.lightSteps}; l++) { float k = float(l) * ${f(.34 / G.lightSteps)}, lh = h + toLight.y * k * 1.3; if (lh >= 1. || lh < 0.) break; depth += cloud(p + vec3(toLight.x, 0., toLight.z) * k, lh) * ${f(.34 / G.lightSteps)}; }
    float w = through * (1. - exp(-d * thick * stride));
    light += w * (sun * exp(-depth * thick * 1.25) * phase + zenith * (.3 + .7 * h) + ground * (1. - h) * .6); through *= exp(-d * thick * stride);
  }
  float alpha = 1. - through; vec3 c = alpha > .001 ? light / alpha : vec3(0.);
  color = vec4(clamp((shoulder(c) * haze + horizon * (1. - haze)) / 255., 0., 1.) * alpha, alpha);
}`;
/** Fog, dust and precipitation of one depth range, in the 1280 x 720 logical frame. */
const WEATHER = `${HEAD}
uniform vec2 camera; uniform float time, wind, rain, snow, fog, dust, front, still; uniform vec3 fogColor, dustColor, dropColor;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void over(vec3 c, float a) { a = clamp(a, 0., 1.); color = vec4(c * a, a) + color * (1. - a); }
float streaks(vec2 p, float depth, float layer) {
  float lean = min(.5, .05 + wind * .16); p.x += p.y * lean; p = (p + camera * depth * .6 + vec2(layer * 97., 0.)) / depth; p.y -= time * mix(260., 900., still);
  vec2 cell = vec2(15., 190.), id = floor(p / cell); p.y += hash(vec2(id.x, layer)) * 190.; id = floor(p / cell); vec2 q = p - id * cell; float r = hash(id + layer * 7.); if (r > .3 + rain * .5) return 0.;
  float length = 30. + r * 90., x = abs(q.x - 3. - hash(id + 3.) * 9.), along = q.y / length; return along > 1. ? 0. : smoothstep(1.1, .2, x) * smoothstep(0., .75, along) * smoothstep(1., .85, along) * (.35 + r);
}
float flakes(vec2 p, float depth, float layer) {
  p = (p + camera * depth * .6) / depth; p -= time * vec2(-wind * 62., mix(26., 66., still)); p.x += sin(time * .7 + layer + p.y * .012) * 14.; vec2 id = floor(p / 46.), q = p - id * 46.; float r = hash(id + layer * 11.);
  return r > .62 ? 0. : smoothstep(1., .25, distance(q, 8. + 30. * vec2(hash(id + 1.), hash(id + 2.))) / (1.1 + r * 3.2));
}
float bank(vec2 p, float speed, vec2 grain) { vec2 q = (p + vec2(time * speed * still, 0.)) / grain; return shape(q + detail(q * .5) * 9.) * .65 + shape(q * 2.3 + 40.) * .35; }
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) * (1280. / size.x); color = vec4(0.);
  if (fog > .01) for (int i = 0; i < 3; i++) { float k = float(i), d = mix(.22, 1.1, front) + k * .12, low = smoothstep(mix(180., 430., front), 720., p.y + camera.y * .1); over(fogColor * (1. + k * .06), fog * smoothstep(.42, .85, bank(p + camera * vec2(d, .12), wind * (14. + k * 9.), vec2(7. + k * 2., 2.4))) * mix(.35, 1., low) * mix(.3, .2, front)); }
  if (dust > .01) for (int i = 0; i < 2; i++) { float k = float(i); over(dustColor, dust * smoothstep(.35, .9, bank(p + camera * vec2(.3 + front + k * .2, .2), wind * (90. + 170. * front + k * 60.), vec2(8., 1.5))) * mix(.5, .24, front)); }
  float s = 0.; for (int i = 0; i < 3; i++) { float k = float(i) + front * 3., depth = .42 * pow(1.36, k); if (rain > .02) s += streaks(p, depth, k) * rain * .23; if (snow > .02) s += flakes(p, depth, k) * snow * .62; }
  over(dropColor, s);
}`;

/** Some browsers emulate WebGL on the processor without saying so: far slower than the Canvas version. */
function emulatedV188(gl) { const info = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); }

export class GpuAtmosphereV188 {
  /** null when WebGL2 is missing, refuses the programs or would be emulated by the processor (`software` lets a test accept it). */
  static create({ createCanvas = () => globalThis.document?.createElement?.('canvas'), software = false } = {}) {
    const canvas = createCanvas(); if (!canvas) return null; canvas.width = G.width; canvas.height = G.height;
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: !software, powerPreference: 'high-performance' });
      if (!gl || !software && emulatedV188(gl)) return null; const gpu = new GpuAtmosphereV188(canvas, gl); return gpu.build() ? gpu : null;
    } catch { return null; }
  }
  constructor(canvas, gl) {
    this.canvas = canvas; this.gl = gl; this.ready = false; this.passes = 0;
    canvas.addEventListener?.('webglcontextlost', event => { event.preventDefault(); this.ready = false; });
    canvas.addEventListener?.('webglcontextrestored', () => { try { this.build(); } catch { this.ready = false; } });
  }
  program(source) {
    const gl = this.gl, program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]]) { const shader = gl.createShader(type); gl.shaderSource(shader, text); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { this.error = gl.getShaderInfoLog(shader); return null; } gl.attachShader(program, shader); }
    gl.bindAttribLocation(program, 0, 'corner'); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { this.error = gl.getProgramInfoLog(program); return null; }
    const uniforms = {}; for (let i = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const { name } = gl.getActiveUniform(program, i); uniforms[name] = gl.getUniformLocation(program, name); }
    return { program, uniforms };
  }
  build() {
    const gl = this.gl; this.ready = false; this.programs = { clouds: this.program(CLOUDS), weather: this.program(WEATHER) }; if (!this.programs.clouds || !this.programs.weather) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const { size, shape, detail } = atmosphereNoiseV188(), pixels = new Uint8Array(size * size * 2); for (let i = 0; i < shape.length; i++) { pixels[i * 2] = shape[i] * 255; pixels[i * 2 + 1] = detail[i] * 255; }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, size, size, 0, gl.RG, gl.UNSIGNED_BYTE, pixels);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); return this.ready = true;
  }
  /** Runs a program over the lower-left w x h of the canvas; the caller copies it at once. */
  pass(name, w, h, values) {
    const gl = this.gl; if (!this.ready || gl.isContextLost?.()) return null; const { program, uniforms } = this.programs[name];
    gl.useProgram(program); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(uniforms.size, w, h);
    for (const key in values) { const at = uniforms[key], value = values[key]; if (!at) continue; if (typeof value === 'number') gl.uniform1f(at, value); else if (value.length === 2) gl.uniform2f(at, value[0], value[1]); else gl.uniform3f(at, value[0], value[1], value[2]); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.passes++; return { canvas: this.canvas, x: 0, y: G.height - h, w, h };
  }
  drawClouds(ctx, profile, drift, x, y, w, h, scale = 1) {
    const area = this.pass('clouds', Math.round(G.cloudWidth * scale), Math.round(G.cloudHeight * scale), { toLight: profile.light, sun: profile.sun, zenith: profile.zenith, horizon: profile.horizon, ground: profile.ground, coverage: profile.coverage, density: profile.density, drift });
    if (!area) return false; ctx.drawImage(area.canvas, area.x, area.y, area.w, area.h, x, y, w, h); return true;
  }
  drawWeather(ctx, values, scale = 1) {
    const area = this.pass('weather', Math.round(G.width * scale), Math.round(G.height * scale), values);
    if (!area) return false; ctx.drawImage(area.canvas, area.x, area.y, area.w, area.h, 0, 0, 1280, 720); return true;
  }
}
let shared;
/** One context for the page, made the first time the option is on. */
export function sharedGpuAtmosphereV188() { return shared === undefined ? shared = GpuAtmosphereV188.create() : shared; }
