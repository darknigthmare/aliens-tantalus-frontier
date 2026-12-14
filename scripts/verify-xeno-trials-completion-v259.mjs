import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV259, renderCompletionV259 } from './xeno-trials-completion-v259.mjs';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes } from '../src/xeno-trials-character-routes-v259.js';

const report=completionV259();

test('Relay compares the two catalogs per fighter, without double counting legacy routes',()=>{
  assert.equal(report.comparison,258);
  assert.equal(report.revision,259);
  assert.deepEqual(report.breakdown.map(r=>r.routes),[130,41,13,4,12,2]);
  assert.equal(report.breakdown.filter(r=>r.coverage===100).length,6);
  assert.deepEqual(report.routes,{previous:126,total:202,chapters:808,newChapters:304,newStages:114,
    newOpponents:146,missing:0,coverage:100,previousCoverage:62.4});
  assert.equal(report.cast.filter(r=>r.route && !r.previous).length,76);
  assert.equal(report.painted.models,76);
  assert.equal(report.painted.completeSet,30);
  assert.deepEqual(report.horde,report.previousHorde);
});

test('First chapter gains and new physical stages are accounted for separately',()=>{
  assert.deepEqual([report.stage.previousAtStart,report.stage.atStart,report.stage.newInRoutes],[69,132,0]);
  assert.equal(report.arenas.filter(r=>r.newAtStart).length,63);
  assert.equal(report.arenas.reduce((n,r)=>n+r.chapters,0),808);
  for (const row of report.arenas) {
    const first=routes.find(r=>r.chapters[0].stageId===row.id);
    assert.equal(row.first.id,first.chapters[0].id);
    assert.equal(row.first.position,1);
  }
});

test('The report retains the original review, labels the seven changes and escapes player-facing titles',()=>{
  assert.deepEqual(report.bible.priorities.map(p=>p.touched),[2,3,0,2]);
  assert.equal(report.bible.requirements.length,66);
  const html=renderCompletionV259({...report,cast:[{...report.cast[0],label:'<test &>'}]});
  assert.match(html,/&lt;test &amp;&gt;/);
  assert.match(html,/V258 → V259/);
  assert.equal(html.match(/<b data-change>Ajout V259/g).length,63);
  assert.equal(html.match(/<details>/g).length,66);
  assert.match(html,/Nouvelles au chapitre 1/);
});
