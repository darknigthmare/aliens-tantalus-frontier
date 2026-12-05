import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createDefaultSave } from '../src/save.js';
import { storyDossierV188, finalChoiceOptionsV188 } from '../src/story-dossier-v188.js';
import { STORY_DOSSIER_ILLUSTRATIONS_V188 as assets, storyDossierIllustrationV188 as illustration,
  appendStoryDossierIllustrationV188 as append } from '../src/story-dossier-illustrations-v188.js';

const ids = ['priority-1843', 'bishop-directive', 'depot-cradles'];
const acquire = (save, id) => {
  if (id === 'priority-1843') {
    save.archiveRelayArchivesV122.case = { id: 'qz18-last-relay', verdict: 'delayed-distress' };
    save.storyCampaignV188.cinematicsSeen.push('cin-20-rook');
  } else if (id === 'bishop-directive') save.storyCampaignV188.interlude = { phase: 'resolved', crisisId: 'qa', outcome: 'captured' };
  else save.galaxy.completedCampaignIds.push('special-black-cocoon');
};
const descendants = (node, tag) => node.children.flatMap(child => [...(child.tag === tag ? [child] : []), ...descendants(child, tag)]);
function dom() {
  const requests = [], created = [];
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.listeners = new Map(); this.dataset = {}; this.ownerDocument = doc; this.value = ''; created.push(this); }
    set textContent(value) { this.value = value; this.children = []; }
    get textContent() { return this.value + this.children.map(child => child.textContent).join(''); }
    append(...nodes) { for (const node of nodes) { node.parent = this; this.children.push(node); } }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
    addEventListener(type, listener) { this.listeners.set(type, listener); }
    emit(type) { this.listeners.get(type)?.(); }
    set src(value) { this.source = value; requests.push(value); }
  }
  const doc = { createElement: tag => new Element(tag) };
  const item = new Element('li'); item.textContent = '■ Acquired dossier text';
  return { item, requests, created };
}

test('only the three produced originals have a binding; bytes and dimensions match provenance', () => {
  assert.deepEqual(assets.map(asset => asset.id), ids);
  const provenance = JSON.parse(readFileSync(new URL('../docs/development/QZ17_DOSSIER_ILLUSTRATIONS_20261202.json', import.meta.url)));
  for (const asset of assets) {
    const bytes = readFileSync(new URL('..' + asset.path, import.meta.url)), record = provenance.assets.find(a => a.id === asset.id);
    assert.ok(Object.isFrozen(asset) && Object.isFrozen(asset.alt));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(bytes.length, record.bytes); assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256);
    assert.equal(record.sourcePixelsChanged, false); assert.equal(record.verified1to1, false);
  }
});

test('default, partial and unillustrated acquisitions never expose assets or create an image', () => {
  const save = createDefaultSave(), d = dom();
  for (const id of [...ids, 'pda-email', 'cassius-orders', 'constructor', '__proto__', null]) {
    assert.equal(illustration(save, id), null); assert.equal(append(d.item, save, id), null);
  }
  save.archiveRelayArchivesV122.case = { id: 'qz18-last-relay', verdict: 'delayed-distress' };
  assert.equal(illustration(save, 'priority-1843'), null, 'the real Rook signature is required');
  save.storyCampaignV188.cinematicsSeen.push('cin-20-rook');
  assert.equal(illustration(save, 'priority-1843').id, 'priority-1843');
  assert.equal(illustration(save, { id: 'depot-cradles', held: true }), null);
  assert.equal(d.created.length, 1); assert.deepEqual(d.requests, []);
});

test('each real acquisition admits only its own illustration without altering dossier, outcomes or save bytes', () => {
  for (const id of ids) {
    const save = createDefaultSave(); acquire(save, id);
    const bytes = JSON.stringify(save), dossier = storyDossierV188(save), outcomes = finalChoiceOptionsV188(save);
    assert.equal(dossier.count, 1);
    for (const other of ids) assert.equal(Boolean(illustration(save, other)), other === id);
    for (const language of ['fr', 'en']) {
      const asset = illustration(save, id, language); assert.ok(Object.isFrozen(asset));
      assert.equal(asset.summary, 'Illustration'); assert.equal(asset.caption, language === 'en' ? 'Reconstruction' : 'Reconstitution');
      assert.ok(asset.alt.length > 50); assert.ok(asset.path.endsWith('/' + id + '.png'));
      const d = dom(); append(d.item, save, id, language); assert.deepEqual(d.requests, []);
    }
    assert.deepEqual(storyDossierV188(save), dossier); assert.deepEqual(finalChoiceOptionsV188(save), outcomes);
    assert.equal(JSON.stringify(save), bytes);
  }
});

test('owned native details request once on opening and insert the full image only after successful decoding', () => {
  const save = createDefaultSave(); acquire(save, 'depot-cradles');
  const d = dom(), details = append(d.item, save, 'depot-cradles');
  assert.equal(details.tag, 'details'); assert.equal(descendants(d.item, 'summary')[0].textContent, 'Illustration');
  assert.equal(descendants(d.item, 'img').length, 0); assert.deepEqual(d.requests, []);
  details.open = true; details.emit('toggle');
  assert.deepEqual(d.requests, ['/assets/story/qz17-v188/depot-cradles.png']); assert.equal(descendants(d.item, 'img').length, 0);
  const image = d.created.find(node => node.tag === 'img'); image.naturalWidth = 1536; image.naturalHeight = 1024; image.emit('load');
  assert.equal(descendants(d.item, 'img')[0], image); assert.equal(image.width, 1536); assert.equal(image.height, 1024);
  assert.equal(descendants(d.item, 'figcaption')[0].textContent, 'Reconstitution');
  details.open = false; details.emit('toggle'); details.open = true; details.emit('toggle'); assert.equal(d.requests.length, 1);
  assert.match(d.item.textContent, /^■ Acquired dossier text/);
});

test('a failed or wrong-sized image preserves the acquired text without a broken image, figure or reserved box', () => {
  for (const failure of ['error', 'wrong-size']) {
    const save = createDefaultSave(); acquire(save, 'bishop-directive');
    const d = dom(), details = append(d.item, save, 'bishop-directive', 'en'); details.open = true; details.emit('toggle');
    const image = d.created.find(node => node.tag === 'img'); image.naturalWidth = 1; image.naturalHeight = 1;
    image.emit(failure === 'error' ? 'error' : 'load');
    assert.equal(descendants(d.item, 'img').length, 0); assert.equal(descendants(d.item, 'figure').length, 0);
    assert.match(d.item.textContent, /^■ Acquired dossier text/); assert.match(d.item.textContent, /Illustration unavailable\./);
  }
});

test('revoking the acquisition before opening prevents a stale detail from loading an image', () => {
  const save = createDefaultSave(); acquire(save, 'depot-cradles'); const d = dom(), details = append(d.item, save, 'depot-cradles');
  save.galaxy.completedCampaignIds = []; details.open = true; details.emit('toggle');
  assert.deepEqual(d.requests, []); assert.equal(descendants(d.item, 'details').length, 0);
});

test('the actual command list appends illustrations after its unchanged acquired-piece text', () => {
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /appendStoryDossierIllustrationV188\(item, saveSystem\.data, piece\.id, en \? 'en' : 'fr'\)/);
  assert.match(app, /storyDossierV188\(saveSystem\.data, en \? 'en' : 'fr'\)/);
  assert.match(app, /piece\.held \? '■' : '□'/);
});
