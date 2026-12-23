// Models for LING 8.1–8.4: ordered sound changes run on words, and the comparison of daughter languages.
const V = 'aeiouɛɔ', LONG = 'āēīōūæœȣ', ANY = 'aeiou' + LONG;

/* ── 8.1 Latin to Spanish ──
   Twenty rules after Menéndez Pidal, Manual elemental (1904). Working letters: ˈ stands before the stressed vowel,
   æ œ ȣ = ae oe au, T C = ts from k and from tj, X = the palatal of lj, kl, ks, ʧ = tʃ, R = the rolled first r. No two spellings may look the same on the screen (see readable). */
/** Index of the stressed vowel: the last vowel but one if it is long or closed by two consonants, else the one before. */
function stressed(t) {
  const vow = [...t.keys()].filter((i) => ANY.includes(t[i])); if (vow.length === 1) return vow[0];
  const pen = vow.at(-2), mid = t.slice(pen + 1, vow.at(-1)), pair = mid.length === 2 && (('lr'.includes(mid[1]) && 'pbtdkgf'.includes(mid[0])) || (mid[1] === 'w' && 'kg'.includes(mid[0])));
  return LONG.includes(t[pen]) || vow.length === 2 || (mid.length >= 2 && !pair) ? pen : vow.at(-3);
}
/** Latin spelling (accusative, long vowels marked) → working letters. */
export function latin(word) {
  let o = word.toLowerCase().replace(/ae/g, 'æ').replace(/oe/g, 'œ').replace(/au/g, 'ȣ').replace(/qu/g, 'kw').replace(/c/g, 'k').replace(/x/g, 'ks').replace(/ph/g, 'p').replace(/th/g, 't').replace(/h/g, '');
  o = o.replace(/ngu(?=[aeiouāēīōū])/g, 'ngw').replace(/^i(?=[aeiouāēīōū])/, 'j'); const t = [...o], i = stressed(t); t[i] = 'ˈ' + t[i]; return t.join('');
}
const QUALITY = { ā: 'a', ī: 'i', i: 'e', ē: 'e', œ: 'e', ū: 'u', u: 'o', ō: 'o' }, voice = { p: 'b', t: 'd', k: 'g', f: 'b' };
const vowels = (s) => { let o = '', st = false; for (const c of s) { if (c === 'ˈ') { st = true; o += c; continue; } o += c === 'e' || c === 'æ' ? (st ? 'ɛ' : 'e') : c === 'o' ? (st ? 'ɔ' : 'o') : QUALITY[c] ?? c; st = false; } return o; };
/** The rules in the order used here: short name, section of the Manual, the change. */
export const RULES = [
  ['final -m is lost', '', (s) => s.replace(/(?<=[aeiouāēīōū])[mt]$/, '')],
  ['e, i before a vowel become j', '53', (s) => s.replace(/(?<!^)(?<!ˈ)[ei](?=ˈ?[aeiouɛɔāēīōūæȣ])/g, 'j').replace(/(?<=[^ˈ])u(?=ˈ?[aeiouāēīōū])/g, 'w')],
  ['ten vowels become seven', '10–15', vowels],
  ['weak vowel lost: oculum, oclu', '54–57', (s) => s.replace(/(ˈ[aeiouɛɔ][^aeiouɛɔˈ]*[kgptbd])[eo](?=[lr][aeo])/g, '$1')],
  ['k, g soften before e, i', '37, 40', (s) => s.replace(/kk(?=ˈ?[eiɛ])/g, 'tT').replace(/k(?=ˈ?[eiɛ])/g, 'T').replace(/k?kj|t?tj/g, 'C').replace(/g(?=ˈ?[eiɛ])/g, 'ʝ')],
  ['consonant + j turns palatal', '53', (s) => s.replace(/l?lj/g, 'X').replace(/nj/g, 'ɲ').replace(/(?<=[aeiouɛɔ])[dg]j/g, 'ʝ').replace(/(?<=[aeiouɛɔ])j(?=ˈ?[aeiouɛɔ])/g, 'ʝ').replace(/^j(?=ˈ?[aeɛ])/, 'ʝ').replace(/^j/, 'X').replace(/ˈa([pbsr])j/g, 'ˈaj$1')],
  ['kt, ks, gn, kl turn palatal', '47, 50, 57', (s) => s.replace(/ˈa(?=kt|ks)/g, 'ˈe').replace(/(?<!ˈ)a(?=kt|ks)/g, 'e').replace(/ˈo(?=kt|lt)/g, 'ˈu').replace(/(?<=u)lt/g, 'ʧ').replace(/kt/g, 'ʧ').replace(/ks/g, 'X').replace(/(?<=[aeiouɛɔ])[kg]l/g, 'X').replace(/gn|mn/g, 'ɲ')],
  ['stressed ɛ, ɔ become ie, ue', '10, 13', (s) => s.replace(/ˈɛ(?=[Xʧɲʝ])/g, 'ˈe').replace(/ˈɔ(?=[Xʧʝ])/g, 'ˈo').replace(/ˈɛ/g, 'jˈe').replace(/ˈɔ/g, 'wˈe').replace(/ɛ/g, 'e').replace(/ɔ/g, 'o')],
  ['pt, ps, rs, ns are levelled', '47, 49', (s) => s.replace(/pt/g, 'tt').replace(/ps|rs(?=[aeiou])/g, 'ss').replace(/ns(?=ˈ?[aeiou])/g, 's')],
  ['old d, g between vowels are lost', '41', (s) => s.replace(/(?<=[aeiou])[dgʝ](?=j?w?ˈ?[aeiou])/g, (m, i, all) => (m === 'ʝ' && /[ao]$/.test(all.slice(0, i)) && !/^ˈ?[ei]/.test(all.slice(i + 1)) ? 'ʝ' : ''))],
  ['p, t, k between vowels: b, d, g', '40, 48', (s) => s.replace(/(?<=[aeiou])[ptkf](?=[jwrl]?ˈ?[aeiou])/g, (m) => voice[m])],
  ['double consonants shorten', '45, 46', (s) => s.replace(/ll/g, 'ʎ').replace(/nn/g, 'ɲ').replace(/(?<!^)([ptkbdgmsfT])\1/g, '$1').replace(/tT/g, 'T')],
  ['au becomes o, ai becomes e', '9, 14', (s) => s.replace(/ȣ/g, 'o').replace(/ˈaj/g, 'ˈe')],
  ['first pl, kl, fl become ll', '39', (s) => s.replace(/^[pkf]l/, 'ʎ')],
  ['v joins b; kw before e, i', '39, 43', (s) => s.replace(/kw(?=ˈ?[ei])/g, 'k').replace(/w(?=o$)/, '').replace(/ˈee$/, 'ˈe').replace(/(?<=ˈi)v(?=[oa]$)/, '').replace(/^v|(?<=[aeioulrn])v/g, 'b')],
  ['another weak vowel is lost', '55', (s) => { const o = s.replace(/(ˈ[aeiou][lrnsmbdT]*[lrnmsbT])[eo](?=[^aeiouˈ][aeo])/g, '$1'); return /ˈomn/.test(o) ? o.replace(/mn/g, 'mbr') : o; }],
  ['last -e lost after d, l, n, r, s, z', '28', (s) => s.replace(/(?<=[aeiou])([dlnrsT])e$/, '$1')],
  ['e- is put before s + consonant', '39', (s) => s.replace(/^s(?=[ptk])/, 'es')],
  ['f- becomes h-, then nothing', '38', (s) => s.replace(/^f(?=ˈ?[aeiou]|j)/, '')],
  ['old hissing sounds settle', '35', (s) => s.replace(/[TC]/g, 'θ').replace(/X/g, 'x').replace(/v/g, 'b').replace(/^ʝ?jˈe/, 'ʝˈe').replace(/^r/, 'R').replace(/(?<=[ʎɲxʧ])j(?=[ie])/g, '')],
];
export const N_RULES = RULES.length, BASE = [...RULES.keys()];
/** Run the rules in `order` on one Latin word. skip: a set of rules this word escapes. Returns the working form, or with trace the steps that changed it. */
export function derive(word, order = BASE, skip = null, trace = false) {
  let s = latin(word); const steps = [[-1, s]]; for (const r of order) { if (skip?.has(r)) continue; const t = RULES[r][2](s); if (t !== s && trace) steps.push([r, t]); s = t; }
  return trace ? { out: s.replaceAll('ˈ', ''), steps } : s.replaceAll('ˈ', '');
}
/** Modern Spanish spelling → the same letters as the output of the rules. */
export function spanish(word) {
  const plain = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
  return [...word.toLowerCase()].map((c) => plain[c] ?? c).join('').replace(/^hu(?=e)/, 'w').replace(/^hie|^ye/, 'ʝe').replace(/ch/g, 'ʧ').replace(/h/g, '').replace(/ll/g, 'ʎ').replace(/ñ/g, 'ɲ').replace(/qu/g, 'k').replace(/gü/g, 'gw').replace(/gu(?=[ei])/g, 'G').replace(/c(?=[ei])/g, 'θ').replace(/z/g, 'θ').replace(/c/g, 'k').replace(/g(?=[ei])|j/g, 'x').replace(/G/g, 'g').replace(/v/g, 'b').replace(/y(?=[aeou])/g, 'ʝ').replace(/^r/, 'R').replace(/i(?=[eao])/g, 'j').replace(/u(?=[ea])/g, 'w');
}
/** Working letters → ordinary phonetic letters for the screen; the stress mark is left out (stressParts keeps its place). */
export const readable = (s) => s.replace(/tT/g, 'tts').replace(/[TC]/g, 'ts').replace(/X/g, 'ʒ').replace(/ʧ/g, 'tʃ').replace(/ȣ/g, 'au').replace(/R/g, 'rr').replace(/ˈ/g, '');
/** The word in three parts for the screen: before the stressed vowel, that vowel, the rest. */
export const stressParts = (s) => { const i = s.indexOf('ˈ'); return i < 0 ? [readable(s), '', ''] : [s.slice(0, i), s[i + 1], s.slice(i + 2)].map(readable); };
/** The order with rule r moved to place `at` (0-based). */
export const moved = (r, at) => { const o = BASE.filter((x) => x !== r); o.splice(at, 0, r); return o; };
/** Smallest sets of rules that a word must escape to come out as it did (up to `most` rules); null if none. */
export function escapes(word, want, most = 4) {
  const fire = derive(word, BASE, null, true).steps.map((q) => q[0]).filter((r) => r >= 0), found = [];
  const go = (from, set, left) => { if (!left) { if (derive(word, BASE, new Set(set)) === want) found.push([...set]); return; } for (let i = from; i < fire.length; i++) go(i + 1, [...set, fire[i]], left - 1); };
  for (let k = 0; k <= Math.min(most, fire.length); k++) { go(0, [], k); if (found.length) return found; } return null;
}
/** The other way in: a word taken from written Latin. The vowels keep their letters, single p, t, k stay, and only the shape is made Spanish. */
export function fromBook(word) {
  return latin(word).replaceAll('ˈ', '').replace(/m$/, '').replace(/[āēīōū]/g, (c) => ({ ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u' })[c]).replace(/æ|œ/g, 'e').replace(/ȣ/g, 'au').replace(/u$/, 'o').replace(/k(?=[ei])/g, 'θ').replace(/g(?=[ei])/g, 'x').replace(/([pbtdkgmnlf])\1/g, '$1').replace(/(?<=[aeiou])([dlnrsθ])e$/, '$1').replace(/^s(?=[ptk])/, 'es').replace(/v/g, 'b').replace(/^r/, 'R');
}

/* ── 8.2 The Germanic consonant shift ──
   A stop is a place and a kind: T voiceless (p t k), D voiced (b d g), H voiced and breathy (bʰ dʰ gʰ), F fricative (f þ h). */
const KIND = { p: 'T', t: 'T', k: 'T', kʷ: 'T', kw: 'T', b: 'D', d: 'D', g: 'D', gʷ: 'D', gw: 'D', w: 'D', bʰ: 'H', dʰ: 'H', gʰ: 'H', gʷʰ: 'H', f: 'F', þ: 'F', h: 'F', hw: 'F' };
const PLACE = { p: 0, b: 0, bʰ: 0, f: 0, t: 1, d: 1, dʰ: 1, þ: 1, k: 2, g: 2, gʰ: 2, h: 2, kʷ: 3, gʷ: 3, gʷʰ: 3, kw: 3, gw: 3, hw: 3, w: 3 };
const LETTER = { T: ['p', 't', 'k', 'kw'], D: ['b', 'd', 'g', 'gw'], H: ['bʰ', 'dʰ', 'gʰ', 'gʷʰ'], F: ['f', 'þ', 'h', 'hw'] };
/** The three steps: A voiceless stops open into fricatives, B voiced stops lose their voice, C breathy stops lose their breath. */
export const SHIFT = { A: ['T', 'F'], B: ['D', 'T'], C: ['H', 'D'] };
export const ORDERS = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
/** The sound after 0, 1, 2 and 3 steps in the given order. */
export function shift(old, order = 'ABC') { let k = KIND[old]; const out = [old]; for (const step of order) { if (SHIFT[step][0] === k) k = SHIFT[step][1]; out.push(k === KIND[old] ? old : LETTER[k][PLACE[old]]); } return out; }
/** The three old kinds after every step: { T: [...], D: [...], H: [...] }. */
export const kinds = (order) => Object.fromEntries(['T', 'D', 'H'].map((k0) => { let k = k0; return [k0, [k, ...[...order].map((s) => (k = SHIFT[s][0] === k ? SHIFT[s][1] : k))]]; }));
/** What the shift gives in a word: stops after s, f or h stay (if `cluster`), and fricatives not just after the accent are voiced (if `verner`). */
export function expected(old, where, { order = 'ABC', cluster = false, verner = false } = {}) {
  if (cluster && where === 's') return old; const out = shift(old, order)[3]; return verner && where === 'v' && KIND[out] === 'F' ? LETTER.D[PLACE[out]] : out;
}

/* ── 8.3 Verner ── */
export const VOICED = { f: 'b', þ: 'd', h: 'g', s: 'z' }, OPENED = { p: 'f', t: 'þ', k: 'h' };
/** Words as lists of sounds; the vowels are the syllables. real: the syllable of the old accent (1-based), if known. */
export const LADDER = { test: { name: 'the test word', segs: [...'akasatam'], real: 0 }, father: { name: 'father', segs: ['p', 'i', 't', 'a', 'r'], real: 2 }, brother: { name: 'brother', segs: ['bʰ', 'r', 'ā', 't', 'a', 'r'], real: 1 }, law: { name: 'son’s wife', segs: ['s', 'n', 'u', 's', 'ā'], real: 2 } };
const isV = (c) => 'aāiu'.includes(c);
export const syllables = (w) => w.segs.filter(isV).length;
/** Run the changes on a word. accent: 1-based syllable. fixedFirst: the accent moves to the first syllable before voicing. Returns rows { name, segs, accent }. */
export function verner(w, accent, fixedFirst = false) {
  let s = [...w.segs], at = accent; const rows = [{ name: 'old word', segs: s, accent: at }], syl = (i) => s.slice(0, i).filter(isV).length;
  s = s.map((c, i) => OPENED[c] ?? (c === 'bʰ' ? 'b' : c)); rows.push({ name: 'Grimm', segs: s, accent: at });
  const fix = () => { at = 1; rows.push({ name: 'accent fixed', segs: s, accent: at }); }, voice2 = () => { s = s.map((c, i) => (VOICED[c] && i > 0 && isV(s[i - 1]) && isV(s[i + 1] ?? '-') && syl(i) !== at ? VOICED[c] : c)); rows.push({ name: 'Verner', segs: s, accent: at }); };
  if (fixedFirst) { fix(); voice2(); } else { voice2(); fix(); } return rows;
}
/** Rival rules for one word of the list: is the consonant voiced? at: b accent just before it, o accent on the next vowel, f accent further back. */
export const VOICING = { never: () => false, always: () => true, before: (at) => at === 'o', verner: (at) => at !== 'b' };
export const isVoiced = (c) => 'bdgzr'.includes(c);

/* ── 8.4 Comparing daughters ── */
export const SOUNDS = ['p', 'pp', 'b', 'v', 't', 'tt', 'd', 'k', 'kk', 'g', 'kt', 'pt'];
const plainOf = { β: 'b', ð: 'd', ɣ: 'g', ɡ: 'g', ɪt: 't', tʃ: 't', w: 'v', f: 'v' };
/** Letters of the table → the sound of the list they are nearest to, or '' when the consonant is gone. */
export const nearest = (c) => plainOf[c] ?? c;
const top = (list) => { const n = new Map(); list.forEach((c) => n.set(c, (n.get(c) ?? 0) + 1)); let best = null; for (const [c, k] of n) if (!best || k > best[1]) best = [c, k]; return best?.[0] ?? null; };
/** The commonest outcome of a set in a language, over the words not marked as learned or as standing in another position. */
export const usual = (set, lang) => top(set.words.map((w) => w.forms[lang]).filter((f) => f && !f.mark).map((f) => f.c));
/** Majority vote: for each set, the sound that most languages show (Italian first on a tie). */
export const majority = (sets) => sets.map((s) => top([0, 1, 2, 3, 4].map((l) => usual(s, l)).filter((c) => c !== null).map(nearest)));
/** Test proposals (one sound or null per set): one change per language and proposed sound, the commonest outcome, run on every word. */
export function trial(sets, plan) {
  const changes = {}; for (let l = 0; l < 5; l++) for (const p of new Set(plan.filter(Boolean))) changes[p + l] = top(sets.flatMap((s, i) => (plan[i] === p ? s.words : [])).map((w) => w.forms[l]).filter((f) => f && !f.mark).map((f) => f.c));
  let tested = 0, failed = 0, aside = 0; const cells = sets.map((s, i) => [0, 1, 2, 3, 4].map((l) => { const q = { n: 0, bad: 0 }; for (const w of s.words) { const f = w.forms[l]; if (!f) continue; if (f.mark) { aside++; continue; } if (!plan[i]) continue; q.n++; if (f.c !== changes[plan[i] + l]) q.bad++; } tested += q.n; failed += q.bad; return q; }));
  return { changes, cells, tested, failed, aside, moves: Object.entries(changes).filter(([k, c]) => c !== null && c.replace('ɡ', 'g') !== k.slice(0, -1)).length };
}
/** Does language l keep sets a and b apart? true, false, or null when one of them has no usable word there. */
export function apart(a, b, l) { const got = (s) => new Set(s.words.map((w) => w.forms[l]).filter((f) => f && !f.mark).map((f) => f.c)), x = got(a), y = got(b); return x.size && y.size ? usual(a, l) !== usual(b, l) : null; }
