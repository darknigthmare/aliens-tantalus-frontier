import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

export const COVENANT_SOURCE_V011 = 'modules/covenant/dlc/covenant';
export const COVENANT_PUBLIC_V011 = 'dlc/covenant';
export const COVENANT_ASSETS_V011 = 'assets/openai/sprites/alien-covenant-v011';
export const COVENANT_ASSETS_V012 = 'assets/openai/sprites/alien-covenant-v012';
export const COVENANT_ASSETS_V013 = 'assets/openai/sprites/alien-covenant-v013';
export const COVENANT_ASSETS_V014 = 'assets/openai/sprites/alien-covenant-v014';
export const COVENANT_ASSETS_V015 = 'assets/openai/sprites/alien-covenant-v015';
export const COVENANT_ASSETS_V016 = 'assets/openai/sprites/alien-covenant-v016';
export const COVENANT_ASSETS_V017 = 'assets/openai/sprites/alien-covenant-v017';
export const COVENANT_ASSETS_V021 = 'assets/openai/sprites/alien-covenant-v021';
export const COVENANT_ASSETS_V022 = 'assets/openai/sprites/alien-covenant-v022';
export const COVENANT_ASSETS_V023 = 'assets/openai/sprites/alien-covenant-v023';
export const COVENANT_ASSETS_V024 = 'assets/openai/sprites/alien-covenant-v024';
export const COVENANT_ASSETS_V025 = 'assets/openai/sprites/alien-covenant-v025';
export const COVENANT_ASSETS_V026 = 'assets/openai/sprites/alien-covenant-v026';
export const COVENANT_ASSET_ROOTS = Object.freeze([COVENANT_ASSETS_V011, COVENANT_ASSETS_V012, COVENANT_ASSETS_V013, COVENANT_ASSETS_V014, COVENANT_ASSETS_V015, COVENANT_ASSETS_V016, COVENANT_ASSETS_V017, COVENANT_ASSETS_V021, COVENANT_ASSETS_V022, COVENANT_ASSETS_V023, COVENANT_ASSETS_V024, COVENANT_ASSETS_V025, COVENANT_ASSETS_V026]);
// Historical export names remain stable. V019 promotes sixteen walk frames;
// V020 admits two seat originals at four native decorative occurrences.
// PASS15 admits four V015 station sprites and preserves their catalogue metadata.
export const COVENANT_SOURCE_ONLY_ASSETS_V015 = 'assets/openai/sprites/alien-covenant-v015';
export const COVENANT_SOURCE_ONLY_PROVENANCE_V015 = COVENANT_SOURCE_ONLY_ASSETS_V015 + '/manifest.json';
export const COVENANT_MANIFEST_V011 = COVENANT_PUBLIC_V011 + '/sprites-v011.json';
export const COVENANT_RUNTIME_FILES_V011 = Object.freeze([
  'index.html', 'style.css', 'content.js', 'ship-systems.js', 'maintenance.js',
  'archaeology.js', 'atmosphere.js', 'freight.js', 'fidelity.js', 'core.js',
  'renderer.js', 'art-direction.js', 'threshold-art.js', 'field-art.js',
  'network-art.js', 'maintenance-art.js', 'archaeology-art.js', 'atmosphere-art.js',
  'freight-art.js', 'fidelity-art.js', 'sprite-registry-v011.js', 'sprite-art-v011.js', 'app.js'
]);
const require = createRequire(import.meta.url);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export const COVENANT_PROVENANCE_V011 = COVENANT_ASSETS_V011 + '/manifest.json';
export const COVENANT_PROVENANCE_V012 = COVENANT_ASSETS_V012 + '/manifest.json';
export const COVENANT_PROVENANCE_V013 = COVENANT_ASSETS_V013 + '/manifest.json';
export const COVENANT_PROVENANCE_V014 = COVENANT_ASSETS_V014 + '/manifest.json';
const REVIEWED_COVENANT_PROVENANCE_SHA256_V011 = '3bc1b0dc4c370ee39c6fd91ab500b236d2eab4b7e686279c131dd4b4451e4923';
const REVIEWED_COVENANT_PROVENANCE_SHA256_V012 = 'd29fb0343de8a7f7f5b97be995a3583d35c93e33df0272e92d42b38af97ef4e3';
const REVIEWED_COVENANT_PROVENANCE_SHA256_V013 = '5154d1c63b0f70c49bf45aa3ac4d26f00e3962214f58e999fa290fe580843788';
const REVIEWED_COVENANT_PROVENANCE_SHA256_V014 = '1fd31f3a6473e95fddb9e3e4dfc41a4938e7bde0454f072472b1f0a7f699e482';
export const COVENANT_PROVENANCE_V016 = COVENANT_ASSETS_V016 + '/manifest.json';
export const COVENANT_PROVENANCE_V017 = COVENANT_ASSETS_V017 + '/manifest.json';
const REVIEWED_COVENANT_SOURCE_METADATA = new Map([
  ['docs/covenant/BIBLE_COVENANT_V026.json', 'c48c36f5d8e19cfdff7218ee4e3e2138b040eccd2b9770860aeb4c1ecd32b2d2'],
  [COVENANT_ASSETS_V026 + '/manifest.json', '4465dc47659860a3f638390372896a90756416cc2e12167d7344e5f491970895'],
  ['docs/covenant/BIBLE_COVENANT_V025.json', '0b435340283dd990de6034609b7a425f22985aaf904cec3e38397304ebd5ecee'],
  ['assets/openai/sprites/alien-covenant-v025/manifest.json', '6c7ec512d285fc25d2c6eba30a07b852e877622e988b55c6f181e72821c8255f'],
  ['docs/covenant/BIBLE_COVENANT_V024.json', 'dde542db5d79ba6df2c38a1d242d680e8c8a778fc92f2c146c7c7c8f1bfa9099'],
  ['assets/openai/sprites/alien-covenant-v024/manifest.json', 'a55170b44d5b117a1da3f777da3d7203344b39c50df6740fe933b200796ec743'],
  ['docs/covenant/BIBLE_COVENANT_V023.json', '5a643b0c4d2cc8a0a0698ad799070d4a04d66de0bf0e19efe00819d3a690941e'],
  ['assets/openai/sprites/alien-covenant-v023/manifest.json', '3a3208bf8e62121ecd6de9d2dc578eb37ab704ccc9f1897d613f5c62717fe3cf'],
  ['docs/covenant/BIBLE_COVENANT_V022.json', '2c0add1ee755e9d307ddb0839b2f0639897ca92b3b6108de89c0bff7b4c27a49'],
  ['assets/openai/sprites/alien-covenant-v022/manifest.json', '4d748c2b6c09eac301d02a9913a408f4850763db8ec8fbcda52919b0e9f9e2a3'],
  ['docs/covenant/BIBLE_COVENANT_V021.json', '0798a0f4e48081e168e2d31cc4e24e2081a0392e2f0fb5604fed86bad6e8d85d'],
  ['assets/openai/sprites/alien-covenant-v021/manifest.json', '2e5d7f9441874aa1b0484efd9a0550fa86bb2d34d3edd54032b90b5e0c7ed21e'],
  ['docs/covenant/BIBLE_COVENANT_V020.json', '9d2578b40626166293537de08c76580c3d2019aa8d1a32758c6ca58d2eb36645'],
  ['docs/covenant/BIBLE_COVENANT_V019.json', 'add0d154ae2f52276db1937f542542d4aed0a2d15f8b29e0b019037f9b5ff300'],
  // Exact V018 prompts and primary-reference records remain outside all builds.
  ['assets/openai/sprites/alien-covenant-v018/manifest.json', '071eed8d03b782e5cb5a379cf17229fd9869b2334b865c43a18c9925889962d4'],
  ['docs/covenant/BIBLE_COVENANT_V018.json', 'a20cc90244d76e6a8c67a6e67a1f24b082cb224caeb1090283a7ae5ef89393ed'],
  // Historical filenames and measured image records are preserved only at
  // these exact reviewed bytes. The source path gate rejects both from builds.
  ['docs/covenant/recovery-20261126/MANIFEST.json', 'ac1c505f0067a77efc3c917ad3207a11ebe243ce26cbaefcd5f10d52de72e41e'],
  ['docs/covenant/recovery-20261126/qa/v015/recovered-png-qa.json', '9c625d54782981f95bfbc862870c85451fc053841ef2b830815b5119345075b2'],
  // The current continuation is admitted by its exact reviewed bytes only.
  [COVENANT_PROVENANCE_V017, 'a0a552042ae8c0cafaa77c2a9161ef46023a066e0d82391044ad4323276315a4'],
  ['docs/covenant/BIBLE_COVENANT_V017.json', '433065ffd2f6fb3619396d70d9852e52784d57aab9f9cf88e634b0638274836b'],
  ['docs/covenant/BIBLE_COVENANT_V017.md', 'a01be6dfbccd4e282cf98b2422d4fd0be8f6f06759dfd972b4f6fa6567d8586a'],
  ['docs/covenant/BIBLE_COVENANT_V017.html', 'a3d1ae6f4d094d5bdd2e0353279dac5cd42bef5345db7368b9d2f77eca61a067'],
  ['scripts/build-covenant-bible-v017.py', 'f17b1de7adbaaac168efc37910c8766fbc090416615612f05e7c562bb35cee63'],
  ['scripts/build-covenant-bible-v017.mjs', 'ab7546312e9fbf769a3be8ffd10aea833b757e1144e8f85f56117722b0f39d20'],
  ['docs/covenant/BIBLE_COVENANT_V016.json', 'c7160711a97a15c495db71d64d326ab7d7173395d83f136015a2aab4b2a8e5ad'],
  ['docs/covenant/BIBLE_COVENANT_V016.md', '6438ff038ee3be7a37a080274bc88838cbe96b56f40583399695a3bb1ed3a036'],
  ['docs/covenant/BIBLE_COVENANT_V016.html', 'b21ee9f7a3f39565907475e92e990985db48d9578bcdd162e1f5fdd5b0c2e001'],
  [COVENANT_PROVENANCE_V016, '6e166985008494e08f2b528368d0ffa53ae299f59634f91a7b0e9941df607c6a'],
  ['scripts/build-covenant-bible-v016.py', '63d1ac2e9ffaba7047759402cdd39f5bca2f8804d49c5bc804c5b6d80bf1d544'],
  ['scripts/build-covenant-bible-v016.mjs', '148e0f2f1b8e7bba8b4d85d2aa46d8338c0eb1f41222cba944f2e8b5751eb076'],
  [COVENANT_PROVENANCE_V011, REVIEWED_COVENANT_PROVENANCE_SHA256_V011],
  [COVENANT_PROVENANCE_V012, REVIEWED_COVENANT_PROVENANCE_SHA256_V012],
  [COVENANT_PROVENANCE_V013, REVIEWED_COVENANT_PROVENANCE_SHA256_V013],
  [COVENANT_PROVENANCE_V014, REVIEWED_COVENANT_PROVENANCE_SHA256_V014],
  // Preserve the historical metadata independently of the exact PNG admissions.
  [COVENANT_SOURCE_ONLY_PROVENANCE_V015, '0b6679217b73a5c07c43e7384ada3a31f080bbb33d618f61c74331a46c9ddb62'],
  ['docs/covenant/BIBLE_COVENANT_V015.json', '1fa0e0a235148347252eb6d94f80086705bf614f75de6cfc7d3f6ecd3a2a47a1'],
  ['docs/covenant/BIBLE_COVENANT_V015.md', '15dedfd844560f2084a95ecdcd2293ee4cfa6cb17ca87450e61e8cb17732e938'],
  ['docs/covenant/BIBLE_COVENANT_V015.html', '6733e8a929bb7fc513bcc4690118592aa275eb59a86f03efeab7f8a983ee4f1e'],
  // These source-only bible documents retain public reference URL segments and
  // reviewed generation provenance. The Python sanitizer contains a generic
  // local-path prefix literal. Each exact reviewed file is pinned independently;
  // no general text or distribution rule is relaxed.
  ['docs/covenant/BIBLE_COVENANT_V014.json', 'e455aa686746396597a8810fa505efe88337df141dacd110ee35aba9af146528'],
  ['docs/covenant/BIBLE_COVENANT_V014.md', '506f5e235c450341eb1060d02535f4c343e07fdd10acc3c7f564e3677093b49a'],
  ['docs/covenant/BIBLE_COVENANT_V014.html', '484822bcfb34a56f7dcda45f567af0da26944894d37d641cab47b74c1c22fbd2'],
  ['scripts/build-covenant-bible-v014.py', '2b6b3c6853c646f9895243f34752235d6cda678ae32994d06d0d0bfaee64578b']
]);

export function covenantSourceMetadataPathV011(path) {
  return REVIEWED_COVENANT_SOURCE_METADATA.has(path);
}

// Reviewed sprite-generation prompts and public reference URLs are source-only.
// A different path, a changed byte or any built distribution is never exempt.
export function reviewedCovenantSourceMetadataV011(path, bytes, { built = false } = {}) {
  const expected = REVIEWED_COVENANT_SOURCE_METADATA.get(path);
  return !built && typeof expected === 'string'
    && bytes instanceof Uint8Array && sha(bytes) === expected;
}

export async function covenantManifestV011(root) {
  const manifest = JSON.parse(await readFile(join(root, COVENANT_MANIFEST_V011), 'utf8'));
  const { compileManifest } = require('../modules/covenant/dlc/covenant/sprite-registry-v011.js');
  return { manifest, compiled: compileManifest(manifest) };
}

function supplementalArtwork() {
  const { MOTION_SHEETS, FAUNA_SHEETS, IRIS_PLATES, STATION_ART, CREW_PORTRAITS, LANDSCAPES, INTERIORS } = require('../modules/covenant/dlc/covenant/sprite-registry-v011.js');
  return [...Object.values(MOTION_SHEETS), ...Object.values(FAUNA_SHEETS), ...IRIS_PLATES,
    ...Object.values(STATION_ART), ...Object.values(CREW_PORTRAITS), ...Object.values(LANDSCAPES), ...Object.values(INTERIORS)];
}

export async function verifyCovenantAssetsV011(root) {
  const { compiled } = await covenantManifestV011(root);
  for (const entry of [...compiled.entries, ...supplementalArtwork()]) {
    const data = await readFile(join(root, entry.path.slice(1)));
    assert.equal(data.length, entry.bytes, 'Changed Covenant sprite size: ' + entry.id);
    assert.equal(sha(data), entry.sha256, 'Changed Covenant sprite bytes: ' + entry.id);
    assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Not PNG: ' + entry.id);
    assert.equal(data.readUInt32BE(16), entry.width, 'Wrong PNG width: ' + entry.id);
    assert.equal(data.readUInt32BE(20), entry.height, 'Wrong PNG height: ' + entry.id);
  }
  return { sprites: compiled.entries.length, bytes: compiled.entries.reduce((n, row) => n + row.bytes, 0) };
}

// The recovered template uses font-dependent pictographs and assigns phone
// shortcuts by child position. Its "leave memory" button is conditional.
// Keep the original DOM targets and accessible names on the shipping page.
function installCovenantControls(html) {
  function icon(path) {
    return '<svg class="helm-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false" '
      + 'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
      + '<path d="' + path + '"/></svg>';
  }
  function button(selector, path, label, keepText = false) {
    const target = new RegExp('(<button ' + selector + '[^>]*>)([^<]*(?:<kbd>[^<]+</kbd>)?)</button>', 'g');
    const matches = [...html.matchAll(target)];
    assert.equal(matches.length, 1, 'Expected one control ' + selector);
    const [[, tag, text]] = matches;
    const titled = tag.includes(' title=') ? tag : tag.slice(0, -1) + ' title="' + label + '">';
    const accessible = tag.includes(' aria-label=') ? titled : titled.slice(0, -1) + ' aria-label="' + label + '">';
    const caption = keepText ? '<span class="helm-caption">' + text + '</span>' : '';
    html = html.replace(target, () => accessible + icon(path) + caption + '</button>');
  }
  button('id="fidelityBtn"', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16v-5h-2M12 7v.4', 'Références', true);
  button('id="leaveScene"', 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5', 'Quitter le souvenir', true);
  button('id="mapBtn"', 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15', 'Carte', true);
  button('id="codexBtn"', 'M3 19V5h7l2 3h9v11ZM3 11h18', 'Dossiers', true);
  button('id="pauseBtn"', 'M7 5h2v14H7zM15 5h2v14h-2z', 'Pause et réglages');
  button('id="closePanel"', 'M6 6l12 12M18 6 6 18', 'Fermer');
  button('data-command="jump"', 'M12 17V3M6 9l6-6 6 6M4 20h16', 'Franchir');
  button('data-hold="crouch"', 'M12 4v12M6 10l6 6 6-6M4 20h16', 'Se déplacer discrètement');
  button('data-hold="left"', 'M15 5l-7 7 7 7', 'Gauche');
  button('data-hold="right"', 'M9 5l7 7-7 7', 'Droite');
  button('data-hold="up"', 'M5 15l7-7 7 7', 'Arrière-plan');
  button('data-hold="down"', 'M5 9l7 7 7-7', 'Avant-plan');
  const controls = `
.helm-icon{display:block;margin:auto;pointer-events:none}
.top nav .helm-icon{display:none}
#pauseBtn .helm-icon{display:block}
#pauseBtn{padding:6px 9px}
.top nav button:focus-visible,#touch button:focus-visible{outline:2px solid var(--warm);outline-offset:1px}
@media(max-width:800px){
  #fieldBar{gap:5px}
  #fieldBar .field-status{width:100%;flex-basis:100%;min-width:0}
  #fieldBar .field-actions{width:100%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) 1.45fr 1.2fr 1.15fr}
  #fieldBar .field-actions button{min-width:0;padding:4px 2px;min-height:30px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
}
@media(max-width:680px){
  .field-actions kbd{display:none}
}
@media(max-width:520px){
  #fieldBar .field-actions{grid-template-columns:repeat(12,minmax(0,1fr))}
  #fieldBar .field-actions button{grid-column:span 3}
  #fieldBar .field-actions button:nth-last-child(-n+3){grid-column:span 4}
}
@media(max-width:650px){
  #top nav{gap:4px}
  #top nav button{padding:0;width:clamp(30px,8.5vw,40px);height:34px}
  #top nav button::after{content:none}
  #top nav button .helm-icon{display:block}
  #top nav .helm-caption{display:none}
  #top .location>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
}
@media(max-width:480px){
  #touch{gap:5px;padding-inline:5px}
  #touch>div{gap:3px}
  #touch button{width:clamp(26px,calc((100vw - 38px)/9),43px)}
}
`;
  return html.replace('</style>', () => controls + '</style>');
}

export async function buildCovenantHtmlV011(root) {
  const base = join(root, COVENANT_SOURCE_V011), { manifest } = await covenantManifestV011(root);
  let html = await readFile(join(base, 'index.html'), 'utf8');
  assert.equal(html.split('<link rel="stylesheet" href="style.css">').length, 2);
  const style = await readFile(join(base, 'style.css'), 'utf8');
  assert.doesNotMatch(style, /<\/style/i);
  html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + style + '</style>');
  html = installCovenantControls(html);
  const scripts = [...html.matchAll(/<script src="([a-z0-9-]+\.js)"><\/script>/g)].map(m => m[1]);
  assert.deepEqual(scripts, COVENANT_RUNTIME_FILES_V011.filter(name => name.endsWith('.js')));
  for (const file of scripts) {
    let code = await readFile(join(base, file), 'utf8');
    if (file === 'app.js') {
      // The recovered closure owns both the active mixer and the journal.
      // Wire those instances once, leaving the archival source untouched.
      const anchor = 'const sound=new Sound();';
      assert.equal(code.split(anchor).length, 2, 'Expected a single Covenant mixer');
      code = code.replace(anchor, anchor + '\nR.connectSurveyConsole(sound,settings,closePanel);');
    }
    if (file === 'sprite-registry-v011.js') {
      code = 'globalThis.CovenantSpriteManifestV011=' + JSON.stringify(manifest).replaceAll('<', '\\u003c') + ';\n' + code;
    }
    code = code.replaceAll('</script', '<\\/script');
    html = html.replace('<script src="' + file + '"></script>', () => '<script>\n' + code + '\n</script>');
  }
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  return html;
}

export async function verifyCovenantBundleV011(root) {
  const expected = await buildCovenantHtmlV011(root);
  assert.equal(await readFile(join(root, COVENANT_PUBLIC_V011, 'index.html'), 'utf8'), expected,
    'The Covenant page differs from its editable source modules/manifest.');
  return { htmlBytes: Buffer.byteLength(expected), ...await verifyCovenantAssetsV011(root) };
}

export async function writeCovenantBundleV011(root) {
  const output = join(root, COVENANT_PUBLIC_V011, 'index.html');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, await buildCovenantHtmlV011(root));
  return verifyCovenantBundleV011(root);
}

export async function buildCovenantDlcV011(root, output) {
  await verifyCovenantBundleV011(root);
  await mkdir(join(output, COVENANT_PUBLIC_V011), { recursive: true });
  for (const name of ['index.html', 'sprites-v011.json']) {
    await cp(join(root, COVENANT_PUBLIC_V011, name), join(output, COVENANT_PUBLIC_V011, name));
  }
  const { compiled } = await covenantManifestV011(root);
  const images = [...compiled.entries, ...supplementalArtwork()];
  const folders = new Set(images.map(entry => dirname(join(output, entry.path.slice(1)))));
  for (const folder of folders) await mkdir(folder, { recursive: true });
  for (const entry of images) await cp(join(root, entry.path.slice(1)), join(output, entry.path.slice(1)));
  return verifyCovenantAssetsV011(output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const outputIndex = process.argv.indexOf('--output');
  const result = process.argv.includes('--check') ? await verifyCovenantBundleV011(root)
    : outputIndex >= 0 ? await buildCovenantDlcV011(root, resolve(process.argv[outputIndex + 1]))
      : await writeCovenantBundleV011(root);
  console.log(JSON.stringify(result));
}
