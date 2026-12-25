import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ROOT } from '../scripts/lib.mjs'; import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { journeyAuthorDigest } from '../scripts/check-journey-plans.mjs';
import { sha, step, stateAt } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings } = step('wave-relig1'), before = stateAt('wave-relig1'), after = stateAt('wave-relig1', { after: true });
const ACCEPTED = 'static-pages/accepted.json', now = (p) => JSON.parse(after.bytes(p)), was = (p) => JSON.parse(before.bytes(p)), omit = (o, keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const MAY_CHANGE = { [ACCEPTED]: ['acceptedCommit', 'snapshotDigest', 'dataDigest', 'ids', 'sourceReconciliation'], 'docs/journeys/targets.json': ['acceptedCommit', 'snapshotDigest'], 'docs/journeys/plans.json': ['authorVerification'], 'curriculum/introductory.json': ['legacySnapshot'], 'program/deeper-routes.json': ['legacySnapshot', 'introductorySha256'] };

test('the reading roster gains exactly the ten RELIG1 lessons and keeps all 9,731 earlier projections', async () => {
  const data = await after.load(), a = now(ACCEPTED), b = was(ACCEPTED);
  assert.deepEqual(addedIds, ['relig-1.1', 'relig-1.2', 'relig-1.3', 'relig-1.4', 'relig-1.5', 'relig-1.6', 'relig-1.7', 'relig-1.8', 'relig-1.9', 'relig-1.10']); assert.equal(b.ids.length, 9731);
  assert.deepEqual(a.ids, [...b.ids, ...addedIds].sort()); assert.equal(new Set(a.ids).size, 9741); assert.deepEqual(data.items.map((i) => i.id).sort(), a.ids);
  assert.equal(digest(projectIdeas(data, b.ids, b.aliases)), b.snapshotDigest); assert.equal(selectFrozenIdeas(data, a).selected.length, 9741);
  assert.equal(after.dataDigest(), a.dataDigest); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(sha(after.bytes(a.sourceReconciliation.evidencePath)), a.sourceReconciliation.evidenceSha256); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
  assert.equal((await before.load()).items.length, 9731);
});
test('only snapshot metadata changes in the five files that name the roster', () => {
  assert.deepEqual(Object.keys(bindings).sort(), Object.keys(MAY_CHANGE).sort());
  for (const [p, keys] of Object.entries(MAY_CHANGE)) assert.deepEqual(omit(now(p), keys), omit(was(p), keys), p);
  const plans = now('docs/journeys/plans.json'), a = now(ACCEPTED), deeper = now('program/deeper-routes.json');
  assert.equal(plans.authorVerification.contentDigest, journeyAuthorDigest(plans, now('docs/journeys/sources.json'), now('docs/journeys/targets.json')));
  for (const s of [now('docs/journeys/targets.json').snapshotDigest, now('curriculum/introductory.json').legacySnapshot, deeper.legacySnapshot]) assert.equal(s, a.snapshotDigest);
  assert.equal(deeper.introductorySha256, sha(after.bytes('curriculum/introductory.json')));
});
