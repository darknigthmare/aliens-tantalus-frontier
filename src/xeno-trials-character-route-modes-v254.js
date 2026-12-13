import { normalizeXenoTrialsModesProgressV253, resolveXenoTrialsActivityV253,
  settleXenoTrialsActivityV253 } from './xeno-trials-character-route-modes-v253.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V254 } from './xeno-trials-character-routes-v254.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV254,
  resolve: resolveXenoTrialsActivityV254,
  settle: settleXenoTrialsActivityV254
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V254, {
  normalize: normalizeXenoTrialsModesProgressV253,
  resolve: resolveXenoTrialsActivityV253,
  settle: settleXenoTrialsActivityV253
});
