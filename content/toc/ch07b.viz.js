// Visualizations for TOC 7.5–7.8. Machines and counts: ch07b.model.shared.js.
import * as M from './ch07b.model.shared.js';

const { B, LANGS } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
const sheet = (v, title, o = {}) => v.stage({ title, axes: false, height: 200, minWidth: 285, full: true, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const num = (n) => (n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, ' '));
const many = (n, one, more = `${one}s`) => `${num(n)} ${n === 1 ? one : more}`;
const eps = (w) => (w === '' ? 'the empty word' : w);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Give a free-form stage the height its contents need. */
function fit(s, h) { h = Math.round(h); if (Math.abs(s.height - h) > 0.5) { s.o.aspect = h / s.width; s.resize(); s.begin(); } }
/** One square of tape: X, Y is its top left corner in pixels. */
function cell(v, s, X, Y, c, str, color, { fill = 0.16, edge = 0.6, bold = 1, ink = 'ink', low = 0 } = {}) {
  const g = s.ctx; g.fillStyle = v.color(color, fill); g.fillRect(X + 0.5, Y + 0.5, c - 1, c - 1);
  g.strokeStyle = v.color(color, edge); g.lineWidth = bold; g.strokeRect(X + 0.5, Y + 0.5, c - 1, c - 1);
  if (str) s.textPx(str, X + c / 2, Y + c / 2 + 0.5 + low, { align: 'center', size: Math.max(Math.min(15, c * 0.68), c * 0.45), color: ink, weight: 600, halo: false });
}
function headMark(v, s, X, Y, color, up = false) { const g = s.ctx, d = up ? -1 : 1; g.fillStyle = v.color(color); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 5, Y - 8 * d); g.lineTo(X + 5, Y - 8 * d); g.closePath(); g.fill(); }
/** A text field that keeps only the letters of an alphabet. */
function wordInput(v, label, value, letters, longest, onChange) {
  const c = v.input(label, value, { width: 130, onChange: () => onChange() });
  return { el: c.el, set: (w) => c.set(w), get word() { return [...c.value].filter((x) => letters().includes(x)).slice(0, longest()).join(''); }, get cut() { return this.word !== c.value.trim(); } };
}
const nothing = [{}];

/* ── 7.5 ── */
const SEG = ['accent', 'orange', 'teal'];
const TITLE = { abc: 'aⁿbⁿcⁿ', pal: 'palindromes', reg: '0*1*' };
const FIRST = { abc: 'aabbcc', pal: '0110', reg: '0011' };
const SIZES = [1, 2, 4, 8, 16, 32];
const wordOf = (id, n) => LANGS[id].word(id === 'abc' ? n : 3 * n);
const four = (i) => i.toString(2).padStart(4, '0');
const PATHS = {}; // the 16 runs of each one-tape palindrome machine
const paths = (which) => (PATHS[which] ??= Array.from({ length: 16 }, (_, i) => M.run1(which === 'pal' ? M.PAL1 : M.FAST, M.padded(four(i)), { path: true })));
const glyph = (q) => (q[0] === 'r' ? q[1] : q[0] === 'b' ? '←' : q[0] === 'q' ? '→' : q[0] === 'c' ? '?' : q);
const crossColor = (q) => (q === 'r0' ? 'accent' : q === 'r1' ? 'orange' : q[0] === 'g' ? { g00: 'accent', g01: 'orange', g10: 'teal', g11: 'purple' }[q] : 'muted');

export function tapesViz(v) {
  const O = sheet(v, 'One tape'), A = sheet(v, 'k tapes', { full: false, height: 230 }), R = panel(v, 'What each simulated step costs', { height: 230, x: [0, 1], y: [0, 1], ylabel: 'head moves', xlabel: 'simulated step' });
  const P = panel(v, 'Steps on accepted words', { xlog: true, ylog: true, x: [2.4, 120], y: [1, 1e5], xlabel: 'length of the word', ylabel: 'steps', xticks: [3, 6, 12, 24, 48, 96] });
  const Q = panel(v, 'The same, divided by T²', { xlog: true, x: [2.4, 120], y: [-0.15, 4.5], xlabel: 'length of the word', ylabel: 'steps ÷ T²', xticks: [3, 6, 12, 24, 48, 96] });
  const D = panel(v, 'Where the head is', { x: [0, 17], y: [-160, 0], xlabel: 'cell', ylabel: 'time runs down' });
  const T = v.stage({ title: 'States in which the head crosses the line', axes: false, height: 310, minWidth: 285 });
  const X = sheet(v, 'Cut and join', { height: 100 });
  const sims = {}, sim = (id) => (sims[id] ??= M.simulator(LANGS[id].many));
  const mode = v.select('show', [{ value: 'run', label: 'run both' }, { value: 'cost', label: 'count the cost' }, { value: 'cross', label: 'why n² can be needed' }], 'run');
  const lang = v.select('language', [{ value: 'abc', label: 'aⁿbⁿcⁿ' }, { value: 'pal', label: 'palindromes' }, { value: 'reg', label: '0*1*' }], 'abc', { onChange: () => { word.set(FIRST[lang.value]); load(); } });
  const word = wordInput(v, 'word', FIRST.abc, () => LANGS[lang.value].alphabet, () => 12, () => load());
  const steps = v.steps({ frames: nothing, counter: 'frame', speed: 14, note: false });
  const jump = v.button('next simulated step', () => { const r = run.one.trace[steps.i].round; let i = steps.i; while (i < steps.n - 1 && run.one.trace[i].round === r) i++; steps.pause(); steps.set(i); });
  const size = v.slider('size $n$', 1, 32, 8, { int: true });
  const which = v.select('machine', [{ value: 'fast', label: 'fast' }, { value: 'pal', label: 'correct' }], 'fast');
  const xs = v.slider('$x$', 0, 15, 6, { int: true, fmt: four });
  const line = v.slider('line after cell', 4, 12, 8, { int: true });
  let run;
  function load() { const L = LANGS[lang.value], w = word.word; run = { id: lang.value, w, many: M.runK(L.many, w, { trace: true }), one: sim(lang.value).run(w, { trace: true }) }; steps.reset(run.one.trace.map(() => ({}))); }
  load(); steps.set(150);
  const curves = memo((id) => SIZES.map((n) => measure(id, n)));
  function measure(id, n) { const w = wordOf(id, n); return { len: 3 * n, many: M.runK(LANGS[id].many, w).steps, sim: sim(id).run(w).moves, one: M.run1(LANGS[id].one, w).steps }; }
  let text = '';

  function drawRun() {
    const k = LANGS[run.id].many.k, f = run.one.trace[steps.i], t = Math.max(0, f.round), S = run.many.trace[Math.min(t, run.many.trace.length - 1)];
    O.setTitle(`One tape, in place of ${k === 3 ? 'three' : 'two'}`); A.setTitle(`The machine it imitates, with ${k === 3 ? 'three' : 'two'} tapes: ${TITLE[run.id]}`);
    // k tapes, all on one scale
    let lo = 0, hi = 0; for (const s of run.many.trace) { s.heads.forEach((h) => { lo = Math.min(lo, h); hi = Math.max(hi, h); }); }
    const left = 44, c = clamp(Math.floor((A.width - left - 12) / (hi - lo + 1)), 12, 48), need = k * (c + 17) + 10, tall = A.width > 420 ? Math.max(need, R.height) : need, y0 = 14 + (tall - need) / 2; fit(A, tall);
    S.tapes.forEach((tape, i) => { const Y = y0 + i * (c + 17); A.textPx(`tape ${i + 1}`, 4, Y + c / 2, { size: 12, color: SEG[i], weight: 600 });
      for (let p = lo; p <= hi; p++) { const on = S.heads[i] === p, X = left + (p - lo) * c; cell(v, A, X, Y, c, tape.get(p) === B ? '' : tape.get(p) ?? '', SEG[i], { fill: on ? 0.4 : 0.08, bold: on ? 2 : 1, edge: on ? 1 : 0.35 }); if (on) headMark(v, A, X + c / 2, Y - 1, SEG[i]); } });
    // one tape, wrapped; the frame of the final length keeps the picture still
    const last = run.one.trace[run.one.trace.length - 1], n = last.cells.length, cc = clamp(Math.floor((O.width - 16) / Math.min(n, 40)), 22, 52), per = Math.floor((O.width - 16) / cc), rows = Math.ceil(n / per);
    fit(O, rows * (cc + 18) + 8);
    let seg = 0; const carry = f.q.startsWith('sh ') && f.q.endsWith(' #');
    for (let i = 0; i < n; i++) {
      const p = i + last.lo, s = f.cells[p - f.lo] ?? ' ', X = 8 + (i % per) * cc, Y = 14 + Math.floor(i / per) * (cc + 18), here = p === f.h;
      if (carry && here) seg++;
      const dot = s.endsWith('·'), sym = s[0], col = s === ' ' ? 'faint' : sym === '#' ? 'muted' : SEG[clamp(seg - 1, 0, k - 1)];
      cell(v, O, X, Y, cc, sym === ' ' || sym === B ? '' : sym, col, { fill: s === ' ' ? 0.03 : sym === '#' ? 0.3 : dot ? 0.4 : 0.08, bold: dot ? 2 : 1, edge: s === ' ' ? 0.3 : dot ? 1 : 0.4, low: dot ? cc * 0.12 : 0 });
      if (dot) { O.ctx.fillStyle = v.color(col); O.ctx.beginPath(); O.ctx.arc(X + cc / 2, Y + 4, 2.8, 0, 7); O.ctx.fill(); }
      if (here) headMark(v, O, X + cc / 2, Y - 1, 'gold');
      if (sym === '#') seg++;
    }
    // cost of each simulated step so far
    const cost = []; for (let i = 0; i <= steps.i; i++) { if (i > 0) { const from = run.one.trace[i - 1].round; if (from >= 0) cost[from] = (cost[from] ?? 0) + 1; } }
    const full = costs(run), top = Math.max(...full, 1) * 1.15;
    R.setView([0.3, Math.max(4, full.length) + 0.7], [0, top]); const every = [1, 2, 5, 10, 20].find((s) => (full.length / s) * 24 < R.width - 60) ?? 50; R.setTicks(Array.from({ length: full.length }, (_, i) => i + 1).filter((i) => i % every === 0), null);
    cost.forEach((y, i) => R.rect(i + 0.62, 0, i + 1.38, y, { color: 'gold', fill: 'gold', fillAlpha: 0.55, width: 1 }));
    legend([...SEG.slice(0, k).map((col, i) => [col, `tape ${i + 1}`]), ['muted', '# between the tapes', { area: true }], ['gold', 'the one real head and its moves']]);
    const done = steps.atEnd, w = word.cut ? `Read as ${eps(run.w)} (letters ${LANGS[run.id].alphabet.split('').join(', ')}, at most 12). ` : '';
    const verdict = { acc: 'accept', rej: 'reject' }[run.many.status];
    text = f.round < 0 ? `${w}Setting up the frame: ${many(steps.i, 'move')} so far, no step simulated yet.` : `${w}${k === 3 ? 'Three' : 'Two'}-tape machine: **${many(t, 'step')}**. One-tape machine: **${many(steps.i, 'move')}**, ${run.one.setup} of them for setting up.${done ? `\nBoth ${verdict}.` : ''}`;
  }
  const costs = memoRun((r) => { const c = []; r.one.trace.forEach((f, i, all) => { if (i && all[i - 1].round >= 0) c[all[i - 1].round] = (c[all[i - 1].round] ?? 0) + 1; }); return c.length ? c : [0]; });
  function memoRun(f) { let r0, out; return (r) => { if (r !== r0) { r0 = r; out = f(r); } return out; }; }

  function drawCost() {
    const id = lang.value, C = curves(id, id), now = measure(id, size.value), names = [['many', 'accent'], ['sim', 'gold'], ['one', 'green']];
    for (const [key, col] of names) {
      P.path(C.map((p) => [p.len, p[key]]), { color: col, width: key === 'many' ? 6 : 2 }); P.dots(C.map((p) => [p.len, p[key]]), { color: col, r: 3 });
      P.dot(now.len, now[key], { color: col, r: key === 'many' ? 9 : 6, hollow: true });
      if (key !== 'many') { Q.path(C.map((p) => [p.len, p[key] / p.many ** 2]), { color: col, width: 2 }); Q.dots(C.map((p) => [p.len, p[key] / p.many ** 2]), { color: col, r: 3 }); Q.dot(now.len, now[key] / now.many ** 2, { color: col, r: 6, hollow: true }); }
    }
    legend([['accent', `${id === 'abc' ? 'three' : 'two'} tapes: T`], ['gold', 'one tape imitating them'], ['green', 'one tape, written by hand for this language'], ['ink', 'rings: your n', { dot: true }]]);
    const r = (now.sim / now.many ** 2).toFixed(2);
    text = `Word of length ${now.len}: T = **${num(now.many)}** steps on ${id === 'abc' ? 'three' : 'two'} tapes, **${num(now.sim)}** moves for the imitation (${r} T²), **${num(now.one)}** for the hand-made machine.`;
  }

  function drawCross() {
    const all = paths(which.value), b = line.value, i0 = xs.value, me = all[i0], seqs = all.map((r) => M.crossings(r.path, b)), key = seqs.map((s) => s.join(' ')), distinct = new Set(key).size;
    const mate = key.findIndex((k, i) => i !== i0 && k === key[i0]);
    const end = which.value === 'pal' ? 160 : 24; D.setView([0, 17], [-end, 0]); D.setTicks([0, 4, 8, 12, 16], which.value === 'pal' ? [[0, '0'], [-50, '50'], [-100, '100'], [-150, '150']] : [[0, '0'], [-10, '10'], [-20, '20']]);
    D.path(me.path.map(([h], t) => [h + 0.5, -t]), { color: 'gold', width: 2 }); D.vline(b, { color: 'red', width: 2 });
    me.path.forEach(([h, q], t) => { if (t && Math.min(h, me.path[t - 1][0]) === b - 1 && h !== me.path[t - 1][0]) D.dot(b, -t + 0.5, { color: crossColor(q), r: 4 }); });
    // table of sequences
    const rowH = T.height / 16.4, most = Math.max(...seqs.map((s) => s.length)), wide = which.value === 'fast' ? 44 : clamp((T.width - 60) / most, 8, 18);
    seqs.forEach((s, i) => { const Y = 2 + i * rowH, same = key[i] === key[i0];
      if (same) { T.ctx.fillStyle = v.color(i === i0 ? 'gold' : 'red', 0.2); T.ctx.fillRect(2, Y, T.width - 4, rowH - 1); }
      T.textPx(four(i), 6, Y + rowH / 2, { size: 12, color: same ? 'ink' : 'muted', weight: 600, halo: false });
      s.forEach((q, j) => { const x = 50 + j * wide, col = crossColor(q); T.ctx.fillStyle = v.color(col, col === 'muted' ? 0.15 : 0.35); T.ctx.fillRect(x, Y + 1, wide - 1, rowH - 3); T.textPx(glyph(q), x + wide / 2, Y + rowH / 2, { align: 'center', size: Math.min(12, wide * 0.9), halo: false }); }); });
    // the joined word
    const x = four(i0), W1 = M.padded(x), c = clamp((X.width - 16) / 16, 12, 40), right = Math.min(X.width - 8, 8 + 16 * Math.max(c, 17)); fit(X, c + 48);
    if (mate < 0) { X.textPx('No other word has this sequence here,', 8, 16, { size: 12.5 }); X.textPx('so there is nothing to join.', 8, 34, { size: 12.5 }); X.textPx('The fast machine shows a join.', 8, 52, { size: 12.5 }); } else {
      const y = four(mate), J = W1.slice(0, b) + M.padded(y).slice(b);
      X.textPx(`left of the line: x = ${x}`, 8, 12, { size: 12, color: 'accent' }); X.textPx(`right: x = ${y}`, right, 12, { size: 12, color: 'orange', align: 'right' });
      [...J].forEach((s, i) => cell(v, X, 8 + i * c, 24, c, s, i < b ? 'accent' : 'orange')); X.ctx.fillStyle = v.color('red'); X.ctx.fillRect(7 + b * c, 21, 2.5, c + 6);
      const st = M.run1(M.FAST, J).status; X.textPx(`${st === 'acc' ? 'Accepted' : 'Rejected'}, yet ${M.isPal(J) ? 'a' : 'not a'} palindrome.`, 8, c + 37, { size: 12.5, color: 'red', weight: 600 });
    }
    const pal = which.value === 'pal';
    legend([['gold', 'path of the head; row of your x'], ['red', mate < 0 ? 'the line' : 'the line; rows with the same sequence'], ...(pal ? [['accent', 'carries a 0'], ['orange', 'carries a 1'], ['muted', 'carries #, checks (?) or goes back', { area: true }]] : [['accent', 'g00'], ['orange', 'g01'], ['teal', 'g10'], ['purple', 'g11']].map(([a, l]) => [a, `saw ${l.slice(1)} first`]))]);
    const L = seqs[i0].length;
    text = `x = ${x}: the run takes ${me.steps} steps and crosses the line ${L === 1 ? 'once' : `${L} times`}. The 16 words give **${distinct} different ${distinct === 1 ? 'sequence' : 'sequences'}**.${mate < 0 ? '' : `\nWords ${x} and ${four(mate)} look alike there, so the machine takes the joined word too.`}`;
  }
  const legend = (rows) => v.legend(rows);
  v.render(() => {
    const m = mode.value; [A, O, R].forEach((s) => show(s, m === 'run')); [P, Q].forEach((s) => show(s, m === 'cost')); [D, T, X].forEach((s) => show(s, m === 'cross'));
    vis([steps, word, jump], m === 'run'); vis([lang], m !== 'cross'); vis([size], m === 'cost'); vis([which, xs, line], m === 'cross');
    ({ run: drawRun, cost: drawCost, cross: drawCross })[m]();
  });
  v.readout(() => text);
}

/* ── 7.6 ── */
/** Places for the nodes of a tree: x from the leaves, y the depth. */
function arrange(nodes) {
  let leaf = 0; const x = new Float64Array(nodes.length);
  const go = (i) => { const n = nodes[i]; if (!n.kids.length) { x[i] = leaf++; return; } n.kids.forEach(go); x[i] = n.kids.reduce((s, k) => s + x[k], 0) / n.kids.length; };
  go(0); const w = Math.max(1, leaf - 1); return Array.from(x, (a) => (leaf === 1 ? 0.5 : a / w));
}
export function treeViz(v) {
  const G = v.stage({ title: 'The tree of all runs', axes: false, height: 410, minWidth: 285, weight: 1.35 });
  const S = v.stage({ title: 'The three tapes of the imitating machine', axes: false, height: 410, minWidth: 285 });
  const C = v.stage({ title: 'Configurations, one row per step', axes: false, height: 330, minWidth: 285, weight: 1.2 });
  const N = panel(v, 'Growth with depth', { ylog: true, x: [-0.4, 12.9], y: [0.6, 2e5], xlabel: 'depth d', ylabel: 'number', height: 330 });
  const mode = v.select('show', [{ value: 'tree', label: 'search the tree' }, { value: 'grow', label: 'how it grows' }], 'tree');
  const how = v.select('order', [{ value: 'address', label: 'by address' }, { value: 'deep', label: 'depth first' }], 'address', { onChange: () => load() });
  const kind = v.select('machine', [{ value: 'stops', label: 'every branch stops' }, { value: 'roams', label: 'one branch never stops' }], 'stops', { onChange: () => load() });
  const word = wordInput(v, 'word', '0101100', () => '01', () => 7, () => load());
  const steps = v.steps({ frames: nothing, counter: 'frame', speed: 5, note: false });
  const coin = v.select('each step', [{ value: 'walk', label: 'move left or right' }, { value: 'write', label: 'write 0 or 1' }], 'walk');
  const depth = v.slider('depth $d$', 1, 12, 5, { int: true });
  let run;
  function load() {
    const m = kind.value === 'stops' ? M.PICKER : M.ROAMER, w = word.word; let D = w.length + (kind.value === 'stops' ? 1 : 2);
    const search = how.value === 'address' ? M.byAddress(m, w, { longest: 8 }) : M.depthFirst(m, w, { max: 60 });
    const nodes = M.tree(m, w, D); if (kind.value === 'stops') D = Math.max(1, ...nodes.map((n) => n.depth)); run = { m, w, D, search, nodes, x: arrange(nodes), at: new Map(nodes.map((n) => [n.address, n.id])) };
    let far = 0; run.seen = search.log.map((f) => { far = Math.max(far, f.address.length); return far; });
    steps.reset(search.log.map(() => ({})));
  }
  load(); steps.set(39);
  const table = memo((id) => M.levels(id === 'walk' ? M.WALKER : M.SCRIBE, '', 12));
  let text = '';

  function drawTree() {
    const f = run.search.log[steps.i], { nodes, x } = run, deep = how.value === 'deep', bad = f.end === 'none' && !deep;
    const good = deep ? f.address.length : f.done ?? 0, dig = [...f.address];
    const rows = run.D + 1, dy = Math.min(40, (G.height - 44) / Math.max(1, run.D + (kind.value === 'roams' ? 0.6 : 0))), PX = (n) => 34 + x[n.id] * (G.width - 58), PY = (n) => 18 + n.depth * dy;
    const visited = new Set(); if (deep) run.search.log.slice(0, steps.i + 1).forEach((g) => visited.add(g.address)); else run.search.log.slice(0, steps.i + 1).forEach((g) => { for (let k = 0; k <= (g.done ?? 0); k++) visited.add(g.address.slice(0, k)); });
    const onPath = new Set(); for (let k = 0; k <= good; k++) onPath.add(f.address.slice(0, k));
    for (const n of nodes) if (n.parent >= 0) { const p = nodes[n.parent], on = onPath.has(n.address), c = G.ctx; c.strokeStyle = v.color(on ? 'gold' : visited.has(n.address) ? 'accent' : 'faint', on ? 1 : 0.75); c.lineWidth = on ? 4 : 1.6; c.beginPath(); c.moveTo(PX(p), PY(p)); c.lineTo(PX(n), PY(n)); c.stroke();
      if (p.kids.length > 1) G.textPx(String(n.choice), (PX(p) + PX(n)) / 2 + (n.choice === 1 ? -7 : 7), (PY(p) + PY(n)) / 2 - 2, { size: 11.5, align: 'center', color: 'muted' }); }
    for (const n of nodes) { const X = PX(n), Y = PY(n), c = G.ctx, seen = visited.has(n.address);
      if (n.status === 'acc') { c.fillStyle = v.color('green', seen ? 1 : 0.35); c.beginPath(); c.arc(X, Y, 8, 0, 7); c.fill(); }
      else if (n.status === 'dead') { c.strokeStyle = v.color('red', seen ? 1 : 0.4); c.lineWidth = 2.4; c.beginPath(); c.moveTo(X - 4.5, Y - 4.5); c.lineTo(X + 4.5, Y + 4.5); c.moveTo(X - 4.5, Y + 4.5); c.lineTo(X + 4.5, Y - 4.5); c.stroke(); }
      else { c.fillStyle = v.color(seen ? 'accent' : 'faint'); c.beginPath(); c.arc(X, Y, 5, 0, 7); c.fill(); if (n.depth === run.D) { c.strokeStyle = v.color(onPath.has(n.address) ? 'gold' : 'faint'); c.setLineDash([3, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y + 7); c.lineTo(X, Y + 0.6 * dy + 2); c.stroke(); c.setLineDash([]); } } }
    for (let d = 0; d < rows; d++) G.textPx(String(d), 6, 18 + d * dy, { size: 11.5, color: 'muted' });
    // three tapes
    let c = { q: run.m.start, h: 0 }, id = 0; for (const a of dig.slice(0, good)) { const n = nodes[run.nodes[id].kids[a - 1]]; if (!n) { c = { q: 's', h: good }; id = -1; break; } id = n.id; c = n; }
    const w = run.w, lenT = Math.max(w.length + 2, 8), size = clamp(Math.floor((S.width - 16) / lenT), 18, 36), copy = deep ? w : w.slice(0, dig.length); fit(S, Math.max(G.height, 299 + 3 * size)); const row = (Y, title, col) => S.textPx(title, 8, Y, { size: 12.5, color: col, weight: 600 });
    row(14, '1  the word, never changed', 'muted'); for (let i = 0; i < lenT; i++) cell(v, S, 8 + i * size, 26, size, w[i] ?? '', 'muted', { fill: 0.06, edge: 0.35 });
    const y2 = 26 + size + 26; row(y2, deep ? '2  the tape of the run being followed' : '2  copy, only as long as the address', 'accent');
    const slide = Math.max(0, c.h - lenT + 1); for (let i = 0; i < lenT; i++) { const on = i + slide === c.h; cell(v, S, 8 + i * size, y2 + 22, size, copy[i + slide] ?? '', 'accent', { fill: on ? 0.4 : 0.08, bold: on ? 2 : 1, edge: on ? 1 : 0.35 }); if (on) headMark(v, S, 8 + (i + 0.5) * size, y2 + 21, 'accent'); }
    S.textPx(c.q === 'acc' ? 'state: accept' : `state ${c.q}`, 8, y2 + size + 38, { size: 12.5, color: c.q === 'acc' ? 'green' : 'ink' });
    const y3 = y2 + size + 70; row(y3, deep ? '3  choices on the present branch' : '3  the address: choices to follow', 'gold');
    const cut = Math.max(0, dig.length - lenT), shown = dig.slice(cut); for (let i = 0; i < lenT; i++) { const a = shown[i], wrong = bad && i + cut === good, used = i + cut < good; cell(v, S, 8 + i * size, y3 + 14, size, a ?? '', wrong ? 'red' : 'gold', { fill: a ? (wrong ? 0.4 : used ? 0.4 : 0.1) : 0.03, edge: a ? 0.9 : 0.3 }); }
    if (cut) S.textPx(`(the last ${lenT} of ${dig.length})`, 8, y3 + size + 28, { size: 12, color: 'muted' }); else if (bad) S.textPx('red: no such choice here', 8, y3 + size + 28, { size: 12, color: 'red' });
    const roams = kind.value === 'roams', y4 = y3 + size + 56, cols = [8, 62, 128]; ['state', 'reads', 'then (→ one cell right)'].forEach((t, i) => S.textPx(t, cols[i], y4, { size: 12, color: 'muted', weight: 600 }));
    [['s', '0', '→ stay in s'], ['s', '1', '→ 1: stay in s,  2: go to a'], ['a', '0 or 1', '→ go to b'], ['b', '0 or 1', '→ go to c'], ['c', '1', 'accept'], ...(roams ? [['s', 'blank', '→ stay in s: never stops']] : [])].forEach((r, k) => r.forEach((t, i) => S.textPx(t, cols[i], y4 + 19 + k * 18, { size: 12.5, color: k === 5 ? 'red' : 'ink' })));
    const has = (t) => nodes.some((n) => n.status === t);
    v.legend([['gold', 'the run being followed'], ['accent', 'looked at', { dot: true }], ...(visited.size < nodes.length ? [['faint', 'not yet looked at', { dot: true }]] : []), ...(has('acc') ? [['green', 'accepts', { dot: true }]] : []), ...(has('dead') || bad ? [['red', 'no rule: this branch is dead']] : [])]);
    const end = steps.atEnd, st = run.search.status, cost = deep ? `${many(f.total, 'step')} tried` : `${many(f.total, 'replayed step')} in all`;
    const pre = word.cut ? `Read as ${eps(w)} (0s and 1s, at most 7). ` : '';
    if (!f.address) text = steps.atEnd ? `${pre}The machine has no rule for its very first step: **reject**.` : `${pre}Start: nothing tried yet.`;
    else if (deep) text = f.end === 'acc' && end ? `${pre}**Accepted** at depth ${f.address.length}, after ${cost}.` : end && st === 'rej' ? `${pre}Every branch has died: **reject**, after ${cost}.` : end ? `${pre}Still on the first branch after ${f.total} steps tried. State s meets only blanks from here on, so depth-first search **never returns**.` : `${pre}Depth ${f.address.length}, ${cost}.${f.end === 'none' ? ' This branch is dead: step back.' : ''}`;
    else text = `${pre}Address ${num(steps.i)}: ${f.address}. ${f.end === 'acc' ? `**Accepted**, after ${cost}.` : bad ? `After ${many(good, 'step')} there is no choice ${dig[good]}, so it leads nowhere.` : `Followed to its end; ${cost}.`}${end && st === 'rej' ? ` No branch is alive at depth ${f.address.length}: **reject**, after ${cost}.` : ''}${end && st === 'open' ? '\nAll addresses up to length 8 tried. One branch is still alive and never stops, so this machine **neither accepts nor rejects**.' : ''}`;
  }

  function drawGrow() {
    C.setTitle(coin.value === 'walk' ? 'Configurations, one row per step; number: branches that meet there' : 'Configurations, one row per step'); const L = table(coin.value, coin.value), d = depth.value, D = Math.min(d, 5), walk = coin.value === 'walk';
    const top = 20, dy = (C.height - 64) / 5, pos = (k, i) => { const Y = top + k * dy; return walk ? [C.width / 2 + (2 * i - k) * (C.width - 50) / 10, Y] : [18 + (i + 0.5) * (C.width - 36) / 2 ** k, Y]; };
    const wide = (k) => (walk ? k + 1 : 2 ** k), choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return Math.round(r); };
    for (let k = 0; k < D; k++) for (let i = 0; i < wide(k); i++) for (const j of [0, 1]) { const [a, b] = pos(k, i), [p, q] = pos(k + 1, walk ? i + j : 2 * i + j); C.ctx.strokeStyle = v.color('accent', 0.55); C.ctx.lineWidth = 1.3; C.ctx.beginPath(); C.ctx.moveTo(a, b); C.ctx.lineTo(p, q); C.ctx.stroke(); }
    for (let k = 0; k <= D; k++) for (let i = 0; i < wide(k); i++) { const [a, b] = pos(k, i); C.ctx.fillStyle = v.color(k === d ? 'green' : 'accent'); const r = walk ? 11 : k < 4 ? 6 : 3.5; C.ctx.beginPath(); C.ctx.arc(a, b, r, 0, 7); C.ctx.fill(); if (walk) C.textPx(String(choose(k, i)), a, b + 0.5, { align: 'center', size: 12, color: 'panel', halo: false, weight: 700 }); }
    if (d > 5) C.textPx('rows 0 to 5 are drawn', C.width / 2, C.height - 10, { align: 'center', size: 12, color: 'muted' });
    for (const [key, col] of [['replay', 'gold'], ['different', 'green'], ['branches', 'accent']]) { const pts = L.filter((r) => r[key] > 0).map((r) => [r.d, r[key]]); N.path(pts, { color: col, width: key === 'different' ? 6 : 2 }); N.dots(pts, { color: col, r: 3 }); N.dot(d, L[d][key], { color: col, r: key === 'different' ? 9 : 6, hollow: true }); }
    v.legend([['gold', 'replayed steps, all addresses up to length d'], ['accent', 'branches at depth d'], ['green', 'different configurations at depth d']]);
    const r = L[d]; text = `Depth ${d}: **${num(r.branches)} branches**, **${num(r.different)} different ${r.different === 1 ? 'configuration' : 'configurations'}**, ${num(r.replay)} replayed steps for all addresses up to that length.`;
  }
  v.render(() => { const t = mode.value === 'tree'; [G, S].forEach((s) => show(s, t)); [C, N].forEach((s) => show(s, !t)); vis([how, kind, word, steps], t); vis([coin, depth], !t); (t ? drawTree : drawGrow)(); });
  v.readout(() => text);
}

/* ── 7.7 ── */
const ROUNDS = 72;
export function printViz(v) {
  const G = panel(v, 'Each column is one round', { weight: 1.35, height: 390, x: [0.5, 12.5], y: [-12.5, -0.5], xlabel: 'round n', ylabel: 'place i of the string' });
  const L = v.stage({ title: 'Printed for the first time', axes: false, height: 390, minWidth: 285 });
  const W = panel(v, 'Steps spent on each string', { height: 340, x: [0, 1], y: [-12.7, -0.3], xlabel: 'steps', ylabel: 'place i' });
  const C = panel(v, 'Different strings printed', { height: 340, x: [0, 1], y: [0, 12], xlabel: 'steps spent in all', ylabel: 'strings' });
  const K = v.stage({ title: 'The printout so far', axes: false, height: 330, minWidth: 285 });
  const Q = panel(v, 'The printout', { height: 330, x: [0, 31], y: [0, 205], xlabel: 'printed as number', ylabel: 'place i in length order' });
  const mode = v.select('show', [{ value: 'dove', label: 'rounds' }, { value: 'naive', label: 'one after another' }, { value: 'ask', label: 'ask the printer' }], 'dove');
  const steps = v.steps({ frames: Array.from({ length: ROUNDS }, () => ({})), counter: 'round', speed: 3, note: false, start: 29 });
  const budget = v.slider('steps spent', 10, 30000, 3000, { log: true, sig: 2, decimals: 0 });
  const source = v.select('printer', [{ value: 'dove', label: 'rounds' }, { value: 'length', label: 'length order' }], 'dove');
  const ask = v.slider('ask for place', 1, 120, 3, { int: true, fmt: (i) => `${i}: ${M.show(M.stringAt(i))}` });
  const upto = v.slider('printed so far', 1, 30, 5, { int: true });
  const data = memo(() => { const d = M.dovetail(400, 400); const cum = [0]; for (let n = 1; cum[n - 1] < 30000; n++) { let s = 0; for (let i = 1; i <= n; i++) s += d.runs[i].status === 'acc' ? Math.min(n, d.runs[i].steps) : n; cum.push(cum[n - 1] + s); } return { ...d, cum }; });
  const pals = []; for (let i = 1; pals.length < 30; i++) if (M.isPal(M.stringAt(i))) pals.push(i);
  let text = '';

  function drawDove() {
    const { runs, prints } = data('k'), n = steps.i + 1, size = [12, 24, 36, 48, 60, 72].find((s) => s >= n), done = prints.filter((p) => p.round <= n);
    const tick = [1, ...[6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72].filter((t) => t <= size && (size <= 24 || t % 12 === 0))];
    G.setView([0.5, size + 0.5], [-size - 0.5, -0.5]); G.setTicks(tick, tick.map((t) => [-t, String(t)]));
    const c = G.ctx, w = G.X(1) - G.X(0), g = w > 8 ? 1 : 0.4; let endless = false, more = false, again = false;
    for (let i = 1; i <= n; i++) { const r = runs[i]; for (let k = i; k <= n; k++) { const yes = r.status === 'acc' && r.steps <= k; if (yes) again = true; else if (r.status === 'endless') endless = true; else more = true; c.fillStyle = v.color(yes ? 'green' : r.status === 'endless' ? 'purple' : 'accent', yes ? 0.6 : r.status === 'endless' ? 0.5 : 0.22); c.fillRect(G.X(k - 0.5) + g / 2, G.Y(-i + 0.5) + g / 2, w - g, Math.abs(G.Y(-1) - G.Y(0)) - g); } }
    done.forEach((p) => G.dot(p.round, -p.i, { color: 'gold', r: Math.max(3.5, Math.min(7, w * 0.4)) }));
    const rh = Math.min(20, (L.height - 30) / 18); L.textPx('round', 8, 10, { size: 12, color: 'muted' }); L.textPx('place', 62, 10, { size: 12, color: 'muted' }); L.textPx('string', 114, 10, { size: 12, color: 'muted' });
    done.forEach((p, k) => { const Y = 28 + k * rh, late = done.slice(0, k).some((q) => q.i > p.i); L.textPx(String(p.round), 8, Y, { size: 12.5 }); L.textPx(String(p.i), 62, Y, { size: 12.5, color: late ? 'orange' : 'ink', weight: late ? 700 : 500 }); L.textPx(M.show(p.w), 114, Y, { size: 13, weight: 600 }); });
    if (!done.length) L.textPx('nothing yet', 8, 30, { size: 12.5, color: 'muted' });
    const late = done.some((p, k) => done.slice(0, k).some((q) => q.i > p.i));
    v.legend([...(again ? [['green', 'accepts within n steps: printed', { area: true }]] : []), ...(done.length ? [['gold', 'first printing', { dot: true }]] : []), ...(more ? [['accent', 'not finished after n steps', { area: true }]] : []), ...(endless ? [['purple', 'proved: never stops', { area: true }]] : []), ...(late ? [['orange', 'printed after a later string']] : [])]);
    let copies = 0; for (const p of done) copies += n - p.round + 1;
    text = `Round ${n}: the first ${n === 1 ? 'string runs for 1 step' : `${n} strings run for ${n} steps each`}. So far **${many(done.length, 'different string')}** printed${copies > done.length ? `, ${copies} times in all` : ''}.`;
  }

  function drawNaive() {
    const { runs, cum, prints } = data('k'), b = Math.round(budget.value), rows = 12;
    const naive = []; let left = b, cost = 0, count = 0; const stairs = [[0, 0]];
    for (let i = 1; i <= rows && left > 0; i++) { const r = runs[i], s = r.status === 'acc' ? Math.min(left, r.steps) : left; naive[i] = s; left -= s; if (r.status === 'acc' && s === r.steps) { cost += s; stairs.push([cost, count], [cost, ++count]); } }
    stairs.push([b, count]);
    const at = naive.length - 1; let n = 0; while (n + 1 < cum.length && cum[n + 1] <= b) n++;
    const dove = []; for (let i = 1; i <= rows; i++) { let s = 0; for (let k = i; k <= n; k++) s += runs[i].status === 'acc' ? Math.min(k, runs[i].steps) : k; dove[i] = s; }
    const top = Math.max(...naive.slice(1), ...dove.slice(1)) * 1.04; W.setView([0, top], [-rows - 0.7, -0.3]); W.setTicks(null, Array.from({ length: rows }, (_, i) => [-(i + 1), String(i + 1)]));
    for (let i = 1; i <= rows; i++) { if (naive[i]) W.rect(0, -i + 0.38, naive[i], -i + 0.02, { color: 'red', fill: 'red', fillAlpha: 0.6, width: 1 }); if (dove[i]) W.rect(0, -i - 0.02, dove[i], -i - 0.38, { color: 'accent', fill: 'accent', fillAlpha: 0.6, width: 1 }); }
    const ds = [[0, 0]]; let k = 0; prints.filter((p) => p.round <= n).forEach((p) => { ds.push([cum[p.round], k], [cum[p.round], ++k]); }); ds.push([b, k]);
    C.setView([0, b * 1.03], [0, Math.max(6, count, k) + 1]); C.path(stairs, { color: 'red', width: 2.5 }); C.path(ds, { color: 'accent', width: 2.5 });
    v.legend([['red', 'one after another'], ['accent', 'in rounds']]);
    const stuck = at === 5, finished = runs[at].status === 'acc' && naive[at] === runs[at].steps; text = `After ${num(b)} steps: one after another has printed **${count}**, in rounds **${k}** (${many(n, 'round')} finished).\n${stuck ? 'The first way is inside the run on string 5, which never stops: no later string will ever be tried.' : finished ? `The first way has just finished string ${at}; string ${at + 1} is next.` : `The first way is still busy with string ${at}.`}`;
  }

  /** The strings in the order of printing; empty boxes wait for the next ones. */
  function drawPaper(seen, col) {
    const per = Math.max(3, Math.floor((K.width - 12) / 66)), w = (K.width - 12) / per, rows = Math.ceil(30 / per), h = Math.max((Q.height - 12) / rows, 46), c = K.ctx; fit(K, rows * h + 12);
    for (let j = 0; j < 30; j++) { const p = seen[j], X = 6 + (j % per) * w, Y = 6 + Math.floor(j / per) * h, name = p ? col(p) : 'faint'; c.fillStyle = v.color(name, p ? 0.16 : 0.05); c.fillRect(X + 2, Y + 2, w - 4, h - 4); c.strokeStyle = v.color(name, p ? 0.7 : 0.3); c.lineWidth = name === 'green' ? 2 : 1; c.strokeRect(X + 2, Y + 2, w - 4, h - 4);
      if (p) { K.textPx(M.show(M.stringAt(p.i)), X + w / 2, Y + h / 2 - 7, { align: 'center', size: 13, weight: 700, halo: false }); K.textPx(`place ${p.i}`, X + w / 2, Y + h / 2 + 10, { align: 'center', size: 12, color: 'muted', halo: false }); } }
  }
  function drawAsk() {
    const list = source.value === 'length' ? pals.map((i) => ({ i })) : data('k').prints, k = upto.value, a = ask.value, seen = list.slice(0, k), pos = seen.findIndex((p) => p.i === a), last = Math.max(...seen.map((p) => p.i)); Q.setView([0, Math.max(10, k) + 1], [0, Math.max(18, last, a) * 1.12]);
    Q.setTitle(source.value === 'length' ? 'Printer of the palindromes, in length order' : 'Printer of the 5i + 1 machine, in rounds');
    Q.hline(a, { color: 'gold', width: 2.5 }); Q.path(seen.map((p, j) => [j + 1, p.i]), { color: 'accent', width: 1, alpha: 0.4 }); const col = (p) => (p.i === a ? 'green' : p.i > a ? 'teal' : 'accent'); seen.forEach((p, j) => Q.dot(j + 1, p.i, { color: col(p), r: p.i === a ? 8 : 4.5 }));
    drawPaper(seen, col);
    v.legend([['gold', 'the place you ask for'], ...(seen.some((p) => p.i < a) ? [['accent', 'printed, an earlier place', { dot: true }]] : []), ...(seen.some((p) => p.i > a) ? [['teal', 'printed, a later place', { dot: true }]] : []), ...(pos >= 0 ? [['green', 'found', { dot: true }]] : [])]);
    const s = M.show(M.stringAt(a)), beyond = seen.filter((p) => p.i > a).length;
    text = pos >= 0 ? `**Yes:** ${s} was printed as number ${pos + 1}.` : source.value === 'length' ? (last > a ? `**No:** the printer has already passed the place of ${s} and never goes back.` : `No answer yet: the printer has not reached the place of ${s}. It will.`) : `**No answer:** ${s} has not been printed.${beyond ? ` ${beyond === 1 ? 'One later string has' : `${beyond} later strings have`}, but that proves nothing here.` : ''}`;
  }
  v.render(() => { const m = mode.value; [G, L].forEach((s) => show(s, m === 'dove')); [W, C].forEach((s) => show(s, m === 'naive')); [K, Q].forEach((s) => show(s, m === 'ask')); vis([steps], m === 'dove'); vis([budget], m === 'naive'); vis([source, ask, upto], m === 'ask'); ({ dove: drawDove, naive: drawNaive, ask: drawAsk })[m](); });
  v.readout(() => text);
}

/* ── 7.8 ── */
const MACH = { two: { m: M.ANBN, letters: '01', first: '000111', word: (n) => '0'.repeat(n) + '1'.repeat(n), len: 2, sizes: [1, 2, 4, 8, 16, 32] }, three: { m: M.ABC1, letters: 'abc', first: 'aabbcc', word: LANGS.abc.word, len: 3, sizes: [1, 2, 4, 8, 16] } };
const DEV = { ab: 'One stack, a against b', bc: 'One stack, b against c', two: 'Two stacks', queue: 'One queue' };
export function storeViz(v) {
  const G = v.stage({ title: 'The tape and what holds it', axes: false, height: 380, minWidth: 285, weight: 1.35 });
  const P = panel(v, 'Work on accepted words', { xlog: true, ylog: true, height: 380, x: [1.7, 80], y: [0.8, 2e5], xlabel: 'length of the word', ylabel: 'count' });
  const H = panel(v, 'Height of the one stack', { height: 340, x: [0, 12], y: [0, 7], xlabel: 'letters read', ylabel: 'height' });
  const K = panel(v, 'Accepted words', { x: [-0.5, 8.5], y: [-0.5, 8.5], xlabel: 'number of b', ylabel: 'number of c', xticks: [0, 2, 4, 6, 8], yticks: [0, 2, 4, 6, 8], height: 340 });
  const mode = v.select('show', [{ value: 'stacks', label: 'two stacks' }, { value: 'queue', label: 'one queue' }, { value: 'one', label: 'is one stack enough?' }], 'stacks', { onChange: () => load() });
  const lang = v.select('machine for', [{ value: 'two', label: '0ⁿ1ⁿ' }, { value: 'three', label: 'aⁿbⁿcⁿ' }], 'two', { onChange: () => { word.set(MACH[lang.value].first); load(); } });
  const word = wordInput(v, 'word', MACH.two.first, () => MACH[lang.value].letters, () => 9, () => load());
  const steps = v.steps({ frames: nothing, counter: 'frame', speed: 2, note: false });
  const dev = v.select('store', [{ value: 'ab', label: 'stack: a against b' }, { value: 'bc', label: 'stack: b against c' }, { value: 'two', label: 'two stacks' }, { value: 'queue', label: 'queue' }], 'ab');
  const na = v.slider('number of a', 0, 6, 3, { int: true }), nb = v.slider('number of b', 0, 8, 3, { int: true }), nc = v.slider('number of c', 0, 8, 5, { int: true });
  let run;
  function load() {
    const { m } = MACH[lang.value], w = word.word, tm = M.run1(m, w, { trace: true }), two = M.twoStacks(m, w, { trace: true }), queue = M.oneQueue(m, w, { trace: true });
    run = { w, tm, two, queue, frames: mode.value === 'queue' ? queue.trace : two.trace }; steps.speed = mode.value === 'queue' ? 4 : 2; steps.reset(run.frames.map(() => ({})));
  }
  load(); steps.set(9);
  const curves = memo((id) => MACH[id].sizes.map((n) => { const w = MACH[id].word(n), a = M.twoStacks(MACH[id].m, w); return { len: MACH[id].len * n, tm: a.steps, two: a.ops, queue: M.oneQueue(MACH[id].m, w).ops }; }));
  let text = '';
  const span = () => { let lo = 0, hi = Math.max(0, run.w.length - 1); for (const f of run.tm.trace) { lo = Math.min(lo, f.h); hi = Math.max(hi, f.h); } return [lo, hi]; };
  const letter = (s) => (s === B ? '␣' : s);
  function drawTape(f) { const [lo, hi] = span(), n = hi - lo + 1, c = clamp(Math.floor((G.width - 20) / n), 14, 32), x0 = (G.width - n * c) / 2; G.textPx(`Turing machine, state ${f.q === 'acc' ? 'accept' : f.q}`, G.width / 2, 12, { align: 'center', size: 12.5 });
    for (let p = lo; p <= hi; p++) { const on = p === f.h, s = f.tape.get(p) ?? B, X = x0 + (p - lo) * c; cell(v, G, X, 36, c, s === B ? '' : s, p < f.h ? 'accent' : 'orange', { fill: on ? 0.42 : 0.14, bold: on ? 2 : 1 }); if (on) headMark(v, G, X + c / 2, 35, 'gold'); } }
  function drawStacks() {
    fit(G, G.width < 420 ? 400 : 380);
    const f = run.two.trace[steps.i], t = run.tm.trace[steps.i], most = Math.max(...run.two.trace.map((g) => Math.max(g.L.length, g.R.length))), c = clamp((G.height - 116) / Math.max(6, most), 14, 34); drawTape(t);
    const base = G.height - 28, pile = (arr, X, col, name) => { arr.forEach((s, i) => { const top = i === arr.length - 1; cell(v, G, X - c / 2, base - (i + 1) * c, c, letter(s), col, { fill: top ? 0.42 : 0.14, bold: top ? 2 : 1 }); }); G.ctx.fillStyle = v.color(col); G.ctx.fillRect(X - c / 2 - 6, base, c + 12, 2.5); G.textPx(name, X, base + 14, { align: 'center', size: 12, color: col, weight: 600 }); if (!arr.length) G.textPx('empty', X, base - 12, { align: 'center', size: 12, color: 'muted' }); };
    const xl = Math.max(38, G.width * 0.16), xr = G.width - xl; pile(f.L, xl, 'accent', 'left stack'); pile(f.R, xr, 'orange', 'right stack');
    G.textPx(f.did ? 'this step' : 'start: word on the right', G.width / 2, 104, { align: 'center', size: 12, color: 'muted' }); (f.did || []).forEach((d, i) => G.textPx(d, G.width / 2, 126 + i * 20, { align: 'center', size: 13, weight: 600, color: d.includes('left') ? 'accent' : 'orange' }));
    return `Step ${steps.i} of the Turing machine: **${many(f.ops, 'push or pop', 'pushes and pops')}** so far.`;
  }
  /** Which side of the head each symbol of the queue belongs to. */
  const sides = (Q) => { const first = Q.find((s) => s === '$' || s === '@'); let side = first === '$' ? 'orange' : 'accent'; return Q.map((s) => { if (s === '$') { side = 'accent'; return 'muted'; } if (s === '@') { side = 'orange'; return 'pink'; } return side; }); };
  function drawRing() {
    fit(G, G.width < 420 ? 400 : 380);
    const f = run.queue.trace[steps.i]; drawTape(run.tm.trace[f.note === 'turn' ? f.n - 1 : f.n]);
    const N = Math.max(f.Q.length + 1, 8), cy = (G.height + 76) / 2 + 6, r = Math.min(G.width / 2 - 26, (G.height - 76) / 2 - 30), c = clamp((2 * Math.PI * r) / (N + 1) * 0.8, 14, 32), cx = G.width / 2, col = sides(f.Q);
    const at = (i) => { const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / N; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    G.ctx.strokeStyle = v.color('faint', 0.8); G.ctx.lineWidth = 1.5; G.ctx.beginPath(); G.ctx.arc(cx, cy, r, 0, 7); G.ctx.stroke();
    f.Q.forEach((s, i) => { const [x, y] = at(i); G.ctx.fillStyle = v.color('panel'); G.ctx.fillRect(x - c / 2, y - c / 2, c, c); cell(v, G, x - c / 2, y - c / 2, c, letter(s), col[i], { fill: i === 0 ? 0.42 : 0.16, bold: i === 0 ? 2 : 1 }); });
    const [fx, fy] = at(0); G.textPx('front', cx + (fx - cx) * 0.62, cy + (fy - cy) * 0.68, { align: 'center', size: 12, color: 'muted' });
    if (f.Q.length) { const [bx, by] = at(f.Q.length - 1); if (f.Q.length > 2) G.textPx('back', cx + (bx - cx) * 0.62, cy + (by - cy) * 0.68, { align: 'center', size: 12, color: 'muted' }); }
    cell(v, G, cx - 15, cy - 15, 30, f.hold === '$' ? '$' : letter(f.hold ?? ''), 'gold', { fill: 0.35, bold: 2 }); G.textPx(f.note === 'turn' ? 'held while turning' : 'under the head', cx, cy + 27, { align: 'center', size: 12, color: 'muted' });
    return `Step ${f.note === 'turn' ? `${f.n} under way` : `${f.n} done`}: **${many(f.ops, 'removal')}** from the queue so far.`;
  }
  /** Returns whether a ring could be drawn: a log scale has no place for lengths below 2 or for a count of 0. */
  function drawWork(key) {
    let ring = false;
    const id = lang.value, C = curves(id, id), rows = [['tm', 'ink'], ['two', 'teal'], ['queue', 'purple']], mine = { tm: run.tm.steps, two: run.two.ops, queue: run.queue.ops };
    P.setTicks(id === 'two' ? [2, 4, 8, 16, 32, 64] : [3, 6, 12, 24, 48], undefined);
    for (const [k, col] of rows) { P.path(C.map((p) => [p.len, p[k]]), { color: col, width: k === key ? 3 : 1.6 }); P.dots(C.map((p) => [p.len, p[k]]), { color: col, r: 3 }); if (run.w.length >= 2 && mine[k] >= 1) { ring = true; P.dot(run.w.length, mine[k], { color: 'gold', r: 6, hollow: true }); } }
    return ring;
  }
  const grid = memo((id, i) => { const out = []; for (let j = 0; j <= 8; j++) for (let k = 0; k <= 8; k++) out.push([j, k, judge(id, 'a'.repeat(i) + 'b'.repeat(j) + 'c'.repeat(k))]); return out; });
  const judge = (id, w) => (id === 'ab' ? M.oneStack(M.STACK_AB, w) : id === 'bc' ? M.oneStack(M.STACK_BC, w) : id === 'two' ? M.twoStacks(M.ABC1, w) : M.oneQueue(M.ABC1, w)).status === 'acc';
  function drawOne() {
    const id = dev.value, i = na.value, j = nb.value, k = nc.value, one = id === 'ab' || id === 'bc', w = 'a'.repeat(i) + 'b'.repeat(j) + 'c'.repeat(k); show(H, one);
    K.setTitle(`${DEV[id]}: accepted words with ${i} a`); let wrong = 0, right = 0;
    for (const [x, y, ok] of grid(`${id}${i}`, id, i)) { const truth = x === i && y === i; if (ok && !truth) wrong++; if (ok && truth) right++; K.rect(x - 0.46, y - 0.46, x + 0.46, y + 0.46, { color: ok ? (truth ? 'green' : 'red') : 'faint', fill: ok ? (truth ? 'green' : 'red') : 'faint', fillAlpha: ok ? 0.7 : 0.12, width: 1 }); }
    K.dot(j, k, { color: 'gold', r: 7, hollow: true });
    if (one) { const r = M.oneStack(id === 'ab' ? M.STACK_AB : M.STACK_BC, w), top = Math.max(2, i + j + k); H.setView([-0.02 * top, top * 1.02], [-0.25, 9]); H.vband(0, i, { color: 'accent', alpha: 0.12 }); H.vband(i, i + j, { color: 'orange', alpha: 0.12 }); H.vband(i + j, i + j + k, { color: 'teal', alpha: 0.12 }); H.path(r.heights.map((y, x) => [x, y]), { color: 'purple', width: 3 }); H.dots(r.heights.map((y, x) => [x, y]), { color: 'purple', r: 3.5 }); if (r.read < w.length) H.dot(r.read, r.heights.at(-1), { color: 'red', r: 7, hollow: true }); run.stop = r.read < w.length; } else run.stop = false;
    v.legend([...(right ? [['green', 'accepted, rightly', { area: true }]] : []), ...(wrong ? [['red', 'accepted, wrongly', { area: true }]] : []), ...(run.stop ? [['red', 'red ring: no rule, reject', { dot: true }]] : []), ['faint', 'rejected', { area: true }], ['gold', 'your word', { dot: true }], ...(one ? [['purple', 'height of the stack'], ...(i ? [['accent', 'reading a', { area: true }]] : []), ...(j ? [['orange', 'reading b', { area: true }]] : []), ...(k ? [['teal', 'reading c', { area: true }]] : [])] : [])]);
    const ok = judge(id, w), truth = i === j && j === k; const name = `${i} a, ${j} b, ${k} c`;
    text = `${name}: **${ok ? 'accepted' : 'rejected'}**, ${ok === truth ? 'rightly' : 'wrongly'}. In this picture the machine accepts ${many(right + wrong, 'word')}, ${wrong ? `${wrong} of them wrongly` : 'none wrongly'}.`;
  }
  v.render(() => {
    const m = mode.value, one = m === 'one'; [G, P].forEach((s) => show(s, !one)); [H, K].forEach((s) => show(s, one)); vis([lang, word, steps], !one); vis([dev, na, nb, nc], one);
    if (one) { drawOne(); return; }
    const line = m === 'stacks' ? drawStacks() : drawRing(), ring = drawWork(m === 'stacks' ? 'two' : 'queue');
    const Q = m === 'queue' ? run.queue.trace[steps.i] : null, here = Q ? new Set(sides(Q.Q)) : null, t = Q ? run.tm.trace[Q.note === 'turn' ? Q.n - 1 : Q.n] : null;
    v.legend([...(!Q || here.has('accent') || t.h > 0 ? [['accent', 'cells left of the head']] : []), ['orange', 'head cell and cells to the right'], ['gold', m === 'stacks' ? 'head' : 'head, symbol held'], ...(ring ? [['gold', `rings: your word${run.tm.status === 'rej' ? ' (rejected)' : ''}`, { dot: true }]] : []), ...(m === 'queue' && run.queue.trace[steps.i].Q.includes('$') ? [['muted', '$ joins the two ends', { area: true }]] : []), ...(m === 'queue' && run.queue.trace[steps.i].Q.includes('@') ? [['pink', '@ ends the turn', { area: true }]] : []), ['ink', 'Turing machine steps'], ['teal', 'pushes and pops'], ['purple', 'queue removals']]);
    const st = { acc: 'accept', rej: 'reject' }[run.tm.status], pre = word.cut ? `Read as ${eps(run.w)} (letters ${[...MACH[lang.value].letters].join(', ')}, at most 9). ` : '';
    text = `${pre}${line}${steps.atEnd ? ` Both machines ${st}.` : ''}\nWhole run: ${many(run.tm.steps, 'machine step')}, ${many(run.two.ops, 'push or pop', 'pushes and pops')}, ${many(run.queue.ops, 'queue removal')}.`;
  });
  v.readout(() => text);
}
