// Visualizations for PSYCH 8.10–8.13. Models: ch08d.model.shared.js; published numbers: ch08d.data.shared.js; the experiments run in ch08.run.shared.js.
import { byCell, cross, exGauss, ordered, rng, slopeCI, meanCI, trialRunner, wilson } from './ch08.run.shared.js';
import { binomial } from './ch07c.model.shared.js';
import * as M from './ch08d.model.shared.js';
import { BY_CYCLE, CELLS, CYCLE, EXP5, FOUND, HAARLEM, MARX, PEOPLE, R1997, REPORTS, RESIDUE, SLOPES, TURNED, VIEWS, WORDS } from './ch08d.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', grid: false, height: 310, minWidth: 285, ...o, gutter: { r: 16, ...o.gutter } });
const show = (stages, on) => stages.forEach((s) => { const d = on ? '' : 'none'; if (s.el.style.display !== d) s.el.style.display = d; });
const vis = (controls, on) => controls.forEach((c) => { const e = c.el ?? c; if (e.hidden !== !on) e.hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean));
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const thousands = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',');
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const pct = (x) => `${Math.round(100 * x)}%`;
const PEOPLE_OR_MODEL = [{ value: 'sim', label: 'a simulated observer' }, { value: 'you', label: 'you' }];
const LIGHT = [240, 240, 236], DARK = [44, 44, 48], FIELD = [146, 146, 146], EDGE = [28, 28, 32];
const middle = (a) => { const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const cachedStreets = new Map(), streetOf = (q) => { const k = `${q.seed} ${q.place}`; if (!cachedStreets.has(k)) { if (cachedStreets.size > 60) cachedStreets.clear(); cachedStreets.set(k, M.street(q.seed, q.place)); } return cachedStreets.get(k); };

/* ── 8.10 ── */
const WAYS = [{ value: 'blank', label: 'grey between' }, { value: 'none', label: 'nothing between' }, { value: 'fade', label: 'slow fade' }];
/** One thing of the street; k = strength from 0 to 1. */
function thing(S, o, k = 1) {
  const st = (fill, fillAlpha, more = {}) => ({ fill, fillAlpha: fillAlpha * k, color: 'ink', alpha: 0.75 * k, width: 1.3, ...more }), pen = { color: 'ink', alpha: 0.75 * k, width: 1.6 }, { x, y } = o, s = o.s ?? 1;
  const under = { fill: 'panel', fillAlpha: k, stroke: false }, solid = (pts, fill, a) => { S.poly(pts, under); S.poly(pts, st(fill, a)); }, block = (x0, y0, x1, y1, fill, a) => solid([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, a), disc = (a, b, q, fill, al) => { S.circle(a, b, q, under); S.circle(a, b, q, st(fill, al)); };
  switch (o.type) {
    case 'sun': S.circle(x, y, 0.4, st('gold', 0.7)); break;
    case 'cloud': solid([[-0.9, -0.3], [-0.95, 0], [-0.6, 0.18], [-0.35, 0.45], [0.1, 0.48], [0.4, 0.2], [0.8, 0.1], [0.9, -0.3]].map(([a, b]) => [x + a * s, y + b * s]), 'muted', 0.28); break;
    case 'bird': S.path([[x - 0.3, y + 0.18], [x - 0.13, y + 0.2], [x, y], [x + 0.13, y + 0.2], [x + 0.3, y + 0.18]], { ...pen, width: 2 }); break;
    case 'wall': block(x, y, x + o.w, y + o.h, o.c, 0.26); break;
    case 'roof': solid(o.form === 'peak' ? [[x - 0.12, y], [x + o.w / 2, y + 0.9], [x + o.w + 0.12, y]] : [[x - 0.12, y], [x + 0.35, y + 0.6], [x + o.w - 0.35, y + 0.6], [x + o.w + 0.12, y]], 'red', 0.4); break;
    case 'chimney': block(x, y, x + 0.3, y + 0.75, 'red', 0.65); break;
    case 'window': { const top = o.round ? Array.from({ length: 9 }, (_, i) => [x + 0.25 - 0.25 * Math.cos((Math.PI * i) / 8), y + 0.35 + 0.25 * Math.sin((Math.PI * i) / 8)]) : [[x, y + 0.6], [x + 0.5, y + 0.6]]; solid([[x, y], ...top, [x + 0.5, y]], 'accent', 0.5); break; }
    case 'door': block(x, y, x + 0.52, y + 1, 'orange', 0.6); break;
    case 'tree': block(x - 0.1 * s, y, x + 0.1 * s, y + 0.75 * s, 'orange', 0.6); if (o.fir) solid([[x - 0.62 * s, y + 0.6 * s], [x, y + 2.1 * s], [x + 0.62 * s, y + 0.6 * s]], 'green', 0.6); else disc(x, y + 1.4 * s, 0.62 * s, 'green', 0.6); break;
    case 'lamp': S.line(x, y, x, y + 2.35, { ...pen, width: 3 }); S.line(x, y + 2.35, x + 0.42, y + 2.35, { ...pen, width: 2.5 }); S.circle(x + 0.42, y + 2.22, 0.14, st('gold', 0.9)); break;
    case 'bench': block(x - 0.7, y + 0.28, x + 0.7, y + 0.4, 'orange', 0.7); block(x - 0.7, y + 0.5, x + 0.7, y + 0.7, 'orange', 0.7); for (const d of [-0.55, 0.55]) S.line(x + d, y, x + d, y + 0.7, pen); break;
    case 'box': block(x - 0.24, y + 0.3, x + 0.24, y + 1, 'purple', 0.6); S.line(x, y, x, y + 0.3, { ...pen, width: 3 }); S.line(x - 0.13, y + 0.8, x + 0.13, y + 0.8, pen); break;
    case 'car': { const g = o.right ? 1 : -1; solid([[-1.1, 0.2], [-1.1, 0.55], [-0.75, 0.6], [-0.6, 0.95], [0.2, 0.95], [0.5, 0.6], [1.1, 0.5], [1.1, 0.2]].map(([a, b]) => [x + g * a, y + b]), 'blue', 0.6); S.poly([[-0.05, 0.62], [-0.05, 0.87], [0.17, 0.87], [0.38, 0.62]].map(([a, b]) => [x + g * a, y + b]), st('panel', 0.9)); for (const d of [-0.65, 0.65]) S.circle(x + d, y + 0.2, 0.2, st('ink', 0.85)); S.circle(x + g * 1.03, y + 0.42, 0.07, st('gold', 1)); break; }
    default:
  }
}
function drawStreet(S, scene, mix) { // mix 0 = first picture, 1 = second
  S.rect(0, 0, 12, 2.55, { fill: 'muted', fillAlpha: 0.16, stroke: false }); S.rect(0, 0.2, 12, 1.25, { fill: 'ink', fillAlpha: 0.12, stroke: false }); S.line(0, 2.55, 12, 2.55, { color: 'ink', alpha: 0.4, width: 1 });
  scene.a.forEach((o, i) => { if (i !== scene.i) { thing(S, o); return; } if (mix < 1) thing(S, o, 1 - mix); if (mix > 0 && scene.b.length === scene.a.length) thing(S, scene.b[i], mix); });
}
const lookedWay = (q) => (q.shown[0]?.name ?? '').replace('look ', '');

/**
 * The runner, with one guard. A press answers at once and may change the buttons under the finger; a touch then
 * sends its click to the new button, which would answer the next question too. Such a click is dropped here.
 */
function tasks(v, stage, cfg) {
  const run = trialRunner(v, stage, cfg); if (typeof window === 'undefined') return run;
  const zone = stage.el?.parentElement ?? null, key = (e) => e.target.closest?.('button') ?? null; let from = null;
  const down = (e) => { from = key(e); }, click = (e) => { const b = key(e); if (b && e.detail && b !== from && (zone?.contains(b) ?? false)) { e.stopImmediatePropagation(); e.preventDefault(); } };
  window.addEventListener('pointerdown', down, true); window.addEventListener('click', click, true); v.onCleanup(() => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('click', click, true); });
  return run;
}
export function changeViz(v) {
  const mode = v.select('show', [{ value: 'look', label: 'look for the change' }, { value: 'people', label: '53 people' }, { value: 'timing', label: 'timing and flashes' }], 'look');
  const way = v.select('from picture to picture', WAYS, 'blank'), who = v.select('results of', PEOPLE_OR_MODEL, 'sim');
  const holds = v.slider('simulated: things it compares per switch', 1, 16, 5, { step: 1, int: true });
  let hand = 0; let pressed = -1e9; const next = v.button('Example: next picture', () => { const t = performance.now(); if (t - pressed < 340) return; pressed = t; hand = (hand + 1) % 4; }), mark = v.toggle('mark the change in the example', true);
  v.shareState('example picture', { get: () => ({ hand }), validate: (d) => [0, 1, 2, 3].includes(d?.hand), set: (d) => { hand = d.hand; } });
  const kind = v.select('what changed', Object.entries(FOUND).map(([value, q]) => ({ value, label: q.name })), 'all'), chance = v.slider('chance to find it in one cycle (%)', 2, 50, 10, { step: 1, int: true });
  const picture = v.slider('picture shown for (ms)', 200, 1200, 240, { step: 20, int: true }), grey = v.slider('grey shown for (ms)', 0, 400, 80, { step: 20, int: true });

  const S = v.stage({ title: 'A street: find what changes', x: [0, 12], y: [-0.75, 8], axes: false, height: 390, minWidth: 285, weight: 1.5, aspect: 0.72 });
  const R = panel(v, 'When the change was found', { x: [0.4, 3.6], y: [0, 35], xticks: [[1, 'grey'], [2, 'nothing'], [3, 'fade']], yticks: [0, 5, 10, 15, 20, 25], xlabel: 'between the pictures', ylabel: 'time (s)', height: 390 });
  const A = panel(v, 'Changes found so far', { x: [0, 28.5], y: [0, 100], xticks: [0, 7, 14, 21, 28], xlabel: 'seconds of looking', ylabel: '% of changes', height: 350, weight: 1.4 }), B = panel(v, 'The 53 people', { x: [35, 105], y: [0, 14], xticks: [40, 60, 80, 100], xlabel: '% of changes this person found', ylabel: 'people', height: 350 });
  const T = panel(v, 'Two seconds of pictures', { x: [0, 2000], y: [0, 3], xticks: [0, 500, 1000, 1500, 2000], yticks: [], xlabel: 'time (ms)', height: 300, weight: 1.3 }), D = panel(v, 'Mean time to find it in 1997', { x: [0, 12.5], y: [0, 3], xticks: [0, 3, 6, 9, 12], yticks: [], xlabel: 'seconds', height: 300 });
  const legend = legends(v); let read = '', mine = {}, flick = { k: 0, since: 0 }, flickOf = null, dim = false, fresh = true;

  const run = tasks(v, S, {
    active: () => mode.value === 'look', settings: () => ({ way: way.value, holds: holds.value }), practice: 0, once: true, columns: 4, early: 'ignore', calm: true, feedback: { scored: 2400 }, rules: { min: 0, max: Infinity, late: false, input: false },
    motion: 'With “grey between”, a street and a grey field alternate, about one flash a second.', intro: 'Seven new streets, at most 29 s each. One of them has no change, and nothing marks the others. A street that you pause is dropped. Tap the change, or press “I see it” and then the square it is in.', label: 'A drawn street that changes in one place.',
    plan: (r) => r.shuffle(['front', 'front', 'front', 'back', 'back', 'back', null]).map((place) => ({ place, seed: r.int(1, 1e6) })),
    phases: (q, r, set, { calm }) => [{ name: `look ${calm && set.way === 'blank' ? 'fade' : set.way}`, ms: M.LIMIT, go: true, ask: true }, { name: 'where', ms: Infinity, ask: true, answers: [...'QWERASDFZXCV'].map((c, i) => ({ value: i, label: c, keys: [c.toLowerCase()] })).concat({ value: 'none', label: 'no change', keys: ['n'] }) }],
    answers: [{ value: 'seen', label: 'I see it', keys: [' '] }, { value: 'none', label: 'No change', keys: ['n'] }], tap: (x, y) => ({ x, y }),
    judge: (a, q, all) => { if (a.value === 'none') return q.place === null; if (a.value === 'seen') return null; return !(a.phase === 'where' && all.length === 1) && M.pointsAt(streetOf(q), a.value); },
    observer(q, r, set) {
      const s = streetOf(q), out = [{ value: 'none', rt: M.LIMIT + 900 }]; if (!s.box) return out; const p = Math.min(1, set.holds / s.count), at = { x: (s.box[0] + s.box[2]) / 2, y: (s.box[1] + s.box[3]) / 2 }, found = (ms) => (ms < M.LIMIT ? [{ value: at, rt: ms, ...at }] : out);
      if (set.way === 'fade') return r() < p ? found(11000 + r.uniform(0, 8000) + exGauss(r, 500, 80, 200)) : out; let k = 1; while (k < 60 && r() > (set.way === 'none' ? 0.9 : p)) k++; return found(900 * k + exGauss(r, 500, 80, 200));
    },
    onEnd: (q) => { for (const [k, rows] of Object.entries(split(q.summary.rows))) mine[k] = rows; },
  });
  const split = (rows) => { const out = {}; for (const q of rows) if (q.status === 'ok') (out[lookedWay(q)] ??= []).push(q); return out; };
  const EXAMPLE = { seed: 12, place: 'back' };

  const picturePart = (now) => {
    const q = now?.trial, name = now?.name ?? '', say = (t) => S.text(t, 6, 4.2, { align: 'center', baseline: 'middle', size: 16, plate: true }), greyField = () => S.rect(0, 0, 12, 8, { fill: [158, 157, 154], fillAlpha: 0.36, stroke: false });
    if (!now) { dim = false; const s = streetOf(EXAMPLE); if (hand % 2) greyField(); else drawStreet(S, s, hand === 2 ? 1 : 0); if (mark.value && hand % 2 === 0) S.rect(s.box[0] - 0.25, s.box[1] - 0.25, s.box[2] + 0.25, s.box[3] + 0.25, { color: 'pink', width: 3, radius: 6 }); S.text(`example${mark.value && hand % 2 === 0 ? ', change marked' : ''}: ${['first picture', 'grey', 'second picture', 'grey'][hand]}`, 0.15, -0.38, { size: 13, color: 'ink', baseline: 'middle' }); return; }
    if (name === 'ready' || name === 'paused') { dim = false; greyField(); say(name === 'ready' ? 'get ready' : 'paused'); return; }
    const s = streetOf(q);
    if (name.startsWith('look')) { const w = name.slice(5); if (flickOf !== q) { flickOf = q; flick = { k: 0, since: 0 }; } if (w === 'fade') { dim = false; drawStreet(S, s, M.faded(now.t)); return; } flick = M.advance(flick, w, now.t); const p = M.partOf(w, flick.k); dim = p.grey; if (p.grey) greyField(); else drawStreet(S, s, p.b ? 1 : 0); return; }
    if (dim && now.t < M.BLANK) { greyField(); return; } dim = false; // an answer during a grey field does not cut it short: never more than three changes of light in a second
    drawStreet(S, s, name === 'where' ? 0 : 1);
    if (name === 'where') { for (let k = 0; k < M.ZONES; k++) { const z = M.zoneBox(k); S.rect(z[0] + 0.04, z[1] + 0.04, z[2] - 0.04, z[3] - 0.04, { color: 'accent', width: 1.4 }); S.text('QWERASDFZXCV'[k], z[0] + 0.25, z[3] - 0.45, { size: 15, color: 'accent', plate: true }); } if (!now.answers.length) S.text('time is up: did you see it?', 6, -0.38, { align: 'center', baseline: 'middle', size: 14 }); }
    else { if (s.box) S.rect(s.box[0] - 0.25, s.box[1] - 0.25, s.box[2] + 0.25, s.box[3] + 0.25, { color: 'pink', width: 3.5, radius: 6 }); S.text(`${now.result?.correct ? 'right' : 'missed'}: ${s.what}`, 6, -0.38, { align: 'center', baseline: 'middle', size: 14 }); }
  };
  const look = () => {
    const you = who.value === 'you', now = run.now; if (run.state !== 'idle') fresh = false; else if (!fresh) { mine = {}; fresh = true; }
    vis([next, mark], !now); vis([holds], !you); picturePart(now);
    const sets = you ? { ...mine, ...split(run.summary.rows) } : Object.assign({}, ...WAYS.map((w) => split(run.simulate({ way: w.value, holds: holds.value }, 3).summary.rows))); let any = [false, false];
    R.hband(29, 35, { color: 'muted', alpha: 0.12 }); R.text('not found', 0.5, 33.8, { size: 12, color: 'muted' });
    WAYS.forEach((w, i) => { let miss = 0; (sets[w.value] ?? []).forEach((q, j) => { if (!q.trial.place) return; const x = i + 0.76 + 0.08 * j, front = q.trial.place === 'front', t = q.answers[0].rt / 1000; any[front ? 0 : 1] = true; R.dot(x, q.correct ? Math.min(t, 28.8) : 30.2 + 1.1 * (miss++ % 3), you ? { color: front ? 'orange' : 'accent', r: 5.5, hollow: !front } : { color: 'purple', r: 5.5 }); }); });
    legend([!now && mark.value && hand % 2 === 0 && ['pink', 'what differs in the example; your own streets show no mark'], (now?.name === 'feedback' || now?.name === 'gap') && now.trial?.place && ['pink', 'where the change was'], !you && ['purple', 'one change each; this observer does not look at the main things first, as people do', { dot: true }], you && any[0] && ['orange', 'change in front, among six big things', { dot: true }], you && any[1] && ['accent', 'change behind, among small things (hollow)', { dot: true }]]);
    const say = (w) => { const rows = (sets[w.value] ?? []).filter((q) => q.trial.place), t = rows.filter((q) => q.correct).map((q) => q.answers[0].rt / 1000); return rows.length ? `${w.label}, found ${t.length} of ${rows.length}${t.length ? `, middle time ${fixed(middle(t))} s` : ''}` : ''; }, list = WAYS.map(say).filter(Boolean);
    if (!list.length) { read = `No streets of yours yet. ${now ? 'Look for the one thing that changes.' : `The example, by hand: ${streetOf(EXAMPLE).what}. Press Start for seven new streets.`}`; return; }
    const rows = (sets[way.value] ?? []).filter((q) => q.trial.place), k = rows.filter((q) => q.correct).length, ci = rows.length ? wilson(k, rows.length) : null, calm = you && run.records.length && lookedWay(run.records[0]) !== (run.settings?.way ?? way.value);
    read = `**${you ? 'You' : 'Simulated observer'}:** ${list.join('; ')}.${ci ? `\n${many(rows.length, 'street')} say little: ${k} of ${rows.length} fits a true share anywhere from ${pct(ci[0])} to ${pct(ci[1])}.` : ''}${you && run.summary.reasons.interrupted ? `\n${many(run.summary.reasons.interrupted, 'street')} interrupted and dropped.` : ''}${calm ? '\nYour device asks for less motion, so the slow fade was shown.' : ''}`;
  };
  const people = () => {
    const q = FOUND[kind.value], p = chance.value / 100, cyc = BY_CYCLE[kind.value], ks = [2, 3, 4, 5, 6, 7, 8], off = (f) => Math.sqrt(M.mean(ks.map((k) => (100 * f(p, k) - (100 * cyc[k - 1]) / q.n) ** 2))); let s = 0; const steps = [[0, 0]]; q.by.forEach((x, t) => { steps.push([t, (100 * s) / q.n]); s += x; steps.push([t + 1, (100 * s) / q.n]); });
    legend([['accent', 'found, open data'], ['orange', 'same chance in every cycle: no memory of what was checked'], ['teal', 'never checks a place twice', { dash: true }], ['ink', 'people', { area: true }], ['purple', 'expected if all were alike'],]);
    A.path(steps, { color: 'accent', width: 3 }); const line = (f, o) => A.path([1, 2, 3, 4, 5, 6, 7, 8].map((k) => [k * CYCLE, 100 * f(p, k)]), o); line(M.fullMemory, { color: 'teal', width: 2, dash: true }); line(M.noMemory, { color: 'orange', width: 2.5 });
    const own = PEOPLE.map(([k, n]) => (100 * k) / n), edges = Array.from({ length: 13 }, (_, i) => 40 + 5 * i), bin = (x) => Math.min(11, Math.floor((x - 40) / 5)), n = new Array(12).fill(0), e = new Array(12).fill(0), P = 995 / 1404; for (const x of own) n[bin(x)]++; for (const [, m] of PEOPLE) for (let k = 0; k <= m; k++) { const x = (100 * k) / m; if (x >= 40) e[bin(x)] += binomial(m, k, P); }
    n.forEach((c, i) => { if (c) B.rect(edges[i] + 0.3, 0, edges[i + 1] - 0.3, c, { fill: 'ink', fillAlpha: 0.35, stroke: false }); }); B.path(e.map((c, i) => [edges[i] + 2.5, c]), { color: 'purple', width: 2.5 });
    const a = off(M.noMemory), b = off(M.fullMemory);
    read = `**${q.name}:** ${pct(s / q.n)} of ${thousands(q.n)} found; half of these within ${fixed(q.median)} s. Of the ${thousands(q.n - s)} others, ${pct(q.gaveUp / (q.n - s))} ended with “no change”, not with the clock.\nAt ${chance.value}% per cycle the curves miss by ${fixed(a)} (no memory) and ${fixed(b)} points (perfect memory), cycles 2 to 8.`;
  };
  const timing = () => {
    const a = picture.value, g = grey.value, c = M.changes(a, g), rows = [{ name: 'your setting', a, g, twice: 1 }, { name: 'this page', a: M.PICTURE, g: M.BLANK, twice: 1 }, { name: '1997: every picture twice', a: 240, g: 80, twice: 2 }];
    rows.forEach((q, i) => { const y = 2.18 - i, h = 0.42; for (let t = 0, k = 0; t < 2000; k++) { const v2 = Math.floor(k / q.twice) % 2; T.rect(t, y, Math.min(2000, t + q.a), y + h, { fill: v2 ? 'orange' : 'accent', fillAlpha: 0.55, stroke: false }); t += q.a; if (q.g && t < 2000) T.rect(t, y, Math.min(2000, t + q.g), y + h, { fill: 'muted', fillAlpha: 0.95, stroke: false }); t += q.g; } T.text(q.name, 20, y + 0.6, { size: 13, color: 'ink' }); });
    R1997.forEach((q, i) => { D.rect(0, 2.12 - i, q.s, 2.5 - i, { fill: 'teal', fillAlpha: 0.75, stroke: false }); D.text(q.name, 0.15, 2.68 - i, { size: 12.5, color: 'ink' }); D.text(`${q.s} s`, q.s, 2.31 - i, { size: 12, color: 'ink', dx: q.s > 10 ? -6 : 6, align: q.s > 10 ? 'right' : 'left', baseline: 'middle' }); });
    legend([['accent', 'first picture', { area: true }], ['orange', 'second picture', { area: true }], ['muted', 'grey field', { area: true }], ['teal', 'mean search time, 10 people each', { area: true }]]);
    read = g === 0 ? 'Nothing between the pictures: no flash of the whole field. The change itself now jumps, and that jump draws the eye.' : `Your setting shows a grey field **${fixed(c.rate, 2)} times a second**. The fullest second holds ${c.most} changes of light, ${many(c.flashes, 'complete flash', 'complete flashes')}.\nThe web rule allows three flashes in a second for a large bright field: this is ${c.flashes > 3 ? '**over the limit**' : c.flashes === 3 ? '**at the limit, with no margin**' : 'below the limit'}.`;
  };
  v.render(() => { const m = mode.value; show([S, R], m === 'look'); show([A, B], m === 'people'); show([T, D], m === 'timing'); vis([way, who, holds, next, mark], m === 'look'); vis([kind, chance], m === 'people'); vis([picture, grey], m === 'timing'); (m === 'look' ? look : m === 'people' ? people : timing)(); });
  v.readout(() => read);
}

/* ── 8.11 ── */
const GROUPS = { film: ['film', { through: 'see-through film', solid: 'solid film' }], object: ['who walks through', { umbrella: 'umbrella woman', gorilla: 'gorilla' }], task: ['counting task', { easy: 'easy count', hard: 'hard count' }], team: ['team watched', { white: 'white team', black: 'black team' }] };
const ONLY = { all: ['all 192', () => true], gorilla: ['gorilla', (q) => q.object === 'gorilla'], umbrella: ['umbrella woman', (q) => q.object === 'umbrella'], through: ['see-through', (q) => q.film === 'through'], solid: ['solid', (q) => q.film === 'solid'] };
function court(S, f, o = {}) {
  S.rect(0, 0, 12, 8, { fill: FIELD, fillAlpha: 1, stroke: false }); const tone = (t) => (t === 'light' ? LIGHT : DARK);
  if (f.thing) mark8(S, f.thing, tone(f.thing.light));
  for (const m of f.men) { if (m.team === 'light') S.circle(m.x, m.y, 0.42, { fill: LIGHT, fillAlpha: 1, color: EDGE, width: 1 }); else S.rect(m.x - 0.38, m.y - 0.38, m.x + 0.38, m.y + 0.38, { fill: DARK, fillAlpha: 1, color: EDGE, width: 1 }); }
  for (const b of f.balls) S.circle(b.x, b.y, 0.17, { fill: tone(b.team), fillAlpha: 1, color: b.team === 'light' ? EDGE : LIGHT, width: 1.5 });
  if (o.ring && f.thing) S.circle(f.thing.x, f.thing.y, 0.85, { color: 'pink', width: 3 });
}
function mark8(S, q, tone) { const st = { fill: tone, fillAlpha: 1, stroke: false }, { x, y } = q; if (q.shape === 'triangle') S.poly([[x - 0.55, y - 0.42], [x + 0.55, y - 0.42], [x, y + 0.55]], st); else S.poly([[-0.17, 0.55], [0.17, 0.55], [0.17, 0.17], [0.55, 0.17], [0.55, -0.17], [0.17, -0.17], [0.17, -0.55], [-0.17, -0.55], [-0.17, -0.17], [-0.55, -0.17], [-0.55, 0.17], [-0.17, 0.17]].map(([a, b]) => [x + a, y + b]), st); }

export function unseenViz(v) {
  const mode = v.select('show', [{ value: 'count', label: 'count the passes' }, { value: 'table', label: 'the table of 1999' }, { value: 'said', label: 'said and seen' }], 'count');
  const team = v.select('count the passes of', [{ value: 'light', label: 'the light discs' }, { value: 'dark', label: 'the dark squares' }], 'light'), moment = v.slider('example, second', 0, 25, 6, { step: 0.1, decimals: 1 }), tell = v.toggle('no film for me: show what this is about', false);
  const by = v.select('compare', Object.entries(GROUPS).map(([value, q]) => ({ value, label: q[0] })), 'team'), only = v.select('among', Object.entries(ONLY).map(([value, q]) => ({ value, label: q[0] })), 'gorilla');
  const strength = v.slider('how clearly the object is taken in ($d$)', 0, 5, 2.3, { step: 0.1, decimals: 1 }), bar = v.slider('how sure before saying yes ($k$)', 0, 3, 1.8, { step: 0.1, decimals: 1 }), lost = v.slider('people who take in nothing (%)', 0, 60, 0, { step: 1, int: true });

  const S = v.stage({ title: 'Light discs pass a light ball, dark squares a dark one', x: [0, 12], y: [0, 8], axes: false, height: 390, minWidth: 285, weight: 1.5, aspect: 0.667 }), P = panel(v, 'Other people, in other tasks', { x: [-1, 103], y: [0, 6], xticks: [0, 25, 50, 75, 100], yticks: [], xlabel: '% of people, with 95% interval', height: 390 });
  const G = v.stage({ title: 'Each dot is one of 192 people', x: [0, 28], y: [0, 17], axes: false, height: 460, minWidth: 285, weight: 1.4 }), C = panel(v, 'Share that noticed', { x: [0, 2], y: [0, 105], xticks: [], yticks: [0, 25, 50, 75, 100], ylabel: '% with 95% interval', height: 460 });
  const Y = panel(v, 'Said “yes, I noticed something”', { x: [0, 2], y: [0, 105], xticks: [[0.5, 'object there'], [1.5, 'no object']], yticks: [0, 25, 50, 75, 100], ylabel: '% of people', height: 330 }), Z = panel(v, 'Then made to choose, among those who said no', { x: [-0.25, 3], y: [0, 4], xticks: [0, 0.5, 1, 1.5, 2, 2.5, 3], yticks: [], xlabel: 'sensitivity d′ (0 = guessing)', height: 330, weight: 1.4 });
  const legend = legends(v); let read = '', film = null, filmOf = null; const filmFor = (q) => { if (filmOf !== q) { film = M.film(q); filmOf = q; } return film; };
  const EXAMPLE = [{ seed: 5, thing: null }, { seed: 5, thing: { start: 10000, from: 'left', half: 'upper', shape: 'cross', light: 'dark' } }], pair = (a, b) => [a, b].map(([value, label, key]) => ({ value, label, keys: [key] }));
  const yes = pair(['yes', 'Yes', 'y'], ['no', 'No', 'n']);
  const run = tasks(v, S, {
    active: () => mode.value === 'count', settings: () => ({ team: team.value }), practice: 0, once: true, early: 'ignore', numeric: true, feedback: { scored: 0 }, rules: { min: 0, max: Infinity, late: false, input: false },
    motion: 'Shapes move slowly for 9 and then for 25 seconds. Nothing flashes.', intro: 'A short try, then one film and six questions. Do it before you read on.', label: 'Discs and squares that move and pass balls.', answers: [],
    plan: (r, set) => [{ practice: true, short: true, team: set.team, seed: r.int(1, 1e6), thing: null }, { team: set.team, seed: r.int(1, 1e6), thing: r() < 0.8 ? M.newThing(r) : null }],
    phases: (q) => { const ask = (name, answers) => ({ name, ms: Infinity, ask: true, answers }), a = [{ name: 'film', ms: q.short ? M.WARM : M.FILM, go: true }, { name: 'number', ms: Infinity, ask: true, field: 'enter', answers: [] }]; return q.short ? a : [...a, ask('noticed', yes), ask('expected', yes), ask('shape', pair(['cross', 'cross', 'c'], ['triangle', 'triangle', 't'])), ask('light', pair(['light', 'light', 'l'], ['dark', 'dark', 'd'])), ask('half', pair(['upper', 'upper half', 'u'], ['lower', 'lower half', 'o']))]; },
    judge: (a, q, all) => (q.short || all.length === 6 ? near8(all[0].value, M.film(q).count) : null),
    observer: (q, r) => { const n = String(M.film(q).count); if (q.short) return { value: n, rt: M.WARM + 2000 }; const z = q.thing ?? M.newThing(r), x = r() < 0.5 && q.thing; return [{ value: n, rt: M.FILM + 2500 }, { value: x ? 'yes' : 'no', rt: 1500 }, { value: 'no', rt: 1500 }, { value: x || r() < 0.5 ? z.shape : z.shape === 'cross' ? 'triangle' : 'cross', rt: 1500 }, { value: x || r() < 0.5 ? z.light : z.light === 'light' ? 'dark' : 'light', rt: 1500 }, { value: x || r() < 0.5 ? z.half : z.half === 'upper' ? 'lower' : 'upper', rt: 1500 }]; },
  });
  const ASK = { number: 'how many passes?', noticed: ['anything on the field that was', 'neither a team member nor a ball?'], expected: 'did you expect something like that?', shape: ['suppose there was an extra object:', 'which shape? guess if you must'], light: 'was it light or dark?', half: 'in which half did it cross?' };

  let open = false, asked = 0, askedOf = null; // asked: films after which the reader has read the question that gives it away
  const count = () => {
    const now = run.now; if (now?.name === 'noticed' && askedOf !== now.trial) { askedOf = now.trial; asked++; } const last = run.records.filter((q) => !q.practice && q.answers.length === 6).pop(), q = now?.trial, words = (t) => [].concat(t).forEach((x, i, a) => S.text(x, 6, 4 + 0.75 * ((a.length - 1) / 2 - i), { align: 'center', baseline: 'middle', size: 15, plate: true })), done = !now && last;
    vis([moment, tell], !now && !last); vis([team], true);
    if (now && now.name === 'film') { court(S, filmFor(q).frame(now.t)); if (now.practice) S.text('a short try', 0.35, 0.55, { size: 13, color: 'ink', plate: true }); }
    else if (now) { S.rect(0, 0, 12, 8, { fill: FIELD, fillAlpha: 1, stroke: false }); const t = now.name === 'ready' ? [`count the passes of the ${run.settings.team === 'light' ? 'light discs' : 'dark squares'}`] : now.name === 'paused' ? 'paused' : now.result?.practice ? `there were ${filmFor(q).count} passes` : ASK[now.name]; if (t) words(t); }
    else if (done) { const th = last.trial.thing, f = filmFor(last.trial); court(S, f.frame(th ? th.start + 0.45 * M.CROSSING : 12000), { ring: true }); }
    else { const e = EXAMPLE[tell.value ? 1 : 0]; court(S, filmFor(e).frame(1000 * moment.value), { ring: tell.value }); S.text('example', 0.35, 0.55, { size: 13, color: 'ink', plate: true }); }
    if (done) open = true; const all = tell.value || open; if (!all) ['shown after your film,', 'or with the switch below'].forEach((t, i) => P.text(t, 50, 3.3 - 0.45 * i, { align: 'center', size: 13, color: 'muted' }));
    if (all) REPORTS.forEach((e, i) => { const y = 5.35 - i, [a, b] = wilson(e.k, e.n); P.line(100 * a, y, 100 * b, y, { color: 'accent', width: 3, alpha: 0.5 }); P.dot((100 * e.k) / e.n, y, { color: 'accent', r: 5.5 }); P.text(`${e.name}: ${e.k} of ${e.n}`, 1, y + 0.33, { size: 12, color: 'ink' }); });
    const ring = done ? !!last.trial.thing : !now && tell.value && moment.value >= 10 && moment.value <= 15; legend([ring && ['pink', 'ring around the extra object (not in the film)'], all && ['accent', 'share who reported the unexpected thing']]);
    if (done) {
      const [n, saw, knew, ...picks] = last.answers.map((x) => x.value), th = last.trial.thing, true_ = M.film(last.trial).count, hit = th ? [th.shape, th.light, th.half].filter((x, i) => x === picks[i]).length : 0;
      read = `${th ? `A ${th.light} ${th.shape} crossed the ${th.half} half for 5 s` : 'There was **no extra object** this time'}; you said **${saw}**. You counted ${n}, there were ${true_} passes${near8(n, true_) ? '' : ': too far off to count as attending'}.\n${th ? `Made to choose, you got ${hit} of 3 right; guessing gives 1 or 2 most of the time.` : 'Your three choices were guesses about nothing.'} ${knew === 'yes' ? 'You expected something, so a study would leave you out.' : asked > 1 ? 'You have done this before, so a study would leave you out.' : 'One film, one person: no rate and no trait.'}`;
    } else if (!now && run.records.some((q) => !q.practice && q.status === 'interrupted')) read = 'Your film was interrupted, so it does not count: seeing it twice would change the task. Start again for a new one.';
    else read = now ? 'Keep counting. The questions come afterwards.' : `The example has ${filmFor(EXAMPLE[tell.value ? 1 : 0]).counts[team.value]} passes of the ${team.value === 'light' ? 'light discs' : 'dark squares'} in 25 s.${tell.value ? ` The extra object crosses from second 10 to 15.` : ''}\n${all ? 'The right side shows other people in other tasks. Your own film is one trial and is never put on that scale.' : 'Move through it by hand, or press Start for a film of your own.'}`;
  };
  const table = () => {
    const [, names] = GROUPS[by.value], keys = Object.keys(names), pass = ONLY[only.value][1], group = (q) => keys.indexOf(q[by.value]), colors = ['orange', 'accent'], tot = [[0, 0], [0, 0]];
    ['easy, white', 'easy, black', 'hard, white', 'hard, black'].forEach((t, i) => G.text(t, 3.4 + 7 * i, 16.35, { size: 12, align: 'center', color: 'muted' }));
    CELLS.forEach((q, i) => { const c = i % 4, r = Math.floor(i / 4), y = 15.2 - 3.95 * r, on = pass(q); if (c === 0) G.text(`${GROUPS.film[1][q.film]}, ${GROUPS.object[1][q.object]}`, 0.6, y, { size: 12.5, color: 'ink', baseline: 'middle' }); if (on) { tot[group(q)][0] += q.k; tot[group(q)][1] += 12; } for (let j = 0; j < 12; j++) { const x = 1 + 7 * c + (j % 4) * 1.6, z = y - 0.95 - Math.floor(j / 4) * 0.92, col = on ? colors[group(q)] : 'muted'; G.dot(x, z, { color: col, r: G.width < 420 ? 5.5 : 6.5, hollow: j >= q.k, alpha: on ? 1 : 0.3, width: 1.4 }); } });
    keys.forEach((k, i) => { const [a, n] = tot[i]; if (!n) return; const x = i + 0.5, [lo, hi] = wilson(a, n); C.rect(x - 0.28, 0, x + 0.28, (100 * a) / n, { fill: colors[i], fillAlpha: 0.65, stroke: false }); C.line(x, 100 * lo, x, 100 * hi, { color: 'ink', width: 2 }); C.text(`${a} of ${n}`, x, 6, { size: 12.5, align: 'center', color: 'ink', plate: true }); });
    legend([tot[0][1] && ['orange', `${names[keys[0]]} (full: noticed)`, { dot: true }], tot[1][1] && ['accent', `${names[keys[1]]} (full: noticed)`, { dot: true }], only.value !== 'all' && ['muted', 'not in this comparison', { dot: true }], ['ink', '95% interval']]);
    const [[a, m], [b, n]] = tot, who = only.value === 'all' ? 'all sixteen groups' : `the ${ONLY[only.value][0]} groups`;
    if (!m || !n) { read = `Among ${who} everybody had the same ${GROUPS[by.value][0]}: nothing to compare. ${a + b} of ${m + n} noticed.`; return; }
    const x = M.chi2(a, m, b, n), p = M.chiP(x); read = `Among ${who}: ${names[keys[0]]} ${pct(a / m)}, ${names[keys[1]]} ${pct(b / n)}. χ² = ${fixed(x, 2)}, p ${p < 0.001 ? '< 0.001' : `= ${p.toFixed(p < 0.1 ? 3 : 2)}`}.\n${p < 0.05 ? 'A gap this large is rare if the two groups do not really differ.' : p < 0.2 ? `Chance alone gives a gap this large about 1 time in ${Math.round(1 / p)}, so these numbers do not settle it.` : 'Chance alone often gives a gap like this, so these numbers do not settle it.'}${by.value === 'object' && only.value === 'all' ? ' The paper’s own test needs 42 and 62 people here, not the 41 and 63 of its table.' : ''}`;
  };
  const said = () => {
    const q = M.askTwice(strength.value, bar.value, lost.value / 100), y = [[q.yes, EXP5.yes], [q.false, EXP5.false]];
    y.forEach(([a, b], i) => { Y.rect(i + 0.22, 0, i + 0.78, 100 * a, { fill: 'orange', fillAlpha: 0.6, stroke: false }); Y.line(i + 0.12, 100 * b, i + 0.88, 100 * b, { color: 'accent', width: 3.5 }); });
    Z.line(0, 0, 0, 4, { color: 'muted', width: 1.5, dash: true }); const off = q.d > 3; if (off) Z.arrow(2.75, 3.85, 2.98, 3.85, { color: 'orange', width: 3 }); else Z.line(q.d, 0, q.d, 4, { color: 'orange', width: 3 }); RESIDUE.forEach((e, i) => { const h = 3.3 - i, c = e.side ? 'accent' : 'purple'; Z.line(e.lo, h, e.hi, h, { color: c, width: 3 }); Z.dot(e.d, h, { color: c, r: 5.5 }); Z.text(`${e.name}, ${e.d}`, 0.07, h + 0.38, { size: 12.5, color: 'ink', baseline: 'middle', plate: true }); });
    legend([['orange', 'this model: said yes; choice of side after no'], ['accent', 'people: Exp. 5, said yes; choice of side after no'], ['purple', 'people: choice of colour or shape after no']]);
    const fits = Math.abs(q.yes - EXP5.yes) < 0.02 && Math.abs(q.false - EXP5.false) < 0.015, near = q.d >= RESIDUE[1].lo && q.d <= RESIDUE[1].hi;
    read = `Model: ${fixed(100 * q.yes)}% say yes with the object, ${fixed(100 * q.false)}% without; people in Exp. 5: 71% and 7.3%${fits ? ' (matched)' : ''}.\nOf the model’s no-sayers ${pct(q.share)} choose the right side, d′ = ${fixed(q.d, 2)}${off ? ' (off the chart)' : ''}; people in Exp. 5: 0.03, interval −0.04 to 0.11. ${near ? 'Inside that interval.' : q.d > RESIDUE[1].hi ? 'The model’s no-sayers saw too much.' : 'Outside that interval.'}`;
  };
  v.render(() => { const m = mode.value; show([S, P], m === 'count'); show([G, C], m === 'table'); show([Y, Z], m === 'said'); vis([team, moment, tell], m === 'count'); vis([by, only], m === 'table'); vis([strength, bar, lost], m === 'said'); (m === 'count' ? count : m === 'table' ? table : said)(); });
  v.readout(() => read);
}
const near8 = (x, n) => String(x).trim() !== '' && Math.abs(Number(x) - n) <= 0.15 * n;

/* ── 8.12 ── */
const LAGS = [1, 2, 3, 5, 8];
/** Interval for a difference of two shares by Newcombe's method. */
const shareGap = (a, m, b, n) => { const [p, q] = [a / m, b / n], [l1, u1] = wilson(a, m), [l2, u2] = wilson(b, n); return { d: p - q, lo: p - q - Math.hypot(p - l1, u2 - q), hi: p - q + Math.hypot(u1 - p, q - l2) }; };

export function blinkViz(v) {
  const mode = v.select('show', [{ value: 'try', label: 'find two letters' }, { value: 'groups', label: 'three groups of people' }, { value: 'why', label: 'one explanation' }], 'try');
  const pace = v.select('each character lasts', [{ value: 100, label: '100 ms' }, { value: 400, label: '400 ms, slow' }], 100), each = v.slider('trials per distance', 4, 16, 8, { step: 1, int: true }), who = v.select('results of', PEOPLE_OR_MODEL, 'sim');
  const set = v.select('people', [{ value: 'haarlem', label: '84 people, 2026' }, { value: 'marx', label: '8 people, photographs' }, { value: 'words', label: '20 people, words, 1987' }], 'haarlem'), count = v.select('second one is counted', [{ value: 'given', label: 'if the first was right' }, { value: 'any', label: 'always' }, { value: 'free', label: 'if the first was right, either order' }], 'given');
  const lag = v.slider('distance of the second letter (places)', 1, 8, 3, { step: 1, int: true }), busy = v.slider('slow step is busy for (ms, mean)', 0, 800, 400, { step: 10, int: true }), trace = v.slider('a waiting letter fades within (ms)', 20, 400, 100, { step: 10, int: true }), slip = v.slider('next letter slips in together (%)', 0, 100, 60, { step: 5, int: true });

  const IDLE = M.LETTERS.map((c) => ({ value: null, label: c, keys: [c.toLowerCase()] })), chosen = (all) => all.filter((x) => x.value !== null); // the buttons stay in view during a stream but do nothing
  const S = v.stage({ title: 'One place, one character after the other', x: [0, 12], y: [0, 6], axes: false, height: 330, minWidth: 285, weight: 1 }), R = panel(v, 'Letters named rightly', { x: [0, 9], y: [-4, 105], xticks: LAGS, yticks: [0, 25, 50, 75, 100], xlabel: 'places after the first letter', ylabel: '% right', height: 330, weight: 1.2 });
  const A = panel(v, 'The second target', { x: [0.5, 7.5], y: [0, 105], xticks: [1, 2, 3, 4, 5, 6, 7], yticks: [0, 25, 50, 75, 100], xlabel: 'places after the first target', ylabel: '% right', height: 350, weight: 1.3 }), F = panel(v, 'The first target', { x: [0.5, 7.5], y: [0, 105], xticks: [1, 2, 3, 4, 5, 6, 7], yticks: [0, 25, 50, 75, 100], xlabel: 'places until the second target', ylabel: '% right', height: 350 });
  const L = panel(v, 'What the model does with one stream', { x: [-250, 1150], y: [0, 4], xticks: [0, 200, 400, 600, 800, 1000], yticks: [], xlabel: 'time after the first letter (ms)', height: 330, weight: 1.4 }), W = panel(v, 'Second target, given the first', { x: [0, 850], y: [0, 105], xticks: [0, 200, 400, 600, 800], yticks: [0, 25, 50, 75, 100], xlabel: 'time between the targets (ms)', ylabel: '% right', height: 330 });
  const legend = legends(v); let read = '';
  const run = tasks(v, S, {
    active: () => mode.value === 'try', settings: () => ({ pace: pace.value, each: each.value, busy: busy.value }), practice: 0, once: true, early: 'ignore', rest: 24, columns: 10, rules: { min: 0, max: Infinity },
    motion: 'Small pale characters change in one place up to ten times a second. Start with the slow setting, or do not start, if flicker troubles you.', intro: 'Two letters hide among digits. Then choose both, in any order; guess if you must. The first practice streams are slow.', label: 'Single characters that follow each other in one place.',
    plan: (r, q) => { const make = (x, ms, practice = false) => { const [a, b] = r.shuffle(M.LETTERS); return { ...x, ms, practice, first: r.int(5, 9), a, b, seed: r.int(1, 1e6) }; }; return [...[400, 200, 100].map((ms) => make({ lag: r.pick(LAGS) }, Math.max(ms, q.pace), true)), ...ordered(cross({ lag: LAGS }, q.each), r).map((x) => make(x, q.pace))]; },
    phases: (q) => [{ name: 'fix', ms: 700, go: true, answers: IDLE }, ...M.stream(q).map((x) => ({ name: 'item', ms: q.ms, show: x.show, answers: IDLE })), { name: 'letters', ms: Infinity }], // go at the start: a stream that was paused has been seen and does not come again
    answers: M.LETTERS.map((c) => ({ value: c, label: c, keys: [c.toLowerCase()] })), judge: (a, q, all) => (chosen(all).length < 2 ? null : [q.a, q.b].every((c) => all.some((x) => x.value === c))), preview: { phase: 'item' },
    observer: (q, r, s) => { const other = () => r.pick(M.LETTERS), t = q.lag * q.ms, one = r() < 0.92 - 0.25 * M.together(t, 0.6), two = r() < M.second(t, { busy: s.busy }); return [{ value: one ? q.a : other(), rt: 700 + q.ms * (q.first + q.lag + 3) + 900 }, { value: two ? q.b : other(), rt: 700 }]; },
  });
  const EXAMPLE = { seed: 7, a: 'K', b: 'R', first: 5, lag: 3, ms: 100 };

  const tryIt = () => {
    const you = who.value === 'you', now = run.now, q = now?.trial, say = (t, y = 3) => S.text(t, 6, y, { align: 'center', baseline: 'middle', size: 15, color: 'ink' }); vis([busy], !you);
    if (!now) { const s = M.stream(EXAMPLE); s.forEach((x, i) => { const X = 0.7 + (i * 10.6) / (s.length - 1); if (x.target) S.rect(X - 0.42, 3.2, X + 0.42, 4.5, { color: x.target === 1 ? 'teal' : 'accent', width: 2.5, radius: 4 }); S.text(x.show, X, 3.85, { align: 'center', baseline: 'middle', size: 20, color: 'ink' }); }); S.text('an example stream, laid out in a row', 6, 5.3, { align: 'center', size: 13, color: 'muted' }); S.arrow(0.7, 2.5, 11.3, 2.5, { color: 'muted', width: 1.5 }); S.text(`${fixed((s.length * pace.value) / 1000)} s in all`, 6, 1.9, { align: 'center', size: 13, color: 'muted', baseline: 'middle' }); }
    else if (now.name === 'fix') S.text('+', 6, 3, { align: 'center', baseline: 'middle', size: 20, color: 'muted' }); else if (now.name === 'item') S.text(now.phase.show, 6, 3, { align: 'center', baseline: 'middle', size: 24, color: 'muted' });
    else if (now.name === 'letters') { say('which two letters?', 3.8); say(chosen(now.answers).length ? `${chosen(now.answers)[0].value} and …` : '… and …', 2.4); } else if (now.name === 'feedback') { say(now.result.correct ? 'both right' : `they were ${q.a} and ${q.b}`); } else if (now.name === 'ready') say('get ready'); else if (now.name === 'paused') say('paused');
    const data = you ? run : run.simulate(undefined, 2), res = data.memo('lags', () => { const by = LAGS.map((l) => data.summary.rows.filter((x) => x.trial.lag === l && (x.drop === null || x.drop === 'wrong'))), has = (x, c) => x.answers.some((a) => a.value === c); return by.map((g, i) => { const one = g.filter((x) => has(x, x.trial.a)); return { lag: LAGS[i], n: g.length, one: one.length, two: one.filter((x) => has(x, x.trial.b)).length }; }); }), any = res.filter((x) => x.n);
    if (any.length) { R.path(any.map((x) => [x.lag, (100 * x.one) / x.n]), { color: 'teal', width: 1.5, dash: true }); any.forEach((x) => R.dot(x.lag, (100 * x.one) / x.n, { color: 'teal', r: 4.5, hollow: true })); const g = any.filter((x) => x.one); R.path(g.map((x) => [x.lag, (100 * x.two) / x.one]), { color: 'accent', width: 2 }); g.forEach((x) => { const [a, b] = wilson(x.two, x.one); R.line(x.lag, 100 * a, x.lag, 100 * b, { color: 'accent', width: 2.5, alpha: 0.55 }); R.dot(x.lag, (100 * x.two) / x.one, { color: 'accent', r: 6 }); }); } else R.text('your trials will appear here', 4.5, 50, { align: 'center', size: 13, color: 'muted' });
    legend([(any.length || !now) && ['accent', 'second letter, when the first was right (95% interval)'], (any.length || !now) && ['teal', 'first letter']]);
    const s = data.summary, near = res.filter((x) => x.lag === 2 || x.lag === 3), far = res.filter((x) => x.lag >= 5), add = (g, k) => g.reduce((t, x) => t + x[k], 0), [a, m, b, n] = [add(near, 'two'), add(near, 'one'), add(far, 'two'), add(far, 'one')], ms = you && run.settings ? run.settings.pace : pace.value;
    if (!s.shown || !m || !n) { read = `${you ? `${s.shown ? many(s.shown, 'trial') : 'No trials'} of yours so far` : 'Too few trials'}. ${5 * each.value} streams take about ${Math.max(1, Math.round((5 * each.value * (0.7 + 0.0137 * pace.value + 3)) / 60))} min. The characters are small and pale, and Escape stops at once.`; return; }
    const gap = shareGap(b, n, a, m), [loss, lo, hi] = [gap.d, gap.lo, gap.hi].map((x) => Math.round(100 * x)); read = `**${you ? 'You' : 'Simulated observer'}**, first letter right: second right in ${a} of ${m} at 2–3 places (${2 * ms}–${3 * ms} ms), ${b} of ${n} at 5–8.\nLoss ${fixed(loss, 0)} point${Math.abs(loss) === 1 ? '' : 's'}, 95% interval ${fixed(lo, 0)} to ${fixed(hi, 0)}${lo <= 0 && hi >= 0 ? ': this run cannot tell it from none' : ''}. ${many(s.shown, 'trial')}, ${s.dropped} dropped.`;
  };
  const groups = () => {
    vis([count], set.value === 'marx'); const pts = (P, xs, ys, c, o = {}) => { P.path(xs.map((x, i) => [x, 100 * ys[i]]), { color: c, width: o.width ?? 2.5, dash: o.dash, alpha: o.alpha }); if (!o.bare) xs.forEach((x, i) => P.dot(x, 100 * ys[i], { color: c, r: 5.5 })); };
    if (set.value === 'haarlem') { const h = HAARLEM; h.lags.forEach((x, i) => A.line(x, 100 * Math.max(0, h.second[i] - h.spread[i]), x, Math.min(105, 100 * (h.second[i] + h.spread[i])), { color: 'accent', width: 6, alpha: 0.25 })); pts(A, h.lags, h.second, 'accent'); pts(F, h.lags, h.first, 'teal'); legend([['accent', 'second target, mean score; bar: spread between people (SD)'], ['teal', 'first target, mean score']]); read = 'Second target: 89% right behind the first, then 62, 61 and **58%** at two to four places, and 76% at seven.\nThe spared second place has a price: there the first target falls to 61%, against 95 to 97% elsewhere.'; }
    else if (set.value === 'marx') {
      const share = (p) => p.map(([one, two, both]) => (count.value === 'any' ? two / 96 : both / one)), m = MARX.lags.map((_, i) => M.mean(MARX.people.map((p) => share(p)[i]))), free = count.value === 'free', y = free ? MARX.free : m; if (!free) MARX.people.forEach((p) => pts(A, MARX.lags, share(p), 'ink', { width: 1.2, alpha: 0.35, bare: true })); A.hline(25, { color: 'muted', dash: true }); A.text('guessing', 7.4, 28, { align: 'right', size: 12, color: 'muted' }); pts(A, MARX.lags, y, 'accent'); pts(F, MARX.lags, MARX.lags.map((_, i) => M.mean(MARX.people.map((p) => p[i][0] / 96))), 'teal');
      legend([['accent', 'second animal, mean of 8 people'], !free && ['ink', 'single people'], ['muted', 'guessing among four kinds', { dash: true }], ['teal', 'first animal']]); read = `Animals in photographs, 100 ms each. Second right: ${y.map((x) => Math.round(100 * x)).join(', ')}% at 1, 2, 3, 4 and 7 places${count.value === 'any' ? ', all trials' : ''}.\n${free ? 'With the order left free the curve hardly dips: at one place the two were often named in the wrong order.' : 'The worst place is right behind the first target. No sparing here, unlike the textbook curve.'}`;
    } else { const w = WORDS; pts(A, w.lags, w.wrong, 'orange'); pts(A, w.lags, w.right, 'accent'); legend([['accent', 'second word, when the first was right'], ['orange', 'second word, when the first was wrong']]); read = 'Words in capitals among other words, 80 ms each. After a right first word the second was right in 19, 9, 10 and 20%; after a wrong one in 58, 20, 21 and 13%.\nIt stopped at 320 ms, before any clear recovery.'; }
    show([F], set.value !== 'words');
  };
  const why = () => {
    const t = 100 * lag.value, o = { busy: busy.value, trace: trace.value, slip: slip.value / 100 }, p = M.second(t, o), j = M.together(t, o.slip), marx = { ...o, best: 0.82, guess: 0.25 }, xs = MARX.lags.map((x) => 100 * x), ys = xs.map((_, i) => M.mean(MARX.people.map((q) => q[i][2] / q[i][0]))), off = (f) => 100 * Math.sqrt(M.mean(xs.map((x, i) => (f(x) - ys[i]) ** 2))), flat = M.mean(ys);
    const row = (text, y) => L.text(text, -240, y, { size: 12.5, color: 'ink' }); row('on the screen', 3.75); row('quick look: every character', 2.72); row('slow step: one letter at a time', 1.72); row('second letter waits and fades', 0.72);
    for (let k = -2; k <= 11; k++) { const x = 100 * k, on = k === 0 ? 'K' : k === lag.value ? 'R' : `${2 + ((k * 5 + 14) % 8)}`, c = k === 0 ? 'teal' : k === lag.value ? 'accent' : 'muted'; L.rect(x + 4, 3.05, x + 96, 3.55, { color: c, width: k === 0 || k === lag.value ? 2.5 : 1, fill: c, fillAlpha: 0.12 }); L.text(on, x + 50, 3.3, { align: 'center', baseline: 'middle', size: 13, color: 'ink' }); L.rect(x + 4, 2.1, x + 96, 2.5, { fill: c, fillAlpha: k === 0 || k === lag.value ? 0.7 : 0.25, stroke: false }); }
    const B0 = busy.value, end = Math.min(1150, B0); if (B0) L.rect(0, 1.1, end, 1.5, { fill: 'teal', fillAlpha: 0.7, stroke: false }); const free = Math.max(t, B0); L.rect(free, 1.1, 1150, 1.5, { fill: 'accent', fillAlpha: 0.35, stroke: false }); for (let x = t; x < 1150 && x <= Math.max(free, t + 20); x += 20) L.rect(x, 0.1, x + 20, 0.5, { fill: 'accent', fillAlpha: 0.8 * Math.exp(-(x - t) / trace.value), stroke: false });
    const curve = (q) => Array.from({ length: 80 }, (_, i) => [20 + 10 * (i + 1), 100 * M.second(20 + 10 * (i + 1), q)]).filter((z) => z[0] >= 100); W.path(curve(o), { color: 'accent', width: 3 }); W.path(curve(marx), { color: 'orange', width: 2.5 }); W.dot(t, 100 * p, { color: 'accent', r: 7 }); xs.forEach((x, i) => W.dot(x, 100 * ys[i], { color: 'purple', r: 5 }));
    legend([['teal', 'first letter'], ['accent', 'second letter; its score, two letters among digits (model)'], ['orange', 'the same model for the photographs (guessing 25%, best 82%)'], ['purple', '8 people, photographs', { dot: true }]]);
    read = `At ${t} ms: ${pct(j)} slip in with the first letter; in all the model names the second in **${pct(p)}**. The bar shows the mean busy time.\nFor the photographs the model misses the five means by ${fixed(off((x) => M.second(x, marx)))} points; a flat line, no blink at all, by ${fixed(off(() => flat))}.`;
  };
  v.render(() => { const m = mode.value; show([S, R], m === 'try'); show([A, F], m === 'groups'); show([L, W], m === 'why'); vis([pace, each, who], m === 'try'); vis([set, count], m === 'groups'); vis([lag, trace, slip], m === 'why'); vis([busy], m !== 'groups'); (m === 'try' ? tryIt : m === 'groups' ? groups : why)(); });
  v.readout(() => read);
}

/* ── 8.13 ── */
const FIGURES = M.SHAPES.map((s) => [M.blocks(s), M.blocks(s, true)]);
/** Figure k, mirrored or not, turned about the upright axis and then rolled in the picture, around (x, y). */
function figure(S, k, mirror, turn, roll, x, y, size = 1) { for (const b of M.drawn(FIGURES[k][mirror ? 1 : 0], turn, roll)) for (const f of b.faces) { const g = Math.round(40 + 212 * f.tone); S.poly(f.pts.map(([a, c]) => [x + size * a, y + size * c]), { fill: [g, g, g], fillAlpha: 1, color: EDGE, width: 1.1 }); } }
/** A starting direction and sense of turning for which all blocks can be seen in both pictures. */
const startFor = (k, mirror, angle, plane, r) => { const a = VIEWS[k][0], b = new Set(VIEWS[k][mirror ? 1 : 0]), out = []; for (const y of a) for (const g of [-1, 1]) if (b.has(plane ? y : (y + g * angle + 720) % 360)) out.push([y, g]); return r.pick(out); };
const speedOf = (ci) => { if (ci?.lo == null) return 'too few same pairs at one angle for an interval (5 right answers are needed)'; if (ci.hi <= 0) return 'no slowing with the angle, so no speed'; const s = (x) => thousands(1000 / x); return ci.lo > 0 ? `speed ${s(ci.value)}° a second, 95% interval ${s(ci.hi)} to ${s(ci.lo)}` : `zero is inside: this run cannot tell a speed, only that it is above ${s(ci.hi)}° a second`; };

export function turningViz(v) {
  const mode = v.select('show', [{ value: 'try', label: 'same or mirror image?' }, { value: 'groups', label: 'other people' }, { value: 'hand', label: 'turn it by hand' }], 'try');
  const plane = v.select('the second figure is turned', [{ value: 'depth', label: 'about its upright axis' }, { value: 'plane', label: 'in the picture' }], 'depth'), each = v.slider('pairs at each angle', 12, 24, 16, { step: 4, int: true }), who = v.select('results of', PEOPLE_OR_MODEL, 'sim'), rate = v.slider('simulated: time per degree (ms)', 0, 25, 12, { step: 1, int: true });
  const data = v.select('people', [{ value: 'same', label: 'blocks, same pairs' }, { value: 'all', label: 'blocks, all pairs' }, { value: 'letters', label: 'letters' }, { value: 'animals', label: 'animals' }], 'same'), speed = v.slider('speed of your line (° per second)', 30, 300, 60, { step: 1, int: true }), base = v.slider('your line at 0° (ms)', 1000, 3000, 1500, { step: 10, int: true });
  const shape = v.select('figure', M.SHAPES.map((_, i) => ({ value: i, label: `${i + 1}` })), 0), kind = v.select('the right one is', [{ value: 'same', label: 'the same figure' }, { value: 'mirror', label: 'its mirror image' }], 'same'), angle = v.slider('right one stands at (°)', 0, 150, 100, { step: 10, int: true }), turn = v.slider('turn the left one to (°)', -180, 180, 0, { step: 5, int: true });

  const S = v.stage({ title: 'Can one figure be turned into the other?', x: [-6.6, 6.6], y: [-4.6, 3.5], axes: false, equal: true, height: 330, minWidth: 285, weight: 1.25 }), R = panel(v, 'Time for the same figure, right answers', { x: [-15, 165], y: [0, 7.5], xticks: [0, 50, 100, 150], xlabel: 'angle between the two (degrees)', ylabel: 'time (s)', height: 330 });
  const A = panel(v, 'Mean times', { x: [-10, 190], y: [0, 4000], xticks: [0, 50, 100, 150], xlabel: 'angle (degrees)', ylabel: 'ms', height: 340, weight: 1.3 }), E = panel(v, 'Wrong answers', { x: [-10, 190], y: [0, 42], xticks: [0, 50, 100, 150], xlabel: 'angle (degrees)', ylabel: '%', height: 340, minWidth: 230, weight: 0.8 }), H = panel(v, 'The 54 people', { x: [-6, 28], y: [0, 14], xticks: [0, 5, 10, 15, 20, 25], xlabel: 'slope (ms per degree)', ylabel: 'people', height: 340, minWidth: 230, weight: 0.8 });
  const K = panel(v, 'How far apart the figures are', { x: [-180, 180], y: [0, 4], xticks: [-180, -90, 0, 90, 180], yticks: [0, 1, 2, 3, 4], xlabel: 'left one turned to (degrees)', ylabel: 'gap (blocks)', height: 330 });
  const legend = legends(v), ANGLES = [0, 50, 100, 150]; let read = '';
  const run = tasks(v, S, {
    active: () => mode.value === 'try', settings: () => ({ how: plane.value, each: each.value, rate: rate.value }), practice: 8, rest: 24, rules: { min: 200, max: 7500 }, feedback: { practice: 900 },
    intro: 'Two block figures. If turning can bring them together they are the same; if not, one is a mirror image. Be quick, but right.', label: 'Two figures of ten blocks. The task needs sight.',
    plan: (r, set) => ordered(cross({ angle: ANGLES, mirror: [false, true] }, set.each / 2), r).map((q, i) => { const k = i % 4, [y, g] = startFor(k, q.mirror, q.angle, set.how === 'plane', r); return { ...q, k, y, g, plane: set.how === 'plane', answer: q.mirror ? 'mirror' : 'same' }; }),
    answers: [{ value: 'same', label: 'Same', keys: ['f', 'ArrowLeft'] }, { value: 'mirror', label: 'Mirror image', keys: ['j', 'ArrowRight'] }], phases: () => [{ name: 'fix', ms: 500 }, { name: 'pair', ms: 7500, go: true }], preview: { pick: (q) => q.angle === 100 && !q.mirror },
    observer: (q, r, set) => ({ value: r() < 0.95 - 0.0006 * q.angle ? q.answer : q.mirror ? 'same' : 'mirror', rt: exGauss(r, 1200 + set.rate * q.angle + (q.mirror ? 300 : 0), 200, 450) }),
  });

  const tryIt = () => {
    const you = who.value === 'you', now = run.now ?? run.preview, q = now.trial, say = (t) => S.text(t, 0, 0, { align: 'center', baseline: 'middle', size: 16, plate: true }); vis([rate], !you);
    if (now.name === 'pair') { figure(S, q.k, false, q.y, 0, -3.2, 0); figure(S, q.k, q.mirror, q.plane ? q.y : q.y + q.g * q.angle, q.plane ? q.g * q.angle : 0, 3.2, 0); if (now.example) S.text('example: the same, turned by 100°', 0, -4.2, { align: 'center', size: 13, color: 'muted' }); } else if (now.name === 'fix') say('+'); else if (now.name === 'ready') say('get ready'); else if (now.name === 'paused') say('paused'); else if (now.name === 'feedback') say(now.result.correct ? 'right' : now.result.status === 'timeout' ? 'too late' : `no: ${q.mirror ? 'a mirror image' : 'the same'}`);
    const d = you ? run : run.simulate(undefined, 4), s = d.summary, res = d.memo('fit', () => { const rows = s.rows.filter((x) => !x.trial.mirror), m = byCell(rows, (x) => x.angle), xs = ANGLES.filter((a) => m.has(a)), cells = xs.map((a) => m.get(a)); return { xs, cis: cells.map((c) => meanCI(c, { B: 600 })), fit: xs.length === 4 ? slopeCI(xs, cells, { B: 1000 }) : null, wrong: ANGLES.map((a) => { const g = s.rows.filter((x) => x.trial.angle === a && (x.drop === null || x.drop === 'wrong')); return [g.filter((x) => x.drop === 'wrong').length, g.length]; }) }; });
    const used = s.rows.filter((x) => !x.trial.mirror && x.drop === null), top = Math.min(7.5, Math.max(3.5, Math.ceil(Math.max(0, ...used.map((x) => x.rt)) / 500) / 2 + 0.4)); R.setView([-15, 165], [-0.32 * top, top]); R.setTicks(undefined, Array.from({ length: 1 + Math.floor(top) }, (_, i) => i)); R.hline(0, { color: 'muted', width: 1 }); used.forEach((x, i) => R.dot(x.trial.angle + ((i * 7) % 11) - 5, x.rt / 1000, { color: 'accent', r: 3.2, alpha: 0.4, ring: false }));
    res.cis.forEach((c, i) => { if (c.lo != null) R.line(res.xs[i], c.lo / 1000, res.xs[i], c.hi / 1000, { color: 'accent', width: 3 }); if (c.value != null) R.dot(res.xs[i], c.value / 1000, { color: 'accent', r: 6 }); }); const line = res.fit?.lo != null && res.fit.intercept != null; if (line) R.fn((x) => (res.fit.intercept + res.fit.value * x) / 1000, { color: 'orange', width: 2.5, domain: [0, 150] });
    if (s.shown) { R.text('wrong answers, both kinds:', 75, -0.1 * top, { size: 12, align: 'center', color: 'muted' }); res.wrong.forEach(([a, n], i) => { if (n) R.text(`${a} of ${n}`, ANGLES[i], -0.24 * top, { size: 12, align: 'center', color: 'muted' }); }); } else R.text('your trials will appear here', 75, top / 2, { align: 'center', size: 13, color: 'muted' });
    legend([s.shown && ['accent', 'single trials; mean with its 95% interval'], line && ['orange', 'line through the times']]);
    if (!s.shown) { read = `No trials of yours yet. ${4 * each.value} pairs and 8 for practice take about ${Math.round((4 * each.value + 8) * 0.07)} min.`; return; }
    const same = s.rows.filter((x) => !x.trial.mirror).length; read = `**${you ? 'You' : 'Simulated observer'}:** ${res.fit?.lo != null ? `slope ${fixed(res.fit.value)} ms per degree, 95% interval ${fixed(res.fit.lo)} to ${fixed(res.fit.hi)}; ` : ''}${speedOf(res.fit)}.\n${used.length} of ${same} same pairs used. ${many(s.shown, 'pair')} in all: ${s.wrong} wrong, ${s.missed} without an answer, ${s.dropped} dropped.`;
  };
  const groups = () => {
    const q = TURNED[data.value], b = 1000 / speed.value, a = base.value, best = M.line(q.x, q.y), child = q.x.length === 4 && q.x[3] === 90, ticks = child ? [0, 90, 180] : ANGLES; for (const P of [A, E]) P.setTicks(ticks, undefined); show([H], data.value === 'same');
    A.fn((x) => a + b * x, { color: 'orange', width: 2.5, domain: [0, child ? 180 : 150] }); q.x.forEach((x, i) => { const X = x + (i === 3 && child ? 4 : 0); A.line(X, q.y[i] - 1.96 * q.se[i], X, q.y[i] + 1.96 * q.se[i], { color: 'accent', width: 3 }); A.dot(X, q.y[i], { color: 'accent', r: 6, hollow: i === 3 && child }); E.dot(X, q.wrong[i], { color: 'teal', r: 6, hollow: i === 3 && child }); }); E.path((child ? [0, 1, 2] : [0, 1, 2, 3]).map((i) => [q.x[i], q.wrong[i]]), { color: 'teal', width: 1.5, alpha: 0.6 });
    if (data.value === 'same') { SLOPES.n.forEach((c, i) => { if (c) H.rect(SLOPES.from + SLOPES.step * i + 0.12, 0, SLOPES.from + SLOPES.step * (i + 1) - 0.12, c, { fill: 'ink', fillAlpha: 0.35, stroke: false }); }); if (b <= 28) H.line(b, 0, b, 14, { color: 'orange', width: 3 }); else H.arrow(24, 13, 27.8, 13, { color: 'orange', width: 3 }); }
    const cut = a + b * (child ? 180 : 150) > 4000; legend([['accent', `mean with 95% interval${child ? ' (hollow: turned the other way)' : ''}`], ['orange', 'your line'], ['teal', 'wrong answers'], data.value === 'same' && ['ink', 'people by their own slope', { area: true }]]);
    const head = `**${q.name}:** your line misses the means by ${thousands(M.misfit(q.x, q.y, a, b))} ms${cut ? ' and leaves the chart' : ''}; the best line, ${fixed(best.b)} ms per degree or ${thousands(1000 / best.b)}° a second, by ${thousands(best.miss)}.`;
    if (child) { read = `${head}\nThree angles hardly test whether the line is straight.`; return; } const l = M.line(q.x.slice(0, 3), q.y.slice(0, 3)); read = `${head}\nNot quite straight: the first three angles point to ${thousands(l.a + 150 * l.b)} ms at 150°, but it was ${thousands(q.y[3])}.`;
  };
  const byHand = () => {
    const k = shape.value, mirror = kind.value === 'mirror', start = [120, 120, 100, 100][k], a = angle.value, t = turn.value, one = FIGURES[k][0], two = FIGURES[k][mirror ? 1 : 0].map((p) => M.yaw(p, a)), gap = (x) => (!mirror && ((x - a) % 360 === 0) ? 0 : M.gap(one.map((p) => M.yaw(p, x)), two)), all = Array.from({ length: 73 }, (_, i) => [-180 + 5 * i, gap(-180 + 5 * i)]), low = all.reduce((m, x) => (x[1] < m[1] ? x : m)), now = gap(t);
    figure(S, k, false, start + t, 0, -3.2, 0); figure(S, k, mirror, start + a, 0, 3.2, 0); S.text('turn me', -3.2, -4.2, { align: 'center', size: 13, color: 'muted' }); S.text('stands still', 3.2, -4.2, { align: 'center', size: 13, color: 'muted' });
    K.path(all, { color: 'accent', width: 2.5 }); K.dot(t, now, { color: 'orange', r: 7 }); legend([['accent', 'gap at every turn of the left figure'], ['orange', 'where it is now', { dot: true }]]);
    read = `Turned to ${fixed(t, 0)}°: ${now === 0 ? '**the figures coincide**, block on block' : `the farthest block is ${fixed(now, 2)} block lengths from the other figure`}.\n${mirror ? `About this axis the mirror image never fits; the closest is ${fixed(low[1], 2)}. No other turn in space helps: this page checked all 24 that keep the directions of the arms.` : `Only ${a}° gives zero. There a turn does what no mirror image allows.`}`;
  };
  v.render(() => { const m = mode.value; show([S], m !== 'groups'); show([R], m === 'try'); show([A, E, H], m === 'groups'); show([K], m === 'hand'); vis([plane, each, who, rate], m === 'try'); vis([data, speed, base], m === 'groups'); vis([shape, kind, angle, turn], m === 'hand'); (m === 'try' ? tryIt : m === 'groups' ? groups : byHand)(); });
  v.readout(() => read);
}
