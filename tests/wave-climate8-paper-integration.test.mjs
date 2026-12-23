import test from 'node:test'; import assert from 'node:assert/strict';
import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { sha, step, stateAt } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings, corrected } = step('wave-climate8-paper'), before = stateAt('wave-climate8-paper'), after = stateAt('wave-climate8-paper', { after: true });
const ACCEPTED = 'static-pages/accepted.json', SOURCES = ['content/climate/ch08-papers.js'], IDS = ['climate-8.13'];

test('the correction adds no lesson and changes the recorded fields of one lesson only', async () => {
  const data = await after.load(), was = await before.load(), a = JSON.parse(after.bytes(ACCEPTED)), b = JSON.parse(before.bytes(ACCEPTED));
  assert.deepEqual(addedIds, []); assert.deepEqual(Object.keys(corrected).sort(), IDS); assert.deepEqual(a.ids, b.ids); assert.equal(a.ids.length, 8805); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(selectFrozenIdeas(data, a).selected.length, 8805); assert.equal(selectFrozenIdeas(was, b).selected.length, 8805); assert.equal(after.dataDigest(), a.dataDigest); assert.equal(before.dataDigest(), b.dataDigest);
  const one = (d, id) => digest(projectIdeas({ ...d, aliases: new Map() }, [id], [])); assert.deepEqual(a.ids.filter((id) => one(data, id) !== one(was, id)).sort(), IDS);
  const receipt = after.bytes(a.sourceReconciliation.evidencePath); assert.equal(sha(receipt), a.sourceReconciliation.evidenceSha256); assert.deepEqual(JSON.parse(receipt).changedRetainedItems.toSorted(), IDS); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
});
test('one lesson file differs, and the older proofs still see their old bytes', () => {
  assert.deepEqual(Object.keys(bindings).filter((p) => p.startsWith('content/')).sort(), SOURCES);
  for (const p of Object.keys(bindings).filter((p) => bindings[p].replacements)) { assert.equal(sha(after.bytes(p)), bindings[p].after); assert.equal(sha(before.bytes(p)), bindings[p].before); assert.notEqual(bindings[p].before, bindings[p].after); }
});
test('8.13 points to the lessons it means', async () => {
  const all = new Map((await after.load()).items.map((i) => [i.id, i])), i = all.get('climate-8.13');
  assert.match(i.statement, /astronomical theory \(climate-8\.3, climate-8\.12\)/); assert.match(i.idea, /power spectra \(climate-8\.5\)/); assert.match(i.idea, /distribution of sunlight \(climate-8\.3\)/);
});
