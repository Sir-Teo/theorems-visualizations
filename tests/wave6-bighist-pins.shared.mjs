// Lets the earlier PHIL/TECH proofs keep reading the repository exactly as it was before Big History chapter 6 joined the reading roster.
// Every current file is checked against its recorded hash, then the recorded change is undone and the original bytes are checked too.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto';
import { ROOT, loadAll } from '../scripts/lib.mjs'; import { projectIdeas, digest } from '../scripts/static-ideas.mjs';
export const sha = (b) => createHash('sha256').update(b).digest('hex');
export const transition = JSON.parse(fs.readFileSync(ROOT + '/tests/fixtures/wave6-bighist-transition.json'));
export const { addedIds } = transition;

/** Undo recorded edits. Each either replaces one value or swaps a run of array elements or object entries. */
export function undo(value, edits) {
  const holder = { root: structuredClone(value) };
  for (const e of edits.toReversed()) {
    const at = ['root', ...e.path], key = at.pop(), parent = at.reduce((o, k) => o[k], holder), now = parent[key];
    if (e.kind === 'value') { assert.equal(sha(JSON.stringify(now)), e.after); parent[key] = e.before; }
    else {
      assert.equal(Array.isArray(now), e.kind === 'array'); const list = e.kind === 'array' ? now : Object.entries(now);
      const removed = list.splice(e.start, e.count, ...structuredClone(e.before)); assert.equal(sha(JSON.stringify(removed)), e.after);
      if (e.kind === 'object') parent[key] = Object.fromEntries(list);
    }
  }
  return holder.root;
}
function original(name, bytes, row) {
  assert.equal(sha(bytes), row.after, 'recorded current bytes: ' + name);
  const text = JSON.stringify(undo(JSON.parse(bytes), row.edits), null, row.indent) + row.end;
  assert.equal(sha(text), row.before, 'exact previous bytes: ' + name); return Buffer.from(text);
}
/** Bytes of a repository file before this integration. Files it did not touch are returned as they are. */
export function previousBytes(name) {
  const bytes = fs.readFileSync(path.resolve(ROOT, name)), rel = path.relative(ROOT, path.resolve(ROOT, name));
  return Object.hasOwn(transition.bindings, rel) ? original(rel, bytes, transition.bindings[rel]) : bytes;
}
/** The same for the whole generated data tree (path → bytes, build timestamps removed). */
export function previousGenerated(files) {
  const hashes = (map) => sha(JSON.stringify(Object.fromEntries(Object.entries(map).map(([k, b]) => [k, sha(b)]))));
  assert.equal(hashes(files), transition.data.after, 'complete current generated tree');
  const before = Object.fromEntries(Object.entries(files).map(([k, b]) => [k, transition.data.files[k] ? original(k, b, transition.data.files[k]) : b]));
  assert.equal(hashes(before), transition.data.before, 'complete previous generated tree'); return before;
}
export async function previousLoadAll() {
  const data = await loadAll(), was = JSON.parse(previousBytes('static-pages/accepted.json')), added = new Set(addedIds);
  assert.equal(digest(projectIdeas(data, was.ids, was.aliases)), was.snapshotDigest, 'every earlier lesson projection unchanged');
  assert.deepEqual(data.items.map((i) => i.id).sort(), [...was.ids, ...addedIds].sort());
  return { ...data, items: data.items.filter((i) => !added.has(i.id)) };
}
