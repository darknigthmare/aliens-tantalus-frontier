import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV258, renderCompletionV258 } from './xeno-trials-completion-v258.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V258 as routes } from '../src/xeno-trials-character-routes-v258.js';
import { readXenoTrialsManifestV258 } from '../src/xeno-trials-manifest-ui-v258.js';

const data = completionV258();

test('V258 accounts for all dossiers without attributing new drawings or extra waves', () => {
  assert.deepEqual(data.routes, { previous:114, total:126, chapters:504, newChapters:48,
    newStages:48, newOpponents:48, missing:76, coverage:62.4, previousCoverage:56.4 });
  assert.deepEqual(data.breakdown.map(g=>[g.previous,g.routes,g.total]),
    [[54,54,130],[32,41,41],[10,13,13],[4,4,4],[12,12,12],[2,2,2]]);
  assert.equal(data.cast.filter(c=>c.route && !c.previous).length,12);
  assert.equal(data.cast.filter(c=>!c.route && c.family==='xenomorph').length,76);
  assert.equal(data.painted.drawings,652);
  assert.deepEqual(data.horde,data.previousHorde);
});

test('V258 cross-checks the arena guide with the actual fresh profile and each chapter', () => {
  assert.deepEqual(data.stage,{ total:132, profiled:132, additional:6, inRoutes:132, previous:123, newInRoutes:9, atStart:69 });
  const available = readXenoTrialsManifestV258({}).available;
  assert.deepEqual(new Set(available.map(a=>a.stage.id)),new Set(data.arenas.filter(a=>a.first.position===1).map(a=>a.id)));
  assert.equal(data.arenas.reduce((n,a)=>n+a.chapters,0),504);
  assert.equal(data.arenas.filter(a=>a.newInRoutes).length,9);
  for (const arena of data.arenas) {
    const { route, position, title, id } = arena.first;
    const chapter = routes.find(r=>r.id===route).chapters[position-1];
    assert.deepEqual([chapter.stageId,chapter.title,chapter.id],[arena.id,title,id]);
    assert.ok(!routes.some(r=>r.chapters.slice(0,position-1).some(c=>c.stageId===arena.id)));
    if (arena.newInRoutes) assert.match(id,/^xt258-.*-1$/);
  }
});

test('V258 labels changes independently from the historical review and escapes guide titles', () => {
  assert.deepEqual(data.bible.priorities.map(p=>p.touched),[2,3,0,2]);
  assert.equal(data.bible.touched,7);
  const html = renderCompletionV258(data);
  assert.match(html,/V257 → V258/);
  assert.match(html,/Manifeste · Avancement de Xeno Trials V258/);
  assert.equal(html.match(/<details>/g).length,66);
  assert.equal(html.match(/<b data-change>Ajout V258/g).length,9);
  const a = data.arenas[0];
  const escaped = renderCompletionV258({...data,arenas:[{...a,first:{...a.first,title:'<A & B>'}}]});
  assert.match(escaped,/&lt;A &amp; B&gt;/);
});
