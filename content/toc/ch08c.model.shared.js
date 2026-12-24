// Models for TOC 8.7–8.10: elementary cellular automata and the gliders of Rule 110, the Game of Life,
// tag systems, and Fractran. All patterns and counts are computed here; the seeds of the Rule 110 gliders come from
// a search of our own for defects between two pieces of background, checked in tests/wave-toc8c.test.mjs.

const mod = (a, n) => ((a % n) + n) % n;

/* ── 8.7: elementary cellular automata ── */
export const outputs = (rule) => Array.from({ length: 8 }, (_, k) => (rule >> k) & 1); // index 4·left + 2·centre + right
/** Rows 0…T from a finite word on an all-white row, cells −T…word+T. The rows outside the light cone are one colour, `outside[t]`. No edge is cut. */
export function growth(rule, word, T) {
  const f = outputs(rule), W = word.length + 2 * T, rows = [], outside = [0]; let row = new Uint8Array(W); [...word].forEach((c, i) => { row[T + i] = c === '1' ? 1 : 0; }); rows.push(row);
  for (let t = 1; t <= T; t++) { const o = outside[t - 1], next = new Uint8Array(W); for (let i = 0; i < W; i++) next[i] = f[4 * (i ? row[i - 1] : o) + 2 * row[i] + (i < W - 1 ? row[i + 1] : o)]; outside.push(f[7 * o]); rows.push(next); row = next; }
  return { rows, outside, W, T };
}
export const ETHER = '00010011011111';
const E14 = [...ETHER].map(Number);
/** The gliders used here, each as the cells between two pieces of background, and the place in the background word where the right piece starts. */
export const SEEDS = { A: ['', 8], B: ['0', 7], C: ['000', 8], D: ['', 3], E: ['0110000', 8], F: ['0011', 3] };
/** Period (steps, cells to the right) and width of each kind, as printed in Figure 5 of Cook 2004; the E here is his E₂, the C his C₁, the D his D₁. */
export const COOK = { A: { p: 3, d: 2, ab: [1, 0], w: 6 }, B: { p: 4, d: -2, ab: [0, 1], w: 8 }, C: { p: 7, d: 0, ab: [1, 1], w: 9 }, D: { p: 10, d: 2, ab: [2, 1], w: 11 }, E: { p: 15, d: -4, ab: [1, 3], w: 13 }, F: { p: 36, d: -4, ab: [4, 6], w: 1 } };
export const widthOf = ([core, at]) => mod(core.length - at, 14);
/** A row of background with seeds in it. Position 0 is the start of the first core; `gaps` are whole background words between seeds. */
export function layOut(seeds, gaps, L, R) {
  const mid = []; let at = 0; const starts = [];
  seeds.forEach(([core, ph], k) => { starts.push(mid.length); mid.push(...[...core].map(Number)); at = ph; if (k < seeds.length - 1) { const n = 14 * gaps[k] + mod(-at, 14); for (let i = 0; i < n; i++) mid.push(E14[(at + i) % 14]); at = mod(at + n, 14); } });
  const row = new Uint8Array(L + mid.length + R); for (let i = 0; i < L; i++) row[i] = E14[mod(i - L, 14)]; row.set(mid, L); for (let i = 0; i < R; i++) row[L + mid.length + i] = E14[(at + i) % 14];
  return { row, zero: L, starts, end: mid.length };
}
/** T steps of Rule 110. The two cut edges spoil one more cell each step; read only cells t … W−1−t of row t. */
export function run110(row, T) { const rows = [row], W = row.length; for (let t = 1; t <= T; t++) { const a = rows[t - 1], b = new Uint8Array(W); for (let i = 1; i < W - 1; i++) b[i] = (a[i] | a[i + 1]) & ~(a[i - 1] & a[i] & a[i + 1]); rows.push(b); } return rows; }
const CODE = new Map(E14.map((_, r) => [E14.reduce((s, __, i) => s * 2 + E14[(r + i) % 14], 0), r]));
/** For each start i the place in the background word if cells i…i+13 are a piece of background, otherwise −1; places are given for cell 0. */
export function phases(row, a = 0, b = row.length) { const out = new Int8Array(row.length).fill(-1); let c = 0; for (let i = a; i < b; i++) { c = ((c << 1) & 16383) | row[i]; if (i >= a + 13) { const r = CODE.get(c); if (r !== undefined) out[i - 13] = mod(r - (i - 13), 14); } } return out; }
/** 1 for cells of long pieces of background, 0 for what stands between them. Where two pieces overlap, the seam and two cells on each side are 0. */
export function quiet(row, a = 0, b = row.length, min = 16) { const p = phases(row, a, b), out = new Uint8Array(row.length); let end = -1, ph = -1; for (let i = a; i < b;) { if (p[i] < 0) { i++; continue; } let j = i; while (j < b && p[j] === p[i]) j++; if (j - i + 13 >= min) { out.fill(1, i, j + 13); if (end > i && ph !== p[i]) out.fill(0, i - 2, Math.min(b, end + 2)); end = j + 13; ph = p[i]; } i = j; } return out; }
/** Pieces of background of at least `min` cells, and what stands between them. */
export function defects(row, a, b, min = 22) {
  const p = phases(row, a, b), runs = []; for (let i = a; i < b;) { if (p[i] < 0) { i++; continue; } let j = i; while (j < b && p[j] === p[i]) j++; if (j - i + 13 >= min) runs.push({ from: i, to: j + 13, ph: p[i] }); i = j; }
  const out = []; for (let k = 1; k < runs.length; k++) { const l = runs[k - 1], r = runs[k]; if (l.ph === r.ph && r.from <= l.to) continue; out.push({ from: Math.min(l.to, r.from), to: Math.max(l.to, r.from), lp: l.ph, rp: r.ph, w: mod(l.ph - r.ph, 14), x: (l.to + r.from) / 2 }); }
  return out;
}
/** Take one defect alone, between endless background, and measure after how many steps and how far away it is the same again. */
export function measure(row, d, max = 100) {
  const pad = 2 * max + 40, n = d.to - d.from, one = new Uint8Array(n + 2 * pad); for (let i = 0; i < one.length; i++) { const x = d.from - pad + i; one[i] = x < d.from ? E14[mod(x + d.lp, 14)] : x < d.to ? row[x] : E14[mod(x + d.rp, 14)]; }
  let r = one; const W = one.length; for (let t = 1; t <= max; t++) { const q = new Uint8Array(W); for (let i = 1; i < W - 1; i++) q[i] = (r[i] | r[i + 1]) & ~(r[i - 1] & r[i] & r[i + 1]); r = q; for (let k = 0; k <= t; k++) for (const s of k ? [k, -k] : [0]) { let ok = true; for (let i = max + 1 + t; ok && i < W - max - 1 - t; i++) ok = r[i] === one[i - s]; if (ok) return { p: t, d: s }; } }
  return null;
}
/** Name by speed and period. A defect that keeps its form but is several gliders side by side has the name of its kind with a number. */
export function nameOf(d, m) {
  if (!m) return null; const is = (k) => COOK[k].p === m.p && COOK[k].d === m.d;
  const tight = (w) => { for (let n = 1; n <= 7; n++) if (mod(n * w, 14) === d.w) return n; return null; };
  if (is('A')) return { kind: 'A', n: tight(6) ?? 1 }; if (is('B')) return { kind: 'B', n: tight(8) ?? 1 };
  for (const [k, widths] of [['C', [9, 3, 11]], ['D', [11, 5]], ['E', [5, 13, 7, 1, 9, 3, 11]], ['F', [1]]]) if (is(k)) return { kind: k, n: widths.includes(d.w) ? 1 : 2 };
  if (m.p === 30 && m.d === -8 && d.w === 7) return { kind: 'Ē', n: 1 }; if (m.p === 12 && m.d === -6 && d.w === 8) return { kind: 'B̄', n: 1 }; return { kind: '?', n: 1 };
}

/** The same glider seen t = 3x+4y steps later and moved back by x units of A and y units of B: its cells between the two pieces of background, the place where the right piece starts, and how many background words further right it begins. */
export function seedLater(seed, x, y) { const t = 3 * x + 4 * y; if (!t) return [...seed, 0]; const { row, zero } = layOut([seed], [], 160 + t, 160 + t), last = run110(row, t)[t], d = defects(last, t, last.length - t)[0], from = d.from - mod(d.from + d.lp, 14), to = Math.max(d.to, from); let core = ''; for (let i = from; i < to; i++) core += last[i]; return [core, mod(to + d.rp, 14), Math.round((from - zero - 2 * x + 2 * y) / 14)]; }
/** The different ways in which two gliders can meet: moves of the second one by whole units of A and B, up to moves by the period of either glider. */
export function ways(a, b) {
  const [p1, q1] = COOK[a].ab, [p2, q2] = COOK[b].ab, D = Math.abs(p1 * q2 - q1 * p2), found = new Map();
  for (let s = 0; found.size < D && s < 40; s++) for (let k = 0; k <= s && found.size < D; k++) { const x = s - k, y = k, key = `${mod(x * q1 - y * p1, D)},${mod(x * q2 - y * p2, D)}`; if (!found.has(key)) found.set(key, [x, y]); }
  return [...found.values()].map(([x, y]) => seedLater(SEEDS[b], x, y));
}
export const speedOf = (k) => COOK[k].d / COOK[k].p;
/** Let two gliders meet and name what is left at the end, from left to right. */
export function collide(a, b, way, { gap = 3, after = 420 } = {}) {
  const second = ways(a, b)[way], T = Math.round((14 * (gap + second[2]) + 24) / (speedOf(a) - speedOf(b))) + after, { row, zero, end } = layOut([SEEDS[a], second], [gap + second[2]], T + 330, T + 330), rows = run110(row, T), last = rows[T];
  const out = defects(last, T, last.length - T).map((d) => { const m = measure(last, d); return { ...d, m, name: nameOf(d, m) }; });
  return { rows, zero, end, T, out, before: [widthOf(SEEDS[a]), widthOf(second)] };
}

/* ── 8.8: the Game of Life on a list of live cells (x to the right, y down) ── */
export const SIZE = 1024, HALF = 512; const near = [-SIZE - 1, -SIZE, -SIZE + 1, -1, 1, SIZE - 1, SIZE, SIZE + 1], count = new Uint8Array(SIZE * SIZE), alive = new Uint8Array(SIZE * SIZE);
export const at = (x, y) => (y + HALF) * SIZE + x + HALF, xOf = (c) => (c & (SIZE - 1)) - HALF, yOf = (c) => (c >> 10) - HALF;
export const cells = (pts) => Int32Array.from(pts, ([x, y]) => at(x, y));
/** One generation. The board is 1024 × 1024, far larger than anything here can reach. */
export function life(list) {
  const seen = []; for (let i = 0; i < list.length; i++) alive[list[i]] = 1;
  for (let i = 0; i < list.length; i++) { const c = list[i]; if (!count[c]) { count[c] = 16; seen.push(c); } for (let k = 0; k < 8; k++) { const q = c + near[k]; if (!count[q]) { count[q] = 16; seen.push(q); } count[q]++; } }
  const out = []; for (const c of seen) { const n = count[c] - 16; if (n === 3 || (n === 2 && alive[c])) out.push(c); count[c] = 0; } for (let i = 0; i < list.length; i++) alive[list[i]] = 0; return Int32Array.from(out);
}
export function runLife(list, T) { const rows = [list]; for (let t = 1; t <= T; t++) rows.push(life(rows[t - 1])); return rows; }
export const later = (list, T) => { for (let t = 0; t < T; t++) list = life(list); return list; };
export const same = (a, b) => { if (a.length !== b.length) return false; const s = new Set(a); return b.every((c) => s.has(c)); };
const draw = (text) => text.split('/').flatMap((l, y) => [...l].map((ch, x) => (ch === 'O' ? [x, y] : null)).filter(Boolean));
export const GUN = draw('........................O/......................O.O/............OO......OO............OO/...........O...O....OO............OO/OO........O.....O...OO/OO........O...O.OO....O.O/..........O.....O.......O/...........O...O/............OO');
export const GLIDER = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]], EATER = draw('OO/O.O/..O/..OO'), BLOCK = [[0, 0], [1, 0], [0, 1], [1, 1]];
export const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]), mirror = (pts, d) => pts.map(([x, y]) => [d - x, y]);
export const points = (list) => Array.from(list, (c) => [xOf(c), yOf(c)]);

/** The newest glider of the gun, still beside it, at every 30th generation. Its lane is x − y = 14. */
export const NEWEST = [[23, 9], [23, 11], [24, 10], [25, 10], [24, 11]];
const gunAt = []; { let g = cells(GUN); for (let t = 0; t < 30; t++) { gunAt.push(points(g)); g = life(g); } }
const has = (list, pts) => { const s = new Set(list); return pts.every((c) => s.has(c)); }, without = (list, pts) => { const s = new Set(pts); return list.filter((c) => !s.has(c)); };
export const READ = 45; // the output is read when a glider of A has gone 45 cells down its lane, 180 generations after it appeared
/** Two guns, mirror images with x ↦ D − x, gun B ahead by `ahead` generations. Word bits switch single gliders off at the mouth of each gun. An eater ends the stream of B. */
export function gate({ A = 15, B = 15, ahead = 7, D = 86, T = 600, beats = 4, keep = true }) {
  const trap = cells(mirror(shift(EATER, 68, 54), D)), a0 = cells(NEWEST), b0 = cells(mirror(NEWEST, D)), end = cells(shift(NEWEST, READ, READ)), bit = (w, k) => (w >> (beats - 1 - (k % beats))) & 1;
  let s = Int32Array.from([...cells(GUN), ...cells(mirror(gunAt[ahead % 30], D)), ...trap]); const rows = [], out = [];
  for (let t = 0; ; t++) {
    if (t && t % 30 === 0 && !bit(A, t / 30 - 1)) s = without(s, a0); if (t && (t + ahead) % 30 === 0 && !bit(B, (t + ahead) / 30 - 1)) s = without(s, b0);
    if (t % 30 === 0 && t >= 210) { const k = t / 30 - 7; out.push({ k, t, a: bit(A, k), b: bit(B, k), got: has(s, end) ? 1 : 0, want: bit(A, k) & (1 - bit(B, k)) }); }
    if (keep || t === T) rows.push(s); if (t >= T) break; s = life(s);
  }
  const debris = has(rows[rows.length - 1], trap) ? 0 : 1; return { rows, out, ok: out.every((o) => o.got === o.want), eater: !debris };
}
/** Two gliders that meet at a right angle, the second a mirror image that is `ahead` generations further on, or behind if negative. */
export function meeting(ahead, odd, T = 260) {
  const one = cells(GLIDER), two = cells(mirror(points(later(cells(shift(GLIDER, -7, -7)), 28 + ahead)), 30 + odd)), rows = [Int32Array.from([...one, ...two])], alone = [one, two]; let touch = null;
  for (let t = 1; t <= T; t++) { rows.push(life(rows[t - 1])); alone.forEach((g, i) => { alone[i] = life(g); }); if (touch === null && !same(rows[t], [...alone[0], ...alone[1]])) touch = t; }
  let calmAt = T; const last = rows[T]; for (let t = T; t >= 2 && same(rows[t - 2], rows[t]); t--) calmAt = t - 2; const gone = rows.findIndex((r) => !r.length);
  const p = points(last), q = points(rows[T - 4] ?? last), glider = p.length === 5 && q.length === 5 && [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dx, dy]) => same(cells(shift(q, dx, dy)), last));
  return { rows, touch, left: last.length, gone: gone < 0 ? null : gone, still: calmAt < T - 2, glider };
}
/** A gun, and a thing put `along` cells down the lane and `off` cells to the side of the place where an eater works. */
export function catcher(kind, along, off, T = 600) {
  const thing = kind === 'none' ? [] : cells(shift(kind === 'eater' ? EATER : BLOCK, 40 + along + off, 26 + along)), rows = runLife(Int32Array.from([...cells(GUN), ...thing]), T);
  const free = rows[T].filter((c) => yOf(c) > 26 + along + 12 && Math.abs(xOf(c) - yOf(c) - 14) <= 4), kept = has(rows[T], thing); let period = null; for (const q of [30, 60, 120]) if (period === null && same(rows[T], rows[T - q])) period = q;
  return { rows, thing, kept, passed: free.length > 0, period, pops: rows.map((r) => r.length) };
}

/* ── 8.9: tag systems ── */
/** Run a tag system: read the first letter, delete v letters, append the production of the letter read. The whole tape is kept; the word after n steps is tape[n·v … ends[n]). Stops when fewer than v letters are left, at the first step n = first + period whose word is an earlier one, or after `max` steps or `long` letters.
 *  Repeats are looked for by comparing with the word saved at step 0, 1, 2, 4, 8 …, which notices a cycle late, but always before 3·(first + period) steps; so the run goes on to 3·max, and everything found after max is dropped. */
export function runTag(v, rules, word, { max = 5000, long = 4e6 } = {}) {
  const code = Object.keys(rules), prod = code.map((c) => Uint8Array.from(rules[c], (x) => code.indexOf(x))); let tape = new Uint8Array(1024 + 2 * word.length), end = 0; for (const c of word) tape[end++] = code.indexOf(c);
  const ends = [end]; let n = 0, head = 0, status = 'on', save = 0, next = 1;
  while (true) {
    if (end - head < v) { status = 'halt'; break; } if (n >= 3 * max || end - head > long) break;
    const p = prod[tape[head]]; if (end + p.length > tape.length) { const t = new Uint8Array(2 * tape.length + p.length); t.set(tape); tape = t; }
    for (let i = 0; i < p.length; i++) tape[end++] = p[i]; head += v; n++; ends.push(end);
    if (end - head === ends[save] - save * v) { let i = 0; const a = save * v, m = end - head; while (i < m && tape[a + i] === tape[head + i]) i++; if (i === m) { status = 'cycle'; break; } }
    if (n === next) { save = n; next *= 2; }
  }
  const len = (k) => ends[k] - k * v, letter = (i) => code[tape[i]], wordAt = (k) => { let s = ''; for (let i = k * v; i < ends[k]; i++) s += code[tape[i]]; return s; };
  let period = null, first = null;
  if (status === 'cycle') { period = n - save; const eq = (a, b) => { if (len(a) !== len(b)) return false; for (let i = 0; i < len(a); i++) if (tape[a * v + i] !== tape[b * v + i]) return false; return true; }; first = 0; while (!eq(first, first + period)) first++; n = first + period; }
  if (n > max) { n = max; status = 'on'; period = first = null; } ends.length = n + 1; let longest = 0; for (let k = 0; k <= n; k++) longest = Math.max(longest, len(k));
  return { v, code, tape, ends, n, status, period, first, longest, len, letter, wordAt };
}
export const COLLATZ = { a: 'cy', c: 'a', y: 'aaa' }, POST = { 0: '00', 1: '1101' };
/** The words made of the letter a only, met in a run of the 3x+1 system. */
export function pureWords(r) { const out = [], a = r.code.indexOf('a'); let other = 0, k = 0; const pre = [0]; /* running count of other letters */ const end = r.ends[r.ends.length - 1], acc = new Uint32Array(end + 1); for (let i = 0; i < end; i++) { if (r.tape[i] !== a) other++; acc[i + 1] = other; } for (; k <= r.n; k++) if (r.len(k) > 0 && acc[r.ends[k]] === acc[k * r.v]) out.push({ step: k, n: r.len(k) }); return out; }
/** In Post's system only every third letter is ever read. The start words of length L with other letters equal to 0: one for each choice of the letters read. */
export const postWord = (L, code) => { let s = ''; for (let i = 0; i < L; i++) s += i % 3 === 0 && (code >> (Math.ceil(L / 3) - 1 - i / 3)) & 1 ? '1' : '0'; return s; };

/* ── 8.10: Fractran, on exponent vectors ── */
export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
export const CONWAY = '17/91 78/85 19/51 23/38 29/33 77/29 95/23 77/19 1/17 11/13 13/11 15/2 1/7 55/1', VARIANT = '17/91 78/85 19/51 23/38 29/33 77/29 95/23 77/19 1/17 11/13 13/11 15/14 15/2 55/1';
export function factors(n) { const e = PRIMES.map(() => 0); PRIMES.forEach((p, i) => { while (n > 1 && n % p === 0) { n /= p; e[i]++; } }); return n === 1 ? e : null; }
export function parseFractions(text, most = 20) {
  const parts = String(text).trim().split(/[\s,;]+/).filter(Boolean); if (!parts.length) return { error: 'type at least one fraction' }; if (parts.length > most) return { error: `at most ${most} fractions` }; const list = [];
  for (const p of parts) { const m = /^(\d{1,6})(?:\/(\d{1,6}))?$/.exec(p); if (!m || !+m[1] || (m[2] !== undefined && !+m[2])) return { error: `“${p.slice(0, 12)}” is not a fraction of positive whole numbers` }; let a = +m[1], b = +(m[2] ?? 1), g = a, h = b; while (h) [g, h] = [h, g % h]; a /= g; b /= g; const up = factors(a), down = factors(b); if (!up || !down) return { error: `${p} has a prime factor above 47` }; list.push({ a, b, up, down }); }
  return { list };
}
export const fits = (e, f) => f.down.every((d, i) => e[i] >= d);
/** One step: the first fraction that gives a whole number, or −1. Changes e. */
export function fracStep(e, list) { for (let k = 0; k < list.length; k++) { const f = list[k]; if (fits(e, f)) { for (let i = 0; i < e.length; i++) e[i] += f.up[i] - f.down[i]; return k; } } return -1; }
export const pureTwo = (e) => e[0] > 0 && e.every((x, i) => i === 0 || x === 0);
/** Run and keep a copy of the exponents every 64 steps, the number of the fraction used at each step, and every pure power of 2. */
export function runFrac(list, start, max) { const e = start.slice(), used = new Int8Array(max), keep = [], powers = []; let n = 0; for (; ; n++) { if (n % 64 === 0) keep.push(e.slice()); if (pureTwo(e)) powers.push({ step: n, k: e[0] }); if (n >= max) break; const k = fracStep(e, list); if (k < 0) return { list, used, keep, powers, n, halted: true, end: e }; used[n] = k; } return { list, used, keep, powers, n, halted: false, end: e }; }
export function atStep(r, n) { const e = r.keep[n >> 6].slice(); for (let t = n & ~63; t < n; t++) { const f = r.list[r.used[t]]; for (let i = 0; i < e.length; i++) e[i] += f.up[i] - f.down[i]; } return e; }

/** Marks in a run of the prime program: every step at which it starts a new candidate n (55/1 is used, state 3ⁿ5ⁿ⁻… ) and every trial “does d divide n?” (state 5ⁿ7ᵈ13). */
export function trials(r, upto) { const out = [], e = r.keep[0].slice(); for (let t = 0; t <= upto; t++) { if (e[5] === 1 && e[2] > 0 && e[3] > 0 && !e[0] && !e[1]) out.push({ step: t, n: e[2], d: e[3] }); if (t < r.n) { const f = r.list[r.used[t]]; for (let i = 0; i < e.length; i++) e[i] += f.up[i] - f.down[i]; } } return out; }
/** Steps from one use of 55/1 to the next, one entry for each candidate, with the exponent of 5 it starts from. */
export function costs(r) { const at = [], last = r.list.findIndex((f) => f.a === 55 && f.b === 1); for (let t = 0; t < r.n; t++) if (r.used[t] === last) at.push(t); return at; }
export const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** Our count of the steps that Conway's list spends on the candidate n; b is the largest divisor of n below n. */
export function priceOf(n) { let b = 1; for (let d = 1; d < n; d++) if (n % d === 0) b = d; let s = 0; for (let d = b; d < n; d++) s += Math.floor(n / d); return (n - 1) + (6 * n + 2) * (n - b) + 2 * s + (b - 1); }
