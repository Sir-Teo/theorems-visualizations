// The reading roster grows chapter by chapter. Older proofs must keep seeing the repository exactly as it was at their own step.
// Each step has a fixture recording which bytes changed. Undoing the steps from the newest back rebuilds any earlier state,
// and every state on the way is checked against its recorded hash. To integrate a new chapter, add its fixture name to STEPS.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto';
import { ROOT, loadAll } from '../scripts/lib.mjs'; import { projectIdeas, digest } from '../scripts/static-ideas.mjs';
export const STEPS = ['wave6-bighist', 'wave6-geo', 'wave-fluid9', 'wave-ling7', 'wave-bighist7', 'wave-art7', 'wave-climate-corrections', 'wave-climate9', 'wave-climate7', 'wave-climate8-paper', 'wave-climate8', 'wave-geog9', 'wave-soc7', 'wave-behav8', 'wave-epi7-paper', 'wave-epi7-paper2', 'wave-tech8', 'wave-epi7', 'wave-geo7', 'wave-phil7', 'wave-psych7', 'wave-astro7', 'wave-geol7', 'wave-physio7', 'wave-aero7', 'wave-ling8', 'wave-ml7', 'wave-info4-kraft', 'wave-toc7', 'wave-em7', 'wave-sig7', 'wave-rel7', 'wave-macro7', 'wave-ml8', 'wave-stoch7', 'wave-solid7', 'wave-nt7', 'wave-ml9', 'wave-epi8', 'wave-comb7', 'wave-pde7', 'wave-psych8', 'wave-crypto7', 'wave-ctrl7', 'wave-cplx7', 'wave-popgen7', 'wave-ml10', 'wave-top7', 'wave-opt7', 'wave-robot7', 'wave-toc8', 'wave-dg7', 'wave-em8', 'wave-stoch8', 'wave-cg7', 'wave-mfd7', 'wave-info7', 'wave-pchem7', 'wave-mat7', 'wave-mathbio7', 'wave-ml11', 'wave-macro8', 'wave-art8', 'wave-polsci8', 'wave-geol8', 'wave-bioinf7', 'wave-energy7', 'plan-dec24', 'wave-soc8', 'wave-waves7', 'wave-nla7', 'wave-vcalc7', 'wave-qm10', 'wave-ecol7', 'wave-aero8', 'wave-fluid7', 'wave-geo8', 'wave-arch7', 'wave-demo7', 'wave-ling9', 'wave-deep8', 'wave-dist7', 'wave-anthro1', 'wave-educ1', 'wave-acct1', 'wave-agri1', 'wave-ethics1', 'wave-hist1', 'wave-sport1', 'wave-media1', 'wave-law1', 'wave-film1', 'wave-craft1', 'wave-org1', 'wave-lit1', 'wave-relig1', 'library-count'];
export const sha = (b) => createHash('sha256').update(b).digest('hex');
const loaded = new Map();
export const step = (name) => { assert.ok(STEPS.includes(name), 'known roster step: ' + name); if (!loaded.has(name)) loaded.set(name, JSON.parse(fs.readFileSync(`${ROOT}/tests/fixtures/${name}-transition.json`))); return loaded.get(name); };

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
/** A correction step changes finished lessons: `replacements` holds [now, before] passages of a source file, each found exactly once. */
export function undoText(text, replacements) {
  for (const [now, before] of replacements.toReversed()) { const at = text.indexOf(now); assert.ok(at >= 0 && text.indexOf(now, at + 1) < 0, 'passage found exactly once'); text = text.slice(0, at) + before + text.slice(at + now.length); }
  return text;
}
/** The same for loaded lessons: `corrected` maps an id to its changed fields as { field: { before, after: hash } }. */
export function undoLessons(items, corrected = {}) {
  for (const id of Object.keys(corrected)) assert.ok(items.some((i) => i.id === id), 'corrected lesson exists: ' + id);
  return items.map((i) => (Object.hasOwn(corrected, i.id) ? { ...i, ...Object.fromEntries(Object.entries(corrected[i.id]).map(([k, c]) => { assert.equal(sha(JSON.stringify(i[k])), c.after, `recorded ${k} of ${i.id}`); return [k, c.before]; })) } : i));
}
function original(name, bytes, row) {
  assert.equal(sha(bytes), row.after, 'recorded bytes after the step: ' + name);
  if (row.replacements) { const text = undoText(String(bytes), row.replacements); assert.equal(sha(text), row.before, 'exact bytes before the step: ' + name); return Buffer.from(text); }
  const text = JSON.stringify(undo(JSON.parse(bytes), row.edits), null, row.indent) + row.end;
  assert.equal(sha(text), row.before, 'exact bytes before the step: ' + name); return Buffer.from(text);
}
const hashes = (map) => sha(JSON.stringify(Object.fromEntries(Object.entries(map).map(([k, b]) => [k, sha(b)]))));
/** Generated data tree as path → bytes, with build timestamps removed, in the order the digest uses. */
export function generatedTree(dir = ROOT + '/data') {
  const files = {}; (function visit(pre) {
    for (const e of fs.readdirSync(path.join(dir, pre), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = pre ? pre + '/' + e.name : e.name; if (e.isDirectory()) { visit(p); continue; }
      let b = fs.readFileSync(path.join(dir, p)); if (['index.json', 'home.json'].includes(p)) { const x = JSON.parse(b); delete x.generated; b = Buffer.from(JSON.stringify(x)); } files[p] = b;
    }
  })(''); return files;
}
/** The repository as it was before (or, with after: true, just after) a roster step. */
export function stateAt(name, { after = false } = {}) {
  assert.ok(STEPS.includes(name), 'known roster step: ' + name);
  const undone = STEPS.slice(STEPS.indexOf(name) + (after ? 1 : 0)).map(step).toReversed(); // newest first
  const bytes = (file) => { const rel = path.relative(ROOT, path.resolve(ROOT, file)); return undone.reduce((b, t) => (Object.hasOwn(t.bindings, rel) ? original(rel, b, t.bindings[rel]) : b), fs.readFileSync(path.resolve(ROOT, file))); };
  const generated = (files = generatedTree()) => undone.reduce((now, t) => {
    assert.equal(hashes(now), t.data.after, 'complete generated tree after the step');
    const was = Object.fromEntries(Object.entries(now).filter(([k]) => !t.data.added?.includes(k)).map(([k, b]) => [k, t.data.files[k] ? original(k, b, t.data.files[k]) : b]));
    assert.equal(hashes(was), t.data.before, 'complete generated tree before the step'); return was;
  }, files);
  const load = async () => {
    const all = await loadAll(), data = { ...all, items: undone.reduce((items, t) => undoLessons(items, t.corrected), all.items) }, roster = JSON.parse(bytes('static-pages/accepted.json')), later = undone.flatMap((t) => t.addedIds), gone = new Set(later);
    assert.equal(digest(projectIdeas(data, roster.ids, roster.aliases)), roster.snapshotDigest, 'every lesson of this state is unchanged');
    assert.deepEqual(data.items.map((i) => i.id).sort(), [...roster.ids, ...later].sort());
    return { ...data, items: data.items.filter((i) => !gone.has(i.id)) };
  };
  return { bytes, generated, load, dataDigest: () => hashes(generated()) };
}
