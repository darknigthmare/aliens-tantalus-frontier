import { normalizeXenoTrialsModesProgressV255, resolveXenoTrialsActivityV255,
  settleXenoTrialsActivityV255 } from './xeno-trials-character-route-modes-v255.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V256 } from './xeno-trials-character-routes-v256.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV256,
  resolve: resolveXenoTrialsActivityV256,
  settle: settleXenoTrialsActivityV256
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V256, {
  normalize: normalizeXenoTrialsModesProgressV255,
  resolve: resolveXenoTrialsActivityV255,
  settle: settleXenoTrialsActivityV255
});
