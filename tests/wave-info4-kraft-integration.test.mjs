import test from 'node:test'; import assert from 'node:assert/strict';
import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { sha, step, stateAt } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings, corrected } = step('wave-info4-kraft'), before = stateAt('wave-info4-kraft'), after = stateAt('wave-info4-kraft', { after: true });
const ACCEPTED = 'static-pages/accepted.json', SOURCES = ['content/info/ch04.js'], IDS = ['info-4.3'];

test('the correction adds no lesson and changes the recorded fields of one lesson only', async () => {
  const data = await after.load(), was = await before.load(), a = JSON.parse(after.bytes(ACCEPTED)), b = JSON.parse(before.bytes(ACCEPTED));
  assert.deepEqual(addedIds, []); assert.deepEqual(Object.keys(corrected).sort(), IDS); assert.deepEqual(a.ids, b.ids); assert.equal(a.ids.length, 8962); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(selectFrozenIdeas(data, a).selected.length, 8962); assert.equal(selectFrozenIdeas(was, b).selected.length, 8962); assert.equal(after.dataDigest(), a.dataDigest); assert.equal(before.dataDigest(), b.dataDigest);
  const one = (d, id) => digest(projectIdeas({ ...d, aliases: new Map() }, [id], [])); assert.deepEqual(a.ids.filter((id) => one(data, id) !== one(was, id)).sort(), IDS);
  const receipt = after.bytes(a.sourceReconciliation.evidencePath); assert.equal(sha(receipt), a.sourceReconciliation.evidenceSha256); assert.deepEqual(JSON.parse(receipt).changedRetainedItems.toSorted(), IDS); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
});
test('one lesson file differs, and the older proofs still see their old bytes', () => {
  assert.deepEqual(Object.keys(bindings).filter((p) => p.startsWith('content/')).sort(), SOURCES);
  for (const p of Object.keys(bindings).filter((p) => bindings[p].replacements)) { assert.equal(sha(after.bytes(p)), bindings[p].after); assert.equal(sha(before.bytes(p)), bindings[p].before); assert.notEqual(bindings[p].before, bindings[p].after); }
});
test('4.3 and ml-7.6 credit the converse to the same person', async () => {
  const items = (await after.load()).items, credit = (id) => items.find((x) => x.id === id).credit;
  for (const id of ['info-4.3', 'ml-7.6']) { assert.match(credit(id), /Kraft, 1949 .*Redheffer.*uniquely decodable codes: B\. McMillan, 1956/); assert.doesNotMatch(credit(id), /converse.*McMillan/); }
});
