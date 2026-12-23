// Calculations for LING 7.4 (alphabet), 7.8 (Hangul) and 7.9 (orthographic depth). No drawing here.
import { G2P, RESULTS, AGREE, SHAPES } from './ch07b.data.shared.js';

/* ── 7.4 ── */
/** Signs of the sphinx: candidate pictures as [picture, reconstructed Semitic name, first sound of the English name]. The first is the accepted one. */
export const PICTURES = {
  mem: [['water', 'maym', 'w'], ['snake', 'naḥš', 's'], ['thread', 'ḫayt', 'th']],
  alf: [['ox head', 'ʾalp', 'o'], ['human head', 'raš', 'h'], ['monkey', 'qop', 'm']],
  he: [['man calling', 'ho', 'm'], ['hand', 'yad', 'h'], ['plant', 'ṣad', 'p']],
  bet: [['house', 'bayt', 'h'], ['door', 'dalt', 'd'], ['corner', 'piʾt', 'k']],
  ayin: [['eye', 'ʿayn', 'ī'], ['mouth', 'pu', 'm'], ['grape', 'ġinab', 'g']],
  lamd: [['goad', 'lamd', 'g'], ['hook', 'waw', 'h'], ['throwstick', 'gaml', 'th']],
  taw: [['owner’s mark', 'taw', 'ō'], ['fetter', 'ziq', 'f'], ['plant', 'ṣad', 'p']],
};
export const LINE = ['mem', 'alf', 'he', 'bet', 'ayin', 'lamd', 'taw'];
export const STRINGS = [{ signs: ['bet', 'ayin', 'lamd', 'taw'], want: 'bʿlt', says: '“the Lady”' }, { signs: ['lamd', 'bet', 'ayin', 'lamd', 'taw'], want: 'lbʿlt', says: '“for the Lady”' }, { signs: LINE, want: 'mʾhbʿlt', says: '“beloved of the Lady”' }];
/** The sound a name gives. rule: 'first' | 'last' (last consonant) | 'english' (first sound of the English word). */
export function soundOf(sign, k, rule) { if (k === null || k === undefined) return null; const [, name, e] = PICTURES[sign][k]; if (rule === 'english') return e; const c = [...name].filter((x) => !'aeiou'.includes(x)); return rule === 'last' ? c.at(-1) : c[0]; }
export const spell = (signs, names, rule) => signs.map((s) => soundOf(s, names[s], rule));
export function readings(names, rule) { return STRINGS.map((q) => { const got = spell(q.signs, names, rule); return { ...q, got, full: got.every(Boolean), fits: got.join('') === q.want }; }); }
/** How many ways to name the signs of a string there are, and how many give the wanted word. */
export function ways(signs, want, rule = 'first') { const u = [...new Set(signs)]; let n = 0, ok = 0; const go = (i, names) => { if (i === u.length) { n++; if (spell(signs, names, rule).join('') === want) ok++; return; } PICTURES[u[i]].forEach((_, k) => go(i + 1, { ...names, [u[i]]: k })); }; go(0, {}); return [n, ok]; }

/** Does the English name of any sign named so far begin with a vowel? */
export const vowelNames = (names) => LINE.some((s) => /^[aeiouāēīōū]/.test(soundOf(s, names[s], 'english') ?? ''));
export const VOWELS = 'ΑΕΙΟΥ';
export const consonantsOnly = (w) => [...w].filter((c) => !VOWELS.includes(c)).join('');
/** Dates are years BC. claim: when the script was made or borrowed; text: a date given to inscriptions; find: an object with a date of its own (from, to). */
export const ALPHABET = {
  first: {
    from: 2500, to: 1000,
    claims: [['Goldwasser; Morenz: made in Sinai', 1900, 1800], ['Sass 1988: Twelfth Dynasty', 2000, 1700], ['Lemaire 2017', 1800, 1600], ['Sass 2004–05', 1400, 1275]],
    texts: [['Gardiner 1916 (alternative)', 1800, 1800], ['Hamilton 2006', 1850, 1500], ['Briquel-Chatonnet 1998', 1650, 1550], ['Petrie 1906', 1500, 1500]],
    finds: [['cylinders', 'Umm el-Marra cylinders', 2400, 2300], ['hol', 'Wadi el-Hol texts', 1850, 1750], ['sherd', 'Lachish sherd', 1485, 1425], ['ostracon', 'Theban ostracon', 1500, 1400], ['ugarit', 'Ugarit, cuneiform alphabet', 1400, 1200]],
  },
  greek: {
    from: 1850, to: 650,
    claims: [['Bernal', 1800, 1200], ['Stieglitz', 1400, 1300], ['Naveh', 1100, 1000], ['Brixhe 2004', 1000, 880], ['Pennacchietti 2023', 825, 800], ['most specialists', 800, 770]],
    texts: [],
    finds: [['phrygia', 'Phrygian graffiti, Gordion', 825, 775], ['fragments', 'earliest Greek fragments', 770, 750], ['jug', 'Dipylon jug', 740, 740], ['nestor', 'Nestor’s cup', 735, 720]],
  },
};
/** Accept some finds as alphabetic and firmly dated. The script then existed by `by`: the earliest of their latest years. A claim fails if it starts only after that. */
export function verdict(q, accepted) {
  const A = ALPHABET[q], got = A.finds.filter((f) => accepted.includes(f[0])), by = got.length ? Math.max(...got.map((f) => f[3])) : null, source = by === null ? null : got.find((f) => f[3] === by)[1];
  return { by, source, claims: A.claims.map(([who, a, b]) => ({ who, a, b, fails: by !== null && a < by, silent: by === null ? null : Math.max(0, b - by) })) };
}

/* ── 7.8 ── */
export const PLACES = [['molar', 'back of the tongue'], ['tongue', 'tip of the tongue'], ['lip', 'lips'], ['tooth', 'teeth'], ['throat', 'throat']];
export const CHAINS = ['ㄱㅋ', 'ㄴㄷㅌ', 'ㅁㅂㅍ', 'ㅅㅈㅊ', 'ㅇㆆㅎ'].map((s) => [...s]);
/** 1446 class (0 neither clear nor muddy, 1 wholly clear, 2 partly clear), manner and breath of the 17 letters; sounds are modern or reconstructed. */
export const LETTER = { ㄱ: [1, 'stop', 0, 'k'], ㅋ: [2, 'stop', 1, 'kʰ'], ㆁ: [0, 'nasal', 0, 'ng'], ㄴ: [0, 'nasal', 0, 'n'], ㄷ: [1, 'stop', 0, 't'], ㅌ: [2, 'stop', 1, 'tʰ'], ㄹ: [0, 'liquid', 0, 'r, l'], ㅁ: [0, 'nasal', 0, 'm'], ㅂ: [1, 'stop', 0, 'p'], ㅍ: [2, 'stop', 1, 'pʰ'], ㅅ: [1, 'hiss', 0, 's'], ㅈ: [1, 'stop with a hiss', 0, 'ts'], ㅊ: [2, 'stop with a hiss', 1, 'tsʰ'], ㅿ: [0, 'hiss', 0, 'z'], ㅇ: [0, 'no consonant', 0, 'silent'], ㆆ: [1, 'stop', 0, 'ʔ'], ㅎ: [2, 'breath', 0, 'h'] };
export const CLASS_NAME = ['neither clear nor muddy', 'wholly clear', 'partly clear'];
export const STEPS = [['ㄱ', 'ㅋ', 0, 1], ['ㄴ', 'ㄷ', 1, 1], ['ㄷ', 'ㅌ', 1, 2], ['ㄴ', 'ㄹ', 1, 3], ['ㅁ', 'ㅂ', 2, 1], ['ㅂ', 'ㅍ', 2, 2], ['ㅅ', 'ㅈ', 3, 1], ['ㅈ', 'ㅊ', 3, 2], ['ㅅ', 'ㅿ', 3, 3], ['ㅇ', 'ㆆ', 4, 1], ['ㆆ', 'ㅎ', 4, 2], ['ㅇ', 'ㆁ', 4, 3]];
export const NAMED = ['ㄹ', 'ㅿ', 'ㆁ'];
export const CLAIMS = {
  breath: ([a, b]) => LETTER[a][2] === 0 && LETTER[b][2] === 1,
  stop: ([a, b]) => LETTER[a][1] === 'nasal' && LETTER[b][1] === 'stop',
  class: ([a, b]) => LETTER[b][0] === LETTER[a][0] + 1,
};
export function score(claim, aside = []) { const S = STEPS.filter((s) => !aside.includes(s[1])), good = S.filter(CLAIMS[claim]); return { n: S.length, ok: good.length, bad: S.filter((s) => !CLAIMS[claim](s)).map((s) => s[1]) }; }

export const L_ = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], V_ = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], T_ = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
export const DOUBLE = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ', ㅎ: 'ㆅ' };
export const ROMAN = { ㄱ: 'g', ㅋ: 'k', ㄲ: 'kk', ㄴ: 'n', ㄷ: 'd', ㅌ: 't', ㄸ: 'tt', ㄹ: 'l', ㅁ: 'm', ㅂ: 'b', ㅍ: 'p', ㅃ: 'pp', ㅅ: 's', ㅆ: 'ss', ㅈ: 'j', ㅉ: 'jj', ㅊ: 'ch', ㅇ: '', ㅎ: 'h', ㅏ: 'a', ㅓ: 'eo', ㅗ: 'o', ㅜ: 'u', ㅡ: 'eu', ㅣ: 'i', ㅑ: 'ya', ㅕ: 'yeo', ㅛ: 'yo', ㅠ: 'yu' };
/** The initial made from a base letter: strokes asked for, strokes possible, doubling asked for and possible. */
export function initial(row, strokes, twice) { const c = CHAINS[row], k = Math.min(strokes, c.length - 1), one = c[k], two = DOUBLE[one]; return { letter: twice && two ? two : one, one, strokes: k, noStroke: strokes > k, noDouble: twice && !two }; }
/** The vowel from a line ('dot' | 'flat' | 'up'), 0–2 dots and the side ('yang': above or outside, 'yin': below or inside). */
export function vowel(line, dots, side) { if (line === 'dot') return 'ㆍ'; if (!dots) return line === 'flat' ? 'ㅡ' : 'ㅣ'; return { flat: { yang: 'ㅗㅛ', yin: 'ㅜㅠ' }, up: { yang: 'ㅏㅑ', yin: 'ㅓㅕ' } }[line][side][dots - 1]; }
export const below = (v) => 'ㆍㅡㅗㅜㅛㅠ'.includes(v);
/** Unicode number of a block, or null when a letter is not in use today. */
export function code(l, v, t = '') { const L = L_.indexOf(l), V = V_.indexOf(v), T = T_.indexOf(t); return L < 0 || V < 0 || T < 0 ? null : { L, V, T, n: 0xac00 + (L * 21 + V) * 28 + T }; }

/** Letter shapes against sounds: correlation over all pairs of letters between likeness of shape and number of shared features. perm deals the sounds to other letters. */
export const COMPARED = { all: [0, 1, 2], place: [0], rest: [1, 2] };
const cache = {};
export function pairs(k, which = 'all') {
  return (cache[k + which] ??= (() => {
    const { letters, sim, feat } = SHAPES[k], n = letters.length, f = feat.map((x) => x.split(' ')), share = f.map((a) => f.map((b) => COMPARED[which].filter((q) => a[q] === b[q]).length)), shape = [];
    for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) shape.push([i, j, sim[(i * (i - 1)) / 2 + j]]);
    // the sum and the spread of the shared features stay the same however the sounds are dealt, so only the cross term has to be computed again
    const N = shape.length, m = shape.reduce((s, p) => s + p[2], 0) / N, y = shape.map(([i, j]) => share[i][j]), my = y.reduce((s, q) => s + q, 0) / N, norm = Math.sqrt(shape.reduce((s, p) => s + (p[2] - m) ** 2, 0) * y.reduce((s, q) => s + (q - my) ** 2, 0));
    return { n, shape, share, norm, I: Uint8Array.from(shape, (p) => p[0]), J: Uint8Array.from(shape, (p) => p[1]), x: Float64Array.from(shape, (p) => p[2] - m), flat: Float64Array.from(share.flat()) };
  })());
}
export function match(k, perm, which) { const { n, I, J, x, flat, norm } = pairs(k, which); let s = 0; for (let p = 0; p < x.length; p++) s += x[p] * flat[perm[I[p]] * n + perm[J[p]]]; return s / norm; }
export const identity = (n) => Array.from({ length: n }, (_, i) => i);
export function deals(k, r, N, which) { const n = pairs(k).n, out = new Float64Array(N); for (let i = 0; i < N; i++) out[i] = match(k, r.shuffle(identity(n)), which); return out; }

/** 'Phags-pa letters U+A840–A85C: sounds as in the Unicode names. */
export const PHAGS = ['ka', 'kha', 'ga', 'nga', 'ca', 'cha', 'ja', 'nya', 'ta', 'tha', 'da', 'na', 'pa', 'pha', 'ba', 'ma', 'tsa', 'tsha', 'dza', 'wa', 'zha', 'za', 'ʼa', 'ya', 'ra', 'la', 'sha', 'sa', 'ha'];
/** Ledyard's pairs as reported: Hangul letter → 'Phags-pa letter. */
export const LEDYARD = { ㄱ: 'ga', ㄷ: 'da', ㄹ: 'la', ㅂ: 'ba', ㅅ: 'sa' };
/** Chance that at least k of 5 partners picked blindly (all different) out of 29 are the right ones. */
export function blind(k, m = 5, N = 29) { const fact = (a, b) => { let p = 1; for (let i = 0; i < b; i++) p *= a - i; return p; }, bin = (a, b) => fact(a, b) / fact(b, b); let s = 0; for (let j = k; j <= m; j++) { let w = 0; for (let i = 0; i <= m - j; i++) w += (-1) ** i * bin(m - j, i) * fact(N - j - i, m - j - i); s += (bin(m, j) * w) / fact(N, m); } return s; }

/* ── 7.9 ── */
export const LANGS = ['fi', 'es', 'it', 'fr', 'de', 'en'], NAME = { fi: 'Finnish', es: 'Castilian Spanish', it: 'Italian', fr: 'French', de: 'German', en: 'English (US)' };
export const SIZES = [100, 300, 1000, 3000, 8000], WINDOWS = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]];
const DIGIT = '0123456789abcdefghijklmnopqrstuv', tables = new Map();
/** Rule tables of one language, direction (0 reading, 1 spelling) and number of words learned: one map per window. */
export function rules(lang, dir, size) {
  const key = `${lang}${dir}${size}`; if (tables.has(key)) return tables.get(key);
  const R = G2P[lang].rules[dir].split('/').map((group, d) => { const m = new Map(), n = 2 + WINDOWS[d][0] + WINDOWS[d][1]; for (const e of group.split(' ')) if ((DIGIT.indexOf(e[0]) >> size) & 1) m.set(e.slice(1, n), e.slice(n)); return m; });
  tables.set(key, R); return R;
}
/** Apply the rules to a string of symbols (letters, or coded sounds). Each step: output, and the window [left, right] of the rule that fired (null: symbol never seen). */
export function run(R, word, window) {
  const a = '##' + word + '##', out = [];
  for (let i = 2; i < a.length - 2; i++) { let hit = null; for (let d = window; d >= 0 && !hit; d--) { const [l, r] = WINDOWS[d], o = R[d].get(a.slice(i - l, i + r + 1)); if (o !== undefined) hit = { out: o, window: [l, r] }; } out.push(hit ?? { out: '', window: null }); }
  return out;
}
export const sounds = (lang, coded) => [...coded].map((c) => G2P[lang].code[c] ?? c);
let words = {};
/** The 100 held-out words of a language as [spelling, [coded pronunciations]]. */
export const sample = (lang) => (words[lang] ??= G2P[lang].words.split(' ').map((w) => { const [s, p] = w.split('='); return [s, p.split('|')]; }));
/** Sounds written as one string, so that ts counts the same as t followed by s: the dictionary writes both. */
export const joined = (lang, coded) => sounds(lang, coded).join('');
export function test(lang, dir, size, window, [w, ps]) { const steps = run(rules(lang, dir, size), dir ? ps[0] : w, window), got = steps.map((s) => s.out).join(''); return { steps, got, right: dir ? got === w : ps.some((p) => joined(lang, p) === joined(lang, got)) }; }
export const wall = (lang, dir, size, window) => sample(lang).map((w) => test(lang, dir, size, window, w).right);
/** Share of words wrong (%): [mean, lowest, highest] over five splits. what: read | strict | same | accent. */
export const result = (lang, coarse, size, window, what) => { const q = RESULTS[lang][coarse ? 1 : 0], i = ((size * 5 + window) * 4 + ['read', 'strict', 'same', 'accent'].indexOf(what)) * 3; return [q[i] / 10, q[i + 1] / 10, q[i + 2] / 10]; };
/** Which task is harder: 1 spelling, −1 reading, in each of the five splits; 0 when the splits disagree. what: strict | same | accent. */
export const harder = (lang, coarse, size, window, what) => ({ '+': 1, '-': -1, '=': 0 })[AGREE[lang][coarse ? 1 : 0][(size * 5 + window) * 3 + ['strict', 'same', 'accent'].indexOf(what)]];
/** Places for the names of dots, clear of all dots, bars and other names. dots: {x, y, x0, x1, y0, y1, w} in pixels (bars from x0 to x1 and y0 to y1, name w wide); area: [left, top, right, bottom]. Gives the left end and middle height of each name, and `far` when a line should join it to its dot. */
export function placeNames(dots, [l, t, r, b], gap = 6, h = 14) {
  const bars = dots.flatMap((d) => [[d.x0, d.y - 5, d.x1, d.y + 5], [d.x - 5, d.y0, d.x + 5, d.y1], [d.x - 6, d.y - 6, d.x + 6, d.y + 6]]), used = [], hit = (p, q, g) => p[0] < q[2] + g && p[2] > q[0] - g && p[1] < q[3] + g / 3 && p[3] > q[1] - g / 3;
  return dots.map((d) => {
    const near = [[Math.max(d.x1, d.x + 6) + 5, 0], [Math.min(d.x0, d.x - 6) - 5 - d.w, 0], [d.x + 9, -13], [d.x + 9, 13], [d.x - 9 - d.w, -13], [d.x - 9 - d.w, 13], [d.x - d.w / 2, -18], [d.x - d.w / 2, 18]].map(([x, dy]) => ({ x, y: d.y + dy, far: false })), wide = [];
    for (let R = 30; R <= 260; R += 10) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, cx = d.x + R * Math.cos(a), cy = d.y + R * Math.sin(a); wide.push({ x: cx + (Math.cos(a) * d.w) / 2 - d.w / 2, y: cy, far: true }); }
    const box = (o) => [o.x, o.y - h / 2, o.x + d.w, o.y + h / 2], o = [...near, ...wide].find((z) => { const q = box(z); return q[0] > l && q[2] < r && q[1] > t && q[3] < b && !used.some((u) => hit(q, u, gap)) && !bars.some((u) => hit(q, u, 2)); });
    if (o) used.push(box(o)); return o ?? null;
  });
}
/** Children at the end of first grade, invented words read correctly (%), as rounded by Aro 2004 from Aro & Wimmer 2003; age at the start of school. */
export const CHILDREN = { fi: [85, 7], es: [85, 6], fr: [85, 5], de: [85, 6], en: [50, 5] };
/** Schmalz et al. 2015, Table 1 (one-syllable words): rules needed, irregular words in %. */
export const DUALROUTE = { nl: [104, 6.3], en: [226, 16.9], fr: [340, 5.6], de: [130, 10.5] };
export function correlation(P) { const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n; let a = 0, b = 0, c = 0; for (const [x, y] of P) { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; } return b && c ? a / Math.sqrt(b * c) : null; }
