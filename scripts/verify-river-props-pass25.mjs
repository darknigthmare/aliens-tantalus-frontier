import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const source = path => readFileSync(new URL('../'+path, import.meta.url));
const visual = 'dlc/fleuve-de-la-douleur/visual-v1/';
const require = createRequire(import.meta.url);
const data = require('../dlc/fleuve-de-la-douleur/src/river-of-pain/data.js');
const loader = require('../'+visual+'sprite-loader.js');
const manifest = JSON.parse(source(visual+'sprite-manifest.json'));
const bindings = new Map([
  ['briefing-set-1', 'prop-briefing-shelf'],
  ['briefing-detail-1', 'prop-briefing-case'],
  ...[0,2,5,7].map(index => ['armory-v09-'+index,'prop-storage-cabinet'])
]);
const placements = data.rooms.flatMap(room=>room.props.filter(p=>bindings.has(p.id)).map(prop=>({room,prop})));
const assets = manifest.assets.filter(a=>[...bindings.values()].includes(a.id));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

// Exercise the production registry and adapter with measured source dimensions.
// The browser suite separately decodes the full images and draws both rooms.
async function fixture() {
  const dimensions = new Map(assets.map(a=>{
    const png = source(visual+a.file);
    assert.equal(sha(png),a.sha256);
    return [a.file,[png.readUInt32BE(16),png.readUInt32BE(20)]];
  }));
  class Image {
    set src(url) {
      [this.naturalWidth,this.naturalHeight] = dimensions.get(new URL(url).pathname.slice(1));
      queueMicrotask(()=>this.onload());
    }
  }
  const registry = loader.createRegistry({...manifest,assets},{Image,baseURL:'https://example.test/'});
  await registry.settled;
  const calls = [];
  class Renderer {
    scale = 1.25;
    ctx = Object.fromEntries(['save','restore','scale','translate','drawImage'].map(method=>
      [method,(...args)=>calls.push([method,...args])]));
    project(x,z) { return {x:x*this.scale,y:(475+z*235.6)*this.scale}; }
    text(...args) { calls.push(['label',...args]); }
    prop(p) { calls.push(['native',p.id]); }
  }
  vm.runInNewContext(source(visual+'actors-props-png.js').toString(),{ROP_Renderer:Renderer,ROP_SPRITES:registry});
  return {renderer:new Renderer(),calls};
}

test('Le Fleuve affecte les trois dessins aux six décors sans collision et garde les légendes',async()=>{
  assert.equal(assets.length,3);
  assert.equal(placements.length,6);
  const {renderer,calls} = await fixture();
  for (const {room,prop} of placements) {
    const asset = assets.find(a=>a.id===bindings.get(prop.id));
    assert.deepEqual(asset.targetIds,[prop.kind]);
    assert.ok(!prop.footprint && !prop.collidable);
    const original = JSON.stringify(room);
    calls.length = 0;
    renderer.prop(prop,room,{});
    assert.equal(JSON.stringify(room),original);
    const images = calls.filter(c=>c[0]==='drawImage');
    assert.equal(images.length,1);
    assert.equal(images[0].length,6);
    const [,x,y] = calls.find(c=>c[0]==='translate');
    const [,sx,sy] = calls.find(c=>c[0]==='scale');
    const origin = renderer.project(prop.x,prop.z);
    const depth = .8 + prop.z*.28;
    const layout = loader.propLayouts[prop.kind];
    const [dx,dy] = loader.decorativeMounts[prop.id] || [0,0];
    assert.equal(sx,sy);
    assert.ok(Math.abs((x-origin.x)/renderer.scale-dx)<1e-6);
    assert.ok(Math.abs((y-origin.y)/renderer.scale-dy-layout.bottom*depth)<1e-6);
    if (prop.mount==='floor') assert.ok(Math.abs(y-origin.y)<renderer.scale*.5);
    assert.ok(asset.bounds.w*asset.height/asset.bounds.h*sx <= layout.width*depth*renderer.scale + 1e-6);
    assert.deepEqual(calls.filter(c=>c[0]==='label').map(c=>c[1]),
      room.id==='armory'?['DOTATION / 6']:[]);
  }
});

test('Un appel hors de la pièce ou une instance physique conserve le modèle natif',async()=>{
  const {renderer,calls} = await fixture();
  for (const {room,prop} of placements) {
    for (const [candidate,origin] of [
      [{...prop,id:'synthetic'},room],[{...prop,collidable:true},room],
      [{...prop,footprint:{w:20,d:.2}},room],[prop,data.rooms.find(r=>r.id!==room.id)]
    ]) {
      calls.length = 0;
      renderer.prop(candidate,origin,{});
      assert.deepEqual(calls,[['native',candidate.id]]);
    }
  }
});

test('Une erreur de canevas restitue le dessin natif, sans seconde légende',async()=>{
  for (const {room,prop} of placements) {
    const {renderer,calls} = await fixture();
    renderer.ctx.drawImage = ()=>{throw Error('Image unavailable');};
    renderer.prop(prop,room,{});
    assert.deepEqual(calls.slice(-2),[['restore'],['native',prop.id]]);
    calls.length = 0;
    renderer.prop(prop,room,{});
    assert.deepEqual(calls,[['native',prop.id]]);
  }
});

test('Le relevé Chromium couvre les six placements, les deux modes et les quatre formats avec repli',()=>{
  const review = JSON.parse(source('docs/development/RIVER_PROPS_PASS25_20261215.json'));
  assert.equal(review.reference,'6bf49e217a431994c44e5ae1771ba79a31555b0c');
  assert.equal(review.beforeSha256,'6bf5678e7cfa5ac3ef3cd3dfb19670ea682fea86960d084c22094e828c417b90');
  assert.equal(review.afterSha256,sha(source(visual+'JOUER.html')));
  assert.deepEqual(review.errors,[]);
  assert.deepEqual(review.coverage,{before:0,after:6,total:6});
  assert.equal(review.placements.length,6);
  assert.equal(review.views.length,48);
  const hashes = new Set();
  const screenshots = [];
  for (const {room,prop} of placements) {
    const asset = assets.find(a=>a.id===bindings.get(prop.id));
    assert.deepEqual(review.placements.find(p=>p.id===prop.id),
      {id:prop.id,room:room.id,assetId:asset.id,before:false,after:true});
    for (const mode of ['hybrid','classic']) {
      const saves = new Set();
      for (const [w,h] of [[1366,768],[390,844],[320,568],[844,390]]) {
        const row = review.views.find(r=>r.id===prop.id && r.mode===mode && r.width===w && r.height===h);
        assert.equal(row.room,room.id);
        assert.equal(row.calls,1);
        assert.equal(row.before,false);
        assert.deepEqual(row.images,[asset.id]);
        assert.deepEqual(row.labels,room.id==='armory'?['DOTATION / 6']:[]);
        assert.ok(row.plate && row.fallback && row.nativeRects>0 && row.sameSave && row.sameRoom);
        const [x,y,width,height] = row.bounds;
        assert.ok(x>=0 && y>=0 && width>0 && height>0 && x+width<=w+.001 && y+height<=h+.001);
        assert.equal(row.ratio,asset.bounds.w/asset.bounds.h);
        assert.ok(Math.abs(width/height-row.ratio)<.001);
        assert.equal(row.pixels,Math.floor(width)*Math.floor(height));
        // The empty shelf has open slats. The other two silhouettes are solid.
        const coverage = asset.id==='prop-briefing-shelf' ? .40 : .85;
        assert.ok(row.visible>row.pixels*coverage && row.visible<=row.pixels);
        const [dx,dy] = loader.decorativeMounts[prop.id] || [0,0];
        assert.equal(row.offset[0],dx);
        assert.ok(Math.abs(row.offset[1]-dy-loader.propLayouts[prop.kind].bottom*(.8+prop.z*.28))<.001);
        assert.match(row.save,/^[a-f0-9]{64}$/);
        saves.add(row.save);
      }
      assert.equal(saves.size,1);
      hashes.add([...saves][0]);
    }
  }
  assert.equal(hashes.size,12);
  for (const width of [1366,390]) for (const view of ['briefing','briefing-745','armory','armory-650','armory-1350','armory-1720']) {
    const hash = review.captures[view+'-'+width+'.png'];
    assert.match(hash,/^[a-f0-9]{64}$/);
    screenshots.push(hash);
  }
  assert.equal(Object.keys(review.captures).length,12);
  assert.equal(new Set(screenshots).size,12);
});
