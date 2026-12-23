// Models for LING 7.5 (cartouches) and 7.7 (Maya signs and dates). No drawing here.

/* ── 7.5: signs, rings and names ── */
/** Signs in the rings, in reading order. Keys are Gardiner codes; 'M17M17' is the double reed, which Champollion counted as one element. The two feminine signs that end Cleopatra's ring are left out of the test, as Champollion left them out. */
export const RINGS = {
  ptolemy: ['Q3', 'X1', 'V4', 'E23', 'Aa15', 'M17M17', 'S29'],
  cleopatra: ['N29', 'E23', 'M17', 'V4', 'Q3', 'G1', 'D46', 'D21', 'G1'],
  alexander: ['G1', 'E23', 'V31', 'S29', 'M17', 'N35', 'D46', 'D21', 'O34'],
  sextus: ['S29', 'N29', 'S29', 'X1', 'O34'],
  africanus: ['G1', 'Q3', 'E23', 'N29', 'G1', 'N35', 'O34'],
  ramesses: ['N5', 'F31', 'O34', 'O34'],
  thutmose: ['G26', 'F31', 'S29'],
};
export const PICTURE = { Q3: 'square', X1: 'half-disc', V4: 'knot', E23: 'lion', Aa15: 'bent line', M17M17: 'two reeds', S29: 'folded cloth', N29: 'triangle', M17: 'reed', G1: 'bird', D46: 'hand', D21: 'mouth', V31: 'basket', N35: 'water', O34: 'bolt', N5: 'sun', F31: 'fox skins', G26: 'ibis' };
const VOWELS = ['A', 'E', 'I', 'O', 'U', 'AI'], CLASS = { D: 'T', TH: 'T', PH: 'P', KH: 'K', G: 'K' };
export const isVowel = (l) => VOWELS.includes(l);
/** What counts as "the same sound" in the test: vowels are matched loosely, and so are pairs such as T and D. */
export const soundClass = (l) => (isVowel(l) ? 'vowel' : CLASS[l] ?? l);
/** Greek forms of the names, letter by letter (AI is one sound, a doubled letter is written once, X = K + S). */
export const NAMES = [
  ['Ptolemaios', 'P T O L E M AI O S'], ['Kleopatra', 'K L E O P A T R A'], ['Alexandros', 'A L E K S A N D R O S'], ['Berenike', 'B E R E N I K E'],
  ['Arsinoe', 'A R S I N O E'], ['Philippos', 'PH I L I P O S'], ['Antigonos', 'A N T I G O N O S'], ['Demetrios', 'D E M E T R I O S'],
].map(([name, s]) => ({ name, letters: s.split(' ') }));
export const ROMAN = [['Sextos', 'S E K S T O S'], ['Aphrikanos', 'A PH R I K A N O S']].map(([name, s]) => ({ name, letters: s.split(' ') }));
/** Every way to give the signs of a ring the letters of a name in order: each consonant must be written, vowels may be left out. */
export function alignments(signs, letters) {
  const out = [], drop = letters.length - signs.length; if (drop < 0) return out;
  const go = (i, left, got) => { if (i === letters.length) { if (!left) out.push(got); return; } go(i + 1, left, [...got, letters[i]]); if (left && isVowel(letters[i])) go(i + 1, left - 1, got); };
  go(0, drop, []); return out;
}
/** The double reed is the reed written twice, so in the test it must agree with the reed. */
const same = (s) => (s === 'M17M17' ? 'M17' : s);
const tally = (pairs) => { const seen = new Map(); for (const [t, l] of pairs) { const s = same(t); if (!seen.has(s)) seen.set(s, new Map()); const m = seen.get(s), c = soundClass(l); if (!m.has(c)) m.set(c, new Set()); m.get(c).add(l); } return seen; };
/** Signs that would have to stand for two different sounds. */
export const clashes = (pairs) => [...tally(pairs)].filter(([, m]) => m.size > 1).map(([s]) => s);
const vowelSlack = (pairs) => [...tally(pairs)].reduce((n, [, m]) => n + [...m.values()].reduce((k, x) => k + x.size - 1, 0), 0);
/** Give ring 1 and ring 2 the two names in the way that causes the fewest contradictions. null: a name cannot fit its ring at all. */
export function comparePair(a, b, one = RINGS.ptolemy, two = RINGS.cleopatra) {
  let best = null; for (const p of alignments(one, a.letters)) for (const q of alignments(two, b.letters)) { const pairs = [...one.map((s, i) => [s, p[i]]), ...two.map((s, i) => [s, q[i]])], bad = clashes(pairs), cost = bad.length + 0.01 * vowelSlack(pairs); if (!best || cost < best.cost) best = { cost, bad, first: p, second: q, pairs }; }
  return best;
}
/** The sound classes and letters that a set of pairs gives to each sign. */
export const valuesOf = (pairs) => { const o = {}; for (const [s, l] of pairs) (o[same(s)] ??= []).includes(l) || o[same(s)].push(l); return o; };
/** Try a name on a new ring, with values already known: how many signs contradict them, and which values are new. */
export function tryRing(signs, name, known) {
  let best = null; for (const q of alignments(signs, name.letters)) { const pairs = signs.map((s, i) => [s, q[i]]), inside = clashes(pairs), bad = [...new Set([...inside, ...pairs.filter(([s, l]) => known[s] && !known[s].some((k) => soundClass(k) === soundClass(l))).map(([s]) => s)])], slack = pairs.filter(([s, l]) => known[s] && !known[s].includes(l)).length; const cost = bad.length + 0.01 * slack; if (!best || cost < best.cost) best = { cost, bad, letters: q, fresh: [...new Set(signs.filter((s) => !known[s]))] }; }
  return best;
}

/* ── 7.5: older kings. Names as Greek authors give them, without the Greek ending (Cheops, genitive Cheopos, has the stem Cheop-); consonants only, th = t, ph = p, ch = k. ── */
export const KINGS = [['Ramesses', 'RMS'], ['Tuthmosis', 'TTMS'], ['Amenophis', 'MNP'], ['Sethos', 'ST'], ['Psammetichos', 'PSMTK'], ['Nechao', 'NK'], ['Apries', 'PR'], ['Amasis', 'MS'], ['Menes', 'MN'], ['Cheops', 'KP'], ['Mykerinos', 'MKRN']];
const squeeze = (s) => s.replace(/(.)\1+/g, '$1');
/** Kings whose consonants match the ring. first: the consonants of the word for the picture ('R' for Re, 'TT' for Thoth), or null to try every single letter (and a vowel). */
export function kingsFor(first, middle, signs) {
  const tail = middle + 'S'.repeat(signs.length - 2), heads = first === null ? ['', ...'BKLMNPRST'] : [first];
  return KINGS.filter(([, c]) => heads.some((h) => squeeze(h + tail) === squeeze(c))).map(([n]) => n);
}

/* ── 7.5: signs against words ── */
export const GLYPHS_LEFT = 1419, SHAPES = 166, HIS_WORDS = 18 * 27;
/** Surviving Greek words from line `from` (1 to 54) to the end. */
export const wordsFrom = (lines, from) => lines.slice(from - 1).reduce((a, b) => a + b, 0);

/* ── 7.7: Landa's examples ── */
/** Spoken syllables → signs: one sign for each syllable, and one more for a consonant that closes it (its own vowel is silent). Items are [sign drawing, sound]. */
const DRAWN = { ka: 'k' };
export const spell = (syllables) => syllables.flatMap((s) => { const [, open, close] = s.match(/^([^aeiou]*[aeiou])([^aeiou]*)$/); return [open, close].filter(Boolean).map((x) => [DRAWN[x] ?? x, x]); });
/** What the 1864 printing shows for three examples, and what three ideas predict. Each item is [sign drawing, sound]. */
export const DICTATION = {
  le: { word: 'le', gloss: 'snare', print: [['e', 'e'], ['l', 'L'], ['e', 'e'], ['le', 'Lé']],
    letter: [['l', 'l'], ['e', 'e']], names: [['e', 'e'], ['l', 'le'], ['e', 'e'], ['le', 'le']], spoken: ['le'], said: '“ele, e: le”' },
  ha: { word: 'ha', gloss: 'water', print: [['av', 'a'], ['hv', 'h'], ['ha', 'ha']],
    letter: [['hv', 'h'], ['av', 'a']], names: [['av', 'a'], ['hv', 'che'], ['av', 'a'], ['ha', 'ha']], spoken: ['ha'], said: '“hache, a: ha”' },
  kati: { word: 'ma in kati', gloss: 'I do not want', print: [['ma', 'ma'], ['i', 'i'], ['n', 'n'], ['k', 'ka'], ['ti', 'ti']],
    letter: [['m', 'm'], ['a1', 'a'], ['i', 'i'], ['n', 'n'], ['k', 'k'], ['a1', 'a'], ['t', 't'], ['i', 'i']],
    names: [['e', 'e'], ['m', 'me'], ['a1', 'a'], ['i', 'i'], ['e', 'e'], ['n', 'ne'], ['k', 'ka'], ['a1', 'a'], ['t', 'te'], ['i', 'i'], ['ma', 'ma'], ['i', 'i'], ['n', 'n'], ['k', 'ka'], ['ti', 'ti']],
    spoken: ['ma', 'in', 'ka', 'ti'], said: '“eme, a, i, ene, ka, a, te, i: ma in kati”' },
};
for (const d of Object.values(DICTATION)) d.syllable = spell(d.spoken);
/** Fewest signs to add, drop or change to turn list a into list b; also which items of each were kept. */
export function edits(a, b) {
  const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i && j ? 0 : i + j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const inA = new Set(), inB = new Set(); let i = a.length, j = b.length;
  while (i && j) { if (a[i - 1] === b[j - 1] && D[i][j] === D[i - 1][j - 1]) { inA.add(--i); inB.add(--j); } else if (D[i][j] === D[i - 1][j - 1] + 1) { i--; j--; } else if (D[i][j] === D[i - 1][j] + 1) i--; else j--; }
  return { count: D[a.length][b.length], inA, inB };
}

/* ── 7.7: syllable signs in the codices ── */
export const CONSONANTS = ['b', 'ch', 'ch’', 'h', 'j', 'k', 'k’', 'l', 'm', 'n', 'p', 'p’', 's', 't', 't’', 'tz', 'tz’', 'w', 'x', 'y'], VOWEL5 = ['a', 'e', 'i', 'o', 'u'];
/** Sign → [consonant, vowel] as Knorozov read it, in modern spelling. */
export const READ = { ku: ['k', 'u'], tzu: ['tz', 'u'], lu: ['l', 'u'], 'k’u': ['k’', 'u'], chi: ['ch', 'i'] };
/** Codex words written with these signs, the animal in the picture, and its Yucatec name (long vowels not marked). */
export const WORDS = [
  { signs: ['k’u', 'k’u'], animal: 'quetzal', name: 'k’uk’', where: 'Dresden 16c' }, { signs: ['k’u', 'chi'], animal: 'vulture', name: 'k’uch', where: 'Dresden 13c' },
  { signs: ['tzu', 'lu'], animal: 'dog', name: 'tzul', where: 'Dresden 13c' }, { signs: ['ku', 'tzu'], animal: 'turkey', name: 'kutz', where: 'Madrid 91a' },
];
/** Two signs write consonant + vowel + consonant; the last vowel is silent. */
export const readWord = (signs, values) => values[signs[0]].join('') + values[signs[1]][0];
/** For one sign, every value: how many of the pictures with that sign are named correctly, the other signs being kept. */
export const valueGrid = (sign) => { const uses = WORDS.filter((w) => w.signs.includes(sign)); return { uses, cells: CONSONANTS.map((c) => VOWEL5.map((v) => uses.filter((w) => readWord(w.signs, { ...READ, [sign]: [c, v] }) === w.name).length)) }; };

/* ── 7.7: what a silent vowel may say ── */
/** Spellings from Table 19 of Kettunen & Helmke (2025): spelling, reading, meaning, last full vowel, silent vowel. */
export const SPELL = [['la-ka', 'lak', 'plate'], ['ba-ki', 'baak', 'captive'], ['ba-tz’u', 'ba’tz’', 'howler monkey'], ['te-me', 'tem', 'throne'], ['ke-ji', 'keej', 'deer'], ['ne-na', 'ne’hn', 'mirror'], ['wi-tzi', 'witz', 'mountain'], ['chi-ku', 'chi’k', 'coati'], ['yi-tz’i-na', 'yihtz’iin', 'younger brother'], ['yo-po', 'yop', 'leaf'], ['xo-ki', 'xook', 'shark'], ['o-la', 'o’hl', 'heart'], ['k’u-hu', 'k’uh', 'god'], ['mu-chi', 'muuch', 'toad'], ['bu-la', 'bu’ul', 'bean']]
  .map(([spelling, word, gloss]) => { const v = spelling.split('-').slice(-2).map((s) => s.match(/[aeiou]/)[0]); return { spelling, word, gloss, v1: v[0], v2: v[1] }; });
/** Kind of vowel in the reading: long (written double), glottal (with ’ right after the vowel) or short. */
export const vowelKind = (w, v) => { const m = w.match(new RegExp(`${v}(${v}|’)?[^aeiou]*$`)) ?? w.match(new RegExp(`${v}’${v}`)); return w.includes(v + v) ? 'long' : new RegExp(`${v}’(?!$)`).test(w) ? 'glottal' : m ? 'short' : 'short'; };
/** What three rules say for a first vowel v1 and silent vowel v2; null = the rule is silent. */
export const HARMONY = {
  echo: (a, b) => (a === b ? 'short' : null),
  houston: (a, b) => (a === b ? 'short' : 'not short'),
  lacadena: (a, b) => (a === b ? 'short' : b === 'i' || (a === 'i' && b === 'a') ? 'long' : ('eou'.includes(a) && b === 'a') || ('ai'.includes(a) && b === 'u') ? 'glottal' : null),
};
export const agrees = (said, kind) => said === kind || (said === 'not short' && kind !== 'short');

/* ── 7.7: the calendar ── */
const DAYS = 'Imix Ik’ Ak’bal K’an Chikchan Kimi Manik’ Lamat Muluk Ok Chuwen Eb Ben Ix Men Kib Kaban Etz’nab Kawak Ajaw'.split(' '), MONTHS = 'Pop Wo Sip Sotz’ Sek Xul Yaxk’in Mol Ch’en Yax Sak Keh Mak K’ank’in Muwan Pax K’ayab Kumk’u Wayeb'.split(' ');
export const PLACES = [144000, 7200, 360, 20, 1], YEAR = 365.25;
export const dayNumber = (lc) => (typeof lc === 'string' ? lc.split('.').map(Number) : lc).reduce((s, d, i) => s + d * PLACES[i], 0);
export const longCount = (n) => PLACES.map((p, i) => Math.floor((i ? n % PLACES[i - 1] : n) / p));
export const calendarRound = (n) => { const h = (n + 348) % 365; return `${((n + 3) % 13) + 1} ${DAYS[(n + 19) % 20]} ${h % 20} ${MONTHS[Math.floor(h / 20)]}`; };
/** Julian day number → [year, month 1–12, day], in the Julian or the Gregorian calendar. */
export function civil(j, gregorian = false) {
  let b = 0, c = j + 32082; if (gregorian) { const a = j + 32044; b = Math.floor((4 * a + 3) / 146097); c = a - Math.floor((146097 * b) / 4); }
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153); return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
}
export const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Decimal year (Julian calendar) of a Maya day number, for plotting. */
export const yearOf = (n, constant = 584285) => 1 + (n + constant - 1721423.5) / YEAR;
/** Rulers of Piedras Negras: Long Counts as published by Pitts (2011). end: 'death', 'left' (perhaps gave up the throne) or 'next' (only known to end before the next accession). */
export const RULERS = [
  { n: 1, seat: '9.8.10.6.16', end: '9.10.6.2.1', how: 'death' }, { n: 2, birth: '9.9.13.4.1', seat: '9.10.6.5.9', end: '9.12.14.10.13', how: 'death' },
  { n: 3, birth: '9.11.12.7.2', seat: '9.12.14.13.1', end: '9.14.18.3.13', how: 'next' }, { n: 4, birth: '9.13.9.14.15', seat: '9.14.18.3.13', end: '9.16.6.11.17', how: 'death' },
  { n: 5, seat: '9.16.6.17.1', end: '9.16.16.0.4', how: 'next' }, { n: 6, seat: '9.16.16.0.4', end: '9.17.9.5.11', how: 'left' }, { n: 7, birth: '9.15.18.16.7', seat: '9.17.10.9.4' },
].map((r) => ({ ...r, b: r.birth && dayNumber(r.birth), s: dayNumber(r.seat), e: r.end && dayNumber(r.end) }));
/** All dates used, in order of time: { n: day number, ruler, what, to }. The death of Ruler 2 has a range of three days, n to `to`: usually given as .13; Stela 8 has .14, Stela 3 perhaps .15. */
export const EVENTS = [...RULERS.flatMap((r) => [r.b && { n: r.b, ruler: r.n, what: 'birth' }, { n: r.s, ruler: r.n, what: 'accession' }, r.how === 'death' && { n: r.e, ruler: r.n, what: 'death', ...(r.n === 2 && { to: r.e + 2 }) }, r.how === 'left' && { n: r.e, ruler: r.n, what: 'end of reign (?)' }]),
  ...[13, 20, 25].map((t) => ({ n: RULERS[2].s + 360 * t, ruler: 3, what: `${t} tuns on the throne` }))].filter(Boolean).sort((a, b) => a.n - b.n);
/** Pair each known first date with the accession of ruler n + shift: is the age at accession possible, and does the span fit a life? */
export const pairings = (shift) => RULERS.filter((r) => r.b).map((r) => { const t = RULERS[r.n - 1 + shift]; return t ? { from: r.n, to: t.n, b: r.b, s: t.s, age: (t.s - r.b) / YEAR, e: t.e, span: t.e ? (t.e - r.b) / YEAR : null } : null; }).filter(Boolean);
