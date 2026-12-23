// Models for LING 7.1–7.3: how well a claim about signs fits, sums in Uruk number systems, sign lists by sound, rebus matching.
export const CLAIMS = { m: 'a word or word-part', s: 'a syllable (or beat)', b: 'a consonant with its built-in vowel', c: 'a consonant; vowels left out', a: 'one single sound' };
const key = (a, b) => `${a}-${b}`;
/** The stretches of sound that should each get one sign if the claim were the whole truth. */
export function units(script, claim) {
  const { sound, morph, syll, a = 'a' } = script, one = (i) => [i, i + 1];
  if (claim === 'm') return morph.map(([p, q]) => [p, q]); if (claim === 's') return syll.map(([p, q]) => [p, q]);
  if (claim === 'c') return sound.flatMap((x, i) => (x[1] ? [] : [one(i)])); if (claim === 'a') return sound.map((_, i) => one(i));
  const out = []; for (let i = 0; i < sound.length; i++) if (!sound[i][1] && sound[i + 1]?.[0] === a) { out.push([i, i + 2]); i++; } else out.push(one(i)); return out;
}
/** Pair signs with units: a pair counts when exactly one sign covers exactly that stretch. score = pairs ÷ (signs + units − pairs). */
export function fit(script, claim, signs = script.signs) {
  const u = units(script, claim), n = new Map(); signs.forEach((s) => n.set(key(s[1], s[2]), (n.get(key(s[1], s[2])) ?? 0) + 1));
  const good = new Set(u.map((x) => key(...x)).filter((k) => n.get(k) === 1)), signOk = signs.map((s) => good.has(key(s[1], s[2]))), pairs = good.size;
  return { units: u, unitOk: u.map((x) => good.has(key(...x))), signOk, pairs, score: pairs / (signs.length + u.length - pairs) };
}
/** Constant C of length × log2(signs) = C that fits points [signs, length] best on a log scale. */
export const textConstant = (pts) => Math.exp(pts.reduce((s, [n, l]) => s + Math.log(l * Math.log2(n)), 0) / pts.length);

export const count = (list) => list.reduce((s, [, n]) => s + n, 0);
export const same = (a, b) => a.length === b.length && a.every(([s, n], i) => s === b[i][0] && n === b[i][1]);
/** If the marks outside were dealt out to the envelopes at random, how often would at least k counts agree? Exact, over all orders. */
export function chanceOfMatches(ins, outs, k) {
  let hit = 0, all = 0, sum = 0; const used = ins.map(() => false), go = (i, m) => { if (i === ins.length) { all++; sum += m; if (m >= k) hit++; return; } for (let j = 0; j < outs.length; j++) if (!used[j]) { used[j] = true; go(i + 1, m + (outs[j] === ins[i])); used[j] = false; } };
  go(0, 0); return { p: hit / all, mean: sum / all };
}
/** Value of a notation in units of N01, or null if a sign does not belong to the system. */
export function value(system, list) { let s = 0; for (const [sign, n] of list) { if (!(sign in system.signs)) return null; s += n * system.signs[sign]; } return s; }
/** The notation a scribe of this system would use: as many of the largest signs as possible. */
export function write(system, total) { const out = []; for (const [sign, w] of Object.entries(system.signs).sort((a, b) => b[1] - a[1])) { const n = Math.floor(total / w + 1e-9); if (n) out.push([sign, n]); total -= n * w; } return out; }
export function audit(tablet, system) {
  const parts = tablet.entries.map((e) => value(system, e)), total = value(system, tablet.total); if (total === null || parts.includes(null)) return { missing: [...tablet.entries.flat(), ...tablet.total].map((x) => x[0]).find((s) => !(s in system.signs)) };
  const sum = parts.reduce((a, b) => a + b, 0), agree = Math.abs(sum - total) < 1e-9, wanted = write(system, sum); return { parts, sum, total, agree, wanted, written: agree && same(wanted, tablet.total) };
}
/** Sizes of the five grain signs in the smallest one, from the four steps [N25/N28c, N42a/N25, N05/N42a, N20/N05]. */
export const grainSizes = ([a, b, c, d]) => [a * b * c * d, a * b * c, a * b, a, 1];
export function grainChecks(steps, G) {
  const w = grainSizes(steps), val = (r) => r.reduce((s, n, i) => s + n * w[i], 0), add = (rows) => rows.reduce((s, r) => s + val(r), 0), p = add(G.products), b = add(G.beer), t = val(G.third);
  return [[p, val(G.productsTotal)], [b, val(G.beerTotal)], [p + b + t, val(G.grand)]];
}

/** Expected number of different readings among n characters drawn from a list in which cls = [[k, how many readings have k characters], …]. */
export function readings(cls, n) {
  const N = cls.reduce((s, [k, m]) => s + k * m, 0); let out = 0;
  for (const [k, m] of cls) { let none = 1; for (let i = 0; i < k && none > 0; i++) none *= Math.max(0, N - n - i) / (N - i); out += m * (1 - none); } return out;
}
/** Share of the sounds of two words that can be paired off in order: 2 × longest common subsequence ÷ total length. */
export function likeness(a, b) {
  const x = a.split(' '), y = b.split(' '), L = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0)); for (let i = 0; i < x.length; i++) for (let j = 0; j < y.length; j++) L[i + 1][j + 1] = x[i] === y[j] ? L[i][j] + 1 : Math.max(L[i][j + 1], L[i + 1][j]);
  const common = L[x.length][y.length]; return { common, share: (2 * common) / (x.length + y.length), x: x.length, y: y.length };
}
export const NEAR = 0.8;
/** Which early cases survive a standard of proof: 'all' proposals; 'some' = accepted by a survey read here and rejected by none; 'none' = nobody read here doubts them. */
export const survives = (c, standard) => standard === 'all' || (c.for.length > 0 && !c.against.length && (standard === 'some' || !c.wary.length));
