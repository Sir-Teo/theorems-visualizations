// Visualizations for CPLX 7.1 to 7.4. Models: ch07a.model.shared.js.
import * as M from './ch07a.model.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const bare = (v, title, o = {}) => v.stage({ title, axes: false, height: 310, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const show = (on, ...stages) => stages.forEach((s) => { s.el.style.display = on ? '' : 'none'; });
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean));
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const whole = (x) => (x < 0 ? '−' : '') + String(Math.abs(Math.round(x))).replace(/\B(?=(\d{3})+$)/g, ',');
const num = (x) => (x < 0 ? '−' : '') + String(Math.abs(x)).replace(/^\d+/, (d) => d.replace(/\B(?=(\d{3})+$)/g, ','));
const many = (n, one, more = one + 's') => `${whole(n)} ${n === 1 ? one : more}`;
const box = (s, x0, y0, x1, y1, color, alpha = 0.75, o = {}) => s.rect(x0, y0, x1, y1, { fill: color, fillAlpha: alpha, stroke: false, ...o });
const word = (s, t, x, y, o = {}) => s.text(t, x, y, { align: 'center', baseline: 'middle', size: 12, ...o });
const bitsOf = (x, n) => Array.from({ length: n }, (_, j) => (x >> j) & 1);
const upTo = (slider, max) => { if (slider.input && slider.input.max !== String(max)) { slider.input.max = String(max); slider.value = Math.min(slider.value, max); } else if (slider.value > max) slider.value = max; };
const lin = (lo, hi) => { const d = (hi - lo) * 0.08 || 1; return [lo - (lo < 0 ? d : 0), hi + d]; };

/* ── 7.1 ── */
const LET = 'abcdefgh'.split('');
const termText = (t) => LET.flatMap((x, j) => ((t.pos >> j) & 1 ? [x] : (t.neg >> j) & 1 ? [`¬${x}`] : [])).join(' ∧ ');
export function classViz(v) {
  const mode = v.select('show', [{ value: 'typed', label: 'count a typed formula' }, { value: 'dnf', label: 'an “or” of terms' }, { value: 'path', label: 'a path with extra edges' }], 'typed');
  const src = v.input('formula', '(a|b|c)&(!a|d)&(!b|!d|e)&(c|!e|f)', { width: 400 });
  const egs = [['one model', 'a & b & c & d & e & f'], ['no model', '(a|b) & (!a|b) & (a|!b) & (!a|!b) & (c|d|e|f)'], ['exactly half', 'a ^ b ^ c ^ d ^ e ^ f ^ g ^ h']].map(([l, f]) => v.button(l, () => src.set(f)));
  let total = 64; const seen = v.slider('assignments checked', 0, 1024, 1024, { int: true, fmt: (k) => (k >= total ? 'all' : whole(k)) });
  const m = v.slider('terms m', 1, 8, 5, { int: true }), k = v.slider('literals per term', 2, 5, 3, { int: true }), which = v.slider('term outlined', 1, 8, 1, { int: true });
  let seed = 1; const again = v.button('new terms', () => { seed = (seed % 9999) + 1; });
  const chords = v.slider('extra edges', 0, 30, 0, { int: true }), step = v.slider('vertices done', 1, 18, 9, { int: true });
  let gseed = 1; const redraw = v.button('new extra edges', () => { gseed = (gseed % 9999) + 1; });
  const valid = (x) => Number.isInteger(x) && x > 0 && x < 10000; v.shareState('terms seed', { get: () => seed, validate: valid, set: (x) => { seed = x; } }); v.shareState('edges seed', { get: () => gseed, validate: valid, set: (x) => { gseed = x; } });
  const G = bare(v, '', { height: 340, weight: 1.2 }), C = panel(v, 'Models found so far', { x: [0, 64], y: [0, 10], height: 340, xlabel: 'assignments checked', ylabel: 'models' });
  const E = panel(v, 'Adding up overlapping terms', { x: [0.5, 8.5], y: [0, 300], height: 340, xlabel: 'overlaps of up to r terms corrected', ylabel: 'running total' });
  const P = bare(v, 'Clauses “not both” as edges, and the table', { x: [0.2, 22.6], height: 360, weight: 1.3 }), T = panel(v, 'Rows of the table after each vertex', { x: [0.4, 18.6], y: [0.5, 4e5], ylog: true, height: 360, xlabel: 'vertices done', ylabel: 'rows' });
  const typed = memo((s) => M.countTyped(s)); let good = typed(src.value, src.value), goodSrc = src.value; v.shareState('last good formula', { get: () => goodSrc, validate: (q) => M.countTyped(q).ok, set: (q) => { goodSrc = q; good = M.countTyped(q); } });
  const terms = memo((s, a, b) => { const t = M.randomTerms(s, 8, b).slice(0, a); return { t, ...M.dnfCount(t) }; }), graph = memo((c, s) => { const g = M.chordGraph(18, c, s); return { g, ...M.countIndependent(g) }; });
  const legend = legends(v); let read = '';
  v.render(() => {
    const md = mode.value; vis([src, ...egs, seen], md === 'typed'); vis([m, k, which, again], md === 'dnf'); vis([chords, step, redraw], md === 'path'); show(md !== 'path', G); show(md === 'typed', C); show(md === 'dnf', E); show(md === 'path', P, T);
    if (md === 'typed') {
      const F = typed(src.value, src.value); if (F.ok) { good = F; goodSrc = src.value; } const { vars, bits, running, first, count } = good, n = vars.length, N = bits.length;
      total = N; if (seen.input) seen.input.max = String(N); seen.value = seen.value; const K = Math.min(seen.value, N), cols = 2 ** Math.ceil(n / 2), rows = N / cols;
      G.setTitle(`${M.formulaText(good.ast)}: all ${N} settings of ${vars.join(', ')}, in checking order`); G.setView([0, cols], [-rows, 0]);
      const got = running[K], miss = K - got; legend([got && ['green', 'model: formula true', { area: true }], miss && ['muted', 'formula false', { area: true }], K < N && ['faint', 'not checked yet', { area: true }], first >= 0 && first < K && ['orange', 'first model: here the yes/no question is settled'], ['blue', 'models counted so far']]);
      for (let r = 0; r < N; r++) { const x = r % cols, y = -Math.floor(r / cols); if (r >= K) box(G, x + 0.06, y - 0.94, x + 0.94, y - 0.06, 'faint', 0.16); else box(G, x + 0.06, y - 0.94, x + 0.94, y - 0.06, bits[r] ? 'green' : 'muted', bits[r] ? 0.85 : 0.35); }
      C.setView([0, N * 1.03], [0, Math.max(4, count * 1.12)]); C.path(running.slice(0, K + 1).map((c, i) => [i, c]), { color: 'blue', width: 3 }); C.dot(K, got, { color: 'blue', r: 5 });
      if (first >= 0 && first < K) { G.rect(first % cols + 0.03, -Math.floor(first / cols) - 0.97, first % cols + 0.97, -Math.floor(first / cols) - 0.03, { color: 'orange', width: 3, fill: false }); C.vline(first + 1, { color: 'orange', width: 2, dash: true }); }
      const setting = first >= 0 ? `${vars.join('')} = ${first.toString(2).padStart(n, '0')}` : '';
      read = `${F.ok ? '' : `**Not a formula yet:** ${F.error}. The last good one is shown.\n`}${K < N ? `After ${whole(K)} of ${N} checks: ${many(got, 'model')} so far, the count is not known yet.` : `**${many(count, 'model')}** among ${N} settings. This number is the output.`} ${first >= 0 && first < K ? `“Is there a model?” was settled at check ${first + 1} (${setting}).` : K < N ? 'No model met yet: even the yes/no question is open.' : 'The answer to the yes/no question is no.'}`;
    } else if (md === 'dnf') {
      upTo(which, m.value); const D = terms(`${seed}|${m.value}|${k.value}`, seed, m.value, k.value), t = D.t[which.value - 1], multi = D.cover.some((c) => c > 1), un = D.cover.some((c) => !c), once = D.cover.some((c) => c === 1);
      G.setTitle('All 256 settings of a, …, h, and how many terms hold'); G.setView([0, 16], [-16, 0]);
      legend([once && ['teal', 'exactly one term holds', { area: true }], multi && ['purple', 'two or more terms hold (number shown)', { area: true }], un && ['faint', 'no term holds', { area: true }], ['gold', 'the outlined term'], ['blue', 'running total: add, subtract, add …'], ['green', 'the true count']]);
      const wide = G.X(1) - G.X(0) > 13;
      for (let x = 0; x < 256; x++) { const c = x % 16, y = -Math.floor(x / 16), n = D.cover[x]; box(G, c + 0.05, y - 0.95, c + 0.95, y - 0.05, n ? (n > 1 ? 'purple' : 'teal') : 'faint', n ? (n > 1 ? 0.85 : 0.6) : 0.16); if (n > 1 && wide) word(G, String(n), c + 0.5, y - 0.5, { color: 'panel', halo: false, weight: 700 }); if (M.inTerm(x, t)) G.rect(c + 0.05, y - 0.95, c + 0.95, y - 0.05, { color: 'gold', width: 2.2, fill: false }); }
      const mm = m.value; E.setView([0.5, mm + 0.5], lin(Math.min(0, ...D.partial), Math.max(...D.partial, D.count))); E.setTicks(D.partial.map((_, i) => i + 1), null); E.hline(D.count, { color: 'green', width: 2.5 }); E.path(D.partial.map((p, i) => [i + 1, p]), { color: 'blue', width: 2 }); D.partial.forEach((p, i) => E.dot(i + 1, p, { color: 'blue', r: 5 }));
      read = `Term ${which.value} is ${termText(t)}: make it true and you hold a model, so the yes/no question takes one look.\nThe ${mm === 1 ? 'term has' : `${mm} terms have`} ${whole(D.partial[0])} models if you just add; the true count is **${D.count}** of 256. The exact correction runs over ${many(D.intersections, 'set')} of terms.`;
    } else {
      const g = graph(`${chords.value}|${gseed}`, chords.value, gseed), s = step.value, keep = new Set(g.keep[s - 1]), forgotten = Array.from({ length: s }, (_, i) => i).some((i) => !keep.has(i));
      legend([['blue', 'edge of the path'], chords.value && ['orange', 'extra edge'], keep.size && ['gold', 'done, still remembered', { dot: true }], keep.size && ['gold', 'in a table row: 1 = in the set, 0 = not', { area: true }], forgotten && ['muted', 'done and forgotten', { dot: true }], s < 18 && ['faint', 'not reached (open)', { dot: true }], ['green', 'rows of the table', { area: true }], ['red', 'all subsets of the vertices done: 2ⁱ', { dash: true }]]);
      // Heights count lines of text: arcs, path, vertex numbers, the rows of the table, and the next step.
      const arcs = chords.value ? 3.9 : 0.6, table = g.tables[s - 1], shown = table.length > 7 ? table.slice(0, 6) : table, high = table.length > 7 ? 1 : Math.min(1.6, 7 / table.length), foot = -1.7 - (table.length > 7 ? 7 : shown.length * high) - 0.9, spare = Math.max(0, 8 + foot - arcs) / 2, end = s < 18 ? s + 0.5 : 18.5;
      P.setView([0.2, 22.6], [foot - spare, arcs + spare]);
      for (const [i, j] of g.g.path) P.line(i + 1, 0, j + 1, 0, { color: 'blue', width: 3 });
      for (const [i, j] of g.g.chords) { const c = (i + j) / 2 + 1, r = (j - i) / 2; P.curve((a) => [c + r * Math.cos(a), 0.42 * r * Math.sin(a)], 0, Math.PI, { color: 'orange', width: 1.8 }); }
      if (s < 18) P.line(end, -1.4, end, arcs, { color: 'muted', dash: true });
      word(P, 'models', 20.7, -1.1, { color: 'muted' });
      shown.forEach(([set, w], i) => { const y = -1.7 - i * high, mid = y - high / 2; box(P, 0.4, y - high * 0.93, 22.5, y - high * 0.07, 'green', 0.2); keep.forEach((q) => { const on = (set >> q) & 1; box(P, q + 0.58, y - high * 0.86, q + 1.42, y - high * 0.14, 'gold', on ? 0.9 : 0.16); word(P, String(on), q + 1, mid, { halo: false, weight: 700, color: on ? 'panel' : 'ink' }); }); word(P, whole(w), 20.7, mid, { size: 13, weight: 700, halo: false }); });
      if (table.length > 7) word(P, `… and ${whole(table.length - 6)} more rows`, 11, -1.7 - 6.5, { color: 'muted' });
      if (!keep.size) word(P, 'nothing left to remember', 9.5, -1.7 - high / 2, { halo: false });
      word(P, s < 18 ? `vertex ${s + 1}: ${whole(g.prefix[s - 1])} left out + ${whole(g.prefix[s] - g.prefix[s - 1])} put in = ${whole(g.prefix[s])}` : `all vertices done: ${whole(g.count)} models`, 11, foot + 0.4, { size: 13 });
      for (let i = 0; i < 18; i++) P.dot(i + 1, 0, { color: i >= s ? 'faint' : keep.has(i) ? 'gold' : 'muted', r: 6.5, hollow: i >= s, width: 2 }); [1, 5, 9, 13, 17].forEach((i) => word(P, String(i), i, -1.1, { color: 'muted' }));
      g.rows.forEach((r, i) => box(T, i + 0.62, 0.5, i + 1.38, r, 'green', i < s ? 0.85 : 0.3)); T.path(g.rows.map((_, i) => [i + 1, 2 ** (i + 1)]), { color: 'red', width: 2, dash: true });
      read = `First ${many(s, 'vertex', 'vertices')}: **${many(g.prefix[s - 1], 'model')}**, held in ${many(g.rows[s - 1], 'table row')}${keep.size ? `, one per choice on the ${many(keep.size, 'remembered vertex', 'remembered vertices')} that no edge forbids` : ''}.\nAll 18: ${whole(g.count)} models from ${whole(g.work)} rows in total, instead of ${whole(2 ** 18)} subsets.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.2 ── */
const LETTER = (l, k) => `${l < 0 ? '¬' : ''}${Math.abs(l) <= k ? `x${'₁₂₃₄₅₆₇'[Math.abs(l) - 1]}` : `z${'₁₂₃₄'[Math.abs(l) - k - 1]}`}`;
export function pathsViz(v) {
  const mode = v.select('show', [{ value: 'match', label: 'paths ↔ assignments' }, { value: 'split', label: 'splitting long clauses' }], 'match');
  const mach = v.select('machine', Object.entries(M.NTMS).map(([value, m]) => ({ value, label: m.name })), 'one'), inp = v.slider('input word', 0, 31, 22, { int: true, fmt: (x) => x.toString(2).padStart(5, '0') });
  const tidy = v.toggle('set idle choice bits to 0', true), sel = v.slider('assignment', 1, 62, 1, { int: true });
  const kind = v.select('replacement', [{ value: 'chain', label: 'textbook split' }, { value: 'exact', label: 'count-keeping split' }, { value: 'pad', label: 'fill a 2-literal clause' }], 'chain');
  const k = v.slider('literals k in the clause', 4, 7, 4, { int: true });
  let kk = 4, nz = 1; const x = v.slider('setting of the x', 0, 127, 1, { int: true, fmt: (q) => bitsOf(q, kk).join('') }), z = v.slider('setting of the z', 0, 15, 0, { int: true, fmt: (q) => bitsOf(q, nz).join('') });
  const W = bare(v, '', { height: 400, weight: 1.7 }), U = bare(v, '', { height: 400, weight: 1 });
  const X = bare(v, '', { height: 440, weight: 1 }), Y = bare(v, '', { height: 440, weight: 1.1 }), H = panel(v, 'Partners per model', { x: [-0.6, 4.6], y: [0, 10], height: 440, xlabel: 'settings of z that fit', ylabel: 'settings of x' });
  X.onClick((a, b) => { const cols = 2 ** Math.floor(kk / 2), r = Math.floor(-b), c = Math.floor(a); if (c >= 0 && c < cols && r >= 0 && r * cols + c < 2 ** kk) x.set(r * cols + c); });
  const run = memo((id, w, t) => M.matching(id, w, t)), ext = memo((a, b) => { const S = M.split(a, b); return { S, ...M.extensions(S) }; });
  const legend = legends(v); let read = '';
  v.render(() => {
    const md = mode.value; vis([mach, inp, tidy], md === 'match'); vis([kind, x, z], md === 'split'); vis([k], md === 'split' && kind.value !== 'pad'); show(md === 'match', W, U); show(md === 'split', X, Y, H);
    if (md === 'match') {
      const input = inp.value.toString(2).padStart(5, '0'), R = run(`${mach.value}|${input}|${tidy.value}`, mach.value, input, tidy.value), T = R.T, N = R.sols.length, Np = R.paths.length;
      vis([sel], N > 0); if (N) upTo(sel, N); const s = N ? sel.value - 1 : -1, chosen = N ? R.match[s] : 0, path = R.paths[chosen];
      const x1 = T + 1.3, dx = 0.76, py = (i) => 1 - (i + 0.5) / Np, sy = (i) => 1 - (i + 0.5) / N, h = N ? Math.min(0.42 / N, 0.036) : 0.036, idle = R.sols.some((q, i) => q.choices.some((c, t) => c && R.paths[R.match[i]].choices[t] === null)), used = R.sols.some((q, i) => q.choices.some((c, t) => c && R.paths[R.match[i]].choices[t] !== null));
      W.setTitle(`${many(Np, 'path')} of the machine, ${many(N, 'satisfying assignment')}`); W.setView([-0.2, x1 + T * dx + 0.15], [-0.03, 1.09]);
      legend([R.accepting && ['green', 'accepting path'], R.accepting < Np && ['red', 'rejecting path'], N && ['blue', 'the chosen assignment and its path'], used && ['teal', 'choice bit 1', { area: true }], idle && ['orange', 'choice bit 1 where the machine has no choice', { area: true }], ['gold', 'reading head', { area: true }]]);
      const ys = new Map(), digits = W.X(dx) - W.X(0) >= 14 && W.Y(0) - W.Y(2 * h) >= 14; R.paths.forEach((p, i) => { let key = ''; for (let t = 0; t <= T; t++) { const a = ys.get(key) ?? { s: 0, n: 0 }; a.s += py(i); a.n++; ys.set(key, a); key += String(p.choices[t] ?? '-'); } });
      const line = (p, o) => { let key = ''; const pts = []; for (let t = 0; t <= T; t++) { const a = ys.get(key); pts.push([t, a.s / a.n]); key += String(p.choices[t] ?? '-'); } W.path(pts, o); };
      R.paths.forEach((p) => { if (!p.accept) line(p, { color: 'red', width: 1.3, alpha: 0.7 }); }); R.paths.forEach((p) => { if (p.accept) line(p, { color: 'green', width: 2.2 }); });
      R.paths.forEach((p, i) => W.dot(T, py(i), { color: p.accept ? 'green' : 'red', r: Np > 20 ? 3 : 4.5 }));
      R.match.forEach((p, i) => { if (i !== s) W.line(T, py(p), x1 - 0.15, sy(i), { color: 'green', width: 1.2, alpha: 0.55 }); });
      if (N) { line(path, { color: 'blue', width: 4 }); W.line(T, py(chosen), x1 - 0.15, sy(s), { color: 'blue', width: 4 }); W.dot(T, py(chosen), { color: 'blue', r: 5.5 }); }
      R.sols.forEach((q, i) => { const p = R.paths[R.match[i]]; q.choices.forEach((c, t) => box(W, x1 + t * dx, sy(i) - h, x1 + (t + 0.88) * dx, sy(i) + h, c ? (p.choices[t] === null ? 'orange' : 'teal') : 'faint', c ? 0.95 : 0.35)); if (digits) q.choices.forEach((c, t) => word(W, String(c), x1 + (t + 0.44) * dx, sy(i), { size: 13, weight: 700, halo: false, color: c ? 'panel' : 'ink' })); if (i === s) W.rect(x1 - 0.08, sy(i) - h * 1.35, x1 + T * dx, sy(i) + h * 1.35, { color: 'blue', width: 2, fill: false }); });
      word(W, 'steps of the machine →', -0.05, 1.05, { align: 'left', size: 13.5, color: 'muted' }); word(W, 'choice bits', x1 + (T * dx) / 2, 1.05, { size: 13.5, color: 'muted' }); if (!N) word(W, 'none', x1 + (T * dx) / 2, 0.5, { size: 13.5, color: 'muted' });
      U.setTitle(N ? `Assignment ${s + 1}, read as a run` : 'A rejected run (path 1)'); const rows = N ? R.sols[s].rows : path.rows; U.setView([-1.1, R.L + 1.9], [-T - 1.1, 0.9]);
      [['time', -0.6], ['tape', R.L / 2], ['state', R.L + 0.9]].forEach(([q, x]) => word(U, q, x, 0.4, { size: 13.5, color: 'muted' }));
      rows.forEach((r, t) => { word(U, String(t), -0.6, -t - 0.5, { size: 13.5, color: 'muted' }); r.tape.forEach((c, i) => { box(U, i + 0.04, -t - 0.95, i + 0.96, -t - 0.05, i === r.head ? 'gold' : 'faint', i === r.head ? 0.55 : 0.18); word(U, c === '_' ? '␣' : c, i + 0.5, -t - 0.5, { size: 14, weight: c === 'X' ? 700 : 500, halo: false }); }); word(U, r.state, R.L + 0.9, -t - 0.5, { size: 14, weight: 700, color: r.state === 'yes' ? 'green' : r.state === 'no' ? 'red' : 'ink' }); });
      read = `**${many(R.accepting, 'accepting path')}** of ${Np}; **${many(N, 'satisfying assignment')}** of a formula with ${whole(R.vars)} letters and ${whole(R.clauses)} clauses.\n${!N ? 'No accepting path, and the formula is unsatisfiable: 0 = 0.' : N === R.accepting ? 'One to one: each assignment is the run of exactly one accepting path.' : `Satisfiability is still right, the count is wrong: path ${chosen + 1} alone has ${R.match.filter((q) => q === chosen).length} assignments, one per setting of its idle bits.`}`;
    } else {
      vis([sel], false); const pad = kind.value === 'pad'; kk = pad ? 2 : k.value; nz = pad ? 1 : kk - 3; const E = ext(`${kind.value}|${kk}`, kind.value, kk); upTo(x, 2 ** kk - 1); upTo(z, 2 ** nz - 1); x.value = x.value; z.value = z.value;
      const cols = 2 ** Math.floor(kk / 2), rows = 2 ** kk / cols, a = x.value, y = z.value, fits = E.list[a], lit = (l) => ((((l > 0 ? l : -l) <= kk ? a >> (Math.abs(l) - 1) : y >> (Math.abs(l) - kk - 1)) & 1) === (l > 0 ? 1 : 0)), fails = E.S.clauses.filter((c) => !c.some(lit)).length, counts = E.list.map((l) => l.length), nice = counts.every((c, i) => c === (i ? counts[1] : 0));
      X.setTitle(`Settings of ${pad ? 'x₁, x₂' : `x₁, …, x${'₁₂₃₄₅₆₇'[kk - 1]}`}: how many z fit?`); X.setView([0, cols], [-rows, 0]);
      legend([counts.includes(1) && ['green', 'one setting of z fits', { area: true }], counts.some((c) => c > 1) && ['orange', 'several settings of z fit', { area: true }], ['muted', 'none fits: the clause is false', { area: true }], ['gold', 'the chosen settings of the x and of the z'], ['blue', 'true literal', { area: true }], fails > 0 && ['red', 'short clause that fails', { area: true }]]);
      counts.forEach((c, i) => { const u = i % cols, w = -Math.floor(i / cols); box(X, u + 0.04, w - 0.96, u + 0.96, w - 0.04, c ? (c > 1 ? 'orange' : 'green') : 'muted', c ? 0.8 : 0.35); word(X, String(c), u + 0.5, w - 0.5, { size: 13, weight: 700, halo: false, color: c ? 'panel' : 'ink' }); }); X.rect(a % cols + 0.03, -Math.floor(a / cols) - 0.97, a % cols + 0.97, -Math.floor(a / cols) - 0.03, { color: 'gold', width: 4, fill: false });
      const cl = E.S.clauses, Nz = 2 ** nz, zs = nz === 1 ? 'z₁' : `z₁, …, z${'₁₂₃₄'[nz - 1]}`; Y.setTitle('The clause and its replacement, under this setting'); Y.setView([0, 3.5], [-cl.length - 4.4, 0]);
      const bar = (c, top, short) => { const ok = c.some(lit), wide = 3 / c.length; if (short && !ok) box(Y, 0, top - 0.96, 3.5, top - 0.04, 'red', 0.3); c.forEach((l, j) => { const on = lit(l), at = 0.08 + j * wide; box(Y, at, top - 0.86, at + wide - 0.1, top - 0.14, on ? 'blue' : 'faint', on ? 0.85 : 0.25); word(Y, LETTER(l, kk), at + wide / 2 - 0.05, top - 0.5, { size: 13, halo: false, weight: 600, color: on ? 'panel' : 'ink' }); if (j) word(Y, '∨', at - 0.05, top - 0.5, { color: 'muted' }); }); word(Y, ok ? '✓' : '✗', 3.25, top - 0.5, { size: 14, weight: 700, color: ok || !short ? 'ink' : 'red' }); }, head = (t, top) => word(Y, t, 0.08, top - 0.45, { align: 'left', size: 13, color: 'muted' });
      head('the clause', 0); bar(E.S.clause, -0.8, false); head('is replaced by', -1.8); cl.forEach((c, i) => bar(c, -2.6 - i, true));
      const low = -2.6 - cl.length, wz = 3.34 / Nz; head(`settings of ${zs} that fit (✓)`, low); for (let q = 0; q < Nz; q++) { const ok = fits.includes(q), at = 0.08 + q * wz; box(Y, at, low - 1.7, at + wz * 0.92, low - 0.9, ok ? (fits.length > 1 ? 'orange' : 'green') : 'muted', ok ? 0.8 : 0.35); word(Y, `${wz * (Y.X(1) - Y.X(0)) > 46 ? `${bitsOf(q, nz).join('')} ` : ''}${ok ? '✓' : '✗'}`, at + wz * 0.46, low - 1.3, { size: 13, weight: 700, halo: false, color: ok ? 'panel' : 'ink' }); if (q === y) Y.rect(at - 0.01, low - 1.72, at + wz * 0.92 + 0.01, low - 0.88, { color: 'gold', width: 3.5, fill: false }); }
      const top = Math.max(...counts), hist = Array.from({ length: top + 1 }, (_, c) => counts.filter((q) => q === c).length); H.setView([-0.6, Math.max(4, top) + 0.6], [0, Math.max(...hist) * 1.12]); H.setTicks(top > 8 ? [0, 4, 8, 12, 16] : Array.from({ length: Math.max(4, top) + 1 }, (_, i) => i), null); hist.forEach((c, i) => { if (c) box(H, i - 0.38, 0, i + 0.38, c, i ? (i > 1 ? 'orange' : 'green') : 'muted', i ? 0.8 : 0.45); });
      read = `The clause has **${E.models} models**; its replacement has **${E.total}**. ${nice ? (counts[1] === 1 ? 'Every model has one partner: the count is kept.' : `Every model has ${counts[1]} partners: divide the count by ${counts[1]}.`) : `Partners per model run from 1 to ${top}, so no division repairs the count.`}\nHere x = ${bitsOf(a, kk).join('')}: ${fits.length ? `${many(fits.length, 'setting')} of z ${fits.length === 1 ? 'fits' : 'fit'} (${fits.slice(0, 4).map((q) => bitsOf(q, nz).join('')).join(', ')}${fits.length > 4 ? ', …' : ''})` : 'no setting of z fits'}; yours, ${bitsOf(y, nz).join('')}, ${fails ? `breaks ${many(fails, 'short clause')}` : 'fits'}.`;
    }
  });
  v.readout(() => read);
}

/* ── helpers for matrices with an editable entry (7.3, 7.4) ── */
function editor(v, A, key, size, lo, hi) {
  const row = v.slider('row', 1, size, 1, { int: true }), col = v.slider('column', 1, size, 2, { int: true }), val = v.slider('entry', lo, hi, A[0][1], { int: true, fmt: (x) => (x < 0 ? `−${-x}` : String(x)), onChange: (x) => { A[row.value - 1][col.value - 1] = x; } });
  v.shareState(key, { get: () => A.map((r) => r.slice()), validate: (d) => Array.isArray(d) && d.length === A.length && d.every((r) => Array.isArray(r) && r.length === A.length && r.every((x) => Number.isInteger(x) && x >= lo && x <= hi)), set: (d) => d.forEach((r, i) => r.forEach((x, j) => { A[i][j] = x; })) });
  return { row, col, val, all: [row, col, val], sync: (n) => { upTo(row, n); upTo(col, n); val.value = A[row.value - 1][col.value - 1]; } };
}
/** Matrix as a grid. o.on(i, j) = colour of a marked cell, o.sel = [i, j], o.gone = { rows, cols }, o.numbers. */
function grid(s, A, o = {}) {
  const n = A.length, m = A[0].length, head = o.head ? 0.8 : 0.1; s.setView([-head, m + 0.1], [-n - 0.1, head]); const cell = Math.min(s.X(1) - s.X(0), s.Y(0) - s.Y(1)), say = o.numbers !== false && cell >= 14;
  A.forEach((r, i) => r.forEach((x, j) => { const gone = o.gone && (o.gone.rows.has(i) || o.gone.cols.has(j)), c = o.on?.(i, j) ?? (o.signs && x ? (x > 0 ? 'teal' : 'orange') : null); box(s, j + 0.04, -i - 0.96, j + 0.96, -i - 0.04, c ?? 'faint', gone ? 0.06 : c ? (o.strong ?? 0.75) : 0.16); if (say && !gone && (x || !o.sparse)) word(s, num(x), j + 0.5, -i - 0.5, { size: cell > 34 ? 16 : 12.5, weight: 600, halo: false, color: c ? 'panel' : 'ink' }); }));
  if (o.head) for (let i = 0; i < n; i++) { word(s, String(i + 1), -0.4, -i - 0.5, { color: 'muted' }); word(s, String(i + 1), i + 0.5, 0.4, { color: 'muted' }); }
  if (o.sel) s.rect(o.sel[1] + 0.03, -o.sel[0] - 0.97, o.sel[1] + 0.97, -o.sel[0] - 0.03, { color: 'gold', width: 3, fill: false });
}

/* ── 7.3 ── */
const SETS = [0, 1, 2, 4, 3, 5, 6, 7], setName = (a) => (a ? `{${[1, 2, 3].filter((i) => (a >> (i - 1)) & 1).join(', ')}}` : 'none'), short = (a) => (a ? [1, 2, 3].filter((i) => (a >> (i - 1)) & 1).join('') : '–');
export function gadgetViz(v) {
  const mode = v.select('show', [{ value: 'covers', label: 'cycle covers' }, { value: 'gadget', label: 'the clause gadget' }, { value: 'formula', label: 'a whole formula' }], 'formula');
  const A = [[0, 1, 0, 1], [2, 1, 1, 0], [1, 0, -1, 1], [1, 0, 2, 1]], ed = editor(v, A, 'matrix', 4, -3, 3), pick = v.slider('cover', 1, 24, 1, { int: true });
  const a = v.slider('inputs used from outside', 0, 7, 1, { int: true, fmt: (i) => setName(SETS[i]) }), b = v.slider('outputs used', 0, 7, 1, { int: true, fmt: (i) => setName(SETS[i]) }), signs = v.toggle('make every entry positive', false);
  let nv = 3; const src = v.input('clauses', '1 2 -3, -1 2 3', { width: 190 }), egs = [['one clause', '1 2 3'], ['two clauses', '1 2 -3, -1 2 3'], ['one model', '1 2, -1 2, 1 -2'], ['no model', '1, -1']].map(([l, f]) => v.button(l, () => src.set(f))), who = v.slider('assignment', 0, 7, 1, { int: true, fmt: (q) => bitsOf(q, nv).join('') });
  const Gr = bare(v, 'The weighted graph', { x: [-1.75, 1.75], y: [-1.75, 1.75], equal: true }), Mx = bare(v, 'Its matrix'), Bc = panel(v, 'Weight of every cycle cover', { x: [0.4, 6.6], y: [-5, 5], xlabel: 'cover', ylabel: 'weight' });
  const Pt = bare(v, 'Permanent of the rest, for each pattern', { height: 340 }), Gm = bare(v, 'The 7 × 7 component', { height: 340 }), Gb = panel(v, 'Why: covers of the rest', { x: [0.3, 3.7], y: [-70, 70], height: 340, ylabel: 'sum of weights', xticks: [[1, 'plus'], [2, 'minus'], [3, 'total']], minWidth: 240, weight: 0.8 });
  const Su = bare(v, 'Each variable picks one of two lines', { height: 360, weight: 1.5 }), Sb = panel(v, 'Sum of cover weights, per assignment', { x: [-0.6, 7.6], y: [0, 150], height: 360, ylabel: 'sum', xlabel: 'assignment (x₁x₂x₃)' }), Sm = bare(v, '', { height: 360, minWidth: 285, weight: 1.1 });
  Pt.onClick((x, y) => { const i = Math.floor(-y), j = Math.floor(x); if (i >= 0 && i < 8 && j >= 0 && j < 8) { a.set(i); b.set(j); } }); Mx.onClick((x, y) => { const i = Math.floor(-y), j = Math.floor(x); if (i >= 0 && i < 4 && j >= 0 && j < 4) { ed.row.set(i + 1); ed.col.set(j + 1); } });
  const sums = memo((n, cl) => M.formulaSums(n, cl)), parsed = memo((s) => M.parseClauses(s)), tables = memo((G) => SETS.map((p) => SETS.map((q) => M.patternValue(p, q, G)))); let good = parsed(src.value, src.value), goodSrc = src.value; v.shareState('last good clauses', { get: () => goodSrc, validate: (q) => M.parseClauses(q).ok, set: (q) => { goodSrc = q; good = M.parseClauses(q); } });
  const legend = legends(v); let read = '';
  const pos = Array.from({ length: 4 }, (_, i) => [1.05 * Math.cos(Math.PI * (0.75 - i / 2)), 1.05 * Math.sin(Math.PI * (0.75 - i / 2))]);
  const edge = (i, j, w, on) => {
    const st = { color: on ? 'blue' : 'muted', width: on ? 4 : 1.6 }, lab = (x, y) => { word(Gr, num(w), x, y, { size: 13, weight: 700, color: on ? 'blue' : 'ink' }); };
    const [x0, y0] = pos[i], [x1, y1] = pos[j]; if (i === j) { const c = [x0 * 1.33, y0 * 1.33], r = 0.27; Gr.circle(c[0], c[1], r, { ...st, fill: false }); lab(x0 * 1.33, y0 * 1.33); return; }
    const L = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / L, (y1 - y0) / L], nrm = [-u[1], u[0]], bend = 0.16, p = (t) => [x0 + (x1 - x0) * t + nrm[0] * bend * 4 * t * (1 - t), y0 + (y1 - y0) * t + nrm[1] * bend * 4 * t * (1 - t)], t1 = 1 - 0.2 / L, t0 = 0.17 / L;
    Gr.curve(p, t0, t1 - 0.1, st); const e = p(t1), f = p(t1 - 0.16); Gr.arrow(f[0], f[1], e[0], e[1], { ...st, head: on ? 11 : 8 }); const q = p(0.36); lab(q[0] + nrm[0] * 0.1, q[1] + nrm[1] * 0.1);
  };
  v.render(() => {
    const md = mode.value; vis([...ed.all, pick], md === 'covers'); vis([a, b, signs], md === 'gadget'); vis([src, ...egs, who], md === 'formula'); show(md === 'covers', Gr, Mx, Bc); show(md === 'gadget', Pt, Gm, Gb); show(md === 'formula', Su, Sb, Sm);
    if (md === 'covers') {
      ed.sync(4); const cs = M.covers(A), N = cs.length; vis([pick], N > 0); if (N) upTo(pick, N); const c = N ? cs[pick.value - 1] : null, sum = cs.reduce((s, q) => s + q.w, 0);
      legend([c && ['blue', 'the chosen cover, and its bar'], A.flat().filter(Boolean).length > (c ? 4 : 0) && ['muted', 'other edges'], cs.some((q, i) => q.w > 0 && i !== pick.value - 1) && ['teal', 'cover of positive weight', { area: true }], cs.some((q, i) => q.w < 0 && i !== pick.value - 1) && ['orange', 'cover of negative weight', { area: true }], ['gold', 'the entry you edit']]);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (A[i][j] && !(c && c.p[i] === j)) edge(i, j, A[i][j], false); if (c) c.p.forEach((j, i) => edge(i, j, A[i][j], true));
      pos.forEach(([x, y], i) => { Gr.dot(x, y, { color: 'ink', r: 12 }); word(Gr, String(i + 1), x, y, { color: 'panel', weight: 700, halo: false, size: 13 }); });
      grid(Mx, A, { head: true, on: (i, j) => (c && c.p[i] === j ? 'blue' : null), sel: [ed.row.value - 1, ed.col.value - 1] });
      const ws = cs.map((q) => q.w); Bc.setView([0.4, Math.max(N, 4) + 0.6], lin(Math.min(0, ...ws), Math.max(1, ...ws))); Bc.setTicks(Array.from({ length: Math.max(N, 4) }, (_, i) => i + 1).filter((i) => N <= 9 || i % 4 === 0), null); cs.forEach((q, i) => box(Bc, i + 0.62, 0, i + 1.38, q.w, i === pick.value - 1 ? 'blue' : q.w > 0 ? 'teal' : 'orange', 0.85)); Bc.hline(0, { color: 'ink', width: 1 });
      read = c ? `Cover ${pick.value}: ${M.cycles(c.p).map((q) => (q.length === 1 ? `loop at ${q[0] + 1}` : [...q, q[0]].map((i) => i + 1).join('→'))).join(', ')}. Its weight is ${c.p.map((j, i) => (A[i][j] < 0 ? `(${num(A[i][j])})` : A[i][j])).join(' · ')} = ${num(c.w)}.\n**Permanent = sum over ${N === 1 ? 'the one cover' : `all ${N} covers`} = ${num(sum)}.**` : 'No choice of edges gives every node one edge out and one edge in: there is no cycle cover, and the permanent is **0**.';
    } else if (md === 'gadget') {
      const G = signs.value ? M.unsigned : M.CLAUSE, tab = tables(signs.value, G), i = a.value, j = b.value, sa = SETS[i], sb = SETS[j], c = tab[i][j], right = (p, q) => (p === q && p ? 12 : 0), bad = tab.flat().some((q, k) => q && q.sum !== right(k >> 3, k & 7)), twelve = tab.flat().some((q) => q && q.sum === 12);
      legend([twelve && ['green', 'permanent 12', { area: true }], tab.flat().some((q) => q && !q.sum) && ['muted', 'permanent 0', { area: true }], bad && ['pink', 'any other value', { area: true }], ['gold', 'the chosen pattern'], ['teal', signs.value ? 'positive entries; covers of positive weight' : 'positive entry; covers of positive weight', { area: true }], !signs.value && ['orange', 'negative entry; covers of negative weight', { area: true }], c && ['purple', 'total', { area: true }]]);
      Pt.setView([-1.9, 8.1], [-8.1, 1.7]); tab.forEach((r, p) => r.forEach((q, t) => { if (!q) return; const col = q.sum === 12 ? 'green' : q.sum ? 'pink' : 'muted'; box(Pt, t + 0.04, -p - 0.96, t + 0.96, -p - 0.04, col, q.sum ? 0.85 : 0.3); word(Pt, String(q.sum), t + 0.5, -p - 0.5, { size: 12.5, weight: 700, halo: false, color: q.sum ? 'panel' : 'ink' }); })); Pt.rect(j + 0.02, -i - 0.98, j + 0.98, -i - 0.02, { color: 'gold', width: 3.5, fill: false });
      SETS.forEach((p, t) => { word(Pt, short(p), t + 0.5, 0.45); word(Pt, short(p), -0.5, -t - 0.5); }); word(Pt, 'outputs used', 4, 1.25, { color: 'muted' }); word(Pt, 'in', -1.4, 0.45, { color: 'muted' });
      grid(Gm, G, { signs: true, sparse: true, head: true, gone: { cols: new Set(M.IN.filter((_, t) => (sa >> t) & 1)), rows: new Set(M.OUT.filter((_, t) => (sb >> t) & 1)) } });
      const big = c ? Math.max(c.plus, -c.minus, 12) : 12; Gb.setView([0.3, 3.7], [-big * 1.4, big * 1.4]); if (c) { box(Gb, 0.65, 0, 1.35, c.plus, 'teal', 0.8); box(Gb, 1.65, 0, 2.35, c.minus, 'orange', 0.8); box(Gb, 2.65, 0, 3.35, c.sum, 'purple', 0.9); if (!c.sum) Gb.line(2.65, 0, 3.35, 0, { color: 'purple', width: 4 }); [[1, c.plus], [2, c.minus], [3, c.sum]].forEach(([x, y]) => word(Gb, num(y), x, y, { dy: y < 0 ? 11 : -11, weight: 700 })); } Gb.hline(0, { color: 'ink', width: 1 });
      read = c ? `Inputs ${setName(sa)} are entered and outputs ${setName(sb)} left from outside: ${M.IN.filter((_, t) => (sa >> t) & 1).length ? 'the entered columns and the left rows are gone' : 'the component must cover itself'}. ${many(c.n, 'cover')} of the rest: ${num(c.plus)} ${c.minus ? `− ${-c.minus} ` : ''}= **${num(c.sum)}**.\n${bad ? 'With every entry positive nothing cancels, and wrong patterns no longer give 0.' : c.sum ? 'Same set in and out: the pattern counts, with weight 12.' : sa === sb ? 'Nothing used means a false clause: weight 0.' : 'Different sets: all these covers cancel.'}` : `Inputs ${setName(sa)} and outputs ${setName(sb)}: impossible. In a cycle cover as many edges enter the component as leave it, so the two sets have equal size.`;
    } else {
      const F = parsed(src.value, src.value); if (F.ok) { good = F; goodSrc = src.value; } const { n, clauses: cl } = good, m = cl.length; nv = n; upTo(who, 2 ** n - 1); who.value = who.value; const S = sums(JSON.stringify(cl), n, cl), w = who.value, ok = M.satisfies(cl, w), sat = ok.every(Boolean), unit = 12 ** m;
      legend([['blue', 'line picked by the assignment'], ['faint', 'line not picked'], cl.some((c) => c.some((l) => ((w >> (Math.abs(l) - 1)) & 1) === (l > 0 ? 1 : 0))) && ['green', 'true clause, factor 12; its picked stops', { area: true }], !sat && ['red', 'false clause, factor 0', { area: true }], ['teal', 'positive entry of the matrix', { area: true }], ['orange', 'negative entry', { area: true }], ['ink', `outlined square: the 7 × 7 component of ${m > 1 ? 'one' : 'the'} clause`], S.count > 0 && ['purple', `assignments that add ${whole(unit)}`, { area: true }], ['gold', 'the chosen assignment', { dot: true }]]);
      const H = 2 * n; Su.setView([-1.5, m + 0.55], [-H - 0.25, 0.85]);
      cl.forEach((c, j) => { box(Su, j + 0.2, -H - 0.05, j + 0.9, 0.05, ok[j] ? 'green' : 'red', 0.16); Su.rect(j + 0.2, -H - 0.05, j + 0.9, 0.05, { color: ok[j] ? 'green' : 'red', width: 2, fill: false }); word(Su, `C${j + 1}: ×${ok[j] ? 12 : 0}`, j + 0.55, 0.45, { weight: 700, color: ok[j] ? 'green' : 'red' }); });
      for (let x = 1; x <= n; x++) for (const s of [1, -1]) { const y = -2 * (x - 1) - (s > 0 ? 0.55 : 1.45), on = ((w >> (x - 1)) & 1) === (s > 0 ? 1 : 0), st = { color: on ? 'blue' : 'faint', width: on ? 4 : 2 }, y0 = -2 * (x - 1) - 1; Su.path([[-1.2, y0], [-0.45, y], [m + 0.2, y]], st); Su.arrow(m + 0.2, y, m + 0.45, y, st); word(Su, `${s > 0 ? '' : '¬'}x${'₁₂₃'[x - 1]}`, -0.25, y, { size: 13, weight: 700, color: on ? 'blue' : 'muted', plate: true }); cl.forEach((c, j) => { const t = c.filter((l) => l === s * x).length; for (let q = 0; q < t; q++) Su.dot(j + 0.55 + (q - (t - 1) / 2) * 0.17, y, { color: on ? 'green' : 'faint', r: on ? 8 : 6 }); }); if (s < 0) { Su.dot(-1.2, y0, { color: 'ink', r: 11 }); word(Su, String(x), -1.2, y0, { color: 'panel', halo: false, weight: 700 }); } }
      const N = 2 ** n; Sb.setView([-0.6, N - 0.4], [0, unit * 1.2]); Sb.setLabels(`assignment (${n > 1 ? `x₁${n > 2 ? 'x₂x₃' : 'x₂'}` : 'x₁'})`, 'sum'); Sb.setTicks(Array.from({ length: N }, (_, q) => [q, bitsOf(q, n).join('')]), [0, [unit, whole(unit)]]); S.sums.forEach((q, i) => { if (q) box(Sb, i - 0.38, 0, i + 0.38, q, 'purple', 0.85); }); Sb.dot(w, S.sums[w] ? S.sums[w] : 0, { color: 'gold', r: 7 });
      const Z = S.M.length; Sm.setTitle(`Its ${Z} × ${Z} matrix`); grid(Sm, S.M, { signs: true, sparse: true, numbers: m < 3 }); for (let j = 0; j < m; j++) Sm.rect(n + 7 * j, -n - 7 * j - 7, n + 7 * j + 7, -n - 7 * j, { color: 'ink', width: 2, fill: false });
      read = `${F.ok ? `Covers that follow ${n > 1 ? bitsOf(w, n).map((q, i) => `x${'₁₂₃'[i]} = ${q}`).join(', ') : `x₁ = ${w}`} add up to ${ok.map((q) => (q ? 12 : 0)).join(' · ')}${m > 1 ? ` = ${whole(S.sums[w])}` : ''}.` : `**Not clauses yet:** ${F.error}. The last good formula is shown.`}\n**Permanent ${whole(S.per)} = 12${m > 1 ? `^${m}`.replace('^2', '²').replace('^3', '³') : ''} · ${S.count}**: ${many(S.count, 'model')}. The determinant of the same matrix is ${whole(S.det)}.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.4 ── */
const POW = (e) => { if (e < 6) return whole(10 ** e); let k = Math.floor(e), f = Number((10 ** (e - k)).toFixed(1)); if (f >= 10) { f = 1; k++; } return `$${f.toFixed(1)}\\times10^{${k}}$`; };
const DUR = (s) => { const u = [[1e-6, 'µs'], [1e-3, 'ms'], [1, 's'], [60, 'minutes'], [3600, 'hours'], [86400, 'days'], [31557600, 'years']]; let i = 0; while (i < u.length - 1 && s >= u[i + 1][0] * (i > 1 ? 2 : 1)) i++; const x = Number((s / u[i][0]).toPrecision(3)); return `${x >= 1000 ? whole(x) : x} ${u[i][1]}`; };
export function detViz(v) {
  const mode = v.select('show', [{ value: 'sums', label: 'one matrix, two sums' }, { value: 'work', label: 'three methods, and real times' }, { value: 'lattice', label: 'a permanent inside a determinant' }], 'sums');
  const size = v.select('rows', ['2', '3', '4'], '3'), A = [[1, 2, 1, 1], [1, 1, 3, 1], [2, 1, 1, 2], [1, 3, 1, 1]], ed = editor(v, A, 'matrix', 4, -3, 4);
  const t = v.slider('add t × row 1 to row 2', -3, 3, 0, { step: 0.25, fmt: (x) => `t = ${num(x)}` }), pick = v.slider('path', 1, 24, 1, { int: true }), nn = v.slider('matrix size n', 5, 60, 31, { int: true });
  const Mx = bare(v, 'The matrix', { height: 320, minWidth: 240, weight: 0.8 }), Bp = panel(v, 'Product along each permutation', { x: [0.4, 6.6], y: [-5, 5], height: 320, xlabel: 'permutation', ylabel: 'product' }), Ln = panel(v, 'Both sums as t changes', { x: [-3, 3], y: [-10, 10], height: 320, xlabel: 't', ylabel: 'value' });
  const Wk = panel(v, 'Multiplications, by counting', { x: [5, 62], y: [10, 1e90], ylog: true, height: 340, xlabel: 'n', ylabel: 'multiplications', yticks: [20, 40, 60, 80].map((e) => [10 ** e, `10${String(e).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`]) }), Tm = panel(v, 'Seconds on one node: dots measured, dashed curves extrapolated', { x: [5, 62], y: [1e-6, 1e12], ylog: true, height: 340, xlabel: 'n', ylabel: 'seconds' });
  const La = bare(v, '', { height: 340, weight: 1.3 }), Lm = bare(v, '', { height: 340, weight: 1 }), Sz = panel(v, 'Size of the determinant needed', { x: [1.6, 20.4], y: [1, 2e6], ylog: true, height: 340, xlabel: 'n', ylabel: 'rows', weight: 0.9 });
  Mx.onClick((x, y) => { const i = Math.floor(-y), j = Math.floor(x), n = Number(size.value); if (i >= 0 && i < n && j >= 0 && j < n) { ed.row.set(i + 1); ed.col.set(j + 1); } });
  const legend = legends(v); let read = '';
  v.render(() => {
    const md = mode.value, n = Number(size.value), B = A.slice(0, n).map((r) => r.slice(0, n)); vis([size, ...ed.all], md !== 'work'); vis([t], md === 'sums'); vis([pick], md === 'lattice'); vis([nn], md === 'work'); show(md === 'sums', Mx, Bp, Ln); show(md === 'work', Wk, Tm); show(md === 'lattice', La, Lm, Sz);
    if (md !== 'work') ed.sync(n);
    if (md === 'sums') {
      const C = M.addRow(B, t.value), S = M.twoSums(C), S0 = M.twoSums(B), twin = B.map((r, i) => (i === 1 ? B[0].slice() : r)), slope = M.per(twin), sel = [ed.row.value - 1, ed.col.value - 1];
      Mx.setTitle(t.value ? `Row 2 is now row 2 ${t.value > 0 ? '+' : '−'} ${Math.abs(t.value) === 1 ? '' : `${num(Math.abs(t.value))} × `}row 1` : 'The matrix'); grid(Mx, C, { head: true, sel, on: (i) => (i === 1 && t.value ? 'teal' : null) });
      legend([['blue', 'even permutation: + in both sums', { area: true }], ['orange', 'odd permutation: + in the permanent, − in the determinant', { area: true }], ['purple', 'permanent'], ['green', 'determinant'], ['gold', 'the entry you edit (value before the row step)'], t.value !== 0 && ['teal', 'row changed by the row step', { area: true }]]);
      const ws = S.terms.map((q) => q.w), N = ws.length; Bp.setView([0.4, N + 0.6], lin(Math.min(0, ...ws), Math.max(1, ...ws))); Bp.setTicks(S.terms.map((q, i) => [i + 1, q.p.map((j) => j + 1).join('')]).filter((_, i) => N < 9 || i % 5 === 0), null);
      S.terms.forEach((q, i) => { const c = q.sign > 0 ? 'blue' : 'orange'; if (q.w) box(Bp, i + 0.62, 0, i + 1.38, q.w, c, 0.85); else Bp.line(i + 0.62, 0, i + 1.38, 0, { color: c, width: 4 }); }); Bp.hline(0, { color: 'ink', width: 1 });
      const ends = [-3, 3].map((x) => S0.per + x * slope), all = [...ends, S0.det, 0]; Ln.setView([-3.15, 3.15], lin(Math.min(...all), Math.max(...all))); Ln.path([[-3, ends[0]], [3, ends[1]]], { color: 'purple', width: 3 }); Ln.hline(S0.det, { color: 'green', width: 3 }); Ln.dot(t.value, S.per, { color: 'purple', r: 6 }); Ln.dot(t.value, S.det, { color: 'green', r: 6 });
      const plus = S.terms.filter((q) => q.sign > 0).reduce((s, q) => s + q.w, 0), minus = S.terms.filter((q) => q.sign < 0).reduce((s, q) => s + q.w, 0), par = (x) => (x < 0 ? `(${num(x)})` : num(x));
      read = `Even permutations add up to ${num(plus)}, odd ones to ${num(minus)}. Permanent: ${num(plus)} + ${par(minus)} = **${num(S.per)}**. Determinant: ${num(plus)} − ${par(minus)} = **${num(S.det)}**.\n${slope ? `One unit of t moves the permanent by ${num(slope)} and the determinant by 0.` : 'For this matrix the row step moves neither sum: the permanent with row 1 written twice happens to be 0.'}`;
    } else if (md === 'work') {
      const k = nn.value, w = M.work(k), ns = Array.from({ length: 56 }, (_, i) => i + 5), t0 = M.TIANHE[0][1], two = (x) => t0 * 2 ** (x - 25), fac = (x) => t0 * Math.exp(M.lnFact(x) - M.lnFact(25)), cube = (x) => t0 * (x / 25) ** 3, hit = M.TIANHE.find((q) => q[0] === k);
      legend([['red', 'expansion, n! products; dashed: seconds if time grew like n!'], ['purple', 'Ryser’s formula; dashed: seconds if time doubled per row'], ['green', 'elimination, determinant only; dashed: seconds if time grew like n³'], ['blue', 'measured seconds, Ryser (Tianhe-2, 2016)', { dot: true }], ['gold', 'your n', { dot: true }]]);
      [['expand', 'red'], ['ryser', 'purple'], ['gauss', 'green']].forEach(([q, c]) => { Wk.path(ns.map((x) => [x, 10 ** M.work(x)[q]]), { color: c, width: 3 }); Wk.dot(k, 10 ** w[q], { color: 'gold', r: 5.5 }); });
      Tm.path(ns.filter((x) => fac(x) <= 1e12 && fac(x) >= 1e-6).map((x) => [x, fac(x)]), { color: 'red', width: 2.5, dash: true }); Tm.path(ns.map((x) => [x, two(x)]), { color: 'purple', width: 2.5, dash: true }); Tm.path(ns.map((x) => [x, cube(x)]), { color: 'green', width: 2.5, dash: true }); Tm.dot(k, two(k), { color: 'gold', r: 8 }); M.TIANHE.forEach(([x, y]) => Tm.dot(x, y, { color: 'blue', r: 3.8 })); Tm.text('n! leaves here ↑', 30.6, 1.5e11, { size: 12, color: 'red', baseline: 'middle', align: 'right' });
      read = `n = ${k}: expansion ${POW(w.expand)}, Ryser ${POW(w.ryser)}, elimination ${POW(w.gauss)} multiplications and divisions.\n${hit ? `Measured: ${hit[1]} s for one permanent; doubling from n = 25 ${k === 25 ? 'starts here' : `predicts ${Number(two(k).toPrecision(4))} s`}.` : `Doubling from the measured 1.9642 s at n = 25 ${k < 25 ? 'back' : 'on'} to n = ${k} gives about ${DUR(two(k))} (extrapolated, not measured).`}`;
    } else {
      const X = B, L = M.latticeMatrix(X), N = 2 ** n, perms = []; (function go(p) { if (p.length === n) { perms.push(p); return; } for (let j = 0; j < n; j++) if (!p.includes(j)) go([...p, j]); })([]); upTo(pick, perms.length); const p = perms[pick.value - 1], per = M.per(X), d = M.det(L), w = p.reduce((s, j, i) => s * X[i][j], 1);
      const nodes = Array.from({ length: N }, (_, s) => s), at = (s) => { const r = M.popcount(s), lev = nodes.filter((q) => M.popcount(q) === r), i = lev.indexOf(s); return [r, (lev.length - 1) / 2 - i]; }, name = (s) => (s === N - 1 ? 'all' : bitsOf(s, n).flatMap((q, j) => (q ? [j + 1] : [])).join('') || '∅'); const on = new Set(); let s0 = 0; p.forEach((j) => { on.add(`${s0}|${s0 | (1 << j)}`); s0 |= 1 << j; });
      const hy = n === 4 ? 3.1 : n === 3 ? 1.6 : 1; La.setTitle(`Sets of columns: ${perms.length} paths from ∅ to all`); La.setView([-0.35, n + 0.35], [-hy, hy]);
      legend([['blue', 'the chosen path and its entries'], ['muted', 'other steps “row i takes column j”; other entries'], ['teal', 'the 1s on the diagonal', { area: true }], ['orange', 'enough: 2ⁿ − 1'], ['red', 'needed over the rationals: at least n²/2'], ['gold', 'the entry you edit; your n']]);
      for (let s = 0; s < N; s++) for (let j = 0; j < n; j++) if (!((s >> j) & 1)) { const T = s | (1 << j), f = at(s), g = at(T), hot = on.has(`${s}|${T}`), mine = M.popcount(s) === ed.row.value - 1 && j === ed.col.value - 1; La.line(...f, ...g, { color: hot ? 'blue' : mine ? 'gold' : 'muted', width: hot ? 5 : mine ? 3.5 : 1.3, alpha: hot || mine ? 1 : 0.6 }); }
      nodes.forEach((s) => { const [x, y] = at(s); La.dot(x, y, { color: 'panel', r: 14, ring: false }); La.dot(x, y, { color: 'ink', r: 13, hollow: true, width: 1.6 }); word(La, name(s), x, y, { size: n === 4 && M.popcount(s) > 2 ? 12 : 13, halo: false, weight: 600 }); }); let q0 = 0; p.forEach((j, i) => { const f = at(q0), g = at(q0 | (1 << j)); word(La, num(X[i][j]), (f[0] + g[0]) / 2, (f[1] + g[1]) / 2, { size: 13, weight: 700, color: 'blue', plate: true }); q0 |= 1 << j; });
      const Z = N - 1, marks = new Set(); let q1 = 0; p.forEach((j) => { const T = q1 | (1 << j); marks.add(`${q1}|${T === Z ? 0 : T}`); q1 = T; }); const edits = new Set(); for (let s = 0; s < Z; s++) if (M.popcount(s) === ed.row.value - 1 && !((s >> (ed.col.value - 1)) & 1)) { const T = s | (1 << (ed.col.value - 1)); edits.add(`${s}|${T === Z ? 0 : T}`); }
      Lm.setTitle(`The ${Z} × ${Z} matrix; blank = 0`); grid(Lm, L, { sparse: true, strong: 0.85, on: (i, j) => (marks.has(`${i}|${j}`) ? 'blue' : i === j && i ? 'teal' : L[i][j] ? 'muted' : null) }); edits.forEach((e) => { const [i, j] = e.split('|').map(Number); Lm.rect(j + 0.03, -i - 0.97, j + 0.97, -i - 0.03, { color: 'gold', width: 2.5, fill: false }); });
      const ks = Array.from({ length: 19 }, (_, i) => i + 2); Sz.path(ks.map((k) => [k, 2 ** k - 1]), { color: 'orange', width: 3 }); Sz.path(ks.map((k) => [k, (k * k) / 2]), { color: 'red', width: 3 }); Sz.dot(n, Z, { color: 'gold', r: 6 });
      read = `Path ${pick.value}: rows 1 to ${n} take columns ${p.map((j) => j + 1).join(', ')}, product ${p.map((j, i) => (X[i][j] < 0 ? `(${num(X[i][j])})` : X[i][j])).join(' · ')} = ${num(w)}. The ${perms.length} paths add up to the permanent, **${num(per)}**.\nThe determinant of the ${Z} × ${Z} matrix is **${num(d)}**${per ? ` = ${n % 2 ? '' : '−'}per` : ' too'}: the sign (−1)ⁿ⁻¹ is fixed by n.`;
    }
  });
  v.readout(() => read);
}
