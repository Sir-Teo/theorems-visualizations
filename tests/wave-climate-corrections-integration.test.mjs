import test from 'node:test'; import assert from 'node:assert/strict';
import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { sha, step, stateAt, undoText, undoLessons } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings, corrected } = step('wave-climate-corrections'), before = stateAt('wave-climate-corrections'), after = stateAt('wave-climate-corrections', { after: true });
const ACCEPTED = 'static-pages/accepted.json', SOURCES = ['content/climate/ch02-c.js', 'content/climate/ch02-d.js', 'content/climate/ch07-papers.js'], IDS = ['climate-2.11', 'climate-2.16', 'climate-7.15'];

test('the correction adds no lesson and changes the recorded fields of three lessons only', async () => {
  const data = await after.load(), was = await before.load(), a = JSON.parse(after.bytes(ACCEPTED)), b = JSON.parse(before.bytes(ACCEPTED));
  assert.deepEqual(addedIds, []); assert.deepEqual(Object.keys(corrected).sort(), IDS); assert.deepEqual(a.ids, b.ids); assert.equal(a.ids.length, 8782); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(selectFrozenIdeas(data, a).selected.length, 8782); assert.equal(selectFrozenIdeas(was, b).selected.length, 8782); assert.equal(after.dataDigest(), a.dataDigest); assert.equal(before.dataDigest(), b.dataDigest);
  const one = (d, id) => digest(projectIdeas({ ...d, aliases: new Map() }, [id], [])); assert.deepEqual(a.ids.filter((id) => one(data, id) !== one(was, id)).sort(), IDS);
  const receipt = after.bytes(a.sourceReconciliation.evidencePath); assert.equal(sha(receipt), a.sourceReconciliation.evidenceSha256); assert.deepEqual(JSON.parse(receipt).changedRetainedItems.toSorted(), IDS); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
});
test('three lesson files differ, and the older proofs still see their old bytes', () => {
  assert.deepEqual(Object.keys(bindings).filter((p) => p.startsWith('content/')).sort(), SOURCES);
  for (const p of Object.keys(bindings).filter((p) => bindings[p].replacements)) { assert.equal(sha(after.bytes(p)), bindings[p].after); assert.equal(sha(before.bytes(p)), bindings[p].before); assert.notEqual(bindings[p].before, bindings[p].after); }
});
test('the clear-sky and the cloudy values of 1967 are named as such', async () => {
  const items = new Map((await after.load()).items.map((i) => [i.id, i])), m = items.get('climate-2.16');
  assert.match(m.scope, /2\.36 K and 1\.33 K with average cloudiness and 2\.92 K and 1\.36 K for a clear sky/); assert.doesNotMatch(m.statement + m.scope, /cloudless/); assert.match(items.get('climate-2.11').scope, /2\.92 K and 1\.36 K that Manabe & Wetherald found for a clear sky/);
});
test('an unrecorded edit cannot be undone silently', () => {
  assert.throws(() => undoText('one two two', [['two', 'three']])); assert.throws(() => undoText('one', [['two', 'three']])); assert.equal(undoText('a b c', [['b', 'x']]), 'a x c');
  const c = { 'x-1.1': { idea: { before: 'old', after: sha(JSON.stringify('new')) } } };
  assert.deepEqual(undoLessons([{ id: 'x-1.1', idea: 'new' }], c), [{ id: 'x-1.1', idea: 'old' }]); assert.throws(() => undoLessons([{ id: 'x-1.1', idea: 'other' }], c)); assert.throws(() => undoLessons([], c));
});
