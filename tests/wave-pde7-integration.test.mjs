import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ROOT } from '../scripts/lib.mjs'; import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { journeyAuthorDigest } from '../scripts/check-journey-plans.mjs';
import { sha, step, stateAt } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings } = step('wave-pde7'), before = stateAt('wave-pde7'), after = stateAt('wave-pde7', { after: true });
const ACCEPTED = 'static-pages/accepted.json', now = (p) => JSON.parse(after.bytes(p)), was = (p) => JSON.parse(before.bytes(p)), omit = (o, keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const MAY_CHANGE = { [ACCEPTED]: ['acceptedCommit', 'snapshotDigest', 'dataDigest', 'ids', 'sourceReconciliation'], 'docs/journeys/targets.json': ['acceptedCommit', 'snapshotDigest'], 'docs/journeys/plans.json': ['authorVerification'], 'curriculum/introductory.json': ['legacySnapshot'], 'program/deeper-routes.json': ['legacySnapshot', 'introductorySha256'] };

test('the reading roster gains exactly the twelve PDE7 lessons and keeps all 9,115 earlier projections', async () => {
  const data = await after.load(), a = now(ACCEPTED), b = was(ACCEPTED);
  assert.deepEqual(addedIds, [1,2,3,4,5,6,7,8,9,10,11,12].map((n) => `pde-7.${n}`)); assert.equal(b.ids.length, 9115);
  assert.deepEqual(a.ids, [...b.ids, ...addedIds].sort()); assert.equal(new Set(a.ids).size, 9127); assert.deepEqual(data.items.map((i) => i.id).sort(), a.ids);
  assert.equal(digest(projectIdeas(data, b.ids, b.aliases)), b.snapshotDigest); assert.equal(selectFrozenIdeas(data, a).selected.length, 9127);
  assert.equal(after.dataDigest(), a.dataDigest); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(sha(after.bytes(a.sourceReconciliation.evidencePath)), a.sourceReconciliation.evidenceSha256); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
  assert.equal((await before.load()).items.length, 9115);
});
// The rule on data without an open licence was added to the author guide in the same step: one line, nothing else.
test('only snapshot metadata changes in the five files that name the roster, and one rule is added to the author guide', () => {
  assert.deepEqual(Object.keys(bindings).sort(), [...Object.keys(MAY_CHANGE), 'AUTHORING.md'].sort());
  const guide = String(after.bytes('AUTHORING.md')).split('\n'), rule = guide.filter((l) => l.startsWith('- Data without an open licence')); assert.equal(rule.length, 1);
  assert.equal(guide.filter((l) => l !== rule[0]).join('\n'), String(before.bytes('AUTHORING.md')));
  for (const [p, keys] of Object.entries(MAY_CHANGE)) assert.deepEqual(omit(now(p), keys), omit(was(p), keys), p);
  const plans = now('docs/journeys/plans.json'), a = now(ACCEPTED), deeper = now('program/deeper-routes.json');
  assert.equal(plans.authorVerification.contentDigest, journeyAuthorDigest(plans, now('docs/journeys/sources.json'), now('docs/journeys/targets.json')));
  for (const s of [now('docs/journeys/targets.json').snapshotDigest, now('curriculum/introductory.json').legacySnapshot, deeper.legacySnapshot]) assert.equal(s, a.snapshotDigest);
  assert.equal(deeper.introductorySha256, sha(after.bytes('curriculum/introductory.json')));
});
