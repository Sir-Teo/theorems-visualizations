// Views for ETHICS 1.1–1.4. Models and readouts: ch01a.model.shared.js.
import * as M from './ch01a.model.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, ...o });
/** A panel drawn in pixels. Its height follows its content. */
const sheet = (v, title, o = {}) => v.stage({ title, x: [0, 1], y: [0, 1], axes: false, height: 340, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let key; return (rows) => { rows = rows.filter(Boolean); const k = JSON.stringify(rows); if (k !== key) { key = k; v.legend(rows); } }; };
const label = (button, text, off = false) => { if (button.textContent !== text) button.textContent = text; button.disabled = off; };
const whole = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
/** Give a pixel panel the height it needs on this screen. */
function tall(s, px) { const wide = s.rt?.stagesEl?.clientWidth || 600, k = wide < 560 ? Math.max(0.72, wide / 560) : 1; if (Math.abs(s.o.height * k - px) > 0.6) { s.end?.(); s.o.height = px / k; s.resize?.(); s.begin?.(); } }
/** Side by side, panels share the greatest height; stacked, each keeps its own. */
function level(...pairs) { const w = pairs[0][0].rt?.stagesEl?.clientWidth || 700, most = Math.max(...pairs.map((p) => p[1])); pairs.forEach(([s, h]) => tall(s, w > 600 ? most : h)); }
function box(v, s, x, y, w, h, { fill, alpha = 1, color, width = 1.4, dash, r = 4 } = {}) { const c = s.ctx; c.save(); c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else c.rect(x, y, w, h); if (fill) { c.fillStyle = v.color(fill, alpha); c.fill(); } if (color) { c.strokeStyle = v.color(color); c.lineWidth = width; c.setLineDash(dash || []); c.stroke(); } c.restore(); }
function rule(v, s, pts, color, width = 1.5, dash) { const c = s.ctx; c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = v.color(color); c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.restore(); }
function disc(v, s, x, y, r, color, hollow) { const c = s.ctx; c.save(); c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fillStyle = v.color(hollow ? 'panel' : color); c.fill(); c.strokeStyle = v.color(color); c.lineWidth = 2; c.stroke(); c.restore(); }
const say = (s, t, x, y, o = {}) => s.textPx(t, x, y, { size: 13, halo: false, ...o });
const tick = (v, s, x, y, color = 'ink', r = 5) => rule(v, s, [[x - r, y], [x - r * 0.25, y + r * 0.75], [x + r, y - r * 0.8]], color, 2.2);
const cross = (v, s, x, y, color = 'red', r = 4.5) => { rule(v, s, [[x - r, y - r], [x + r, y + r]], color, 2.2); rule(v, s, [[x - r, y + r], [x + r, y - r]], color, 2.2); };
/** Break a text into lines that fit a width. */
function lines(s, text, w, o = {}) { const c = s.ctx; c.save(); c.font = s._font({ size: 13, ...o }); const out = []; let row = ''; for (const word of String(text).split(' ')) { const t = row ? `${row} ${word}` : word; if (row && c.measureText(t).width > w) { out.push(row); row = word; } else row = t; } if (row) out.push(row); c.restore(); return out; }
/** Draw wrapped text from the top edge y; returns the y below it. */
function para(s, text, x, y, w, o = {}) { const size = o.size ?? 13, step = size * 1.34; const L = lines(s, text, w, o); L.forEach((t, i) => say(s, t, x, y + step * (i + 0.5), o)); return y + step * L.length; }

/* ── 1.1 ── */
const MARK_COLOR = ['muted', 'blue', 'orange', 'purple'], MARK_SHORT = ['', 'fact', 'ought', 'both'];
export function isOughtViz(v) {
  const fresh = () => M.ARGUMENTS.map(() => ({ bridge: 0, F: 0, step: 0, G: 0, C: 0, yF: false, yS: false, yG: false })); let S = fresh();
  const mode = v.select('show', [{ value: 'map', label: 'ten arguments' }, { value: 'law', label: 'break the law' }], 'map');
  const at = v.slider('argument', 1, 10, 1, { step: 1, int: true, fmt: (x) => `${Math.round(x)} of 10` }), now = () => S[at.value - 1];
  const bridge = v.select('add a step', [{ value: 'none', label: 'none' }, { value: 'wide', label: 'a sweeping step' }, { value: 'narrow', label: 'a careful step' }, { value: 'narrowG', label: 'careful step + its condition' }], 'none', { onChange: (b) => { const s = now(); s.bridge = M.BRIDGES.indexOf(b); s.step = s.G = 0; s.yS = s.yG = false; } });
  const marks = [['F', 'premise'], ['step', 'step'], ['G', 'condition'], ['C', 'conclusion']].map(([k]) => v.button(`Mark the ${k}`, () => { now()[k] = (now()[k] + 1) % 4; v.invalidate(); }));
  const yF = v.toggle('I accept the stated premises', false, { onChange: (x) => { now().yF = x; } }), yS = v.toggle('I accept the added step', false, { onChange: (x) => { now().yS = x; } }), yG = v.toggle('I accept the condition', false, { onChange: (x) => { now().yG = x; } });
  const a = v.select('first premise', M.LAW_A, 'T'), b = v.select('second premise', M.LAW_B, 'none'), c = v.select('conclusion', M.LAW_C, 'S');
  v.shareState('marks', { get: () => S.map((s) => [s.bridge, s.F, s.step, s.C, +s.yF, +s.yS, s.G, +s.yG]), validate: (d) => Array.isArray(d) && d.length === 10 && d.every((r) => Array.isArray(r) && r.length === 8 && r.every((x, i) => whole(x, 0, i < 4 || i === 6 ? 3 : 1))), set: (d) => { S = d.map(([bridge, F, step, C, p, q, G, r]) => ({ bridge, F, step, G, C, yF: !!p, yS: !!q, yG: !!r })); } });
  const A = sheet(v, 'The argument', { weight: 1.35 }), T = sheet(v, 'Every way the sentences could be true or false'), L = sheet(v, 'As written'), R = sheet(v, 'With the ought reversed');
  const legend = legends(v); let read = '';
  const map = () => {
    const s = now(); bridge.value = M.BRIDGES[s.bridge]; yF.value = s.yF; yS.value = s.yS; yG.value = s.yG;
    const z = M.argue(at.value - 1, M.BRIDGES[s.bridge]), added = z.bridge !== 'none', cond = z.bridge === 'narrowG', W = A.W, pad = 6, mark = (k) => ({ F: s.F, second: s.step, step: s.step, G: s.G, C: s.C })[k] ?? 0;
    vis([bridge], !z.a.second); vis([marks[1]], added || z.a.second); vis([yS], added); vis([marks[2], yG], cond); label(marks[0], z.a.second ? 'Mark premise 1' : 'Mark the premise'); label(marks[1], z.a.second ? 'Mark premise 2' : 'Mark the step'); label(marks[2], 'Mark the condition'); label(marks[3], 'Mark the conclusion');
    const used = new Set(z.prem.map((p) => mark(p.id)).concat(s.C)), legendRows = [[1, 'a fact'], [2, 'an ought or other judgement'], [3, 'both or disputed']].filter(([k]) => used.has(k)).map(([k, t]) => [MARK_COLOR[k], `marked: ${t}`, { area: true }]);
    legend([...legendRows, z.valid ? ['green', 'the step holds in every row'] : ['red', 'premises true, conclusion false'], z.rows.some((r) => r.open && !r.bad) && ['teal', 'rows where all premises are true', { area: true }]]);
    A.setTitle(`The argument: ${M.ARGUMENTS[at.value - 1].name}`);
    let y = 8; const cards = [...z.prem]; if (!added && !z.a.second) cards.push({ id: 'gap', text: 'A missing step?' });
    const card = (p, x, w) => {
      const m = mark(p.id), L1 = lines(A, p.text, w - 26 - (m ? 52 : 0), { size: 13.5 }), h = L1.length * 18 + 16, gap = p.id === 'gap', extra = p.id === 'step' || p.id === 'G';
      box(v, A, x, y, w, h, gap ? { color: 'red', dash: [5, 4] } : { fill: MARK_COLOR[m], alpha: m ? 0.16 : 0.07, color: extra ? 'ink' : MARK_COLOR[m], dash: extra ? [5, 4] : null });
      L1.forEach((t, i) => say(A, t, x + 12, y + 17 + 18 * i, { size: 13.5, color: gap ? 'red' : 'ink' })); if (m) say(A, MARK_SHORT[m], x + w - 10, y + 17, { align: 'right', color: MARK_COLOR[m], weight: 700 }); return h;
    };
    say(A, 'Because', pad + 2, y + 7, { color: 'muted' }); y += 20; const spine = pad + 14;
    cards.forEach((p) => { y += card(p, pad + 28, W - 2 * pad - 28) + 9; }); const from = 30, stop = y + 6;
    const col = z.valid ? 'green' : 'red'; rule(v, A, [[spine, from], [spine, stop - 4]], col, 3, z.valid ? null : [7, 7]); if (z.valid) { const q = A.ctx; q.save(); q.fillStyle = v.color(col); q.beginPath(); q.moveTo(spine - 8, stop - 8); q.lineTo(spine + 8, stop - 8); q.lineTo(spine, stop + 4); q.fill(); q.restore(); } else cross(v, A, spine, stop - 2, 'red', 6);
    say(A, 'So', pad + 32, y + 6, { color: 'muted' }); y += 18; y += card({ id: 'C', text: z.a.C }, pad, W - 2 * pad) + 14;
    const all = M.acceptsAll(z, { F: s.yF, step: s.yS, G: s.yG }), half = (W - 2 * pad - 8) / 2; [[z.valid, 'valid', 'not valid'], [all, 'you accept all', 'not accepted']].forEach(([on, yes, no], i) => { const x = pad + i * (half + 8); box(v, A, x, y, half, 28, { fill: on ? 'ink' : 'muted', alpha: on ? 0.14 : 0.04, color: on ? 'ink' : 'faint' }); (on ? tick : cross)(v, A, x + 14, y + 14, on ? 'ink' : 'muted', 5); say(A, on ? yes : no, x + 27, y + 14.5, { size: 12.5, color: on ? 'ink' : 'muted' }); }); const highA = y + 36;
    // the truth table
    const cols = [['F', z.a.second ? 'premise 1' : 'premise'], ...(z.a.second ? [['second', 'premise 2']] : []), ...(added ? [['step', 'the step']] : []), ...(z.bridge === 'narrowG' ? [['G', 'condition']] : []), ...(z.bridge === 'narrow' ? [['g', '(condition)']] : []), ['C', 'conclusion']];
    const n = cols.length, cw = (T.W - 12) / n, head = 44, rh = z.rows.length > 4 ? 30 : 38; cols.forEach(([, t], j) => { const [p, q] = t.split(' '); say(T, n > 3 && T.W < 330 && p === 'conclusion' ? 'conclus.' : p, 6 + cw * (j + 0.5), 12, { align: 'center', size: 12.5, color: 'muted' }); if (q) say(T, q, 6 + cw * (j + 0.5), 28, { align: 'center', size: 12.5, color: 'muted' }); });
    z.rows.forEach((r, i) => { const yy = head + i * rh; if (r.open) box(v, T, 4, yy + 1, T.W - 8, rh - 2, { fill: r.bad ? 'red' : 'teal', alpha: 0.18, color: r.bad ? 'red' : 'teal' }); cols.forEach(([id], j) => { const t = id === 'C' ? r.C : id === 'g' ? r.G : r.holds[z.prem.findIndex((p) => p.id === id)]; say(T, t ? 'true' : 'false', 6 + cw * (j + 0.5), yy + rh / 2, { align: 'center', color: t ? 'ink' : 'muted', weight: id === 'C' && r.open ? 700 : 500 }); }); });
    level([A, highA], [T, head + z.rows.length * rh + 8]); read = M.sayArgument(at.value - 1, M.BRIDGES[s.bridge], s, { F: s.yF, step: s.yS, G: s.yG });
  };
  const law = () => {
    const z = M.law(a.value, b.value, c.value); legend([z.open > 0 && ['teal', 'an open world: all premises true', { area: true }], z.worlds.some((w) => w.open && (!w.asSaid || !w.swapped)) && ['red', 'the conclusion fails there'], ['ink', 'the conclusion holds there']]);
    const S2 = (reversed) => { const t = c.value; return !reversed ? { S: 'S', nS: 'not S', TS: 'T or S', SnS: 'S or not S' }[t] : { S: 'not S', nS: 'S', TS: 'T or not S', SnS: 'not S or S' }[t]; };
    [[L, 'asSaid', false], [R, 'swapped', true]].forEach(([s, key, rev]) => {
      s.setTitle(`${rev ? 'With the ought reversed' : 'As written'}: so ${S2(rev)}`); const left = Math.min(104, s.W * 0.34), cw = (s.W - left - 6) / 2, rh = 52, top = 26; say(s, 'S', left + cw / 2, 13, { align: 'center', weight: 700 }); say(s, 'not S', left + cw * 1.5, 13, { align: 'center', weight: 700 });
      z.worlds.forEach((w, i) => { const x = left + (w.S ? 0 : cw), y = top + (i >> 1) * rh; if (w.S) { say(s, w.T ? 'T' : 'not T', 4, y + rh / 2 - 9); say(s, w.U ? 'U' : 'not U', 4, y + rh / 2 + 9); } box(v, s, x + 3, y + 3, cw - 6, rh - 6, w.open ? { fill: 'teal', alpha: 0.3, color: 'teal' } : { color: 'faint' }); if (w[key]) tick(v, s, x + cw / 2, y + rh / 2, w.open ? 'ink' : 'faint', 7); else cross(v, s, x + cw / 2, y + rh / 2, w.open ? 'red' : 'faint', 6); });
      const y = top + 4 * rh + 6, ok = rev ? z.validSwapped : z.valid; say(s, ok ? 'valid: no open world fails' : 'not valid: an open world fails', 4, y + 10, { weight: 700, color: ok ? 'ink' : 'red' }); tall(s, y + 26);
    });
    read = M.sayLaw(a.value, b.value, c.value);
  };
  v.render(() => { const m = mode.value === 'map'; vis([at, bridge, ...marks, yF, yS, yG], m); vis([a, b, c], !m); [A, T].forEach((s) => show(s, m)); [L, R].forEach((s) => show(s, !m)); if (m) map(); else law(); });
  v.readout(() => read);
}

/* ── 1.2 ── */
export function breakViz(v) {
  const mode = v.select('show', [{ value: 'build', label: 'build a case' }, { value: 'mencius', label: 'stretch an exception' }, { value: 'new', label: 'does it guide?' }], 'build');
  let S = { word: { list: [], said: {} }, lie: { list: [], said: {} } }, mine = [0, 0, 0, 0, 0];
  const which = v.select('principle', [{ value: 'word', label: 'every broken promise is wrong' }, { value: 'lie', label: 'every lie is wrong' }], 'word');
  const cards = Object.fromEntries(Object.entries(M.PRINCIPLES).map(([k, p]) => [k, p.features.map((f, i) => v.toggle(`${i + 1} ${f}`, i === 0))]));
  const unless = Object.fromEntries(Object.entries(M.PRINCIPLES).map(([k, p]) => [k, v.select('unless', [{ value: 'exact', label: 'exactly this case' }, ...p.features.map((f, i) => ({ value: String(100 + i), label: `${i + 1}` }))], 'exact')]));
  const cell = (k = which.value) => cards[k].reduce((s, c, i) => s + (c.value ? 1 << i : 0), 0), go = (c) => cards[which.value].forEach((t, i) => { t.value = M.has(c, i); }), pick = () => { const e = unless[which.value].value; return e === 'exact' ? cell() : Number(e); };
  const verdict = (w) => () => { const s = S[which.value]; if (s.said[cell()] === w) delete s.said[cell()]; else s.said[cell()] = w; v.invalidate(); };
  const wrong = v.button('I say: wrong here', verdict('wrong')), fine = v.button('I say: not wrong here', verdict('fine')), add = v.button('Add this exception', () => { const s = S[which.value], e = pick(); if (!s.list.includes(e)) s.list.push(e); v.invalidate(); }), undo = v.button('Remove the last exception', () => { S[which.value].list.pop(); v.invalidate(); }), next = v.button('A case not yet judged', () => { const s = S[which.value]; for (let i = 1, c = cell(); i <= 32; i++) { c = (c + 11) % 32; if (!s.said[c]) { go(c); break; } } v.invalidate(); });
  const scene = v.slider('scene', 1, 5, 1, { step: 1, int: true }), wording = v.select('set the rule of not touching aside', [{ value: 'none', label: 'never' }, { value: 'drown', label: 'if anything is “drowning”' }, { value: 'stake', label: 'if much is at stake' }, { value: 'hand', label: 'if a hand can save a life' }, { value: 'exact', label: 'if a sister-in-law is drowning' }], 'none'), mineB = v.button('My verdict', () => { mine[scene.value - 1] = (mine[scene.value - 1] + 1) % 3; v.invalidate(); });
  const m = v.slider('cases judged so far', 0, 31, 8, { step: 1, int: true }), noise = v.slider('verdicts that break the reader’s own pattern (%)', 0, 50, 10, { step: 5, int: true }), k = v.slider('single exceptions allowed', 0, 32, 5, { step: 1, int: true });
  const okSide = (s) => Array.isArray(s?.list) && s.list.length <= 37 && new Set(s.list).size === s.list.length && s.list.every((e) => whole(e, 0, 31) || whole(e, 100, 104)) && Array.isArray(s.said) && s.said.length === 32 && s.said.every((x) => whole(x, 0, 2));
  v.shareState('exceptions and verdicts', { get: () => ({ mine: [...mine], ...Object.fromEntries(Object.entries(S).map(([p, s]) => [p, { list: [...s.list], said: Array.from({ length: 32 }, (_, c) => ['', 'wrong', 'fine'].indexOf(s.said[c] ?? '')) }])) }), validate: (d) => Array.isArray(d?.mine) && d.mine.length === 5 && d.mine.every((x) => whole(x, 0, 2)) && okSide(d.word) && okSide(d.lie), set: (d) => { mine = [...d.mine]; S = Object.fromEntries(['word', 'lie'].map((p) => [p, { list: [...d[p].list], said: Object.fromEntries(d[p].said.map((x, c) => [c, [null, 'wrong', 'fine'][x]]).filter((e) => e[1])) }])); } });
  const C = sheet(v, 'The case and the rule'), G = sheet(v, 'All 32 kinds of case', { weight: 1.3 }), Q = sheet(v, 'Five scenes', { full: true }), P = panel(v, 'Right answers on cases not yet judged', { x: [-1, 32], y: [0, 105], xlabel: 'cases judged so far', ylabel: '% that match the reader', height: 330 }), E = panel(v, 'Verdict lists that the rule can be made to fit', { x: [-1, 33], y: [0, 105], xlabel: 'single exceptions allowed', ylabel: '% of all possible lists', height: 330 });
  const legend = legends(v), memo = new Map(); let read = '', geo = { left: 0, cw: 1, top: 0, rh: 1 };
  G.onClick((x, y) => { const i = Math.floor((G.X(x) - geo.left) / geo.cw), j = Math.floor((G.Y(y) - geo.top) / geo.rh); if (i < 0 || i > 3 || j < 0 || j > 7) return; go(j + 8 * i); v.invalidate(); });
  const build = () => {
    const p = which.value, W = M.PRINCIPLES[p], s = S[p], at = cell(), z = M.audit(s.list, s.said), e = pick(), dup = s.list.includes(e);
    label(wrong, s.said[at] === 'wrong' ? 'Take back “wrong”' : 'I say: wrong here'); label(fine, s.said[at] === 'fine' ? 'Take back “not wrong”' : 'I say: not wrong here'); label(add, dup ? 'Already an exception' : 'Add this exception', dup); label(undo, 'Remove the last exception', !s.list.length); label(next, z.judged.length === 32 ? 'All 32 cases are judged' : 'A case not yet judged', z.judged.length === 32);
    const says = Object.values(s.said); legend([z.covered < 32 && ['blue', 'the rule says wrong', { area: true }], z.covered > 0 && ['teal', 'let off by an exception', { area: true }], says.includes('wrong') && ['ink', 'you: wrong', { dot: true }], says.includes('fine') && ['muted', 'you: not wrong (ring)', { dot: true }], z.clash.length > 0 && ['red', 'conflict'], ['gold', 'the case on show']]);
    let y = para(C, W.says, 8, 6, C.W - 16, { size: 16, weight: 700 }) + 4; if (!s.list.length) y = para(C, 'No exceptions.', 8, y, C.W - 16, { color: 'muted' }); const seen = s.list.slice(-6); if (s.list.length > 6) y = para(C, `${s.list.length - 6} earlier exception${s.list.length > 7 ? 's' : ''}, then:`, 8, y, C.W - 16, { color: 'teal' });
    seen.forEach((x) => { const f = x >= 100 ? W.features[x - 100] : `in the exact case ${Array.from({ length: 5 }, (_, i) => (M.has(x, i) ? i + 1 : '–')).join(' ')}`; y = para(C, `Unless ${f}.`, 8, y, C.W - 16, { color: 'teal', weight: 600 }); });
    y += 10; rule(v, C, [[8, y], [C.W - 8, y]], 'faint', 1); y += 6; y = para(C, `Now someone would ${W.short}, and:`, 8, y, C.W - 16, { color: 'muted' }) + 4;
    W.features.forEach((f, i) => { const on = M.has(at, i); say(C, String(i + 1), 14, y + 10, { align: 'center', color: 'muted' }); if (on) tick(v, C, 32, y + 10); else cross(v, C, 32, y + 10, 'faint', 4); y = Math.max(y + 22, para(C, f, 48, y + 1, C.W - 56, { color: on ? 'ink' : 'muted', weight: on ? 700 : 500 }) + 4); }); const highC = y + 8;
    const left = 56, cw = (G.W - left - 6) / 4, top = 58, rh = 33; geo = { left, cw, top, rh }; say(G, '4', left - 10, 14, { align: 'right', color: 'muted' }); say(G, '5', left - 10, 34, { align: 'right', color: 'muted' }); ['1', '2', '3'].forEach((t, i) => say(G, t, 12 + 14 * i, 50, { align: 'center', color: 'muted' }));
    for (let i = 0; i < 4; i++) for (const f of [0, 1]) { const x = left + cw * (i + 0.5), yy = 14 + 20 * f; if ((i >> f) & 1) tick(v, G, x, yy, 'ink', 4.5); else say(G, '–', x, yy, { align: 'center', color: 'muted' }); }
    for (let j = 0; j < 8; j++) for (let f = 0; f < 3; f++) { const x = 12 + 14 * f, yy = top + rh * (j + 0.5); if ((j >> f) & 1) tick(v, G, x, yy, 'ink', 4); else say(G, '–', x, yy, { align: 'center', color: 'muted' }); }
    for (let c = 0; c < 32; c++) { const x = left + cw * (c >> 3), yy = top + rh * (c & 7), bad = z.clash.includes(c), mid = [x + cw / 2, yy + rh / 2]; box(v, G, x + 2, yy + 2, cw - 4, rh - 4, { fill: z.letOff[c] ? 'teal' : 'blue', alpha: z.letOff[c] ? 0.55 : 0.2, color: bad ? 'red' : null, width: 2.5 }); if (s.said[c]) disc(v, G, ...mid, 6, s.said[c] === 'wrong' ? 'ink' : 'muted', s.said[c] === 'fine'); if (c === at) box(v, G, x, yy, cw, rh, { color: 'gold', width: 3 }); }
    level([C, highC], [G, top + 8 * rh + 6]); read = M.sayCase(at, s.list, s.said);
  };
  const mencius = () => {
    const said = mine.map((x) => ['', 'aside', 'keep'][x]), z = M.stretch(wording.value, said), at = scene.value - 1, narrow = Q.W < 560; label(mineB, mine[at] === 0 ? 'I say: set it aside' : mine[at] === 1 ? 'I say: keep the rule' : 'Take back my verdict');
    legend([['teal', 'this wording sets the rule aside'].concat({ area: true }), ['blue', 'this wording keeps the rule', { area: true }], [...z.text, ...z.me].length > 0 && ['red', 'a verdict that differs from this wording'], ['gold', 'the scene on show']].filter((r) => r && !(r[0] === 'teal' && !z.rule.includes('aside'))));
    const cw = narrow ? 58 : 110, x0 = Q.W - 3 * cw - 4; let y = 40; ['this\nwording', 'the\ntext', 'you'].forEach((t, i) => t.split('\n').forEach((q, j) => say(Q, q, x0 + cw * (i + 0.5), 10 + 15 * j, { align: 'center', size: 12.5, color: 'muted' })));
    M.SCENES.forEach((s, i) => {
      const w = narrow ? Q.W - 16 : x0 - 12, L1 = lines(Q, `${i + 1}  ${s.name}`, w, { size: 13.5, weight: 600 }), h = narrow ? L1.length * 18 + 42 : Math.max(46, L1.length * 18 + 26); if (i === at) box(v, Q, 1, y, Q.W - 2, h - 4, { color: 'gold', width: 3 }); L1.forEach((t, j) => say(Q, t, 8, y + 14 + 18 * j, { size: 13.5, weight: 600 })); say(Q, s.from, 8, narrow ? y + h - 24 : y + 12 + 18 * L1.length, { size: 12, color: 'muted' });
      const cellAt = (j, t, bad, fill) => { const x = x0 + cw * j + 3, hh = 28, yy = narrow ? y + h - 38 : y + (h - 4 - hh) / 2; box(v, Q, x, yy, cw - 6, hh, { fill: fill, alpha: fill ? (fill === 'teal' ? 0.45 : 0.2) : 0, color: bad ? 'red' : 'faint', width: bad ? 2.6 : 1 }); say(Q, t, x + cw / 2 - 3, yy + hh / 2, { align: 'center', size: 12.5, color: t === '–' || t === 'silent' ? 'muted' : 'ink' }); }, word = (t) => (t === 'aside' ? 'aside' : 'keep');
      cellAt(0, word(z.rule[i]), false, z.rule[i] === 'aside' ? 'teal' : 'blue'); cellAt(1, s.mencius ? word(s.mencius) : 'silent', z.text.includes(i)); cellAt(2, said[i] ? word(said[i]) : '–', z.me.includes(i)); y += h;
    }); tall(Q, y + 2); read = M.sayStretch(wording.value, said);
  };
  const guide = () => {
    const nz = noise.value; if (!memo.has(nz)) memo.set(nz, M.newCases(nz / 100)); const z = memo.get(nz); legend([['teal', 'one general exception, chosen to fit'], ['orange', 'a list of single exceptions'], ['purple', 'share of all verdict lists that can be fitted']]);
    [['rule', 'teal'], ['list', 'orange']].forEach(([q, c]) => { P.path(z[q].map((y, x) => [x, 100 * y]), { color: c, width: 2 }); z[q].forEach((y, x) => P.dot(x, 100 * y, { color: c, r: x === m.value ? 7 : 2.5 })); }); P.vline(m.value, { color: 'muted', width: 1, dash: [4, 4] });
    const T = Array.from({ length: 33 }, (_, x) => [x, 100 * M.share(x)]); T.forEach(([x, y]) => { E.line(x, 0, x, y, { color: 'purple', width: 3, alpha: x <= k.value ? 0.9 : 0.25 }); }); E.dot(k.value, T[k.value][1], { color: 'purple', r: 7 }); read = M.sayNew(z, m.value, nz / 100, k.value);
  };
  v.render(() => { const b = mode.value === 'build', q = mode.value === 'mencius', n = mode.value === 'new'; vis([which, wrong, fine, add, undo, next], b); for (const p of ['word', 'lie']) vis([...cards[p], unless[p]], b && which.value === p); vis([scene, wording, mineB], q); vis([m, noise, k], n); [C, G].forEach((s) => show(s, b)); show(Q, q); [P, E].forEach((s) => show(s, n)); if (b) build(); else if (q) mencius(); else guide(); });
  v.readout(() => read);
}

/* ── 1.3 ── */
const NEED = ['any', 'yes', 'no'];
export function thickViz(v) {
  const words = Object.keys(M.THICK); let tests = Object.fromEntries(words.map((w) => [w, [1, 0, 0, 0, 0]]));
  const mode = v.select('show', [{ value: 'split', label: 'split a word' }, { value: 'onipa', label: 'onipa: two senses' }], 'split');
  const word = v.select('word', words, 'cruel'), who = v.select('whose use', [{ value: '0', label: 'speaker 1' }, { value: '1', label: 'speaker 2' }], '0');
  const keys = Object.fromEntries(words.map((w) => [w, M.THICK[w].features.map((f, i) => v.button(f, () => { tests[w][i] = (tests[w][i] + 1) % 3; v.invalidate(); }))]));
  const best = v.button('Find a test with fewest misses', () => { tests[word.value] = [...M.survey(word.value, Number(who.value)).simplest]; v.invalidate(); });
  const sign = v.select('sign', [{ value: '1', label: '+ praise' }, { value: '0', label: 'neither' }, { value: '-1', label: '− blame' }], '0'), fresh = v.toggle('show four new deeds', false);
  const use = v.select('heard', [{ value: 'hunter', label: 'in the forest' }, { value: 'praise', label: 'as praise' }, { value: 'blame', label: 'as blame' }], 'hunter'), sense = v.select('take “onipa” to mean', [{ value: 'human', label: 'a human being' }, { value: 'moral', label: 'one of moral standing' }], 'human'), thinker = v.select('as read by', [{ value: 'gyekye', label: 'Kwame Gyekye' }, { value: 'wiredu', label: 'Kwasi Wiredu' }], 'gyekye');
  v.shareState('tests', { get: () => words.map((w) => [...tests[w]]), validate: (d) => Array.isArray(d) && d.length === 3 && d.every((t) => Array.isArray(t) && t.length === 5 && t.every((x) => whole(x, 0, 2))), set: (d) => { tests = Object.fromEntries(words.map((w, i) => [w, [...d[i]]])); } });
  const D = sheet(v, 'Deeds', { full: true }), O = sheet(v, 'What is said'), F = sheet(v, 'What follows from it', { weight: 1.2 }); const legend = legends(v); let read = '';
  const split = () => {
    const w = word.value, W = M.THICK[w], me = Number(who.value), t = tests[w], n = fresh.value ? 12 : 8, use2 = W.deeds.slice(0, n), hit = use2.map((d) => M.applies(t, d.t)), miss = use2.map((d, i) => d.use[me] !== hit[i]);
    keys[w].forEach((b, i) => label(b, `${i + 1} ${W.features[i]}: ${NEED[t[i]]}`)); D.setTitle(`“${W.says[me]}” = your test ${{ 1: 'and a plus', 0: 'and no sign', '-1': 'and a minus' }[sign.value]}`);
    legend([['ink', 'the plain feature is there (tick)'], t.some(Boolean) && ['gold', 'your test asks for this', { area: true }], ['purple', 'the word is used (ring: not used)', { dot: true }], miss.some(Boolean) && ['red', 'your test and the speaker part', { area: true }]]);
    const narrow = D.W < 620, fw = narrow ? 26 : 44, rw = narrow ? 50 : 74, xf = D.W - 2 * rw - 5 * fw - 4, xr = D.W - 2 * rw - 2, side = narrow ? D.W - 2 * rw - 10 : xf - 12; let y = 8;
    y = para(D, W.points[me], 6, y, D.W - 12, { color: 'muted' }) + 6; const headY = y; [['speaker', String(me + 1)], ['your', 'test']].forEach((p, i) => p.forEach((q, j) => say(D, q, xr + rw * (i + 0.5), y + 8 + 15 * j, { align: 'center', size: 12.5, color: 'muted' }))); y += 34;
    const fx = (i) => (narrow ? 20 + (side - 20) / 5 * i : xf + fw * i); const fwid = narrow ? (side - 20) / 5 : fw;
    t.forEach((need, i) => { const x = fx(i); say(D, String(i + 1), x + fwid / 2, headY + 10, { align: 'center', weight: 700 }); say(D, NEED[need], x + fwid / 2, headY + 25, { align: 'center', size: 12, color: need ? 'gold' : 'muted' }); });
    use2.forEach((d, i) => {
      if (i === 8) { say(D, 'New deeds', 6, y + 10, { color: 'muted', weight: 700 }); y += 24; } const L1 = lines(D, `${i + 1}  ${d.text}`, side - 4), h = narrow ? L1.length * 17 + 28 : Math.max(30, L1.length * 17 + 12); if (miss[i]) box(v, D, 1, y, D.W - 2, h - 2, { fill: 'red', alpha: 0.13 }); L1.forEach((q, j) => say(D, q, 6, y + (narrow ? 12 : h / 2 - 8.5 * (L1.length - 1)) + 17 * j)); const yy = narrow ? y + L1.length * 17 + 14 : y + h / 2;
      d.t.forEach((q, j) => { const x = fx(j) + fwid / 2; if (t[j]) box(v, D, x - 11, yy - 9, 22, 18, { fill: 'gold', alpha: 0.28 }); if (q) tick(v, D, x, yy, 'ink', 4.5); else say(D, '–', x, yy, { align: 'center', color: 'muted' }); });
      const ym = y + h / 2; disc(v, D, xr + rw * 0.5, ym, 7, d.use[me] ? 'purple' : 'muted', !d.use[me]); disc(v, D, xr + rw * 1.5, ym, 7, hit[i] ? 'purple' : 'muted', !hit[i]); y += h; rule(v, D, [[4, y - 1], [D.W - 4, y - 1]], 'grid', 1);
    }); tall(D, y + 4); read = M.sayThick(w, me, t, fresh.value, Number(sign.value));
  };
  const two = () => {
    const u = M.USES[use.value], z = M.onipa(use.value, sense.value, thinker.value); legend([['accent', 'the sense you chose', { area: true }], z.rows.includes('yes') && ['green', 'follows from it'], z.rows.some((r) => ['no', 'denied'].includes(r)) && ['red', 'denied by it'], z.rows.some((r) => ['open', 'beside'].includes(r)) && ['muted', 'left open']]); let y = 8;
    y = para(O, u.scene, 8, y, O.W - 16, { color: 'muted', size: 13.5 }) + 10; const top = y; y = para(O, `“${u.akan}”`, 20, y + 10, O.W - 40, { size: 21, weight: 700 }); y = para(O, u.gloss, 20, y + 2, O.W - 40, { size: 14 }); y = para(O, 'Akan, Ghana', 20, y + 2, O.W - 40, { size: 12, color: 'muted' }) + 10; box(v, O, 6, top, O.W - 12, y - top, { color: 'ink' }); y += 14;
    [['human', 'a member of the human species'], ['moral', 'a human being who has reached moral standing']].forEach(([s, t]) => { const on = sense.value === s, h = lines(O, t, O.W - 60).length * 17.4 + 18; box(v, O, 6, y, O.W - 12, h, { fill: 'accent', alpha: on ? 0.16 : 0, color: on ? 'accent' : 'faint', width: on ? 2.2 : 1 }); disc(v, O, 24, y + h / 2, 5.5, on ? 'accent' : 'faint', !on); para(O, t, 42, y + 9, O.W - 60, { color: on ? 'ink' : 'muted' }); y += h + 8; }); say(O, z.fits ? 'This sense fits the occasion.' : 'This sense does not fit the occasion.', 8, y + 9, { weight: 700, size: 13.5 }); const highO = y + 24;
    let q = 6; M.FOLLOWS.forEach((t, i) => { const r = z.rows[i], c = r === 'yes' ? 'green' : ['no', 'denied'].includes(r) ? 'red' : 'muted', L1 = lines(F, t, F.W - 60, { size: 14 }), h = L1.length * 18 + 34; box(v, F, 4, q, F.W - 8, h - 6, { fill: c, alpha: 0.12 }); if (r === 'yes') tick(v, F, 24, q + h / 2 - 3, c, 8); else if (c === 'red') cross(v, F, 24, q + h / 2 - 3, c, 7); else say(F, '?', 24, q + h / 2 - 3, { size: 18, align: 'center', color: 'muted', weight: 700 }); L1.forEach((l, j) => say(F, l, 46, q + 13 + 18 * j, { size: 14, weight: 600 })); say(F, M.STATUS[r], 46, q + 13 + 18 * L1.length, { size: 12.5, color: 'muted' }); q += h; }); level([O, highO], [F, q + 4]); read = M.sayOnipa(use.value, sense.value, thinker.value);
  };
  v.render(() => { const s = mode.value === 'split'; vis([word, who, best, sign, fresh], s); words.forEach((w) => vis(keys[w], s && word.value === w)); vis([use, sense], !s); vis([thinker], !s && sense.value === 'moral'); show(D, s); [O, F].forEach((x) => show(x, !s)); if (s) split(); else two(); });
  v.readout(() => read);
}

/* ── 1.4 ── */
const CLASS_COLOR = { required: 'blue', forbidden: 'red', optional: 'gold', neutral: 'teal', beyond: 'green', recommended: 'green', disliked: 'orange', against: 'red' };
export function boxesViz(v) {
  const mode = v.select('show', [{ value: 'place', label: 'place the deeds' }, { value: 'due', label: 'is anything beyond duty?' }], 'place');
  let placed = M.DEEDS.map(() => -1); const at = v.slider('deed', 1, 20, 3, { step: 1, int: true, onChange: () => sync() });
  const three = [{ value: '1', label: 'good' }, { value: '0', label: 'neither' }, { value: '-1', label: 'bad' }], put = () => { placed[at.value - 1] = M.cellOf(Number(doing.value), Number(leaving.value)); };
  const doing = v.select('to do it is', three, '1'), leaving = v.select('to leave it undone is', three, '0'), place = v.button('Place it here', () => { put(); v.invalidate(); }), off = v.button('Take it off', () => { placed[at.value - 1] = -1; v.invalidate(); });
  const scheme = v.select('scheme', Object.entries(M.SCHEMES).map(([value, s]) => ({ value, label: s.label })), 'boxes'), one = v.button('Load invented reader 1', () => { placed = [...M.READERS.first]; sync(); v.invalidate(); }), two = v.button('Load invented reader 2', () => { placed = [...M.READERS.second]; sync(); v.invalidate(); }), clear = v.button('Clear the board', () => { placed = placed.map(() => -1); v.invalidate(); });
  function sync() { const c = placed[at.value - 1]; if (c >= 0) { const [a, b] = M.ofCell(c); doing.value = String(a); leaving.value = String(b); } }
  const view = v.select('view', [{ value: 'limit', label: 'duty has a cost limit' }, { value: 'best', label: 'the best is always due' }], 'limit'), K = v.slider('highest cost that duty can ask', 0, 10, 2.5, { step: 0.1, decimals: 1 }), g = v.slider('good your deed does to others', 0, 10, 6, { step: 0.1, decimals: 1 }), cost = v.slider('what your deed costs you', 0, 10, 4, { step: 0.1, decimals: 1 });
  v.shareState('board', { get: () => [...placed], validate: (d) => Array.isArray(d) && d.length === 20 && d.every((x) => whole(x, -1, 8)), set: (d) => { placed = [...d]; } });
  const B = sheet(v, 'Your board', { weight: 1.25 }), L = sheet(v, 'Twenty deeds'), P = panel(v, 'Good done and cost to the doer', { x: [-0.4, 10.4], y: [-0.4, 10.4], xlabel: 'cost to the doer (invented units)', ylabel: 'good done to others (same units)', height: 420, minWidth: 300 }), Z = sheet(v, 'What this view says', { weight: 0.8 });
  const legend = legends(v); let read = '', geo = { left: 0, cw: 1, top: 0, rh: 1 };
  B.onClick((x, y) => { const i = Math.floor((B.X(x) - geo.left) / geo.cw), j = Math.floor((B.Y(y) - geo.top) / geo.rh); if (i < 0 || i > 2 || j < 0 || j > 2) return; const c = 3 * j + i; placed[at.value - 1] = c; sync(); v.invalidate(); });
  L.onClick((x, y) => { const i = Math.floor((L.Y(y) - 4) / 24); if (i >= 0 && i < 20) { at.set(i + 1); sync(); } });
  const chip = (s, x, y, i, cls, on) => { disc(v, s, x, y, 9.5, cls && CLASS_COLOR[cls] ? CLASS_COLOR[cls] : 'muted', !cls || !CLASS_COLOR[cls]); if (on) { const c = s.ctx; c.save(); c.beginPath(); c.arc(x, y, 12.5, 0, 7); c.strokeStyle = v.color('ink'); c.lineWidth = 2; c.stroke(); c.restore(); } say(s, String(i + 1), x, y + 0.5, { align: 'center', size: 12, weight: 700, color: cls && CLASS_COLOR[cls] ? 'panel' : 'ink' }); };
  const board = () => {
    const sc = scheme.value, z = M.board(placed, sc), cur = placed[at.value - 1], chosen = M.cellOf(Number(doing.value), Number(leaving.value)); label(place, cur === chosen ? 'It is placed here' : cur >= 0 ? 'Move it here' : 'Place it here', cur === chosen); label(off, 'Take it off', cur < 0); label(clear, 'Clear the board', !z.on.length);
    const names = [...new Set(Array.from({ length: 9 }, (_, c) => M.classAt(sc, c)))]; legend([...names.filter((n) => CLASS_COLOR[n]).map((n) => [CLASS_COLOR[n], M.CLASS[n], { area: true }]), ['muted', names.includes('clash') ? 'excluded by the scheme (hatched)' : 'no box in this scheme (hatched)', { area: true }], ['ink', 'frame: your two answers for this deed']]);
    const left = 58, top = 44, cw = (B.W - left - 4) / 3, per = Math.max(2, Math.floor((cw - 6) / 22)), most = Math.max(4, ...Array.from({ length: 9 }, (_, c) => placed.filter((p) => p === c).length)), rh = Math.max(B.rt?.stagesEl?.clientWidth > 600 ? 146 : 96, 30 + Math.ceil(most / per) * 23 + 6); geo = { left, cw, top, rh };
    say(B, 'to leave it undone is …', left + 1.5 * cw, 11, { align: 'center', color: 'muted' }); say(B, 'to do', 4, 11, { color: 'muted' }); say(B, 'it is …', 4, 27, { color: 'muted' }); ['good', 'neither', 'bad'].forEach((t, i) => { say(B, t, left + cw * (i + 0.5), 31, { align: 'center', weight: 600 }); say(B, t, 4, top + rh * (i + 0.5), { weight: 600 }); });
    for (let c = 0; c < 9; c++) {
      const x = left + cw * (c % 3), y = top + rh * Math.floor(c / 3), k = M.classAt(sc, c), col = CLASS_COLOR[k], X = B.inv(x + 2, y + 2), Y = B.inv(x + cw - 2, y + rh - 2); if (col) box(v, B, x + 2, y + 2, cw - 4, rh - 4, { fill: col, alpha: 0.2 }); else B.rect(X[0], Y[1], Y[0], X[1], { fill: 'muted', fillAlpha: 0.03, stroke: false, hatch: 'muted', hatchAlpha: 0.3 }); const nm = k === 'beyond' && cw < 84 ? 'beyond' : M.CLASS[k]; say(B, nm, x + cw / 2, y + 16, { align: 'center', size: cw < 84 ? 12 : 13, weight: 600, color: col ? 'ink' : 'muted', plate: !col });
      if (c === chosen) box(v, B, x + 1.5, y + 1.5, cw - 3, rh - 3, { color: 'ink', width: 2.4 }); placed.map((p, i) => i).filter((i) => placed[i] === c).forEach((i, q) => chip(B, x + (cw - per * 22) / 2 + 11 + 22 * (q % per), y + 40 + 23 * Math.floor(q / per), i, k, i === at.value - 1));
    } const highB = top + 3 * rh + 4;
    M.DEEDS.forEach((d, i) => { const y = 4 + 24 * i; if (i === at.value - 1) box(v, L, 1, y, L.W - 2, 24, { fill: 'ink', alpha: 0.08 }); chip(L, 16, y + 12, i, z.cls[i], false); say(L, lines(L, d, L.W - 34).length > 1 ? d.replace('Throw yourself on a grenade to save others', 'Fall on a grenade to save others').replace('Call an ambulance for an injured person', 'Call help for an injured person') : d, 32, y + 12.5, { size: 12.5, weight: i === at.value - 1 ? 700 : 500 }); }); level([B, highB], [L, 4 + 24 * 20 + 4]); read = M.sayBoard(placed, sc, at.value - 1);
  };
  const duty = () => {
    const w = view.value, lim = K.value, best = w === 'best', mineIs = M.due(w, g.value, cost.value, lim); legend([(best || lim > 0 || mineIs === 'required') && ['blue', 'required', { area: true }], !best && lim < 10 && ['green', 'beyond duty', { area: true }], (!best || mineIs === 'optional') && ['gold', 'optional', { area: true }], best && ['red', 'better left undone', { area: true }], ['ink', 'six sample deeds; our invented numbers', { dot: true }], ['purple', 'your deed', { dot: true }]]);
    if (best) { P.poly([[0, 0], [10, 10], [0, 10]], { fill: 'blue', fillAlpha: 0.2, stroke: false }); P.poly([[0, 0], [10, 0], [10, 10]], { fill: 'red', fillAlpha: 0.15, stroke: false }); } else { if (lim > 0) P.poly([[0, 0], [lim, lim], [lim, 10], [0, 10]], { fill: 'blue', fillAlpha: 0.2, stroke: false }); if (lim < 10) P.poly([[lim, lim], [10, 10], [lim, 10]], { fill: 'green', fillAlpha: 0.22, stroke: false }); P.poly([[0, 0], [10, 0], [10, 10]], { fill: 'gold', fillAlpha: 0.2, stroke: false }); P.line(lim, lim, lim, 10, { color: 'ink', width: 2 }); }
    P.line(0, 0, 10, 10, { color: 'ink', width: 1.3, dash: [5, 4] }); M.SAMPLE.forEach((s, i) => { P.dot(s.c, s.g, { color: 'ink', r: 9 }); P.text(String(i + 1), s.c, s.g, { align: 'center', size: 12, weight: 700, color: 'panel', halo: false }); }); P.dot(cost.value, g.value, { color: 'purple', r: 8 });
    let y = 6; M.SAMPLE.forEach((s, i) => { const d = M.due(w, s.g, s.c, lim), c = CLASS_COLOR[d]; box(v, Z, 2, y, Z.W - 4, 42, { fill: c, alpha: 0.2 }); say(Z, `${i + 1}  ${s.name}`, 10, y + 13, { weight: 600 }); say(Z, { required: 'required', beyond: 'beyond duty', optional: 'optional', against: 'better left undone' }[d], 26, y + 30, { size: 12.5 }); y += 47; });
    const d = mineIs; box(v, Z, 2, y, Z.W - 4, 42, { fill: CLASS_COLOR[d], alpha: 0.2, color: 'purple', width: 2.4 }); say(Z, 'your deed', 26, y + 13, { weight: 600 }); say(Z, { required: 'required', beyond: 'beyond duty', optional: 'optional', against: 'better left undone' }[d], 26, y + 30, { size: 12.5 }); tall(Z, (Z.rt?.stagesEl?.clientWidth || 700) > 600 ? Math.max(P.H, y + 48) : y + 48); read = M.sayDue(w, g.value, cost.value, lim);
  };
  v.render(() => { const p = mode.value === 'place'; vis([at, doing, leaving, place, off, scheme, one, two, clear], p); vis([view, g, cost], !p); vis([K], !p && view.value === 'limit'); [B, L].forEach((s) => show(s, p)); [P, Z].forEach((s) => show(s, !p)); if (p) board(); else duty(); });
  v.readout(() => read);
}
