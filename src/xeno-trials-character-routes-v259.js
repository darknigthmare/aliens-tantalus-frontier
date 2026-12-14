import { createRouteAuthor, indexRouteSeries } from './xeno-trials-character-route-series.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V258, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V258,
  getXenoTrialsCharacterRouteViewV258, resolveXenoTrialsCharacterRouteChapterV258 } from './xeno-trials-character-routes-v258.js';
import { relayA } from './xeno-trials-relay-a-v259.js';
import { relayB } from './xeno-trials-relay-b-v259.js';
import { relayC } from './xeno-trials-relay-c-v259.js';
import { relayD } from './xeno-trials-relay-d-v259.js';

export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V259 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V258;
const record = createRouteAuthor({
  revision:259, branch:XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V259, program:['RELAIS','RELAY'],
  acts:[
    ['I · Appel', 'I · Call', 'easy', 120],
    ['II · Écoute', 'II · Monitor', 'normal', 160],
    ['III · Recoupement', 'III · Cross-check', 'normal', 200],
    ['IV · Déposition', 'IV · Testimony', 'hard', 300]
  ]
});

function line(id, title, titleEn, conclusion, conclusionEn, write) {
  const files = Object.freeze(write(record));
  return Object.freeze({ id, title, titleEn, conclusion, conclusionEn, files });
}

export const XENO_TRIALS_RELAY_LINES_V259 = Object.freeze([
  line('a','Le standard','Switchboard',
    'Le standard a conservé les appels des huit passagers. Les deux sœurs joignent leurs voix au recours.',
    'The switchboard kept the eight passengers’ calls. The sisters attach their voices to the appeal.', relayA),
  line('b','La chambre froide','Cold store',
    'Les capsules diffusaient les pulsations des examens de départ. La médecin de garde fait rectifier le nombre de résidents.',
    'The pods replayed pulses from the departure exams. The duty doctor has the resident count corrected.', relayB),
  line('c','Les scellés','Cargo seals',
    'Les huit scellés couvraient des caisses de service vides. Le quai suspend les prélèvements sur les comptes des voyageurs.',
    'The eight seals belonged to empty service crates. The dock suspends the charges to the passengers’ accounts.', relayC),
  line('d','La contre-signature','Countersignature',
    'Le greffe isole les huit voix contestées et enregistre les dépositions. Le transfert des droits attend une nouvelle audience.',
    'The clerk sets aside the eight disputed votes and files the testimony. The transfer of rights awaits a new hearing.', relayD)
]);
export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V259 = Object.freeze(XENO_TRIALS_RELAY_LINES_V259.flatMap(line=>line.files));
export const XENO_TRIALS_CHARACTER_ROUTES_V259 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V258, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V259
]);
export const XENO_TRIALS_CHARACTER_ROUTE_SERIES_V259 = indexRouteSeries({
  branch:XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V259, key:'characterRoutesClearedV259',
  additions:XENO_TRIALS_NEW_CHARACTER_ROUTES_V259, previousView:getXenoTrialsCharacterRouteViewV258,
  previousChapter:resolveXenoTrialsCharacterRouteChapterV258
});
export const {
  clears:normalizeXenoTrialsCharacterRouteClearsV259,
  chapter:resolveXenoTrialsCharacterRouteChapterV259,
  view:getXenoTrialsCharacterRouteViewV259
} = XENO_TRIALS_CHARACTER_ROUTE_SERIES_V259;
