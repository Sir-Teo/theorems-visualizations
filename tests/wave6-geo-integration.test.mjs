import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ROOT } from '../scripts/lib.mjs'; import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { journeyAuthorDigest } from '../scripts/check-journey-plans.mjs';
import { STEPS, sha, step, stateAt } from './roster-steps.shared.mjs';
const { sourceCommit, addedIds, bindings } = step('wave6-geo'), before = stateAt('wave6-geo'), after = stateAt('wave6-geo', { after: true });
const ACCEPTED = 'static-pages/accepted.json', now = (p) => JSON.parse(after.bytes(p)), was = (p) => JSON.parse(before.bytes(p)), omit = (o, keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const MAY_CHANGE = { [ACCEPTED]: ['acceptedCommit', 'snapshotDigest', 'dataDigest', 'ids', 'sourceReconciliation'], 'docs/journeys/targets.json': ['acceptedCommit', 'snapshotDigest'], 'docs/journeys/plans.json': ['authorVerification'], 'curriculum/introductory.json': ['legacySnapshot'], 'program/deeper-routes.json': ['legacySnapshot', 'introductorySha256'] };

test('the reading roster gains exactly the seven GEO6 lessons and keeps all 8,731 earlier projections', async () => {
  const data = await after.load(), a = now(ACCEPTED), b = was(ACCEPTED);
  assert.deepEqual(addedIds, Array.from({ length: 7 }, (_, i) => `geo-6.${i + 1}`)); assert.equal(b.ids.length, 8731);
  assert.deepEqual(a.ids, [...b.ids, ...addedIds].sort()); assert.equal(new Set(a.ids).size, 8738); assert.deepEqual(data.items.map((i) => i.id).sort(), a.ids);
  assert.equal(digest(projectIdeas(data, b.ids, b.aliases)), b.snapshotDigest); assert.equal(selectFrozenIdeas(data, a).selected.length, 8738);
  assert.equal(after.dataDigest(), a.dataDigest); assert.equal(a.acceptedCommit, sourceCommit);
  assert.equal(sha(after.bytes(a.sourceReconciliation.evidencePath)), a.sourceReconciliation.evidenceSha256); assert.ok(after.bytes(a.sourceReconciliation.verificationPath).length);
  assert.equal((await before.load()).items.length, 8731);
});
test('only snapshot metadata changes in the five files that name the roster', () => {
  assert.deepEqual(Object.keys(bindings).sort(), Object.keys(MAY_CHANGE).sort());
  for (const [p, keys] of Object.entries(MAY_CHANGE)) assert.deepEqual(omit(now(p), keys), omit(was(p), keys), p);
  const plans = now('docs/journeys/plans.json'), a = now(ACCEPTED), deeper = now('program/deeper-routes.json');
  assert.equal(plans.authorVerification.contentDigest, journeyAuthorDigest(plans, now('docs/journeys/sources.json'), now('docs/journeys/targets.json')));
  for (const s of [now('docs/journeys/targets.json').snapshotDigest, now('curriculum/introductory.json').legacySnapshot, deeper.legacySnapshot]) assert.equal(s, a.snapshotDigest);
  assert.equal(deeper.introductorySha256, sha(after.bytes('curriculum/introductory.json')));
});
test('every recorded step starts where the one before it ended, and the last matches the files on disk', async () => {
  const digests = STEPS.map((n) => step(n).data); digests.slice(1).forEach((d, i) => assert.equal(d.before, digests[i].after));
  const latest = JSON.parse(fs.readFileSync(ROOT + '/' + ACCEPTED)); assert.equal(digests.at(-1).after, latest.dataDigest); assert.equal(stateAt(STEPS.at(-1), { after: true }).dataDigest(), latest.dataDigest);
  assert.throws(() => stateAt('no-such-step'));
});
