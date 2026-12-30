import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,apply,encode,decode} from '../src/spee/core/state.mjs';
test('complete mission and save roundtrip',()=>{let s=createState(); for(const [i,phase] of ['transit','orbit','surface','extraction','orbit','hangar'].entries()) s=apply(s,{id:'event-'+i,expectedRevision:i,ticks:10,phase}); assert.equal(s.tick,60); assert.equal(s.phase,'hangar'); assert.deepEqual(decode(encode(s)),s);});
test('duplicate event is idempotent',()=>{const c={id:'a',expectedRevision:0,ticks:1,phase:'transit'};const s=apply(createState(),c);assert.equal(apply(s,c),s);});
test('invalid transition and revision rejected',()=>{const s=createState();assert.throws(()=>apply(s,{id:'a',expectedRevision:0,ticks:1,phase:'surface'}));assert.throws(()=>apply(s,{id:'b',expectedRevision:1,ticks:1,phase:'transit'}));assert.equal(s.revision,0);});
test('invalid save rejected',()=>{assert.throws(()=>decode('{}'));assert.throws(()=>decode(encode(createState()).replace('"tick":0','"tick":-1')));});
