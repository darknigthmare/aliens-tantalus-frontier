import {encodeLedger,decodeLedger,createLedger} from './entities.mjs';
export const KEY='alien.spee.entities.v1';
export function loadLedger(storage){const raw=storage.getItem(KEY);return raw===null?createLedger():decodeLedger(raw);}
// Single-writer synchronous adapter. Not a cross-tab atomic CAS.
export function saveLedger(storage,state,expectedRevision){const current=loadLedger(storage);if(current.revision!==expectedRevision||state.revision!==expectedRevision+1)throw Error('Revision conflict');storage.setItem(KEY,encodeLedger(state));return state;}
