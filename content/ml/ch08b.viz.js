// Visualizations for ML 8.1c, 8.1d, 8.1e and 8.1f. Models: ch08b.model.shared.js; data: ch08b.data.shared.js.
import * as M from './ch08b.model.shared.js';
import { tightBox, ermRect, trainErr } from './ch02.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean));
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 3) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const whole = (x) => (Math.abs(x) >= 1e4 ? String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',') : String(Math.round(x)));
const many = (n, one, more = one + 's') => `${whole(n)} ${n === 1 ? one : more}`;
/** A large count in words: 1,234 or 3.1 × 10^12 (TeX). */
const big = (x) => (x < 1e7 ? whole(x) : `$${(x / 10 ** Math.floor(Math.log10(x))).toFixed(1)}\\times10^{${Math.floor(Math.log10(x))}}$`);
const box = (s, x0, y0, x1, y1, color, alpha = 0.75, o = {}) => s.rect(x0, y0, x1, y1, { fill: color, fillAlpha: alpha, stroke: false, ...o });
const seedState = (v, key, get, set) => v.shareState(key, { get, validate: (x) => Number.isInteger(x) && x > 0 && x < 10000, set });

/* ── 8.1c ── */
const COND = [{ value: 'any', label: 'not used' }, { value: '1', label: 'must be 1' }, { value: '0', label: 'must be 0' }];
export function hardViz(v) {
  const mode = v.select('show', [{ value: 'plane', label: 'noise in the plane' }, { value: 'spect', label: 'real data (SPECT)' }, { value: 'cost', label: 'cost against dimension' }], 'plane');
  const noise = v.slider('labels flipped at random', 0, 0.3, 0.1, { step: 0.01, fmt: (x) => `${Math.round(100 * x)}%` }), size = v.slider('points m', 20, 80, 40, { int: true });
  let seed = 1; const again = v.button('new sample', () => { seed = (seed % 9999) + 1; }); seedState(v, 'plane sample', () => seed, (x) => { seed = x; });
  let conj = { pos: 0, neg: 0 }; const feat = v.slider('feature', 1, M.SPECT_N, 11, { int: true, fmt: (j) => `F${j}` });
  const cond = v.select('condition on this feature', COND, 'any', { onChange: (x) => { const b = 1 << (feat.value - 1); conj = { pos: x === '1' ? conj.pos | b : conj.pos & ~b, neg: x === '0' ? conj.neg | b : conj.neg & ~b }; } });
  const onePass = v.button('one pass (rule of 8.1b)', () => { const e = M.eliminate(M.SPECT_ROWS, M.SPECT_N); conj = { pos: e.pos, neg: e.neg }; });
  const exact = v.button('exact minimiser', () => { conj = { ...BB(M.SPECT_N).c }; }), clear = v.button('clear all conditions', () => { conj = { pos: 0, neg: 0 }; });
  v.shareState('conjunction', { get: () => ({ ...conj }), validate: (d) => [d.pos, d.neg].every((x) => Number.isInteger(x) && x >= 0 && x < 2 ** M.SPECT_N), set: (d) => { conj = { pos: d.pos, neg: d.neg }; } });
  const dims = v.slider('features used, n', 1, M.SPECT_N, 13, { int: true }), pts = v.slider('points per box search, m', 10, 1000, 40, { log: true, int: true, sig: 2, fmt: whole });
  const A = v.stage({ title: 'Training sample and two boxes', x: [0, 1], y: [0, 1], axes: 'box', gutter: true, height: 330, minWidth: 285, weight: 1.3 });
  const B = panel(v, 'Training mistakes as the noise grows', { x: [0, 0.3], y: [0, 30], height: 330, xlabel: 'share of labels flipped', ylabel: 'mistakes', xticks: [0, 0.1, 0.2, 0.3] });
  const G = v.stage({ title: '80 patients, one per row; 22 features, one per column', x: [0, 25], y: [-81, 8], axes: false, height: 600, minWidth: 285, weight: 1.6 });
  const E = panel(v, 'Mistakes of three conjunctions', { x: [0, 48], y: [-0.6, 2.6], height: 230, gutter: { l: 74, r: 8, t: 10, b: 42 }, yticks: [[2, 'one pass'], [1, 'exact'], [0, 'yours']], xlabel: 'patients classified wrongly (of 80)' });
  const L = panel(v, 'Conjunctions on the first n features', { x: [1, 22], y: [1, 1e11], ylog: true, xlabel: 'features used, n', ylabel: 'count', xticks: [1, 5, 10, 15, 20] });
  const R = panel(v, 'Boxes with sides at data points', { x: [10, 1000], y: [1, 1e27], xlog: true, ylog: true, xlabel: 'points m', ylabel: 'candidate boxes' });
  G.onClick((x, y) => { const j = Math.floor(x); if (y > 0 && j >= 0 && j < M.SPECT_N) { const b = 1 << j, st = conj.pos & b ? '1' : conj.neg & b ? '0' : 'any', nx = { any: '1', 1: '0', 0: 'any' }[st]; feat.set(j + 1); conj = { pos: nx === '1' ? conj.pos | b : conj.pos & ~b, neg: nx === '0' ? conj.neg | b : conj.neg & ~b }; } });
  /* branch and bound for n = 1..22, one n per tick, so that no step blocks the page */
  const table = []; let timer = null; const BB = (n) => { while (table.length < n) table.push(M.exactERM(M.SPECT_ROWS, table.length + 1)); return table[n - 1]; };
  const grow = () => { timer = null; if (table.length < M.SPECT_N) { BB(table.length + 1); v.invalidate(); if (table.length < M.SPECT_N) timer = setTimeout(grow, 0); } };
  v.onCleanup(() => clearTimeout(timer));
  const sample = memo((s, m) => { const P = M.plane(s, m), curve = []; for (let k = 0; k <= 30; k++) { const S = M.labelled(P, k / 100); curve.push([k / 100, trainErr(tightBox(S), S), trainErr(ermRect(S), S)]); } return { P, curve }; });
  const order = M.SPECT_ROWS.map((r, i) => i).sort((a, b) => (M.SPECT_ROWS[b].y ? 1 : 0) - (M.SPECT_ROWS[a].y ? 1 : 0) || a - b);
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value; vis([noise, size, again], m === 'plane'); vis([feat, cond, onePass, exact, clear], m === 'spect'); vis([dims, pts], m === 'cost'); [A, B].forEach((s) => show(s, m === 'plane')); [G, E].forEach((s) => show(s, m === 'spect')); [L, R].forEach((s) => show(s, m === 'cost'));
    if (m === 'plane') {
      const { P, curve } = sample(`${seed}|${size.value}`, seed, size.value), q = noise.value, S = M.labelled(P, q), T = tightBox(S), X = ermRect(S), eT = trainErr(T, S), eX = trainErr(X, S), flips = Array.from(P.U).filter((u) => u < q).length, plus = Array.from(S.L).filter(Boolean).length;
      const xs = new Set(Array.from(S.X)).size, work = { tight: S.m + 4 * plus, exact: ((xs * (xs + 1)) / 2) * S.m };
      legend([['muted', 'the box that made the labels', { dash: true }], ['blue', 'label 1', { dot: true }], ['faint', 'label 0', { dot: true }], flips && ['red', 'label flipped by the noise', { dot: true }], T.t === 'rect' && ['orange', 'one pass: tightest box around the 1s'], X.t === 'rect' && ['green', 'exact minimiser of mistakes']]);
      A.rect(M.TARGET.x0, M.TARGET.y0, M.TARGET.x1, M.TARGET.y1, { color: 'muted', dash: true, width: 1.5, fill: false });
      if (T.t === 'rect') A.rect(T.x0, T.y0, T.x1, T.y1, { color: 'orange', width: 3, fill: 'orange', fillAlpha: 0.08 }); if (X.t === 'rect') A.rect(X.x0, X.y0, X.x1, X.y1, { color: 'green', width: 3, dash: [7, 4], fill: false });
      for (let i = 0; i < S.m; i++) { const flip = P.U[i] < q; if (flip) A.dot(S.X[i], S.Y[i], { color: 'red', r: 7.5, hollow: true, width: 2 }); A.dot(S.X[i], S.Y[i], { color: S.L[i] ? 'blue' : 'faint', r: 4.5 }); }
      const top = Math.max(4, ...curve.map((c) => c[1])) * 1.12; B.setView([0, 0.3], [0, top]); B.path(curve.map(([x, a]) => [x, a]), { color: 'orange', width: 3 }); B.path(curve.map(([x, , b]) => [x, b]), { color: 'green', width: 3, dash: [7, 4] }); B.vline(q, { color: 'muted', dash: true }); B.dot(q, eT, { color: 'orange', r: 5.5 }); B.dot(q, eX, { color: 'green', r: 5.5 });
      read = `${many(flips, 'label')} flipped of ${S.m}. One pass: **${many(eT, 'mistake')}** (${whole(work.tight)} steps). Exact search: **${many(eX, 'mistake')}** (${whole(work.exact)} steps).\n${eT === eX ? (flips ? 'Here the one-pass box happens to be a minimiser too.' : 'Without flips both are minimisers: the sample is realizable.') : 'The one-pass box is no minimiser: the sample is not realizable.'}`;
    } else if (m === 'spect') {
      const rows = M.SPECT_ROWS, j = feat.value - 1, b = 1 << j, mine = M.mistakes(rows, conj), el = M.eliminate(rows, M.SPECT_N), ex = BB(M.SPECT_N), eE = M.mistakes(rows, el), eX = M.mistakes(rows, ex.c); cond.value = conj.pos & b ? '1' : conj.neg & b ? '0' : 'any';
      const contra = !!(conj.pos & conj.neg);
      legend([['muted', 'feature = 1', { area: true }], (conj.pos | conj.neg) > 0 && ['blue', 'a condition of your conjunction', { area: true }], ['gold', 'chosen feature'], ['teal', 'diagnosis normal', { area: true }], ['purple', 'your conjunction says normal', { area: true }], mine.e && ['red', 'misclassified', { area: true }], ['orange', 'one pass (8.1b)', { area: true }], ['green', 'exact minimiser', { area: true }]]);
      const W = G.X(1) - G.X(0); G.setView([0, 25], [-81, 8]);
      for (let c = 0; c < M.SPECT_N; c++) { const on = conj.pos & (1 << c) ? '1' : conj.neg & (1 << c) ? '0' : ''; if (on) box(G, c, -80, c + 1, 0, 'blue', 0.16); if (on && c !== j) G.text(on, c + 0.5, 0.75, { align: 'center', baseline: 'middle', size: 12, weight: 700, color: 'blue' }); }
      order.forEach((i, k) => { const r = rows[i], y = -k - 1; for (let c = 0; c < M.SPECT_N; c++) if ((r.x >> c) & 1) box(G, c + 0.08, y + 0.1, c + 0.92, y + 0.9, 'muted', 0.7); if (r.y) box(G, 22.2, y + 0.05, 23.4, y + 0.95, 'teal', 0.8); const p = M.sat(r.x, conj); if (p) box(G, 23.6, y + 0.05, 24.8, y + 0.95, 'purple', 0.8); if (p !== r.y) box(G, 23.6, y + 0.3, 24.8, y + 0.7, 'red', 1); });
      G.rect(j, -80, j + 1, 1.5, { color: 'gold', width: 2.5, fill: false }); G.text(`F${j + 1}${conj.pos & b ? ' = 1' : conj.neg & b ? ' = 0' : ''}`, Math.min(19.5, Math.max(1.5, j + 0.5)), 4.2, { align: 'center', baseline: 'middle', size: 12, color: 'ink' }); G.hline(-40, { color: 'ink', width: 1.5 });
      [[2, eE, 'orange'], [1, eX, 'green'], [0, mine, 'purple']].forEach(([y, q, c]) => { box(E, 0, y - 0.3, q.fp, y + 0.3, c, 0.85); box(E, q.fp, y - 0.3, q.e, y + 0.3, c, 0.4, { hatch: true }); const lab = `${q.e} (${q.fp} + ${q.fn})`, inside = q.e > 26; E.text(lab, inside ? q.e - 0.8 : q.e + 0.8, y, { baseline: 'middle', size: 12, color: inside ? 'panel' : 'ink', align: inside ? 'right' : 'left', weight: inside ? 700 : 400, halo: !inside }); }); E.vline(40, { color: 'muted', dash: true });
      const lits = M.literals(conj).join(' ∧ ') || 'empty: everyone is normal';
      read = `Your conjunction: ${lits.length > 70 ? lits.slice(0, 68) + '…' : lits}. **${many(mine.e, 'mistake')}**: ${mine.fp} called normal wrongly, ${mine.fn} normal missed.\nOne pass: ${eE.e}. Exact: ${eX.e}${contra ? '. A literal and its negation: nobody passes' : ''}.`;
    } else {
      if (table.length < M.SPECT_N && !timer) timer = setTimeout(grow, 0);
      const n = dims.value, done = table.length, mm = pts.value, ns = Array.from({ length: 22 }, (_, i) => i + 1);
      legend([['orange', 'all conjunctions: 3ⁿ + 1'], done && ['purple', 'conjunctions branch and bound completed', { dot: true }], ['green', 'one pass: literal tests, 2n per positive'], ['gold', 'your n and m', { dot: true }], ['blue', 'boxes in n = 1, 2, 3, 4 dimensions: (m(m+1)/2)ⁿ'], ['teal', 'exact box search in the plane (the sweep of 2.1b): m²(m+1)/2']]);
      L.path(ns.map((k) => [k, 3 ** k + 1]), { color: 'orange', width: 3 }); L.path(ns.map((k) => [k, 2 * k * 40]), { color: 'green', width: 3 }); table.forEach((t, i) => L.dot(i + 1, t.leaves, { color: 'purple', r: 4 })); L.dot(n, 3 ** n + 1, { color: 'gold', r: 6 });
      const ms = Array.from({ length: 41 }, (_, i) => 10 * 100 ** (i / 40)); [1, 2, 3, 4].forEach((k) => { R.path(ms.map((x) => [x, M.boxCount(x, k)]), { color: 'blue', width: 1.5 + 0.6 * k }); R.dot(mm, M.boxCount(mm, k), { color: 'gold', r: 5 }); R.text(`n = ${k}`, 600, M.boxCount(600, k) * (k === 1 ? 1 / 30 : 30), { size: 12, color: 'blue', baseline: k === 1 ? 'top' : 'bottom', align: 'right' }); }); R.path(ms.map((x) => [x, (x * x * (x + 1)) / 2]), { color: 'teal', width: 2, dash: [6, 4] });
      const t = table[n - 1], el = M.mistakes(M.SPECT_ROWS, M.eliminate(M.SPECT_ROWS, n)).e;
      read = `First ${n} features: ${big(3 ** n + 1)} conjunctions. ${t ? `Branch and bound completed ${whole(t.leaves)} and found the minimum, **${t.e} mistakes**; one pass makes ${el}.` : `Branch and bound: still running (${done} of 22).`}\nBoxes in 3 dimensions, ${mm} points: ${big(M.boxCount(mm, 3))}.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.1d ── */
const HUE = ['orange', 'teal', 'purple'], GNAMES = Object.keys(M.GRAPHS);
const LIT = [{ value: 'out', label: 'left out' }, { value: 'x', label: 'xⱼ' }, { value: 'not', label: '¬xⱼ' }];
const startCol = (G) => M.allColourings(G).best;
export function dnfViz(v) {
  const mode = v.select('show', [{ value: 'build', label: 'colouring → formula' }, { value: 'back', label: 'formula → colouring' }, { value: 'none', label: 'try every colouring' }], 'build');
  const pick = v.select('graph', GNAMES.map((g) => ({ value: g, label: g })), 'K4 − e', { onChange: () => reset() });
  const G = () => M.GRAPHS[pick.value]; let col = startCol(G()), dnf = M.dnfOf(G(), col);
  const reset = () => { col = startCol(G()); dnf = M.dnfOf(G(), col); checked.set(31); vert.set(1); };
  const vert = v.slider('vertex', 1, 11, 1, { int: true }), recolour = v.button('give it the next colour', () => { const i = Math.min(vert.value, G().n) - 1; col = col.slice(); col[i] = (col[i] + 1) % 3; dnf = M.dnfOf(G(), col); });
  const checked = v.slider('examples checked', 0, 31, 31, { int: true, fmt: (k) => (k >= M.examples(G()).length ? 'all' : String(k)) });
  const term = v.select('term', HUE.map((h, k) => ({ value: String(k), label: `T${k + 1}` })), '0'), lit = v.select('literal of xⱼ in it', LIT, 'out', { onChange: (x) => { const k = Number(term.value), b = 1 << (Math.min(vert.value, G().n) - 1), t = dnf[k]; dnf = dnf.slice(); dnf[k] = { pos: x === 'x' ? t.pos | b : t.pos & ~b, neg: x === 'not' ? t.neg | b : t.neg & ~b }; } });
  const fromCol = v.button('terms from the colouring', () => { dnf = M.dnfOf(G(), col); });
  v.shareState('colouring and terms', { get: () => ({ col: col.slice(), dnf: dnf.map((t) => ({ ...t })) }), validate: (d) => Array.isArray(d.col) && [3, 4, 5, 6, 11].includes(d.col.length) && d.col.every((c) => [0, 1, 2].includes(c)) && Array.isArray(d.dnf) && d.dnf.length === 3 && d.dnf.every((t) => [t.pos, t.neg].every((x) => Number.isInteger(x) && x >= 0 && x < 2 ** d.col.length)), set: (d) => { if (d.col.length !== G().n) return; col = d.col.slice(); dnf = d.dnf.map((t) => ({ pos: t.pos, neg: t.neg })); } });
  const S = v.stage({ title: 'The graph', x: [-1.35, 1.35], y: [-1.3, 1.3], axes: false, equal: true, height: 340, minWidth: 260, weight: 1 });
  const T = v.stage({ title: 'The examples, checked against the three terms', x: [0, 20], y: [-34, 4], axes: false, height: 340, minWidth: 285, weight: 1.5 });
  const H = panel(v, 'All 3ⁿ colourings, by edges with both ends alike', { x: [-0.6, 10.6], y: [0, 1], height: 340, xlabel: 'edges with both ends one colour', ylabel: 'colourings', weight: 1.5 });
  S.onClick((x, y) => { const g = G(); let best = -1, bd = 0.2; g.pos.forEach(([px, py], i) => { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } }); if (best < 0) return; vert.set(best + 1); if (mode.value === 'build') { col = col.slice(); col[best] = (col[best] + 1) % 3; dnf = M.dnfOf(g, col); } });
  const all = memo((name) => { const g = M.GRAPHS[name], r = M.allColourings(g), hist = new Array(g.edges.length + 1).fill(0), c = new Array(g.n).fill(0); for (let k = 0; k < r.count; k++) { let q = k; for (let i = 0; i < g.n; i++) { c[i] = q % 3; q = Math.floor(q / 3); } hist[g.edges.filter(([i, j]) => c[i] === c[j]).length]++; } return { ...r, hist }; });
  const legend = legends(v); let read = '';
  const drawGraph = (g, colours, bad, sel) => {
    const r = g.n > 8 ? 11 : 14; for (const [i, j] of g.edges) { const no = bad.some(([a, b]) => a === i && b === j); S.line(...g.pos[i], ...g.pos[j], { color: no ? 'red' : 'muted', width: no ? 4 : 2 }); }
    g.pos.forEach(([x, y], i) => { const c = colours[i]; if (i === sel) S.dot(x, y, { color: 'gold', r: r + 5, hollow: true, width: 3 }); S.dot(x, y, { color: c >= 0 ? HUE[c] : 'faint', r }); S.text(String(i + 1), x, y, { align: 'center', baseline: 'middle', size: 12, weight: 700, color: 'panel', halo: false }); });
  };
  /** The table: rows of the three terms, then all examples; columns x1..xn, then one column per term and the verdict. */
  const drawTable = (g, terms, upto, edit) => {
    const ex = M.examples(g), n = g.n, rows = ex.length + 4, W = n + 5.2, top = 1.3 + rows / 20, hy = 0.3 + rows / 40; T.setView([0, W], [-rows - 0.2, top]);
    for (let j = 0; j < n; j++) T.text(`${j + 1}`, j + 0.5, hy, { align: 'center', baseline: 'middle', size: 12, color: 'muted' }); ['T1', 'T2', 'T3'].forEach((t, k) => T.text(t, n + 0.6 + k * 1.1, hy, { align: 'center', baseline: 'middle', size: 12, weight: 700, color: HUE[k] })); T.text('ok', n + 4.45, hy, { align: 'center', baseline: 'middle', size: 12, color: 'muted' });
    /* term rows: a full cell is x_j, a hatched cell is ¬x_j; the literal is written in the cell when there is room */
    const cw = T.X(1) - T.X(0), chh = T.Y(0) - T.Y(1), say = chh >= 13;
    terms.forEach((t, k) => { const y = -k - 0.5; for (let j = 0; j < n; j++) { const p = (t.pos >> j) & 1, q = (t.neg >> j) & 1; if (p || q) { box(T, j + 0.08, y - 0.42, j + 0.92, y + 0.42, HUE[k], p ? 0.85 : 0.3, q ? { hatch: true } : {}); if (say) T.text(p ? 'x' : cw >= 24 ? '¬x' : '¬', j + 0.5, y, { align: 'center', baseline: 'middle', size: 12, weight: 700, color: p ? 'panel' : 'ink', halo: !p }); } } });
    if (edit) { const [k, j] = edit; T.rect(j + 0.02, -k - 0.98, j + 0.98, -k - 0.02, { color: 'gold', width: 2.5, fill: false }); }
    T.hline(-3.1, { color: 'ink', width: 1 });
    ex.forEach((e, i) => { const y = -i - 4, on = i < upto, a = on ? 1 : 0.25; for (let j = 0; j < n; j++) if ((e.x >> j) & 1) box(T, j + 0.1, y - 0.4, j + 0.9, y + 0.4, 'muted', 0.65 * a); else box(T, j + 0.1, y - 0.4, j + 0.9, y + 0.4, 'muted', 0.08 * a);
      if (!on) return; const hits = terms.map((t) => M.sat(e.x, t)); hits.forEach((h, k) => { if (h) T.dot(n + 0.6 + k * 1.1, y, { color: HUE[k], r: 4 }); }); const ok = hits.some(Boolean) === e.y; box(T, n + 3.9, y - 0.4, n + 5, y + 0.4, ok ? 'green' : 'red', ok ? 0.5 : 0.95); });
    T.hline(-g.n - 3.5, { color: 'muted', dash: true });
  };
  v.render(() => {
    const md = mode.value, g = G(), ex = M.examples(g); vert.set(Math.min(vert.value, g.n)); if (checked.input) checked.input.max = String(ex.length); if (checked.value > ex.length) checked.value = ex.length;
    const sel = vert.value - 1; vis([vert], md !== 'none'); vis([recolour, checked], md === 'build'); vis([term, lit, fromCol], md === 'back'); show(S, true); show(T, md !== 'none'); show(H, md === 'none');
    S.setTitle(md === 'build' ? 'Step 1: the colouring (click a vertex)' : md === 'back' ? 'Step 2: the colouring read off the terms' : 'The best of all colourings');
    if (md !== 'none') T.setTitle(md === 'build' ? 'Step 2: terms built from it, checked on every example' : 'Step 1: your terms (edit them), checked on every example');
    if (md === 'build') {
      const terms = M.dnfOf(g, col), upto = Math.min(checked.value, ex.length), bad = M.badEdges(g, col), wrongs = M.wrong(g, terms), firstBad = ex.findIndex((e) => (M.firstTerm(e.x, terms) >= 0) !== e.y), seen = firstBad >= 0 && firstBad < upto;
      legend([['orange', 'colour 1 and term T1', { area: true }], ['teal', 'colour 2 and term T2', { area: true }], ['purple', 'colour 3 and term T3', { area: true }], ['muted', 'bit 1 of an example', { area: true }], upto > (seen ? 1 : 0) && ['green', 'example labelled right', { area: true }], seen && ['red', 'example labelled wrong, and its edge', { area: true }], ['gold', 'chosen vertex']]);
      drawGraph(g, col, seen ? bad : [], sel); drawTable(g, terms, upto, null);
      const e = ex[firstBad];
      read = `${upto} of ${ex.length} examples checked (${g.n} vertices, ${g.edges.length} edges). ${seen ? `**Caught**: e(${e.v.map((q) => q + 1).join(',')}), the example of an edge, should be 0, yet it passes T${col[e.v[0]] + 1}: both ends have one colour.` : upto < ex.length ? 'No mistake so far.' : `**Consistent**: each term accepts its own colour's vertices and no edge.`}`;
    } else if (md === 'back') {
      const b = 1 << sel, t = dnf[Number(term.value)]; lit.value = t.pos & b ? 'x' : t.neg & b ? 'not' : 'out';
      const got = M.decode(g, dnf), wrongs = M.wrong(g, dnf), bad = M.badEdges(g, got), w = wrongs[0], blank = got.filter((c) => c < 0).length;
      legend([['orange', 'T1 and its colour', { area: true }], ['teal', 'T2 and its colour', { area: true }], ['purple', 'T3 and its colour', { area: true }], ['muted', 'bit 1 of an example', { area: true }], ['green', 'example labelled right', { area: true }], wrongs.length && ['red', bad.length ? 'labelled wrong; edge with both ends alike' : 'example labelled wrong', { area: true }], blank && ['faint', 'vertex that no term accepts', { area: true }], ['gold', 'chosen vertex and the cell you edit']]);
      drawGraph(g, got, bad, sel); drawTable(g, dnf, ex.length, [Number(term.value), sel]);
      const ends = `${blank ? `${many(blank, 'vertex', 'vertices')} ${blank === 1 ? 'gets' : 'get'} no colour; ` : ''}${bad.length ? `${many(bad.length, 'edge')} ${bad.length === 1 ? 'has' : 'have'} both ends alike` : 'no edge has both ends alike'}`;
      read = wrongs.length ? `The formula labels ${many(wrongs.length, 'example')} wrongly, first ${w.y ? 'v' : 'e'}(${w.v.map((q) => q + 1).join(',')}). Decoding is promised only for consistent formulas: here ${ends}.` : `**Consistent**, so the colours read off (first term each v(i) passes) are proper: ${bad.length || blank ? 'ERROR' : 'no edge has both ends alike'}.`;
    } else {
      const r = all(pick.value, pick.value), hist = r.hist, top = Math.max(...hist);
      legend([r.proper > 0 && ['green', 'proper colourings (no edge with both ends alike)', { area: true }], ['blue', 'colourings with that many such edges', { area: true }], r.fewest > 0 && ['red', 'edge with both ends alike, in the best colouring'], ['orange', 'colour 1', { area: true }], ['teal', 'colour 2', { area: true }], ['purple', 'colour 3', { area: true }]]);
      drawGraph(g, r.best, M.badEdges(g, r.best), -1);
      H.setView([-0.6, hist.length - 0.4], [0, top * 1.12]); H.setTicks(hist.length > 12 ? hist.map((_, i) => i).filter((i) => i % 2 === 0) : hist.map((_, i) => i), null);
      hist.forEach((c, i) => { if (c) box(H, i - 0.38, 0, i + 0.38, c, i ? 'blue' : 'green', 0.75); }); H.corner(hist[0] ? `${whole(hist[0])} proper (bar at 0)` : 'none proper: no bar at 0', 'tr', { color: hist[0] ? 'green' : 'red' });
      read = r.proper ? `${pick.value}: ${whole(r.count)} colourings tried, ${whole(r.proper)} proper. So a consistent 3-term DNF exists; a proper PAC learner run on these examples would return one with chance at least 2/3.` : `${pick.value}: all ${whole(r.count)} colourings tried (${whole(r.checks)} edge checks): **none proper**, the best leaves ${many(r.fewest, 'edge')} alike. No 3-term DNF fits these ${ex.length} examples, so the check answers NO, always rightly.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.1e ── */
const N14 = 14;
export function liftViz(v) {
  const mode = v.select('show', [{ value: 'lift', label: 'lift and eliminate' }, { value: 'test', label: 'an honest test' }, { value: 'price', label: 'price in examples and time' }], 'lift');
  const mm = v.slider('training examples m', 0, 1000, 100, { int: true }), nn = v.slider('variables n', 6, 16, 8, { int: true });
  let seed = 1; const again = v.button('new sample', () => { seed = (seed % 9999) + 1; }); seedState(v, 'lift sample', () => seed, (x) => { seed = x; });
  const eps = v.slider('accuracy ε', 0.01, 0.3, 0.1, { step: 0.01, decimals: 2 }), delta = v.slider('confidence δ', 0.001, 0.2, 0.05, { log: true, sig: 2, fmt: (x) => String(Number(x.toPrecision(2))) });
  const C = v.stage({ title: 'The 3304 clauses: one cell each (n = 14)', x: [0, 1], y: [0, 1], axes: false, height: 340, minWidth: 285, weight: 1.3 });
  const E = panel(v, 'Error on test points not seen in training', { x: [1, 1000], y: [0, 0.6], xlog: true, height: 340, xlabel: 'training examples m', ylabel: 'share wrong' });
  const Q = v.stage({ title: 'The cube {0,1}ⁿ, one pixel per point', x: [0, 1], y: [0, 1], axes: false, height: 330, minWidth: 285, equal: true });
  const F = panel(v, 'Two ways to score the same learner', { x: [1, 1000], y: [0, 0.6], xlog: true, height: 330, xlabel: 'training examples m', ylabel: 'share wrong' });
  const P = panel(v, 'Examples: upper bounds', { x: [5, 20], y: [10, 1e8], ylog: true, xlabel: 'variables n', ylabel: 'examples m', xticks: [5, 10, 15, 20] });
  const Z = panel(v, 'Time: basic steps at the bound', { x: [5, 20], y: [1e2, 1e33], ylog: true, xlabel: 'variables n', ylabel: 'steps' });
  const run = memo((n, s) => M.lifted(n, s)), blueLeft = (n, m, L) => { for (let i = 0; i < 2 ** n; i++) if (M.target(i) && L.seenAt(i) > m) return true; return false; }; const legend = legends(v); let read = '';
  const meas = []; let timer = null; v.onCleanup(() => clearTimeout(timer)); const MEAS = [10, 12, 14, 16];
  const stopAt = (L) => { let k = L.mMax; while (k > 0 && !(L.unseen[k - 1] > 0)) k--; return k; };
  const grow = () => { timer = null; if (meas.length < MEAS.length) { const n = MEAS[meas.length], L = M.lifted(n, 1, 2000, 1000); meas.push([n, stopAt(L)]); v.invalidate(); if (meas.length < MEAS.length) timer = setTimeout(grow, 0); } };
  const curve = (s, arr, mMax, color, o = {}) => { const pts = []; for (let m = 1; m <= mMax; m = Math.max(m + 1, Math.round(m * 1.04))) pts.push(Number.isFinite(arr[m]) ? [m, arr[m]] : null); s.path(pts, { color, width: 3, ...o }); };
  v.render(() => {
    const md = mode.value; vis([mm, again], md !== 'price'); vis([nn], md === 'test'); vis([eps, delta], md === 'price'); [C, E].forEach((s) => show(s, md === 'lift')); [Q, F].forEach((s) => show(s, md === 'test')); [P, Z].forEach((s) => show(s, md === 'price'));
    const m = mm.value;
    if (md === 'lift') {
      const L = run(`14|${seed}`, N14, seed), N = L.N, cols = Math.ceil(Math.sqrt(N * (C.width / C.height || 1.4))), rws = Math.ceil(N / cols), ctx = C.ctx, x0 = C.X(0), y0 = C.Y(1), cw = (C.X(1) - C.X(0)) / cols, ch = (C.Y(0) - C.Y(1)) / rws;
      legend([L.kept[m] > L.list.filter(M.implied).length && ['blue', 'clause kept', { area: true }], L.kept[m] < N && ['faint', 'clause deleted by a positive example', { area: true }], ['green', 'clause the target implies: never deleted, kept', { area: true }], ['purple', 'error on unseen test points'], m >= 1 && ['gold', 'your m', { dot: true }]]);
      const cc = { blue: v.color('blue', 0.85), faint: v.color('faint', 0.9), green: v.color('green', 1) };
      L.list.forEach((c, i) => { const imp = M.implied(c), kept = L.clauseDel[i] > m; ctx.fillStyle = imp ? cc.green : kept ? cc.blue : cc.faint; const gx = i % cols, gy = Math.floor(i / cols), pad = cw > 4 ? 0.6 : 0.2; ctx.fillRect(x0 + gx * cw + pad, y0 + gy * ch + pad, Math.max(1, cw - 2 * pad), Math.max(1, ch - 2 * pad)); });
      L.list.forEach((c, i) => { if (!M.implied(c)) return; const gx = i % cols, gy = Math.floor(i / cols); ctx.strokeStyle = cc.green; ctx.lineWidth = 2; ctx.strokeRect(x0 + gx * cw - 2, y0 + gy * ch - 2, cw + 4, ch + 4); });
      curve(E, L.unseen, 1000, 'purple'); E.vline(Math.max(1, m), { color: 'muted', dash: true }); if (m >= 1 && Number.isFinite(L.unseen[m])) E.dot(m, L.unseen[m], { color: 'gold', r: 6 });
      const imp = L.list.filter(M.implied).length;
      read = `m = ${m}, ${many(L.pos[m], 'positive')}: **${whole(L.kept[m])} of ${whole(N)} clauses kept** (${imp} implied by the target). ${m ? `Error on ${whole(L.nUnseen[m])} unseen points: **${fixed(L.unseen[m])}**, ${L.fp[m] ? 'some' : 'no'} false positives.` : 'Nothing learned yet: the 3-CNF says no everywhere.'}\nWork: ${whole(L.pos[m])} × ${whole(N)} = ${whole(L.cost(m))} clause evaluations.`;
    } else if (md === 'test') {
      const n = nn.value, L = run(`${n}|${seed}`, n, seed), side = 2 ** Math.ceil(n / 2), other = 2 ** Math.floor(n / 2);
      legend([L.covered(m) > 0 && ['gold', 'points seen in training', { area: true }], blueLeft(n, m, L) && ['blue', 'target says 1 (unseen points)', { area: true }], ['purple', 'error on unseen test points'], ['orange', 'error on all test points, seen ones too', { dash: true }]]);
      const g = v.rgb('gold'), b = v.rgb('blue'), pn = v.rgb('panel'), cG = [g[0], g[1], g[2]], cB = [0, 1, 2].map((k) => Math.round(0.45 * b[k] + 0.55 * pn[k])); Q.setView([0, side], [0, other]); Q.setTitle(`All ${whole(2 ** n)} inputs x of {0,1}ⁿ (n = ${n}): one square each, ${side} × ${other}`);
      Q.raster((x, y) => { const i = Math.floor(y) * side + Math.floor(x); if (i < 0 || i >= 2 ** n) return null; const s = L.seenAt(i) <= m, t = M.target(i); return s ? cG : t ? cB : null; }, { res: 1, key: `${n}|${seed}|${m}` });
      if (side <= 32) { for (let i = 1; i < side; i++) Q.vline(i, { color: 'grid', width: 0.8 }); for (let i = 1; i < other; i++) Q.hline(i, { color: 'grid', width: 0.8 }); }
      curve(F, L.unseen, 1000, 'purple'); const allErr = L.overall; curve(F, allErr, 1000, 'orange', { dash: [7, 4] }); F.vline(Math.max(1, m), { color: 'muted', dash: true });
      read = `n = ${n}: ${whole(2 ** n)} points; the ${many(m, 'example')} ${m === 1 ? 'covers' : 'cover'} ${fixed(L.covered(m) / 2 ** n)} of them. ${whole(L.nTest - L.nUnseen[m])} of the ${whole(L.nTest)} test points were seen.\nError on all test points ${fixed(allErr[m])}, on unseen ones ${Number.isFinite(L.unseen[m]) ? fixed(L.unseen[m]) : 'none left'}.`;
    } else {
      if (meas.length < MEAS.length && !timer) timer = setTimeout(grow, 0);
      const e = eps.value, d = delta.value, ns = Array.from({ length: 16 }, (_, i) => i + 5), b = (n) => M.bounds(n, e, d);
      legend([['blue', 'proper: 3-term DNF, ln|H| = 3n ln 3'], ['orange', 'improper: conjunctions of clauses, ln|H| = N ln 2'], ['muted', 'the book’s printed n³ ln(1/δ)/ε', { dash: true }], meas.length && ['purple', 'one run on uniform points: examples until no unseen test point is wrong', { dot: true }], ['green', 'improper learner: m × N clause evaluations'], ['red', 'proper by trying every 3-term DNF: 27ⁿ formulas × m']]);
      P.path(ns.map((n) => [n, b(n).dnf]), { color: 'blue', width: 3 }); P.path(ns.map((n) => [n, b(n).lifted]), { color: 'orange', width: 3 }); P.path(ns.map((n) => [n, b(n).printed]), { color: 'muted', width: 2, dash: [7, 4] }); meas.forEach(([n, k]) => P.dot(n, Math.max(10, k), { color: 'purple', r: 5 }));
      Z.path(ns.map((n) => [n, b(n).lifted * M.clauseCount(n)]), { color: 'green', width: 3 }); Z.path(ns.map((n) => [n, 27 ** n * b(n).dnf]), { color: 'red', width: 3 });
      const q = b(14), mine = meas.find((x) => x[0] === 14);
      read = `n = 14, ε = ${fixed(e, 2)}, δ = ${Number(d.toPrecision(2))}: enough are ${whole(q.dnf)} examples for the proper class, ${whole(q.lifted)} for the improper one.${mine ? ` One run on uniform points (any ε, δ): no wrong unseen test point from m = ${mine[1]} on.` : ''}\nThe improper learner then takes ${big(q.lifted * M.clauseCount(14))} clause evaluations at most.`;
    }
  });
  v.readout(() => read);
}

/* ── 8.1f ── */
const D_BITS = M.RSA.d.toString(2).split('').reverse().map(Number), FEW = 100;
export function trapViz(v) {
  const mode = v.select('show', [{ value: 'pairs', label: 'pairs made forward' }, { value: 'learn', label: 'learners against chance' }, { value: 'toy', label: 'why the toy falls' }], 'pairs');
  const mm = v.slider('pairs made, m', 0, M.UNITS.length, 1000, { int: true, fmt: whole }), xi = v.slider('input x', 1, M.RSA.N - 1, 920, { int: true });
  let seed = 1; const again = v.button('new pairs', () => { seed = (seed % 9999) + 1; }); seedState(v, 'rsa pairs', () => seed, (x) => { seed = x; });
  const A = panel(v, 'Pairs (x, c) with c = x¹⁷ mod 2773', { x: [0, 2773], y: [0, 2773], height: 340, xlabel: 'input x', ylabel: 'ciphertext c', weight: 1.3, xticks: [0, 1000, 2000], yticks: [0, 1000, 2000] });
  const K = v.stage({ title: 'The example of Kearns and Valiant: c and its squares', x: [0, 10], y: [-14.2, 1.3], axes: false, height: 340, minWidth: 285 });
  const B = panel(v, 'Low bit of x guessed on fresh ciphertexts', { x: [0, 1.05], y: [-0.6, 3.75], height: 330, xlabel: 'share guessed right', yticks: [0], xticks: [0, 0.25, 0.5, 0.75, 1], weight: 1.5 });
  const T = panel(v, 'Work for the toy and beyond', { x: [6, 64], y: [1, 1e20], ylog: true, height: 330, xlabel: 'bits per prime', ylabel: 'multiplications or divisions', xticks: [6, 16, 32, 48, 64] });
  const U = panel(v, 'A table of the pairs seen', { x: [0, 2668], y: [0.45, 1.02], height: 330, xlabel: 'pairs made, m', ylabel: 'share of all inputs right', xticks: [0, 1000, 2000] });
  const ord = memo((s) => M.order(s)), tables = memo((o) => Array.from({ length: 116 }, (_, i) => { const k = Math.min(2668, 24 * i); return [k, M.tableScore(o, k)]; })), pred = memo((s, m) => M.predictors(ord(s, s), m)); const legend = legends(v); let read = '';
  v.render(() => {
    const md = mode.value, m = mm.value, o = ord(seed, seed); vis([xi], md === 'pairs'); vis([again], md !== 'toy'); [A, K].forEach((s) => show(s, md === 'pairs')); show(B, md === 'learn'); [T, U].forEach((s) => show(s, md === 'toy'));
    if (md === 'pairs') {
      let x = xi.value; while (M.gcd(x, M.RSA.N) !== 1) x++; const c = M.enc(x), sq = M.squares(c), f = M.power(x, M.RSA.e), g = M.power(c, M.RSA.d), odd = o.slice(0, m);
      legend([odd.some((y) => y & 1) && ['blue', 'x odd', { dot: true }], odd.some((y) => !(y & 1)) && ['orange', 'x even', { dot: true }], ['gold', 'your x', { dot: true }], ['green', 'squares the key multiplies', { area: true }]]);
      const ctx = A.ctx, cb = v.color('blue', 0.7), co = v.color('orange', 0.7); for (const y of odd) { ctx.fillStyle = y & 1 ? cb : co; ctx.fillRect(A.X(y) - 1.5, A.Y(M.enc(y)) - 1.5, 3, 3); } A.dot(x, c, { color: 'gold', r: 7 });
      K.text('c to the power', 0.3, 0.55, { baseline: 'middle', size: 12, color: 'muted' }); K.text('value mod 2773', 9.6, 0.55, { baseline: 'middle', size: 12, color: 'muted', align: 'right' });
      sq.forEach((s, k) => { const y = -k - 0.3, use = D_BITS[k] === 1; if (use) box(K, 0, y - 0.45, 10, y + 0.45, 'green', 0.3); K.text(String(2 ** k), 0.3, y, { baseline: 'middle', size: 13, color: 'ink' }); K.text(String(s), 9.6, y, { baseline: 'middle', size: 13, color: 'ink', align: 'right', weight: use ? 700 : 400 }); });
      K.text(`d = 157 = 128+16+8+4+1`, 0.3, -13.6, { baseline: 'middle', size: 12, color: 'green' });
      read = `x = ${x}: c = ${x}¹⁷ mod 2773 = **${c}** in ${f.mults} multiplications, with the public N and e only. With the key d = 157: c¹⁵⁷ mod 2773 = ${g.value} in ${g.mults} more, the product of the green squares.${x !== xi.value ? ` (${xi.value} shares a factor with 2773.)` : ''}`;
    } else if (md === 'learn') {
      /* the band: where a guesser that flips a fair coin lands (±2 standard errors); with fewer than FEW fresh inputs no band and no verdict */
      const P = pred(`${seed}|${m}`, seed, m), rows = [...P.rows], key = rows.length - 1, test = P.nT >= FEW, band = test ? 2 * Math.sqrt(0.25 / P.nT) : 0, lb = rows.map((r) => r[0]);
      legend([test && ['faint', 'a fair coin: ½ ± 2 standard errors', { area: true }], P.nT && ['blue', 'a learner from the pairs', { area: true }], P.nT && ['green', 'with the key', { area: true }], ['muted', 'one half', { dash: true }]]);
      B.setTicks(undefined, lb.map((_, i) => [key - i, ''])); if (test) box(B, 0.5 - band, -0.6, 0.5 + band, 3.75, 'faint', 0.7); B.vline(0.5, { color: 'muted', dash: true });
      rows.forEach(([name, acc], i) => { const y = key - i; if (Number.isFinite(acc)) box(B, 0, y - 0.2, acc, y + 0.2, i === key ? 'green' : 'blue', 0.75); B.text(`${name}${Number.isFinite(acc) ? `: ${fixed(acc)}` : ''}`, 0.02, y + 0.27, { baseline: 'bottom', size: 12, color: 'ink' }); });
      const learners = rows.slice(0, key).filter((r) => Number.isFinite(r[1])), up = learners.filter((r) => r[1] - 0.5 > band).length, down = learners.filter((r) => 0.5 - r[1] > band).length, bestL = learners.reduce((a, r) => (r[1] > a[1] ? r : a), ['', 0]);
      const verdict = up || down ? [up && `${up} above`, down && `${down} below`].filter(Boolean).join(' and ') + ' the band' : 'all within the band';
      read = !P.nT ? 'All 2668 inputs are in the training pairs: no fresh input is left to test on. The toy is a table.' : !test ? `${many(m, 'pair')}, only ${many(P.nT, 'fresh ciphertext')}: too few fresh inputs for a test. With the key: **${fixed(rows[key][1])}**.` : `${many(m, 'pair')}, ${many(P.nT, 'fresh ciphertext')}; a fair coin lands in 0.5 ± ${fixed(band)}. Best learner: ${fixed(bestL[1])}; ${verdict}. With the key: **${fixed(rows[key][1])}**.`;
    } else {
      const ls = Array.from({ length: 59 }, (_, i) => i + 6);
      legend([['red', 'trial division: at least 2ˡ⁻¹ divisions'], ['blue', 'encrypt with e = 17: 5 multiplications'], ['green', 'decrypt with the key: at most 2 × 2l'], ['gold', 'the toy: 6-bit primes, 46 divisions', { dot: true }], ['purple', 'table of the pairs: share of all inputs right']]);
      T.path(ls.map((l) => [l, 2 ** (l - 1)]), { color: 'red', width: 3 }); T.path(ls.map((l) => [l, 5]), { color: 'blue', width: 3 }); T.path(ls.map((l) => [l, 4 * l]), { color: 'green', width: 3 }); T.dot(6, 46, { color: 'gold', r: 6 });
      const tab = tables(seed, o), here = M.tableScore(o, m); U.path(tab, { color: 'purple', width: 3 }); U.dot(m, here, { color: 'gold', r: 6 });
      read = `Trial division finds 47 after ${M.trialSteps(M.RSA.N)} divisions; then φ = 46 × 58 = 2668 and d = 157 follow. A table of ${many(m, 'pair')} is right on ${fixed(here)} of all 2668 inputs, saying 0 on the rest.`;
    }
  });
  v.readout(() => read);
}
