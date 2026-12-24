// Visualizations for PCHEM 7.4, 7.5, 7.7 and 7.8. Models: ch07b.model.shared.js; data: ch07b.data.shared.js.
import * as M from './ch07b.model.shared.js';
import * as D from './ch07b.data.shared.js';

const seq = M.seq;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const r = rows.filter(Boolean), key = JSON.stringify(r); if (key !== shown) { shown = key; v.legend(r); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s.replace(/^\d+/, (w) => w.replace(/\B(?=(\d{3})+$)/g, ',')); };
const up = (e) => String(e).replace('-', '−').replace(/[−\d]/g, (d) => (d === '−' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
/** Three significant figures; a power of ten for very large and very small numbers. */
const sig = (x, n = 3) => { if (!x) return '0'; const a = Math.abs(x), e = Math.floor(Math.log10(a) + 1e-12); if (e < -3 || e > 4) { let m = x / 10 ** e, k = e; if (Math.abs(Number(m.toFixed(n - 1))) >= 10) { m /= 10; k++; } return `${fixed(m, n - 1)} × 10${up(k)}`; } const d = clamp(n - 1 - e, 0, 9); return fixed(d ? x : Number(x.toPrecision(n)), d); };
const pct = (x) => { const p = 100 * x; return p > 0 && p < 0.1 ? 'under 0.1%' : p > 99.5 && p < 100 ? 'over 99.5%' : `${fixed(p, p < 10 ? 1 : 0)}%`; };
const DEC = (a, b, step = 1) => { const t = []; for (let e = Math.ceil(a / step) * step; e <= b; e += step) t.push([10 ** e, e === 0 ? '1' : e === 1 ? '10' : `10${up(e)}`]); return t; };

/* ── 7.4 ── */
export const STARTS = [[0.4, 0], [0.9, 0], [1.5, 0], [2.2, 0], [0, 0.8], [0, 1.8], [0, 2.8], [1, 2.6], [2, 2.2], [1.6, 0.6], [2.6, 1.2], [0.4, 1.9]];
export function massAction(v) {
  const mode = v.select('show', [{ value: 'many', label: 'many starts, one curve' }, { value: 'old', label: 'measured in 1867' }], 'many');
  const a0 = v.slider('your start: N₂O₄ (bar)', 0.1, 2.5, 2.5, { step: 0.05 }), b0 = v.slider('your start: NO₂ (bar)', 0, 3, 3, { step: 0.05 }), time = v.slider('time (in units of 1/k)', 0.01, 10, 10, { log: true, sig: 2, fmt: (x) => sig(x, 2) }), T = v.slider('temperature (K)', 290, 360, 320, { step: 1, int: true }), pow = v.slider('power n of the NO₂ pressure', 1, 3, 2, { step: 0.1 });
  const pick = v.select('flasks', [{ value: 'six', label: 'the six printed with the law' }, { value: 'all', label: 'all 22 runs' }, { value: 'solid', label: 'only the solid changed' }, { value: 'water', label: 'only the water changed' }], 'six'), ratio = v.slider('ratio of the coefficients k′/k', 1, 8, 4, { step: 0.05 }), blind = v.toggle('forget the sulfate put in at the start', false);
  const P = panel(v, 'Mixtures in a closed vessel', { x: [-0.1, 4.3], y: [-0.1, 4.2], height: 360, xlabel: 'pressure of N₂O₄ (bar)', ylabel: 'pressure of NO₂ (bar)' }), Q = panel(v, 'One quotient, 13 mixtures', { x: [0.01, 10], y: [0.01, 100], xlog: true, ylog: true, height: 360, xlabel: 'time (units of 1/k)', ylabel: 'quotient' });
  const G = panel(v, 'What is left in the water', { x: [0, 80], y: [0, 300], height: 360, xlabel: 'K₂SO₄ in solution', ylabel: 'K₂CO₃ left in solution' }), S = panel(v, 'Law against measurement', { x: [0, 90], y: [0, 90], height: 360, xlabel: 'converted, by the law (%)', ylabel: 'converted, measured (%)' });
  const X = panel(v, 'Same salts, another amount of solid', { x: [0, 540], y: [0, 40], height: 340, xlabel: 'BaSO₄ per 100 of K₂CO₃', ylabel: 'K₂CO₃ converted (%)' });
  const legend = legends(v); let read = '', named = '';
  v.render(() => {
    const many = mode.value === 'many', which = pick.value, line = !many && (which === 'six' || which === 'all'); vis([a0, b0, time, T, pow], many); vis([pick, ratio], !many); vis([blind], line); show(P, many); show(Q, many); show(G, line); show(S, line); show(X, !many && !line);
    if (many) {
      const K = Math.exp(M.lnK('n2o4', T.value)), n = pow.value, t = time.value, all = [...STARTS, [a0.value, b0.value]], now = all.map(([a, b]) => M.relax(a, b, K, t)), quot = ([a, b]) => (a > 0 ? b ** n / a : Infinity);
      legend([['blue', 'every mixture with p² = K × p(N₂O₄)'], ['muted', 'start, and the way it can go', { dot: true }], ['green', 'the 12 mixtures now', { dot: true }], ['gold', 'your mixture', { dot: true }]]);
      P.path(seq(0, 1, 160, (u) => { const x = 4.3 * u * u; return [x, Math.sqrt(K * x)]; }), { color: 'blue', width: 3 });
      all.forEach(([a, b], i) => { const mine = i === 12, [x, y] = now[i]; P.line(a, b, x, y, { color: mine ? 'gold' : 'muted', width: mine ? 2.5 : 1.3 }); P.dot(a, b, { color: mine ? 'gold' : 'muted', r: 4, hollow: true }); });
      now.forEach(([x, y], i) => P.dot(x, y, { color: i === 12 ? 'gold' : 'green', r: i === 12 ? 7 : 5 }));
      const label = `p(NO₂) to the power ${fixed(n, Number.isInteger(n) ? 0 : 1)} ÷ p(N₂O₄)`; if (label !== named) { named = label; Q.setLabels(undefined, label); v.invalidate(); } // the axes are drawn before this function runs
      all.forEach(([a, b], i) => { const pts = seq(0, 1, 90, (u) => { const s = 0.01 * (t / 0.01) ** u; return [s, quot(M.relax(a, b, K, s))]; }).filter((q) => q[1] > 0.008 && q[1] < 130); Q.clip(() => Q.path(pts, { color: i === 12 ? 'gold' : 'green', width: i === 12 ? 3 : 1.6 })); });
      if (n === 2) Q.line(0.01, K, 10, K, { color: 'blue', width: 1.5, dash: true });
      const q = now.map(quot), wide = Math.max(...q) / Math.min(...q), mine = now[12];
      read = `K = **${sig(K)}** at ${T.value} K. Your mixture: ${fixed(mine[0], 2)} bar N₂O₄ and ${fixed(mine[1], 2)} bar NO₂; its quotient with power ${fixed(n, 1)} is **${sig(quot(mine))}**.\n${!Number.isFinite(wide) || wide > 1e4 ? 'The 13 quotients are still far apart.' : `Largest ÷ smallest of the 13: **${wide < 1.0005 ? '1.000' : sig(wide)}**. ${n === 2 ? (wide < 1.02 ? 'One number for all of them.' : 'They are still closing in.') : 'This power gives no common number.'}`}`;
    } else if (line) {
      const rows = which === 'six' ? D.PRINTED : D.RUNS, k = ratio.value, model = rows.map(([a, b]) => M.converted(a, blind.value ? 0 : b, k)), miss = M.rms(rows.map((r, i) => r[2] - model[i])), share = rows.map(([a, b, x]) => (a - x) / (b + x));
      legend([['muted', 'put into the flask', { dot: true }], ['orange', 'found after the reaction', { dot: true }], ['blue', `law: carbonate = ${fixed(k, 2)} × sulfate`], ['green', 'law and measurement agree', { dash: true }]]);
      G.setView([-2, 90], [-8, 420]); G.line(0, 0, Math.min(90, 420 / k), Math.min(420, 90 * k), { color: 'blue', width: 3 });
      rows.forEach(([a, b, x]) => { G.line(b, a, b + x, a - x, { color: 'muted', width: 1.2 }); G.dot(b, a, { color: 'muted', r: 4, hollow: true }); }); rows.forEach(([a, b, x]) => G.dot(b + x, a - x, { color: 'orange', r: 5 }));
      S.setView([-3, 104], [-3, 104]); S.line(0, 0, 100, 100, { color: 'green', dash: true, width: 2 }); rows.forEach((r, i) => S.dot(Math.min(model[i], 100), r[2], { color: 'orange', r: 5 }));
      const off = model.filter((x) => x > 100).length;
      read = `Carbonate ÷ sulfate at the end: from **${fixed(Math.min(...share), 2)}** to **${fixed(Math.max(...share), 2)}** in these ${rows.length} flasks. With k′/k = ${fixed(k, 2)} the law misses the converted share by **${fixed(miss, 1)}** points (root mean square).${off ? ` It asks for more than 100% in ${off === 1 ? 'one flask' : `${off} flasks`}, drawn at 100%.` : ''}\n${blind.value ? 'The law without the sulfate put in at the start.' : which === 'six' ? 'Guldberg and Waage chose 4 for this table.' : 'Repeats of one recipe differ by up to 7 points.'}`;
    } else {
      const solid = which === 'solid', rows = solid ? D.SOLID : D.WATER, k = ratio.value, y = 100 / (1 + k), xs = rows.map((r) => r[1]);
      legend([['orange', 'measured', { dot: true }], ['blue', `law with k′/k = ${fixed(k, 2)}`]]);
      X.setTitle(solid ? 'Same salts, another amount of solid' : 'Same salts, another amount of water'); X.setView([0, solid ? 540 : 1080], [0, 52]); X.setLabels(solid ? 'BaSO₄ per 100 of K₂CO₃' : 'water molecules per BaSO₄', undefined); X.line(0, y, solid ? 540 : 1080, y, { color: 'blue', width: 3 }); rows.forEach(([x, z]) => X.dot(x, z, { color: 'orange', r: 6 }));
      read = `With k′/k = ${fixed(k, 2)} the law gives **${fixed(y, 1)}%** in every flask. Measured: ${fixed(Math.min(...xs), 1)}% to ${fixed(Math.max(...xs), 1)}%.\n${solid ? 'Twenty times as much solid: no steady trend.' : 'Fifteen times as much water: the share falls all the way. Concentrations alone do not explain this.'}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.5 ── */
const NAMES = { n2o4: 'N₂O₄ ⇌ 2 NO₂', nh3: 'N₂ + 3 H₂ ⇌ 2 NH₃', half: '½ N₂ + 1½ H₂ ⇌ NH₃', shift: 'CO + H₂O ⇌ CO₂ + H₂' }, FIRST = { n2o4: 'N₂O₄ split', nh3: 'N₂ used', half: 'N₂ used', shift: 'CO used' }, DN = { n2o4: '1', nh3: '−2', half: '−1', shift: '0' };
export function standards(v) {
  const mode = v.select('show', [{ value: 'rule', label: 'one gas, many rulers' }, { value: 'flask', label: 'weighed in 1867' }], 'rule');
  const rx = v.select('reaction', Object.entries(NAMES).map(([value, label]) => ({ value, label })), 'n2o4'), T = v.slider('temperature (K)', 300, 700, 300, { step: 5, int: true }), P0 = v.slider('standard pressure p° you choose (bar)', 0.01, 1000, 10, { log: true, sig: 3, fmt: (x) => sig(x) }), P = v.slider('real pressure in the vessel (bar)', 0.1, 100, 1, { log: true, sig: 3, fmt: (x) => sig(x) }), row = v.slider('flask', 1, 14, 4, { step: 1, int: true });
  const A = panel(v, 'K against the standard pressure', { x: [0.01, 1000], y: [0.001, 100], xlog: true, ylog: true, height: 350, xlabel: 'standard pressure p° (bar)', ylabel: 'K' }), B = panel(v, 'What is in the vessel', { x: [0.09, 120], y: [0, 104], xlog: true, height: 350, xlabel: 'real pressure in the vessel (bar)', ylabel: 'reacted at rest (%)' });
  const C = panel(v, 'Density of the brown vapour, air = 1', { x: [15, 195], y: [1.4, 3.45], height: 350, xlabel: 'temperature (°C)', ylabel: 'density ÷ density of air' }), E = panel(v, 'Two constants from one flask', { x: [15, 195], y: [1e-3, 2000], ylog: true, height: 350, xlabel: 'temperature (°C)', ylabel: 'K' });
  const legend = legends(v), curve = memo((r, t) => seq(-1, 2, 60, (u) => { const p = 10 ** u, w = M.RX[r]; return [p, 100 * (M.settle({ nu: w.nu, n: w.start, lnk: M.lnK(r, t), T: t, p }).e / -(w.start[0] / w.nu[0]))]; })), FL = D.DENSITY.map(M.fromDensity), law = seq(15, 195, 120, (c) => { const t = c + 273.15; return [c, D.D0 / (1 + M.alpha(t, 1)), Math.exp(M.lnK('n2o4', t)), M.asPressure(t)]; }); let read = '';
  v.render(() => {
    const rule = mode.value === 'rule'; vis([rx, T, P0, P], rule); vis([row], !rule); show(A, rule); show(B, rule); show(C, !rule); show(E, !rule);
    if (rule) {
      const r = rx.value, t = T.value, w = M.RX[r], dn = M.total(w.nu), pc = M.asPressure(t), K = (p) => Math.exp(M.lnK(r, t, p)), e = [K(0.01), K(1000)].map(Math.log10), pad = Math.max(1, 0.12 * Math.abs(e[1] - e[0])), lo = Math.min(...e) - pad, hi = Math.max(...e) + pad;
      legend([['blue', 'K for every choice of p°'], ['purple', '$K_p$: p° = 1 bar', { dot: true }], ['orange', '$K_c$: c° = 1 mol/L', { dot: true }], ['gold', 'your choice', { dot: true }], ['green', 'mixture at rest']]);
      A.setView([0.01, 1000], [10 ** lo, 10 ** hi]); A.setTicks(DEC(-2, 3), DEC(lo, hi, hi - lo > 14 ? 4 : hi - lo > 7 ? 2 : 1)); A.path([[0.01, K(0.01)], [1000, K(1000)]], { color: 'blue', width: 3 }); A.line(1, 10 ** lo, 1, K(1), { color: 'purple', dash: true, width: 2 }); A.line(pc, 10 ** lo, pc, K(pc), { color: 'orange', dash: true, width: 2 }); A.dot(P0.value, K(P0.value), { color: 'gold', r: 8.5 }); A.dot(1, K(1), { color: 'purple', r: 5 }); A.dot(pc, K(pc), { color: 'orange', r: 5 });
      const z = M.settle({ nu: w.nu, n: w.start, lnk: M.lnK(r, t, P0.value), T: t, p: P.value, p0: P0.value }), got = z.e / -(w.start[0] / w.nu[0]);
      B.path(curve(`${r}|${t}`, r, t), { color: 'green', width: 3 }); B.dot(P.value, 100 * got, { color: 'gold', r: 7 });
      const k = K(P0.value); read = `${NAMES[r]}, Δn = ${DN[r]}. $K_p$ = **${sig(K(1))}**, $K_c$ = **${sig(K(pc))}**: ${dn ? `factor ${sig(pc)}${dn === 1 ? '' : up(dn)}` : 'the same number'}.\nWith p° = ${sig(P0.value)} bar: K = **${sig(k)}** and ΔG° = ${fixed((-M.R * t * Math.log(k)) / 1000, 1)} kJ/mol. At ${sig(P.value)} bar **${pct(got)}** of the ${FIRST[r].split(' ')[0]} has reacted, whatever p° you choose.`;
    } else {
      const f = FL[Math.round(row.value) - 1], ok = f.a < 1;
      legend([['ink', 'flasks of 1867', { dot: true }], ['gold', 'your flask', { dot: true }], ['muted', 'all N₂O₄, all NO₂', { dash: true }], ['teal', 'modern tables, at 1 bar'], ['purple', '$K_p$, standard 1 bar'], ['orange', '$K_c$, standard 1 mol/L']]);
      C.hline(D.D0, { color: 'muted', dash: true }); C.hline(D.D0 / 2, { color: 'muted', dash: true }); C.path(law.map((q) => [q[0], q[1]]), { color: 'teal', width: 2.5 }); FL.forEach((g) => C.dot(g.c, g.D, { color: 'ink', r: 4 })); C.dot(f.c, f.D, { color: 'gold', r: 7 }); C.text('all N₂O₄', 192, D.D0 + 0.02, { size: 12, color: 'muted', align: 'right', baseline: 'bottom' }); C.text('all NO₂', 18, D.D0 / 2 - 0.03, { size: 12, color: 'muted', baseline: 'top' });
      E.path(law.map((q) => [q[0], q[2]]), { color: 'purple', width: 2, alpha: 0.7 }); E.path(law.map((q) => [q[0], q[2] / q[3]]), { color: 'orange', width: 2, alpha: 0.7 });
      FL.filter((g) => g.a < 1).forEach((g) => [['purple', 1], ['orange', 1 / g.factor]].forEach(([c, m]) => { E.line(g.c, g.low * m, g.c, g.high * m, { color: c, width: 2 }); E.dot(g.c, g.Kp * m, { color: c, r: 4 }); }));
      if (ok) { E.line(f.c, f.Kp / f.factor, f.c, f.Kp, { color: 'gold', width: 2.5 }); E.dot(f.c, f.Kp, { color: 'gold', r: 6 }); E.dot(f.c, f.Kp / f.factor, { color: 'gold', r: 6 }); }
      read = ok ? `${fixed(f.c, 1)} °C, density ${fixed(f.D, 2)}: ${fixed(100 * f.a, 1)}% of the N₂O₄ is split. $K_p$ = **${sig(f.Kp)}** (${sig(f.low)} to ${sig(f.high)}).\nDivide by RT c°/p° = ${fixed(f.factor, 2)}: $K_c$ = **${sig(f.Kp / f.factor)}**. Modern tables give $K_p$ = ${sig(Math.exp(M.lnK('n2o4', f.T)))}.` : `${fixed(f.c, 1)} °C, density ${fixed(f.D, 2)}: lighter than pure NO₂ (${fixed(D.D0 / 2, 2)}). The formula would ask for ${fixed(100 * f.a, 1)}% split, which cannot be.\n**No constant can be read from this flask:** the error of the density hides the little N₂O₄ that is left.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.7 ── */
const JOLT = { V: 'change the volume', p: 'change the pressure', NO2: 'change NO₂', N2O4: 'change N₂O₄', T: 'change the temperature' };
/** A lying cylinder filled with gas; darker = more NO2 per litre. */
function cylinder(v, s, y, h, width, shade, label, note) {
  const c = s.ctx, x0 = s.X(0), x1 = s.X(width), a = s.Y(y + h), b = s.Y(y), end = s.X(1); c.save();
  c.fillStyle = v.color('orange', shade); c.fillRect(x0, a, x1 - x0, b - a); c.strokeStyle = v.color('ink'); c.lineWidth = 2; c.beginPath(); c.moveTo(end, a); c.lineTo(x0, a); c.lineTo(x0, b); c.lineTo(end, b); c.stroke();
  c.fillStyle = v.color('ink'); c.fillRect(x1, a + 2, 7, b - a - 4); if (end - x1 > 9) c.fillRect(x1 + 7, (a + b) / 2 - 2, end - x1 - 7, 4); c.restore();
  s.text(label, 0, y + h, { size: 13, baseline: 'bottom', dy: -3, weight: 700 }); s.text(note, 1, y + h, { size: 12, align: 'right', baseline: 'bottom', dy: -3, color: 'ink' });
}
export function leChatelier(v) {
  const mode = v.select('show', [{ value: 'jolt', label: 'disturb and watch' }, { value: 'soft', label: 'what do you hold fixed?' }], 'jolt');
  const what = v.select('sudden change', Object.entries(JOLT).map(([value, label]) => ({ value, label })), 'V'), f = v.slider('times the old value', 0.3, 3, 0.5, { step: 0.05 }), T2 = v.slider('new temperature (K)', 290, 360, 340, { step: 1, int: true });
  const pair = v.select('pair', [{ value: 'pv', label: 'pressure and volume' }, { value: 'tq', label: 'temperature and heat' }], 'pv'), cause = v.select('you impose', [{ value: 'ext', label: 'the volume or the heat' }, { value: 'int', label: 'the pressure or the temperature' }], 'ext');
  const comp = v.slider('volume, parts of the old', 0.25, 1, 0.4, { step: 0.05 }), press = v.slider('pressure (bar)', 1, 4, 2.5, { step: 0.1 }), heat = v.slider('heat put in (kJ)', 0, 30, 4, { step: 0.5 }), warmT = v.slider('final temperature (K)', 320, 370, 335, { step: 1, int: true });
  const S = v.stage({ title: 'Cylinder with N₂O₄ and NO₂: darker means more NO₂ per litre', x: [-0.02, 1.02], y: [0, 3.05], height: 340, minWidth: 300, axes: false }), B = panel(v, 'Pressures before, at once, at rest', { x: [0, 3], y: [0, 3], height: 340, ylabel: 'bar', yticks: undefined });
  const A = panel(v, 'One gas, composition frozen or free', { x: [0.2, 1.1], y: [0, 4.4], height: 340, xlabel: 'volume, parts of the old', ylabel: 'pressure (bar)' }), C = panel(v, 'How many times softer the free gas is', { x: [280, 400], y: [0, 11], height: 340, xlabel: 'temperature at the start (K)', ylabel: 'free ÷ frozen, small step' });
  const legend = legends(v); let read = '';
  v.render(() => {
    const one = mode.value === 'jolt', k = what.value, pv = pair.value === 'pv', ext = cause.value === 'ext'; vis([what], one); vis([f], one && k !== 'T'); vis([T2], one && k === 'T'); vis([pair, cause], !one); vis([comp], !one && pv && ext); vis([press], !one && pv && !ext); vis([heat], !one && !pv && ext); vis([warmT], !one && !pv && !ext); show(S, one); show(B, one); show(A, !one); show(C, !one);
    if (one) {
      const j = M.jolt(k, k === 'T' ? T2.value : f.value), all = [j.before, j.jolted, j.rest], vMax = Math.max(...all.map((q) => q.V)) * 1.02, same = j.e === 0 && (k === 'T' ? T2.value === M.T0 : f.value === 1);
      legend([['orange', 'NO₂'], ['blue', 'N₂O₄'], ['ink', 'total pressure']]);
      ['before', 'at once', 'at rest again'].forEach((name, i) => { const q = all[i]; cylinder(v, S, 2.06 - i, 0.66, q.V / vMax, clamp(0.08 + 0.82 * (1 - Math.exp(-q.c / 0.03)), 0, 0.92), name, `${fixed(q.V, 1)} L, ${fixed(q.p, 2)} bar`); });
      const top = 1.15 * Math.max(...all.map((q) => q.p)); B.setView([0, 3], [0, top]); B.setTicks([[0.5, 'before'], [1.5, 'at once'], [2.5, 'at rest']], undefined);
      all.forEach((q, i) => [['orange', q.pB], ['blue', q.pA], ['ink', q.p]].forEach(([c, y], m) => { B.rect(i + 0.14 + m * 0.25, 0, i + 0.36 + m * 0.25, y, { color: c, fill: c, fillAlpha: 0.75 }); }));
      const way = j.e > 0 ? `${sig(100 * j.e / all[1].n[0], 2)}% of the N₂O₄ splits` : `${sig((200 * -j.e) / all[1].n[1], 2)}% of the NO₂ pairs up`, undone = (g) => (all[1][g] - all[2][g]) / (all[1][g] - all[0][g]);
      const extra = { V: () => `You hold the volume. The pressure goes at once to ${fixed(all[1].p, 2)} bar, then settles at ${fixed(all[2].p, 2)}: **${pct(undone('p'))}** of that change is undone.`, p: () => `You hold the pressure, so **nothing of it is undone**. The volume goes on ${f.value > 1 ? 'shrinking' : 'growing'}, from ${fixed(all[1].V, 1)} to ${fixed(all[2].V, 1)} L.`, NO2: () => `**${pct(undone('pB'))}** of the change in NO₂ is undone. N₂O₄ ends ${f.value > 1 ? 'higher' : 'lower'} than before.`, N2O4: () => `**${pct(undone('pA'))}** of the change in N₂O₄ is undone. The total pressure ${f.value > 1 ? 'rises' : 'falls'} further: the reaction does not oppose that.`, T: () => `A bath holds the temperature, so **nothing of it is undone**. The reaction ${j.e > 0 ? 'takes up' : 'gives off'} ${fixed(Math.abs(j.heat) / 1000, 1)} kJ of heat, and the pressure moves on ${j.e > 0 ? 'up' : 'down'}.` };
      read = same ? 'No change: the mixture stays at rest.\nMove the slider away from the old value.' : `Then ${way}. ${extra[k]()}`;
    } else {
      const T = 320; legend([['muted', 'composition frozen'], ['green', 'composition free to shift'], ['gold', 'your step, and where it leads', { dot: true }]]);
      if (pv) {
        const V = comp.value, sq = M.squeeze(T, V), un = M.under(T, press.value); A.setTitle('One gas, composition frozen or free'); A.setView([0.2, 1.08], [0, 4.4]); A.setLabels('volume, parts of the old', 'pressure (bar)');
        A.path(seq(0.22, 1.08, 90, (x) => [x, 1 / x]).filter((q) => q[1] < 4.4), { color: 'muted', width: 2.5 }); A.path(seq(0.95, 4.4, 90, (p) => [M.under(T, p).free, p]), { color: 'green', width: 3 }); A.dot(1, 1, { color: 'ink', r: 5 });
        if (ext) { A.vline(V, { color: 'gold', dash: true, width: 2 }); A.dot(V, sq.frozen, { color: 'gold', r: 6, hollow: true }); A.dot(V, sq.free, { color: 'gold', r: 7 }); } else { A.hline(press.value, { color: 'gold', dash: true, width: 2 }); A.dot(un.frozen, press.value, { color: 'gold', r: 6, hollow: true }); A.dot(un.free, press.value, { color: 'gold', r: 7 }); }
        C.setTitle('Volume lost for a small rise of pressure'); C.setView([280, 400], [0.98, 1.16]); C.setLabels(undefined, 'free ÷ frozen'); C.path(seq(280, 400, 90, (t) => [t, M.softness(t)]), { color: 'green', width: 3 }); C.hline(1, { color: 'muted', width: 2 }); C.dot(T, M.softness(T), { color: 'ink', r: 5 });
        read = ext ? (V === 1 ? 'No step yet: push the piston in.\nThe volume is the thing you impose here.' : `You impose the **volume**, ${fixed(V, 2)} of the old. Frozen gas: ${fixed(sq.frozen, 2)} bar. Free gas: **${fixed(sq.free, 2)} bar**. The shift **weakens** the answer.\nSplit N₂O₄: ${pct(sq.x0)} before, ${pct(sq.x)} after.`) : press.value === 1 ? 'No step yet: raise the pressure.\nThe pressure is the thing you impose here.' : `You impose the **pressure**, ${fixed(press.value, 1)} bar. Volume left: ${fixed(un.frozen, 3)} frozen, **${fixed(un.free, 3)}** free. The shift **strengthens** the answer.\nSplit N₂O₄: ${pct(un.x0)} before, ${pct(un.x)} after, not more.`;
      } else {
        const q = heat.value, t2 = warmT.value, base = M.warm(T, T + 1).cp / 1000, th = M.heated(T, q), w = M.warm(T, t2); A.setTitle('Heating at 1 bar, composition frozen or free'); A.setView([-0.5, 34], [315, 390]); A.setLabels('heat put in (kJ)', 'temperature (K)');
        A.path([[0, T], [70 * base, T + 70]], { color: 'muted', width: 2.5 }); A.path(seq(T, 390, 90, (t) => [M.warm(T, t).free, t]).filter((z) => z[0] < 34), { color: 'green', width: 3 }); A.dot(0, T, { color: 'ink', r: 5 });
        const cold = T + q / base; if (ext) { A.vline(q, { color: 'gold', dash: true, width: 2 }); if (cold < 390) A.dot(q, cold, { color: 'gold', r: 6, hollow: true }); A.dot(q, th, { color: 'gold', r: 7 }); } else { A.hline(t2, { color: 'gold', dash: true, width: 2 }); A.dot(w.frozen, t2, { color: 'gold', r: 6, hollow: true }); if (w.free < 34) A.dot(w.free, t2, { color: 'gold', r: 7 }); }
        C.setTitle('Heat taken up for a small rise of temperature'); C.setView([280, 400], [0, 11]); C.setLabels(undefined, 'free ÷ frozen'); C.path(seq(280, 400, 120, (t) => [t, M.heatRatio(t)]), { color: 'green', width: 3 }); C.hline(1, { color: 'muted', width: 2 }); C.dot(T, M.heatRatio(T), { color: 'ink', r: 5 });
        read = ext ? (q === 0 ? 'No step yet: put some heat in.\nThe heat is the thing you impose here.' : `You impose the **heat**, ${fixed(q, 1)} kJ. Temperature rise: ${fixed(cold - T, 1)} K frozen${cold < 390 ? '' : ' (above the chart)'}, **${fixed(th - T, 1)} K** free. The shift **weakens** the answer.\nSplit N₂O₄: ${pct(w.x0)} before, ${pct(M.alpha(th, 1))} after.`) : t2 === T ? 'No step yet: raise the temperature.\nThe temperature is the thing you impose here.' : `You impose the **temperature**, ${t2} K. Heat taken up: ${fixed(w.frozen, 2)} kJ frozen, **${fixed(w.free, 1)} kJ** free. The shift **strengthens** the answer.\nSplit N₂O₄: ${pct(w.x0)} before, ${pct(w.x)} after.`;
      }
    }
  });
  v.readout(() => read);
}

/* ── 7.8 ── */
export const VESSEL = { n2o4: { T: 320, p: 1, col: ['blue', 'orange'] }, nh3: { T: 573.15, p: 50, col: ['blue', 'teal', 'purple'] }, shift: { T: 700, p: 1, col: ['blue', 'teal', 'purple', 'orange'] } };
const SUB = { N2O4: 'N₂O₄', NO2: 'NO₂', N2: 'N₂', H2: 'H₂', NH3: 'NH₃', CO: 'CO', H2O: 'H₂O', CO2: 'CO₂' }, GASES = ['N₂', 'H₂', 'NH₃'], AM = M.RX.nh3.nu, DOTS = 90, DOSE = [[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10']];
/** Volume that fills the whole width; the largest one, N₂O₄ with 2 mol of argon, is 3.13. */
const WIDEST = 3.2;
const LEFT = { n2o4: 'NO₂', nh3: 'NH₃', shift: 'H₂' };
export function exceptions(v) {
  const mode = v.select('show', [{ value: 'argon', label: 'let argon in' }, { value: 'more', label: 'add more of a partner' }], 'argon');
  const rx = v.select('mixture', ['n2o4', 'nh3', 'shift'].map((value) => ({ value, label: NAMES[value] })), 'n2o4'), dose = v.slider('argon, moles per mole of gas', 0, 2, 1.5, { step: 0.1 });
  const gas = v.select('gas added', GASES.map((label, i) => ({ value: String(i), label })), '0'), x = v.slider('N₂ in the mixture (mole fraction)', 0.05, 0.95, 0.4, { step: 0.01, decimals: 2 }), add = v.slider('dose, moles per mole of mixture', 0.001, 10, 1, { log: true, sig: 2, fmt: (z) => sig(z, 2) }), hold = v.select('you hold', [{ value: 'p', label: 'the pressure' }, { value: 'V', label: 'the volume' }], 'p');
  const Z = v.stage({ title: 'The same gas in a rigid vessel and under a piston', x: [0, 1], y: [0, 2.3], height: 340, minWidth: 300, axes: false, weight: 1.3 }), E = panel(v, 'How far the reaction has gone', { x: [-0.05, 2.08], y: [0, 100], height: 340, xlabel: 'argon, moles per mole of gas', ylabel: 'reacted at rest (%)' });
  const H = panel(v, 'Which way it shifts', { x: [0.0008, 13], y: [0.04, 0.96], xlog: true, xticks: DOSE, height: 350, xlabel: 'dose, moles per mole of mixture', ylabel: 'N₂ in the mixture' }), W = panel(v, 'How far your mixture shifts', { x: [0.0008, 13], y: [-10, 10], xlog: true, xticks: DOSE, height: 350, xlabel: 'dose, moles per mole of mixture', ylabel: 'N₂ used up (mmol)' });
  const legend = legends(v), spots = (() => { const r = v.rng(7); return seq(0, 799, 799, () => [r(), r()]); })(), base = memo((r) => { const s = VESSEL[r], w = M.RX[r]; return M.settle({ nu: w.nu, n: w.start, lnk: M.lnK(r, s.T), T: s.T, p: s.p }); }), curves = memo((r, b) => ['V', 'p'].map((h) => seq(0, 2.08, 40, (d) => [d, 100 * (b.e + M.shiftOf(b.n, M.RX[r].nu, [], d * M.total(b.n), h))]))), own = memo((X, g, h) => seq(-3, 1, 120, (u) => { const d = 10 ** u, a = [0, 0, 0]; a[g] = d; return [d, 1000 * M.shiftOf(M.mixture(X), AM, a, 0, h)]; })); let read = '';
  const box = (y, wide, rows, name, note, shut) => {
    const c = Z.ctx, x0 = Z.X(0.01), x1 = Z.X(0.01 + 0.97 * wide), top = Z.Y(y + 0.82), low = Z.Y(y), end = shut ? x1 : Z.X(0.98), rad = clamp((Z.X(0.98) - x0) / 170, 1.8, 3); c.save(); c.strokeStyle = v.color('ink'); c.lineWidth = 2; c.beginPath(); c.moveTo(end, top); c.lineTo(x0, top); c.lineTo(x0, low); c.lineTo(end, low); c.stroke(); c.fillStyle = v.color('ink'); c.fillRect(x1, top + 1, 5, low - top - 2); let i = 0;
    rows.forEach(([color, n]) => { c.fillStyle = v.color(color); for (let k = 0; k < n; k++) { const [a, b] = spots[i++ % 800]; c.beginPath(); c.arc(x0 + 5 + a * (x1 - x0 - 10), top + 5 + b * (low - top - 10), rad, 0, 7); c.fill(); } }); c.restore();
    Z.text(name, 0.01, y + 0.82, { size: 13, baseline: 'bottom', dy: -4, weight: 700 }); Z.text(note, 0.98, y + 0.82, { size: 12, align: 'right', baseline: 'bottom', dy: -4 });
  };
  v.render(() => {
    const ar = mode.value === 'argon'; vis([rx, dose], ar); vis([gas, x, add, hold], !ar); [Z, E].forEach((s) => show(s, ar)); [H, W].forEach((s) => show(s, !ar));
    if (ar) {
      const r = rx.value, w = M.RX[r], s = VESSEL[r], b = base(r, r), nt = M.total(b.n), d = dose.value, out = ['V', 'p'].map((h) => M.shiftOf(b.n, w.nu, [], d * nt, h)), dn = M.total(w.nu), part = (e) => b.n.map((n, i) => (n + w.nu[i] * e) / nt), volume = 1 + (dn * out[1]) / nt + d;
      legend([...w.sp.map((n, i) => [s.col[i], SUB[n], { dot: true }]), d > 0 && ['muted', 'argon', { dot: true }], ['ink', 'rigid vessel'], ['green', 'piston, pressure held']]);
      const dots = (e) => [...part(e).map((n, i) => [s.col[i], Math.round(n * DOTS)]), ['muted', Math.round(d * DOTS)]];
      box(1.2, 1 / WIDEST, dots(out[0]), 'rigid', `${sig(s.p * (1 + d))} bar`, true); box(0.04, volume / WIDEST, dots(out[1]), 'piston', `volume × ${fixed(volume, 2)}`);
      const [cv, cp] = curves(r, r, b), top = Math.max(...cp.map((q) => q[1]), ...cv.map((q) => q[1])); E.setView([-0.05, 2.08], [0, Math.min(100, Math.ceil((top * 1.25) / 10) * 10)]); E.path(cv, { color: 'ink', width: 2.5 }); E.path(cp, { color: 'green', width: 3, dash: dn === 0 }); E.dot(d, 100 * (b.e + out[0]), { color: 'ink', r: 7.5 }); E.dot(d, 100 * (b.e + out[1]), { color: 'green', r: 5 });
      read = d === 0 ? `At rest ${pct(b.e)} has reacted.\nNow let argon in.` : `Before: ${pct(b.e)} reacted. Rigid vessel with argon: **${pct(b.e + out[0])}**, no shift.\nPiston: **${pct(b.e + out[1])}**. ${dn === 0 ? 'No shift here either: both sides have the same number of gas molecules.' : `The argon takes room, each reacting gas thins out, and the side with more molecules gains (${dn > 0 ? 'more' : 'less'} ${LEFT[r]}).`}`;
    } else {
      const g = Number(gas.value), X = x.value, d = add.value, h = hold.value, n = M.mixture(X), a = [0, 0, 0]; a[g] = d; const e = M.shiftOf(n, AM, a, 0, h), jump = M.jump(n, AM, a, 0, h), edge = g === 0 && h === 'p';
      const code = (u, z) => { const q = [0, 0, 0]; q[g] = u; return M.jump(M.mixture(z), AM, q, 0, h); }, right = !edge && g < 2, both = edge;
      legend([(both || right) && ['blue', 'shift right: more NH₃', { area: true }], (both || !right) && ['red', 'shift left: less NH₃', { area: true }], both && ['ink', 'no shift'], ['gold', 'your mixture and dose', { dot: true }], ['green', 'shift of your mixture']]);
      H.heat((u, z) => { const q = code(u, z); return -Math.sign(q) * Math.min(1, 0.25 + 0.5 * Math.abs(q)); }, { range: [-1, 1], cmap: 'theme-diverging', color: 'blue', neg: 'red', pos: 'blue', res: 4, key: `${g}|${h}` });
      if (edge) { H.path(seq(-3.09, 1.11, 160, (q) => { const u = 10 ** q; return [u, 1 / (2 + u)]; }).filter((q) => q[1] >= 0.04), { color: 'ink', width: 3 }); H.text('left', 1.6, 0.8, { size: 14, plate: true, align: 'center' }); H.text('right', 0.02, 0.25, { size: 14, plate: true, align: 'center' }); } else H.text(right ? 'right everywhere' : 'left everywhere', 0.1, 0.8, { size: 14, plate: true, align: 'center' });
      H.line(0.0008, X, 13, X, { color: 'gold', width: 1.5, dash: true }); H.dot(d, X, { color: 'gold', r: 7 });
      const pts = own(`${X}|${g}|${h}`, X, g, h), ys = pts.map((q) => q[1]), lo = Math.min(0, ...ys), hi = Math.max(0, ...ys), pad = 0.12 * (hi - lo); W.setView([0.0008, 13], [lo - pad, hi + pad]); W.hline(0, { color: 'ink', width: 1.5 }); W.path(pts, { color: 'green', width: 3 }); W.dot(d, 1000 * e, { color: 'gold', r: 7 });
      const B = M.border(X), k = Math.exp(jump), name = GASES[g]; let why;
      if (edge) why = X >= 0.5 ? `**With ${X === 0.5 ? 'half' : 'more than half'} N₂, every dose of N₂ shifts it left.**` : `For this mixture the border is a dose of ${sig(B)}${B > 10 ? ', beyond the chart' : ''}: ${e > 0 ? 'you are below it' : e < 0 ? '**you are above it**' : 'you are on it'}.`;
      else why = g === 0 ? 'At a fixed volume every dose of N₂ shifts it right.' : g === 1 ? 'For H₂ every dose shifts it right.' : 'For NH₃ every dose shifts it left.';
      read = `Right after the dose of ${name}, Q = **${k > 0.9995 && k < 1.0005 && e !== 0 ? `K × (1 ${k < 1 ? '−' : '+'} ${sig(Math.abs(Math.expm1(jump)), 2)})` : `${k < 0.1 || k >= 10 ? sig(k) : fixed(k, 3)} × K`}**. ${e === 0 ? 'Nothing shifts.' : `So the reaction ${e > 0 ? `uses up **${sig(1000 * e)} mmol** of N₂` : `goes back and makes **${sig(-1000 * e)} mmol** of N₂`}.`}\n${why}`;
    }
  });
  v.readout(() => read);
}
