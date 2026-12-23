import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ROOT, loadAll } from '../scripts/lib.mjs'; import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { generatedDataDigest } from '../scripts/build-static-ideas.mjs'; import { journeyAuthorDigest } from '../scripts/check-journey-plans.mjs';
import { sha, transition, addedIds, undo, previousBytes, previousLoadAll } from './wave6-bighist-pins.shared.mjs';
const bytes = (p) => fs.readFileSync(ROOT + '/' + p), now = (p) => JSON.parse(bytes(p)), was = (p) => JSON.parse(previousBytes(p));
const ACCEPTED = 'static-pages/accepted.json', omit = (o, keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const MAY_CHANGE = { [ACCEPTED]: ['acceptedCommit', 'snapshotDigest', 'dataDigest', 'ids', 'sourceReconciliation'], 'docs/journeys/targets.json': ['acceptedCommit', 'snapshotDigest'], 'docs/journeys/plans.json': ['authorVerification'], 'curriculum/introductory.json': ['legacySnapshot'], 'program/deeper-routes.json': ['legacySnapshot', 'introductorySha256'] };

test('the reading roster gains exactly the eleven BIGHIST6 lessons and keeps all 8,720 earlier projections', async () => {
  const data = await loadAll(), a = now(ACCEPTED), b = was(ACCEPTED);
  assert.deepEqual(addedIds, Array.from({ length: 11 }, (_, i) => `bighist-6.${i + 1}`)); assert.equal(b.ids.length, 8720);
  assert.deepEqual(a.ids, [...b.ids, ...addedIds].sort()); assert.equal(new Set(a.ids).size, 8731); assert.deepEqual(data.items.map((i) => i.id).sort(), a.ids);
  assert.equal(digest(projectIdeas(data, b.ids, b.aliases)), b.snapshotDigest); assert.equal(digest(projectIdeas(data, a.ids, a.aliases)), a.snapshotDigest);
  assert.equal(selectFrozenIdeas(data, a).selected.length, 8731); assert.equal(await generatedDataDigest(ROOT + '/data'), a.dataDigest);
  assert.equal(a.acceptedCommit, transition.sourceCommit); assert.equal(sha(bytes(a.sourceReconciliation.evidencePath)), a.sourceReconciliation.evidenceSha256); assert.ok(bytes(a.sourceReconciliation.verificationPath).length);
  assert.equal((await previousLoadAll()).items.length, 8720);
});
test('only snapshot metadata changes in the five files that name the roster', () => {
  assert.deepEqual(Object.keys(transition.bindings).sort(), Object.keys(MAY_CHANGE).sort());
  for (const [p, keys] of Object.entries(MAY_CHANGE)) assert.deepEqual(omit(now(p), keys), omit(was(p), keys), p);
  const plans = now('docs/journeys/plans.json'), a = now(ACCEPTED), deeper = now('program/deeper-routes.json');
  assert.equal(plans.authorVerification.contentDigest, journeyAuthorDigest(plans, now('docs/journeys/sources.json'), now('docs/journeys/targets.json')));
  for (const s of [now('docs/journeys/targets.json').snapshotDigest, now('curriculum/introductory.json').legacySnapshot, deeper.legacySnapshot]) assert.equal(s, a.snapshotDigest);
  assert.equal(deeper.introductorySha256, sha(bytes('curriculum/introductory.json')));
});
test('undoing a change refuses values that differ from the recorded ones', () => {
  const e = { path: ['a'], kind: 'array', start: 1, count: 1, before: [], after: sha('[2]') };
  assert.deepEqual(undo({ a: [1, 2, 3] }, [e]), { a: [1, 3] }); assert.throws(() => undo({ a: [1, 9, 3] }, [e]));
  assert.throws(() => undo({ a: 2 }, [{ path: ['a'], kind: 'value', before: 1, after: sha('3') }]));
});
