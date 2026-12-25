import test from 'node:test'; import assert from 'node:assert/strict';
import { step, stateAt } from './roster-steps.shared.mjs';
// A correction step: the browser test of the reading library counts the collections from the roster instead of expecting 85. No lesson and no page changes.
const name = 'library-count', FILE = 'tests/static-ideas-ui.test.mjs', { addedIds, bindings, data } = step(name), before = stateAt(name), after = stateAt(name, { after: true });
const COUNT = "new Set(manifest.ids.map(id=>id.split('-')[0])).size";

test('only the two expected counts in the browser test change', () => {
  assert.deepEqual(addedIds, []); assert.deepEqual(Object.keys(bindings), [FILE]); assert.equal(data.before, data.after); assert.deepEqual(data.files, {});
  const now = String(after.bytes(FILE)), was = String(before.bytes(FILE));
  assert.equal(now.split(COUNT).length, 3); assert.equal(now.replaceAll(COUNT, '85'), was);
});
test('the count it uses is 85 before the first new collection and 99 at this step', () => {
  const size = (state) => new Set(JSON.parse(state.bytes('static-pages/accepted.json')).ids.map((id) => id.split('-')[0])).size;
  assert.equal(size(stateAt('wave-anthro1')), 85); assert.equal(size(after), 99);
});
test('the generated data are the same before and after the step', () => { assert.equal(before.dataDigest(), after.dataDigest()); assert.equal(after.dataDigest(), data.after); });
