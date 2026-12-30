import test from 'node:test';import assert from 'node:assert/strict';import {createRenderer} from '../src/spee/rendering/renderer.mjs';
test('missing renderer dependency rejected',()=>assert.throws(()=>createRenderer({},{})));
test('renderer module imports without Three or browser globals',()=>assert.equal(typeof createRenderer,'function'));
