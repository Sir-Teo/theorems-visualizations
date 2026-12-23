import test from 'node:test'; import assert from 'node:assert/strict';
import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { sha, step, stateAt } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings, corrected } = step('wave-epi7-paper'), before = stateAt('wave-epi7-paper'), after = stateAt('wave-epi7-paper', { after: true });
const ACCEPTED = 'static-pages/accepted.json', SOURCES = ['content/epi/ch07-papers.js'], IDS = ['epi-7.10'];

test('the correction adds no lesson and changes the recorded fields of one lesson only', async () => {
  const data = await after.load(), was = await before.load(), a = JSON.parse(after.bytes(ACCEPTED)), b = JSON.parse(before.bytes(ACCEPTED));
  assert.deepEqual(addedIds, []); assert.deepEqual(Object.keys(corrected).sort(), IDS); assert.deepEqual(a.ids, b.ids); assert.equal(a.ids.length, 8843); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(selectFrozenIdeas(data, a).selected.length, 8843); assert.equal(selectFrozenIdeas(was, b).selected.length, 8843); assert.equal(after.dataDigest(), a.dataDigest); assert.equal(before.dataDigest(), b.dataDigest);
  const one = (d, id) => digest(projectIdeas({ ...d, aliases: new Map() }, [id], [])); assert.deepEqual(a.ids.filter((id) => one(data, id) !== one(was, id)).sort(), IDS);
  const receipt = after.bytes(a.sourceReconciliation.evidencePath); assert.equal(sha(receipt), a.sourceReconciliation.evidenceSha256); assert.deepEqual(JSON.parse(receipt).changedRetainedItems.toSorted(), IDS); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
});
test('one lesson file differs, and the older proofs still see their old bytes', () => {
  assert.deepEqual(Object.keys(bindings).filter((p) => p.startsWith('content/')).sort(), SOURCES);
  for (const p of Object.keys(bindings).filter((p) => bindings[p].replacements)) { assert.equal(sha(after.bytes(p)), bindings[p].after); assert.equal(sha(before.bytes(p)), bindings[p].before); assert.notEqual(bindings[p].before, bindings[p].after); }
});
test('7.10 reports the dispute about the model and the reply', async () => {
  const i = (await after.load()).items.find((x) => x.id === 'epi-7.10');
  assert.doesNotMatch(i.idea, /itself is not disputed/); assert.match(i.idea, /The model is disputed/); assert.match(i.idea, /Ioannidis \(2007\) replied/); assert.equal(i.refs.length, 3);
});
