// Views for ECOL 7.1–7.3 and 7.11. Models: ch07a.model.shared.js; data: ch07.data.shared.js.
import * as M from './ch07a.model.shared.js';
import { SILVER, LINDEMAN, FORESTS, PAIRS, OCEAN } from './ch07.data.shared.js';

const { clamp, sum } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
/** A panel drawn in pixels: rows and bars. */
const sheet = (v, title, o = {}) => v.stage({ title, x: [0, 1], y: [0, 1], axes: false, height: 310, minWidth: 285, ...o });
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let key; return (rows) => { rows = rows.filter(Boolean); const k = JSON.stringify(rows); if (k !== key) { key = k; v.legend(rows); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
/** A number with p significant digits, commas for thousands and a true minus sign. */
const num = (x, p = 3) => { const r = Number(x.toPrecision(p)), a = Math.abs(r); return (a >= 1000 ? Math.round(r).toLocaleString('en-US') : a !== 0 && a < 1e-4 ? r.toFixed(Math.min(20, p - 1 - Math.floor(Math.log10(a)))).replace(/0+$/, '') : String(r)).replace('-', '−'); };
const whole = (x) => { const r = Math.round(x); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const pc = (x, d = 1) => `${(100 * x).toFixed(d)}%`;
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const times = (x) => (x >= 1e6 ? `${num(x / 1e6, 3)} million` : num(x, x >= 1000 ? 4 : 3));
/** Keep a pixel panel at the height its rows need, on every screen. */
function tall(s, px) { const wide = s.rt?.stagesEl?.clientWidth || 600, k = wide < 560 ? Math.max(0.72, wide / 560) : 1; if (Math.abs(s.o.height * k - px) > 0.6) { s.end?.(); s.o.height = px / k; s.resize?.(); s.begin?.(); } }
const wideView = (s) => (s.rt?.stagesEl?.clientWidth || 300) > 600;
const THOUSANDS = [0, 1000, 2000, 3000].map((x) => [x, whole(x)]), FULL = [...THOUSANDS, [4000, '4,000']];
/** Pixel pen: x to the right, y down, both from the top left corner. */
function pen(s) {
  s.setView([0, s.W], [-s.H, 0]);
  return { W: s.W, H: s.H, box: (x, y, w, h, o) => s.rect(x, -(y + h), x + w, -y, { width: 1, ...o }), line: (a, b, c, d, o) => s.line(a, -b, c, -d, o), say: (t, x, y, o = {}) => s.text(t, x, -y, { size: 12.5, color: 'ink', ...o }) };
}
const solid = (color, alpha = 0.75) => ({ fill: color, fillAlpha: alpha, color });

/* ── 7.1 ── */
export function productionViz(v) {
  const L0 = SILVER.levels, others0 = sum(L0.slice(1).map((l) => l.burnt)) + SILVER.decomposersBurnt;
  const mode = v.select('show', [{ value: 'ledger', label: 'a spring’s budget' }, { value: 'climate', label: 'warmth or rain?' }, { value: 'forests', label: 'against real forests' }], 'ledger');
  const kc = { step: 1, int: true, fmt: whole }, gross = v.slider('fixed by plants (gross)', 0, 30000, L0[0].taken, kc), plants = v.slider('burnt by the plants', 0, 30000, L0[0].burnt, kc), others = v.slider('burnt by animals and microbes', 0, 20000, others0, kc);
  const measured = v.button('Silver Springs as measured', () => { gross.set(L0[0].taken); plants.set(L0[0].burnt); others.set(others0); }), dark = v.button('take the light away', () => gross.set(0));
  const T = v.slider('mean temperature (°C)', -15, 30, 10, { step: 0.5, decimals: 1 }), P = v.slider('rain and snow (mm a year)', 0, 4000, 800, { step: 10, int: true, fmt: whole });
  const warmer = v.button('3 °C warmer', () => T.set(Math.min(30, T.value + 3))), wetter = v.button('200 mm more rain', () => P.set(Math.min(4000, P.value + 200)));
  const what = v.select('compare', [{ value: 'rule', label: 'net with the rule' }, { value: 'gross', label: 'net with gross' }], 'rule'), rule = v.select('the rule uses', [{ value: 'model', label: 'both limits' }, { value: 'warm', label: 'warmth only' }], 'model'), carbon = v.select('carbon in dry matter', [{ value: '45', label: '45%' }, { value: '50', label: '50%' }], '45');
  const S = sheet(v, 'Energy, to true area', { weight: 0.8 }), B = sheet(v, 'What becomes of the fixed energy (kcal per m² a year)', { weight: 1.3 });
  const C = panel(v, 'Net production by the Miami rule (g dry matter per m² a year)', { x: [-15, 30], y: [0, 4000], xlabel: 'mean temperature (°C)', ylabel: 'rain and snow (mm a year)', yticks: FULL, height: 340, weight: 1.35 }), X = panel(v, 'A cut at your rainfall', { x: [-16.5, 31.5], y: [-90, 3000], xlabel: 'mean temperature (°C)', ylabel: 'net production (g)', yticks: THOUSANDS, height: 340 }), Y = panel(v, 'A cut at your temperature', { x: [-130, 4130], y: [-90, 3000], xlabel: 'rain and snow (mm a year)', ylabel: 'net production (g)', xticks: THOUSANDS, yticks: THOUSANDS, height: 340 });
  const F = panel(v, 'Forests in seven classes of temperature', { x: [-15, 30], y: [0, 1500], xlabel: 'mean temperature (°C)', ylabel: 'g carbon per m² a year', height: 340, weight: 1.4 }), Q = panel(v, 'Rule ÷ forest median', { x: [-15, 30], y: [0.5, 1.5], xlabel: 'mean temperature (°C)', height: 340 });
  const place = C.handle(10, 800, { color: 'gold', r: 8, constrain: { x: [-15, 30], y: [0, 4000] } }); place.onDrag = () => { if (place.dragging) { T.set(Math.round(place.x * 2) / 2); P.set(Math.round(place.y / 10) * 10); } };
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, A = m === 'ledger', K = m === 'climate', R = m === 'forests', cmp = what.value === 'rule';
    vis([gross, plants, others, measured, dark], A); if (A) { const same = gross.value === L0[0].taken && plants.value === L0[0].burnt && others.value === others0; measured.hidden = same; dark.hidden = gross.value === 0; }
    vis([T, P, warmer, wetter], K); if (K) { warmer.hidden = T.value > 27; wetter.hidden = P.value > 3800; } vis([what], R); vis([rule, carbon], R && cmp); show([S, B], A); show([C, X, Y], K); show([F, Q], R); place.visible = K;
    if (A) {
      const l = M.ledger(gross.value, plants.value, others.value), own = measured.hidden; tall(S, wideView(S) ? 320 : S.W + 18); tall(B, 320);
      legend([['gold', 'sunlight', { area: true }], ['muted', 'absorbed by the plants', { area: true }], l.gross > 0 && ['blue', 'gross production', { area: true }], l.plants > 0 && ['orange', 'burnt by the plants', { area: true }], l.net > 0 && ['green', 'net production', { area: true }], l.others > 0 && ['purple', 'burnt by animals and microbes', { area: true }], l.left > 0 && ['teal', 'left over', { area: true }], (l.net < 0 || l.left < 0) && ['red', 'below zero: living on reserves', { area: true }]]);
      const s = pen(S), side = Math.min(s.W - 12, s.H - 30), x0 = (s.W - side) / 2, y1 = 22 + side, sq = (E, o) => { const a = side * Math.sqrt(E / SILVER.sun); s.box(x0, y1 - a, a, a, o); return a; };
      s.say(`sunlight ${whole(SILVER.sun)}`, x0, 11); sq(SILVER.sun, solid('gold', 0.3)); const a2 = sq(SILVER.absorbed, solid('muted', 0.4)); s.say(`absorbed ${whole(SILVER.absorbed)}`, x0 + a2 / 2, y1 - a2 + 14, { align: 'center', size: 12 }); if (l.gross > 0) sq(l.gross, solid('blue', 0.7)); if (l.net > 0) sq(l.net, solid('green', 0.9));
      const b = pen(B), lo = Math.min(0, l.net, l.left), hi = Math.max(l.gross, l.plants, l.others, 1), G = (x) => 8 + ((b.W - 16) * (x - lo)) / (hi - lo), row = b.H / 5, z = G(0); b.line(z, 18, z, b.H, { color: 'ink', width: 1.2 });
      [['fixed in photosynthesis (gross)', l.gross, 0, l.gross, 'blue'], ['burnt by the plants', -l.plants, l.net, l.gross, 'orange'], ['= net production', l.net, 0, l.net, l.net < 0 ? 'red' : 'green'], ['burnt by animals and microbes', -l.others, l.left, l.net, 'purple'], ['= left over', l.left, 0, l.left, l.left < 0 ? 'red' : 'teal']].forEach(([name, value, p, q, color], i) => {
        const y = i * row, top = y + 22, h = row - 30, u = G(Math.min(p, q)), w = G(Math.max(p, q)) - u; b.say(name, 12, y + 10, { weight: /=/.test(name) ? 700 : 400 }); b.say(whole(value), b.W - 8, y + 10, { align: 'right', weight: /=/.test(name) ? 700 : 400 }); if (w > 0.4) b.box(u, top, w, h, solid(color, 0.7)); if (i < 4) { const c = G([l.gross, l.net, l.net, l.left][i]); b.line(c, top + h, c, y + row + 22, { color: 'muted', width: 1, dash: [3, 3] }); } });
      read = `Net production: ${whole(l.gross)} − ${whole(l.plants)} = **${whole(l.net)} kcal per m²**${l.gross > 0 && l.net >= 0 ? `, ${pc(l.net / l.gross, 0)} of gross and ${pc(l.net / SILVER.sun, 2)} of the sunlight` : l.net < 0 ? ': the plants burn more than they fix and shrink' : ''}.\n`;
      read += l.left > 0 ? `After animals and microbes ${whole(l.left)} are left, to be stored or carried away.` : l.left === 0 ? 'Animals and microbes burn exactly what is left: nothing is stored.' : `All together burn ${whole(-l.left)} more than was fixed: the place lives on old stores or on food from outside.`;
      if (own) read += ` The river carried ${whole(SILVER.carried)} away and brought ${whole(SILVER.brought)}.`;
    } else if (K) {
      const t = T.value, p = P.value, a = M.byWarmth(t), b = M.byRain(p), y = Math.min(a, b), tie = Math.abs(a - b) < 0.5; if (!place.dragging) place.set(t, p);
      legend([['green', 'net production, the smaller limit', { area: true }], ['orange', 'limit set by warmth'], ['blue', 'limit set by rain'], ['ink', 'both limits equal', { dash: true }], ['gold', 'your place', { dot: true }]]);
      C.heat((x, q) => M.miami(x, Math.max(0, q)), { cmap: 'theme', color: 'green', range: [0, 3000], res: 3, key: 'miami' }); const edge = []; for (let x = -15; x <= 30; x += 0.5) edge.push([x, M.switchRain(x)]); C.path(edge, { color: 'ink', width: 2, dash: [6, 4] }); C.contour((x, q) => M.miami(x, Math.max(0, q)), [500, 1000, 1500, 2000, 2500], { color: 'green', width: 1, res: 80 });
      C.text('rain limits', 17, 420, { align: 'left', size: 12.5, plate: true, color: 'blue' }); C.text('warmth limits', -13, 3600, { align: 'left', size: 12.5, plate: true, color: 'orange' });
      X.fn(M.byWarmth, { domain: [-15, 30], color: 'orange', width: 2 }); X.hline(b, { color: 'blue', width: 2 }); X.fn((x) => Math.min(M.byWarmth(x), b), { domain: [-15, 30], color: 'green', width: 5, alpha: 0.5 }); X.dot(t, y, { color: 'gold', r: 6.5 });
      Y.fn(M.byRain, { domain: [0, 4000], color: 'blue', width: 2 }); Y.hline(a, { color: 'orange', width: 2 }); Y.fn((x) => Math.min(M.byRain(x), a), { domain: [0, 4000], color: 'green', width: 5, alpha: 0.5 }); Y.dot(p, y, { color: 'gold', r: 6.5 });
      const w3 = M.miami(t + 3, p), r10 = M.miami(t, p * 1.1), move = (z) => (whole(z) === whole(y) ? 'no change' : `${whole(z)} g`);
      read = `Warmth would allow ${whole(a)} g, rain ${whole(b)} g. ${tie ? 'The two limits are equal' : `**${a < b ? 'Warmth' : 'Rain'} limits**`}: ${whole(y)} g of dry matter per m² a year, about ${whole(0.45 * y)} g of it carbon.\n3 °C warmer at the same rain: ${move(w3)}. 10% more rain at the same warmth: ${move(r10)}.`;
    } else if (cmp) {
      const f = Number(carbon.value), k = rule.value, val = (b, q) => (b[q] * f) / 100, r = FORESTS.map((b) => val(b, k) / (100 * b.net[1])), miss = (q) => sum(FORESTS.map((b) => Math.abs(val(b, q) / (100 * b.net[1]) - 1))) / FORESTS.length, high = r.filter((x) => x > 1).length;
      legend([['green', 'forests, net: median and middle half of the sites', { dot: true }], ['purple', 'the rule at the same sites, median', { dot: true }], ['ink', 'rule = forests', { dash: true }]]); F.setView([-15, 30], [0, 1500]); F.setTicks(undefined, [0, 500, 1000, 1500].map((x) => [x, whole(x)])); Q.setTitle('Rule ÷ forest median'); Q.setView([-15, 30], [0.5, 1.5]);
      FORESTS.forEach((b, i) => { const x = (b.from + b.to) / 2; F.line(x - 0.7, 100 * b.net[0], x - 0.7, 100 * b.net[2], { color: 'green', width: 5, alpha: 0.45 }); F.dot(x - 0.7, 100 * b.net[1], { color: 'green', r: 5.5 }); F.dot(x + 0.7, val(b, k), { color: 'purple', r: 5.5 }); Q.line(x, 1, x, r[i], { color: 'purple', width: 6, alpha: 0.6 }); Q.dot(x, r[i], { color: 'purple', r: 5 }); }); Q.hline(1, { color: 'ink', width: 1.4, dash: [6, 4] });
      read = `With ${f}% carbon the rule is above the forests in ${high} of 7 classes and misses the medians by **${pc(miss(k), 0)}** on average.\n${k === 'model' ? `Without the rain limit the miss would be ${pc(miss('warm'), 0)}` : `With the rain limit the miss would be ${pc(miss('model'), 0)}`}. These are forests only, so dry places are missing.`;
    } else {
      const r = FORESTS.map((b) => b.net[1] / b.gross[1]), n = FORESTS.length - 1, up = (q) => FORESTS[n][q][1] / FORESTS[0][q][1];
      legend([['blue', 'gross: median and middle half of the sites', { dot: true }], ['green', 'net, the same way, from other sites', { dot: true }], ['teal', 'net ÷ gross of the medians', { dot: true }], ['muted', `middle half of ${PAIRS.n} plots with both`, { area: true }], ['ink', 'one half', { dash: true }]]); F.setView([-15, 30], [0, 4000]); F.setTicks(undefined, FULL); Q.setTitle('Net ÷ gross'); Q.setView([-15, 30], [0, 0.7]);
      Q.hband(PAIRS.q[0], PAIRS.q[2], { color: 'muted', alpha: 0.25 }); Q.hline(0.5, { color: 'ink', width: 1.4, dash: [6, 4] });
      FORESTS.forEach((b, i) => { const x = (b.from + b.to) / 2; for (const [q, c, d] of [['gross', 'blue', 0.7], ['net', 'green', -0.7]]) { F.line(x + d, 100 * b[q][0], x + d, 100 * b[q][2], { color: c, width: 5, alpha: 0.45 }); F.dot(x + d, 100 * b[q][1], { color: c, r: 5.5 }); } Q.dot(x, r[i], { color: 'teal', r: 5.5 }); });
      read = `From the coldest to the warmest class gross production rises ${up('gross').toFixed(1)} times, net ${up('net').toFixed(1)} times.\nNet ÷ gross of the class medians runs from ${Math.min(...r).toFixed(2)} to ${Math.max(...r).toFixed(2)}. On the ${PAIRS.n} plots where both were found the median is **${PAIRS.q[1].toFixed(2)}**, not one half.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.2 ── */
const DIETS = [['grass → large mammal', 20, 50, 10], ['leaf → insect', 30, 40, 40], ['alga → tiny grazer', 80, 70, 30], ['meat → warm-blooded hunter', 80, 80, 2]];
const QUOTE = { net: 'built ÷ built below', taken: 'taken in ÷ taken in below', used: 'taken in ÷ built below', growth: 'built ÷ taken in' };
export function transferViz(v) {
  const mode = v.select('show', [{ value: 'step', label: 'one meal' }, { value: 'chain', label: 'up the chain' }, { value: 'spring', label: 'a measured chain' }], 'step');
  const pct = { step: 1, int: true, fmt: (x) => `${x}%` }, U = v.slider('eaten $e_U$', 5, 100, 20, pct), A = v.slider('absorbed $e_A$', 10, 100, 50, pct), B = v.slider('built $e_P$', 1, 100, 10, pct);
  const diets = DIETS.map(([name, a, b, c]) => v.button(name, () => { U.set(a); A.set(b); B.set(c); }));
  const tenth = { step: 0.1, decimals: 1, fmt: (x) => `${Number(x).toFixed(1)}%` }, e1 = v.slider('plants → plant-eaters', 1, 50, 10, tenth), e2 = v.slider('plant-eaters → meat-eaters', 1, 50, 10, tenth), e3 = v.slider('meat-eaters → top', 1, 50, 10, tenth), out = v.slider('food from outside, % of the plants’', 0, 2000, 0, { step: 50, int: true, fmt: (x) => `${whole(x)}%` });
  const setAll = (a, b, c) => () => { e1.set(a); e2.set(b); e3.set(c); out.set(0); }, ten = v.button('10% at every step', setAll(10, 10, 10)), spring = v.button('Silver Springs’ steps', setAll(16.7, 4.5, 9)), leaves = v.button('a stream full of fallen leaves', () => out.set(1500));
  const kind = v.select('divide', Object.entries(QUOTE).map(([value, label]) => ({ value, label })), 'net'), one = v.slider('one value for every step', 1, 50, 10, { step: 0.5, decimals: 1, fmt: (x) => `${Number(x).toFixed(1)}%` });
  const G = sheet(v, 'The food produced one level below', { height: 330 }), H = panel(v, 'The same, factor by factor', { x: [-0.3, 3.35], y: [0.003, 150], ylog: true, ylabel: '% of the food below', xticks: [[0, 'there'], [1, 'eaten'], [2, 'absorbed'], [3, 'built']], height: 330 });
  const W = sheet(v, 'New tissue each year, on one scale', { weight: 1.1 }), Z = panel(v, 'The same on a scale of tens', { x: [0.7, 4.3], y: [3e-4, 3e4], ylog: true, xticks: [[1, 'plants'], [2, 'plant-e.'], [3, 'meat-e.'], [4, 'top']], ylabel: 'units a year' });
  const S = panel(v, 'Silver Springs (kcal per m² a year)', { x: [0.5, 1e5], y: [-0.55, 3.6], xlog: true, xlabel: 'each mark is ten times the last', xticks: [1, 10, 100, 1000, 1e4].map((x) => [x, whole(x)]), gutter: { l: 60, b: 44 }, yticks: [[0, 'plants'], [1, 'plant-e.'], [2, 'meat-e.'], [3, 'top']], height: 330, weight: 1.3 }), D = panel(v, 'The quotient, step by step', { x: [0.4, 3.6], y: [0, 50], ylabel: '%', height: 330 });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, a = m === 'step', c = m === 'chain', s = m === 'spring', k = kind.value, chainable = k === 'net' || k === 'taken';
    vis([U, A, B, ...diets], a); vis([e1, e2, e3, out, ten, spring, leaves], c); vis([kind], s); vis([one], s && chainable); show([G, H], a); show([W, Z], c); show([S, D], s);
    if (a) {
      const [u, w, b] = [U, A, B].map((q) => q.value / 100), r = M.step(u, w, b); diets.forEach((q, i) => { q.hidden = DIETS[i][1] === U.value && DIETS[i][2] === A.value && DIETS[i][3] === B.value; });
      legend([r.uneaten > 1e-9 && ['muted', 'not eaten', { area: true }], r.dung > 1e-9 && ['gold', 'eaten, not absorbed: dung', { area: true }], r.burnt > 1e-9 && ['orange', 'absorbed and burnt', { area: true }], ['green', 'built into new tissue', { area: true }], ['accent', 'what is left after each step', { dot: true }], ['teal', 'range quoted from a review: 2 to 50%', { area: true }], ['ink', '10%', { dash: true }]]);
      tall(G, wideView(G) ? 330 : G.W); const g = pen(G), side = Math.min(g.W - 8, g.H - 8), x = (g.W - side) / 2, y = 4, ew = side * u, ah = side * w; g.box(x, y, side, side, solid('muted', 0.25)); if (r.dung > 1e-9) g.box(x, y, ew, side - ah, solid('gold', 0.6)); if (r.burnt > 1e-9) g.box(x + ew * b, y + side - ah, ew * (1 - b), ah, solid('orange', 0.65)); g.box(x, y + side - ah, ew * b, ah, solid('green', 0.95));
      if (r.uneaten > 0.45) g.say(`not eaten ${pc(r.uneaten, 0)}`, x + ew + (side - ew) / 2, y + side / 2, { align: 'center' });
      const pts = [100, 100 * r.eaten, 100 * r.absorbed, 100 * r.built]; H.setView([-0.3, 3.35], [Math.min(0.5, 50 * r.built), 150]); H.hband(2, 50, { color: 'teal', alpha: 0.16 }); H.hline(10, { color: 'ink', width: 1.3, dash: [6, 4] }); H.path(pts.map((q, i) => [i, q]), { color: 'accent', width: 2.5 }); pts.forEach((q, i) => H.dot(i, q, { color: i < 3 ? 'accent' : 'green', r: i < 3 ? 5 : 7 }));
      const need = 0.1 / r.absorbed, low = Math.min(u, w, b), who = [[u, 'eaten'], [w, 'absorbed'], [b, 'built']].filter((q) => q[0] === low).map((q) => q[1]), most = Math.max(r.uneaten, r.dung, r.burnt), where = [[r.uneaten, 'food not eaten'], [r.dung, 'dung'], [r.burnt, 'food burnt']].filter((q) => q[0] > most - 1e-9).map((q) => q[1]);
      read = `Of 100 units of food ${num(100 * r.eaten)} are eaten, ${num(100 * r.absorbed)} absorbed and **${num(100 * r.built)} built** into new tissue.\n${low === 1 ? 'Nothing is lost: no living animal does this.' : `${where.length > 1 ? `The greatest losses, ${num(100 * most)} units each, are` : `The greatest loss, ${num(100 * most)} units, is`} ${list(where)}; ${who.length > 1 ? 'the smallest factors are' : 'the smallest factor is'} ${list(who)} (${num(100 * low)}%).`} ${Math.abs(r.built - 0.1) < 1e-9 ? 'This is the round 10%.' : need > 1 + 1e-9 ? `With ${num(100 * r.absorbed)} absorbed, 10% is out of reach: animals cannot build more than they absorb.` : r.built > 0.1 ? `That is above 10%: building in ${num(100 * need)}% of the absorbed food would be enough for 10%.` : `To reach 10%, ${num(100 * need)}% of the absorbed food would have to be built in.`}`;
    } else if (c) {
      const E = [e1.value, e2.value, e3.value].map((x) => x / 100), I = out.value / 100, P0 = 1000, P = M.chain(P0, E, I), r = M.ratios(P), mean = (P[3] / P0) ** (1 / 3), even = Math.max(...r) - Math.min(...r) < 1e-9; vis([ten], !(even && I === 0 && E[0] === 0.1)); vis([spring], !(I === 0 && e1.value === 16.7 && e2.value === 4.5 && e3.value === 9)); vis([leaves], out.value !== 1500);
      legend([['green', 'new tissue of each level', { area: true }], I > 0 && ['purple', 'food from outside', { area: true }], ['accent', 'one share for all steps, same ends', { dash: true }]]);
      const rows = [['plants', P[0], 'green'], I > 0 && ['food from outside', I * P0, 'purple'], ['plant-eaters', P[1], 'green'], ['meat-eaters', P[2], 'green'], ['top meat-eaters', P[3], 'green']].filter(Boolean), row = wideView(W) ? 304 / rows.length : 58, big = Math.max(...rows.map((q) => q[1])); tall(W, rows.length * row + 6); const w = pen(W); rows.forEach(([name, value, color], i) => { const y = i * row; w.say(name, 6, y + 12); w.say(num(value), w.W - 6, y + 12, { align: 'right' }); w.box(6, y + 23, Math.max(1.5, ((w.W - 12) * value) / big), row - 32, solid(color, 0.75)); });
      Z.path([1, 2, 3, 4].map((x) => [x, P0 * mean ** (x - 1)]), { color: 'accent', width: 2, dash: [6, 4] }); if (I > 0) Z.dot(1, I * P0, { color: 'purple', r: 6 }); P.forEach((q, i) => Z.dot(i + 1, q, { color: 'green', r: 6.5 }));
      read = `Each level builds ${list(r.map((x) => `${num(100 * x)}%`))} of what the level below built. The top gets **${num((100 * P[3]) / P0)}%** of the plants’ production.\n${r[0] > 1 ? `The plant-eaters build more than the plants, although they use only ${num(100 * E[0])}% of their food: the chain is not closed.` : I > 0 ? 'Part of the food comes from outside, so the first ratio is not the efficiency of the step.' : even ? 'Equal shares: the points lie on one straight line.' : `One share of ${num(100 * mean)}% would give the same ends, but not the levels between.`}`;
    } else {
      const L = SILVER.levels, q = M.quotient(L, k), def = M.QUOTIENTS[k], e = one.value / 100, col = { taken: 'blue', net: 'green' }, last = L[3][def.top];
      legend([['blue', 'taken in (plants: fixed)', { dot: true }], ['green', 'built (net production)', { dot: true }], ['gold', 'the division you chose'], chainable && ['purple', 'one value for every step', { dash: true }]]);
      if (def.below) L.slice(1).forEach((l, i) => S.arrow(L[i][def.under], i, l[def.top], i + 1, { color: 'gold', width: 3, head: 9 })); else L.forEach((l, i) => S.arrow(l.taken, i, l.net, i, { color: 'gold', width: 3, head: 8 }));
      if (chainable) { const p = [0, 1, 2, 3].map((i) => [L[0][def.top] * e ** i, i]); S.clip(() => S.path(p, { color: 'purple', width: 2, dash: [5, 4] })); D.hline(100 * e, { color: 'purple', width: 2, dash: [5, 4] }); }
      L.forEach((l, i) => { for (const t of ['taken', 'net']) S.dot(l[t], i, { color: col[t], r: 5.5 }); S.text(t2(l), i < 2 ? 0.7 : 8e4, i + 0.36, { size: 12, color: 'muted', align: i < 2 ? 'left' : 'right' }); });
      const n = q.length; D.setView([0.4, n + 0.6], [0, 50]); D.setTicks(def.below ? [[1, 'plant-e.'], [2, 'meat-e.'], [3, 'top']] : [[1, 'plants'], [2, 'pl.-e.'], [3, 'm.-e.'], [4, 'top']], undefined); q.forEach((x, i) => { D.rect(i + 0.68, 0, i + 1.32, 100 * x, solid('gold', 0.6)); D.text(pc(x), i + 1, 100 * x, { dy: -12, align: 'center', size: 12.5, plate: true }); });
      const name = QUOTE[k][0].toUpperCase() + QUOTE[k].slice(1), res = L[0][def.top] * e ** 3; read = `${name}: **${list(q.map((x) => pc(x)))}**.\n`;
      if (chainable) read += `One value of ${num(100 * e)}% at every step would leave ${num(res, 2)} at the top; Odum has ${last}. ${Math.abs(res / last - 1) < 0.1 ? 'The ends agree, the steps between do not.' : ''}`; else if (k === 'used') read += `This is eaten × absorbed. Times “built ÷ taken in” it gives the net ratio, for example ${pc(q[0])} × ${pc(M.quotient(L, 'growth')[1])} ≈ ${pc(M.quotient(L, 'net')[0])}.`; else read += 'This stays inside one level: the share of the intake that is not burnt or lost. The top level does not add up in the source: 21 taken in, 13 burnt, 6 built.';
    }
  });
  v.readout(() => read);
}
const t2 = (l) => `${whole(l.taken)} → ${whole(l.net)}`;

/* ── 7.3 ── */
const SCENES = [['grass and grazers', { e: 10, s1: 3, s2: 2, b1: 1e5, b2: 0.5, x: 0 }], ['open-water plankton', { e: 10, s1: 50, s2: 5, b1: 1e6, b2: 1000, x: 0 }], ['an oak and its caterpillars', { e: 10, s1: 0.002, s2: 5, b1: 1e-7, b2: 100, x: 0 }], ['a stream full of fallen leaves', { e: 10, s1: 2, s2: 3, b1: 0.1, b2: 100, x: 1500 }]];
/** A pyramid of centred bars; bars are linear in the value, and a bar thinner than 2 px is drawn 2 px wide. */
function pyramid(s, names, values, texts, color, height = 230) {
  tall(s, height); const p = pen(s), n = values.length, row = p.H / n, big = Math.max(...values), full = p.W - 16;
  values.forEach((x, i) => { const y = p.H - (i + 1) * row, w = Math.max(2, (full * x) / big); p.say(`${names[i]}: ${texts[i]}`, p.W / 2, y + 12, { align: 'center' }); p.box((p.W - w) / 2, y + 23, w, row - 29, solid(color, 0.7)); });
}
const LV = ['producers', 'first consumers', 'second consumers'];
export function pyramidViz(v) {
  const mode = v.select('show', [{ value: 'build', label: 'build three pyramids' }, { value: 'year', label: 'through a year' }, { value: 'real', label: 'two measured waters' }], 'build');
  const e = v.slider('passed on at each step', 1, 50, 10, { step: 1, int: true, fmt: (x) => `${x}%` }), which = v.select('change', [{ value: '1', label: 'the first step' }, { value: '2', label: 'the second step' }], '1');
  const lg = { log: true, sig: 3, fmt: (x) => `× ${times(x)}` }, s1 = v.slider('first consumers’ turnover time', 0.001, 1000, 3, lg), s2 = v.slider('second consumers’ turnover time', 0.001, 1000, 2, lg), b1 = v.slider('first consumers’ body mass', 1e-8, 1e8, 1e5, lg), b2 = v.slider('second consumers’ body mass', 1e-8, 1e8, 0.5, lg), x = v.slider('food from outside, % of the producers’', 0, 2000, 0, { step: 50, int: true, fmt: (q) => `${whole(q)}%` });
  const scenes = SCENES.map(([name, q]) => v.button(name, () => { e.set(q.e); s1.set(q.s1); s2.set(q.s2); b1.set(q.b1); b2.set(q.b2); x.set(q.x); }));
  const day = v.slider('day of the year', 0, 365, 110, { step: 1, int: true }), sharp = v.slider('how sharp the bloom is', 0, 6, 4, { step: 0.1, decimals: 1 }), t1 = v.slider('producers turn over in (days)', 1, 365, 7, { log: true, sig: 3, fmt: (q) => num(q) }), t2 = v.slider('consumers turn over in (days)', 5, 2000, 100, { log: true, sig: 3, fmt: (q) => num(q, 4) }), ey = v.slider('passed on', 1, 50, 15, { step: 1, int: true, fmt: (q) => `${q}%` });
  const water = v.select('water', [{ value: 'ocean', label: 'the world ocean' }, { value: 'spring', label: 'Silver Springs' }], 'ocean'), eo = v.slider('passed on (assumed)', 2, 50, 10, { step: 1, int: true, fmt: (q) => `${q}%` });
  const P1 = sheet(v, 'Energy: flow in a year (producers = 100)', { height: 230 }), P2 = sheet(v, 'Biomass: stock at one time (producers = 100)', { height: 230 }), P3 = sheet(v, 'Numbers (rarest level = 1)', { height: 230 }), R = panel(v, 'Each level ÷ the level below', { x: [0.01, 100], y: [0.4, 2.6], xlog: true, yticks: [[1, 'step 1'], [2, 'step 2']], xlabel: 'narrower than below ← 1 → wider', full: true, height: 190 });
  const C = panel(v, 'Living stock through the year', { x: [0, 365], y: [0, 10], xlabel: 'day of the year', ylabel: '% of a year’s production', xticks: [0, 60, 120, 180, 240, 300, 365], full: true, height: 270 }), N = sheet(v, 'The stock on your day', { height: 170 }), Y = sheet(v, 'The stock, mean of the year', { height: 170 });
  const O = sheet(v, 'Living stock', { height: 230 }), F = sheet(v, 'Net production in a year', { height: 230 }), K = panel(v, 'Turnover time ÷ that of the level below', { x: [0.1, 1000], y: [0.4, 3.6], xlog: true, xlabel: '× the time of the level below', gutter: { l: 56, b: 44 }, height: 230 });
  const pick = C.handle(110, 0, { color: 'gold', r: 8, constrain: (a) => [clamp(a, 0, 365), 0] }); pick.onDrag = () => { if (pick.dragging) day.set(Math.round(pick.x)); };
  const legend = legends(v), run = memo((o) => M.year(o)); let read = '';
  v.render(() => {
    const m = mode.value, a = m === 'build', b = m === 'year', c = m === 'real', first = which.value === '1', sea = water.value === 'ocean';
    vis([e, which, x], a); vis([s1, b1], a && first); vis([s2, b2], a && !first); vis([day, sharp, t1, t2, ey], b); vis([water], c); vis([eo], c && sea); show([P1, P2, P3, R], a); show([C, N, Y], b); show([O, F, K], c); pick.visible = b;
    scenes.forEach((q, i) => { const s = SCENES[i][1]; q.hidden = !a || (e.value === s.e && s1.value === s.s1 && s2.value === s.s2 && b1.value === s.b1 && b2.value === s.b2 && x.value === s.x); });
    if (a) {
      const I = x.value / 100, p = M.pyramids({ e: e.value / 100, slow: [s1.value, s2.value], big: [b1.value, b2.value], extra: I }), hot = [['flow', 'gold'], ['stock', 'green'], ['count', 'purple']];
      legend([['gold', 'energy built into tissue in a year', { area: true }], ['green', 'living mass at one time', { area: true }], ['purple', 'number of individuals', { area: true }], ['ink', 'as wide as the level below', { dash: true }]]);
      pyramid(P1, LV, p.flow, p.flow.map((q) => times(100 * q)), 'gold'); pyramid(P2, LV, p.stock, p.stock.map((q) => times(100 * q)), 'green'); const few = Math.min(...p.count); pyramid(P3, LV, p.count, p.count.map((q) => times(q / few)), 'purple');
      const all = Object.values(p.steps).flat(), far = Math.max(100, ...all.map((q) => 6 * Math.max(q, 1 / q))); R.setView([1 / far, far], [0.4, 2.6]); R.vline(1, { color: 'ink', width: 1.6, dash: [6, 4] }); hot.forEach(([k, col], j) => p.steps[k].forEach((q, i) => R.dot(q, i + 1 + (1 - j) * 0.24, { color: col, r: 6 })));
      const tell = (k) => { const w = p.steps[k].map(M.versus); return w.every((q) => q < 0) ? 'narrows at both steps' : w.every((q) => q > 0) ? '**widens at both steps**' : `${['narrows', 'stays equal', '**widens**'][w[0] + 1]} at the first step, ${['narrows', 'stays equal', '**widens**'][w[1] + 1]} at the second`; }, i = first ? 0 : 1, flip = 1 / p.steps.flow[i];
      read = `Energy ${tell('flow')}. Biomass ${tell('stock')}. Numbers: ${tell('count')}.\nAt the ${first ? 'first' : 'second'} step the stock widens once the turnover time is above **× ${times(flip)}** that of the level below; you have × ${times([s1, s2][i].value)}.`;
    } else if (b) {
      const o = { k: sharp.value, t1: t1.value, t2: t2.value, e: ey.value / 100 }, y = run(JSON.stringify(o), o), d = day.value, at = Math.min(M.STEPS, d * 4), B1 = y.b1[at], B2 = y.b2[at], q = B2 / B1, mean = (o.e * o.t2) / o.t1, top = 108 * Math.max(...y.b1, ...y.b2); if (!pick.dragging) pick.set(d, 0);
      legend([['green', 'producers', { area: true }], ['orange', 'consumers', { area: true }], ['gold', 'your day', { dot: true }]]); C.setView([0, 365], [0, top]); C.vline(d, { color: 'gold', width: 2 }); for (const [z, col] of [[y.b1, 'green'], [y.b2, 'orange']]) C.path(z.map((g, i) => [i / 4, 100 * g]), { color: col, width: 2.6 });
      const two = (s, u, w) => { tall(s, 130); const p = pen(s), big = Math.max(u, w), full = p.W - 16; [['consumers', w, 'orange'], ['producers', u, 'green']].forEach(([name, val, col], i) => { const g = Math.max(2, (full * val) / big); p.say(`${name}: ${num(100 * val)}%`, p.W / 2, i * 64 + 12, { align: 'center' }); p.box((p.W - g) / 2, i * 64 + 23, g, 34, solid(col, 0.7)); }); }; N.setTitle(`The stock on day ${d}`); two(N, B1, B2); two(Y, y.mean1, y.mean2);
      const s = M.versus(mean), up = y.upright; read = `On day ${d} the consumers weigh **${num(q)} times** as much as the producers. Mean stocks of the year: ${num(mean)} times, which is ${num(o.e)} × ${num(o.t2, 4)} ÷ ${num(o.t1)}.\nBy that mean the pyramid ${s < 0 ? 'is upright' : s > 0 ? 'is upside down' : 'has equal levels'}; the producers weigh more on ${up === 0 ? 'no day' : up === 365 ? 'every day' : `about ${Math.round(up)} of 365 days`}.`;
    } else {
      const flat = (z) => z.map((q) => q.stock), L = SILVER.levels; legend([['green', sea ? 'living carbon' : 'living dry matter', { area: true }], ['gold', 'net production', { area: true }], ['blue', 'turnover time, compared with the level below', { dot: true }], ['red', 'beyond this mark the stock widens']]);
      if (sea) {
        const f = eo.value / 100, B = [OCEAN.makers, OCEAN.eaters], net = [OCEAN.net, f * OCEAN.net], slow = M.slowness(B, net)[0], days = B.map((q, i) => (365 * q) / net[i]); pyramid(O, ['producers', 'all consumers'], B, ['1 Gt of carbon', '5 Gt'], 'green'); pyramid(F, ['producers', 'all consumers'], net, ['about 52 Gt a year', `${num(net[1])} Gt, assumed`], 'gold');
        K.setTicks(undefined, []); K.setView([0.1, 1000], [1, 3]); K.line(1 / f, 1.6, 1 / f, 2.4, { color: 'red', width: 4 }); K.dot(slow, 2, { color: 'blue', r: 7 });
        read = `Five times as much consumer as producer. If ${eo.value}% is passed on, the consumers must turn over in **${whole(days[1])} days** on average, the producers do so in ${num(days[0], 2)}.\nThat is ${num(slow)} times slower; the stock widens beyond ${num(1 / f)} times.`;
      } else {
        const names = L.map((q) => q.name), slow = M.slowness(flat(L), L.map((q) => q.net)), pass = M.ratios(L.map((q) => q.net)); pyramid(O, names, flat(L), L.map((q) => `${q.stock} g`), 'green', 250); pyramid(F, names, L.map((q) => q.net), L.map((q) => `${whole(q.net)} kcal`), 'gold', 250); K.setView([0.1, 1000], [0.4, 3.6]); K.setTicks(undefined, [[1, 'plant-e.'], [2, 'meat-e.'], [3, 'top']]); slow.forEach((q, i) => { K.line(1 / pass[i], i + 0.7, 1 / pass[i], i + 1.3, { color: 'red', width: 4 }); K.dot(q, i + 1, { color: 'blue', r: 7 }); });
        read = `Also water, but its plants are large and rooted: the plant-eaters weigh **${pc(L[1].stock / L[0].stock)}** of the plants.\nPer kcal they turn over ${num(1 / slow[0], 2)} times faster than the plants. The next two levels are ${num(slow[1], 2)} and ${num(slow[2], 2)} times slower than their food; the red marks lie at ${pass.slice(1).map((q) => num(1 / q, 2)).join(' and ')}.`;
      }
    }
  });
  v.readout(() => read);
}

/* ── 7.11 ── */
const PART = [['growth', 'green'], ['burnt', 'orange'], ['eaten by the next level', 'purple'], ['decomposed', 'teal']];
export function lindemanViz(v) {
  const mode = v.select('show', [{ value: 'table', label: 'read the table' }, { value: 'shake', label: 'shake the numbers' }, { value: 'waters', label: 'three waters' }], 'table');
  const on = PART.map(([name]) => v.toggle(`count: ${name}`, true)), stretch = v.toggle('stretch every row', false);
  const size = v.slider('errors, times the printed ones', 0, 3, 1, { step: 0.1, decimals: 1 }), way = v.select('the losses', [{ value: 'follow', label: 'follow the growth' }, { value: 'fixed', label: 'stay as printed' }], 'follow'), burnt = v.select('production', [{ value: 'with', label: 'with respiration' }, { value: 'without', label: 'without' }], 'with');
  let seed = 1; const again = v.button('new draws', () => { seed = (seed % 9999) + 1; v.invalidate(); }); v.shareState('draws', { get: () => ({ seed }), validate: (d) => Number.isInteger(d?.seed) && d.seed >= 1 && d.seed <= 9999, set: (d) => { seed = d.seed; } });
  const measure = v.select('compare', [{ value: 'taken', label: 'with respiration' }, { value: 'net', label: 'without' }, { value: 'burnt', label: 'share burnt' }], 'taken'), lower = v.toggle('Mendota’s plants at 250, not 321', false);
  const cedar = LINDEMAN.cedar, mendota = LINDEMAN.mendota;
  const T = sheet(v, 'Cedar Bog Lake (g-cal per cm² a year)', { weight: 1.3 }), E = panel(v, 'Each level ÷ the level below', { x: [0.4, 2.6], y: [0, 45], ylabel: '%', xticks: [[1, 'plant-eaters'], [2, 'meat-eaters']] });
  const S = panel(v, 'Two thousand versions of the table', { x: [0, 30], y: [0, 45], xlabel: 'plant-eaters ÷ plants (%)', ylabel: 'meat-eaters ÷ plant-eaters (%)', height: 350, weight: 1.2 }), B = sheet(v, 'Does the efficiency rise up the chain?', { height: 350 }), W = panel(v, 'Three waters', { x: [0.8, 4.2], y: [0, 25], ylabel: '%', full: true, height: 340 });
  const legend = legends(v), cloud = memo((o) => M.shake(cedar, o)); let read = '';
  v.render(() => {
    const m = mode.value, a = m === 'table', b = m === 'shake', c = m === 'waters'; vis([...on, stretch], a); vis([size, way, burnt, again], b); again.hidden = !b || size.value === 0; vis([measure], c); vis([lower], c && measure.value !== 'burnt'); show([T, E], a); show([S, B], b); show([W], c);
    if (a) {
      const flags = on.map((q) => q.value), t = M.totals(cedar.parts, flags), big = Math.max(...t), any = big > 0, r = any && t[0] > 0 && t[1] > 0 ? M.ratios(t) : null, all = flags.every(Boolean), row = wideView(T) ? 310 / 3 : 92; tall(T, 3 * row); const p = pen(T);
      legend([...PART.filter((_, i) => flags[i]).map(([n, k]) => [k, n, { area: true }]), r && ['accent', 'your division', { dot: true }], ['ink', 'as printed in the paper'], !any && ['muted', 'nothing counted yet', { area: true }]]);
      [2, 1, 0].forEach((l, i) => { const y = i * row; p.say(cedar.levels[l], 6, y + 14, { weight: 700 }); p.say(num(t[l], 4), p.W - 6, y + 14, { align: 'right', weight: 700 }); const full = p.W - 12, scale = stretch.value ? t[l] : big; let u = 6; cedar.parts[l].forEach((q, j) => { if (!flags[j] || q === 0 || !scale) return; const w = (full * q) / scale; p.box(u, y + 26, w, 40, solid(PART[j][1], 0.7)); if (w > 34) p.say(num(q), u + w / 2, y + 46, { align: 'center', size: 12.5 }); u += w; }); if (!any) p.box(6, y + 26, full, 40, { fill: 'muted', fillAlpha: 0.08, color: 'muted' }); });
      [13.3, 22.3].forEach((q, i) => { E.line(i + 0.62, q, i + 1.38, q, { color: 'ink', width: 2.5 }); E.text(`${q}`, i + 0.62, q, { align: 'left', size: 12, dy: -10 }); }); if (r) r.forEach((q, i) => E.dot(i + 1, 100 * q, { color: 'accent', r: 7 }));
      read = r ? `Your division: ${num(t[1], 4)} ÷ ${num(t[0], 4)} = **${pc(r[0])}** and ${num(t[2], 4)} ÷ ${num(t[1], 4)} = **${pc(r[1])}**.\n${all ? 'The paper prints 13.3% and 22.3%. The second does not follow from its own table, not even by rounding (20.5 to 21.4%).' : r[1] < r[0] ? 'With this count the ratio falls up the chain.' : r[1] - r[0] < 0.01 ? 'With this count the rise is less than one point.' : 'With this count the ratio still rises.'}` : 'Count at least one part of the table that both lower levels have.';
    } else if (b) {
      const o = { size: size.value, follow: way.value === 'follow', burnt: burnt.value === 'with', seed: size.value === 0 ? 1 : seed, n: 2000 }, z = cloud(JSON.stringify(o), o), share = M.risingShare(z), off = z.filter(([x, y]) => x > 0.3 || y > 0.45).length, mid = M.shake(cedar, { ...o, size: 0, n: 1 })[0];
      legend([share > 0 && ['green', 'efficiency rises', { dot: true }], share < 1 && ['red', 'it does not', { dot: true }], ['gold', 'the table as printed', { dot: true }], ['ink', 'equal efficiencies', { dash: true }]]);
      const on2 = z.filter(([x, y]) => x <= 0.3 && y <= 0.45), dots = (f, col) => { const q = on2.filter(f); if (q.length) S.dots(q.map(([x, y]) => [100 * x, 100 * y]), { r: 1.8, color: col, alpha: 0.55 }); }; dots(([x, y]) => y > x, 'green'); dots(([x, y]) => y <= x, 'red'); S.line(0, 0, 30, 30, { color: 'ink', width: 1.8, dash: [6, 4] }); S.dot(100 * mid[0], 100 * mid[1], { color: 'gold', r: 7 });
      tall(B, wideView(B) ? 350 : 170); const p = pen(B), full = p.W - 16, row = p.H / 2; [['rises', share, 'green'], ['does not rise', 1 - share, 'red']].forEach(([name, q, col], i) => { p.say(name, 8, i * row + 14); p.say(`${whole(q * 2000)} of 2,000`, p.W - 8, i * row + 14, { align: 'right' }); if (q > 0) p.box(8, i * row + 28, Math.max(1.5, full * q), row - 40, solid(col, 0.7)); });
      read = `${o.size === 0 ? 'Without errors every draw is the printed table: ' : `The efficiency rises from plant-eaters to meat-eaters in **${pc(share, share > 0.995 && share < 1 ? 2 : 0)}** of 2,000 draws. The table itself gives `}${pc(mid[0])} and ${pc(mid[1])}.${off ? ` ${whole(off)} ${off === 1 ? 'draw lies' : 'draws lie'} outside the chart.` : ''}\n${o.burnt ? 'With respiration counted, the rise rests partly on the large share that meat-eaters burn.' : 'Without respiration the two efficiencies are almost equal, and small errors decide.'}`;
    } else {
      const k = measure.value, plants = lower.value ? [250, (107 * 250) / 321, 42, 10] : mendota.parts[0], MP = [plants, ...mendota.parts.slice(1)], rowOf = (P) => P.map((q) => ({ taken: sum(q), net: sum(q) - q[1], burnt: q[1] })), sets = [['Cedar Bog Lake', rowOf(cedar.parts), 'accent'], ['Lake Mendota', rowOf(MP), 'orange'], ['Silver Springs', SILVER.levels, 'green']];
      legend(sets.map(([n, , col]) => [col, n])); const share = k === 'burnt'; W.setTitle(share ? 'Share of the intake that is burnt' : k === 'taken' ? 'Total ÷ total of the level below, respiration counted' : 'The same without respiration'); W.setView(share ? [0.8, 4.2] : [1.8, 4.2], share ? [0, 100] : [0, 25]); W.setTicks([share && [1, 'plants'], [2, share ? 'plant-e.' : 'plant-eaters'], [3, share ? 'meat-e.' : 'meat-eaters'], [4, 'top']].filter(Boolean), undefined);
      const curves = sets.map(([n, L, col]) => { const q = share ? L.map((l) => l.burnt / l.taken) : L.slice(1).map((l, i) => l[k] / L[i][k]), pts = q.map((y, i) => [i + (share ? 1 : 2), 100 * y]); W.path(pts, { color: col, width: 2.2 }); pts.forEach((g) => W.dot(...g, { color: col, r: 6 })); return [n, q]; }), up = curves.filter(([, q]) => q.every((y, i) => i === 0 || y > q[i - 1])).map((q) => q[0]);
      read = `${share ? 'Share burnt' : 'Efficiency'}, level by level: ${curves.map(([n, q]) => `${n} ${q.map((y) => (100 * y).toFixed(share ? 0 : 1)).join(', ')}`).join('; ')} (%).\nIt rises at every step in **${up.length ? list(up) : 'none of the three'}**${up.length === 3 ? ', all three' : up.length === 1 ? ' only' : ''}.${lower.value && !share ? ' Mendota uses the lower plant value of Lindeman’s footnote.' : ''}`;
    }
  });
  v.readout(() => read);
}
