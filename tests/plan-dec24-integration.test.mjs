import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ROOT, KINDS } from '../scripts/lib.mjs'; import { projectIdeas, selectFrozenIdeas, digest } from '../scripts/static-ideas.mjs';
import { step, stateAt } from './roster-steps.shared.mjs';
// A plan step adds collections with planned lessons. It adds no written lesson and changes none.
const name = 'plan-dec24', { addedIds, bindings, data } = step(name), before = stateAt(name), after = stateAt(name, { after: true });
const ACCEPTED = 'static-pages/accepted.json', now = (p) => JSON.parse(after.bytes(p)), was = (p) => JSON.parse(before.bytes(p));
const col = (tree) => Object.keys(tree).map((k) => k.match(/(?:^|\/)col\/([a-z0-9]+)\.json$/)?.[1]).filter(Boolean).sort();
const NO_SOURCE_YET = ['recm-2.6', 'recm-6.11', 'recm-11.2', 'manuf-1.9']; // named as open in docs/plan-expansion-notes.md
const later = JSON.parse(fs.readFileSync(`${ROOT}/docs/coverage/planned-collections.json`)).collections.map((c) => c.id);
const treeAfter = after.generated(), treeBefore = before.generated(), file = (tree, end) => JSON.parse(tree[Object.keys(tree).find((k) => k.endsWith(end))]);

test('the step adds 51 collections, no lesson, and leaves the reading roster as it was', async () => {
  const a = now(ACCEPTED), b = was(ACCEPTED), loaded = await after.load();
  assert.deepEqual(addedIds, []); assert.deepEqual(a.ids, b.ids); assert.deepEqual(a.aliases, b.aliases); assert.equal(a.snapshotDigest, b.snapshotDigest);
  assert.equal(digest(projectIdeas(loaded, a.ids, a.aliases)), a.snapshotDigest); assert.equal(selectFrozenIdeas(loaded, a).selected.length, a.ids.length);
  assert.equal(after.dataDigest(), a.dataDigest); assert.equal(before.dataDigest(), b.dataDigest); assert.notEqual(a.dataDigest, b.dataDigest);
  assert.equal(col(treeBefore).length, 85); assert.equal(data.added.length, 51); assert.deepEqual(col(treeAfter).filter((c) => !col(treeBefore).includes(c)), [...col(Object.fromEntries(data.added.map((k) => [k, 1])))]);
  for (const c of col(Object.fromEntries(data.added.map((k) => [k, 1])))) assert.ok(later.includes(c), c);
  assert.deepEqual(Object.keys(bindings).filter((p) => p.startsWith('content/')), ['content/fields.js'], 'no lesson file changes');
});
test('every earlier planned entry is unchanged, and no earlier collection gains or loses one', () => {
  const a = file(treeAfter, 'planned.json'), b = file(treeBefore, 'planned.json');
  const row = (p, r) => JSON.stringify([...r.slice(0, 2), p.kinds[r[2]], ...r.slice(3, 5), ...r.slice(7)]); // 5 and 6 are places on the map, which move when it grows
  for (const c of Object.keys(b.cols)) assert.deepEqual(a.cols[c].map((r) => row(a, r)), b.cols[c].map((r) => row(b, r)), c);
  assert.equal(Object.keys(a.cols).length - Object.keys(b.cols).length, 51);
});
test('each new inventory has 8 to 12 chapters, a field and area that exist, and entries a writer can start from', async () => {
  const fields = (await import(`${ROOT}/content/fields.js`)).default;
  for (const id of later) {
    const C = (await import(`${ROOT}/content/${id}/collection.js`)).default, S = (await import(`${ROOT}/content/${id}/syllabus.js`)).default;
    assert.ok(fields.find((f) => f.id === C.field)?.areas.some((x) => x.id === C.area), `${id}: ${C.field}/${C.area}`); assert.ok(C.source.refs.length >= 2, id);
    assert.ok(S.chapters.length >= 8 && S.chapters.length <= 12, `${id}: ${S.chapters.length} chapters`);
    for (const ch of S.chapters) {
      assert.ok(ch.summary.length > 60, `${id} ${ch.n}: summary`); assert.ok(ch.items.filter((i) => !i.alias).length >= 6, `${id} ${ch.n}: own entries`);
      for (const i of ch.items) { const w = `${id}-${i.num}`; assert.ok(i.name.length <= 90, w + ' name'); if (i.alias) continue; assert.ok(KINDS.includes(i.kind), w); assert.ok(i.pic.length > 40, w + ' pic'); assert.ok(i.refs?.length || i.paper || NO_SOURCE_YET.includes(w), w + ' refs'); }
    }
  }
});
test('no landmark paper is planned twice under one DOI in the new inventories', async () => {
  const seen = new Map();
  for (const id of later) for (const ch of (await import(`${ROOT}/content/${id}/syllabus.js`)).default.chapters) for (const i of ch.items) if (i.paper?.doi) { const d = i.paper.doi.toLowerCase(); assert.ok(!seen.has(d), `${id}-${i.num} and ${seen.get(d)}`); seen.set(d, `${id}-${i.num}`); }
  assert.ok(seen.size > 900);
});
