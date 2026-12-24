// Visualizations for QM 10.8 (helium), 10.9 (periodic table), 10.10 (hydrogen molecule ion). Models: ch10c.model.shared.js.
// 10.8: triplet teal, singlet orange, the model purple. 10.9: right green, wrong red, model purple, measured ink. 10.10: chosen state accent, exact green, kinetic orange, potential purple. The reader's own mark is gold.
import * as D from './ch10c.model.shared.js';
import { PAIR, H2P } from './ch10c.data.shared.js';

const { clamp } = D, EV = D.HARTREE;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 330, minWidth: 285, ...o });
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const show = (stages, on) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const key = JSON.stringify(rows); if (key !== shown) { shown = key; v.legend(rows); } }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const sig = (x, n = 3) => { const a = Math.abs(x); if (a < 1e-12) return '0'; return fixed(x, Math.max(0, n - 1 - Math.floor(Math.log10(Number(a.toPrecision(n))) + 1e-9))); };
const signed = (x, d) => (x > 0 && Number(x.toFixed(d)) ? '+' : '') + fixed(x, d);

/* ── 10.8 ── */
const SPINS = [['triplet', 'teal'], ['singlet', 'orange']];
export function heliumViz(v) {
  const mode = v.select('show', [{ value: 'levels', label: 'nine pairs of levels' }, { value: 'why', label: 'why is the triplet lower?' }, { value: 'far', label: 'how far apart?' }], 'levels');
  const pair = v.slider('pair', 1, 9, 2, { int: true, fmt: (i) => D.PAIRS[i - 1].name }), z = v.slider('nuclear charge the outer electron feels', 0.8, 2, 2, { step: 0.01, decimals: 2 });
  const z3 = v.slider('charge felt by the outer electron, triplet', 0.7, 2, 2, { step: 0.001, decimals: 3 }), z1 = v.slider('charge felt by the outer electron, singlet', 0.7, 2, 2, { step: 0.001, decimals: 3 });
  const both = v.button('singlet = triplet charge', () => { z1.set(z3.value); v.invalidate(); }), best = v.button('lowest energy for each', () => { z3.set(D.best2p('triplet')); z1.set(D.best2p('singlet')); v.invalidate(); });
  const kind = v.select('wave functions', [{ value: 'same', label: 'same two orbitals' }, { value: 'acc', label: 'accurate' }], 'same'), dist = v.slider('distance between the electrons (Bohr radii)', 0.2, 14, 1, { step: 0.1, decimals: 1 });
  const L = panel(v, 'Energy below He⁺ and a free electron', { x: [0.4, 9.6], y: [-5.2, 1], xlabel: 'orbital of the second electron', ylabel: 'energy (eV)', height: 380, weight: 1.25 }), P = panel(v, 'Singlet minus triplet, logarithmic', { x: [0.4, 9.6], y: [1e-4, 5], ylog: true, xlabel: 'orbital of the second electron', ylabel: 'splitting (eV)', height: 380 });
  const names = D.PAIRS.map((p, i) => [i + 1, p.name.slice(2)]); L.setTicks(names, undefined); P.setTicks(names, undefined);
  const C = panel(v, '1s2p: energy for each choice of charge', { x: [0.65, 2.05], y: [-3.8, 0.8], xlabel: 'charge felt by the 2p electron', ylabel: 'energy (eV)', height: 340 }), B = panel(v, 'Triplet minus singlet, part by part', { x: [0.4, 4.6], y: [-3, 3], ylabel: 'difference (eV)', height: 340, xticks: [[1, 'motion'], [2, 'nucleus'], [3, 'repulsion'], [4, 'total']] });
  const Q = panel(v, '1s2s: distance between the electrons', { x: [0, 14], y: [0, 0.4], xlabel: 'distance (Bohr radii)', ylabel: 'probability per Bohr radius', height: 340 }), N = panel(v, '1s2s: distance from the nucleus', { x: [0, 14], y: [0, 0.6], xlabel: 'distance (Bohr radii)', ylabel: 'probability per Bohr radius', height: 340 });
  const legend = legends(v), curves = SPINS.map(([s]) => seq(0.7, 2, 90, (q) => [q, (D.parts2p(q, s).E + 2) * EV])), limit = SPINS.map(([s]) => D.PAIRS[1][s]), tab = Object.fromEntries(['same3', 'same1', 'acc3', 'acc1'].map((k) => [k, Object.fromEntries(['pair', 'nuc'].map((w) => { const f = D.smooth(PAIR.u, PAIR[k][w]); return [w, { pts: seq(0, 14, 280, (u) => [u, Math.max(0, f(u))]), mean: D.meanOf(k, w) }]; }))])); let read = '';
  v.render(() => {
    const m = mode.value; vis([pair, z], m === 'levels'); vis([z3, z1, both, best], m === 'why'); vis([kind, dist], m === 'far'); show([L, P], m === 'levels'); show([C, B], m === 'why'); show([Q, N], m === 'far');
    if (m === 'levels') {
      const k = pair.value - 1, sel = D.PAIRS[k]; for (const s of [L, P]) s.vband(k + 0.55, k + 1.45, { color: 'gold', alpha: 0.18 }); L.hline(0, { color: 'faint', dash: true });
      D.PAIRS.forEach((p, i) => {
        const h = D.heModel(p.n, p.l, z.value); for (const [s, color] of SPINS) { L.line(i + 0.62, p[s], i + 1.0, p[s], { color, width: 3.5 }); L.dot(i + 1.22, h[s], { color, r: 3.5, hollow: true }); }
        P.dot(i + 1, h.twoK, { color: 'purple', r: 6, hollow: true }); P.dot(i + 1, p.split, { color: 'ink', r: 3.8 });
      });
      const h = D.heModel(sel.n, sel.l, z.value), q = h.twoK / sel.split;
      legend([['teal', 'triplet (ortho): line = measured, ring = model'], ['orange', 'singlet (para): line = measured, ring = model'], ['ink', 'splitting, measured', { dot: true }], ['purple', 'splitting 2K, model', { dot: true }], ['gold', 'chosen pair', { area: true }]]);
      read = `**${sel.name}**: measured splitting **${sig(sel.split)} eV**; model $2K$ = **${sig(h.twoK)} eV**, ${q >= 1.05 ? `${sig(q, 2)} times too large` : q <= 0.95 ? `${sig(1 / q, 2)} times too small` : 'close to it'}.\nTriplet: measured ${fixed(sel.triplet, 2)} eV, model ${fixed(h.triplet, 2)} eV${h.triplet > 0 ? ', not even bound' : ''}.`;
    } else if (m === 'why') {
      const a = D.parts2p(z3.value, 'triplet'), b = D.parts2p(z1.value, 'singlet'), vals = [z3.value, z1.value];
      SPINS.forEach(([, color], i) => { C.path(curves[i], { color, width: 3 }); C.line(0.65, limit[i], 2.05, limit[i], { color, width: 1.5, dash: true }); }); C.hline(0, { color: 'faint' }); SPINS.forEach(([, color], i) => { const y = ((i ? b : a).E + 2) * EV; C.dot(vals[i], y, { color: 'gold', r: 8 }); C.dot(vals[i], y, { color, r: 5 }); });
      const d = [a.T - b.T, a.Vn - b.Vn, a.Ve - b.Ve, a.E - b.E].map((x) => x * EV), top = Math.max(2.4, 1.18 * Math.max(...d.map(Math.abs))); B.setView([0.4, 4.6], [-top, top]); B.hline(0, { color: 'ink' });
      d.forEach((x, i) => { if (Math.abs(x) > 1e-9) B.rect(i + 0.65, 0, i + 1.35, x, { color: i === 3 ? 'accent' : 'purple', fill: i === 3 ? 'accent' : 'purple', fillAlpha: 0.55 }); }); const real = limit[0] - limit[1]; B.line(3.55, real, 4.45, real, { color: 'ink', width: 3 });
      legend([['teal', 'triplet: energy of the model; dashed = measured'], ['orange', 'singlet: the same'], ['gold', 'your two choices', { dot: true }], ['purple', 'the three parts of the difference', { area: true }], ['accent', 'their sum', { area: true }], ['ink', 'measured difference']]);
      const r = d.map((x) => Math.round(x * 100)), n = r[3] - r[0] - r[2], w = (x) => signed(x / 100, 2), sayV = r[2] === 0 ? 'Both states repel equally here.' : `The triplet electrons repel each other **${r[2] < 0 ? 'less' : 'more'}** here.`;
      read = `Triplet minus singlet: motion ${w(r[0])}, nucleus ${w(n)}, repulsion **${w(r[2])}**, total **${w(r[3])} eV** (measured ${fixed(real, 2)}).\n${sayV} $-V/T$ is ${fixed(-(a.Vn + a.Ve) / a.T, 2)} and ${fixed(-(b.Vn + b.Ve) / b.T, 2)}; a true state has 2.`;
    } else {
      const acc = kind.value === 'acc', id = [3, 1].map((s) => kind.value + s), x = dist.value;
      [[Q, 'pair'], [N, 'nuc']].forEach(([S, w]) => { const top = Math.max(...id.flatMap((k) => tab[k][w].pts.map((p) => p[1]))); S.setView([0, 14], [0, 1.12 * top]); if (w === 'pair') S.vband(0, x, { color: 'gold', alpha: 0.15 }); SPINS.forEach(([, color], i) => { const t = tab[id[i]][w], thin = w === 'nuc' && !acc; S.path(t.pts, { color, width: thin && !i ? 7 : 3, alpha: thin && !i ? 0.5 : 1 }); S.line(t.mean, 0, t.mean, 0.14 * top, { color, width: thin && !i ? 8 : 4, alpha: thin && !i ? 0.5 : 1 }); }); });
      const p = id.map((k) => 100 * D.shareBelow(k, 'pair', x)), pc = (y) => (y < 0.05 ? 'under 0.1%' : y > 99.9 ? 'over 99.9%' : `${fixed(y, 1)}%`), M = id.map((k) => tab[k].pair.mean);
      legend([['teal', 'triplet'], ['orange', acc ? 'singlet' : 'singlet (same curve as the triplet on the right)'], ['ink', 'short upright lines: the averages'], ['gold', 'electrons closer together than your distance', { area: true }]]);
      read = `Electrons closer together than ${fixed(x, 1)}: triplet **${pc(p[0])}**, singlet **${pc(p[1])}** of the time.\nAverage distance between them: triplet **${fixed(M[0], 2)}**, singlet **${fixed(M[1], 2)}** Bohr radii.`;
    }
  });
  v.readout(() => read);
}

/* ── 10.9 ── */
const LISTED = D.TABLE, conf = (o) => { const core = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']].find(([Z]) => { const c = D.fill(D.SUBS, Z); return Object.keys(c).every((s) => o[s] === c[s]) && Object.values(o).reduce((a, b) => a + b, 0) > Z; }), c = core ? D.fill(D.SUBS, core[0]) : {}; return (core ? `[${core[1]}] ` : '') + Object.keys(o).filter((s) => o[s] && !c[s]).sort((a, b) => a[0] - b[0] || 'spdf'.indexOf(a[1]) - 'spdf'.indexOf(b[1])).map((s) => `${s}${String(o[s]).replace(/\d/g, (q) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[q])}`).join(' '); };
export function tableViz(v) {
  const mode = v.select('show', [{ value: 'order', label: 'find the filling order' }, { value: 'ion', label: 'pull one electron off' }, { value: 'hund', label: 'test Hund’s rules' }], 'order');
  let order = [...D.HYDROGEN]; const at = v.slider('subshell to move', 1, 19, 6, { int: true, fmt: (i) => order[i - 1] });
  const move = (d) => () => { const i = at.value - 1, j = i + d; if (j < 0 || j > 18) return; [order[i], order[j]] = [order[j], order[i]]; at.set(j + 1); v.invalidate(); };
  const up = v.button('fill it earlier', move(-1)), down = v.button('fill it later', move(1)), rule = v.button('n + l order', () => { order = [...D.SUBS]; at.value = at.value; v.invalidate(); }), reset = v.button('hydrogen order', () => { order = [...D.HYDROGEN]; at.value = at.value; v.invalidate(); });
  v.shareState('order', { get: () => order.map((s) => D.SUBS.indexOf(s)), set: (a) => { order = a.map((i) => D.SUBS[i]); at.value = at.value; }, validate: (a) => Array.isArray(a) && a.length === 19 && [...a].sort((x, y) => x - y).every((x, i) => x === i) });
  const model = v.select('model', [{ value: 'slater', label: 'fixed screening' }, { value: 'mean', label: 'shared field' }, { value: 'spin', label: 'own field for each spin' }], 'slater'), own = v.slider('screening by the same shell', 0.2, 0.4, 0.35, { step: 0.01, decimals: 2 }), below = v.slider('screening by the next shell in', 0.7, 1, 0.85, { step: 0.01, decimals: 2 }), Zi = v.slider('atom', 1, 36, 7, { int: true, fmt: (i) => `${LISTED[i - 1].symbol} (${i})` });
  const broken = v.select('rules', [{ value: 0, label: 'as Hund gave them' }, { value: 1, label: 'smallest S instead' }, { value: 2, label: 'smallest L instead' }, { value: 3, label: 'the other J instead' }], 0), Zh = v.slider('atom ', 1, 103, 22, { int: true, fmt: (i) => `${LISTED[i - 1].symbol} (${i})` });
  const T = v.stage({ title: 'Every atom up to Z = 108', x: [-0.6, 17.6], y: [-8.95, 0.6], axes: false, height: 330, minWidth: 285, weight: 1.7 }), O = v.stage({ title: 'Your filling order, first to last', x: [0, 7], y: [-3, 0], axes: false, height: 200, minWidth: 260 });
  const I = panel(v, 'Energy to pull off the first electron', { x: [0, 37], y: [0, 28], xlabel: 'atomic number Z', ylabel: 'energy (eV)', height: 350, weight: 1.5 }), G = panel(v, 'Step from each atom to the next', { x: [0, 8], y: [-10, 5], ylabel: 'change of the energy (eV)', height: 350 });
  const X = v.stage({ title: 'Open subshells of the chosen atom', x: [-3.9, 3.7], y: [-3.4, 1.2], axes: false, height: 260, minWidth: 260 });
  const pick = (x, y) => { const c = LISTED.findIndex((_, i) => { const [a, b] = D.cell(i + 1); return Math.abs(a - x) < 0.5 && Math.abs(b + y) < 0.5; }); return c + 1; };
  T.onClick((x, y) => { const Z = pick(x, y); if (Z && Z <= 103 && mode.value === 'hund') { Zh.set(Z); v.invalidate(); } }); O.onClick((x, y) => { const i = Math.floor(x) + 7 * Math.floor(-y); if (i >= 0 && i < 19 && mode.value === 'order') { at.set(i + 1); v.invalidate(); } });
  const legend = legends(v), falls = D.falls(D.MEASURED); let read = '';
  const box = (Z, color, alpha, mark) => { const [c, r] = D.cell(Z), size = Math.abs(T.X(1) - T.X(0)); T.rect(c - 0.47, -r - 0.47, c + 0.47, -r + 0.47, { color: mark ? 'gold' : color, width: mark ? 3 : 1, fill: color, fillAlpha: alpha }); T.text(LISTED[Z - 1].symbol, c, -r, { size: size < 24 ? 9 : 12, align: 'center', baseline: 'middle', color: 'ink' }); };
  v.render(() => {
    const m = mode.value; vis([at, up, down, rule, reset], m === 'order'); vis([model, Zi], m === 'ion'); vis([own, below], m === 'ion' && model.value === 'slater'); vis([broken, Zh], m === 'hund'); show([T], m !== 'ion'); show([O], m === 'order'); show([I, G], m === 'ion'); show([X], m === 'hund');
    if (m === 'order') {
      T.setTitle('Every atom up to Z = 108'); const good = LISTED.map((a) => D.same(D.fill(order, a.Z), a.occ)), n = good.filter(Boolean).length, first = good.indexOf(false), sel = order[at.value - 1]; up.disabled = at.value === 1; down.disabled = at.value === 19;
      LISTED.forEach((a, i) => box(a.Z, good[i] ? 'green' : 'red', good[i] ? 0.4 : 0.22));
      order.forEach((s, i) => { const x = i % 7, y = -Math.floor(i / 7); O.rect(x + 0.05, y - 0.88, x + 0.95, y - 0.12, { color: s === sel ? 'gold' : 'muted', width: s === sel ? 3.5 : 1, fill: s === sel ? 'gold' : 'faint', fillAlpha: 0.15, radius: 4 }); O.text(s, x + 0.5, y - 0.5, { size: 15, align: 'center', baseline: 'middle', color: 'ink' }); });
      legend([['green', 'your order gives the listed configuration', { area: true }], ['red', 'it does not', { area: true }], ['gold', 'subshell to move']]);
      const a = LISTED[first]; read = `**${n} of 108** atoms right.\n${first < 0 ? '' : `First miss: **${a.symbol}**. Your order gives ${conf(D.fill(order, a.Z))}, the list has ${conf(a.occ)}.`}`;
    } else if (m === 'ion') {
      const c = D.ionCurve(model.value, own.value, below.value), Z = Zi.value, top = Math.max(26, 1.06 * Math.max(...c)), low = Math.min(0, ...c), M = D.MEASURED; I.setView([0, 37], [low < 0 ? 1.1 * low : 0, top]); I.vband(Z - 0.45, Z + 0.45, { color: 'gold', alpha: 0.3 }); if (low < 0) I.hline(0, { color: 'faint' });
      I.path(M.map((y, i) => [i + 1, y]), { color: 'ink', width: 1.6 }); I.dots(M.map((y, i) => [i + 1, y]), { r: 3.5, color: 'ink' }); I.path(c.map((y, i) => [i + 1, y]), { color: 'purple', width: 2.5 });
      const from = clamp(Z - 3, 1, 29), win = Array.from({ length: 7 }, (_, i) => from + i), dm = win.map((q) => M[q] - M[q - 1]), dc = win.map((q) => c[q] - c[q - 1]), all = [...dm, ...dc], hi = Math.max(1, ...all), lo = Math.min(-1, ...all), e = 0.08 * (hi - lo);
      G.setTicks(win.map((q, i) => [i + 0.5, LISTED[q - 1].symbol]), undefined); G.setView([0, 7], [lo - e, hi + e]); if (Z < 36) G.vband(Z - from, Z - from + 1, { color: 'gold', alpha: 0.2 }); win.forEach((q, i) => { if (dm[i]) G.rect(i + 0.14, 0, i + 0.48, dm[i], { color: 'ink', fill: 'ink', fillAlpha: 0.55 }); if (Math.abs(dc[i]) > 1e-9) G.rect(i + 0.52, 0, i + 0.86, dc[i], { color: 'purple', fill: 'purple', fillAlpha: 0.55 }); }); G.hline(0, { color: 'ink' });
      const mine = D.falls(c), hit = falls.filter((q) => mine.includes(q)).length, extra = mine.length - hit, sy = LISTED[Z - 1].symbol, nx = Z < 36 ? LISTED[Z].symbol : '';
      legend([['ink', 'measured (NIST)', { dot: true }], ['purple', 'model'], ['gold', 'chosen atom; on the right the step after it', { area: true }]]);
      read = `**${sy}**: measured ${fixed(M[Z - 1], 2)} eV, model **${fixed(c[Z - 1], 2)} eV**${c[Z - 1] < 0 ? ' (not even bound)' : ''}.${nx ? ` Step to ${nx}: ${signed(M[Z] - M[Z - 1], 2)}, model **${signed(c[Z] - c[Z - 1], 2)}**.` : ''}\nMean error, H to Kr: ${fixed(D.meanError(c), 2)} eV. Of the ${falls.length} measured falls the model has **${hit}**${extra ? `, plus ${extra} false one${extra === 1 ? '' : 's'}` : ''}.`;
    } else {
      T.setTitle('Listed ground levels against the rules'); const b = broken.value, res = LISTED.map((a) => D.hundTest(a, b)), Z = Zh.value, a = LISTED[Z - 1], h = res[Z - 1], open = res.filter((r) => r.open.length && r.ok !== null), n = open.filter((r) => r.ok).length;
      LISTED.forEach((q, i) => { const r = res[i], shut = !r.open.length, none = r.ok === null; box(q.Z, shut || none ? 'muted' : r.ok ? 'green' : 'red', shut || none ? 0.08 : r.ok ? 0.4 : 0.3, q.Z === Z); });
      const shut = !h.open.length; X.text(`${a.symbol}, Z = ${Z}`, -3.7, 0.95, { size: 15, weight: 600, color: 'ink' });
      if (shut) X.text('all subshells full', -3.7, -0.4, { size: 14, color: 'muted' });
      h.boxes.forEach((s, i) => { const y = -0.75 - i * 1.6; X.text(s.s, -3.85, y, { size: 15, baseline: 'middle', color: 'ink' }); for (let q = -s.l; q <= s.l; q++) { const x = -q * 0.92 + 0.35; X.rect(x - 0.42, y - 0.46, x + 0.42, y + 0.46, { color: 'muted' }); X.text(q > 0 ? `+${q}` : fixed(q, 0), x, y + 0.72, { size: 12, align: 'center', baseline: 'middle', color: 'muted' }); if (s.up.includes(q)) X.arrow(x - 0.17, y - 0.33, x - 0.17, y + 0.33, { color: 'accent', width: 2.5, head: 8 }); if (s.down.includes(q)) X.arrow(x + 0.17, y + 0.33, x + 0.17, y - 0.33, { color: 'pink', width: 2.5, head: 8 }); } });
      legend([['green', 'the rules give the listed level', { area: true }], ['red', 'they do not', { area: true }], ['muted', 'nothing to test: closed, or no term listed', { area: true }], ...(h.boxes.some((s) => s.up.length) ? [['accent', 'spin up']] : []), ...(h.boxes.some((s) => s.down.length) ? [['pink', 'spin down']] : []), ['gold', 'chosen atom']]);
      const S = D.halfText(h.S2), ruleText = `$${h.term.replace(/^(\d+)(.)$/, '{}^{$1}\\mathrm{$2}')}${h.J2 === null ? '' : `_{${D.halfText(h.J2)}}`}$`, lt = /^(\d+)([A-Z])(.*)$/.exec(a.level), listed = lt ? `$${`{}^{${lt[1]}}\\mathrm{${lt[2]}}_{${lt[3]}}`}$` : '';
      read = shut ? `**${a.symbol}** has only full subshells: $S=L=J=0$, nothing to choose.\nOpen shells: **${n} of ${open.length}** atoms agree.` : `**${a.symbol}** (${conf(a.occ)}): these rules give $S=${S}$, $L=${h.L}$, so **${ruleText}**${h.J2 === null ? ' (J not tested: two open subshells)' : ''}; ${listed ? `listed is **${listed}**` : 'no such term is listed'}.\nOpen shells: **${n} of ${open.length}** atoms agree.`;
    }
  });
  v.readout(() => read);
}

/* ── 10.10 ── */
export function ionViz(v) {
  const mode = v.select('show', [{ value: 'bond', label: 'make the bond' }, { value: 'why', label: 'motion or attraction?' }, { value: 'far', label: 'far apart' }], 'bond');
  const state = v.select('electron', [{ value: 1, label: 'a + b' }, { value: -1, label: 'a − b' }, { value: 0, label: 'stays on one proton' }], 1), way = v.select('orbitals', [{ value: 'fixed', label: 'size fixed' }, { value: 'best', label: 'best size' }, { value: 'exact', label: 'exact' }], 'fixed');
  const R = v.slider('distance of the protons (Bohr radii)', 1, 8, 5, { step: 0.05, decimals: 2 }), z = v.slider('charge of the orbitals (larger = tighter)', 0.6, 1.8, 1, { step: 0.001, decimals: 3 }), best = v.button('best charge here', () => { z.set(clamp(D.bestZ(R.value, state.value), 0.6, 1.8)); v.invalidate(); }), F = v.slider('distance of the protons (Bohr radii) ', 7, 20, 12.5, { step: 0.5, decimals: 1 });
  const S = v.stage({ title: 'Where the charge goes, against two half atoms', x: [-6.2, 6.2], y: [-3.6, 3.6], equal: true, axes: false, height: 330, minWidth: 285, weight: 1.2 }), E = panel(v, 'Energy against a separate atom and proton', { x: [1, 8], y: [-3.4, 6], xlabel: 'distance of the protons (Bohr radii)', ylabel: 'energy (eV)', height: 350 });
  const W = panel(v, 'What changes as the protons come together', { x: [1.5, 8], y: [-6, 4], xlabel: 'distance of the protons (Bohr radii)', ylabel: 'change (eV)', height: 350, weight: 1.2 }), B = panel(v, 'At your distance', { x: [0.4, 9.6], y: [-6, 4], ylabel: 'change (eV)', height: 350, xticks: [[2, 'size fixed'], [5, 'best size'], [8, 'exact']] }), A = panel(v, 'A closer look at the far end', { x: [7, 20], y: [-20, 20], xlabel: 'distance of the protons (Bohr radii)', ylabel: 'energy (thousandths of an eV)', height: 380 });
  const h = S.handle(2.5, 0, { color: 'gold', constrain: (x) => [clamp(Math.round(x * 40) / 40, 0.5, 4), 0] }); h.onDrag = (g) => { if (g.dragging) R.set(2 * g.x); };
  const legend = legends(v), rel = (e) => (e + 0.5) * EV, grid = seq(1, 8, 140, (r) => r), exactG = grid.map((r) => [r, rel(D.exact(r, 1).E)]), exactU = grid.map((r) => [r, rel(D.exact(r, -1).E)]);
  const at = (k, r) => { const p = k === 'exact' ? D.exact(r, 1) : D.lcao(r, k === 'fixed' ? 1 : D.bestZ(r, 1), 1); return [(p.T - 0.5) * EV, (p.V + 1) * EV, (p.E + 0.5) * EV]; }, ways = Object.fromEntries(['fixed', 'best', 'exact'].map((k) => [k, seq(1, 8, 100, (r) => [r, ...at(k, r)])])), PARTS = [['orange', 'motion (kinetic energy)'], ['purple', 'attraction and repulsion (potential energy)'], ['accent', 'their sum']]; let read = '';
  v.render(() => {
    const m = mode.value; vis([state, z, best], m === 'bond'); vis([R], m !== 'far'); vis([way], m === 'why'); vis([F], m === 'far'); show([S, E], m === 'bond'); show([W, B], m === 'why'); show([A], m === 'far'); h.visible = m === 'bond';
    if (m === 'bond') {
      const r = R.value, s = state.value, q = z.value; if (!h.dragging) h.set(r / 2, 0);
      S.heat((x, y) => Math.tanh((D.density(x, y, r, q, s) - D.density(x, y, r, 1, 0)) / 0.006), { range: [-1, 1], cmap: 'theme-diverging', neg: 'orange', pos: 'accent', res: 2, key: `${r}|${q}|${s}` });
      for (const x of [-r / 2, r / 2]) { S.line(x, -3.6, x, 3.6, { color: 'muted', dash: true, width: 1.2 }); S.dot(x, 0, { color: 'ink', r: 5 }); }
      const f = (x) => rel(D.lcao(x, q, s).E), y = f(r), x0 = D.bestR(q, 1), curve = grid.map((x) => [x, f(x)]), hi = clamp(1.25 * Math.max(y, 3), 5, 60); E.setView([0.9, 8], [Math.min(-3.4, y * 1.15), hi]); E.hline(0, { color: 'faint' });
      if (Math.abs(q - 1) > 0.0005) E.path(grid.map((x) => [x, rel(D.lcao(x, 1, s).E)]), { color: 'muted', width: 1.6 }); E.path(curve, { color: 'accent', width: 4 }); if (s) E.path(s > 0 ? exactG : exactU, { color: 'green', dash: true, width: 2.5 }); E.dot(r, y, { color: 'gold', r: 6 });
      const plain = s === 0 && Math.abs(q - 1) < 0.0005; legend([...(plain ? [] : [['accent', 'more electron than in two half atoms; in the plot: this state', { area: true }], ['orange', 'less electron', { area: true }]]), ...(plain ? [['accent', 'energy of this state']] : []), ...(s ? [['green', 'exact energy', { dash: true }]] : []), ...(Math.abs(q - 1) > 0.0005 ? [['muted', 'the same with charge 1']] : []), ['ink', 'protons', { dot: true }], ['gold', 'your distance (drag the right proton)', { dot: true }]]);
      const sh = 100 * D.between(r, q, s), base = 100 * D.between(r, 1, 0), exa = s ? rel(D.exact(r, s).E) : 0;
      read = `Energy **${signed(y, 2)} eV**${s ? `; exact ${signed(exa, 2)} eV` : ''}. ${Math.abs(y) < 0.005 ? 'The same as far apart, to 0.01 eV.' : y < 0 ? 'Lower than far apart: a bond.' : 'Higher than far apart: no bond.'}\nBetween the two dashed planes: **${fixed(sh, 1)}%** of the electron${plain ? ', as in two half atoms' : ` (two half atoms: ${fixed(base, 1)}%)`}.`;
    } else if (m === 'why') {
      const r = Math.max(1, R.value), k = way.value, rows = ways[k], now = Object.fromEntries(['fixed', 'best', 'exact'].map((w) => [w, at(w, r)])), big = Math.max(4, 1.1 * Math.max(...Object.values(now).flat().map(Math.abs)));
      W.setView([0.9, 8], [-Math.max(6, big), Math.max(4, big)]); B.setView([0.4, 9.6], [-Math.max(6, big), Math.max(4, big)]); W.hline(0, { color: 'ink' }); B.hline(0, { color: 'ink' }); W.vline(r, { color: 'gold', width: 2, dash: true });
      PARTS.forEach(([color], i) => W.path(rows.map((p) => [p[0], p[i + 1]]), { color, width: i === 2 ? 3.5 : 2.5 })); PARTS.forEach(([color], i) => W.dot(r, now[k][i], { color, r: 5 }));
      ['fixed', 'best', 'exact'].forEach((w, g) => { if (w === k) B.vband(3 * g + 0.6, 3 * g + 3.4, { color: 'gold', alpha: 0.15 }); now[w].forEach((y, i) => { const x = 3 * g + 1.2 + 0.8 * i; if (Math.abs(y) > 1e-9) B.rect(x - 0.36, 0, x + 0.36, y, { color: PARTS[i][0], fill: PARTS[i][0], fillAlpha: 0.55 }); }); });
      legend([...PARTS.map(([a, b]) => [a, b]), ['gold', 'your distance and your choice']]);
      const c = now[k].map((x) => Math.round(x * 100)), p = c[2] - c[0], w = (x) => signed(x / 100, 2), T = k === 'exact' ? D.exact(r, 1) : D.lcao(r, k === 'fixed' ? 1 : D.bestZ(r, 1), 1), low = c[2] < 0;
      read = `${{ fixed: 'Fixed size', best: 'Best size', exact: 'Exact' }[k]}, at ${fixed(r, 2)}: motion **${w(c[0])}**, potential **${w(p)}**, sum **${w(c[2])} eV**.\n${!low ? 'No gain here.' : c[0] < 0 && p < 0 ? 'Both parts help here.' : c[0] < 0 ? 'Here the gain comes from the **motion**.' : 'Here the gain comes from the **potential energy**.'} $-V/T$ = ${fixed(-T.V / T.T, 2)}.`;
    } else {
      const r = F.value, mil = (e) => rel(e) * 1000, line = (f) => seq(7, 20, 130, (x) => [x, f(x)]), g = mil(D.exact(r, 1).E), u = mil(D.exact(r, -1).E), l = mil(D.lcao(r, 1, -1).E), far = D.FAR(r) * EV * 1000, zoom = r >= 11, top = zoom ? 6 : 1.15 * Math.max(Math.abs(g), Math.abs(l), 20); A.setView([zoom ? 9.8 : 6.7, 20.2], [-top, top]); A.hline(0, { color: 'faint' });
      A.path(line((x) => mil(D.exact(x, 1).E)), { color: 'accent', width: 3 }); A.path(line((x) => mil(D.exact(x, -1).E)), { color: 'pink', width: 3 }); A.path(line((x) => mil(D.lcao(x, 1, 1).E)), { color: 'muted', width: 1.8 }); A.path(line((x) => mil(D.lcao(x, 1, -1).E)), { color: 'muted', width: 1.8 }); A.path(line((x) => D.FAR(x) * EV * 1000), { color: 'purple', dash: true, width: 2.5 });
      [[g, 'accent'], [u, 'pink']].forEach(([y, color]) => { A.dot(r, y, { color: 'gold', r: 8 }); A.dot(r, y, { color, r: 5 }); }); legend([['accent', 'exact, even (a + b)'], ['pink', 'exact, odd (a − b)'], ['muted', 'the same two from fixed orbitals'], ['purple', 'atom pulled out of shape: −2.25/R⁴', { dash: true }], ['gold', 'your distance', { dot: true }]]);
      read = `At ${fixed(r, 1)}, in thousandths of an eV: even **${signed(g, 2)}**, odd **${signed(u, 2)}** (fixed orbitals ${l < 0.01 ? `+${sig(l, 1)}` : signed(l, 2)}).\n$-2.25/R^4$ gives ${signed(far, 2)}. ${u < 0 ? 'The odd state, too, lies **below** zero here.' : 'The odd state lies above zero here.'}`;
    }
  });
  v.readout(() => read);
}
