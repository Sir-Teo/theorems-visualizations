// Models for HIST 1.8 to 1.10. Winter counts and the text of the Shiji: ch01c.data.shared.js. Paraphrases from Chinese are ours.
import { COUNTS, EVENT, KEEPERS, NOEARS, SHIJI, START } from './ch01c.data.shared.js';

export { EVENT, KEEPERS, SHIJI, START };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── 1.8 Winter counts ── */
export const YEARS = COUNTS.L.length, winter = (i) => `${START + i}–${String((START + i + 1) % 100).padStart(2, '0')}`;
const own = Array.from({ length: YEARS }, (_, i) => { const c = NOEARS[START + i]; if (!c) return { code: '', tag: '', kind: '', text: '' }; const [code, tag = ''] = c.split('~'); return { code, tag, kind: '', text: EVENT[code] }; });
export const BOOK = { ...COUNTS, N: own };
export const nameOf = (k) => KEEPERS.find((q) => q[0] === k)[1];
/** 2 the same event, 1 perhaps the same, 0 not the same (by our reading). */
export const relation = (a, b) => (!a || !b || !a.code || a.code !== b.code ? 0 : a.tag === b.tag ? 2 : 1);
/** Winter i of the first count is laid beside winter i + shift of the second. */
export function match(p, q, shift) { const a = BOOK[p], b = BOOK[q], out = []; for (let i = 0; i < YEARS; i++) { const j = i + shift; out.push(j < 0 || j >= YEARS ? null : relation(a[i], b[j])); } return out; }
export const tally = (p, q, shift) => { const m = match(p, q, shift); return { same: m.filter((x) => x === 2).length, perhaps: m.filter((x) => x === 1).length, pairs: m.filter((x, i) => x !== null && BOOK[p][i] && BOOK[q][i + shift]).length }; };
export const REACH = 4, profile = (p, q) => Array.from({ length: 2 * REACH + 1 }, (_, k) => ({ shift: k - REACH, ...tally(p, q, k - REACH) }));
/** The three winters of which Mallery writes that all the winter counts refer to the event. */
export const PINS = [[1823, 'the Ree villages'], [1825, 'the flood'], [1833, 'the stars']];
/** Entries whose match in the other count stands at a given distance, with the years. */
export const matchedAt = (p, q, shift) => match(p, q, shift).map((x, i) => (x ? START + i : 0)).filter(Boolean);
export const JUDGE = { FL: ['F', 'L'], LA: ['L', 'A'], AC: ['A', 'C'] };
export const KIND = { s: ['sky, flood, snow and ice', 'sky, flood, snow'], i: ['sickness, hunger, accidents', 'sickness, hunger'], t: ['traders, soldiers, goods', 'traders, soldiers'], k: ['raids, killings, persons', 'raids, persons'], b: ['buffalo and hunting', 'buffalo, hunting'], p: ['peace, ceremony, building', 'peace, ceremony'] };
/** How far an entry travelled: the best match in any count outside the keeper’s own group, at most `reach` winters away. */
export const GROUP = { F: 'FLS', L: 'FLS', S: 'FLS', A: 'ACN', C: 'ACN' };
export function spreadOf(base, reach = 1) {
  const others = 'FLSACN'.split('').filter((k) => !GROUP[base].includes(k)), rows = Object.keys(KIND).map((k) => ({ kind: k, cells: [] }));
  BOOK[base].forEach((e, i) => { if (!e) return; let best = 0; const by = []; for (const o of others) { let r = 0; for (let d = -reach; d <= reach; d++) r = Math.max(r, relation(e, BOOK[o][i + d])); if (r) by.push(o); best = Math.max(best, r); } rows.find((r) => r.kind === e.kind).cells.push({ i, best, by, text: e.text }); });
  rows.forEach((r) => { r.cells.sort((a, b) => b.best - a.best || a.i - b.i); r.n = r.cells.length; r.shared = r.cells.filter((c) => c.best).length; });
  return { rows, others };
}

/* ── 1.9 The feast at Hongmen ── */
export const han = (s) => (s.match(/[\u3400-\u9fff]/g) || []).length;
export const BOOKS = [['7', 'Xiang Yu'], ['8', 'Liu Bang'], ['55', 'Zhang Liang'], ['95', 'Fan Kuai']];
/** Scenes of chapter 7: opening words, short name, our paraphrase, then for chapters 8, 55 and 95: 2 told, 1 touched in passing, 0 not there; and the line of chapter 8. */
export const SCENES = [
  { from: '沛公左司馬曹無傷使人言', name: 'An informer', tell: 'Cao Wushang, an officer of Liu Bang, sends word: my lord wants to be king here and has kept the treasure. Xiang Yu rages and orders an attack at dawn.', at: { 8: 2, 55: 0, 95: 1 }, line: 1, note: 'Chapter 8 adds what the informer hoped for: a fief.' },
  { from: '當是時，項羽兵四十萬', name: 'Two armies', tell: 'Xiang Yu has 400,000 men at Hongmen, Liu Bang 100,000 at Bashang.', at: { 8: 2, 55: 0, 95: 0 }, line: 3, note: 'Chapter 8 has the same numbers and adds the boasts: “a million” and “200,000”.' },
  { from: '范增說項羽曰', name: 'Fan Zeng urges an attack', tell: 'Fan Zeng, the old adviser: he used to love wealth and women, now he touches nothing. He aims high. Strike at once.', at: { 8: 2, 55: 0, 95: 0 }, line: 2, note: 'Chapter 8 has the advice in six characters, without the speech.' },
  { from: '楚左尹項伯者', name: 'A ride by night', tell: 'Xiang Bo, an uncle of Xiang Yu, owes Zhang Liang his life. He rides over by night to fetch him away. Zhang Liang will not leave and tells Liu Bang.', at: { 8: 2, 55: 2, 95: 1 }, line: 4, note: 'Chapter 8 has the ride and its reason in one sentence.' },
  { from: '沛公奉巵酒為壽', name: 'A cup and a marriage', tell: 'Liu Bang offers Xiang Bo wine, agrees on a marriage between the families and swears that the pass was guarded only against robbers.', at: { 8: 0, 55: 2, 95: 0 }, line: 0, note: 'Chapter 8 says nothing of a cup or a marriage.' },
  { from: '於是項伯復夜去', name: 'Xiang Yu is talked round', tell: 'Xiang Bo rides back the same night and pleads. Xiang Yu agrees to receive Liu Bang well.', at: { 8: 2, 55: 1, 95: 0 }, line: 4, note: 'Chapter 8: he was won over by words, and stopped.' },
  { from: '沛公旦日從百餘騎', name: 'The apology', tell: 'At dawn Liu Bang comes to Hongmen with a hundred or so riders: we fought Qin together; small men have set us apart.', at: { 8: 2, 55: 1, 95: 2 }, line: 5, note: 'Chapter 8 has the riders and the apology, not the speech.' },
  { from: '項王曰：「此沛公左司馬', name: 'The informer is named', tell: 'Xiang Yu gives the name away: it was your own officer Cao Wushang who said it.', at: { 8: 2, 55: 0, 95: 0 }, line: 6, note: 'Both chapters give the reply in nearly the same words.' },
  { from: '項王即日因留', name: 'Who sits where', tell: 'Xiang Yu and Xiang Bo face east, Fan Zeng south, Liu Bang north, Zhang Liang west.', at: { 8: 0, 55: 0, 95: 0 }, line: 0, note: 'Only chapter 7 has the seats.' },
  { from: '范增數目項王', name: 'The jade ring, three times', tell: 'Fan Zeng looks at Xiang Yu and lifts a jade ring three times: act now. Xiang Yu is silent.', at: { 8: 0, 55: 0, 95: 0 }, line: 0, note: 'Only chapter 7 has the sign and the silence.' },
  { from: '范增起，出召項莊', name: 'The sword dance', tell: 'Xiang Zhuang is sent in to dance with a sword and kill the guest. Xiang Bo dances too and covers Liu Bang with his body.', at: { 8: 0, 55: 0, 95: 2 }, line: 0, note: 'Chapter 8 has no dance and no attempt to kill at table.' },
  { from: '於是張良至軍門', name: 'Fan Kuai breaks in', tell: 'Fan Kuai knocks the guards down with his shield, stands glaring, drinks the wine and eats raw pork off the shield.', at: { 8: 0, 55: 0, 95: 2 }, line: 0, note: 'Chapter 8 names Fan Kuai, but not what he did.' },
  { from: '樊噲曰：「臣死且不避', name: 'Fan Kuai’s speech', tell: 'You listen to gossip and would kill a man of merit: that is doomed Qin over again. Xiang Yu has no answer and says: sit.', at: { 8: 0, 55: 0, 95: 2 }, line: 0, note: 'Chapter 8 has no speech.' },
  { from: '坐須臾，沛公起如廁', name: 'Away by a side path', tell: 'Liu Bang leaves the table as if for the privy. He rides off alone, four men on foot beside him, by a path of 20 li instead of 40.', at: { 8: 0, 55: 0, 95: 2 }, line: 0, note: 'Chapter 8 has only the result: he got away and went home.' },
  { from: '沛公已去，閒至軍中', name: 'Gifts, and jade smashed', tell: 'Zhang Liang brings the gifts. Xiang Yu puts his jade beside him. Fan Zeng smashes his with a sword: we shall all be Liu Bang’s prisoners.', at: { 8: 0, 55: 0, 95: 1 }, line: 0, note: 'Chapter 8 has no gifts.' },
  { from: '沛公至軍，立誅', name: 'The informer dies', tell: 'Back in camp Liu Bang has Cao Wushang killed at once.', at: { 8: 2, 55: 0, 95: 0 }, line: 8, note: 'Both chapters end with this, in nearly the same words.' },
];
SCENES.forEach((s, i) => { const t = SHIJI[7], a = t.indexOf(s.from), b = i + 1 < SCENES.length ? t.indexOf(SCENES[i + 1].from) : t.length; if (a < 0 || b <= a) throw new Error(`scene ${i + 1}`); s.at = { 7: 2, ...s.at }; s.chars = han(t.slice(a, b)); });
/** Chapter 8, the whole passage in eight lines: opening words, our paraphrase; `only`: the words that chapter 7 does not have. */
export const EIGHT = [
  { from: '沛公左司馬曹無傷聞', tell: 'Cao Wushang heard that Xiang Yu was angry and meant to attack. He sent word that Liu Bang wanted to be king there and had all the treasure. He hoped for a fief.', only: 'He hoped for a fief.' },
  { from: '亞父勸項羽', tell: 'Fan Zeng urged Xiang Yu to strike. The men were feasted, for battle at dawn.' },
  { from: '是時項羽兵', tell: 'Xiang Yu had 400,000 men, called a million; Liu Bang 100,000, called 200,000. He was no match.', only: 'called a million|called 200,000.' },
  { from: '會項伯欲活張良', tell: 'Xiang Bo, wishing to save Zhang Liang, went to him by night, then won Xiang Yu over with words. Xiang Yu stopped.' },
  { from: '沛公從百餘騎', tell: 'With a hundred or so riders Liu Bang hurried to Hongmen and apologised.' },
  { from: '項羽曰：「此沛公', tell: 'Xiang Yu said: it was your officer Cao Wushang who said it.' },
  { from: '沛公以樊噲', tell: 'Thanks to Fan Kuai and Zhang Liang, Liu Bang got away and went home.', only: 'Thanks to Fan Kuai and Zhang Liang,' },
  { from: '歸，立誅', tell: 'Home again, he had Cao Wushang killed at once.' },
];
EIGHT.forEach((l, i) => { const t = SHIJI[8], a = t.indexOf(l.from), b = i + 1 < EIGHT.length ? t.indexOf(EIGHT[i + 1].from) : t.length; if (a < 0 || b <= a) throw new Error(`line ${i + 1}`); l.chars = han(t.slice(a, b)); });
export const LENGTH = Object.fromEntries(BOOKS.map(([k]) => [k, han(SHIJI[k])]));
export const PEOPLE = [['Fan Kuai', /噲/g], ['Zhang Liang', /張良|良(?!久)/g], ['Xiang Bo', /項伯/g], ['Fan Zeng', /范增|亞父/g], ['Xiang Zhuang', /莊/g], ['Cao Wushang', /曹無傷/g]];
export const NAMED = Object.fromEntries(BOOKS.map(([k]) => [k, PEOPLE.map(([, re]) => (SHIJI[k].match(re) || []).length)]));
/** What each chapter says of why Liu Bang got away. */
export const WHY = { 7: 'no sentence on it: the scenes speak', 8: '“because of Fan Kuai and Zhang Liang”', 55: '“told in the affairs of Xiang Yu”', 95: '“without Fan Kuai, nearly lost”' };
export function onTable(keys) { const best = SCENES.map((s) => Math.max(0, ...keys.map((k) => s.at[k]))); return { best, told: best.filter((x) => x === 2).length, touched: best.filter((x) => x === 1).length, lost: best.map((x, i) => (x ? 0 : i + 1)).filter(Boolean).map((i) => SCENES[i - 1].name) }; }

/** Four readings of the split, and six facts to weigh. For each pair: what the reading has to say about the fact. */
export const READINGS = [
  ['no need to tell it twice', 'The author sends the reader to the place where the story stands.'],
  ['to spare the founder at home', 'What does the founder no honour is moved out of the founder’s own chapter.'],
  ['each chapter follows its hero', 'A life shows what that person did; the same day looks different in each.'],
  ['the sources came that way', 'The author had a rich story from one side and a dry record from another.'],
];
export const FACTS = [
  { name: 'Chapter 55 breaks off: “told in the affairs of Xiang Yu”', short: '55 sends you on', say: ['It says so in the author’s own words, at least for chapter 55.', 'A pointer hides nothing: it leads the reader to the scene.', 'It stops where Zhang Liang’s own part of the night is over.', 'A pointer shows a plan, not only what lay to hand.'] },
  { name: 'Chapter 8 has no pointer to chapter 7', short: '8 has no pointer', say: ['Then the reader is not told that more exists.', 'The silence would be easy to overlook, as this reading expects.', 'Nothing to explain: a life need not point elsewhere.', 'A dry record copied as it was would have no pointer.'] },
  { name: 'Chapter 8 says that Liu Bang was “no match” and was saved by two others', short: '8 admits the danger', say: ['It keeps the result and drops the scene, as a summary does.', 'It must explain why the weakness is named here at all.', 'It must explain why the hero of the chapter is saved by others.', 'A short record can hold such a line.'] },
  { name: 'Chapter 95 tells the dance and the break-in again, in 273 characters', short: '95 tells it again', say: ['It must explain a scene told twice after all.', 'The flight is told again here, but not in the founder’s chapter.', 'Here Fan Kuai acts, and the chapter is about Fan Kuai.', 'The family’s story may stand behind both.'] },
  { name: 'In chapter 7 Liu Bang asks “what is to be done?” three times; in chapter 8 never', short: '“what is to be done?”', say: ['The words go with the scene that was left out.', 'A helpless founder is seen only away from home.', 'It must explain this much of Liu Bang in the life of Xiang Yu.', 'Lively talk is what a told story has and a record lacks.'] },
  { name: 'Sima Qian knew Taguang, a grandson of Fan Kuai, who told of those days', short: 'a grandson told him', say: ['It says where a story came from, not where it was put.', 'It has no bearing on what was moved, or why.', 'It explains Fan Kuai’s large part, in chapter 7 as well as 95.', 'It is a source on one side, named by the author.'] },
];
export const WHAT = /[為柰奈]?(?:為之柰何|為[將]?奈何)/g;
export const asks = (k) => (SHIJI[k].match(/柰何|奈何/g) || []).length;

/* ── 1.10 The historian’s rules ── */
/** Four entries of the 8th day of the 2nd month, 1404: name, chance of being known to a historian who is kept out of the hunt, and whether the king minds. */
export const DAY = [['fog', 1, 0], ['the State Council gives a banquet', 1, 0], ['deer sent to two former kings', 1, 0], ['the king falls and says: do not tell', null, 1]];
export const RULES = [
  { key: 'follow', label: 'the historian may follow the hunt', a: true },
  { key: 'read', label: 'the king may read the notes', a: false },
  { key: 'sign', label: 'the notes carry the writer’s name', a: false },
  { key: 'own', label: 'the king chooses who edits', a: false },
  { key: 'keep', label: 'the notes are kept after use', a: false },
];
/** All numbers invented. talk: chance that news of the hunt gets out by talk alone. */
export const TALK = 0.2, SEALED = 0.1, KEPT = 0.3, UNSIGNED = 0.4;
export const FREE = { follow: true, read: false, sign: false, own: false, keep: false };
export const TIGHT = { follow: false, read: true, sign: true, own: true, keep: true };
/** mind: how much the king minds, 0 to 1. Returns the three chances for something the king minds this much. */
export function gates(rule, mind, open = true) {
  const seen = open || rule.follow ? 1 : TALK, eyes = rule.read ? 1 : rule.keep ? KEPT : SEALED, risk = mind * eyes * (rule.sign ? 1 : UNSIGNED), dare = 1 - risk, stay = rule.own ? 1 - mind : 1;
  return { seen, dare, stay, risk, eyes, all: seen * dare * stay };
}
export const fall = (rule, mind) => gates(rule, mind, false);
/** What changing one rule at a time does to the chance that the fall reaches us. */
export const flips = (rule, mind) => RULES.map(({ key }) => fall({ ...rule, [key]: !rule[key] }, mind).all);
/** Chance that a king fell, when the record of the hunt is silent. q: chance of a fall; s: chance that a fall gets into the record. */
export const silence = (q, s) => (q * (1 - s) === 0 ? 0 : (q * (1 - s)) / (q * (1 - s) + 1 - q));
export const GATE = { seen: 'to be there and see', dare: 'to dare to write', stay: 'to keep the note whole' };
/** Dated cases from the records of Taejong and Sejong. gate: at which gate the source itself places the matter. */
export const CASES = [
  { on: '1401, 3rd month, 18th day', t: 1401.21, key: '臣以史官，不敢廢職', src: 'Taejong, year 1', tell: 'King Taejong hawks by the river. The historian Min In-saeng follows. Asked why, Min says: a historian dares not leave the duty undone. An officer adds: pray do not question it.', gate: ['seen'], why: 'The dispute is about being there at all.' },
  { on: '1401, 4th month, 29th day', t: 1401.33, key: '臣如不直，上有皇天', src: 'Taejong, year 1', tell: 'Min enters the private hall. The king: here I rest, stay out; you can hear me from outside, and should write straight. Min: if I am not upright, there is Heaven above.', gate: ['seen'], why: 'The king guards the room, and in the same breath asks for straight writing.' },
  { on: '1401, 7th month, 8th day', t: 1401.52, key: '自今史官毋得每日詣闕', src: 'Taejong, year 1', tell: 'Min is caught looking in through the door. Historians are now admitted on the six audience days of the month only. Three days later Min is banished.', gate: ['seen', 'dare'], why: 'Access is cut. The banishment, for bad manners, also shows others what zeal can cost.' },
  { on: '1404, 2nd month, 8th day', t: 1404.1, key: '勿令史官知之', src: 'Taejong, year 4', tell: 'The king rides to shoot a roe deer. The horse stumbles, the king falls, unhurt, looks round and says: do not let the historian know this.', gate: ['seen'], why: 'The order aims at the first gate: that the historian should not hear of it. How the news got out is not told.' },
  { on: '1404, 9th month, 16th day', t: 1404.71, key: '君擧必書', src: 'Taejong, year 4', tell: 'The record officers ask again to attend in the private halls. They quote an old rule: what the ruler does must be written. Refused.', gate: ['seen'], why: 'They say it themselves: outside, we cannot write even if we wish to.' },
  { on: '1431, 3rd month, 20th day', t: 1431.22, key: '史官亦疑君上之見，必不盡記其事', src: 'Sejong, year 13', tell: 'King Sejong wants to read the finished record of Taejong. Ministers: later kings would do the same and change it, and historians, fearing the king’s eye, would not write everything. Sejong agrees.', gate: ['dare', 'stay'], why: 'They name two dangers: changed records, and writers who hold back.' },
  { on: '1431, 6th month, 13th day', t: 1431.45, key: '未納史草者', src: 'Sejong, year 13', tell: 'Four officials never handed in their notes for the record of Taejong. The law asks 20 taels of silver and a ban from office for their sons. Each of the four is spared one of the two.', gate: ['stay'], why: 'A note that is never handed in is lost, whatever it said.' },
  { on: '1438, 3rd month, 2nd day', t: 1438.17, key: '莫不順旨全身', src: 'Sejong, year 20', tell: 'Sejong, who had read the record of the founder, asks for that of Taejong. Ministers: if rulers read, writers will please them to save themselves. Those who wrote it are still alive. Sejong does not read it.', gate: ['dare'], why: 'The argument is about what fear does to a writer.' },
  { on: '1438, 9th month, 25th day', t: 1438.73, key: '史草旣詳，則實錄亦宜改之', src: 'Sejong, year 20', tell: 'Sejong finds the older records thin on the bloody years 1398 and 1400. Ministers: if the first notes say more, the record should be changed; if not, not. The notes are looked up and are thin too.', gate: ['stay'], why: 'A finished record could be opened again. The entry does not say what was done in the end.' },
];
