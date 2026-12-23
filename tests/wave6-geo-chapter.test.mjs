// Climate-and-oceans chapter 6 keeps the identities frozen in the wave plan and syllabus. Prerequisites may be added, never dropped.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import chapter from '../content/geo/ch06.js'; import syllabus from '../content/geo/syllabus.js';
const plan = JSON.parse(fs.readFileSync(new URL('../docs/wave-6-plan.json', import.meta.url))).chapters.find((c) => c.collection === 'geo' && c.chapter === 6);
const planned = syllabus.chapters.find((c) => c.n === 6);
test('GEO6 keeps every frozen identity and prerequisite', () => {
  assert.equal(chapter.title, plan.title); assert.equal(chapter.items.length, 7); assert.equal(plan.items.length, 7);
  chapter.items.forEach((item, i) => {
    for (const source of [plan.items[i], planned.items[i]]) {
      for (const key of ['num', 'kind', 'name']) assert.equal(item[key], source[key], `${item.num} ${key}`);
      for (const d of source.deps) assert.ok(item.deps.includes(d), `${item.num} needs ${d}`);
      for (const r of source.refs) assert.ok(item.refs.includes(r), `${item.num} cites ${r}`);
    }
    for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(item[k].length > 100, `${item.num} ${k}`);
    assert.equal(typeof item.viz, 'function'); assert.ok(Object.values(item.links).every((u) => u.startsWith('https://')));
  });
});
test('GEO6 corrects one planned sentence: Rossby crests move west relative to the flow, not always over the ground', () => {
  assert.match(plan.summary, /which always propagate westward and carry the weather systems/);
  assert.match(chapter.summary, /west relative to the flow/); assert.doesNotMatch(chapter.summary, /always propagate westward/);
});
