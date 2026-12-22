// Big History chapter 6 keeps the identities, prerequisites and paper data frozen in the wave plan and syllabus.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import chapter from '../content/bighist/ch06.js'; import syllabus from '../content/bighist/syllabus.js';
const plan = JSON.parse(fs.readFileSync(new URL('../docs/wave-6-plan.json', import.meta.url))).chapters.find((c) => c.collection === 'bighist' && c.chapter === 6);
const planned = syllabus.chapters.find((c) => c.n === 6);
test('BIGHIST6 keeps every frozen identity, dependency and paper record', () => {
  assert.equal(chapter.title, plan.title); assert.equal(chapter.summary, plan.summary); assert.equal(chapter.items.length, 11); assert.equal(plan.items.length, 11);
  chapter.items.forEach((item, i) => {
    for (const source of [plan.items[i], planned.items[i]]) for (const [key, value] of Object.entries(source)) if (!['id', 'refs', 'pic'].includes(key)) assert.deepEqual(item[key], value, `${item.num} ${key}`);
    for (const k of ['statement', 'idea', 'caption', 'scope']) assert.ok(item[k].length > 100, `${item.num} ${k}`);
    assert.equal(typeof item.viz, 'function'); assert.ok(item.refs.length); assert.ok(Object.values(item.links).every((u) => u.startsWith('https://')));
  });
});
test('BIGHIST6 flags only the paper whose text was not read, and says so to readers', () => {
  assert.deepEqual(chapter.items.filter((i) => i.verify).map((i) => i.num), ['6.10']);
  assert.match(chapter.items[9].scope, /not on reading its text/);
});
