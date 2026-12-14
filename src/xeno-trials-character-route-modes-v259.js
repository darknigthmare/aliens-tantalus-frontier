import { normalizeXenoTrialsModesProgressV258, resolveXenoTrialsActivityV258,
  settleXenoTrialsActivityV258 } from './xeno-trials-character-route-modes-v258.js';
import { XENO_TRIALS_CHARACTER_ROUTE_SERIES_V259 } from './xeno-trials-character-routes-v259.js';
import { extendRouteModes } from './xeno-trials-character-route-series.js';

export const {
  normalize: normalizeXenoTrialsModesProgressV259,
  resolve: resolveXenoTrialsActivityV259,
  settle: settleXenoTrialsActivityV259
} = extendRouteModes(XENO_TRIALS_CHARACTER_ROUTE_SERIES_V259, {
  normalize: normalizeXenoTrialsModesProgressV258,
  resolve: resolveXenoTrialsActivityV258,
  settle: settleXenoTrialsActivityV258
});
