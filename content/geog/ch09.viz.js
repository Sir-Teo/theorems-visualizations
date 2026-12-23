// Visualizations for GEOG 9.1, 9.2 and 9.11. Models: ch09a.model.shared.js; data: ch09.data.shared.js.
import * as M from './ch09a.model.shared.js';
import { DENSITY, EDGE_1842, LEY_1842, RENT_1842, TAX_1842 } from './ch09.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const thousands = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',');
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
/** Two numbers as text, with more digits if they would otherwise look equal. */
const pair = (a, b, d) => { let n = d; while (n < d + 3 && a !== b && fixed(a, n) === fixed(b, n)) n++; return [fixed(a, n), fixed(b, n)]; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const disc = (r) => seq(0, 2 * Math.PI, 90, (q) => [r * Math.cos(q), r * Math.sin(q)]);
/** A flat ring between two radii. */
const ring = (s, r0, r1, color, alpha = 0.4) => { if (r1 - r0 > 1e-6) s.rings(r0 > 1e-6 ? [disc(r1), disc(r0)] : [disc(r1)], { evenodd: true, fill: color, fillAlpha: alpha, stroke: false }); };

/* ── 9.1 ── */
const GARDENS = 4, FOREST = 7; // miles: his examples, set by the needs of the town
const PLAIN = [{ name: 'your crop', color: 'purple' }, { name: 'firewood', color: 'teal', Y: 10, margin: 40, F: 1 }, { name: 'grain', color: 'orange', Y: 4, margin: 60, F: 1 }];
export const crops = (Y, margin, F) => PLAIN.map((c) => { const q = { Y, margin, F, ...c }; return { ...q, a: q.Y * q.margin, k: q.Y * q.F, end: q.margin / q.F }; });
export function thunenViz(v) {
  const mode = v.select('show', [{ value: 'rings', label: 'his rings and his tax' }, { value: 'order', label: 'which crop goes inside' }, { value: 'river', label: 'a river or a road' }], 'rings');
  const yld = v.slider('yield of the soil (grains harvested per grain sown)', 5, 10, 8, { step: 0.5, decimals: 1 }), tax = v.slider('tax on grain (taler per Scheffel)', 0, 1.15, 0, { step: 0.01, decimals: 2 });
  const Y = v.slider('your crop: yield (tonnes per hectare)', 2, 20, 12, { step: 0.5, decimals: 1 }), mar = v.slider('your crop: price minus cost (per tonne)', 5, 50, 45, { step: 1 }), F = v.slider('your crop: freight (per tonne and km)', 0.2, 2, 1.6, { step: 0.05, decimals: 2 });
  const k = v.slider('freight on the line, compared with a cart', 0.1, 1, 0.1, { step: 0.01, decimals: 2 });
  const P = panel(v, 'The plain, seen from above', { x: [-36, 36], y: [-36, 36], equal: true, height: 370, xlabel: 'German miles from the town' }), R = panel(v, 'What the land earns', { x: [0, 40], y: [0, 1900], height: 370, xlabel: 'German miles from the town', ylabel: 'rent (taler)' }), T = panel(v, 'What the tax brings in', { x: [0, 1.2], y: [0, 260], height: 200, full: true, xlabel: 'tax (taler per Scheffel of rye)', ylabel: 'revenue (his scale)' });
  const C = panel(v, 'Bids for the land', { x: [0, 70], y: [0, 600], height: 330, xlabel: 'km from the market', ylabel: 'rent per hectare' }), D = panel(v, 'The rings that result', { x: [-70, 70], y: [-70, 70], equal: true, height: 330, xlabel: 'km from the market' });
  const W = panel(v, 'The plain with a river or road through the town', { x: [-60, 60], y: [-34, 34], equal: true, height: 360, minWidth: 600, weight: 1.9, xlabel: 'German miles from the town' }), G = panel(v, 'Land under the plough', { x: [0, 1], y: [0, 7], height: 360, xlabel: 'freight on the line ÷ cart freight', ylabel: 'times the area without the line' });
  const farm = W.handle(40, 12, { color: 'gold', r: 8, constrain: { x: [-58, 58], y: [-32, 32] } }), legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value; vis([yld, tax], m === 'rings'); vis([Y, mar, F], m === 'order'); vis([k], m === 'river'); [P, R, T].forEach((s) => show(s, m === 'rings')); [C, D].forEach((s) => show(s, m === 'order')); [W, G].forEach((s) => show(s, m === 'river')); farm.visible = m === 'river';
    if (m === 'rings') {
      const y = yld.value, t = tax.value, a = M.TOWN_PRICE - t, z = M.grainRings(y, a), K = M.ley(y), Q = M.threeField(y), examples = z.edge > FOREST + 1, inner = examples ? FOREST : 0, leyEnd = Math.max(0, M.distanceAt(K.cost / K.grain, a)), his = [];
      if (near(y, 8) && t < 1e-9) RENT_1842.forEach((q) => his.push(q)); if (t < 1e-9 && EDGE_1842[y]) his.push([EDGE_1842[y], 0]);
      const top = near(y, 10), best = M.bestTax(y), now = M.revenue(y, t), beyond = z.edge > 0 && !examples;
      legend([...(examples ? [['pink', 'gardens and milk'], ['teal', 'forest: both widths are his examples']] : []), ...(leyEnd > 0 ? [['green', 'ley farming: grain and pasture in turn']] : []), ...(z.edge > 0 ? [['orange', 'three fields, one left fallow']] : []), ...(his.length || top ? [['ink', 'printed by Thünen', { dot: true }]] : []), ['red', 'revenue of the tax'], ...(top ? [] : [['muted', 'revenue on a soil of yield 10', { dash: true }]])]);
      if (examples) { ring(P, 0, GARDENS, 'pink', 0.55); ring(P, GARDENS, FOREST, 'teal', 0.5); } ring(P, inner, Math.max(inner, z.ley), 'green'); ring(P, Math.max(inner, z.ley), z.edge, 'orange', 0.45);
      if (z.edge > 0) P.path(disc(z.edge), { color: 'orange', width: 2 }); P.dot(0, 0, { color: 'ink', r: 4 }); if (z.edge <= 0) P.text('no field pays', 0, 0, { dy: 22, size: 13, color: 'muted', align: 'center' });
      const line = (s, x0, x1, color, w, alpha = 1) => { if (x1 > x0 + 1e-6) R.path(seq(x0, x1, 60, (x) => [x, M.rentOf(s, M.farmPrice(x, a))]), { color, width: w, alpha }); };
      line(K, 0, leyEnd, 'green', 1.6, 0.7); line(Q, 0, z.edge, 'orange', 1.6, 0.7); line(K, 0, z.ley, 'green', 4); line(Q, z.ley, z.edge, 'orange', 4); his.forEach((q) => R.dot(q[0], q[1], { color: 'ink', r: 4 }));
      if (!top) T.path(seq(0, 1.2, 240, (x) => [x, M.revenue(10, x)]), { color: 'muted', dash: true, width: 1.6 }); T.path(seq(0, 1.2, 240, (x) => [x, M.revenue(y, x)]), { color: 'red', width: 2.5 }); if (top) TAX_1842.forEach((q) => T.dot(q[0], q[2], { color: 'ink', r: 4.5 })); T.line(t, 0, t, now, { color: 'red', dash: true, width: 1.5 }); T.dot(t, now, { color: 'red', r: 6.5 });
      const leyHis = LEY_1842[y], printed = t < 1e-9 && EDGE_1842[y] ? ` He printed ${leyHis ? `${fixed(leyHis)} and ` : ''}${fixed(EDGE_1842[y])}.` : '';
      read = z.edge <= 0 ? `A farmer is paid ${fixed(a, 2)} taler per Scheffel in the town. On this soil that is less than the crop costs even at the town gate: **no field pays**, and the tax brings in nothing.` : `A farmer is paid ${fixed(a, 2)} taler per Scheffel in the town. ${z.ley > 0 ? `Ley farming pays best out to **${fixed(z.ley)}** miles, three fields from there to **${fixed(z.edge)}** miles.` : `Three fields pay best everywhere, out to **${fixed(z.edge)}** miles; ley farming pays nowhere best.`}${printed}${z.ley > 0 && examples && z.ley <= FOREST ? ' Its ring is hidden here by the fixed inner circles.' : ''}${beyond ? ' Gardens and forest are not drawn: his widths for them, 4 and 7 miles, suppose a larger plain than this.' : ''}`;
      read += `\n${t < 0.005 ? 'No tax, no revenue.' : z.edge <= 0 ? 'The plain has gone wild.' : `The tax shrinks the tilled area to ${fixed(100 * M.areaLeft(y, t), 0)}% and brings in ${fixed(now, 0)} on his scale.`} On this soil the most is ${fixed(M.revenue(y, best), 0)}, at a tax of ${fixed(best, 2)}.${t > best + 0.03 ? ' You are past the peak: a lower tax would bring in more.' : ''}`;
    } else if (m === 'order') {
      const B = crops(Y.value, mar.value, F.value), far = Math.max(...B.map((c) => c.end)), z = M.zones(B).filter((q) => q.who >= 0), grown = [...new Set(z.map((q) => q.who))], out = B.map((_, i) => i).filter((i) => !grown.includes(i)), win = Math.max(66, far * 1.06), order = grown.map((i) => B[i]);
      legend(B.map((c) => [c.color, c.name])); C.setView([0, win], [0, Math.max(...B.map((c) => c.a)) * 1.08]); D.setView([-win, win], [-win, win]);
      B.forEach((c) => C.line(0, c.a, c.end, 0, { color: c.color, width: 1.8 })); z.forEach((q) => { const c = B[q.who]; C.line(q.from, c.a - c.k * q.from, q.to, c.a - c.k * q.to, { color: c.color, width: 4.5 }); ring(D, q.from, q.to, c.color, 0.45); }); D.dot(0, 0, { color: 'ink', r: 4 });
      const most = [...B].sort((p, q) => q.Y - p.Y)[0], tie = B.filter((c) => near(c.Y, most.Y)).length > 1, steep = [...B].sort((p, q) => q.k - p.k);
      read = `From the market outwards: **${list(order.map((c) => c.name))}**. Steepness (yield × freight): ${B.map((c) => `${c.name} ${fixed(c.k)}`).join(', ')}.\n`;
      read += out.length ? `${list(out.map((i) => B[i].name)).replace(/^./, (c) => c.toUpperCase())} ${out.length > 1 ? 'are' : 'is'} grown nowhere: at every distance some other line is at least as high. ` : 'All three are grown, and the order is the order of steepness. ';
      read += tie ? '' : grown.includes(B.indexOf(most)) && order[0] !== most ? `The highest yield (${most.name}) is **not** in the innermost ring.` : order[0] === most && steep[0] === most ? `Here ${most.name} has the highest yield and also the steepest line.` : '';
      read += ` Your crop stops paying at ${fixed(B[0].end, 0)} km, whatever its yield.`;
    } else {
      const c = k.value, z = M.grainRings(8), e = M.cartMiles(farm.x, farm.y, c), p = Math.max(0, M.farmPrice(e.miles)), gain = M.reachGain(c), line = c < 1, direct = Math.hypot(farm.x, farm.y), alone = Math.max(0, M.farmPrice(direct));
      legend([['green', 'ley farming'], ['orange', 'three fields'], ...(line ? [['blue', 'river or road']] : []), ['muted', 'edge of the fields without the line', { dash: true }], ['gold', 'your farm and its cheapest way'], ['purple', 'tilled area']]);
      const shape = (r) => (line ? M.reach(r, c) : disc(r)); W.rings([shape(z.edge), shape(z.ley)], { evenodd: true, fill: 'orange', fillAlpha: 0.45, color: 'orange', width: 1.5 }); W.rings([shape(z.ley)], { fill: 'green', fillAlpha: 0.4, stroke: false });
      if (line) W.line(-80, 0, 80, 0, { color: 'blue', width: 4 }); W.path(disc(z.edge), { color: 'muted', dash: true, width: 1.6 });
      if (e.joins === null) W.line(farm.x, farm.y, 0, 0, { color: 'gold', width: 3 }); else W.path([[farm.x, farm.y], [e.joins, 0], [0, 0]], { color: 'gold', width: 3 }); W.dot(0, 0, { color: 'ink', r: 5, label: 'town', labelPos: 's' });
      G.path(seq(0.1, 1, 120, (x) => [x, M.reachGain(x)]), { color: 'purple', width: 2.5 }); G.dot(c, gain, { color: 'purple', r: 6.5 });
      const K = M.rentOf(M.ley(8), p), Q = M.rentOf(M.threeField(8), p), best = Math.max(K, Q);
      read = `Your farm is ${fixed(direct)} miles from the town, but its cheapest way costs as much as **${fixed(e.miles)}** cart miles${e.joins === null ? ': straight to the town by cart' : Math.abs(farm.y) < 0.05 ? ', all of it on the line' : `, joining the line ${fixed(Math.abs(e.joins))} miles from the town`}. Rye is worth ${fixed(p, 2)} taler there${fixed(p, 2) === fixed(alone, 2) ? '' : `, against ${fixed(alone, 2)} without the line`}. `;
      read += best > 0 ? `${K >= Q ? 'Ley farming' : 'The three-field system'} pays best, with a rent of ${fixed(best, 0)} taler.` : 'No grain farming pays there.';
      read += `\n${line ? `At ${fixed(c, 2)} of cart freight the tilled area is **${fixed(gain, gain < 1.095 ? 2 : 1)} times** as large${z.edge / c > 60 ? `, and reaches ${fixed(z.edge / c, 0)} miles along the line${z.edge / c > 100 ? ', far beyond this map' : ''}` : ''}.` : 'At equal freight the line gives no gain: the circles are back.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 9.2 ── */
const SITES = [{ name: 'ore', color: 'orange' }, { name: 'coal', color: 'purple' }, { name: 'market', color: 'blue' }];
const nicePct = (x) => (x < 0.05 ? 'less than 0.1' : fixed(x));
export function weberViz(v) {
  const mode = v.select('show', [{ value: 'pull', label: 'weights and strings' }, { value: 'steps', label: 'step to the answer' }, { value: 'corner', label: 'when a corner wins' }], 'pull');
  const set = v.select('places', [{ value: 'three', label: 'ore, coal, market' }, { value: 'six', label: 'Kuhn’s six places' }], 'three');
  const w1 = v.slider('ore per tonne of product (t)', 0.1, 3, 1.2, { step: 0.05, decimals: 2 }), w2 = v.slider('coal per tonne of product (t)', 0.1, 3, 0.8, { step: 0.05, decimals: 2 }), n = v.slider('steps taken', 1, 400, 40, { int: true, log: true }), test = v.toggle('test the corners first', false);
  const box = { x: [4, 96], y: [8, 62] }, S = panel(v, 'Where to put the plant', { x: [0, 100], y: [0, 70], equal: true, height: 340, weight: 1.45, xlabel: 'km' });
  // Places stay 5 km apart while they are dragged. A reopened link must put every handle exactly where it was, so nothing is moved then.
  const place = (i) => (x, y) => {
    const at = [Math.max(box.x[0], Math.min(box.x[1], x)), Math.max(box.y[0], Math.min(box.y[1], y))], h = H[i];
    return h.dragging && H.some((o) => o !== h && Math.hypot(o.x - at[0], o.y - at[1]) < 5) ? [h.x, h.y] : at;
  };
  const H = [[12, 12], [88, 18], [40, 60]].map((p, i) => S.handle(p[0], p[1], { color: SITES[i].color, r: 8, label: SITES[i].name, labelPos: ['se', 's', 'n'][i], constrain: place(i) })), places = () => (set.value === 'six' && mode.value === 'steps' ? M.KUHN : H.map((h) => [h.x, h.y]));
  const snap = (own) => (x, y) => { x = Math.max(3, Math.min(97, x)); y = Math.max(3, Math.min(67, y)); const a = own().dragging && places().find((q) => Math.hypot(q[0] - x, q[1] - y) < 1.4); return a ? a.slice() : [x, y]; };
  const knot = S.handle(66, 28, { color: 'gold', r: 8, constrain: snap(() => knot) }), start = S.handle(80, 55, { color: 'gold', r: 8, constrain: snap(() => start) });
  const rest = v.button('let the knot slide to rest', () => { const q = M.leastCost(places(), [w1.value, w2.value, 1]).p; knot.set(q[0], q[1]); }), bad = v.button('take the bad start', () => { start.set(50 + 20 * M.badStart, 35); });
  const Fp = panel(v, 'The pulls laid end to end', { x: [-2, 2], y: [-2, 2], equal: true, height: 340, xlabel: 'tonnes' }), E = panel(v, 'Cost above the least', { x: [0, 40], y: [1e-10, 100], ylog: true, height: 340, xlabel: 'steps', ylabel: '% (10⁻¹⁰ stands for equal)' }), Q = panel(v, 'All pairs of weights, for this triangle', { x: [0, 3.12], y: [0, 3.12], height: 340, xlabel: 'ore (t per tonne of product)', ylabel: 'coal (t)' });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, six = m === 'steps' && set.value === 'six', A = places(), w = six ? [1, 1, 1, 1, 1, 1] : [w1.value, w2.value, 1], best = six ? { p: [50, 35], corner: -1 } : M.leastCost(A, w), least = M.haul(A, w, best.p), above = (p) => Math.max(0, 100 * (M.haul(A, w, p) / least - 1));
    vis([set, n, test], m === 'steps'); vis([w1, w2], !six); vis([rest], m === 'pull'); vis([bad], six); show(Fp, m === 'pull'); show(E, m === 'steps'); show(Q, m === 'corner'); H.forEach((h) => { h.visible = !six; }); knot.visible = m === 'pull'; start.visible = m === 'steps';
    const site = six ? '' : best.corner >= 0 ? `at the ${SITES[best.corner].name}${best.corner < 2 ? ' site' : ''}` : 'between the three places', where = best.corner >= 0 ? 'at a corner' : 'inside';
    const rows = six ? [['ink', 'six places of equal weight', { dot: true }]] : SITES.map((q, i) => [q.color, `${q.name}, ${fixed(w[i], 2)} t`, { dot: true }]);
    if (!six) S.poly(A, { fill: 'muted', fillAlpha: 0.08, color: 'faint', width: 1 }); else A.forEach((a) => S.dot(a[0], a[1], { color: 'ink', r: 5 }));
    if (m !== 'corner') S.contour((x, y) => above([x, y]), [2, 10, 30], { color: 'muted', width: 1.2, alpha: 0.8, res: 90 });
    if (m === 'pull') {
      const p = [knot.x, knot.y], r = M.pull(A, w, p), on = A.findIndex((a) => Math.hypot(a[0] - p[0], a[1] - p[1]) < 1e-9), own = r.here, still = on >= 0 ? r.size <= own + 1e-9 : r.size < 0.01, L = 16;
      legend([...rows, ['gold', 'the knot: your plant', { dot: true }], ['green', 'least cost', { dot: true }], ...(r.size > 0.01 ? [['red', on >= 0 ? 'pull of the other places' : 'pull left over']] : []), ...(on >= 0 ? [[SITES[on].color, `circle: what the ${SITES[on].name} weight can hold`, { dash: true }]] : []), ['muted', 'cost 2, 10 and 30% above the least']]);
      A.forEach((a, i) => S.line(p[0], p[1], a[0], a[1], { color: SITES[i].color, width: 1.5 + 2 * w[i] })); if (r.size > 0.01) S.arrow(p[0], p[1], p[0] + (L * r.x) / Math.max(1, r.size), p[1] + (L * r.y) / Math.max(1, r.size), { color: 'red', width: 3, head: 10 }); S.dot(best.p[0], best.p[1], { color: 'green', r: 10, hollow: true, width: 3 });
      const at = [[0, 0]]; const arrows = []; A.forEach((a, i) => { const d = Math.hypot(a[0] - p[0], a[1] - p[1]), q = at[at.length - 1]; if (d < 1e-9) return; const e = [q[0] + (w[i] * (a[0] - p[0])) / d, q[1] + (w[i] * (a[1] - p[1])) / d]; arrows.push([q, e, SITES[i].color]); at.push(e); });
      const xs = [...at.map((q) => q[0]), ...(on >= 0 ? [-own, own] : [])], ys = [...at.map((q) => q[1]), ...(on >= 0 ? [-own, own] : [])], mid = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], half = 0.62 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.5); Fp.setView([mid[0] - half, mid[0] + half], [mid[1] - half, mid[1] + half]);
      if (on >= 0) Fp.circle(0, 0, own, { color: SITES[on].color, dash: true, width: 2.5 }); arrows.forEach(([q, e, color]) => Fp.arrow(q[0], q[1], e[0], e[1], { color, width: 3.5, head: 11 })); const e = at[at.length - 1]; if (r.size > 0.01) Fp.arrow(0, 0, e[0], e[1], { color: 'red', width: 2.5, head: 10 }); Fp.dot(0, 0, { color: 'gold', r: 5 });
      read = `Your plant: **${fixed(M.haul(A, w, p))}** tonne-km per tonne of product. The least possible is ${fixed(least)}, ${site}${above(p) < 1e-6 ? '' : `; you are ${nicePct(above(p))}% above it`}.\n`;
      const [theirs, held] = pair(r.size, own, 2); read += on >= 0 ? `At the ${SITES[on].name} the other places pull with ${theirs} t against ${held} t there: ${still ? '**the corner holds**' : '**the knot is pulled away**'}.` : still ? 'The pulls form a closed triangle: **nothing is left over**, the knot is at rest.' : `The pulls do not close: ${fixed(r.size, 2)} t is left over and drags the knot along the red arrow.`;
    } else if (m === 'steps') {
      const N = Math.round(n.value), s = [start.x, start.y], path = M.walk(A, w, s, N, test.value), last = path[path.length - 1], dist = Math.hypot(last[0] - best.p[0], last[1] - best.p[1]), here = A.some((a) => Math.hypot(a[0] - s[0], a[1] - s[1]) < 1e-9), wasStuck = path.findIndex((q, i) => i < path.length - 1 && q[0] === path[i + 1][0] && q[1] === path[i + 1][1] && A.some((a) => Math.hypot(a[0] - q[0], a[1] - q[1]) < 1e-9));
      legend([...rows, ['gold', 'start and steps'], ['green', 'least cost', { dot: true }], ['muted', 'cost 2, 10 and 30% above the least']]);
      S.path(path, { color: 'gold', width: 2 }); path.slice(1, 60).forEach((q) => S.dot(q[0], q[1], { color: 'gold', r: 3 })); S.dot(best.p[0], best.p[1], { color: 'green', r: 10, hollow: true, width: 3 });
      const pts = path.map((q, i) => [i, Math.max(1e-10, above(q))]); E.setView([0, Math.max(5, N)], [1e-10, 300]); E.path(pts, { color: 'gold', width: 2.5 }); if (pts.length < 60) pts.forEach((q) => E.dot(q[0], q[1], { color: 'gold', r: 3.5 })); if (path.length === 2) E.dot(1, 1e-10, { color: 'gold', r: 5 });
      const wrong = wasStuck >= 0 && dist > 1e-6; read = `The least-cost point is ${six ? 'the middle of the figure' : site}. `;
      if (test.value && best.corner >= 0) read += 'The corner test finds it **at once**: the other places pull there with less than its own weight. No steps are needed.';
      else if (wrong) read += here ? '**Stuck at the start.** The rule divides by the distance to each place, and here one distance is zero.' : `**Stuck after step ${wasStuck}:** the rule has landed on one of the places, where it divides by zero. Yet the cost is still ${nicePct(above(last))}% above the least.`;
      else read += `After ${N} step${N === 1 ? '' : 's'} the plant is ${dist < 0.01 ? 'less than 0.01' : fixed(dist, 2)} km from it and the cost ${above(last) < 1e-8 ? 'equals the least cost to ten digits' : above(last) < 0.001 ? 'is less than 0.001% above the least' : `is ${fixed(above(last), 3)}% above the least`}.`;
      let slow = 0; if (!test.value || best.corner < 0) for (let i = 1; i < path.length; i++) if (above(path[i]) > above(path[i - 1]) + 1e-9) slow = i;
      read += `\n${slow ? 'A step raised the cost.' : path.length > 1 && !wrong ? 'No step has raised the cost.' : 'A stopped rule is not a solution: test the places themselves first.'}${here && test.value && best.corner < 0 ? ' The start is one of the places. It fails the corner test, so the first step leaves it along the pull of the others.' : ''}`;
    } else {
      const col = SITES.map((q) => v.rgb(q.color).slice(0, 3)), mid = v.rgb('green').slice(0, 3), r = [0, 1, 2].map((j) => M.pull(A, w, A[j])), idx = w[0] + w[1], rule = w[0] >= 1 + w[1] - 1e-9 ? 0 : w[1] >= 1 + w[0] - 1e-9 ? 1 : idx <= 1 + 1e-9 ? 2 : -1;
      const seen = new Set(); for (let i = 0; i <= 30; i++) for (let j = 0; j <= 30; j++) seen.add(M.winner(A, [Math.max(0.01, i / 10), Math.max(0.01, j / 10), 1]));
      legend([...SITES.map((q, i) => [q.color, `${q.name}${seen.has(i) ? ', and weights that put the plant there' : ''}`]), ...(seen.has(-1) ? [['green', 'plant in between']] : []), ['ink', 'one weight equals the other two together', { dash: true }], ['gold', 'your weights', { dot: true }]]);
      A.forEach((a, i) => S.line(best.p[0], best.p[1], a[0], a[1], { color: SITES[i].color, width: 1.5 + 2 * w[i] })); S.dot(best.p[0], best.p[1], { color: 'green', r: 11, hollow: true, width: 3.5 }); if (best.corner < 0) S.text('plant', best.p[0], best.p[1], { dy: 24, size: 13, color: 'ink', plate: true, align: 'center' });
      Q.raster((x, y) => { if (x < 0 || y < 0 || x > 3 || y > 3) return null; const j = M.winner(A, [x, y, 1]); return [...(j < 0 ? mid : col[j]), 0.38]; }, { res: 2, key: A.flat().map((x) => x.toFixed(2)).join() });
      [[1, 0, 3, 2], [0, 1, 2, 3], [1, 0, 0, 1]].forEach((q) => Q.line(...q, { color: 'ink', dash: true, width: 1.8 })); Q.dot(w[0], w[1], { color: 'gold', r: 7 });
      const j = best.corner, turn = (i) => { const [a, b] = [0, 1, 2].filter((q) => q !== i).map((q) => Math.atan2(A[q][1] - A[i][1], A[q][0] - A[i][0])); let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d; return (180 * d) / Math.PI; };
      read = `Materials weigh ${fixed(idx, 2)} times the product. The least-cost plant is **${site}**. `;
      read += j >= 0 ? `There the others pull with ${fixed(r[j].size, 2)} t, no more than the ${fixed(r[j].here, 2)} t there. ${rule === j ? 'Its weight also equals or exceeds the other two together, so the shape of the triangle does not matter.' : `Its weight is **less** than the other two together (${fixed(w.reduce((a, b) => a + b, 0) - w[j], 2)} t); but those two pull in directions ${fixed(turn(j), 0)}° apart, so they partly cancel. That is what saves it.`}` : `Every corner loses: the pulls of the others are ${SITES.map((q, i) => `${pair(r[i].size, r[i].here, 2).join(' against ')} t at the ${q.name}`).join(', ')}.`;
      read += `\nWith this triangle and this much coal, the ore site would win from **${fixed(r[0].size, 2)} t** of ore. The rule “as heavy as the others together” would ask for ${fixed(1 + w[1], 2)} t.`;
    }
  });
  v.readout(() => read);
}

/* ── 9.11 ── */
const USE = ['blue', 'pink', 'orange'], HOUSE = [{ name: 'lower income', color: 'orange', n: 3e5, s: 200, t: 300 }, { name: 'higher income', color: 'purple', n: 3e5 }];
const shade = (v, d) => v.ramp(Math.max(0, Math.min(1, (Math.log10(d) - 2.3) / 2.1)), 'accent');
export function bidRentViz(v) {
  const mode = v.select('show', [{ value: 'bid', label: 'who lives in the middle' }, { value: 'bend', label: 'ring road, second centre' }, { value: 'real', label: 'real cities' }], 'bid');
  const t = v.slider('higher income: cost of commuting (per km and year)', 100, 2000, 500, { step: 20 }), s = v.slider('higher income: land per household (m²)', 200, 1500, 600, { step: 20 }), farm = v.slider('rent paid by farms (per m² and year)', 0.2, 4, 1, { step: 0.1, decimals: 1 }), swap = v.toggle('swap the two groups by decree', false);
  const extra = v.select('besides the centre', [{ value: 'none', label: 'nothing' }, { value: 'ring', label: 'a ring road' }, { value: 'twin', label: 'a second centre' }], 'ring'), d = v.slider('its distance from the centre (km)', 4, 20, 12, { step: 0.5, decimals: 1 }), q = v.slider('its pull, compared with the centre (%)', 10, 100, 60, { step: 5 }), cost = v.slider('cost of travel (times the starting value)', 0.8, 2, 1, { step: 0.1, decimals: 1 });
  const city = v.select('city', Object.keys(DENSITY), 'Chicago'), from = v.slider('leave out the inner (km)', 0, 10, 0, { step: 2, int: true }), to = v.slider('fit out to (km)', 20, 40, 40, { step: 2, int: true });
  const P = panel(v, 'The city from above', { x: [-14, 14], y: [-14, 14], equal: true, height: 330, xlabel: 'km' }), B = panel(v, 'What each group can pay for land', { x: [0, 14], y: [0, 14], height: 330, xlabel: 'km from the centre', ylabel: 'per m² and year' });
  const Z = panel(v, 'Who pays most', { x: [-20, 20], y: [-20, 20], equal: true, height: 330, xlabel: 'km', weight: 1.2 }), X = panel(v, 'Bids along the line through the centre', { x: [-20, 20], y: [0, 108], height: 330, xlabel: 'km', ylabel: 'bid (index)' });
  const C = panel(v, 'Residents per km² of land', { x: [-40, 40], y: [-40, 40], equal: true, height: 340, xlabel: 'km' }), L = panel(v, 'The same rings on a log scale', { x: [0, 40], y: [200, 60000], ylog: true, height: 340, xlabel: 'km from the centre', ylabel: 'residents per km²' });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value; vis([t, s, farm, swap], m === 'bid'); vis([extra, cost], m === 'bend'); vis([d, q], m === 'bend' && extra.value !== 'none'); vis([city, from, to], m === 'real'); [P, B].forEach((g) => show(g, m === 'bid')); [Z, X].forEach((g) => show(g, m === 'bend')); [C, L].forEach((g) => show(g, m === 'real'));
    if (m === 'bid') {
      const g = [HOUSE[0], { ...HOUSE[1], t: t.value, s: s.value }], k = g.map((h) => h.t / h.s), tie = near(k[0], k[1], 1e-9), law = k[1] > k[0] ? 1 : 0, inner = swap.value ? 1 - law : law, c = M.twoGroups(g, farm.value, inner), wrong = swap.value && !tie;
      legend([['orange', 'households with lower income'], ['purple', 'households with higher income'], ['green', 'farms'], ...(wrong ? [['red', 'outbid: another group would pay more here']] : [])]);
      ring(P, 0, c.x1, g[inner].color, 0.5); ring(P, c.x1, c.x2, g[1 - inner].color, 0.5); ring(P, c.x2, 30, 'green', 0.15); P.dot(0, 0, { color: 'ink', r: 4 });
      B.setView([0, 14], [0, Math.max(5, c.centre * 1.1)]); if (wrong) { B.poly([[0, c.bid(inner, 0)], [c.x1, c.at], [0, c.bid(1 - inner, 0)]], { fill: 'red', fillAlpha: 0.25, stroke: false }); const x3 = Math.min(c.x2, 14); B.poly([[c.x1, c.at], [x3, c.bid(inner, x3)], [x3, c.bid(1 - inner, x3)]], { fill: 'red', fillAlpha: 0.25, stroke: false }); }
      [0, 1].forEach((i) => { const end = Math.min(14, i === inner ? c.x1 + c.at / k[i] : c.x2 + farm.value / k[i]); B.line(0, c.bid(i, 0), end, c.bid(i, end), { color: g[i].color, width: 1.8 }); const [a, b] = i === inner ? [0, c.x1] : [c.x1, c.x2]; B.line(a, c.bid(i, a), b, c.bid(i, b), { color: g[i].color, width: 4.5 }); }); B.line(0, farm.value, 14, farm.value, { color: 'green', width: 2 }); B.line(c.x2, farm.value, 14, farm.value, { color: 'green', width: 4.5 });
      read = `Steepness of the bids (commuting cost ÷ land): lower income ${fixed(k[0], 2)}, higher income ${fixed(k[1], 2)} per m² for each km. ${tie ? 'They are equally steep, so the model does not settle who lives where.' : `So households with **${g[law].name}** win the middle.`}\n`;
      const [offer, paid] = pair(c.bid(law, 0), c.bid(inner, 0), 1); read += wrong ? `By decree they live outside instead. In the middle they would pay ${offer} per m², but the residents there pay only ${paid}: **any landowner there would rather let to the group outside**.` : `The inner group reaches ${fixed(c.x1)} km, the city ${fixed(c.x2)} km, where rent has fallen to the farms’ ${fixed(farm.value)}. Rent at the centre: ${fixed(c.centre)} per m².`;
    } else if (m === 'bend') {
      const e = extra.value, D = d.value, f = q.value / 100, c = cost.value, reachOf = (a) => Math.max(0, (a * M.BIDDERS[2].a - M.FARM) / (M.BIDDERS[2].k * c)), R = Math.max(reachOf(1), e === 'none' ? 0 : D + reachOf(f)) * 1.06, left = e === 'twin' ? Math.max(reachOf(1), reachOf(f) - D) * 1.06 : R, rgb = USE.map((u) => v.rgb(u).slice(0, 3)), who = (x, y) => M.takes(x, y, e, D, f, c);
      const cells = 240, area = [0, 0, 0], h = (left + R) / cells; for (let i = 0; i < cells; i++) { for (let j = 0; j < cells / 2 * (2 * R / (left + R)); j++) { const w = who(-left + (i + 0.5) * h, (j + 0.5) * h); if (w >= 0) area[w] += 2 * h * h; } }
      const seen = [0, 1, 2].filter((i) => area[i] > 0); legend([...seen.map((i) => [USE[i], M.BIDDERS[i].name]), ['muted', 'farms, and what they pay'], ...(e === 'ring' ? [['ink', 'ring road', { dash: true }]] : e === 'twin' ? [['ink', 'second centre', { dot: true }]] : [])]);
      Z.setView([-left, R], [-(left + R) / 2, (left + R) / 2]); Z.raster((x, y) => { const w = who(x, y); return w < 0 ? null : [...rgb[w], 0.55]; }, { res: 2, key: [e, D, f, c].join() }); if (e === 'ring') Z.path(disc(D), { color: 'ink', dash: true, width: 1.5 }); if (e === 'twin') Z.dot(D, 0, { color: 'ink', r: 5 }); Z.dot(0, 0, { color: 'ink', r: 4 });
      X.setView([-left, R], [0, 108]); M.BIDDERS.forEach((b, i) => X.path(seq(-left, R, 600, (x) => { const y = M.bids(x, 0, e, D, f, c)[i]; return y >= 0 ? [x, y] : null; }), { color: USE[i], width: 2.6 })); X.hline(M.FARM, { color: 'muted', width: 2.5 });
      read = `Built-up land: ${seen.map((i) => `${M.BIDDERS[i].name} about ${thousands(area[i])} km²`).join(', ')}. `;
      // Both office bids fall equally fast, so if anything separates the two office areas it does so where those bids meet.
      const meet = (D + (M.BIDDERS[0].a * (1 - f)) / (M.BIDDERS[0].k * c)) / 2, there = M.bids(Math.min(D, meet), 0, e, D, f, c), joined = there[0] >= Math.max(M.FARM, ...there) - 1e-9;
      // Only a higher bid changes the use; a tie at the new place does not.
      const changed = f * M.BIDDERS[0].a > Math.max(M.FARM, ...M.BIDDERS.map((b) => b.a - c * b.k * D)) + 1e-9;
      read += e === 'none' ? 'With one centre the order of steepness gives plain circles.' : !changed ? `The new place pulls too weakly to change the use of land at ${fixed(D)} km, and the circles stay as they were.`
        : e === 'ring' ? (joined ? 'The road has merged with the centre into **one office district**. The circles stay, in the order of steepness.' : 'The circles stay, but **offices return at the road**: a longer distance no longer means a flatter bid.')
          : `${joined ? 'The second centre has merged with the old one into **one office district**.' : 'The second centre has **its own office district**.'} Distance from the old centre no longer tells you the use.`;
      read += '\nAll numbers in this picture are invented, to show the mechanism.';
    } else {
      const rings = DENSITY[city.value], a = from.value, b = to.value, F = M.fitDecay(rings, a, b), law = (r) => F.D0 * Math.exp(-F.b * r), chi = city.value === 'Chicago', out = rings.some((_, i) => 2 * i + 1 < a || 2 * i + 1 > b);
      legend([['blue', 'census of 2010, rings of 2 km (stronger colour on the map = denser)', { dot: true }], ...(out ? [['muted', 'rings left out of the fit', { dot: true }]] : []), ['green', 'fitted law, drawn only where it was fitted'], ...(chi ? [['red', 'Clark’s curve for 1900', { dash: true }], ['gold', 'Clark’s curve for 1940', { dash: true }]] : [])]);
      C.raster((x, y) => { const r = Math.hypot(x, y); return r > 40 || (x >= 0 && (r < a || r > b)) ? null : shade(v, x < 0 ? rings[Math.min(19, Math.floor(r / 2))] : law(r)); }, { res: 2, key: `${city.value}${a},${b}` }); C.line(0, -40, 0, 40, { color: 'ink', width: 1.5 }); C.text('measured', -20, 40, { dy: 15, size: 13, color: 'ink', plate: true, align: 'center' }); C.text('law', 20, 40, { dy: 15, size: 13, color: 'ink', plate: true, align: 'center' });
      if (chi) M.CLARK.forEach((c, i) => L.path(seq(0, c.R, 40, (r) => [r, c.a * Math.exp(-c.b * r)]), { color: i ? 'gold' : 'red', dash: true, width: 2 })); L.path([[a, law(a)], [b, law(b)]], { color: 'green', width: 3 }); rings.forEach((x, i) => { const r = 2 * i + 1, used = r > a && r < b; L.dot(r, x, { color: used ? 'blue' : 'muted', r: 4.5 }); });
      const miss = 100 * (Math.exp(F.worst[1]) - 1); read = `${city.value}, ${F.n} rings from ${a} to ${b} km: density falls by **${fixed(100 * (1 - Math.exp(-F.b)))}%** for each km ($b$ = ${fixed(F.b, 3)} per km). The straight line explains ${fixed(100 * F.r2, 0)}% of the variation of $\\ln D$.\nThe largest miss is the ring at ${F.worst[0]} km: it holds ${fixed(Math.abs(miss), 0)}% ${miss > 0 ? 'more' : 'fewer'} residents per km² than the law says.${chi ? ' Clark’s curves used other areas and methods, so compare the direction, not the digits.' : ''}`;
    }
  });
  v.readout(() => read);
}
