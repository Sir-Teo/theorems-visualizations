// Visualizations for GEOG 9.9 (rank and size of cities) and 9.10 (random proportionate growth). Models: ch09d.model.shared.js; data: ch09d.data.shared.js, ch09d.growth.shared.js.
import * as M from './ch09d.model.shared.js';
import { UN, PLACES, METROS, AUERBACH } from './ch09d.data.shared.js';
import { US_GROWTH, UN_GROWTH } from './ch09d.growth.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const geom = (a, b, n, f) => seq(Math.log(a), Math.log(b), n, (u) => f(Math.exp(u)));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const table = (make) => { const T = {}; return (k) => (T[k] ??= make(k)); };
const fixed = (x, d = 2) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const signed = (x, d = 2) => (Number(Math.abs(x).toFixed(d)) === 0 ? fixed(0, d) : (x > 0 ? '+' : '') + fixed(x, d));
const count = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',');
const people = (x) => `${count(x)} ${Math.round(x) === 1 ? 'person' : 'people'}`;
const band = (s, pts, color) => { if (pts.length > 1) s.poly([...pts.map((p) => [p[0], p[2]]), ...pts.toReversed().map((p) => [p[0], p[1]])], { fill: color, fillAlpha: 0.2, stroke: false }); };
const SIZES = [[1e3, '1k'], [1e4, '10k'], [1e5, '100k'], [1e6, '1M'], [1e7, '10M']], LINE = { rank: 'orange', hill: 'teal' };

/* ── 9.9 ── */
const NAMES = { USA: 'USA', CHN: 'China', IND: 'India', BRA: 'Brazil', JPN: 'Japan', DEU: 'Germany', GBR: 'Britain', FRA: 'France', NGA: 'Nigeria', THA: 'Thailand', A: 'Germany 1910' };
const plain = (name) => name.match(/\((.+)\)/)?.[1] ?? name;
const list = table((key) => { const [c, y] = key.split('|'), [text, names] = c === 'A' ? [null, AUERBACH[1]] : UN[c][y], sizes = c === 'A' ? Float64Array.from(AUERBACH[0], (x) => x * 1000) : M.unpack(text, 100); return { sizes, names: names.map(plain), fits: M.tailFits(sizes), rest: M.tailFits(sizes.subarray(1)) }; });
const DEFS = { legal: ['legal places', () => M.unpack(PLACES[0])], metro: ['metropolitan areas', () => M.unpack(METROS[0])], un: ['UN cities', () => M.unpack(UN.USA[2025][0], 100)] };
const usa = table((k) => { const sizes = DEFS[k][1](); return { sizes, fits: M.tailFits(sizes) }; });
/** Ranks to draw or to sample: every one at first, then evenly on the log axis. */
const ranks = (N, from = 1, n = 170) => [...new Set(geom(from, N, n, (x) => Math.min(N, Math.round(x))))];
const pair = (z) => `ζ = **${fixed(z.rank)} ± ${fixed(1.96 * z.rankSe)}** from the line, **${fixed(z.hill)} ± ${fixed(1.96 * z.hillSe)}** from Hill’s formula`;
const verdict = (z) => { const a = M.covers(z.rank, z.rankSe), b = M.covers(z.hill, z.hillSe); return a && b ? (1.96 * z.rankSe > 0.25 ? 'Both agree with 1, but there are too few cities for a sharp test.' : 'Both agree with 1.') : a || b ? `Only ${a ? 'the line' : 'Hill’s formula'} agrees with 1: the answer depends on the method.` : 'Neither agrees with 1.'; };
/** Limit for the gain that a true power law passes in 5% of samples (found by simulation; see the test file). */
export const gainLimit = (n) => 1.5 + 2 / Math.sqrt(n);

export function rankViz(v) {
  const mode = v.select('show', [{ value: 'world', label: 'country by country' }, { value: 'def', label: 'what is a city?' }, { value: 'curve', label: 'line or curve?' }], 'world', { onChange: () => top.set(top.value) });
  const land = v.select('country', Object.entries(NAMES).map(([value, label]) => ({ value, label: value === 'A' ? 'Auerbach’s Germany' : label })), 'FRA'), year = v.select('year', [{ value: '1975', label: '1975' }, { value: '2025', label: '2025' }], '2025');
  const cut = v.slider('smallest city counted (people)', 5e4, 1e6, 5e4, { log: true, fmt: (x) => count(x) }), product = v.toggle('multiply rank by size, as Auerbach did', false);
  const def = v.select('a city is', Object.entries(DEFS).map(([value, [label]]) => ({ value, label: value === 'legal' ? 'a legal place' : value === 'metro' ? 'a metropolitan area' : 'a UN city' })), 'legal', { onChange: () => top.set(top.value) });
  const most = () => (mode.value === 'curve' ? 19475 : { legal: 19475, metro: 387, un: 348 }[def.value]), top = v.slider('largest places counted', 20, 19475, 135, { log: true, fmt: (x) => count(Math.min(most(), Math.round(x))) });
  const S = panel(v, 'Rank and size', { x: [4e4, 5e7], y: [0.7, 4000], xlog: true, ylog: true, xlabel: 'people in the city', ylabel: 'rank', weight: 1.35, xticks: SIZES }), F = panel(v, 'The exponent, country by country', { x: [0, 2.8], y: [-0.7, 10.7], xlabel: 'exponent ζ, with 95% intervals', gutter: { l: 92, r: 12, t: 10, b: 42 }, yticks: Object.values(NAMES).map((n, i) => [10 - i, n]) });
  const E = panel(v, 'The exponent depends on where you stop', { x: [18, 2e4], y: [0, 2.4], xlog: true, xlabel: 'number of largest places counted', ylabel: 'exponent ζ' }), G = panel(v, 'What a curve gains over a straight line', { x: [18, 2e4], y: [0.05, 1e5], xlog: true, ylog: true, xlabel: 'number of largest places counted', ylabel: 'log-likelihood gain (0.1: none)' });
  const gains = memo(() => { const s = usa('legal').sizes; return ranks(s.length, 20, 44).map((n) => [n, Math.max(0.1, M.bendTop(s, n).gain)]); });
  const shape = memo(() => M.logMoments(usa('legal').sizes)), fall = (c, z, n, s0, x) => n * Math.exp(-z * Math.log(x / s0)) * c;
  let read = '';
  v.render(() => {
    const m = mode.value; vis([land, cut, product], m === 'world'); vis([year], m === 'world' && land.value !== 'A'); vis([def], m === 'def'); vis([top], m !== 'world'); show(F, m === 'world'); show(E, m === 'def'); show(G, m === 'curve');
    if (m === 'world') {
      const c = land.value, y = c === 'A' ? '1910' : year.value, L = list(`${c}|${y}`), n = M.countAbove(L.sizes, cut.value), z = M.fitTop(L.fits, n), p = product.value, h = (r, s) => (p ? (r * s) / 1e6 : r);
      S.setTitle(p ? 'Rank times size' : 'Rank and size'); S.setTicks(SIZES, null); S.setLabels('people in the city', p ? 'rank × size (million)' : 'rank: cities at least this large'); S.setView([4e4, 5e7], p ? [0.2, 300] : [0.7, 4000]);
      for (const k in UN) if (k !== c) { const q = list(`${k}|${year.value}`).sizes; S.path(ranks(q.length, 1, 90).map((r) => [q[r - 1], h(r, q[r - 1])]), { color: 'muted', width: 1, alpha: 0.55 }); }
      const pts = (a, b) => ranks(L.sizes.length, 1, 260).filter((r) => r > a && r <= b).map((r) => [L.sizes[r - 1], h(r, L.sizes[r - 1])]); if (n < L.sizes.length) S.dots(pts(Math.max(1, n), L.sizes.length), { color: 'accent', r: 2, alpha: 0.35 }); if (n > 1) S.dots(pts(1, n), { color: 'accent', r: 3 });
      const s0 = Math.max(cut.value, L.sizes[Math.max(0, n - 1)]), nn = Math.max(1, n), line = (f) => geom(cut.value, L.sizes[0] * 1.3, 40, (x) => [x, h(f(x), x)]);
      S.path(line((x) => fall(1, 1, nn, s0, x)), { color: 'green', dash: true, width: 2 });
      if (z) { S.path(line((x) => Math.exp(z.level) * x ** -z.rank), { color: LINE.rank, width: 2.2 }); S.path(line((x) => fall(1, z.hill, n, s0, x)), { color: LINE.hill, width: 2.2 }); }
      S.dot(L.sizes[0], h(1, L.sizes[0]), { color: 'gold', r: 6.5, label: L.names[0], labelPos: 'nw', labelColor: 'ink' });
      const rows = Object.keys(NAMES).map((k) => { const q = list(`${k}|${k === 'A' ? 1910 : year.value}`); return M.fitTop(q.fits, M.countAbove(q.sizes, cut.value)); });
      F.setView([0, Math.max(1.8, ...rows.map((w) => (w ? 0.1 + Math.max(w.rank + 1.96 * w.rankSe, w.hill + 1.96 * w.hillSe) : 0)))], [-0.7, 10.7]); F.hband(10 - Object.keys(NAMES).indexOf(c) - 0.45, 10 - Object.keys(NAMES).indexOf(c) + 0.45, { color: 'accent', alpha: 0.16 });
      rows.forEach((w, i) => { if (!w) { F.text('too few', 0.1, 10 - i, { color: 'muted', size: 12, baseline: 'middle' }); return; } for (const [e, y] of [['rank', 10.17 - i], ['hill', 9.83 - i]]) { F.line(w[e] - 1.96 * w[`${e}Se`], y, w[e] + 1.96 * w[`${e}Se`], y, { color: LINE[e], width: 2.2 }); F.dot(w[e], y, { color: LINE[e], r: 3.5 }); } });
      F.vline(1, { color: 'green', dash: true, width: 2 });
      const ok = rows.filter(Boolean), both = ok.filter((w) => M.covers(w.rank, w.rankSe) && M.covers(w.hill, w.hillSe)).length, ratio = L.sizes[0] / L.sizes[1], less = M.fitTop(L.rest, n - 1);
      v.legend([['accent', 'cities counted', { dot: true }], ['gold', 'the largest city', { dot: true }], ['muted', `the other countries, ${year.value}`], ['green', 'Zipf: ζ = 1', { dash: true }], ...(ok.length ? [[LINE.rank, 'fit of ln(rank − ½)'], [LINE.hill, 'Hill’s formula']] : [])]);
      read = `**${c === 'A' ? 'Germany 1910, Auerbach’s table' : `${NAMES[c]} ${y}`}:** ${n === 1 ? '1 city' : `${n ? count(n) : 'no'} cities`} of ${count(cut.value)} people or more. ${z ? `${pair(z)}. ${verdict(z)}` : `Fewer than ${M.MIN_CITIES} are not fitted.`}\n${L.names[0]} is ${fixed(ratio, ratio < 10 ? 2 : 1)} times as large as ${L.names[1]}. Where Zipf’s law holds exactly, chance alone gives a ratio this large or larger in ${fixed(100 / ratio, ratio > 20 ? 1 : 0)}% of countries.${less && z ? ` Without ${L.names[0]} the line gives ${fixed(less.rank)}.` : ''}\n${ok.length ? `At this cutoff ${ok.length === 11 ? 'all 11 lists' : `${ok.length} of the 11 lists`} can be fitted; both methods agree with 1 in ${both} of them.` : 'No list has enough cities above this cutoff.'}`;
      return;
    }
    const N = most(), n = Math.min(N, Math.round(top.value)), at = m === 'curve' ? 'legal' : def.value, L = usa(at), s = L.sizes, z = M.fitTop(L.fits, n), s0 = s[n - 1]; S.setTitle(m === 'def' ? 'US cities, 2024–2025' : 'US legal places, 2024'); S.setLabels('people in the city', 'rank: places at least this large');
    if (m === 'def') {
      S.setTicks(SIZES, null); S.setView([1e3, 5e7], [0.7, 3e4]);
      for (const k in DEFS) if (k !== at) { const q = usa(k); S.path(ranks(q.sizes.length).map((r) => [q.sizes[r - 1], r]), { color: 'muted', width: 1.8 }); E.path(ranks(q.sizes.length, 20, 90).map((r) => [r, q.fits.rank[r]]), { color: 'muted', width: 1.8 }); }
      const pts = (a, b) => ranks(N, 1, 220).filter((r) => r > a && r <= b).map((r) => [s[r - 1], r]); S.dots(pts(n, N), { color: 'accent', r: 1.8, alpha: 0.35 }); S.dots(pts(0, n), { color: 'accent', r: 3 });
      const line = (f) => geom(s0, s[0] * 1.3, 40, (x) => [x, f(x)]); S.path(line((x) => fall(1, 1, n, s0, x)), { color: 'green', dash: true, width: 2 }); S.path(line((x) => Math.exp(z.level) * x ** -z.rank), { color: LINE.rank, width: 2.2 }); S.path(line((x) => fall(1, z.hill, n, s0, x)), { color: LINE.hill, width: 2.2 });
      for (const e of ['rank', 'hill']) { const q = ranks(N, 20, 120).map((r) => { const w = M.fitTop(L.fits, r), d = 1.96 * w[`${e}Se`]; return [r, w[e] - d, w[e] + d, w[e]]; }); band(E, q, LINE[e]); E.path(q.map((p) => [p[0], p[3]]), { color: LINE[e], width: 2.5 }); }
      E.hline(1, { color: 'green', dash: true, width: 2 }); E.vline(n, { color: 'gold', width: 2 });
      v.legend([['accent', `${DEFS[at][0]} counted`, { dot: true }], ['muted', 'the other two definitions'], ['green', 'Zipf: ζ = 1', { dash: true }], [LINE.rank, 'fit of ln(rank − ½), 95% band'], [LINE.hill, 'Hill’s formula, 95% band'], ['gold', 'where you stop']]);
      const other = Object.keys(DEFS).filter((k) => k !== at).map((k) => { const w = usa(k), r = Math.min(n, w.sizes.length); return `${fixed(w.fits.rank[r])} for ${r < n ? `all ${r}` : 'as many'} ${DEFS[k][0]}`; });
      let cross = 0; for (let r = 20; r <= N; r++) if (L.fits.rank[r] >= 1) cross = r;
      read = `**The ${count(n)} largest ${DEFS[at][0]}**, down to ${people(s0)}: ${pair(z)}. ${verdict(z)}\nThe line gives ${other.join(' and ')}.\n${cross && cross < N ? `Stop at the ${count(cross)} largest ${DEFS[at][0]} and the line gives ζ = 1.00. Stopping elsewhere gives another value, so a single fit with ζ ≈ 1 proves little.` : ''}`;
      return;
    }
    const w = shape('x'), P = (x) => M.upper((Math.log(x) - w.mean) / w.sd), logn = (x) => N * P(x), side = (x, k) => Math.min(N, Math.max(0.01, Math.sqrt(logn(x)) + k * 0.98 * Math.sqrt(1 - P(x))) ** 2); S.setTicks([[10, '10'], ...SIZES], null); S.setView([10, 3e7], [0.7, 3e4]);
    band(S, geom(10, 3e7, 120, (x) => [x, side(x, -1), side(x, 1)]), 'purple'); S.path(geom(10, 3e7, 120, (x) => [x, Math.max(1e-3, logn(x))]), { color: 'purple', width: 2 }); S.dots(ranks(N, 1, 240).map((r) => [s[r - 1], r]), { color: 'accent', r: 2.6 });
    const b = M.bendTop(s, n), Z = (a, q) => Math.exp(M.lnZ(a, q)), tail = (x) => { const u = Math.log(x / s0); return b.b < 1e-9 ? Math.exp(-u / (1 / b.a)) : Math.exp(-b.a * u - b.b * u * u) * Z(b.a + 2 * b.b * u, b.b) / Z(b.a, b.b); }, lim = gainLimit(n), bent = b.gain > lim;
    S.path(geom(10, 3e7, 60, (x) => [x, fall(1, z.hill, n, s0, x)]), { color: LINE.hill, width: 1.5, dash: true }); S.path(geom(s0, 3e7, 60, (x) => [x, fall(1, z.hill, n, s0, x)]), { color: LINE.hill, width: 2.5 }); S.path(geom(s0, 3e7, 60, (x) => [x, Math.max(1e-3, n * tail(x))]), { color: 'pink', width: 2.5, dash: [7, 4] }); S.vline(s0, { color: 'gold', width: 2 });
    G.path(gains('x'), { color: 'pink', width: 2.5 }); G.path(geom(20, 19475, 40, (x) => [x, gainLimit(x)]), { color: 'red', dash: true, width: 2 }); G.vline(n, { color: 'gold', width: 2 }); G.dot(n, Math.max(0.1, b.gain), { color: 'gold', r: 6.5 });
    v.legend([['accent', 'US legal places, 2024', { dot: true }], [LINE.hill, 'best power law for the places counted'], ['pink', 'best curve (cut lognormal) for them, and its gain', { dash: true }], ['purple', 'lognormal for all places, 95% band'], ['red', 'limit: a true power law passes it in 5% of samples', { dash: true }], ['gold', 'where you stop']]);
    const e = logn(s0), miss = n < side(s0, -1) || n > side(s0, 1);
    read = `**The ${count(n)} largest legal places**, down to ${people(s0)}. Best power law: ζ = **${fixed(z.hill)} ± ${fixed(1.96 * z.hillSe)}**. A curve gains **${b.gain < 0.05 ? 'nothing' : b.gain < 100 ? fixed(b.gain, 1) : count(b.gain)}**; the limit is ${fixed(lim, 1)}. ${bent ? 'The points bend: a power law is rejected here.' : 'No bend can be shown: a straight line is good enough here.'}\nA lognormal through all ${count(N)} places expects ${count(e)} above this size (95% range ${count(side(s0, -1))} to ${count(side(s0, 1))}). There are ${count(n)}, so it ${miss ? '**misses** here' : 'fits here'}.`;
  });
  v.readout(() => read);
}

/* ── 9.10 ── */
const CITIES = 2400, TOP = 240, STEPS = 160, DECADES = 100, SMALL = 1e-3;
const falling = (a) => Float32Array.from(a).sort().reverse();
const FIELD = { US: ['US legal places', '2010–2020', 10], CHN: ['China', '2000–2025', 25], IND: ['India', '2000–2025', 25], NGA: ['Nigeria', '2000–2025', 25], BRA: ['Brazil', '2000–2025', 25], JPN: ['Japan', '2000–2025', 25], GBR: ['Britain', '2000–2025', 25] };
const DOUBLING = Math.LN2;
const field = table((k) => {
  const q = M.unpackGrowth(k === 'US' ? US_GROWTH : UN_GROWTH[k]), n = q.size.length, x = Float64Array.from(q.size, Math.log), y = q.g.map((g) => (100 * g) / FIELD[k][2]), from = (c) => { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (q.size[m] < c) a = m + 1; else b = m; } return a; };
  const curve = geom(k === 'US' ? 1 : 5e4, 2.5e5, k === 'US' ? 36 : 14, (c) => { const r = M.regress(x, y, from(c)); return [c, (r.slope - 1.96 * r.robust) * DOUBLING, (r.slope + 1.96 * r.robust) * DOUBLING, r.slope * DOUBLING]; });
  return { ...q, x, y, n, from, curve };
});
export function growthViz(v) {
  let seed = 1, was = false;
  const mode = v.select('show', [{ value: 'floor', label: 'random growth, with and without a floor' }, { value: 'ladder', label: 'double or halve' }, { value: 'real', label: 'do real cities obey?' }], 'floor', { onChange: () => { if (mode.value === 'real') { was = was || v.playing; v.pause(); } else if (was) { was = false; v.play(); } } });
  const floor = v.slider('floor ÷ mean city size', 0.02, 0.6, 0.2, { step: 0.01, decimals: 2 }), sigma = v.slider('spread of growth in ten years, σ', 0.1, 0.5, 0.3, { step: 0.01, decimals: 2 }), again = v.button('New luck', () => { seed = (seed % 9999) + 1; });
  v.shareState('growth seed', { get: () => seed, set: (x) => { seed = x; }, validate: (x) => Number.isInteger(x) && x > 0 && x < 10000 });
  const chance = v.slider('chance of doubling', 6, 15, 10, { int: true, fmt: (k) => `${Math.round(k)} in 30` });
  const data = v.select('cities', Object.entries(FIELD).map(([value, [label]]) => ({ value, label })), 'US', { onChange: () => cut.set(cut.value) }), least = () => (data.value === 'US' ? 1 : 5e4), cut = v.slider('smallest starting size counted', 1, 2.5e5, 1, { log: true, fmt: (x) => count(Math.max(least(), x)) });
  const S = panel(v, 'Rank and size now', { x: [SMALL, 2e3], y: [0.8, 3500], xlog: true, ylog: true, xlabel: 'size ÷ mean size', ylabel: 'rank', weight: 1.25 }), T = panel(v, 'Exponent of the 240 largest', { x: [0, DECADES], y: [0, 4], xlabel: 'decades since all were equal', ylabel: 'exponent ζ' }), Z = panel(v, 'The floor sets the exponent', { x: [0, 0.65], y: [0, 4], xlabel: 'floor ÷ mean city size', ylabel: 'exponent ζ' });
  const powers = [0, 2, 4, 6, 8, 10].map((k) => [k, String(2 ** k)]), B = panel(v, 'Cities on each step of the ladder', { x: [-0.7, 11.7], y: [0, 820], xlabel: 'size of the city (the floor is 1)', ylabel: 'cities out of 1,000', xticks: powers }), Q = panel(v, 'Cities at least this large', { x: [0.8, 5000], y: [0.2, 1400], xlog: true, ylog: true, xlabel: 'size of the city', ylabel: 'cities out of 1,000' });
  const D = panel(v, 'Growth against size', { x: [1, 2e7], y: [-5, 6], xlog: true, xlabel: 'people at the start', ylabel: 'growth (% a year)', weight: 1.35, xticks: [[1, '1'], [100, '100'], [1e4, '10k'], [1e6, '1M']] }), C = panel(v, 'What twice the size adds to growth', { x: [1, 3e5], y: [-0.45, 0.45], xlog: true, xlabel: 'smallest starting size counted', ylabel: '% a year', xticks: [[1, '1'], [100, '100'], [1e4, '10k'], [1e5, '100k']] });
  const steady = seq(0, 0.65, 60, (f) => [f, M.floorExponent(f)]), few = seq(0.005, 0.65, 50, (f) => [f, M.finiteExponent(f, CITIES)]), one = M.normalSlope(1, TOP / CITIES, CITIES);
  const marks = Array.from({ length: STEPS / 5 }, (_, i) => 5 * (i + 1)), when = (k) => (k * DECADES) / STEPS, luck = memo((sd) => { const L = M.cityLuck({ n: CITIES, steps: STEPS, seed: sd }); return { ...L, unit: marks.map((k) => M.topSlope(falling(L.walk[k]), TOP)) }; });
  const run = memo((L, f, s) => { const held = M.heldCities(L, s, f); return { held, A: marks.map((k) => [when(k), M.topSlope(falling(held[k]), TOP)]), Y: marks.map((k, i) => [when(k), L.unit[i] / s]) }; }), now = memo((L, r, s, k) => ({ held: falling(r.held[k]), free: falling(M.freeCities(L, s, k)) }));
  const picks = [...Array(60).keys(), ...ranks(CITIES, 61, 200).map((r) => r - 1)], dense = memo((k) => { const F = field(k), H = new Float64Array(80 * 80); let hi = 0; for (let i = 0; i < F.n; i++) { const a = Math.floor((F.x[i] / Math.log(2e7)) * 80), b = Math.floor(((F.y[i] + 5) / 11) * 80); if (b >= 0 && b < 80) hi = Math.max(hi, ++H[b * 80 + a]); } return { H, hi }; });
  let read = '';
  v.animate((t) => {
    const m = mode.value, clock = mode.el?.parentElement?.querySelector('.ctl-play'); if (clock) clock.hidden = m === 'real'; vis([floor, sigma, again], m === 'floor'); vis([chance], m === 'ladder'); vis([data, cut], m === 'real'); [S, T, Z].forEach((s) => show(s, m === 'floor')); [B, Q].forEach((s) => show(s, m === 'ladder')); [D, C].forEach((s) => show(s, m === 'real'));
    if (m === 'floor') {
      const f = floor.value, sg = sigma.value, key = `${f}|${sg}|${seed}`, step = sg * Math.sqrt(DECADES / STEPS), L = luck(seed, seed), r = run(key, L, f, step), k = Math.round(Math.min(1, t / 11) * STEPS), dec = (k * DECADES) / STEPS, V = sg * sg * dec, a = now(`${key}|${k}`, L, r, step, k), z = M.floorExponent(f), zn = M.finiteExponent(f, CITIES);
      const pts = (set) => picks.map((i) => [Math.exp(set[i]), i + 1]), sf = k ? M.topSlope(a.free, TOP) : Infinity, sh = k ? M.topSlope(a.held, TOP) : Infinity, se = M.rankError(sh, TOP), eased = V > 0;
      S.path(geom(f, 2e3, 40, (x) => [x, CITIES * (f / x) ** z]), { color: 'green', dash: true, width: 2 }); if (eased) S.path(geom(SMALL, 2e3, 90, (x) => [x, Math.max(1e-3, CITIES * M.upper((Math.log(x) + V / 2) / Math.sqrt(V)))]), { color: 'purple', dash: true, width: 2 });
      S.dots(pts(a.free), { color: 'red', r: 2.4 }); S.dots(pts(a.held), { color: 'accent', r: 2.8 });
      T.hline(z, { color: 'green', dash: true, width: 2 }); T.path(geom(0.02, DECADES, 80, (x) => [x, one / (sg * Math.sqrt(x))]), { color: 'purple', dash: true, width: 2 }); T.path(r.Y, { color: 'red', width: 2 }); T.path(r.A, { color: 'accent', width: 2.5 }); T.vline(dec, { color: 'gold', width: 2 });
      Z.path(steady, { color: 'green', dash: true, width: 2 }); Z.path(few, { color: 'teal', width: 2 }); if (sh < 4) { Z.line(f, sh - 1.96 * se, f, sh + 1.96 * se, { color: 'accent', width: 2.5 }); Z.dot(f, sh, { color: 'accent', r: 5.5 }); } else Z.corner(k ? `now ${sh < 100 ? fixed(sh, 1) : 'over 100'}, above the chart` : 'all cities equal', 'tl', { color: 'accent' });
      v.legend([['accent', 'cities held by the floor', { dot: true }], ['red', 'the same luck without a floor', { dot: true }], ['green', 'power law, ζ = 1/(1 − floor ÷ mean)', { dash: true }], ['purple', 'lognormal, ever wider', { dash: true }], ['teal', `balance for only ${count(CITIES)} cities`], ['gold', 'now']]);
      let mean = 0, sq = 0, lost = 0; for (const x of a.free) { mean += x; sq += x * x; if (x < Math.log(SMALL)) lost++; } mean /= CITIES; const spread = Math.sqrt(Math.max(0, sq / CITIES - mean * mean)), good = Math.abs(sh - zn) <= 1.96 * se, dash = (x) => (x < 100 ? fixed(x) : 'over 100');
      read = k ? `After ${fixed(dec, dec < 10 ? 1 : 0)} decades, σ²t = ${fixed(V, V < 1 ? 2 : 1)}. **With the floor:** ζ = **${dash(sh)}**${sh < 100 ? ` ± ${fixed(1.96 * se)}` : ''}. In balance: 1/(1 − ${fixed(f)}) = **${fixed(z)}** for endlessly many cities, ${fixed(zn)} for ${count(CITIES)}. ${good ? 'The run agrees with the second.' : sh < zn ? 'This run lies below both, by its own luck.' : V < M.settled(f) ? 'The large cities still need time to grow.' : 'This run lies above it, by its own luck.'}\n**Without a floor:** ζ = **${dash(sf)}**${Math.abs(sf - 1) < 0.1 ? ', which looks like Zipf’s law for a moment, and falls on' : ', with further to fall'}. The spread of ln(size) is ${fixed(spread)}; the lognormal says ${fixed(Math.sqrt(V))}. ${lost ? `${lost / CITIES < 0.01 ? 'Less than 1' : fixed((100 * lost) / CITIES, 0)}% of the cities are below a thousandth of the mean and have left the chart.` : 'It will widen for ever.'}` : 'All cities start equal. Now each grows by a random percentage, drawn from the same distribution whatever its size.';
    } else if (m === 'ladder') {
      const p = Math.round(chance.value) / 30, k = Math.round(Math.min(1, t / 11) * 80), a = M.ladder(p, k), q = p / (1 - p), zeta = M.ladderExponent(p), even = q > 0.999, tail = []; let sum = 1; for (let i = 0; i < 13; i++) { if (sum > 1e-6) tail.push([2 ** i, 1000 * sum]); sum -= a[i]; }
      B.setView([-0.7, 11.7], [0, k < 3 ? 1050 : Math.max(420, 1090 * Math.max(...a))]); B.bars(Array.from(a.slice(0, 12), (x) => 1000 * x), { x0: 0, dx: 1, barWidth: 0.7, color: 'accent' }); if (!even) for (let i = 0; i < 12; i++) { const h = 1000 * (1 - q) * q ** i; B.line(i - 0.42, h, i + 0.42, h, { color: 'green', width: 3 }); }
      if (!even) Q.path(seq(0, 12, 12, (i) => [2 ** i, 1000 * q ** i]), { color: 'green', dash: true, width: 2.5 }); if (Math.abs(zeta - 1) > 1e-9) Q.path([[1, 1000], [1024, 1000 / 1024]], { color: 'orange', dash: true, width: 2 }); Q.path(tail, { color: 'accent', width: 2 }); Q.dots(tail, { color: 'accent', r: 4 });
      v.legend([['accent', 'expected number of cities now', { area: true }], ...(even ? [] : [['green', 'balanced state']]), ...(Math.abs(zeta - 1) > 1e-9 ? [['orange', 'Zipf: ζ = 1', { dash: true }]] : [])]);
      const g = (1 + 3 * p) / 2, up = 1000 * p * a[0], down = 1000 * (1 - p) * a[1], h = (i) => fixed(1000 * a[i], 0);
      read = `After ${k} step${k === 1 ? '' : 's'}: ${h(0)} cities of size 1, ${h(1)} of size 2, ${h(2)} of size 4. Away from the floor the expected size ${Math.abs(g - 1) < 1e-9 ? 'stays the same: 2 × ⅓ + ½ × ⅔ = 1' : `is multiplied by ${fixed(g)} in each step`}, though ${even ? 'as many cities shrink as grow' : 'more cities shrink than grow'}.\n${even ? 'Up and down are equally likely, so there is **no balance**: the pile spreads to larger sizes for ever.' : `In balance each doubling of size keeps ${Math.round(chance.value)}/${30 - Math.round(chance.value)} = ${fixed(q)} of the cities, so ζ = log₂(1/${fixed(q)}) = **${fixed(zeta)}**${Math.abs(zeta - 1) < 1e-9 ? ': **Zipf’s law**' : zeta > 1 ? ', steeper than Zipf’s law' : ', flatter than Zipf’s law'}.`} In the next step ${fixed(up, 0)} cities go from 1 to 2 and ${fixed(down, 0)} come back${even || Math.abs(up - down) >= 5 ? '' : M.ladderDistance(a, p) < 0.03 ? ': nearly in balance' : '. These two flows nearly cancel, but the ladder as a whole is not yet in balance'}.`;
    } else {
      const d = data.value, [name, span, years] = FIELD[d], F = field(d), c = Math.max(least(), cut.value), i = F.from(c), r = M.regress(F.x, F.y, i), n = r.n, G = M.groups(F.x, F.y, n >= 2000 ? 10 : n >= 100 ? 5 : 3, i), us = d === 'US', x0 = us ? 1 : 4e4;
      D.setView([x0, us ? 2e7 : 5e7], [-5, 6]); C.setView([us ? 1 : 4.5e4, 3e5], [-0.45, 0.45]); C.setTicks(us ? [[1, '1'], [100, '100'], [1e4, '10k'], [1e5, '100k']] : [[5e4, '50k'], [1e5, '100k'], [2e5, '200k']], null); D.setTicks(us ? [[1, '1'], [100, '100'], [1e4, '10k'], [1e6, '1M']] : [[1e5, '100k'], [1e6, '1M'], [1e7, '10M']], null);
      if (us) { const { H, hi } = dense(d, d); D.raster((x, y) => { const a = Math.floor((Math.log(x) / Math.log(2e7)) * 80), b = Math.floor(((y + 5) / 11) * 80), h = a >= 0 && a < 80 && b >= 0 && b < 80 ? H[b * 80 + a] : 0; return h ? v.ramp(0.12 + 0.6 * Math.sqrt(h / hi), 'accent') : null; }, { key: d, res: 2 }); } else D.dots(Array.from(F.size, (s, j) => [s, F.y[j]]), { color: 'accent', r: 2, alpha: 0.4 });
      if (i > 0) D.vline(c, { color: 'gold', width: 2 }); D.line(Math.max(x0, c), r.my, us ? 2e7 : 5e7, r.my, { color: 'green', dash: true, width: 2.5 }); const at = (x) => r.my + r.slope * (Math.log(x) - r.mx), end = F.size[F.n - 1]; D.line(Math.max(c, F.size[i]), at(Math.max(c, F.size[i])), end, at(end), { color: 'teal', width: 2.5 });
      for (const g of G) { const x = Math.exp(g.x); D.line(x, g.y - 1.96 * g.se, x, g.y + 1.96 * g.se, { color: 'orange', width: 3 }); D.dot(x, g.y, { color: 'orange', r: 5 }); }
      band(C, F.curve, 'teal'); C.path(F.curve.map((p) => [p[0], p[3]]), { color: 'teal', width: 2.5 }); C.hline(0, { color: 'green', dash: true, width: 2.5 }); C.vline(c, { color: 'gold', width: 2 });
      v.legend([['accent', us ? 'places, stronger colour where there are more' : 'cities', us ? { area: true } : { dot: true }], ['orange', 'mean of equal groups, 95% bars', { dot: true }], ['green', 'Gibrat’s law: no slope', { dash: true }], ['teal', 'fitted slope, 95% band'], ['gold', 'smallest size counted']]);
      const s = r.slope * DOUBLING, e = 1.96 * r.robust * DOUBLING, none = Math.abs(s) <= e, share = Math.round(100 * r.r2), lo = G[0], hi = G.at(-1), part = { 10: 'tenth', 5: 'fifth', 3: 'third' }[G.length], lost = M.countAbove(F.lost, c); let out = 0; for (let j = i; j < F.n; j++) if (F.y[j] < -5 || F.y[j] > 6) out++;
      read = `**${name}, ${span}:** ${count(n)} ${us ? 'places' : 'cities'} of ${people(c)} or more at the start. Twice the size goes with **${signed(s)} ± ${fixed(e)}** points of growth a year. ${none ? '**No dependence on size can be shown.**' : `**${s > 0 ? 'Larger' : 'Smaller'} ones grew faster:** Gibrat’s law fails for the mean, though size accounts for ${share < 1 ? 'less than 1' : `only ${share}`}% of the differences.`}\nThe smallest ${part} grew by ${signed(lo.y)}% a year on average, the largest by ${signed(hi.y)}%. ${out ? `${out} ${out === 1 ? 'lies above or below the chart but counts' : 'lie above or below the chart but count'} in all numbers. ` : ''}${!lost ? '' : us ? `${lost} more of this size in 2010 ${lost === 1 ? 'has' : 'have'} no partner in the 2020 list and ${lost === 1 ? 'is' : 'are'} left out.` : `Another ${lost} of this size had left the list by ${span.slice(-4)}${lost > 0.02 * (n + lost) ? ', which makes the growth of the smallest look too high' : ''}.`}`;
    }
  }, { period: 14, still: 11 });
  v.readout(() => read);
}
