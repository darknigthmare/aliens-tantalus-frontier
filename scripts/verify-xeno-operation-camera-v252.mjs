import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createXenoTrialsCameraV119, getXenoTrialsVisualEnvelopeV119 } from '../src/xeno-trials-scale-v110.js';
import { measureXenoTrialsHudTopInsetV252 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_FLYERS_V251 as flyers } from '../src/xeno-trials-flight-v251.js';

test('without an inset the historical camera trace, sector rebase and reset remain byte-identical', () => {
  const fighters = [{id:'warrior',x:310,y:0,facing:1},{id:'runner',x:690,y:0,facing:-1}];
  const camera = createXenoTrialsCameraV119(fighters), trace = [camera.getState()];
  for (let tick = 0; tick < 30; tick++) {
    fighters[0].x += 2; fighters[1].y = tick * 8; trace.push(camera.update(fighters,1/120));
  }
  camera.rebase(-1800); fighters.forEach(fighter => { fighter.x -= 1800; }); trace.push(camera.update(fighters,0));
  camera.reset(); trace.push(camera.update(fighters,0));
  // Produced by the unmodified V251 camera on a2b3e25541a5a9af57d04689c4d8eede71288b43.
  assert.equal(createHash('sha256').update(JSON.stringify(trace)).digest('hex'),
    '22253a11e29125b5cef7e27c1b1efb2970569627b98b3036d186f53d3c140055');
});

test('the actual adjacent HUD rectangle maps CSS scaling into native canvas units', () => {
  for (const scale of [1,2]) {
    const rect = {left:20,top:50,width:1000*scale,height:560*scale,right:20+1000*scale,bottom:50+560*scale};
    const hud = {hidden:false,getBoundingClientRect:()=>({left:20,top:50,width:1000*scale,height:250*scale,
      right:20+1000*scale,bottom:50+250*scale})};
    const canvas = {getBoundingClientRect:()=>rect,parentElement:{querySelector:selector=>{
      assert.equal(selector,'[data-xt="combat-hud"]');return hud;
    }}};
    assert.equal(measureXenoTrialsHudTopInsetV252(canvas),250);
    hud.hidden = true; assert.equal(measureXenoTrialsHudTopInsetV252(canvas),0);
  }
  assert.equal(measureXenoTrialsHudTopInsetV252({}),0);
});

for (const id of flyers) test(`${id}: high native flight and two enemies fit below an expanding operation HUD`, () => {
  const match = createXenoTrialsMatchV96({playerId:id,introSeconds:0,
    activityV119:{branch:'operations',id:'xto252-bioforge-escape-king'}});
  let inset = 180;
  const camera = createXenoTrialsCameraV119(match.fighters,{width:1000,height:560},{topInset:()=>inset});
  for (let tick = 0; tick < 240; tick++) {
    stepXenoTrialsMatchV96(match,1/120,{jump:true},null);
    camera.update(match.fighters,1/120);
  }
  assert.equal(match.fighters.length,3,'Two native mission contacts have spawned.');
  const frozen = JSON.stringify(match);
  inset = 280;
  const view = camera.update(match.fighters,0);
  for (const fighter of match.fighters) {
    const envelope = getXenoTrialsVisualEnvelopeV119(fighter);
    assert.ok(view.floor-envelope.top*view.zoom >= inset+8-1e-7,'Crown and all motion poses stay below the visible HUD.');
    assert.ok(view.floor-envelope.bottom*view.zoom <= 560+1e-7);
    assert.ok(envelope.left*view.zoom+view.translateX >= 20-1e-7);
    assert.ok(envelope.right*view.zoom+view.translateX <= 980+1e-7);
  }
  assert.equal(JSON.stringify(match),frozen,'Framing never edits combat state or body geometry.');
});
