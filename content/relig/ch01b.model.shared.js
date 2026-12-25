// Models for RELIG 1.5 (describing), 1.6 (comparison) and 1.7 (parallels). No drawing here.

/* ── 1.5: whose voice, what is said, which source ── */
/** voice: 'page' | 'all' (speaks for every member) | 'many' | 'doubt'; say: +1 affirms the belief, −1 denies it, 0 reports what anyone could check; source: true/false.
 *  side: +1 the page itself affirms, −1 the page itself doubts or denies, 0 neither. */
export function weigh({ voice, say, source }) {
  const attributed = voice === 'all' || voice === 'many', side = attributed ? 0 : voice === 'doubt' ? (say === 0 ? -1 : -say) : say, wrongMouth = attributed && say < 0, fence = attributed && say === 0;
  const member = side < 0 ? (say === 0 ? 'doubt' : 'denied') : wrongMouth ? 'mouth' : null, sceptic = side > 0 ? 'affirmed' : null;
  const historian = side ? (say === 0 ? 'doubt' : 'side') : wrongMouth ? 'mouth' : fence ? 'fence' : voice === 'all' ? 'all' : !source ? 'source' : null;
  return { side, member, sceptic, historian, accepts: [member, sceptic, historian].filter((x) => !x).length };
}
export const VOICES = ['page', 'all', 'many', 'doubt'];
/** A page of lines { group, belief: bool } with marks 0 plain, 1 “hold”, 2 “claim”, 3 “imagine”; counts per group. */
export function audit(lines, marks) {
  const groups = [...new Set(lines.map((l) => l.group))];
  const rows = groups.map((g) => { const at = (belief, f) => lines.filter((l, i) => l.group === g && l.belief === belief && f(marks[i])).length; return { group: g, plain: at(true, (m) => m === 0), held: at(true, (m) => m === 1), doubted: at(true, (m) => m >= 2), facts: at(false, (m) => m > 0) }; });
  const key = (r) => [r.plain, r.held, r.doubted, r.facts].join(), alike = rows.every((r) => key(r) === key(rows[0])), all = (k) => rows.reduce((s, r) => s + r[k], 0);
  return { rows, alike, plain: all('plain'), held: all('held'), doubted: all('doubted'), facts: all('facts') };
}
/** A word list used as a judge: samples { words: [..] }, on: Set of words, takes[i]: does the reader say that sample i takes a side? */
export function listTest(samples, on, takes) {
  const t = { hit: 0, miss: 0, false: 0, clear: 0 }; samples.forEach((s, i) => { const f = s.words.some((w) => on.has(w)); t[f ? (takes[i] ? 'hit' : 'false') : takes[i] ? 'miss' : 'clear']++; }); return { ...t, wrong: t.miss + t.false };
}
/** Fewest mistakes over every possible list made of the given words. */
export function bestList(samples, words, takes) {
  let best = Infinity; for (let m = 0; m < 1 << words.length; m++) best = Math.min(best, listTest(samples, new Set(words.filter((_, i) => (m >> i) & 1)), takes).wrong); return best;
}

/* ── 1.6: likeness under a question ── */
export const PAIRS = [[0, 1], [0, 2], [1, 2]];
/** rows: marks as arrays of 0/1, one entry per thing. Number of marks on which two things differ. */
export const apart = (rows, i, j) => rows.reduce((s, r) => s + (r[i] !== r[j] ? 1 : 0), 0);
export const distances = (rows) => PAIRS.map(([i, j]) => apart(rows, i, j));
/** Pairs with the smallest distance (their indices in PAIRS). */
export const nearest = (d) => { const m = Math.min(...d); return [0, 1, 2].filter((i) => d[i] === m); };
/** Every non-empty selection of the marks: how often each pair alone is nearest, and how often the first place is shared. */
export function tally(rows) {
  const out = [0, 0, 0, 0], k = rows.length, code = rows.map((r) => PAIRS.map(([i, j]) => (r[i] !== r[j] ? 1 : 0)));
  const go = (q, a, b, c, any) => { if (q === k) { if (!any) return; const m = Math.min(a, b, c), n = (a === m) + (b === m) + (c === m); out[n > 1 ? 3 : a === m ? 0 : b === m ? 1 : 2]++; return; } go(q + 1, a, b, c, any); const [x, y, z] = code[q]; go(q + 1, a + x, b + y, c + z, true); };
  go(0, 0, 0, 0, false); return out;
}
/** Triangle with the three distances as sides (counts of differing marks always allow one). */
export function triangle([a, b, c]) { // a = 0–1, b = 0–2, c = 1–2
  if (!a) return [[0, 0], [0, 0], [0, b]]; const x = (a * a + b * b - c * c) / (2 * a), y = Math.sqrt(Math.max(0, b * b - x * x)); return [[0, 0], [a, 0], [x, y]];
}
/** Thing i has property p when bit i of p is set: p = 0 … 2^n − 1 runs through every possible yes/no property of n things. */
export const has = (p, i) => (p >> i) & 1;
export function agreement(props, i, j) { let agree = 0, share = 0; for (const p of props) { if (has(p, i) === has(p, j)) agree++; if (has(p, i) && has(p, j)) share++; } return { agree, share }; }
export const everyPair = (n) => { const o = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o.push([i, j]); return o; };

/* ── 1.7: shared word runs ── */
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Words in lower case with their places in the text. */
export function words(text) { const w = [], at = []; for (const m of text.matchAll(/[a-z]+(?:’[a-z]+)?/gi)) { w.push(m[0].toLowerCase()); at.push([m.index, m.index + m[0].length]); } return { w, at, text }; }
/** Runs of n words that stand in both lists: one entry per different run, with all its places. */
export function sharedRuns(a, b, n) {
  const ids = new Map(), code = (w) => Int32Array.from(w, (x) => { let i = ids.get(x); if (i === undefined) ids.set(x, (i = ids.size)); return i; }); let A = code(a), B = code(b); const wa = A, wb = B, V = ids.size;
  for (let k = 2; k <= n; k++) { const m = new Map(), next = (P, w) => { const L = Math.max(0, w.length - k + 1), o = new Int32Array(L); for (let i = 0; i < L; i++) { const key = P[i] * V + w[i + k - 1]; let q = m.get(key); if (q === undefined) m.set(key, (q = m.size)); o[i] = q; } return o; }; A = next(A, wa); B = next(B, wb); }
  const inB = new Map(); B.forEach((q, j) => { const l = inB.get(q); if (l) l.push(j); else inB.set(q, [j]); });
  const found = new Map(); A.forEach((q, i) => { if (!inB.has(q)) return; const f = found.get(q); if (f) f.a.push(i); else found.set(q, { a: [i], b: inB.get(q), run: a.slice(i, i + n).join(' ') }); }); return [...found.values()];
}
export function shuffled(w, r) { const o = w.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
/** Chance text that keeps which word follows which: each next word is drawn from the followers of the last one in the book. */
export function followers(w, r) {
  const nx = new Map(); for (let i = 0; i + 1 < w.length; i++) { const l = nx.get(w[i]); if (l) l.push(w[i + 1]); else nx.set(w[i], [w[i + 1]]); }
  const o = [w[Math.floor(r() * w.length)]]; while (o.length < w.length) { const l = nx.get(o[o.length - 1]) ?? w; o.push(l[Math.floor(r() * l.length)]); } return o;
}
/** Statistics of a stored histogram [smallest value, [how often]]. */
export function spread([lo, c]) {
  const N = c.reduce((s, x) => s + x, 0), mean = c.reduce((s, x, i) => s + x * (lo + i), 0) / N, q = (p) => { let s = 0; for (let i = 0; i < c.length; i++) { s += c[i]; if (s >= p * N) return lo + i; } return lo + c.length - 1; }; return { N, mean, low: q(0.05), high: q(0.95), max: lo + c.length - 1, reach: (x) => c.reduce((s, y, i) => s + (lo + i >= x ? y : 0), 0) };
}
/** Three histories of two texts of L words that end with the same expected number of changed places.
 *  story 'ab': B copied from A; 'ba': A copied from B; 'c': both copied from a lost text. Every change puts in a new word. Returns, for each place, who changed it: bit 1 text A, bit 2 text B. */
export function history(L, change, story, r) { const d = 1 - Math.sqrt(1 - change), o = new Uint8Array(L); for (let i = 0; i < L; i++) o[i] = story === 'c' ? (r() < d ? 1 : 0) | (r() < d ? 2 : 0) : r() < change ? (story === 'ab' ? 2 : 1) : 0; return o; }
/** Runs of n places in a row where the two texts still agree. */
export function intact(o, n) { let k = 0, run = 0; for (const x of o) { run = x ? 0 : run + 1; if (run >= n) k++; } return k; }
/** Two lists of words laid side by side: the longest common order of words. Returns the pairs of places that match. */
export function sideBySide(a, b) {
  const m = a.length, n = b.length, w = n + 1, S = new Uint16Array((m + 1) * w), P = []; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) S[i * w + j] = a[i - 1] === b[j - 1] ? S[(i - 1) * w + j - 1] + 1 : Math.max(S[(i - 1) * w + j], S[i * w + j - 1]);
  for (let i = m, j = n; i && j; ) if (a[i - 1] === b[j - 1]) P.push([--i, --j]); else if (S[(i - 1) * w + j] >= S[i * w + j - 1]) i--; else j--; return P.reverse();
}
/** Places at which a run of n matching words starts: the same count as intact() for a history. */
export function runPlaces(P, n) { let k = 0, run = 0; P.forEach(([i, j], q) => { run = q && P[q - 1][0] === i - 1 && P[q - 1][1] === j - 1 ? run + 1 : 1; if (run >= n) k++; }); return k; }
export const expectedRuns = (L, change, n) => (L - n + 1) * (1 - change) ** n;

/* ── Tables of the lessons. Sentences are invented for this page unless a source is printed with them. ── */
export const SENTENCES = [
  { name: 'the Qur’an', all: 'Muslims hold that', many: 'Many Muslims hold that', doubt: 'It is merely claimed that', plus: 'Muhammad received the Qur’an from God', minus: 'Muhammad wrote the Qur’an himself', zero: 'the Qur’an says that it was sent down in the month of Ramadan', source: '(sura 2:185)' },
  { name: 'a shaman', all: 'Everyone in the tent says that', many: 'Several people in the tent say that', doubt: 'Supposedly,', plus: 'the shaman travels to the spirits', minus: 'the shaman only pretends to travel', zero: 'the shaman sings and says that the journey has begun', source: '(field notes of the first evening, invented)' },
  { name: 'Easter', all: 'Christians hold that', many: 'Many Christians hold that', doubt: 'Legend has it that', plus: 'Jesus rose from the dead', minus: 'the disciples only imagined that Jesus rose', zero: 'Paul’s letter to Corinth says that Christ “was raised on the third day”', source: '(1 Corinthians 15:4)' },
  { name: 'a life without gods', all: 'Secular people hold that', many: 'Many secular humanists hold that', doubt: 'Unbelievers like to think that', plus: 'this life is the only one we have', minus: 'people who expect no other life deceive themselves', zero: 'about 24.2% of the world’s people had no religious affiliation in 2020', source: '(interviews, invented)', sourceZero: '(estimate of the Pew Research Center, 2025)' },
];
export const NO_NAME = '(and names no source)', FLAGS = ['merely', 'supposedly', 'only', 'pretends', 'imagined', 'legend', 'deceive'];
export const SAYS = ['plus', 'zero', 'minus'], SIGN = { plus: 1, zero: 0, minus: -1 };
/** The sentence as parts: voice, content, source. */
export function wording(s, voice, say, source) {
  const parts = [voice === 'page' ? '' : s[voice], s[say], source ? (say === 'minus' ? NO_NAME : say === 'zero' && s.sourceZero ? s.sourceZero : s.source) : ''], i = parts[0] ? 0 : 1; parts[i] = parts[i][0].toUpperCase() + parts[i].slice(1); return parts;
}
export const flagged = (text) => text.toLowerCase().split(/[^a-zà-ž’]+/).filter((w) => FLAGS.includes(w));

export const LINES = [
  { group: 'Christianity', who: 'Christians', belief: false, say: 'a council met at Nicaea in 787' }, { group: 'Christianity', who: 'Christians', belief: true, say: 'Jesus rose from the dead' }, { group: 'Christianity', who: 'Christians', belief: true, say: 'God is one in three persons' },
  { group: 'Islam', who: 'Muslims', belief: false, say: 'the second sura names the month of Ramadan' }, { group: 'Islam', who: 'Muslims', belief: true, say: 'the Qur’an was sent down by God' }, { group: 'Islam', who: 'Muslims', belief: true, say: 'Muhammad is the last of the prophets' },
  { group: 'Buddhism', who: 'Buddhists', belief: false, say: 'an English Lotus Sūtra was printed in 1884' }, { group: 'Buddhism', who: 'Buddhists', belief: true, say: 'the Buddha woke to the truth' }, { group: 'Buddhism', who: 'Buddhists', belief: true, say: 'deeds bear fruit in later lives' },
  { group: 'Secular humanism', who: 'Secular humanists', belief: false, say: 'Pew estimated 1.9 billion people without affiliation in 2020' }, { group: 'Secular humanism', who: 'Secular humanists', belief: true, say: 'this life is the only one we have' }, { group: 'Secular humanism', who: 'Secular humanists', belief: true, say: 'the good needs no god behind it' },
];
export const MARK_WORDS = ['no mark', 'hold', 'claim', 'imagine'];

/** Samples for the word list; ours: our own judgement whether the sentence takes a side for or against a belief. */
export const SAMPLES = [
  { text: 'The cult of the saints had feasts.', words: ['cult'], ours: false }, { text: 'She left us and joined a cult.', words: ['cult'], ours: true },
  { text: 'In court the abbey claims a mill.', words: ['claims'], ours: false }, { text: 'One knows God, one claims to.', words: ['claims'], ours: true },
  { text: 'The hymn tells Demeter’s myth.', words: ['myth'], ours: false }, { text: 'Their flood is myth, ours is fact.', words: ['myth'], ours: true },
  { text: 'On stage he pretends to be king.', words: ['pretends'], ours: false }, { text: 'The shaman pretends to travel.', words: ['pretends'], ours: true },
  { text: 'They truly expected the end.', words: ['truly'], ours: false }, { text: 'There an angel truly spoke.', words: ['truly'], ours: true },
  { text: 'Their prayer is merely habit.', words: ['merely'], ours: true }, { text: 'God gave Muhammad the Qur’an.', words: [], ours: true },
];
export const LISTED = ['cult', 'claims', 'myth', 'pretends', 'truly', 'merely'];

/* 1.6. Things: Lent fast day (Latin Catholic law, 1966 and 1983), Ramadan (Qur’an 2:183–187), Jain upavās (one Jain site). 1 = the text read says so. */
export const THINGS = ['Lent', 'Ramadan', 'Jain fast'];
export const MARKS = [
  { q: 'given', name: 'less food by day', note: 'Some food, or all of it, is given up while it is light.', v: [1, 1, 1] },
  { q: 'given', name: 'no food by day', note: 'Lent: one full meal, and a little morning and evening.', v: [0, 1, 1] },
  { q: 'given', name: 'no food at night', note: 'Ramadan: eating is allowed until daybreak. Jain fast: until the next sunrise.', v: [0, 0, 1] },
  { q: 'given', name: 'no water by day', note: 'The Catholic rule speaks of food only. The Jain page knows both kinds of fast.', v: [0, 1, 0], dry: [0, 1, 1] },
  { q: 'given', name: 'no meat', note: 'Meaning now: the text names meat as given up.', v: [1, 0, 0], eaten: [1, 0, 1], noteEaten: 'Meaning now: no meat is eaten on that day, evening included.' },
  { q: 'given', name: 'no sex by day', note: 'The text names it (2:187); the other two texts do not speak of it here.', v: [0, 1, 0] },
  { q: 'when', name: 'a fixed date', note: 'Ash Wednesday and Good Friday; the month of Ramadan. The Jain page gives no date for this fast.', v: [1, 1, 0] },
  { q: 'when', name: 'many days in a row', note: 'Ramadan: a month of days. One upavās is one day; chains of them have names of their own.', v: [0, 1, 0] },
  { q: 'when', name: 'limits set by the sun', note: 'Daybreak and night; sunrise to sunrise. The Catholic rule counts plain days.', v: [0, 1, 1] },
  { q: 'whom', name: 'age limits', note: 'Catholic law: from the age of majority to the start of the 60th year.', v: [1, 0, 0] },
  { q: 'whom', name: 'the sick are named', note: 'Qur’an 2:184–185: the sick and travellers fast other days instead.', v: [0, 1, 0] },
  { q: 'whom', name: 'called binding', note: '“Binds” in the law, “prescribed” in Rodwell’s Qur’an; the Jain page lists it among austerities.', v: [1, 1, 0] },
  { q: 'whom', name: 'may be replaced', note: 'Other penance, if the bishops say so; other days, or feeding a poor person (this verse is disputed).', v: [1, 1, 0] },
];
export const QUESTIONS = { given: 'what is given up', when: 'when it is kept', whom: 'whom it binds', all: 'all 13 marks' };
export const marksOf = (dry, eaten) => MARKS.map((m) => (dry && m.dry) || (eaten && m.eaten) || m.v);
/** For three fasts each of the eight kinds of property has a real example (bit 1 Lent, 2 Ramadan, 4 Jain fast; the Jain fast with boiled water). */
export const EXAMPLES = ['only water is given up', 'meat is named', 'sex by day is named', 'the calendar fixes the date', 'no food at night', 'no meat that day, evening included', 'no food at all by day', 'some food is given up'];
/** Questions in three grains with the answers of each text; dry: the Jain fast without water. */
export const TOPICS = [
  { name: 'eating', q: ['Is eating limited?', 'Is there a meal between sunrise and sunset?', 'When may one eat?'], a: [['yes', 'yes', 'yes'], ['one is allowed', 'no', 'no'], ['one full meal a day, and a little morning and evening', 'from nightfall to daybreak', 'not before the next sunrise']] },
  { name: 'drinking', q: ['Is food or drink limited?', 'Does the text speak of drinking?', 'When may one drink water?'], a: [['yes', 'yes', 'yes'], ['no, only of food', 'yes', 'yes'], ['no limit is stated', 'only by night', 'only by day, and boiled']], dry: 'not at all until the next sunrise' },
  { name: 'meat', q: ['Is eating limited?', 'May meat be eaten on the evening of the fast day?', 'What does it say of meat?'], a: [['yes', 'yes', 'yes'], ['no', 'yes, after nightfall', 'no'], ['meat is forbidden, eggs and milk are not', 'nothing in this passage', 'nothing; all food is given up']] },
  { name: 'the day', q: ['Is there a set time?', 'Does the calendar fix the date?', 'How long?'], a: [['yes', 'yes', 'yes'], ['yes', 'yes', 'no date is given'], ['two single days: Ash Wednesday and Good Friday', 'the days of one month', 'one day, from sunrise to sunrise']] },
  { name: 'the people', q: ['Is it part of a religious life?', 'Does the text call it binding?', 'Whom does the text excuse?'], a: [['yes', 'yes', 'yes'], ['yes', 'yes', 'not on this page'], ['people under age, and from the 60th year', 'the sick and travellers, who fast later', 'it does not say']] },
];
/** Which answers are the same at each grain (class number per thing). */
export const classes = (t, g) => { const a = t.a[g].map((x) => x.replace(/^yes, after nightfall$/, 'yes')); return a.map((x) => a.indexOf(x)); };
