import test from 'node:test';
import assert from 'node:assert/strict';
import { currentLanguageV185, setLanguageV185 } from '../src/i18n-v185.js';
import { loadCatalogV185 } from '../src/i18n-auto-v185.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsExhibitionCatalogV232 } from '../src/xeno-trials-exhibition-ui-v232.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V261 as protocols, normalizeXenoTrialsCoopV261 } from '../src/xeno-trials-coop-v261.js';
import { buildXenoTrialsCoopConfigV235 as legacy } from '../src/xeno-trials-coop-ui-v235.js';
import { buildXenoTrialsCoopConfigV261 as build, renderXenoTrialsCoopFormV261 as form,
  bindXenoTrialsCoopPreviewV261 as bind } from '../src/xeno-trials-coop-ui-v261.js';

const profile = createXenoTrialsProgressV96();
const selection = { player: 'warrior::', partner: 'runner::', seed: '261', protocolId: protocols[0].id };
const tile = (kind, id) => `<i data-${kind}="${id}"></i>`;

test('coop board covers all five groups, including the minigame with a boss', () => {
  const html = form(profile, selection);
  const groups = [...html.matchAll(/<optgroup label="([^"]+)">(.+?)<\/optgroup>/g)];
  assert.deepEqual(groups.map(([, label, options]) => [label, (options.match(/<option /g) || []).length]),
    [['Standard', 40], ['Boss', 40], ['Mini-jeux', 11], ['Cadence', 3], ['Écho', 3]]);
  assert.match(groups[2][2], /xth221-hangar-watch/);
  const ids = [...html.matchAll(/<option value="(xth[^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids.sort(), protocols.map(p => p.id).sort());
  assert.equal(new Set(ids).size, 97);
  assert.match(html, /Sans tir allié · Aucun gain de campagne/);
  assert.doesNotMatch(html, /option value="queen::"|data-xt-coop="reward"/);
});

test('every preview and launch use the same authored stage, waves, enemy count and boss health', () => {
  const before = structuredClone(profile);
  for (const protocol of protocols) {
    const input = { ...selection, protocolId: protocol.id, difficulty: 'invalid', stageId: 'invalid', reward: 9999 };
    const config = build(input, profile);
    assert.deepEqual(normalizeXenoTrialsCoopV261(config), config.coopV234);
    assert.equal(config.stageId, protocol.stageId);
    assert.equal(config.difficulty, protocol.difficulty);
    assert.equal(config.opponentId, protocol.opponentIds[0]);
    assert.equal(config.reward, undefined);
    if (protocol.eventFamily) assert.deepEqual(config, legacy(input, profile));
    const html = form(profile, input, {}, 'fr', tile);
    assert.ok(html.includes(`<option value="${protocol.id}" selected>`));
    assert.ok(html.includes(`data-stage="${protocol.stageId}"`));
    assert.ok(html.includes(`<dt>Vagues</dt><dd>${protocol.waves.length}</dd>`));
    assert.ok(html.includes(`<dt>Ennemis</dt><dd>${protocol.totalEnemies}</dd>`));
    assert.ok(html.includes(`<b>${protocol.waves.map(wave => wave.total).join(' · ')}</b>`));
    if (protocol.bossFinaleV186) assert.ok(html.includes(`${protocol.bossFinaleV186.hp} PV</strong>`));
    if (protocol.echoV257 || protocol.eventFamily) assert.doesNotMatch(html, /dalle|purge/);
    else assert.match(html, /dalles distinctes.*12 points de Super.*vanne.*purge/);
  }
  assert.deepEqual(profile, before);
});

test('owned models, variants and seed are checked again on launch', () => {
  for (const seed of [0, -1, 4294967296, false, true, [], '1.2', '2e1', '0x10', {}, null, Infinity, undefined])
    assert.equal(build({ ...selection, seed }, profile), null);
  for (const change of [{ player: 'queen::' }, { partner: 'runner::alien' }, { protocolId: 'retired' }])
    assert.equal(build({ ...selection, ...change }, profile), null);
  const roster = { unlocked: ['warrior'] };
  const item = getXenoTrialsExhibitionCatalogV232(roster)[0];
  const config = build({ ...selection, player: item.value, partner: item.value, seed: '4294967295' }, roster);
  assert.equal(config.seed, 4294967295);
  assert.equal(config.playerId, config.coopV234.partnerId);
  const variants = build({ ...selection, player: 'arachnoid::grey', partner: 'arachnoid::purple' }, { unlocked: ['arachnoid'] });
  assert.equal(variants.playerVariant, 'grey');
  assert.equal(variants.coopV234.partnerVariant, 'purple');
  assert.match(form({ unlocked: [] }), /type="submit" disabled/);
  const invalid = form(profile, { player: '"><img>', seed: '"><img>', protocolId: '"><img>' });
  assert.doesNotMatch(invalid, /<img>/);
});

test('local receipt states preserve V236 resume and deletion gates', () => {
  const receipt = { checkpoint: { replay: { durationSeconds: 14.7 } } };
  const saved = form(profile, selection, receipt);
  assert.match(saved, /14 s/);
  assert.match(saved, /data-xt-coop-resume>/);
  assert.match(saved, /data-xt-coop-forget>/);
  const old = form(profile, selection, { ...receipt, reason: 'checkpoint-source' });
  assert.match(old, /autre version de MIRE/);
  assert.match(old, /data-xt-coop-resume disabled/);
  assert.match(old, /data-xt-coop-forget>/);
  assert.match(form(profile, {}, { reason: 'checkpoint-missing' }), /data-xt-coop-forget disabled/);
});

test('briefing distinguishes timed pairs, occupied beam and checkpoint help in both languages', async () => {
  const original = currentLanguageV185();
  try {
    await loadCatalogV185();
    for (const language of ['fr', 'en']) {
      setLanguageV185(language, { persist: false });
      const en = language === 'en';
      const cadence = form(profile, { protocolId: 'xth256-transfer-pulse' }, {}, language);
      assert.match(cadence, en ? /CROSSING LANES/ : /VOIES CROISÉES/);
      assert.match(cadence, en ? /1\.5 s restore up to 20 stamina each/ : /1,5 s rendent jusqu’à 20 points/);
      const echo = form(profile, { protocolId: 'xth257-bridge-link' }, {}, language);
      assert.match(echo, en ? /One player.*beam.*24 stamina each/ : /un joueur.*faisceau.*24 points/);
      assert.match(echo, en ? /Controls and checkpoints/ : /Commandes et reprise/);
      assert.doesNotMatch(echo, /purge|dalle|guard on a pad/);
    }
  } finally { setLanguageV185(original, { persist: false }); }
});

test('delegated family and step controls wrap locally, keep the seed and refresh the selected portrait', () => {
  const listeners = {}, preview = {}, model = {}, changes = [];
  const fields = Object.entries(selection).map(([xtCoop, value]) => ({ dataset: { xtCoop }, value }));
  const select = fields.find(field => field.dataset.xtCoop === 'protocolId');
  select.dispatchEvent = () => listeners.change({ target: select });
  const groups = ['standard', 'boss', 'games', 'cadence', 'echo'].map(xtCoopGroup =>
    ({ dataset: { xtCoopGroup }, setAttribute(key, value) { this[key] = value; } }));
  const panel = {
    addEventListener(event, action) { listeners[event] = action; },
    querySelector(selector) { return selector.includes('protocolId') ? select : selector.includes('model') ? model : preview; },
    querySelectorAll(selector) { return selector.includes('group') ? groups : fields; },
  };
  bind(panel, tile, choice => changes.push(choice));
  const click = dataset => listeners.click({ target: { closest: () => ({ dataset }) } });
  click({ xtCoopGroup: 'echo' });
  assert.equal(select.value, 'xth257-bridge-link');
  assert.equal(groups[4]['aria-pressed'], 'true');
  assert.equal(groups[0]['aria-pressed'], 'false');
  click({ xtCoopStep: '-1' });
  assert.equal(select.value, 'xth257-extraction-link');
  assert.match(preview.innerHTML, /data-stage="xt179-ship-extraction"/);
  click({ xtCoopStep: '1' });
  assert.equal(select.value, 'xth257-bridge-link');
  fields[0].value = 'runner::';
  listeners.change({ target: fields[0] });
  assert.match(model.innerHTML, /data-fighter="runner"/);
  assert.deepEqual(changes.at(-1), { ...selection, player: 'runner::', protocolId: 'xth257-bridge-link' });
});
