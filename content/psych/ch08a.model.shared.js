// Models for PSYCH 8.1–8.3: subtraction and additive factors, information and choice time, a race of noisy counters, pointing.
import { abba, bootstrap, cross, differenceCI, exGauss, foreperiod, lineFit, ordered, rng } from './ch08.run.shared.js';
import { DONDERS_ROLL, DONDERS_ROLLS, FORK, MOUSE } from './ch08.data.shared.js';
import { dist, erf } from '../../assets/js/viz/math.js';

export const sum = (a) => a.reduce((s, x) => s + x, 0), mean = (a) => sum(a) / a.length;
export const variance = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)) / (a.length - 1); };
/** Least-squares line; through = true keeps it at zero for x = 0. r2 is taken about the mean in both cases. */
export function line(xs, ys, through = false) {
  const mx = mean(xs), my = mean(ys), slope = through ? sum(xs.map((x, i) => x * ys[i])) / sum(xs.map((x) => x * x)) : sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sum(xs.map((x) => (x - mx) ** 2)), intercept = through ? 0 : my - slope * mx;
  const rest = ys.map((y, i) => y - intercept - slope * xs[i]), sse = sum(rest.map((e) => e * e)); return { slope, intercept, rest, r2: 1 - sse / sum(ys.map((y) => (y - my) ** 2)), rms: Math.sqrt(sse / ys.length) };
}

/* ── 8.1 ── */
export const MS = 1000 / FORK; // ms per vibration of Donders' fork
/** Difference of two means with its 95% interval, both groups with their own spread (Welch). */
export function welch(a, b, level = 0.95) {
  const p = variance(a) / a.length, q = variance(b) / b.length, se = Math.sqrt(p + q), df = (p + q) ** 2 / (p * p / (a.length - 1) + q * q / (b.length - 1)), t = dist.studentT(df).quantile((1 + level) / 2), value = mean(a) - mean(b);
  return { value, se, df, lo: value - t * se, hi: value + t * se };
}
export const TIMED = DONDERS_ROLL.filter((q) => q.vib !== null);
/** Donders' answers of roll XVI B in ms by method, without the trial with number `skip`. */
export const evening = (skip = 0) => Object.fromEntries(['a', 'b', 'c'].map((m) => [m, TIMED.filter((q) => q.method === m && q.n !== skip).map((q) => q.vib * MS)]));
/** c − a and b − c in ms for each roll and for all answers of the evening, from means or from fastest answers (null where not printed). */
export function rollGaps(kind, skip = 0) {
  const R = DONDERS_ROLLS, pick = kind === 'means' ? mean : (x) => Math.min(...x), own = Object.fromEntries(Object.entries(evening(skip)).map(([k, x]) => [k, pick(x) / MS]));
  const one = R.names.map((_, i) => (i === 2 ? own : kind === 'means' ? { a: R.a[i], b: R.b[i], c: R.c[i] } : null)), all = kind === 'means' ? R.all : R.fastest;
  return [...one.map((q, i) => ({ name: R.names[i], q })), { name: 'all 38', q: all }].map(({ name, q }) => ({ name, ca: q ? (q.c - q.a) * MS : null, bc: q ? (q.b - q.c) * MS : null }));
}
/** The reader's three tasks. Only circles are timed, always answered with the same key; n circles for each task, in two blocks. */
export const TASKS = { a: 'Only circles come. Press Circle as soon as one appears.', c: 'Circles and squares come. Press Circle for a circle, nothing for a square.', b: 'Circles and squares come. Press Circle for a circle, Square for a square.' };
export const stageTask = {
  practice: 3, rest: 100, rules: { min: 150, max: 1500 }, gap: 400,
  plan: (r, set) => abba(['a', 'c', 'b'], r).flatMap((task, i) => ordered(cross({ shape: task === 'a' ? ['circle'] : ['circle', 'square'] }, set.n / 2), r).map((q) => ({ ...q, task, block: i, answer: q.shape === 'circle' ? 'circle' : task === 'b' ? 'square' : null }))),
  brief: (q) => TASKS[q.task], columns: 2,
  answers: [{ value: 'square', label: 'Square', keys: ['f', 'ArrowLeft'] }, { value: 'circle', label: 'Circle', keys: ['j', 'ArrowRight'] }],
  phases: (q, r) => [{ name: 'wait', ms: foreperiod(r), loose: true }, { name: 'shape', ms: 1500, go: true }],
  observer: (q, r, set) => { if (q.answer === null && r() > 0.04) return null; const slow = (q.task === 'a' ? 0 : set.see + set.unready) + (q.task === 'b' ? set.choose : 0), ok = q.task !== 'b' || r() > 0.04; return { value: q.answer === null || !ok ? (q.shape === 'circle' ? 'square' : 'circle') : q.answer, rt: exGauss(r, 195 + slow, 30, 45) }; },
};
/** Two factors at two levels. inside: 'stages' (each factor slows its own stage), 'one' (one stage, slowings add), 'times' (one stage of 120 ms, slowings multiply). */
export const CORE = 120;
export const extra = (inside, f, g) => (inside === 'times' ? (f * g) / CORE : 0);
export function factorial({ inside, f, g, n, seed = 1 }) {
  const r = rng(seed * 977 + 5), cells = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const m = 260 + 2 * CORE - 70 + i * f + j * g + i * j * extra(inside, f, g), x = Array.from({ length: n }, () => exGauss(r, m, 40, 70)); return { i, j, true: m + 70, mean: mean(x), se: Math.sqrt(variance(x) / n) }; });
  const [p, q, s, t] = cells, value = t.mean - s.mean - (q.mean - p.mean), se = Math.hypot(...cells.map((c) => c.se)), gap = (hi, lo) => ({ value: hi.mean - lo.mean, half: 1.96 * Math.hypot(hi.se, lo.se) });
  return { cells, easy: gap(q, p), hard: gap(t, s), value, lo: value - 1.96 * se, hi: value + 1.96 * se, truth: extra(inside, f, g) };
}

/* ── 8.2 ── */
/** Average uncertainty in bits. */
export const entropy = (p) => p.reduce((h, q) => (q > 0 ? h - q * Math.log2(q) : h), 0);
export const FORMS = { log: (n) => Math.log2(n), plus: (n) => Math.log2(n + 1), zero: (n) => Math.log2(n + 1), n: (n) => n };
export const formFit = (form, { n, ms }, from = 1) => { const at = n.map((q, i) => i).filter((i) => n[i] >= from), f = line(at.map((i) => FORMS[form](n[i])), at.map((i) => ms[i]), form === 'zero'); return { ...f, at, constants: form === 'zero' ? 1 : 2 }; };
/** The reader's choice task: eight squares in two rows, places 0–3 above, 4–7 below. */
export const KEYS = [...'asdfhjkl'], SETS = { 1: [2], 2: [2, 6], 4: [1, 2, 5, 6], 8: [0, 1, 2, 3, 4, 5, 6, 7] }, COMMON = 2, PER = 20;
/** How often each of the four squares comes in the uneven condition; square 0 is the common one. */
export const uneven = (k) => [k, ...Array(3).fill((PER - k) / 3)];
const answerPlace = (place, map) => (map === 'cross' ? (place + 4) % 8 : place);
export const choiceTask = {
  practice: 2, rest: 100, rules: { min: 150, max: 2500 }, gap: 350, buttons: false,
  plan: (r, set) => {
    const halves = Object.fromEntries(['1', '2', '4', '8', 'uneven'].map((c) => {
      if (c === 'uneven') { const order = [COMMON, 1, 5, 6], list = r.shuffle(uneven(set.common).flatMap((k, i) => Array(k).fill(order[i]))); return [c, [list.slice(0, PER / 2), list.slice(PER / 2)]]; }
      const s = SETS[c], n = c === '8' ? 24 : PER, list = r.shuffle(Array.from({ length: n }, (_, i) => s[i % s.length])); return [c, [list.slice(0, n / 2), list.slice(n / 2)]]; // each square equally often in the two blocks together
    })), seen = {};
    return abba(['1', '2', '4', '8', 'uneven'], r).flatMap((c, block) => { const half = halves[c][(seen[c] = (seen[c] ?? -1) + 1)]; return half.map((place) => ({ set: c, block, place, answer: answerPlace(place, set.map) })); });
  },
  brief: (q, set) => `${{ 1: 'One square is in use', 2: 'Two squares are in use', 4: 'Four squares are in use, equally often', 8: 'All eight squares are in use, equally often', uneven: `Four squares are in use, but ${KEYS[COMMON].toUpperCase()} lights up ${set.common} times in ${PER}` }[q.set]}. Press ${set.map === 'cross' ? 'the square above or below the lit one' : 'the lit square'}.`,
  answers: KEYS.map((k, value) => ({ value, label: k.toUpperCase(), keys: [k] })), tap: (x, y) => (x >= 0 && x < 4 && y >= 0 && y < 2 ? Math.floor(x) + (y >= 1 ? 0 : 4) : null),
  phases: (q, r) => [{ name: 'wait', ms: foreperiod(r, { min: 400, mean: 700, max: 1600 }), loose: true }, { name: 'lit', ms: 2500, go: true }],
  /* mean time of a block = 230 + gain × bits; within the uneven block a rare square costs half of its extra surprise on top */
  observer: (q, r, set) => {
    const p = uneven(set.common).map((k) => k / PER), U = q.set === 'uneven', H = U ? entropy(p) : Math.log2(q.set), own = U ? -Math.log2(q.place === COMMON ? p[0] : p[1]) : H, bits = !U ? H : set.rule === 'places' ? 2 : H + 0.5 * (own - H);
    return { value: r() < 0.03 && q.set !== '1' ? (q.answer + 4) % 8 : q.answer, rt: exGauss(r, 230 - 45 + set.gain * bits, 30, 45) };
  },
};
/** bits: how far the uneven condition lies from the line through the equal ones, read at its bits; right only if times grow in a straight line.
 *  places: uneven condition minus four equal squares, the same number of squares; it needs no line, so a bend cannot upset it. */
export function choiceFit(cells, common, from = 1) {
  const names = ['1', '2', '4', '8'].filter((c) => Number(c) >= from), xs = names.map((c) => Math.log2(c)), list = names.map((c) => cells.get(c) ?? []), U = cells.get('uneven') ?? [], places = differenceCI(U, cells.get('4') ?? [], { B: 1000 }), H = entropy(uneven(common).map((k) => k / PER));
  const all = [...list, U], fit = list.every((a) => a.some((x) => x === x)) ? lineFit(xs, list.map((a) => a.filter((x) => x === x))) : null;
  const draws = [], off = (f, a) => mean(a.at(-1)) - f.intercept - f.slope * H; // one set of draws serves the slope and the distance
  const bits = bootstrap(all, (a) => { const f = lineFit(xs, a.slice(0, -1)), z = off(f, a); draws.push(f.slope); return z; }, { B: 1000 });
  if (bits.lo === null) return { H, slope: { ...bootstrap(list, (a) => lineFit(xs, a).slope, { B: 1000 }), intercept: fit?.intercept ?? null }, bits, places };
  const [own, ...rest] = draws, v = rest.sort((a, b) => a - b), at = (p) => { const h = p * (v.length - 1), i = Math.floor(h); return v[i] + (h - i) * ((v[i + 1] ?? v[i]) - v[i]); };
  return { H, slope: { ...bits, value: own, lo: at(0.025), hi: at(0.975), intercept: fit.intercept }, bits, places };
}

/* a race: n counters collect noisy evidence (noise 1 per unit of time), the right one with drift 1, the others with none; the first at h answers */
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const first = (h, t) => (h / Math.sqrt(2 * Math.PI * t ** 3)) * Math.exp(-((h - t) ** 2) / (2 * t));
const runs = (h, t) => { const s = Math.sqrt(t); return Math.max(0, Phi((h - t) / s) - Math.exp(2 * h) * Phi((-h - t) / s)); }; // the right one has not arrived by t
const rests = (h, t) => erf(h / Math.sqrt(2 * t)); // a wrong one has not arrived by t
/** Share of errors and mean time of the first arrival, by the trapezoid rule on a logarithmic time axis. */
export function race(n, h, steps = 120) {
  const a = Math.log(h * h * 1e-3 + 1e-6), b = Math.log(4 * h + 60); let right = 0, time = 0;
  for (let i = 0; i <= steps; i++) { const t = Math.exp(a + ((b - a) * i) / steps), w = (i % steps ? 1 : 0.5) * ((b - a) / steps) * t, q = rests(h, t) ** (n - 1); right += w * first(h, t) * q; time += w * runs(h, t) * q; }
  return { error: Math.max(0, 1 - right), time: time + Math.exp(a) };
}
/** Bound at which n counters make the wanted share of errors. */
export function bound(n, error, from = 0.02) { let lo = from, hi = 14; for (let i = 0; i < 26; i++) { const h = (lo + hi) / 2; if (race(n, h).error > error) lo = h; else hi = h; } return (lo + hi) / 2; }
export const FIELD = [2, 3, 4, 5, 6, 8, 10, 12, 16];
/** keep = 'errors': the bound rises so that errors stay; keep = 'bound': it stays where n = 2 has that share of errors. */
export function raceCurve(keep, error) { const h2 = bound(2, error); let h = h2; return FIELD.map((n) => { if (keep === 'errors' && n > 2) h = bound(n, error, h); return { n, h, ...race(n, h) }; }); }
/** One race for the picture, in small steps; it ends at the first arrival. */
export function raceFilm(n, h, seed, dt = 0.01) {
  const r = rng(seed * 131 + n), x = new Float64Array(n), paths = Array.from({ length: n }, () => [0]); let winner = -1, k = 0;
  while (winner < 0 && k < 20000) { k++; for (let i = 0; i < n; i++) { x[i] += (i === 0 ? dt : 0) + Math.sqrt(dt) * r.normal(); if (winner < 0 || x[i] > x[winner]) if (x[i] >= h) winner = i; } if (k % 4 === 0 || winner >= 0) for (let i = 0; i < n; i++) paths[i].push(x[i]); }
  return { paths, step: 4 * dt, end: k * dt, winner };
}

/* ── 8.3 ── */
export const WIDE = Math.sqrt(2 * Math.PI * Math.E); // 4.133: effective width per standard deviation of the landing points
export const ID = { fitts: (a, w) => Math.log2((2 * a) / w), welford: (a, w) => Math.log2(a / w + 0.5), shannon: (a, w) => Math.log2(a / w + 1), effective: (a, w, we) => Math.log2(a / we + 1), distance: (a) => Math.log2(a) };
/** Landing points of one session and cell: `along` is positive beyond the middle of the bar, `way` is the distance from the landing point before.
 *  The first click of a cell has no known start. */
export function clicks(session, cell, part = 'all') {
  const c = MOUSE[session].cells[cell], out = []; for (let i = 1; i < 15; i++) { const same = c.side[i] === c.side[i - 1]; if (part === 'all' || (part === 'same') === same) out.push({ ms: c.ms[i], dx: c.dx[i], dy: c.dy[i], side: c.side[i], way: Math.abs(((c.side[i] - c.side[i - 1]) * c.a) / 2 + c.dx[i] - c.dx[i - 1]), along: c.dx[i] * c.side[i], hit: c.dx[i] >= -c.w / 2 && c.dx[i] < c.w / 2, still: same && c.dx[i] === c.dx[i - 1] && c.dy[i] === c.dy[i - 1] }); } return out;
}
export const GROUPS = { alternate: MOUSE.flatMap((q, i) => (q.order === 'alternate' ? [i] : [])), random: MOUSE.flatMap((q, i) => (q.order === 'random side' ? [i] : [])) };
/** Clicks inside and outside the bar in 24 classes from −1.5 to 1.5 bar widths. A click exactly on an edge goes to the side on which it was counted. */
export function landing(hits, w) {
  const inside = Array(24).fill(0), outside = Array(24).fill(0); let beyond = 0;
  for (const q of hits) { const u = q.along / w; if (Math.abs(u) > 1.5) { beyond++; continue; } let i = Math.min(23, Math.floor((u + 1.5) * 8)); if (q.hit) i = Math.min(15, Math.max(8, i)); else if (i >= 8 && i < 16) i = u < 0 ? 7 : 16; (q.hit ? inside : outside)[i]++; }
  return { inside, outside, beyond };
}
/** Mean time, misses and effective difficulty of the 16 cells. Effective width and the distance really covered are taken per session and cell, then averaged. */
export function mouseCells(sessions, part = 'all') {
  return MOUSE[0].cells.map(({ a, w }, cell) => {
    const each = sessions.map((s) => clicks(s, cell, part)), all = each.flat(), eff = each.filter((q) => q.length > 2).map((q) => { const al = q.map((p) => p.along), we = WIDE * Math.sqrt(variance(al)), ide = Math.log2(mean(q.map((p) => p.way)) / we + 1); return { we, ide, tp: (1000 * ide) / mean(q.map((p) => p.ms)) }; });
    return { a, w, cell, n: all.length, ms: mean(all.map((p) => p.ms)), misses: all.filter((p) => !p.hit).length, we: mean(eff.map((q) => q.we)), ide: mean(eff.map((q) => q.ide)), tp: mean(eff.map((q) => q.tp)) };
  });
}
export const difficulty = (form, c) => (form === 'effective' && c.ide !== undefined ? c.ide : ID[form](c.a, c.w, c.we));
export function pointingFit(form, cells, shift = 0) {
  const x = cells.map((c) => difficulty(form, c) + shift), f = line(x, cells.map((c) => c.ms)), rates = cells.map((c, i) => (1000 * x[i]) / c.ms); return { ...f, x, rates, rate: mean(rates), inverse: 1000 / f.slope };
}
/** The reader's pointing task on a field 120 wide: two distances, three widths, each in one run of twelve taps. */
export const NEAR = 32, FAR = 76, TAPS = 12;
export const pointTask = {
  chain: true, practice: 2, rest: 100, rules: { min: 80, max: 3000 }, track: false, answers: [],
  plan: (r, set) => r.shuffle(cross({ d: [NEAR, FAR], w: [set.w, 2 * set.w, 4 * set.w] })).flatMap((q, block) => Array.from({ length: TAPS }, (_, i) => ({ ...q, block, side: i % 2 ? 1 : -1 }))),
  brief: () => 'Tap the two bars in turn, the bright one next.', starter: (q) => ({ ...q, side: -q.side }), tap: (x, y) => ({ x, y }),
  judge: (a, q) => Math.abs(a.x - (q.side * q.d) / 2) <= q.w / 2, phases: () => [{ name: 'aim', ms: 5000, go: true }],
  observer: (q, r, set) => { const x = (q.side * q.d) / 2 + r.normal(0, q.w * set.scatter); return { value: { x, y: 5 }, x, y: 5, rt: exGauss(r, 60 + set.gain * ID.shannon(q.d, q.w), 35, 45) }; },
};
/** The six conditions of a pointing session: times of the hits, landing points of all taps that the rules keep. */
export function pointCells(rows) {
  const map = new Map(); for (const q of rows) { const key = `${q.trial.d} ${q.trial.w}`; if (!map.has(key)) map.set(key, { a: q.trial.d, w: q.trial.w, rows: [] }); const keep = q.drop === null || q.drop === 'wrong', hit = q.drop === null; map.get(key).rows.push(keep ? { rt: q.rt, hit, along: (q.x - (q.trial.side * q.trial.d) / 2) * q.trial.side } : NaN); }
  return [...map.values()].sort((p, q) => p.a / p.w - q.a / q.w);
}
/** Bits per second of one condition with the effective width and the distance really covered (each tap ends one way and starts the next, so the
 *  mean overshoot counts twice), from all kept taps, hits and misses. */
export const effectiveRate = (a, taps) => (1000 * Math.log2((a + 2 * mean(taps.map((p) => p.along))) / (WIDE * Math.sqrt(variance(taps.map((p) => p.along)))) + 1)) / mean(taps.map((p) => p.rt));
/** Interval turned about its value (basic bootstrap). Trials drawn again scatter less than the trials themselves, which lifts a rate made with
 *  effective widths; read off directly, the interval held the truth in only 65% of simulated sessions, turned about in 91 to 93%. */
const reflected = (ci) => (ci.lo === null ? ci : { ...ci, lo: 2 * ci.value - ci.hi, hi: 2 * ci.value - ci.lo });
/** Line through the times of the hits over log2(D/W + 1) with the printed widths, the mean of ID/MT from the same numbers, and the mean of effectiveRate. */
export function pointResult(cells) {
  const times = cells.map((c) => c.rows.map((p) => (p === p && p.hit ? p.rt : NaN))), ok = cells.map((c, i) => i).filter((i) => times[i].some((x) => x === x)), xs = ok.map((i) => ID.shannon(cells[i].a, cells[i].w)), use = ok.map((i) => times[i]);
  const points = ok.map((i, k) => { const al = cells[i].rows.filter((p) => p === p).map((p) => p.along / cells[i].w); return { a: cells[i].a, w: cells[i].w, x: xs[k], ci: bootstrap([times[i]], ([z]) => mean(z), { B: 600 }), along: al, misses: cells[i].rows.filter((p) => p === p && !p.hit).length, n: al.length, middle: mean(al), wide: al.length > 4 ? WIDE * Math.sqrt(variance(al)) : null }; });
  const enough = use.length > 2; return { points, slope: enough ? { ...bootstrap(use, (a) => lineFit(xs, a).slope, { B: 1000 }), intercept: lineFit(xs, use.map((a) => a.filter((x) => x === x))).intercept } : null, rate: enough ? bootstrap(use, (a) => mean(a.map((z, k) => (1000 * xs[k]) / mean(z))), { B: 1000 }) : null, effective: enough ? reflected(bootstrap(ok.map((i) => cells[i].rows), (a) => mean(a.map((z, k) => effectiveRate(cells[ok[k]].a, z))), { B: 1000 })) : null };
}
