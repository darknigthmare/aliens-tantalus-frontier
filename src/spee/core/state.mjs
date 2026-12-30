// SPEE Alien foundation: independent deterministic simulation.
export const SCHEMA = 'alien.spee/save-v1';
const transitions = Object.freeze({hangar:['transit'],transit:['orbit'],orbit:['surface','hangar'],surface:['extraction'],extraction:['orbit']});
const validId = x => typeof x === 'string' && /^[a-zA-Z0-9._:-]{1,128}$/.test(x);
export function createState(seed=426) {
  if (!Number.isSafeInteger(seed)) throw new TypeError('Invalid seed');
  return {schema:SCHEMA,seed,tick:0,revision:0,phase:'hangar',events:[]};
}
export function validate(s) {
  if (!s || s.schema!==SCHEMA || !Number.isSafeInteger(s.seed) || !Number.isSafeInteger(s.tick) || s.tick<0 || !Number.isSafeInteger(s.revision) || s.revision<0 || !Object.hasOwn(transitions,s.phase) || !Array.isArray(s.events) || s.events.length!==s.revision || !s.events.every(validId) || new Set(s.events).size!==s.events.length) throw new TypeError('Invalid SPEE state');
  return s;
}
export function apply(state, command) {
  validate(state);
  if (!command || !validId(command.id)) throw new TypeError('Invalid event ID');
  if (state.events.includes(command.id)) return state;
  if (command.expectedRevision!==state.revision) throw new Error('Revision conflict');
  if (!Number.isSafeInteger(command.ticks) || command.ticks<0 || !Number.isSafeInteger(state.tick+command.ticks)) throw new TypeError('Invalid tick');
  if (!transitions[state.phase].includes(command.phase)) throw new Error('Invalid transition');
  return validate({...state,phase:command.phase,tick:state.tick+command.ticks,revision:state.revision+1,events:[...state.events,command.id]});
}
export function encode(state) { return JSON.stringify(validate(state)); }
export function decode(text) { if(typeof text!=='string'||text.length>524288) throw new TypeError('Invalid save size'); return validate(JSON.parse(text)); }
