import assert from 'node:assert/strict';
import { createXenoTrialsProgressV96, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105, getXenoTrialsBodyBoundsV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsOperationViewV188 } from '../src/xeno-trials-operations-v188.js';

export function begin(entry, playerId = 'reference-v195-robot-xeno-obsidian') {
  const ticket = beginXenoTrialsV96(createXenoTrialsProgressV96(),{ playerId,activityV119:{branch:'operations',id:entry.id} });
  assert.equal(ticket.applied,true,entry.id);
  return { ticket,match:createXenoTrialsMatchV96({ ...ticket.config,introSeconds:0,holdRoundTransition:true }) };
}
export function approach(match) {
  const [player,...enemies] = match.fighters, body = getXenoTrialsBodyBoundsV105(player);
  const target = enemies.sort((a,b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
  const orders = {};
  if (target) {
    const right = getXenoTrialsBodyBoundsV105(target).center >= body.center;
    const gap = getXenoTrialsBodyGapV105(player,target,right ? 1 : -1);
    if (gap > 12) orders[right ? 'right' : 'left'] = true;
    if (match.tick % 42 === 0 && gap < 130) orders.light = true;
    if (match.tick % 84 === 24 && gap < 150) orders.heavy = true;
    if (match.tick % 240 === 60 && gap < 170) orders.special = true;
  } else {
    const destination = getXenoTrialsOperationViewV188(match)?.target;
    if (destination) {
      if (Math.abs(body.center - destination.x) > Math.min(42,destination.radius / 2))
        orders[destination.x > body.center ? 'right' : 'left'] = true;
      orders.interact = true;
    }
  }
  return orders;
}
export function step(match, controls = approach(match)) {
  return stepXenoTrialsMatchV96(match,1 / 120,controls,null);
}
export function playUntil(match, ready, controls = approach) {
  const end = match.tick + match.config.roundSeconds * 120 + 120;
  while (!match.result && match.tick < end && !ready(match)) step(match,controls(match));
  assert.ok(ready(match), JSON.stringify([match.tick,match.result?.reason,match.operationV188]));
  return match;
}
