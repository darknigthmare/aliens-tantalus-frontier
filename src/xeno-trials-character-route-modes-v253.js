import { normalizeXenoTrialsModesProgressV252, resolveXenoTrialsActivityV252,
  settleXenoTrialsActivityV252 } from './xeno-trials-character-route-modes-v252.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V253 } from './xeno-trials-character-routes-v253.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV253,
  resolve: resolveXenoTrialsActivityV253,
  settle: settleXenoTrialsActivityV253
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V253, {
  normalize: normalizeXenoTrialsModesProgressV252,
  resolve: resolveXenoTrialsActivityV252,
  settle: settleXenoTrialsActivityV252
});
