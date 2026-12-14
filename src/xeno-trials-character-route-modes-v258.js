import { normalizeXenoTrialsModesProgressV257, resolveXenoTrialsActivityV257,
  settleXenoTrialsActivityV257 } from './xeno-trials-character-route-modes-v257.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V258 } from './xeno-trials-character-routes-v258.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV258,
  resolve: resolveXenoTrialsActivityV258,
  settle: settleXenoTrialsActivityV258
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V258, {
  normalize: normalizeXenoTrialsModesProgressV257,
  resolve: resolveXenoTrialsActivityV257,
  settle: settleXenoTrialsActivityV257
});
