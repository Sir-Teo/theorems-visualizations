// Visualizations for TOC 7.1 to 7.4. Models: ch07a.model.shared.js; data: ch07.data.shared.js.
import * as M from './ch07a.model.shared.js';

const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
const { memo } = M;
const num = (x) => Math.round(x).toLocaleString('en-US');
const plural = (n, one, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
const glyph = (a) => (a === M.BLANK ? '␣' : a);
const word = (w) => (w === '' ? 'ε' : w);
const said = (w) => (w === '' ? 'the empty word' : w);
/** A count that changes only at whole steps, drawn as a staircase. */
const stairs = (ys) => ys.flatMap((y, t) => (t ? [[t, ys[t - 1]], [t, y]] : [[0, y]]));
/** A note for the readout when some of the typed text was not used. */
const cut = (input, max, name) => (M.clean(input.value, max) === String(input.value) ? '' : ` (Only the first ${name} 0s and 1s are used.)`);
const DIR = { L: 'goes left', R: 'goes right', S: 'stays' };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', power = (n) => `0${SUP[n]}1${SUP[n]}`;
/** One colour per state, the same in 7.1 and 7.2. */
const STATE = { q0: 'blue', q1: 'orange', q2: 'purple', q3: 'teal', acc: 'green' };
const canvasBox = (s, v, x, y, w, h, { fill, alpha = 1, stroke, width = 1 } = {}) => {
  const c = s.ctx; if (fill) { c.fillStyle = v.color(fill, alpha); c.fillRect(x, y, w, h); }
  if (stroke) { c.strokeStyle = v.color(stroke); c.lineWidth = width; c.strokeRect(x, y, w, h); }
};
/** A strip of tape in pixels with the head above it. Only the cells that fit are drawn, around the head. */
function tape(s, v, conf, { color, label, size = 40, min = 20, y, from, to, tint }) {
  const W = s.width - 16, all = to - from + 1, cell = Math.max(min, Math.min(size, W / all)), fit = Math.min(all, Math.floor(W / cell));
  let a = from; if (fit < all) a = Math.max(from, Math.min(to - fit + 1, conf.h - Math.floor(fit / 2)));
  const x0 = (s.width - fit * cell) / 2, X = (c) => x0 + (c - a) * cell, inside = (c) => c >= a && c < a + fit;
  for (let c = a; c < a + fit; c++) {
    const sym = conf.cells[c - conf.lo] ?? M.BLANK, on = c === conf.h, col = tint?.(sym);
    canvasBox(s, v, X(c), y, cell, cell, { fill: on ? color : col, alpha: on ? 0.28 : 0.22, stroke: 'faint' });
    if (sym !== M.BLANK) s.textPx(sym, X(c) + cell / 2, y + cell / 2 + 1, { align: 'center', size: Math.min(18, cell * 0.62), weight: 600, halo: false });
  }
  if (fit < all) { if (a > from) s.textPx('‹', 1, y + cell / 2, { size: 14, color: 'muted' }); if (a + fit <= to) s.textPx('›', s.width - 1, y + cell / 2, { size: 14, color: 'muted', align: 'right' }); }
  if (inside(conf.h)) {
    const x = X(conf.h) + cell / 2, c = s.ctx; c.strokeStyle = v.color(color); c.lineWidth = 2.5; c.strokeRect(X(conf.h), y, cell, cell); c.fillStyle = v.color(color); c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x - 7, y - 14); c.lineTo(x + 7, y - 14); c.closePath(); c.fill();
    const half = Math.max(18, label.length * 4.2 + 6), cx = Math.max(half + 2, Math.min(s.width - half - 2, x)); s.textPx(label, cx, y - 26, { align: 'center', size: 14, weight: 700, color });
  }
  return y + cell;
}
/** The rule that a configuration will use next. */
const ruleAt = (rules, c) => rules.findIndex((r) => r[0] === c.q && r[1] === (c.cells[c.h - c.lo] ?? M.BLANK));

/* ── 7.1 ── */
const NODES = { q0: [1.5, 4.5], q1: [8.3, 4.5], q2: [8.3, 1.5], q3: [1.5, 1.5], acc: [4.9, 1.5] };
const IDLE = { keep: 'the rule already writes what it reads', stay: 'the rule already keeps its state', flip: 'the rule does not move' };
const NAMES = { none: 'as it is', drop: 'delete it', flip: 'move the other way', keep: 'do not write', stay: 'keep the old state' };
export function machineViz(v) {
  const rebuild = () => { S.reset(); };
  const mode = v.select('show', [{ value: 'step', label: 'step the machine' }, { value: 'break', label: 'break a rule' }], 'step', { onChange: () => rebuild() });
  const input = v.input('your word (0s and 1s, up to 10)', '0011', { width: 150, onChange: () => rebuild() });
  const rule = v.slider('rule to change', 1, M.ZIGZAG.length, 2, { step: 1, int: true, fmt: (i) => { const r = M.ZIGZAG[Math.round(i) - 1]; return `${r[0]} reads ${glyph(r[1])}`; }, onChange: () => rebuild() });
  const change = v.select('change', M.CHANGES.map((value) => ({ value, label: NAMES[value] })), 'stay', { onChange: () => rebuild() });
  const T = v.stage({ title: 'The tape', axes: false, height: 112, full: true });
  const D = v.stage({ title: 'The states', x: [0, 10], y: [0, 6.3], equal: true, axes: false, height: 320, minWidth: 285 });
  const R = v.stage({ title: 'The table: eleven rules', axes: false, height: 320, minWidth: 285 });
  const G = v.stage({ title: 'All 63 words of up to five letters', axes: false, height: 320, minWidth: 285 });
  const now = () => { const brk = mode.value === 'break', i = Math.round(rule.value) - 1, ch = brk ? change.value : 'none', w = M.clean(input.value, 10); return { brk, i, ch, w, idle: M.idle(i, ch), key: `${i}|${ch}` }; };
  const machine = memo((i, ch) => { const rules = M.broken(i, ch); return { rules, m: M.build(rules, 'q0') }; }), run = memo((m, w) => M.runTM(m, w, { trace: M.CAP + 1, maxSteps: M.CAP }));
  const table = memo((m) => M.words(8).map((w) => M.judge(m, w))), current = () => { const s = now(), { rules, m } = machine(s.key, s.i, s.ch); return { ...s, rules, m, r: run(`${s.key}|${s.w}`, m, s.w) }; };
  const S = v.steps({ frames: () => current().r.trace, speed: 2.5, note: false, label: 'Step through the run', counter: 'row', still: 5 });
  const setWord = (w) => { input.set(w); rebuild(); };
  const next = v.button('next wrong word', () => { const s = current(), bad = table(s.key, s.m).filter((x) => !x.ok).map((x) => x.w); if (bad.length) setWord(bad[(bad.indexOf(s.w) + 1) % bad.length]); });
  const tileAt = (px, py) => { const c = Math.floor(px / (G.width / 7)), r = Math.floor(py / (G.height / 9)); return M.words(5)[r * 7 + c]; };
  G.onClick((x, y) => { const w = tileAt(G.X(x), G.Y(y)); if (w !== undefined) setWord(w); });
  const legend = legends(v); let read = '';
  v.render(() => {
    const s = current(), { r, rules, brk } = s, conf = S.frame.q ? S.frame : r.trace[0], at = S.i, last = at >= r.trace.length - 1, k = ruleAt(rules, conf), color = STATE[conf.q], name = conf.q === 'acc' ? 'accept' : conf.q, wide = Math.max(7, s.w.length);
    vis([rule, change], brk); vis([next], brk && table(s.key, s.m).some((x) => !x.ok)); show(D, !brk); show(G, brk);
    legend([...['q0', 'q1', 'q2', 'q3'].map((q) => [STATE[q], `state ${q}`]), ['green', brk ? 'accept; rightly accepted' : 'accept'], brk && ['muted', 'rightly rejected', { area: true }], brk && s.w.length <= 5 && ['ink', 'framed: the word on the tape'], brk && s.ch !== 'none' && !s.idle && ['red', table(s.key, s.m).slice(0, 63).some((x) => !x.ok && x.got !== 'loop') ? 'the changed rule; a wrong answer' : 'the changed rule'], brk && table(s.key, s.m).slice(0, 63).some((x) => x.got === 'loop') && ['gold', 'no answer: the run repeats for ever']]);
    tape(T, v, conf, { color, label: name, y: 38, from: -1, to: wide, size: Math.min(40, T.height - 44) });
    // the diagram
    if (!brk) {
      const active = k >= 0 && !last ? rules[k] : null, hot = (q, p, a) => active && active[0] === q && active[4] === p && (!a || a.includes(active[1])), style = (on, q) => ({ color: on ? STATE[q] : 'muted', width: on ? 4 : 1.5, head: 10 });
      const edge = (q, p, text, tx, ty, align = 'center') => { const [a, b] = [NODES[q], NODES[p]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], on = hot(q, p); D.arrow(a[0] + 0.68 * u[0], a[1] + 0.68 * u[1], b[0] - 0.72 * u[0], b[1] - 0.72 * u[1], style(on, q)); D.text(text, tx, ty, { size: 13, align, color: on ? STATE[q] : 'ink', weight: on ? 700 : 500 }); };
      const loop = (q, up, text) => { const [x, y] = NODES[q], g = up ? 1 : -1, on = hot(q, q); D.path(Array.from({ length: 25 }, (_, i) => { const b = Math.PI * 1.5 + 0.55 + (i / 24) * (2 * Math.PI - 1.1); return [x + 0.42 * Math.cos(b), y + g * (0.95 + 0.42 * Math.sin(b))]; }), style(on, q)); D.arrow(x - 0.36, y + g * 0.85, x - 0.24, y + g * 0.62, style(on, q)); D.text(text, x + (x > 5 ? -0.6 : 0.6), y + g * 1.12, { size: 13, align: x > 5 ? 'right' : 'left', color: on ? STATE[q] : 'ink', weight: on ? 700 : 500 }); };
      edge('q0', 'q1', '0→X R', 4.9, 4.86); edge('q1', 'q2', '1→Y L', 8.1, 3, 'right'); edge('q2', 'q0', 'X R', 6.1, 2.95); edge('q0', 'q3', 'Y R', 1.68, 3, 'left'); edge('q3', 'acc', '␣', 3.2, 2); edge('q0', 'acc', '␣', 3.75, 2.95, 'left'); loop('q1', true, '0 R,  Y R'); loop('q2', false, '0 L,  Y L'); loop('q3', false, 'Y R');
      for (const [q, [x, y]] of Object.entries(NODES)) { const on = conf.q === q; D.circle(x, y, 0.62, { color: STATE[q], width: on ? 4 : 2, fill: STATE[q], fillAlpha: on ? 0.4 : 0.08 }); D.text(q === 'acc' ? 'yes' : q, x, y, { align: 'center', size: 14, weight: 700, halo: false }); }
    }
    // the table
    const W = R.width, row = (R.height - 4) / 12, cols = [0.03, 0.2, 0.37, 0.55, 0.75].map((f) => f * W); ['state', 'reads', 'writes', 'moves', 'next'].forEach((t, i) => R.textPx(t, cols[i], row / 2, { size: 12.5, color: 'muted' }));
    M.ZIGZAG.forEach((old, i) => {
      const y = (i + 1) * row, gone = s.ch === 'drop' && i === s.i, changed = brk && i === s.i && s.ch !== 'none' && !s.idle, now_ = gone ? old : (s.ch === 'drop' && i > s.i ? rules[i - 1] : rules[i]), on = !last && k >= 0 && rules[k] === now_;
      if (on) canvasBox(R, v, 0, y, W, row, { fill: STATE[old[0]], alpha: 0.25 });
      [now_[0], glyph(now_[1]), glyph(now_[2]), { L: 'left', R: 'right', S: 'stay' }[now_[3]], now_[4] === 'acc' ? 'accept' : now_[4]].forEach((t, j) => R.textPx(t, cols[j], y + row / 2, { size: 13.5, weight: on ? 700 : 500, color: changed ? 'red' : j === 0 ? STATE[old[0]] : j === 4 ? STATE[now_[4]] : 'ink', halo: false }));
      if (gone) { const c = R.ctx; c.strokeStyle = v.color('red'); c.lineWidth = 2; c.beginPath(); c.moveTo(0, y + row / 2); c.lineTo(W * 0.93, y + row / 2); c.stroke(); }
    });
    if (brk) {
      const all = table(s.key, s.m), cw = G.width / 7, rh = G.height / 9;
      all.slice(0, 63).forEach((x, i) => { const px = (i % 7) * cw, py = Math.floor(i / 7) * rh, col = x.ok ? (x.got === 'acc' ? 'green' : 'muted') : x.got === 'loop' ? 'gold' : 'red', mine = x.w === s.w; canvasBox(G, v, px + 1.5, py + 1.5, cw - 3, rh - 3, { fill: col, alpha: x.ok && x.got !== 'acc' ? 0.14 : 0.55 }); if (mine) canvasBox(G, v, px + 1.5, py + 1.5, cw - 3, rh - 3, { stroke: 'ink', width: 2.5 }); G.textPx(word(x.w), px + cw / 2, py + rh / 2 + 1, { size: 12, align: 'center', halo: false, weight: mine ? 700 : 500 }); });
    }
    const end = r.status === 'acc' ? 'accepted' : r.status === 'rej' ? 'rejected' : r.status === 'loop' ? 'never answered' : `still running after ${M.CAP} steps`, right = r.status === (M.isPair(s.w) ? 'acc' : 'rej'), sym = conf.cells[conf.h - conf.lo], q = k >= 0 ? rules[k] : null;
    const step = !last ? `${at === 0 ? 'Start' : `After ${plural(at, 'step')}`}: ${conf.q} reads ${glyph(sym)}, writes ${glyph(q[2])}, ${DIR[q[3]]}${q[4] === 'acc' ? ' and accepts' : q[4] === conf.q ? ', keeps its state' : `, turns to ${q[4]}`}.` : r.status === 'acc' ? `Accepted after ${plural(r.steps, 'step')}.` : r.status === 'rej' ? `After ${plural(r.steps, 'step')} there is no rule for ${conf.q} reading ${glyph(sym)}: rejected.` : r.status === 'loop' ? `After ${plural(r.steps, 'step')} an earlier row is back, exactly: it repeats for ever.` : `Still running after ${M.CAP} steps.`;
    if (brk) { const all = table(s.key, s.m), a = all.slice(0, 63).filter((x) => !x.ok).length, b = all.filter((x) => !x.ok).length; read = `${s.idle ? `**This change alters nothing:** ${IDLE[s.ch]}.` : `Wrong on **${a} of 63** words shown, and on ${b} of the 511 words of up to eight letters.`}\n${said(s.w)[0].toUpperCase() + said(s.w).slice(1)}: ${end}${right ? ', as it should be' : `; it should be ${M.isPair(s.w) ? 'accepted' : 'rejected'}`}. ${step}${cut(input, 10, 'ten')}`; }
    else read = `${step}\nWhole run on ${said(s.w)}: ${end} after ${plural(r.steps, 'step')}.${cut(input, 10, 'ten')}`;
  });
  v.readout(() => read);
}

/* ── 7.2 ── */
const SHADE = { 0: 0.07, 1: 0.2, X: 0.42, Y: 0.62 };
const SHAPES = {
  zigzag: { label: 'equal blocks (7.1)', word: (n) => '0'.repeat(n) + '1'.repeat(n), rows: (L) => (L * L) / 2 + L + 2, text: 'L²/2 + L + 2', heads: STATE },
  palin: { label: 'palindrome', word: (n) => '0'.repeat(2 * n), rows: (L) => ((L + 1) * (L + 2)) / 2 + 1, text: '(L + 1)(L + 2)/2 + 1' },
  parity: { label: 'even number of 1s', word: (n) => '01'.repeat(n), rows: (L) => L + 2, text: 'L + 2' },
};
export function historyViz(v) {
  const rebuild = () => S.reset(), mode = v.select('show', [{ value: 'rule', label: 'the local rule' }, { value: 'forged', label: 'find the forged row' }, { value: 'far', label: 'from far away' }], 'rule', { onChange: () => rebuild() });
  const input = v.input('your word (0s and 1s, up to 6)', '0011', { width: 130, onChange: () => rebuild() }), cell = v.slider('middle cell of the three', M.STRIP[0], M.STRIP[1], 1, { step: 1, int: true });
  const check = v.toggle('compare every pair of rows', false), shape = v.select('machine', Object.entries(SHAPES).map(([value, x]) => ({ value, label: x.label })), 'zigzag'), half = v.slider('length of the word', 2, 28, 16, { step: 2, int: true });
  let seed = 14; const again = v.button('another forged history', () => { seed = (seed % 9999) + 1; rebuild(); }); v.shareState('forgery', { get: () => ({ seed }), validate: (d) => Number.isInteger(d?.seed) && d.seed > 0 && d.seed < 1e4, set: (d) => { seed = d.seed; rebuild(); } });
  const B = v.stage({ title: 'Nine rows of the history', axes: false, height: 440, minWidth: 285, weight: 1.6 }), O = v.stage({ title: 'All rows', axes: false, height: 440, minWidth: 200, weight: 0.6 });
  const F = v.stage({ title: 'The whole history, one line per step', axes: false, height: 430, minWidth: 285 }), P = v.stage({ title: 'How many rows', x: [0, 30], y: [0, 460], axes: 'box', gutter: true, height: 430, minWidth: 285, xlabel: 'length L of the word', ylabel: 'rows = steps + 1' });
  const zig = M.build(M.ZIGZAG, 'q0'), forged = memo((n) => M.forge(zig, n)), plain = memo((w) => ({ w, ...M.history(zig, w) }));
  const now = () => (mode.value === 'forged' ? forged(seed, seed) : plain(M.clean(input.value, 6), M.clean(input.value, 6)));
  const all = memo((h) => h.rows.map((r, t) => (t ? M.faults(zig, h.rows[t - 1], r) : [])));
  const far = memo((id, n) => { const x = SHAPES[id], m = id === 'zigzag' ? zig : M.gallery(id), r = M.runTM(m, x.word(n), { trace: 1000, maxSteps: 1000, loopCheck: false }); return r; });
  const S = v.steps({ frames: () => now().rows, speed: 2, note: false, label: 'Step through the rows', counter: 'row', start: 2, still: 2 }), legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, isFar = m === 'far'; vis([input], m === 'rule'); vis([cell, S], !isFar); vis([check, again], m === 'forged'); vis([shape, half], isFar); show(B, !isFar); show(O, !isFar); show(F, isFar); show(P, isFar); if (isFar && S.playing) S.pause();
    if (isFar) return drawFar();
    const H = now(), rows = H.rows, t = Math.min(S.i, rows.length - 1), up = rows[t], down = rows[t + 1], j = Math.round(cell.value) - M.STRIP[0], n = up.cells.length, bad = m === 'forged' && check.value ? all(`${seed}`, H) : null, says = M.local(zig, M.cellAt(up, j - 1), M.cellAt(up, j), M.cellAt(up, j + 1)), has = down && M.cellAt(down, j), agree = down && M.sameCell(says, has);
    legend([['blue', 'head in state q0'], ['orange', 'q1'], ['purple', 'q2'], ['teal', 'q3'], ['green', `${down && agree ? 'accept; the framed cell below follows' : 'accept'}`], down && ['gold', 'the three cells compared'], ['ink', 'framed at the side: the rows shown large'], ['muted', 'at the side: 0, 1, X, Y in four greys', { area: true }], ((down && !agree) || bad) && ['red', 'does not follow from the row above']]);
    // nine rows
    const left = 34, cw = (B.width - left - 12) / n, rh = (B.height - 3) / 9, first = Math.max(0, Math.min(rows.length - 9, t - 3)), X = (c) => left + c * cw, Y = (r) => (r - first) * rh;
    for (let r = first; r < Math.min(rows.length, first + 9); r++) {
      const h = rows[r]; B.textPx(String(r + 1), left - 14, Y(r) + rh / 2, { size: 12, align: 'right', color: r === t || r === t + 1 ? 'ink' : 'muted', weight: r === t || r === t + 1 ? 700 : 500 });
      for (let c = 0; c < n; c++) { const on = h.h === c, wrong = bad?.[r].includes(c); canvasBox(B, v, X(c), Y(r) + 1.5, cw, rh - 3, { fill: wrong ? 'red' : on ? STATE[h.q] : 'ink', alpha: wrong ? 0.55 : on ? 0.35 : SHADE[h.cells[c]] * 0.35 || 0.001, stroke: 'faint' }); if (on || h.cells[c] !== M.BLANK) B.textPx(glyph(h.cells[c]), X(c) + cw / 2, Y(r) + rh * (on ? 0.7 : 0.5) + 1, { size: 15, align: 'center', weight: 600, halo: false }); }
    }
    if (down) { const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1); canvasBox(B, v, X(a), Y(t) + 1.5, (b - a + 1) * cw, rh - 3, { stroke: 'gold', width: 3.5 }); canvasBox(B, v, X(j), Y(t + 1) + 1.5, cw, rh - 3, { stroke: agree ? 'green' : 'red', width: 3.5 }); }
    for (let r = first; r < Math.min(rows.length, first + 9); r++) { const h = rows[r]; B.textPx(h.q === 'acc' ? 'yes' : h.q, X(h.h) + cw / 2, Y(r) + rh * 0.29 + 1, { size: 12, align: 'center', weight: 700, halo: false }); }
    // all rows
    const oh = Math.min(16, O.height / rows.length), ow = Math.min(26, (O.width - 10) / n), ox = (O.width - ow * n) / 2; rows.forEach((h, r) => { for (let c = 0; c < n; c++) { const wrong = bad?.[r].includes(c), on = h.h === c; if (wrong || on || h.cells[c] !== M.BLANK) canvasBox(O, v, ox + c * ow, r * oh, ow, oh - 0.5, { fill: wrong ? 'red' : on ? STATE[h.q] : 'ink', alpha: wrong || on ? 0.95 : SHADE[h.cells[c]] }); } }); canvasBox(O, v, ox - 3, first * oh, ow * n + 6, Math.min(rows.length, 9) * oh, { stroke: 'ink', width: 1.5 });
    const tell = (c) => `${glyph(c.a)}${c.q ? ` under the head in state ${c.q === 'acc' ? 'accept' : c.q}` : ''}`, seen = [j - 1, j, j + 1].map((c) => { const x = M.cellAt(up, c); return `${x.q ? `[${x.q}]` : ''}${glyph(x.a)}`; }).join(' '), what = !down ? '' : `Row ${t + 1} has ${seen} around cell ${j + M.STRIP[0]}. So row ${t + 2} must have ${tell(says)} there. `;
    const total = bad ? bad.reduce((s, x) => s + (x.length ? 1 : 0), 0) : 0, where = bad ? bad.findIndex((x) => x.length) : -1;
    if (m === 'forged') read = `Claim: this history proves that ${H.w} is accepted. One row is forged.\n${down ? `${what}**${agree ? 'It has.' : `It has ${tell(has)}: forged.`}**` : 'Last row: it says yes. Go back and look for the forgery.'}${bad ? ` Of ${rows.length - 1} steps, ${total} ${total === 1 ? 'is' : 'are'} broken: into row ${where + 1}.` : ''}`;
    else read = `Row ${t + 1} of ${rows.length}: ${M.configString(up)}\n${down ? `${what}It has.` : up.q === 'acc' ? 'Last row: the machine has accepted.' : `Last row: no rule for ${up.q} reading ${glyph(up.cells[up.h])}, so the word is rejected.`}${cut(input, 6, 'six')}`;
  });
  function drawFar() {
    const id = shape.value, x = SHAPES[id], L = Math.round(half.value / 2) * 2, r = far(`${id}|${L}`, id, L / 2), rows = r.trace, lo = r.lo, n = r.hi - r.lo + 1, rh = Math.min(14, F.height / rows.length), cw = Math.min(24, (F.width - 8) / n), x0 = (F.width - cw * n) / 2;
    legend([['orange', 'the head'], ['muted', 'letters and marks', { area: true }], ['blue', 'rows counted in real runs', { dot: true }], ['gold', 'this history', { dot: true }], ['green', x.text]]);
    rows.forEach((s, k) => { for (let c = 0; c < s.cells.length; c++) { const a = s.cells[c], on = s.h === s.lo + c; if (on || a !== M.BLANK) canvasBox(F, v, x0 + (s.lo + c - lo) * cw, k * rh, cw + 0.3, Math.max(rh, 0.8), { fill: on ? 'orange' : 'ink', alpha: on ? 1 : SHADE[a] }); } });
    P.fn(x.rows, { domain: [0, 30], color: 'green', width: 2 }); for (let k = 1; k <= 14; k++) P.dot(2 * k, sizes(id, id)[k - 1], { color: 'blue', r: 4 }); P.dot(L, rows.length, { color: 'gold', r: 7 });
    read = `A word of ${L} letters gives **${num(rows.length)} rows**, ${plural(r.steps, 'step')}, on ${n} cells.\n${id === 'parity' ? 'One walk to the right: the rows grow like the length.' : 'The head goes to and fro. Doubling a long word gives nearly four times as many rows.'}`;
  }
  const sizes = memo((id) => Array.from({ length: 14 }, (_, k) => M.runTM(id === 'zigzag' ? zig : M.gallery(id), SHAPES[id].word(k + 1), { maxSteps: 1000, loopCheck: false }).steps + 1));
  v.readout(() => read);
}

/* ── 7.3 ── */
const MANNERS = { stops: 'stops on every word', runs: 'runs away', bounces: 'steps to and fro' };
const FATE = { h: 'halts', e: 'exact repeat', s: 'shifted repeat', n: 'neither' };
/** Machines shown first for each kind: the longest halting run, an exact repeat, a late shifted repeat, and one with a proof told in the text. */
export const FIRST = { h: '1RB---_1LB0RC_1LC1LA', e: '0RB1LA_0LC1RA_1LA---', s: '1RB---_1LB1RC_0LC0RB', n: '0RB1LA_1LA1RB_------' };
const LIST = Array.from({ length: M.COUNT }, (_, i) => i);
export function verdictViz(v) {
  const mode = v.select('show', [{ value: 'words', label: 'one machine, many words' }, { value: 'census', label: 'all small machines' }, { value: 'proof', label: 'look at one run' }], 'words');
  const manner = v.select('when no rule fits, the machine', Object.entries(MANNERS).map(([value, label]) => ({ value, label })), 'runs'), wait = v.slider('time limit (steps)', 0, 150, 40, { step: 1, int: true });
  const limit = v.slider('time limit for each machine (steps)', 1, 40, 10, { step: 1, int: true }), exact = v.toggle('look for exact repeats', false), shifted = v.toggle('look for shifted repeats', false);
  const kind = v.select('machine', Object.entries(FATE).map(([value, label]) => ({ value, label })), 's', { onChange: () => { pick = start(kind.value); } });
  const start = (k) => LIST.find((i) => M.codeOf(i) === FIRST[k]); let pick = start('s');
  const another = v.button('another machine of this kind', () => { const L = LIST.filter((i) => M.kindOf(i) === kind.value); pick = L[(L.indexOf(pick) + 97) % L.length]; });
  v.shareState('machine', { get: () => ({ pick }), validate: (d) => Number.isInteger(d?.pick) && d.pick >= 0 && d.pick < M.COUNT, set: (d) => { if (M.kindOf(d.pick) !== kind.value) throw new Error('The saved machine is of another kind.'); pick = d.pick; } });
  const G = v.stage({ title: '37 words', axes: false, height: 320, minWidth: 285 }), C = v.stage({ title: 'Answers so far', x: [0, 150], y: [0, 38], axes: 'box', gutter: true, height: 320, minWidth: 285, xlabel: 'time limit (steps)', ylabel: 'words' });
  const A = v.stage({ title: '5,417 machines, one square each', axes: false, height: 380, minWidth: 285 }), U = v.stage({ title: 'Machines without a verdict', x: [0, 40], y: [0, 6000], axes: 'box', gutter: true, height: 380, minWidth: 285, xlabel: 'time limit (steps)', ylabel: 'machines', yticks: [0, 1, 2, 3, 4, 5, 6].map((k) => [1000 * k, num(1000 * k)]) });
  const R = v.stage({ title: 'The run from the blank tape: row t after t steps', axes: false, height: 430, minWidth: 285, weight: 1.5 }), Q = v.stage({ title: 'Its table', axes: false, height: 430, minWidth: 280, weight: 0.7 });
  const WORDS = [...M.words(4), ...[3, 4, 5, 6, 7, 8].map(SHAPES.zigzag.word)], results = memo((k) => { const m = M.build(M.manner(k), 'q0'); return WORDS.map((w) => M.runTM(m, w, { maxSteps: 400 })); });
  const film = memo((code) => { const long = M.film(code, 60), cert = long.halts ? null : M.certificate(long.rows); return { ...long, cert }; });
  const tail = memo((e, s) => { const n = new Array(41).fill(M.COUNT); for (let i = 0; i < M.COUNT; i++) { const k = M.kindOf(i); if (k === 'h' || (k === 'e' && e) || (k === 's' && s)) for (let T = M.timeOf(i); T <= 40; T++) n[T]--; } return n; }), tail0 = tail('false|false', false, false), legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value; vis([manner, wait], m === 'words'); vis([limit, exact, shifted], m === 'census'); vis([kind, another], m === 'proof'); [G, C].forEach((s) => show(s, m === 'words')); [A, U].forEach((s) => show(s, m === 'census')); [R, Q].forEach((s) => show(s, m === 'proof'));
    if (m === 'words') {
      const r = results(manner.value, manner.value), T = Math.round(wait.value), at = (x, t) => ((x.status === 'acc' || x.status === 'rej') && x.steps <= t ? x.status : 'run'), count = (t, k) => r.filter((x) => at(x, t) === k).length, [yes, no, run] = ['acc', 'rej', 'run'].map((k) => count(T, k)), late = r.filter((x) => at(x, T) === 'run' && x.status === 'acc').length, slow = r.filter((x) => at(x, T) === 'run' && x.status === 'rej').length;
      legend([['green', 'accepted'], manner.value === 'stops' && ['red', 'rejected'], ['gold', 'still running'], ['ink', 'the time limit', { dash: true }]]);
      const cw = G.width / 7, rh = G.height / 6; r.forEach((x, i) => { const k = at(x, T), px = (i % 7) * cw, py = Math.floor(i / 7) * rh; canvasBox(G, v, px + 1.5, py + 1.5, cw - 3, rh - 3, { fill: { acc: 'green', rej: 'red', run: 'gold' }[k], alpha: k === 'run' ? 0.3 : 0.55 }); G.textPx(i < 31 ? word(WORDS[i]) : power(i - 28), px + cw / 2, py + rh / 2 + 1, { size: 13, align: 'center', halo: false }); });
      const ts = Array.from({ length: 151 }, (_, t) => t); C.path(stairs(ts.map((t) => count(t, 'run'))), { color: 'gold', width: 3 }); if (manner.value === 'stops') C.path(stairs(ts.map((t) => count(t, 'rej'))), { color: 'red', width: 3 }); C.path(stairs(ts.map((t) => count(t, 'acc'))), { color: 'green', width: 3 }); C.vline(T, { color: 'ink', dash: true, width: 1.5 });
      const never = run - late - slow; read = `After ${plural(T, 'step')}: **${yes} accepted, ${no} rejected, ${run} still running.**\n${run === 0 ? 'Every word here has its answer.' : `Of those still running, ${late} will be accepted later${manner.value === 'stops' ? ` and ${slow} rejected` : `, ${never} never answered`}. The clock cannot tell you which; the table of rules can.`}`;
    } else if (m === 'census') {
      const T = Math.round(limit.value), e = exact.value, s = shifted.value, n = M.census(T, e, s), Wd = A.width, cols = Math.ceil(Math.sqrt((M.COUNT * Wd) / A.height)), z = Math.min(Wd / cols, A.height / Math.ceil(M.COUNT / cols)), x0 = (Wd - z * cols) / 2, ctx = A.ctx;
      legend([['green', 'has halted'], ['gold', 'no verdict yet'], e && ['blue', 'never halts: exact repeat'], s && ['purple', 'never halts: shifted repeat'], (e || s) && ['muted', 'no verdict by waiting alone', { dash: true }]]);
      for (const [k, col, al] of [['h', 'green', 0.9], ['e', 'blue', 0.9], ['s', 'purple', 0.75], [null, 'gold', 0.6]]) { ctx.fillStyle = v.color(col, al); for (let i = 0; i < M.COUNT; i++) if (M.settled(i, T, e, s) === k) ctx.fillRect(x0 + (i % cols) * z, Math.floor(i / cols) * z, z * 0.88, z * 0.88); }
      if (e || s) U.path(stairs(tail0), { color: 'muted', width: 2, dash: true });
      U.path(stairs(tail(`${e}|${s}`, e, s)), { color: 'gold', width: 3 }); U.dot(T, n.open, { color: 'gold', r: 7 });
      read = `After ${plural(T, 'step')}: **${num(n.h)} halted**${e ? `, ${num(n.e)} proved endless by an exact repeat` : ''}${s ? `, ${num(n.s)} by a shifted one` : ''}, **${num(n.open)} without a verdict**.\n${T < 21 ? `Of all 5,417, ${num(1772 - n.h)} will still halt later.` : 'No machine here halts after step 21. Waiting could never show that; a proof for each of the other 3,645 does.'}`;
    } else {
      const code = M.codeOf(pick), f = film(code, code), k = M.kindOf(pick), c = f.cert, period = c ? c.to - c.from : 0, N = k === 'h' ? f.halts : Math.min(f.rows.length, c ? Math.max(16, c.to + Math.min(period, 14) + 2) : 42), rows = f.rows.slice(0, N), lo = Math.min(...rows.map((r) => r.lo)) - 1, hi = Math.max(...rows.map((r) => r.hi)) + 1, left = 30, cw = Math.min(26, (R.width - left - 4) / (hi - lo + 1)), rh = Math.min(26, R.height / N), x0 = left + (R.width - left - cw * (hi - lo + 1)) / 2, X = (q) => x0 + (q - lo) * cw, col = { A: 'blue', B: 'orange', C: 'purple' };
      legend([['ink', 'a 1 on the tape', { area: true }], ['blue', 'head in state A'], ['orange', 'state B'], ['purple', 'state C'], c && ['green', c.kind === 'e' ? 'the same row twice' : 'the same cells twice, moved along'], k === 'h' && ['red', 'no rule here: it halts']]);
      const every = [1, 2, 5, 10].find((d) => d * rh >= 15); rows.forEach((r, t) => { for (let q = lo; q <= hi; q++) { const on = r.h === q; canvasBox(R, v, X(q), t * rh, cw - 0.5, rh - 0.5, { fill: on ? col[r.q] : 'ink', alpha: on ? 0.9 : r.at(q) ? 0.45 : 0.05 }); if (on && r.at(q)) canvasBox(R, v, X(q) + cw * 0.3, t * rh + rh * 0.3, cw * 0.4, rh * 0.4, { fill: 'panel', alpha: 0.95 }); } if (t % every === 0) R.textPx(String(t), left - 6, t * rh + rh / 2 + 1, { size: 12, align: 'right', color: 'muted' }); });
      if (k === 'h') { const r = rows.at(-1); canvasBox(R, v, X(r.h) - 1, (N - 1) * rh - 1, cw + 1, rh + 1, { stroke: 'red', width: 3 }); }
      if (c) for (const [t, by] of [[c.from, 0], [c.to, c.by]]) { const r = f.rows[c.from], a = c.kind === 'e' ? lo : Math.min(r.h, c.near) + by, b = c.kind === 'e' ? hi : Math.max(r.h, c.near) + by; canvasBox(R, v, X(a) - 1, t * rh, (b - a + 1) * cw + 1, rh - 0.5, { stroke: 'green', width: 3 }); }
      const T = code.split('_'), top = 30, ch = (Q.height - top - 3) / 3, w0 = Q.width * 0.22, cwide = (Q.width - w0) / 2, mid = (a) => w0 + (a + 0.5) * cwide; ['reads 0', 'reads 1'].forEach((t, a) => Q.textPx(t, mid(a), top / 2, { size: 13, align: 'center', color: 'muted' }));
      T.forEach((p, i) => { const y = top + (i + 0.5) * ch; Q.textPx(`state ${'ABC'[i]}`, w0 / 2, y, { size: 13, align: 'center', weight: 700, color: col['ABC'[i]] }); [0, 1].forEach((a) => { const t = p.slice(3 * a, 3 * a + 3), none = t === '---'; canvasBox(Q, v, w0 + a * cwide + 3, y - ch / 2 + 3, cwide - 6, ch - 6, { stroke: 'faint' }); (none ? ['no rule', 'it halts'] : [t, `write ${t[0]}, go ${t[1] === 'L' ? 'left' : 'right'}`, `on to ${t[2]}`]).forEach((line, k, all) => Q.textPx(line, mid(a), y + (k - (all.length - 1) / 2) * 19, { size: k ? 12 : 15, align: 'center', weight: k ? 500 : 700, color: k || none ? 'muted' : 'ink' })); }); });
      read = `Machine ${code}. ${k === 'h' ? `**It halts at step ${f.halts}**${f.halts === 21 ? ', the longest run of any machine in this list that halts' : ''}.\nThe last step is the one that finds no rule.` : c?.kind === 'e' ? `**Rows ${c.from} and ${c.to} are the same**: state, tape and place.\nSo the next ${plural(period, 'step')} must repeat for ever. It never halts.` : c ? `**Row ${c.to} repeats row ${c.from}, ${plural(Math.abs(c.by), 'cell')} further ${c.by > 0 ? 'right' : 'left'}.**\nIn between, the head never went ${c.by > 0 ? 'left' : 'right'} of the first green box, and ahead of it all is blank. So it goes on for ever.` : `**No repeat of either kind** in 2,000 steps.\n${code === FIRST.n ? 'Each sweep adds one 1 to the block. That rule, true for every length, is the proof.' : 'It never halts all the same: the Coq proof settles it with another method.'}`}`;
    }
  });
  v.readout(() => read);
}

/* ── 7.4 ── */
const JOB = { inc: 'add 1 in binary', copy: 'copy a word', mul: 'multiply in unary' }, DRAFT = { one: 'draft 1: one mark', blind: 'draft 2: no last look', two: 'draft 3: two marks' };
const SAMPLES = ['001010', '001100', '000101010', '000111000', '010', '001', '011', '00100', ''], TOP = 12;
export function programViz(v) {
  const rebuild = () => S.reset(), mode = v.select('show', [{ value: 'run', label: 'run a program' }, { value: 'grow', label: 'count the steps' }, { value: 'test', label: 'test a draft' }], 'run', { onChange: () => rebuild() });
  const task = v.select('task', Object.entries(JOB).map(([value, label]) => ({ value, label })), 'inc', { onChange: () => rebuild() });
  const input = v.input('0s and 1s (up to 10; copying: 6)', '1011', { width: 150, onChange: () => rebuild() }), a = v.slider('first number', 0, 5, 3, { step: 1, int: true, onChange: () => rebuild() }), b = v.slider('second number', 0, 5, 2, { step: 1, int: true, onChange: () => rebuild() });
  const N = v.slider('a number to write', 1, 100, 25, { step: 1, int: true });
  const draft = v.select('machine for 0ⁿ1ⁿ0ⁿ', Object.entries(DRAFT).map(([value, label]) => ({ value, label })), 'one'), upTo = v.slider('test all words up to this length', 0, TOP, 5, { step: 1, int: true });
  let nth = 0; const next = v.button('show the next wrong word', () => { nth = (nth + 1) % 5000; }); v.shareState('word', { get: () => ({ nth }), validate: (d) => Number.isInteger(d?.nth) && d.nth >= 0 && d.nth < 5000, set: (d) => { nth = d.nth; } });
  const T = v.stage({ title: 'The tape', axes: false, height: 112, full: true }), H = v.stage({ title: 'Where the head is, step by step', x: [0, 10], y: [-1, 6], axes: 'box', gutter: true, height: 300, full: true, xlabel: 'steps', ylabel: 'cell of the tape' });
  const P = v.stage({ title: 'Steps measured', x: [0, 13], y: [0, 28], axes: 'box', gutter: true, height: 340, minWidth: 285, xlabel: 'length of the input', ylabel: 'steps' }), L = v.stage({ title: 'One number, two ways to write it', x: [0, 100], y: [0, 104], axes: 'box', gutter: true, height: 340, minWidth: 285, xlabel: 'the number N', ylabel: 'cells needed' });
  const W = v.stage({ title: 'Every word, one row for each length', axes: false, height: 340, minWidth: 285, weight: 1.4 }), K = v.stage({ title: 'What the machine leaves for its last look', axes: false, height: 340, minWidth: 285 });
  const now = () => { const t = task.value, x = t === 'mul' ? [Math.round(a.value), Math.round(b.value)] : M.clean(input.value, t === 'inc' ? 10 : 6); return { t, x, key: `${t}|${x}` }; }, run = memo((t, x) => M.runTask(t, x, { trace: 2000 }));
  const S = v.steps({ frames: () => { const s = now(); return run(s.key, s.t, s.x).trace; }, speed: 5, note: false, label: 'Step through the run', counter: 'row', still: 6 }), legend = legends(v), dots = Object.fromEntries(Object.keys(JOB).map((t) => [t, memo(() => M.growth(t))])), trials = {}; let read = '';
  const trial = (d, n) => (trials[`${d}${n}`] ??= M.trial(d, n));
  v.render(() => {
    const m = mode.value, s = now(), mul = s.t === 'mul', test = m === 'test'; vis([task], !test); vis([input], !test && !mul); vis([a, b], !test && mul); vis([S], m === 'run'); vis([N], m === 'grow' && s.t !== 'copy'); vis([draft, upTo, next], test); show(T, m === 'run'); show(H, m === 'run'); show(P, m === 'grow'); show(L, m === 'grow' && s.t !== 'copy'); show(W, test); show(K, test); if (m !== 'run' && S.playing) S.pause();
    if (test) return drawTest();
    const r = run(s.key, s.t, s.x), out = M.output(r), nums = mul ? `${s.x[0]} × ${s.x[1]}` : '';
    if (m === 'run') {
      const conf = S.frame.q ? S.frame : r.trace[0], at = S.i, last = at >= r.steps, job = M.jobOf(s.t, last ? r.trace[at - 1].q : conf.q), lo = Math.min(r.lo, -1), hi = r.hi + 1; legend([...M.TASKS[s.t].jobs.filter((j) => r.trace.slice(0, r.steps).some((c) => j[2].split(' ').includes(c.q))), ['gold', 'now', { dot: true }]].map(([c, l, x]) => [c, l, typeof x === 'object' ? x : {}]));
      tape(T, v, conf, { color: job[0], label: last ? 'done' : `state ${conf.q}`, y: 38, from: lo, to: hi, size: Math.min(40, T.height - 44) });
      H.setTicks(r.steps <= 12 ? Array.from({ length: r.steps + 1 }, (_, i) => i) : null, hi - lo <= 12 ? Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) : null); H.setView([-0.015 * r.steps, 1.015 * r.steps], [lo - 0.4, hi + 0.4]); let k = 0; while (k < r.steps) { const c = M.jobOf(s.t, r.trace[k].q)[0], pts = [[k, r.trace[k].h]]; while (k < r.steps && M.jobOf(s.t, r.trace[k].q)[0] === c) { k++; pts.push([k, r.trace[k].h]); } H.path(pts, { color: c, width: 2.5 }); } H.dot(at, conf.h, { color: 'gold', r: 7 });
      const result = s.t === 'inc' ? `${s.x || 'nothing'} becomes ${out}${s.x ? `, that is ${parseInt(s.x, 2)} + 1 = ${parseInt(out, 2)}` : ', the number 1'}` : s.t === 'copy' ? `${out} is on the tape` : `${nums} = ${out.length}, ${out ? 'in 1s on the tape' : 'the tape is left blank'}`, twin = mul && s.x[0] !== s.x[1] ? M.runTask('mul', [s.x[1], s.x[0]]).steps : 0, other = !twin ? '' : ` The other order, ${s.x[1]} × ${s.x[0]}, takes ${twin === r.steps ? 'just as long' : num(twin)}.`, note = mul ? '' : s.t === 'inc' ? cut(input, 10, 'ten') : cut(input, 6, 'six');
      read = `After ${plural(at, 'step')}: ${last ? 'done' : job[1]}.\nWhole run: ${result}, **${plural(r.steps, 'step')}**.${other}${note}`; return;
    }
    const D = dots[s.t](1), x = mul ? s.x[0] + s.x[1] + 2 : s.x.length, big = Math.round(N.value);
    legend([['blue', mul ? 'one pair of factors, 0 to 8' : s.t === 'copy' ? 'all inputs of that length' : 'all inputs of that length; larger dots, more inputs', { dot: true }], s.t === 'inc' && ['orange', 'mean over all inputs of that length'], ['gold', 'your input', { dot: true }], s.t !== 'copy' && ['red', 'one 1 per unit (unary)'], s.t !== 'copy' && ['teal', 'binary digits']]);
    P.setScale(mul ? { ylog: true, x: [1, 19], y: [1, 10000] } : { ylog: false, x: s.t === 'inc' ? [0, 11] : [-0.5, 8.7], y: s.t === 'inc' ? [0, 24] : [0, 175] }); D.forEach((d) => P.dot(d.x, d.steps, { color: 'blue', r: mul ? 3.5 : 2.5 + 5 * Math.sqrt(d.of) }));
    if (s.t === 'inc') P.path(Array.from({ length: 10 }, (_, i) => { const n = i + 1; return [n, D.filter((d) => d.x === n).reduce((q, d) => q + d.of * d.steps, 0)]; }), { color: 'orange', width: 2.5 }); P.dot(x, r.steps, { color: 'gold', r: 7 });
    if (s.t !== 'copy') { L.fn(M.unaryCells, { domain: [1, 100], color: 'red', width: 2.5 }); L.path(Array.from({ length: 100 }, (_, i) => [i + 1, M.binaryCells(i + 1)]), { color: 'teal', width: 2.5 }); L.dot(big, big, { color: 'red', r: 6 }); L.dot(big, M.binaryCells(big), { color: 'teal', r: 6 }); }
    const code = s.t === 'copy' ? '' : `\n${big} takes ${plural(M.unaryCells(big), 'cell')} in unary, ${M.binaryCells(big)} in binary (${big.toString(2)}).`;
    if (mul) { const same = D.filter((d) => d.x === x).map((d) => d.steps), lo = Math.min(...same), hi = Math.max(...same); read = `${nums}: input of ${x} cells, **${plural(r.steps, 'step')}**. Inputs of this length with factors up to 8 take ${lo === hi ? num(lo) : `from ${num(lo)} to ${num(hi)}`}.${code}`; }
    else if (s.t === 'inc') { const ones = s.x.length - s.x.replace(/1+$/, '').length; read = `${s.x || 'No digits'}: ${plural(s.x.length, 'digit')}, ${ones === 0 ? 'no ones' : plural(ones, 'one')} at the end, **${s.x.length} + 2 + ${ones} = ${r.steps} steps**.${cut(input, 10, 'ten')}${code}`; }
    else read = `${said(s.x)}: ${plural(s.x.length, 'letter')}, **2 × ${s.x.length + 1}² = ${r.steps} steps**. Every word of this length takes the same.${cut(input, 6, 'six')}`;
  });
  function drawTest() {
    const d = draft.value, top = Math.round(upTo.value), res = Array.from({ length: top + 1 }, (_, n) => trial(d, n)), wrong = res.flatMap((t) => t.wrong), tested = 2 ** (top + 1) - 1, list = wrong.length ? wrong : SAMPLES.filter((x) => x.length <= top), w = list[nth % list.length]; next.textContent = wrong.length ? 'show the next wrong word' : 'show another word';
    legend([['green', 'accepted, rightly'], wrong.length && ['red', 'accepted, wrongly'], ['muted', 'tested, right answer: no', { area: true }], ['blue', d === 'one' ? 'the one mark: a used 1, or a used 0 of the last block' : 'mark for a used 1'], d !== 'one' && ['orange', 'mark for a used 0 of the last block']]);
    const left = 24, right = 70, width = W.width - left - right, rh = W.height / (TOP + 1); for (let n = 0; n <= TOP; n++) {
      const y = n * rh, t = res[n]; W.textPx(String(n), left - 7, y + rh / 2, { size: 12, align: 'right', color: n <= top ? 'ink' : 'muted' }); canvasBox(W, v, left, y + 2, width, rh - 4, n <= top ? { fill: 'muted', alpha: 0.2 } : { stroke: 'faint' }); if (!t) continue;
      for (const [L_, col] of [[t.accepted, 'green'], [t.wrong, 'red']]) for (const x of L_) { const k = x ? parseInt(x, 2) : 0, p = 2 ** n, ww = Math.max(2.5, width / p), px = left + Math.min(width - ww, ((k + 0.5) / p) * width - ww / 2); canvasBox(W, v, px, y + 2, ww, rh - 4, { fill: 'panel', alpha: 1 }); canvasBox(W, v, px, y + 2, ww, rh - 4, { fill: col, alpha: 0.95 }); }
      W.textPx(t.wrong.length ? `${num(t.wrong.length)} wrong` : 'right', W.width - 2, y + rh / 2, { size: 12, align: 'right', color: t.wrong.length ? 'red' : 'muted' });
    }
    const film = (x) => { const r = M.runTM(M.draftMachine[d], x, { trace: 3000, maxSteps: 3000, loopCheck: false }), f = r.trace.find((q) => q.q === 'end' || q.q === 'skip') ?? r.trace.at(-1); return { status: r.status, tape: Array.from({ length: x.length }, (_, c) => f.cells[c - f.lo] ?? M.BLANK).join('') }; }, mine = film(w), third = w.length / 3, twin = Number.isInteger(third) ? '0'.repeat(third) + '1'.repeat(third) + '0'.repeat(third) : null, theirs = twin && twin !== w ? film(twin) : null, z = Math.min(34, (K.width - 6) / Math.max(6, w.length)), kh = K.height / 9;
    const strip = (text, y, label) => { K.textPx(label, 3, y - kh * 0.42, { size: 13, color: 'muted' }); [...text].forEach((c, i) => { canvasBox(K, v, 3 + i * z, y, z, Math.min(z, kh * 0.95), { fill: { Y: 'blue', Z: 'orange' }[c], alpha: 0.45, stroke: 'faint' }); if (c !== M.BLANK) K.textPx(c, 3 + (i + 0.5) * z, y + Math.min(z, kh * 0.95) / 2 + 1, { size: Math.min(17, z * 0.7), align: 'center', weight: 600, halo: false }); }); };
    strip(w, kh * 0.95, 'the word'); strip(mine.tape, kh * 3.05, 'tape at the last look'); if (theirs) { strip(twin, kh * 5.3, 'the right word of this length'); strip(theirs.tape, kh * 7.4, 'its tape at the last look'); }
    const should = M.isTriple(w); read = `${num(tested)} ${tested === 1 ? 'word' : 'words'} tested: ${wrong.length ? `**${plural(wrong.length, 'wrong answer')}**, the first on ${wrong[0]}.` : '**no wrong answer**. That is not yet a proof.'}\n${said(w)} is ${mine.status === 'acc' ? 'accepted' : 'rejected'}${(mine.status === 'acc') === should ? ', as it should be' : ' but should be rejected'}.${theirs && mine.status === 'acc' && !should ? theirs.tape === mine.tape ? ` Its marks look exactly like those of ${twin}.` : ' Letters it never used up are still there, unseen.' : ''}`;
  }
  v.readout(() => read);
}
