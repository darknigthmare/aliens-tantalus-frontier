import { EARTH_RUNTIME_ROOT_V12, EARTH_RUNTIME_FILES_V12, EARTH_MODULE_ROOT_V12 } from './public-alien-earth-dlc-admissions.mjs';
import { RIVER_OF_PAIN_RUNTIME, RIVER_OF_PAIN_ROOT } from './river-of-pain-distribution.mjs';
import { ALIENS1986_RUNTIME_ROOT, ALIENS1986_RUNTIME_FILES } from './public-aliens1986-dlc-admissions.mjs';
import { publicAlienIsolationDlcPathAdmission } from './public-alien-isolation-dlc-admissions.mjs';
import { horsDesOmbresPathAdmissionV010 } from './hors-des-ombres-admission-v010.mjs';
import { merDesChagrinsPathAdmission20261125 } from './mer-des-chagrins-admission-20261125.mjs';
import { ALIEN_BLACKOUT_PUBLIC_ART_PASS8 } from './public-alien-blackout-art-pass8.mjs';
import { EXPEDITION_VOICE_ROOT_20261206, EXPEDITION_VOICE_PUBLIC_FILES_20261206 } from './public-expedition-voice-20261206.mjs';
import { renderAliens1986RasterV116 } from './derive-aliens1986-raster-v116.mjs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { AUDIO_MIME_V77 } from '../src/audio-assets-v77.js';
import { writeAudioManifestV77 } from './audio-scan-v77.mjs';
import { APP_RELEASE_V143 } from '../src/release-info-v143.js';
import { stampReleaseHtmlV143, stampXenoTrialsHtmlV207 } from './build-release-v143.mjs';
import { createDevShellStamperV188 } from './dev-tools-server-v188.mjs';

const root = process.cwd();
// The title opens the reviewed Blackout frame and its exact additive visual derivatives, as a build does.
const BLACKOUT_PUBLIC_PATHS = new Set(ALIEN_BLACKOUT_PUBLIC_ART_PASS8.map(row => row.path));
// Owner decisions 2026-12-06 (RM-5-b-2, RM-7-b, RM-7-c): the expedition voice frame and its exact public files.
const VOICE_PUBLIC_PATHS = new Set(EXPEDITION_VOICE_PUBLIC_FILES_20261206.map(row => row.path));
const port = Number(process.env.PORT || 4173);
const mime = {
  ...AUDIO_MIME_V77,
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.md': 'text/markdown; charset=utf-8'
};

function safePath(url) {
  let requested;
  try { requested = decodeURIComponent((url || '/').split('?')[0]); }
  catch { return null; }
  const relative = normalize(requested === '/' ? 'index.html' : requested.replace(/^\/+/, ''));
  if (relative.startsWith('..')) return null;
  if (relative === EARTH_RUNTIME_ROOT_V12 || relative === EARTH_RUNTIME_ROOT_V12 + '/')
    return join(root, EARTH_MODULE_ROOT_V12, 'index.html');
  if (relative.startsWith(EARTH_RUNTIME_ROOT_V12 + '/')) {
    const file = relative.slice(EARTH_RUNTIME_ROOT_V12.length + 1);
    return EARTH_RUNTIME_FILES_V12.includes(file) ? join(root, EARTH_MODULE_ROOT_V12, file) : null;
  }
  // Owner decision 2026-12-06 (XT-250-a): the standalone Xeno Trials edition, as /xeno-trials or /xeno-trials.html.
  if (relative === 'xeno-trials') return join(root, 'xeno-trials.html');
  if (relative === 'archives' || relative.startsWith('archives/')) return null;
  if (relative === EXPEDITION_VOICE_ROOT_20261206 || relative === EXPEDITION_VOICE_ROOT_20261206 + '/') return join(root, EXPEDITION_VOICE_ROOT_20261206, 'index.html');
  if (VOICE_PUBLIC_PATHS.has(relative)) return join(root, relative);
  // The Covenant expedition keeps its own development tree (built separately by build-covenant-v011).
  if (relative.startsWith('dlc/') && relative !== 'dlc/covenant' && !relative.startsWith('dlc/covenant/') && relative !== RIVER_OF_PAIN_ROOT && relative !== RIVER_OF_PAIN_ROOT + '/'
    && relative !== ALIENS1986_RUNTIME_ROOT && relative !== ALIENS1986_RUNTIME_ROOT + '/'
    && !RIVER_OF_PAIN_RUNTIME.includes(relative) && !ALIENS1986_RUNTIME_FILES.includes(relative)
    && !BLACKOUT_PUBLIC_PATHS.has(relative)) {
    const runtimePath = relative.replace(/\/$/, '');
    const options = { directory: !extname(runtimePath), built: true };
    if (![publicAlienIsolationDlcPathAdmission, horsDesOmbresPathAdmissionV010, merDesChagrinsPathAdmission20261125]
      .some(admission => admission(runtimePath, options) === true)) return null;
  }
  if (relative.split(/[\\/]/).some(segment => /^(?:docs?|tests?|scripts|references?|exports?|captures?|screenshots?|\.git|\.env.*|\.qa.*|\.vercel)$/i.test(segment))) return null;
  return join(root, relative);
}

await writeAudioManifestV77(root);
// Spec 012: same shell as the public build (release labels, then the inline dev bootstrap, inert without the dev query).
const devShell = await createDevShellStamperV188(root);
const shellHtml = html => devShell(stampReleaseHtmlV143(html, APP_RELEASE_V143));
const aliens1986Development = await renderAliens1986RasterV116({ root });
createServer(async (request, response) => {
  // Spec 012: the hidden developer launcher (devtools/); the game page isolates itself (inline bootstrap).
  if ((request.url || '').split('?')[0] === '/dev') { response.writeHead(302, { location: '/devtools/' }).end(); return; }
  const earthRequest = (request.url || '/').split('?');
  if (earthRequest[0] === '/' + EARTH_RUNTIME_ROOT_V12) {
    response.writeHead(308, { location: earthRequest[0] + '/' + (earthRequest[1] ? '?' + earthRequest[1] : '') }).end(); return;
  }
  let file = safePath(request.url);
  if (!file) { response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found'); return; }
  try {
    const info = await stat(file);
    if (info.isDirectory()) file = join(file, 'index.html');
    const bytes = await readFile(file);
    const body = file === join(root, 'index.html') ? shellHtml(bytes.toString('utf8'))
      : file === join(root, 'xeno-trials.html') ? stampXenoTrialsHtmlV207(bytes.toString('utf8'), APP_RELEASE_V143)
      : file === join(root, ALIENS1986_RUNTIME_ROOT, 'game.html') ? aliens1986Development.html : bytes;
    response.writeHead(200, {
      'content-type': mime[extname(file)] || 'application/octet-stream',
      'cache-control': extname(file) === '.html' ? 'no-store' : 'public, max-age=60',
      'x-content-type-options': 'nosniff'
    });
    response.end(body);
  } catch {
    if (!extname(file)) {
      try {
        const body = await readFile(file + '.html');
        response.writeHead(200, { 'content-type': mime['.html'], 'cache-control': 'no-store' }).end(body);
        return;
      } catch { /* Continue to the existing missing-asset or app-shell fallback. */ }
    }
    // Missing sprite/module requests must not look like successful HTML pages.
    if (extname(file) || request.url?.startsWith('/assets/') || request.url?.startsWith('/dlc/')) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    try {
      const body = shellHtml(await readFile(join(root, 'index.html'), 'utf8'));
      response.writeHead(200, { 'content-type': mime['.html'], 'cache-control': 'no-store' });
      response.end(body);
    } catch { response.writeHead(404).end('Not found'); }
  }
}).listen(port, '127.0.0.1', () => console.log(`ALIENS: TANTALUS FRONTIER running at http://127.0.0.1:${port}`));
