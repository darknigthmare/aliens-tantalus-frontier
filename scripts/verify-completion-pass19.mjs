import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { completion, metric, ledger, dashboard } from './completion-pass19.mjs';

test('Les taux utilisent une unité comparable et ne transforment pas les partiels en clôtures',()=>{
  const item={label:'Animation',unit:'poses',before:1,after:2,partial:1,total:3,scope:'Contrôle'};
  const compute=v=>metric('Test',{...item,...v},'registre');
  assert.deepEqual([compute().percent,compute().delta,compute().remaining,compute().open],[66.7,1,1,0]);
  assert.equal(compute({after:0}).delta,-1);
  for(const bad of [{after:4},{before:-1},{partial:2},{total:0},{before:1.2},{scope:''}])assert.throws(()=>compute(bad));
  const row={id:'a',status:'open'};
  assert.throws(()=>ledger([row,row]));
  assert.throws(()=>ledger([{...row,status:'absent'}]));
});

test('Les indicateurs ont une source et le bilan des deux versions de la Mer se recoupe',()=>{
  const report=completion();
  for (const r of report.rows) {
    assert.ok(existsSync(new URL('../'+r.source,import.meta.url)),r.source);
    assert.equal(r.after+r.partial+r.open,r.total);
    assert.equal(r.after-r.before,r.delta);
    assert.equal(r.open+r.partial,r.remaining);
  }
  const [all,...parts]=report.rows.filter(r=>r.domain==='La Mer des Chagrins');
  assert.equal(all.total,576);
  assert.equal(all.before,498);
  for(const k of ['before','total','after','partial','open','remaining'])assert.equal(parts.reduce((s,r)=>s+r[k],0),all[k]);
  const delta=report.seaTransitions.reduce((n,r)=>n+Number(r.after==='resolved-for-declared-scope')-Number(r.before==='resolved-for-declared-scope'),0);
  assert.equal(delta,all.delta);
  assert.equal(report.history.records,4350);
  assert.equal(Object.values(report.history.counts).flatMap(o=>Object.values(o)).reduce((a,b)=>a+b),4350);
  assert.equal(Object.values(report.trials.counts).reduce((a,b)=>a+b),report.trials.total);
  assert.equal(report.inventory.beforeCampaignScenes,53);
  assert.ok(!('globalPercent' in report));
});

test('Le tableau autonome garde les valeurs et protège les libellés des registres',()=>{
  const report=completion();
  report.rows[0].label='</script><img src=x>';
  const html=dashboard(report);
  assert.ok(html.includes('&lt;/script&gt;&lt;img src=x&gt;'));
  assert.ok(!html.includes('<img src=x>'));
  assert.equal((html.match(/data-domain=/g)||[]).length,report.rows.length);
  assert.ok(html.includes('data-rest="72" data-delta="6"'));
  assert.equal(report.rows.find(r=>r.label==='Tenues avec au moins un cycle PNG').after,25);
});
