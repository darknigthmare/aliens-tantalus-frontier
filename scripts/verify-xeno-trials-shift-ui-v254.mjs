import test from 'node:test';
import assert from 'node:assert/strict';
import { terminal, tick } from './xeno-trials-character-route-test-host.mjs';
import { createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96 as start } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V254 as cases } from '../src/xeno-trials-character-routes-v254.js';
import { renderXenoTrialsShiftV254 as render } from '../src/xeno-trials-shift-ui-v254.js';
import { readXenoTrialsShiftV254 as board } from '../src/xeno-trials-shift-v254.js';

// The assignments fixture grants complete dossiers. Battles and results are
// native. The simulated terminal controls only the DOM and failing disk.
function setup(ready = true) {
  const profile = fresh();
  if (ready) {
    profile.unlocked.push(...cases.map(c => c.fighterId));
    profile.modesV119.characterRoutesClearedV254 = Object.fromEntries(cases.map(c => [c.id,c.chapters.map(e => e.id)]));
  }
  const { ui,el } = terminal(profile);
  ui.chooseBranchV119('character-routes');
  const panel = el('shift'), fields = new Map();
  for (const station of board(profile).stations) {
    const label = {};
    const options = station.partners.map(p => ({ value:p.id, dataset:{ opponent:p.opponentLabel } }));
    const card = { dataset:{ shiftId:station.id }, querySelector: q => q === '[data-shift-opponent]' ? label : field };
    const field = { options, label, value: options.at(-1)?.value, closest:() => card,
      get selectedOptions() { return options.filter(o => o.value === this.value); }, focus(){this.focused=true;} };
    fields.set(station.id,field);
  }
  panel.contains = () => true;
  panel.querySelector = q => fields.get(q.match(/data-shift-id="([a-z]+)"/)?.[1]);
  const press = (id,action) => ui.shiftActionV254({ dataset:{ shiftAction:action }, closest:fields.get(id).closest });
  ui.launch = async config => { ui.selectionStep = 'combat'; return Boolean(config); };
  return { ui,el,press,fields,profile };
}

test('opening a locked post selects the right borrowed fighter, and the shift is translated', async () => {
  const { profile, ui, press } = setup(false);
  const locked = render(profile);
  assert.equal(locked.match(/data-shift-action="follow"/g).length,4);
  assert.ok(!locked.includes('data-shift-reserve'));
  assert.match(render(profile,'en'), /Eight hours missing/);
  assert.equal(await press('gate','fight'),false);
  assert.equal(await press('gate','follow'),true);
  assert.equal(ui.characterRouteV232, board(profile).stations[0].lead);
});

test('the shift restores every reserve and opposing partner as well as focus after pause', async () => {
  const { ui,fields,press,el,profile } = setup();
  assert.equal(render(profile).match(/<option/g).length,16);
  assert.equal(await press('payroll','fight'),true);
  const issued = ui.recorderMatchV253.shift;
  for (const field of fields.values()) field.value = 'runner';
  assert.match(ui.routeReturnLabelV253(),/QUART DE NUIT/);
  assert.equal(ui.returnToCouncilV252(),true);
  assert.equal(el('shift').open,true);
  assert.equal(fields.get('payroll').focused,true);
  for (const [id,value] of issued.reserves) {
    const field = fields.get(id);
    assert.equal(field.value,value);
    assert.equal(field.label.textContent,field.selectedOptions[0].dataset.opponent);
  }
});

test('a real win survives one rejected write, refuses a different result and saves only the proof', async () => {
  const { ui,press,profile,el } = setup();
  assert.equal(await press('gate','fight'),true);
  const match = start(ui.recorderMatchV253.shift.config);
  for (let i = 0; i < 30000 && !match.result; i++) tick(match);
  assert.equal(match.result.winner,'player');
  let attempts = 0;
  const before = structuredClone(profile);
  ui.onCommit = next => {
    if (++attempts === 1) throw Error('quota');
    Object.assign(profile,next);
  };
  try {
    assert.equal(ui.finish(match.result),false);
    assert.equal(el('retry-save').hidden,false);
    assert.deepEqual(profile,before);
    assert.equal(ui.finish({ ...match.result }),false);
    assert.equal(ui.returnToCouncilV252(),false);
    const owner = ui.getOwnerIdV233;
    ui.getOwnerIdV233 = () => 'other';
    assert.equal(ui.finish(match.result),false);
    ui.getOwnerIdV233 = owner;
    assert.equal(ui.finish(match.result),true);
    assert.deepEqual(profile,{ ...before, shiftV254:['gate'] });
    assert.equal(ui.unsavedResult,null);
    assert.equal(el('retry-save').hidden,true);
    assert.equal(ui.finish(match.result),false);
    assert.equal(attempts,2);
  } finally { ui.cancelResultRetry(); }
});
