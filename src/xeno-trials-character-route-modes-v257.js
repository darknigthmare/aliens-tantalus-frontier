import { normalizeXenoTrialsModesProgressV256, resolveXenoTrialsActivityV256,
  settleXenoTrialsActivityV256 } from './xeno-trials-character-route-modes-v256.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V257 } from './xeno-trials-character-routes-v257.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV257,
  resolve: resolveXenoTrialsActivityV257,
  settle: settleXenoTrialsActivityV257
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V257, {
  normalize: normalizeXenoTrialsModesProgressV256,
  resolve: resolveXenoTrialsActivityV256,
  settle: settleXenoTrialsActivityV256
});
