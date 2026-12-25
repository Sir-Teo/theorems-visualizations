// Visualizations for EDUC 1.1–1.4. Models: ch01a.model.shared.js; data: ch01.data.shared.js.
import * as M from './ch01a.model.shared.js';
import { ROHRER, MARKS, ASTRO, QUESTIONS } from './ch01.data.shared.js';

const { clamp, sum, mean } = M;
const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 320, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const board = (v, title, o = {}) => v.stage({ title, axes: false, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const q = rows.filter(Boolean), key = JSON.stringify(q); if (key !== shown) { shown = key; v.legend(q); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const pct = (x) => `${fixed(100 * x, 0)}%`;
const signed = (x, d = 0) => (Number(Math.abs(x).toFixed(d)) && x > 0 ? '+' : '') + fixed(x, d);
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
/** Only a touch near a visible handle belongs to the picture; elsewhere a finger scrolls the page. */
function letScroll(s) { s.canvas.style.touchAction = 'pan-y'; s.canvas.addEventListener('touchstart', (e) => { const r = s.canvas.getBoundingClientRect(), t = e.touches[0], X = t.clientX - r.left, Y = t.clientY - r.top; if (s.handles.some((h) => h.visible !== false && Math.hypot(s.X(h.x) - X, s.Y(h.y) - Y) < 28)) e.preventDefault(); }, { passive: false }); }
/** Pixel height that a board needs on a wide and on a narrow page (the stage itself would shrink it). */
function size(s, wide, narrow) { const w = s.rt?.stagesEl?.clientWidth; if (!w) return; const k = w < 560 ? Math.max(0.72, w / 560) : 1, h = Math.round((w < 560 ? narrow : wide) / k); if (s.o.height !== h) { s.o.height = h; s.resize(); s.rt.invalidate(); } }
/** Break a text into lines no wider than w pixels. */
function wrap(s, str, w, size, weight = 500) { const c = s.ctx; c.save(); c.font = `${weight} ${size}px Inter, system-ui, sans-serif`; const out = []; let now = ''; for (const word of str.split(' ')) { const next = now ? `${now} ${word}` : word; if (now && c.measureText(next).width > w) { out.push(now); now = word; } else now = next; } out.push(now); c.restore(); return out; }

/* ── 1.1 Learning and performance ── */
const DAYS = 30, SPAN = [2, 200];
const WHEN = ROHRER.map((r) => r.at);
export function learningViz(v) {
  const mode = v.select('show', [{ value: 'model', label: 'an invented learner' }, { value: 'data', label: 'a study, stopped early' }], 'model');
  const p = { step: 1, int: true, fmt: (x) => `${x}%` }, d = { log: true, sig: 2, fmt: (x) => fixed(x, x < 10 ? 1 : 0) };
  const a = v.slider('A right after practice', 30, 100, 95, p), ta = v.slider('A: days until only 37% of it is left', ...SPAN, 10, d), b = v.slider('B right after practice', 30, 100, 80, p), tb = v.slider('B: days until only 37% of it is left', ...SPAN, 60, d);
  const day = v.slider('day of the test', 0, DAYS, 7, { step: 0.5, decimals: 1 });
  const jump = [['at once', 0], ['after a day', 1], ['after 30 days', 30]].map(([l, x]) => v.button(l, () => day.set(x)));
  const stop = v.select('the study stops after', [{ value: '1', label: 'practice' }, { value: '2', label: '1 week' }, { value: '3', label: '4 weeks' }], '1');
  const gm = v.slider('your guess at 4 weeks: one session', 0, 100, 60, p), gs = v.slider('your guess at 4 weeks: two sessions', 0, 100, 60, p);
  const A = panel(v, 'What the learner would still get right', { x: [0, DAYS], y: [0, 100], xlabel: 'days since the last practice', ylabel: 'right (%)', height: 350, weight: 1.15 });
  const B = panel(v, 'Every pair of forgetting speeds, seen on your test day', { x: SPAN, y: SPAN, xlog: true, ylog: true, xlabel: 'A: days until 37% is left', ylabel: 'B: days until 37% is left', height: 350, xticks: [2, 5, 10, 20, 50, 100, 200], yticks: [2, 5, 10, 20, 50, 100, 200] });
  const C = panel(v, 'Ten mathematics problems, in one session or in two', { x: [0.4, 4.6], y: [0, 100], ylabel: 'right (%)', height: 360, weight: 1.3, xticks: [[1, 'first 5'], [2, 'last 5'], [3, '1 week'], [4, '4 weeks']] });
  const D = panel(v, 'One session minus two sessions', { x: [-55, 35], y: [0, 4], xlabel: 'lead (points)', height: 360, yticks: [] });
  const T = A.handle(7, 0, { color: 'gold', constrain: (x) => [clamp(Math.round(2 * x) / 2, 0, DAYS), 0] }); T.onDrag = (h) => { if (h.dragging) day.set(h.x); };
  const P = B.handle(10, 60, { color: 'gold', constrain: { x: SPAN, y: SPAN } }); P.onDrag = (h) => { if (h.dragging) { ta.set(Number(h.x.toPrecision(2))); tb.set(Number(h.y.toPrecision(2))); } }; [A, B].forEach(letScroll);
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value === 'model'; vis([a, ta, b, tb, day, ...jump], m); vis([stop], !m); vis([gm, gs], !m && stop.value !== '3'); [A, B].forEach((s) => show(s, m)); [C, D].forEach((s) => show(s, !m));
    if (m) {
      const t = day.value, pa = a.value, pb = b.value, ya = M.kept(pa, ta.value, t), yb = M.kept(pb, tb.value, t), meet = M.crossing(pa, ta.value, pb, tb.value), first = Math.sign(pa - pb), lead = Math.abs(Math.round(ya) - Math.round(yb)), now = lead ? Math.sign(ya - yb) : 0, N = (s) => (s > 0 ? 'A' : 'B');
      if (!T.dragging) T.set(t, 0); if (!P.dragging) P.set(ta.value, tb.value);
      A.fn((x) => M.kept(pa, ta.value, x), { color: 'blue', width: 3 }); A.fn((x) => M.kept(pb, tb.value, x), { color: 'orange', width: 3 }); A.vline(t, { color: 'gold', width: 2 }); A.dot(t, ya, { color: 'blue', r: 6 }); A.dot(t, yb, { color: 'orange', r: 6 });
      const seen = meet != null && meet <= DAYS; if (seen) { const y = M.kept(pa, ta.value, meet); A.dot(meet, y, { color: 'ink', r: 6, hollow: true }); }
      // a pair of speeds turns the order round when the start difference is used up before day t
      const turned = (x, y) => first && t > 0 && first * (M.kept(pa, x, t) - M.kept(pb, y, t)) < 0, any = first > 0 ? turned(SPAN[0], SPAN[1]) : turned(SPAN[1], SPAN[0]), red = v.ramp(0.6, 'red'), calm = v.ramp(0.18, 'muted');
      B.raster((x, y) => (turned(x, y) ? red : calm), { res: 1, key: `${pa},${pb},${t}` }); B.line(SPAN[0], SPAN[0], SPAN[1], SPAN[1], { color: 'ink', dash: true, width: 1.5 });
      legend([['blue', 'schedule A'], ['orange', 'schedule B'], ['gold', 'your test day; your two speeds', { dot: true }], seen && ['ink', 'the order turns', { dot: true }], any && ['red', 'pairs that turn the first order round by the test day', { area: true }], ['muted', first ? 'first order still stands' : 'no first order: both start level', { area: true }], ['ink', 'equal speeds', { dash: true }]]);
      const verdict = now ? `**${N(now)} leads by ${many(lead, 'point')}**${first && t > 0 ? (now === first ? ', as it did at the start' : `, although ${N(first)} led at the start`) : ''}.` : 'They are level to the nearest point.';
      const law = meet != null ? `The order turns on day ${fixed(meet)}${seen ? '' : ', after the end of this chart'}: test before that and ${N(first)} looks better, test later and ${N(-first)} does.` : !first && ta.value === tb.value ? 'The two curves are one and the same.' : !first ? `They start level; from then on ${N(ta.value - tb.value)} is ahead.` : `The curves never cross: ${N(first)} leads on every day.`;
      read = `Test ${t ? `on day ${fixed(t, t % 1 ? 1 : 0)}` : 'at once'}: A **${fixed(ya, 0)}%**, B **${fixed(yb, 0)}%**. ${verdict}\n${law}`;
    } else {
      const k = Number(stop.value), rows = ROHRER.slice(0, k + 1), end = k === 3;
      const bar = (s, x, [y, e], color) => { s.line(x, y - e, x, y + e, { color, width: 2 }); s.dot(x, y, { color, r: 6 }); };
      [['massed', 'blue', -0.07], ['spaced', 'orange', 0.07]].forEach(([w, color, dx]) => { C.path(rows.map((r, i) => [i + 1 + dx, r[w][0]]), { color, width: 2.5 }); rows.forEach((r, i) => bar(C, i + 1 + dx, r[w], color)); });
      C.line(2.5, 0, 2.5, 100, { color: 'muted', dash: true }); C.text('practice', 1.5, 6, { align: 'center', color: 'muted', size: 13 }); C.text('tests', 3.5, 6, { align: 'center', color: 'muted', size: 13 });
      if (!end) { C.dot(3.87, gm.value, { color: 'blue', r: 7, hollow: true }); C.dot(4.13, gs.value, { color: 'orange', r: 7, hollow: true }); }
      D.vline(0, { color: 'ink', width: 1.5 }); ROHRER.forEach((r, i) => { const y = 3.5 - i; D.text(r.at, -53, y + 0.33, { size: 12.5, color: i <= k ? 'ink' : 'muted' }); if (i > k) { D.text('not known yet', -53, y - 0.05, { size: 12.5, color: 'muted' }); return; } const x = r.massed[0] - r.spaced[0], e = Math.hypot(r.massed[1], r.spaced[1]); D.line(x - 1.96 * e, y - 0.05, x + 1.96 * e, y - 0.05, { color: 'purple', width: 3 }); D.dot(x, y - 0.05, { color: 'purple', r: 6 }); });
      legend([['blue', 'one session'], ['orange', 'two sessions, a week apart'], ['muted', 'end of practice; bars: one standard error', { dash: true }], !end && ['ink', 'rings: your guess', { dot: true }], ['purple', 'lead of one session, with a rough 95% interval']]);
      read = k === 1 ? 'If the study stopped here, one session would look better: **94% against 85%** on the last five problems.\nSet your guess for a test four weeks later, then let the study go on.' : k === 2 ? 'After one week: **75% against 70%**. The interval covers zero, so this study cannot tell the two apart yet.\nKeep your guess or change it, then go on to four weeks.' : `After four weeks: **32% against 64%**. Two sessions are ahead, with twice the score.\nYour guess was ${gm.value}% for one session and ${gs.value}% for two.`;
    }
  });
  v.readout(() => read);
}

/* ── 1.2 Gain, status and normalised gain ── */
const LETTER = ['A', 'B', 'C'], HUE = ['blue', 'orange', 'teal'], START = [[20, 30], [45, 65], [60, 85]], SPLIT = [[20, 50], [60, 85], [80, 92]];
const WAYS = [['post', 'Final score'], ['gain', 'Raw gain'], ['share', 'Share of possible gain']];
export function gainViz(v) {
  const mode = v.select('show', [{ value: 'three', label: 'rank three classes' }, { value: 'law', label: '62 courses, one law' }, { value: 'noise', label: 'when nobody learns' }], 'three');
  const way = v.select('draw equal lines of', [{ value: 'post', label: 'final score' }, { value: 'gain', label: 'raw gain' }, { value: 'share', label: 'share' }], 'share');
  const who = v.select('class', LETTER, 'A'), pc = { step: 1, int: true, fmt: (x) => `${x}%` };
  const pre = v.slider('its score before', 0, 95, 20, { ...pc, onChange: (x) => { const h = H[LETTER.indexOf(who.value)]; h.set(x, h.y); } }), post = v.slider('its score after', 0, 100, 30, { ...pc, onChange: (x) => { const h = H[LETTER.indexOf(who.value)]; h.set(h.x, x); } });
  const put = (set) => set.forEach(([x, y], i) => H[i].set(x, y)), demo = v.button('three classes, three rankings', () => put(SPLIT)), back = v.button('back to the start', () => put(START));
  const law = v.select('what teaching does', [{ value: 'same', label: 'same chance for every unknown item' }, { value: 'points', label: 'same number of new items' }, { value: 'easy', label: 'easy items first' }], 'same'), seed = { value: 1 }, again = v.button('another 62 courses', () => { seed.value++; });
  const items = v.slider('items in the test', 5, 100, 10, { step: 1, int: true }), learn = v.slider('unknown items really learned', 0, 60, 0, pc), fresh = v.button('another class of 30', () => { room.value++; }), room = { value: 12 };
  const okSeed = (x) => Number.isInteger(x) && x > 0 && x < 1e6; v.shareState('courses drawn', { get: () => seed.value, set: (x) => { seed.value = x; }, validate: okSeed }); v.shareState('class drawn', { get: () => room.value, set: (x) => { room.value = x; }, validate: okSeed });
  const A = panel(v, 'Before and after', { x: [0, 100], y: [0, 100], xlabel: 'class score before (%)', ylabel: 'after (%)', height: 380 }), B = board(v, 'Three rankings, best on top', { x: [0, 3], y: [0, 3.7], height: 380 });
  const C = panel(v, 'Raw gain and score before', { x: [10, 80], y: [0, 80], xlabel: 'course score before (%)', ylabel: 'raw gain (points)', height: 350 }), D = panel(v, 'How closely is each measure tied to the score before?', { x: [-1, 1], y: [0, 3], xlabel: 'correlation with the score before', height: 350, yticks: [], xticks: [-1, -0.5, 0, 0.5, 1] });
  const E = panel(v, 'Thirty pupils: each one’s own share', { x: [0, 100], y: [-1, 1], xlabel: 'pupil’s score before (%)', ylabel: 'own share of possible gain', height: 350 }), F = panel(v, 'In the long run, for every length of test', { x: [2, 103], y: [-0.2, 0.7], xlabel: 'items in the test', ylabel: 'share', height: 350 });
  const H = START.map(([x, y], i) => A.handle(x, y, { color: HUE[i], r: 9, label: LETTER[i], labelPos: 'ne', constrain: (p, q) => [Math.round(clamp(p, 0, 95)), Math.round(clamp(q, 0, 100))] })); letScroll(A);
  const legend = legends(v), draw = memo((l, s) => { const cs = M.courses(l, s); return { cs, r: M.links(cs) }; }), range = memo((l) => M.linkRange(l)), curve = memo((L) => Array.from({ length: 96 }, (_, i) => [i + 5, M.meanOwnShare(i + 5, L)])), group = memo((n, L, s) => M.pupils(n, L, s)); let read = '';
  v.render(() => {
    const m = mode.value, three = m === 'three', big = m === 'law', noise = m === 'noise'; vis([way, who, pre, post, demo, back], three); vis([law, again], big); vis([items, learn, fresh], noise); [A, B].forEach((s) => show(s, three)); [C, D].forEach((s) => show(s, big)); [E, F].forEach((s) => show(s, noise)); H.forEach((h) => { h.visible = three; });
    if (three) {
      const held = H.findIndex((h) => h.dragging); if (held >= 0) who.value = LETTER[held]; const cs = H.map((h) => ({ pre: h.x, post: h.y })), c = cs[LETTER.indexOf(who.value)]; pre.value = c.pre; post.value = c.post;
      legend([...LETTER.map((l, i) => [HUE[i], `class ${l}, with its line of equal ${{ post: 'final score', gain: 'raw gain', share: 'share' }[way.value]}`]), ['muted', 'no change', { dash: true }]]);
      A.line(0, 0, 100, 100, { color: 'muted', dash: true, width: 1.5 });
      cs.forEach((q, i) => { const color = HUE[i], st = { color, width: 2, alpha: 0.85 }; if (way.value === 'post') A.line(0, q.post, 100, q.post, st); else if (way.value === 'gain') A.line(0, q.post - q.pre, 100, 100 + q.post - q.pre, st); else { const g = M.share(q.pre, q.post); A.line(0, 100 * g, 100, 100, st); } });
      const ranks = WAYS.map(([k]) => M.ranking(cs, k)), say = (r) => r.map((g) => g.map((i) => LETTER[i]).join(' = ')).join(' > '), where = ranks.map((r) => { const at = []; let n = 0; r.forEach((g, j) => g.forEach((i, q) => { at[i] = { y: 2.42 - n, tie: q > 0, j }; n++; })); return at; });
      const value = [(q) => `${q.post}%`, (q) => signed(q.post - q.pre), (q) => fixed(M.share(q.pre, q.post), 2)]; [['final', 'score'], ['raw gain', '(points)'], ['share of the', 'possible']].forEach((w, j) => w.forEach((x, l) => B.text(x, j + 0.5, 3.55 - 0.2 * l, { size: 13, align: 'center', color: 'ink' })));
      cs.forEach((q, i) => [0, 1].forEach((j) => B.line(j + 0.88, where[j][i].y, j + 1.12, where[j + 1][i].y, { color: HUE[i], width: 4 })));
      cs.forEach((q, i) => where.forEach((w, j) => { const { y, tie } = w[i]; B.rect(j + 0.12, y - 0.33, j + 0.88, y + 0.33, { color: HUE[i], fill: HUE[i], fillAlpha: 0.25, width: 2, radius: 8 }); B.text(`${LETTER[i]}  ${value[j](q)}`, j + 0.5, y, { size: 14, weight: 650, align: 'center', color: 'ink' }); if (tie) B.text('=', j + 0.5, y + 0.5, { size: 17, weight: 700, align: 'center', color: 'ink' }); }));
      const orders = ranks.map(say), kinds = new Set(orders).size, down = cs.filter((q) => q.post < q.pre).length;
      read = `Final score: ${orders[0]}. Raw gain: ${orders[1]}. Share: ${orders[2]}.\n${kinds === 3 ? '**All three rankings differ.**' : kinds === 1 ? 'All three rankings agree here. Move a class and try to break them apart.' : 'Two of the rankings agree, the third does not.'}${down ? (down === 1 ? ' One class has lost ground, so its share is below zero.' : ` ${down} classes have lost ground, so their shares are below zero.`) : ''}`;
    } else if (big) {
      const { cs, r } = draw(`${law.value},${seed.value}`, law.value, seed.value), R = range(law.value, law.value), real = M.SURVEY.measured;
      legend([['blue', '14 invented courses with traditional teaching', { dot: true }], ['orange', '48 invented courses with active teaching', { dot: true }], ['muted', 'equal share: 0.23 and 0.48', { dash: true }], ['purple', 'these 62 courses; bar: middle 90% of 400 such surveys', { dot: true }], ['ink', 'Hake’s 62 real courses (upright mark)']]);
      [0.23, 0.48].forEach((g) => C.line(0, 100 * g, 100, 0, { color: 'muted', dash: true, width: 1.5 })); cs.forEach((c) => C.dot(c.pre, c.gain, { color: c.old ? 'blue' : 'orange', r: 4 }));
      D.vline(0, { color: 'grid', width: 1.5 }); WAYS.forEach(([k, l], i) => { const y = 2.35 - i, [lo, , hi] = R[k]; D.text(l.toLowerCase(), -0.96, y + 0.4, { size: 13, color: 'ink' }); D.rect(lo, y - 0.13, hi, y + 0.13, { fill: 'purple', fillAlpha: 0.25, stroke: false, radius: 4 }); D.dot(r[k], y, { color: 'purple', r: 6 }); D.line(real[k], y - 0.24, real[k], y + 0.24, { color: 'ink', width: 4 }); });
      const out = WAYS.filter(([k]) => real[k] < R[k][0] || real[k] > R[k][2]).map(([, l]) => l.toLowerCase());
      read = `Tied to the score before (0 = not at all): final score ${signed(r.post, 2)}, raw gain ${signed(r.gain, 2)}, share ${signed(r.share, 2)}. Hake found +0.55, −0.49, +0.02.\n${out.length ? `Under this law, Hake’s value lies outside the usual range for **${out.length > 1 ? `${out.slice(0, -1).join(', ')} and ${out.at(-1)}` : out[0]}**.` : 'All three of Hake’s values lie in the usual range of this law. That does not prove it.'}`;
    } else {
      const n = items.value, L = learn.value / 100, ps = group(`${n},${L},${room.value}`, n, L, room.value), valid = ps.filter((q) => q.pre < n), own = valid.map((q) => (q.post - q.pre) / (n - q.pre)), a = sum(ps.map((q) => q.pre)), b = sum(ps.map((q) => q.post)), g = (b - a) / (30 * n - a), av = mean(own), low = Math.min(-1, Math.floor(Math.min(...own))), long = curve(L, L), sure = long[n - 5][1];
      legend([['gold', 'one pupil (stronger: several on one spot)', { dot: true }], ['blue', 'share gained by the class, from class scores'], ['orange', 'mean of the pupils’ own shares'], ['muted', 'what to expect of a pupil with this score before', { dash: true }]]);
      E.setView([0, 100], [low - 0.05 * (1 - low), 1.08]); E.hline(0, { color: 'grid', width: 1.5 }); E.path(Array.from({ length: n }, (_, x) => [(100 * x) / n, M.ownShare(n, x, L)]).filter(([, y]) => y >= low), { color: 'muted', dash: true, width: 2 }); valid.forEach((q, i) => E.dot((100 * q.pre) / n, own[i], { color: 'gold', r: 5, alpha: 0.6 })); E.hline(g, { color: 'blue', width: 2.5 }); E.hline(av, { color: 'orange', width: 2.5 });
      F.hline(L, { color: 'blue', width: 3 }); F.path(long, { color: 'orange', width: 3 }); F.dot(n, sure, { color: 'orange', r: 7 }); F.dot(n, L, { color: 'blue', r: 7 }); F.vline(n, { color: 'muted', dash: true, width: 1 });
      const left = 30 - valid.length;
      read = `This class: share from class scores **${fixed(g, 2)}**, mean of the pupils’ own shares **${fixed(av, 2)}**. True share learned: ${fixed(L, 2)}.\nMany such classes, ${n} items: ${fixed(L, 2)} against ${fixed(sure, 2)}.${left ? ` ${many(left, 'pupil')} with a full score before ${left === 1 ? 'has' : 'have'} no own share.` : ''}`;
    }
  });
  v.readout(() => read);
}

/* ── 1.3 An aim that can be checked ── */
const AIM = { vague: ['The pupil understands why some volcanoes explode', ': at least two good points'], list: ['The pupil can list facts about volcanoes that explode', ': at least two facts'], explain: ['The pupil can explain why some volcanoes explode', ': at least two steps from cause to effect'] };
const sentence = ({ verb, notes, bar }) => `${AIM[verb][0]}${notes === 'closed' ? ', with the notes closed' : ''}${bar === 'two' ? AIM[verb][1] : ''}.`;
const VERBS = ['vague', 'list', 'explain'], ROWS = [['closed', 'two'], ['closed', 'none'], ['none', 'two'], ['none', 'none']], PROF = ['A', 'B', 'C', 'D', 'E', 'F'], ORDER = ASTRO.map((r, i) => i).sort((i, j) => mean(ASTRO[i]) - mean(ASTRO[j]));
const allow = (d) => ASTRO.map((r) => r.map((x, j) => (j === 3 ? x + d : x)));
export function aimViz(v) {
  const mode = v.select('show', [{ value: 'aim', label: 'word the aim' }, { value: 'pass', label: '142 teachers, one paper' }, { value: 'astro', label: 'six professors' }], 'aim');
  const verb = v.select('what the pupil does', [{ value: 'vague', label: 'understand' }, { value: 'list', label: 'list facts' }, { value: 'explain', label: 'explain' }], 'vague'), notes = v.select('condition', [{ value: 'none', label: 'not said' }, { value: 'closed', label: 'notes closed' }], 'none'), bar = v.select('standard', [{ value: 'none', label: 'not said' }, { value: 'two', label: 'at least two' }], 'none');
  const by = v.select('who marks', [{ value: 'both', label: 'two invented markers' }, { value: 'you', label: 'you and both of them' }], 'both'), at = v.slider('answer', 1, 10, 1, { step: 1, int: true }), mine = Array(10).fill(null);
  const mark = (x) => { mine[at.value - 1] = x; if (at.value < 10) at.set(at.value + 1); }, yes = v.button('good enough', () => mark(1)), no = v.button('not yet', () => mark(0)), wipe = v.button('clear my marks', () => { mine.fill(null); at.set(1); });
  v.shareState('my marks', { get: () => mine.map((x) => x ?? -1), set: (xs) => xs.forEach((x, i) => { mine[i] = x < 0 ? null : x; }), validate: (xs) => Array.isArray(xs) && xs.length === 10 && xs.every((x) => [-1, 0, 1].includes(x)) });
  const paper = v.select('paper', ['A', 'B'], 'B'), rule = v.select('a paper fails below', [{ value: 'own', label: 'each school’s own mark' }, { value: 'one', label: 'one mark for all' }], 'own'), cut = v.slider('pass mark for all', 50, 98, 75, { step: 1, int: true });
  const plus = v.slider('points added to Professor D', 0, 2, 0, { step: 0.1, decimals: 1 });
  const A = board(v, sentence({ verb: 'vague', notes: 'none', bar: 'none' }), { height: 600, weight: 1.25 }), B = board(v, 'All twelve wordings: answers marked alike by the two invented markers', { x: [0, 3], y: [0, 4.5], height: 580 }), C = panel(v, 'Pairs of markers: answers marked alike', { x: [0, 100], y: [0, 3], xlabel: 'marked alike (%)', yticks: [], height: 300 });
  const D = panel(v, 'One dot for each teacher', { x: [48, 100], y: [0, 19], xlabel: 'mark given to the same paper', ylabel: 'teachers', height: 340, weight: 1.2 }), E = panel(v, 'Teachers who would fail it, for every common pass mark', { x: [49, 99], y: [0, 147], xlabel: 'pass mark', ylabel: 'failing marks (of 142)', height: 340 });
  const F = panel(v, 'Eleven papers in astronomy, six markers', { x: [0.6, 11.4], y: [4, 10.7], xlabel: 'papers, weakest first (by mean mark)', ylabel: 'mark (out of 10)', height: 350, xticks: ORDER.map((p, i) => [i + 1, String(p + 1)]), weight: 1.2 }), G = panel(v, 'Agreement of single markers', { x: [-0.06, 2.06], y: [0.5, 0.9], xlabel: 'points added to Professor D', ylabel: 'agreement (1 = perfect)', height: 350 });
  let tops = []; A.onClick((x, y) => { const i = tops.findIndex((t) => y <= t[0] && y > t[1]); if (mode.value !== 'aim' || by.value !== 'you' || i < 0) return; at.set(i + 1); if (x > 0.62) mine[i] = mine[i] === 1 ? 0 : 1; });
  const legend = legends(v), grid = VERBS.map((q) => ROWS.map(([n, b]) => M.agreement(M.marksOf(0, { verb: q, notes: n, bar: b }), M.marksOf(1, { verb: q, notes: n, bar: b })))), fine = Array.from({ length: 41 }, (_, i) => [i / 20, M.icc(allow(i / 20))]), fails = Object.fromEntries(['A', 'B'].map((p) => { const all = [...MARKS[p][75], ...MARKS[p][70]]; return [p, (c) => all.filter((x) => x < c).length]; })); let read = '';
  v.render(() => {
    const m = mode.value, aim = m === 'aim', pass = m === 'pass', astro = m === 'astro', you = by.value === 'you', one = rule.value === 'one'; vis([verb, notes, bar, by], aim); vis([at, yes, no, wipe], aim && you); vis([paper, rule], pass); vis([cut], pass && one); vis([plus], astro); show(A, aim); show(B, aim && !you); show(C, aim && you); [D, E].forEach((s) => show(s, pass)); [F, G].forEach((s) => show(s, astro));
    if (aim) {
      size(A, 600, you ? 720 : 640);
      const w = { verb: verb.value, notes: notes.value, bar: bar.value }, one1 = M.marksOf(0, w), two2 = M.marksOf(1, w), cols = you ? [['you', mine], ['1', one1], ['2', two2]] : [['1', one1], ['2', two2]], W = A.width, Hh = A.height, head = 30, tall = (Hh - head) / 10, small = W < 340, cell = small ? 28 : 34, font = small ? 12.5 : 13, left = W - 6 - cols.length * cell; A.setTitle(sentence(w));
      A.textPx('answer', 8, head / 2, { size: 12.5, color: 'muted' }); cols.forEach(([l], j) => A.textPx(l === 'you' ? l : `m. ${l}`, left + (j + 0.5) * cell, head / 2, { size: 12.5, align: 'center', color: 'muted', weight: 650 })); tops = [];
      M.ANSWERS.forEach((q, i) => {
        const y0 = head + i * tall, mid = y0 + tall / 2, sel = you && at.value === i + 1, open = !you || mine[i] != null, ls = [...wrap(A, `${i + 1}. ${q.text}`, left - 14, font), ...(q.copied ? wrap(A, 'copied from the notes', left - 14, font) : [])], n = ls.length - (q.copied ? wrap(A, 'copied from the notes', left - 14, font).length : 0); tops.push([1 - y0 / Hh, 1 - (y0 + tall) / Hh]);
        const X = (x) => x / W, Y = (y) => 1 - y / Hh; if (sel) A.rect(X(2), Y(y0 + tall - 2), X(W - 2), Y(y0 + 2), { color: 'gold', width: 2.5, fill: 'gold', fillAlpha: 0.1, radius: 7 }); else if (i) A.line(X(4), Y(y0), X(W - 4), Y(y0), { color: 'grid', width: 1 });
        ls.forEach((l, k) => A.textPx(l, 8, mid + (k - (ls.length - 1) / 2) * 14.5, { size: font, color: k >= n ? 'purple' : 'ink' }));
        cols.forEach(([l, marks], j) => { const x = left + (j + 0.5) * cell, g = marks[i], known = l === 'you' ? g != null : open, s = 10; A.rect(X(x - s), Y(mid + s), X(x + s), Y(mid - s), known ? { color: g ? 'green' : 'red', width: 2, fill: g ? 'green' : 'red', fillAlpha: g ? 0.35 : 0.12, radius: 5 } : { color: 'faint', width: 1.5, dash: true, radius: 5 }); A.textPx(known ? (g ? '✓' : '–') : '?', x, mid + 1, { size: 15, weight: 700, align: 'center', color: known ? 'ink' : 'muted' }); });
      });
      const z = M.agreement(one1, two2), k = (q) => (q.kappa == null ? 'no kappa, because each used one and the same answer throughout' : `kappa ${fixed(q.kappa, 2)}`);
      legend([['green', 'good enough', { area: true }], ['red', 'not yet', { area: true }], you ? ['gold', 'the answer you are on', { area: true }] : ['gold', 'your wording', { area: true }], !you && ['blue', 'stronger blue: more answers marked alike', { area: true }], you && ['teal', 'marked alike by the two', { area: true }], you && ['muted', 'what two coins reach on average', { dash: true }]]);
      if (!you) {
        [['understand', 0], ['list facts', 1], ['explain', 2]].forEach(([l, j]) => B.text(l, j + 0.5, 4.25, { size: 13, align: 'center', color: 'ink', weight: 600 })); let mark1;
        ROWS.forEach(([n, b], r) => VERBS.forEach((q, j) => { const g = grid[j][r], y = 3 - r, on = q === w.verb && n === w.notes && b === w.bar; B.rect(j + 0.05, y + 0.05, j + 0.95, y + 0.95, { fill: 'blue', fillAlpha: 0.06 + 0.055 * g.same, stroke: false, radius: 8 }); if (on) mark1 = [j, y]; B.text(`${g.same} of 10`, j + 0.5, y + 0.72, { size: 15, weight: 700, align: 'center', color: 'ink' }); [n === 'closed' ? 'notes closed' : 'no condition', b === 'two' ? 'at least two' : 'no standard'].forEach((l, i) => B.text(l, j + 0.5, y + 0.44 - 0.19 * i, { size: 12, align: 'center', color: 'ink' })); }));
        B.rect(mark1[0] + 0.05, mark1[1] + 0.05, mark1[0] + 0.95, mark1[1] + 0.95, { color: 'gold', width: 4, fill: false, radius: 8 });
        const good = sum(one1.map((x, i) => x && two2[i]));
        read = `The two markers agree on **${z.same} of 10** answers (${k(z)}). Two coins agree on ${z.same} or more in ${100 * M.coins(10, z.same) > 99.5 ? 'nearly all' : 100 * M.coins(10, z.same) < 1 ? 'fewer than 1%' : pct(M.coins(10, z.same))} of tries.\n${w.verb === 'list' ? 'Both accept answer 2, which explains nothing: easy to check is not the same as worth aiming at.' : `${many(good, 'answer')} ${good === 1 ? 'passes' : 'pass'} with both.`}`;
      } else {
        const done = mine.filter((x) => x != null).length, some = (xs) => xs.map((x, i) => (mine[i] == null ? null : x)), pairs = [['you and marker 1', M.agreement(mine, one1)], ['you and marker 2', M.agreement(mine, two2)], ['markers 1 and 2', M.agreement(some(one1), some(two2))]];
        C.vline(50, { color: 'muted', dash: true }); pairs.forEach(([l, q], i) => { const y = 2 - i; if (q.n) C.rect(0, y + 0.18, Math.max(0.6, 100 * q.po), y + 0.5, { fill: 'teal', fillAlpha: 0.6, stroke: false }); C.text(`${l}: ${q.n ? `${q.same} of ${q.n}` : 'nothing yet'}`, 3, y + 0.7, { size: 13, color: 'ink', plate: true }); });
        read = done ? `You have marked ${done} of 10. You agree with marker 1 on **${pairs[0][1].same}** and with marker 2 on **${pairs[1][1].same}**${done === 1 ? '' : ' of them'}.\nNobody holds the key here. Change the wording, clear your marks and mark again.` : 'Read the aim above the answers. Tap the box “you” in each row, or use the two buttons.\nThe other markers’ decisions appear once you have made yours.';
      }
    } else if (pass) {
      const q = paper.value, color = q === 'A' ? 'blue' : 'orange', all = [75, 70].flatMap((s) => MARKS[q][s].map((x) => ({ x, fail: x < (one ? cut.value : s) }))).sort((a, b) => a.x - b.x || b.fail - a.fail), f = all.filter((t) => t.fail).length, count = {}, r = clamp(0.42 * Math.min(Math.abs(D.X(1) - D.X(0)), Math.abs(D.Y(1) - D.Y(0))), 1.8, 6);
      legend([[color, `passes paper ${q}`, { dot: true }], f > 0 && ['red', `fails paper ${q}`, { dot: true }], ['blue', 'paper A'], ['orange', 'paper B'], ['gold', one ? 'your pass mark' : 'with each school’s own pass mark', one ? {} : { dash: true }]]);
      all.forEach((t) => { const n = (count[t.x] = (count[t.x] ?? 0) + 1); D.dot(t.x, n - 0.5, { color: t.fail ? 'red' : color, r }); }); if (one) D.vline(cut.value - 0.5, { color: 'gold', width: 2.5 });
      [['A', 'blue'], ['B', 'orange']].forEach(([p, c]) => { const pts = []; for (let c1 = 50; c1 <= 98; c1++) { pts.push([Math.max(50, c1 - 0.5), fails[p](c1)], [Math.min(98, c1 + 0.5), fails[p](c1)]); } E.path(pts, { color: c, width: 3 }); }); E.text('A', 95, fails.A(95) - 22, { color: 'blue', size: 14, weight: 700, align: 'center' }); E.text('B', 77, fails.B(77) + 16, { color: 'orange', size: 14, weight: 700, align: 'center' });
      if (one) { E.vline(cut.value, { color: 'gold', width: 2.5 }); E.dot(cut.value, f, { color: 'gold', r: 7 }); } else E.hline(f, { color: 'gold', width: 2.5, dash: true });
      const xs = all.map((t) => t.x);
      read = `Paper ${q}, ${one ? `pass mark ${cut.value} for all` : 'each school’s own pass mark (70 or 75)'}: **${f} of 142** teachers ${f === 1 ? 'fails' : 'fail'} it, ${142 - f} ${142 - f === 1 ? 'passes' : 'pass'} it.\nIt is one and the same paper. Its marks run from ${xs[0]} to ${xs.at(-1)}; the middle half lies between ${xs[35]} and ${xs[106]}.`;
    } else {
      const add = plus.value, T = allow(add), z = M.icc(T), order = M.meanCorrelation(ASTRO), row = T[8], lo = Math.min(...row), hi = Math.max(...row);
      legend([['purple', 'Professor D', { dot: true }], ['blue', 'the five others', { dot: true }], ['gold', 'paper 9', { area: true }], ['green', 'agreement on the exact mark'], ['muted', 'agreement on the order, shifts forgiven', { dash: true }]]);
      const nine = ORDER.indexOf(8) + 1; F.rect(nine - 0.4, lo - 0.15, nine + 0.4, hi + 0.15, { fill: 'gold', fillAlpha: 0.25, color: 'gold', width: 2, radius: 6 });
      PROF.forEach((_, j) => { if (j === 3) return; F.path(ORDER.map((p, i) => [i + 1, T[p][j]]), { color: 'blue', width: 1.2, alpha: 0.5 }); ORDER.forEach((p, i) => F.dot(i + 1, T[p][j], { color: 'blue', r: 4 })); }); F.path(ORDER.map((p, i) => [i + 1, T[p][3]]), { color: 'purple', width: 3 }); ORDER.forEach((p, i) => F.dot(i + 1, T[p][3], { color: 'purple', r: 5 }));
      G.hline(z.order, { color: 'muted', dash: true, width: 2 }); G.path(fine.map(([x, q]) => [x, q.exact]), { color: 'green', width: 3 }); G.dot(add, z.exact, { color: 'green', r: 7 });
      read = `${add ? `With ${fixed(add)} added to D’s marks` : 'Marks as given'}: agreement on the exact mark **${fixed(z.exact, 2)}**, on the order **${fixed(z.order, 2)}** (1 = perfect).\nPaper 9 ${add ? 'still runs' : 'runs'} from ${fixed(lo)} to ${fixed(hi)}. No shift can change the order: pairs of markers correlate ${fixed(order, 2)} on average.`;
    }
  });
  v.readout(() => read);
}

/* ── 1.4 Bloom’s taxonomy ── */
const LEVELS = { 1956: ['Knowledge', 'Comprehension', 'Application', 'Analysis', 'Synthesis', 'Evaluation'], 2001: ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'] }, SHORT = { 1956: ['Know.', 'Comp.', 'Appl.', 'Ana.', 'Syn.', 'Eval.'], 2001: ['Rem.', 'Und.', 'Appl.', 'Ana.', 'Eval.', 'Crea.'] };
const seat = (scheme, l) => (scheme === '2001' && l > 3 ? 9 - l : l); // Synthesis became Create and changed places with Evaluation
const WHY = ['asks for something taught', 'asks for it in the pupil’s own words or examples', 'asks to use a known rule on a case', 'asks to find how the parts hang together', 'asks to put something new together', 'asks for a judgement'];
export function bloomViz(v) {
  const mode = v.select('show', [{ value: 'sort', label: 'sort real questions' }, { value: 'pair', label: 'two questions, 100 pupils' }, { value: 'raters', label: 'two sorters' }], 'sort');
  const set = v.select('examination', [{ value: 'english', label: 'English' }, { value: 'geometry', label: 'geometry' }], 'english'), scheme = v.select('scheme', ['1956', '2001'], '1956');
  const at6 = v.slider('question', 1, 6, 1, { step: 1, int: true }), at10 = v.slider('question', 1, 10, 1, { step: 1, int: true }), at = () => (set.value === 'english' ? at6 : at10), mine = { english: Array(6).fill(0), geometry: Array(10).fill(0) }, now = () => at().value - 1;
  const move = (by) => { const row = mine[set.value], S = scheme.value; row[now()] = seat(S, clamp(seat(S, row[now()]) + by, 0, 5)); }, down = v.button('one level down', () => move(-1)), up = v.button('one level up', () => move(1));
  const other = v.toggle('show a second, invented sorter', false), met = v.toggle('the class has practised these very questions', false);
  v.shareState('my sorting', { get: () => [...mine.english, ...mine.geometry], set: (xs) => { mine.english = xs.slice(0, 6); mine.geometry = xs.slice(6); }, validate: (xs) => Array.isArray(xs) && xs.length === 16 && xs.every((x) => Number.isInteger(x) && x >= 0 && x < 6) });
  const pc = { step: 1, int: true, fmt: (x) => `${x}%` }, topic = v.select('the two questions are about', [{ value: 'same', label: 'the same topic' }, { value: 'apart', label: 'different topics' }], 'same'), r = v.slider('solve the recall question', 0, 100, 60, pc), c = v.slider('of these, solve the analysis question', 0, 100, 70, pc), d = v.slider('of the others, solve it all the same', 0, 100, 0, pc);
  const strict = v.button('a strict ladder', () => { topic.value = 'same'; r.set(60); c.set(70); d.set(0); }), hard = v.button('a hard fact, an easy analysis', () => { topic.value = 'apart'; r.set(15); c.set(80); d.set(80); });
  const h = v.slider('each sorter hits the true level', 40, 100, 50, pc), k = v.select('levels', [{ value: '6', label: 'six' }, { value: '3', label: 'three' }, { value: '2', label: 'two' }], '6');
  const Q = board(v, 'The question', { full: true, height: 118 }), A = board(v, 'Your sorting', { height: 420, weight: 1.2 }), B = panel(v, 'Questions at each level', { x: [-0.5, 5.5], y: [0, 10], height: 420, ylabel: 'questions' }), C = panel(v, 'You against the second sorter', { x: [0, 6], y: [0, 6], xlabel: 'your level', ylabel: 'second sorter', height: 420 });
  const D = board(v, 'One dot for each pupil', { height: 360, x: [-0.02, 2.02], y: [-0.02, 2.02] }), E = panel(v, 'Which question is harder?', { x: [0, 2], y: [0, 100], ylabel: 'pupils who solve it (%)', height: 360, xticks: [[0.5, 'recall'], [1.5, 'analysis']] });
  const F = panel(v, 'Where the two sorters put the same questions', { x: [0, 6], y: [0, 6], xlabel: 'first sorter', ylabel: 'second sorter', height: 350 }), G = panel(v, 'Agreement, from careless to perfect', { x: [38, 102], y: [0, 1.04], xlabel: 'each hits the true level (%)', height: 350 });
  let rows = []; A.onClick((x, y) => { if (mode.value !== 'sort') return; const i = rows.findIndex((t) => y <= t[0] && y > t[1]); if (i < 0) return; at().set(i + 1); const l = Math.floor((x - rows.left) / rows.cell); if (l >= 0 && l < 6) mine[set.value][i] = seat(scheme.value, l); });
  const legend = legends(v), table = memo((x, n) => M.sorters(x, n)), lines = [6, 3, 2].map((n) => Array.from({ length: 61 }, (_, i) => [40 + i, M.sorters(0.4 + i / 100, n)])); let read = '';
  v.render(() => {
    const m = mode.value, sort = m === 'sort', pair = m === 'pair', raters = m === 'raters'; vis([set, scheme, down, up, other], sort); vis([met], sort && other.value); vis([at6], sort && set.value === 'english'); vis([at10], sort && set.value !== 'english'); vis([topic, r, c, d, strict, hard], pair); vis([h, k], raters); show(Q, sort); show(A, sort); show(B, sort && !other.value); show(C, sort && other.value); [D, E].forEach((s) => show(s, pair)); [F, G].forEach((s) => show(s, raters));
    if (sort) {
      size(Q, 88, 146); size(A, 400, 330);
      const list = QUESTIONS[set.value], N = list.length, i0 = now(), S = scheme.value, my = mine[set.value], his = list.map((q) => (met.value ? 0 : q.level)), two = other.value;
      legend([['gold', 'your level', { area: true }], two && ['purple', 'the second sorter’s level', { dot: true }], two && ['green', 'the same level from both', { area: true }], ['ink', 'the question you are on (heavy type)']]);
      const ls = wrap(Q, list[i0].text, Q.width - 24, Q.width < 420 ? 13.5 : 15, 550), top = 14 + (two ? 0 : 6); ls.forEach((l, i) => Q.textPx(l, 12, top + i * 18, { size: Q.width < 420 ? 13.5 : 15, weight: 550 })); if (two) wrap(Q, met.value ? 'Second sorter: practised, so recall.' : `Second sorter: ${WHY[his[i0]]}.`, Q.width - 24, 13).forEach((l, i) => Q.textPx(l, 12, top + ls.length * 18 + 5 + i * 16, { size: 13, color: 'purple' })); Q.setTitle(`${set.value === 'english' ? 'English' : 'Geometry'}, question ${i0 + 1} of ${N}`);
      const W = A.width, Hh = A.height, head = 26, tall = (Hh - head) / N, left = W < 420 ? 82 : 124, cell = (W - left - 6) / 6, X = (x) => x / W, Y = (y) => 1 - y / Hh; rows = []; rows.left = X(left); rows.cell = X(cell);
      SHORT[S].forEach((l, j) => A.textPx(W < 420 ? l.slice(0, 3) : l, left + (j + 0.5) * cell, 12, { size: 12, align: 'center', color: 'ink', weight: 600 }));
      list.forEach((q, i) => { const y0 = head + i * tall, mid = y0 + tall / 2, on = i === i0, s = Math.min(15, tall / 2 - 3); rows.push([Y(y0), Y(y0 + tall)]); A.textPx(q.name, 4, mid, { size: W < 420 ? 12 : 13, weight: on ? 750 : 450, color: 'ink' }); for (let l = 0; l < 6; l++) { const x = left + (l + 0.5) * cell, a = seat(S, my[i]) === l, b = two && seat(S, his[i]) === l; A.rect(X(x - cell / 2 + 2), Y(mid + s), X(x + cell / 2 - 2), Y(mid - s), a ? { fill: b ? 'green' : 'gold', fillAlpha: 0.6, color: b ? 'green' : 'gold', width: 2, radius: 5 } : { color: 'grid', width: 1.2, fill: 'muted', fillAlpha: 0.05, radius: 5 }); if (b) A.dot(X(x), Y(mid), { color: 'purple', r: 6 }); } });
      const lab = SHORT[S], z = M.agreement(my, his), count = LEVELS[S].map((_, l) => my.filter((x) => seat(S, x) === l).length), empty = count.filter((x) => !x).length;
      if (!two) { B.setView([-0.5, 5.5], [0, N + 0.6]); B.setTicks(lab.map((l, j) => [j, l]), [0, 2, 4, 6, 8, 10].filter((x) => x <= N)); count.forEach((x, l) => x && B.rect(l - 0.35, 0, l + 0.35, x, { fill: 'gold', fillAlpha: 0.6, color: 'gold', width: 2 })); }
      else { const t = lab.map((l, j) => [j + 0.5, l]); C.setTicks(t, t); for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const n = my.filter((x, i) => seat(S, x) === a && seat(S, his[i]) === b).length; C.rect(a + 0.04, b + 0.04, a + 0.96, b + 0.96, { fill: a === b ? 'green' : 'muted', fillAlpha: n ? 0.4 : a === b ? 0.13 : 0.05, stroke: false, radius: 5 }); if (n) C.text(String(n), a + 0.5, b + 0.5, { size: 16, weight: 700, align: 'center', color: 'ink' }); } }
      read = two ? `You and the second sorter agree on **${z.same} of ${N}** questions${z.kappa == null ? '. Both of you use one level only, so kappa is not defined' : ` (kappa ${fixed(z.kappa, 2)})`}.\n${met.value ? 'Practised beforehand, every question can be answered from memory: the level sits in the pupil’s past as well as in the words.' : 'A difference is no mistake: there is no answer key. Can you defend your level?'}` : `Your sorting leaves ${empty === 1 ? 'one level' : `${['no', 'one', 'two', 'three', 'four', 'five'][empty]} levels`} empty. ${count[0] === N ? 'Everything starts on the lowest level: move up what you think needs more than memory.' : `${many(count[0], 'question')} ${count[0] === 1 ? 'stays' : 'stay'} on the lowest level.`}\nWhen you are ready, show the second sorter.`;
    } else if (pair) {
      const t = M.twoQuestions(r.value, c.value, d.value), same = topic.value === 'same'; legend([['blue', 'solves both', { dot: true }], ['teal', 'solves only the recall question', { dot: true }], ['red', 'solves only the analysis question', { dot: true }], ['muted', 'solves neither', { dot: true }], same && ['ink', 'most that a strict ladder allows', { dash: true }]]);
      const big = clamp(D.width / 110, 3.2, 4.6); [[t.both, 1, 1, 'blue', 'both'], [t.low, 0, 1, 'teal', 'recall only'], [t.high, 1, 0, 'red', 'analysis only'], [t.none, 0, 0, 'muted', 'neither']].forEach(([n, x, y, color, l]) => { D.rect(x + 0.02, y + 0.02, x + 0.98, y + 0.98, { color, width: 2, fill: color, fillAlpha: 0.08, radius: 8 }); D.text(`${n} ${l}`, x + 0.07, y + 0.88, { size: 14, weight: 700, color: 'ink' }); for (let i = 0; i < n; i++) D.dot(x + 0.09 + 0.091 * (i % 10), y + 0.75 - 0.074 * Math.floor(i / 10), { color, r: big }); });
      E.rect(0.2, 0, 0.8, t.recall, { fill: 'blue', fillAlpha: 0.35, color: 'blue', width: 2 }); if (t.low) E.rect(0.2, t.both, 0.8, t.recall, { fill: 'teal', fillAlpha: 0.6, stroke: false }); E.rect(1.2, 0, 1.8, t.other, { fill: 'blue', fillAlpha: 0.35, color: 'blue', width: 2 }); if (t.high) E.rect(1.2, t.both, 1.8, t.other, { fill: 'red', fillAlpha: 0.6, stroke: false }); if (same) E.line(0, t.recall, 2, t.recall, { color: 'ink', dash: true, width: 2 });
      const harder = t.recall === t.other ? 'Both are equally hard' : t.recall < t.other ? '**The recall question is the harder one**' : 'The analysis question is the harder one';
      read = `${harder}: ${t.recall} of 100 solve recall, ${t.other} solve analysis.\n${same ? (t.high ? `${t.high} ${t.high === 1 ? 'pupil solves' : 'pupils solve'} the higher task and ${t.high === 1 ? 'misses' : 'miss'} the lower one. A strict ladder on one topic allows none.` : 'Nobody solves the higher task without the lower one: a strict ladder would look like this.') : 'The questions need different facts, so this cannot test the ladder of 1956. It only shows whether a higher level must mean a harder question.'}`;
    } else {
      const n = Number(k.value), x = h.value / 100, z = table(`${x},${n}`, x, n), most = Math.max(...z.J.flat()), own = lines[[6, 3, 2].indexOf(n)]; F.setView([0, n], [0, n]); const t = Array.from({ length: n }, (_, i) => [i + 0.5, String(i + 1)]); F.setTicks(t, t);
      legend([['blue', 'share of the questions in each box (%); outlined: same level', { area: true }], ['green', `agreement, ${{ 6: 'six', 3: 'three', 2: 'two' }[n]} levels`], ['purple', 'kappa, for the same levels'], n !== 6 && ['muted', 'the same two for six levels', { dash: true }]]);
      z.J.forEach((q, i) => q.forEach((p, j) => { F.rect(i + 0.02, j + 0.02, i + 0.98, j + 0.98, { fill: 'blue', fillAlpha: 0.03 + 0.65 * (p / most), ...(i === j ? { color: 'ink', width: 2 } : { stroke: false }), radius: 4 }); if (p > 1e-9) F.text(100 * p < 1 ? '<1' : fixed(100 * p, 0), i + 0.5, j + 0.5, { size: n === 6 ? 12.5 : 16, align: 'center', weight: 650, color: 'ink' }); }));
      if (n !== 6) { G.path(lines[0].map(([a, q]) => [a, q.po]), { color: 'muted', dash: true }); G.path(lines[0].map(([a, q]) => [a, q.kappa]), { color: 'muted', dash: true }); } G.path(own.map(([a, q]) => [a, q.po]), { color: 'green', width: 3 }); G.path(own.map(([a, q]) => [a, q.kappa]), { color: 'purple', width: 3 }); G.dot(h.value, z.po, { color: 'green', r: 7 }); G.dot(h.value, z.kappa, { color: 'purple', r: 7 });
      const six = lines[0][h.value - 40][1];
      read = `${{ 6: 'Six', 3: 'Three', 2: 'Two' }[n]} levels: the sorters agree on **${pct(z.po)}** of the questions; blind sorting would give ${pct(z.pe)}. Kappa **${fixed(z.kappa, 2)}**.\n${n === 6 ? 'Now merge the levels and change nothing else.' : h.value === 100 ? 'With perfect sorters merging changes neither number.' : `With six levels the same two sorters had ${pct(six.po)} and ${fixed(six.kappa, 2)}. They did not get better; the boxes got wider.`}`;
    }
  });
  v.readout(() => read);
}
