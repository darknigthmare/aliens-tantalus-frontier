import { normalizeXenoTrialsModesProgressV254, resolveXenoTrialsActivityV254,
  settleXenoTrialsActivityV254 } from './xeno-trials-character-route-modes-v254.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V255 } from './xeno-trials-character-routes-v255.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV255,
  resolve: resolveXenoTrialsActivityV255,
  settle: settleXenoTrialsActivityV255
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V255, {
  normalize: normalizeXenoTrialsModesProgressV254,
  resolve: resolveXenoTrialsActivityV254,
  settle: settleXenoTrialsActivityV254
});
