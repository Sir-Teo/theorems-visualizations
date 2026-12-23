// Visualizations for PHIL 7.1, 7.2, 7.3 and 7.11. Models: ch07a.model.shared.js; published numbers: ch07.data.shared.js.
import * as M from './ch07a.model.shared.js';
import { CARD_ANSWERS, FIRST_ANSWERS, TRAINING } from './ch07.data.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 330, minWidth: 285, ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => (rows) => v.legend(rows.filter(Boolean)); // v.legend itself skips a redraw when the content is the same
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
/** A chance as a percentage with one decimal; exact 0 and 100 without. */
const pc = (x) => { if (x === null) return 'undefined'; const s = (100 * x).toFixed(1); return x === 0 ? '0%' : x === 1 ? '100%' : `${s}%`; };
const whole = (d) => Number.isInteger(d) && d >= 0;
/** A seed or a step count that a share link must carry. */
const keep = (v, key, get, set, most = 100000) => v.shareState(key, { get: () => ({ n: get() }), validate: (d) => whole(d?.n) && d.n <= most, set: (d) => set(d.n) });

/* ── 7.1 ── */
const RULES = [{ value: 'goat', label: 'always opens a goat door' }, { value: 'random', label: 'opens a door at random' }, { value: 'only', label: 'offers only if you are right' }];
const RULE_SAYS = { goat: 'The host always opens another door with a goat and always offers the switch', random: 'The host opens one of the other two doors without looking', only: 'The host opens a door and offers the switch only when your first pick is right' };
const freshRound = () => ({ phase: 'pick', pick: 0, car: 0, opened: 0, shown: false, q: 0.5, end: 0 });
const freshTally = () => ({ goat: [0, 0, 0, 0, 0], random: [0, 0, 0, 0, 0], only: [0, 0, 0, 0, 0] }); // stayed: won, lost; switched: won, lost; no choice

/** Small pictures in pixels, centred on a data point. */
function carIcon(v, s, x, y, r) {
  const c = s.ctx, X = s.X(x), Y = s.Y(y); c.save(); c.fillStyle = v.color('green'); c.beginPath(); c.rect(X - r, Y - r * 0.15, 2 * r, r * 0.5); c.fill(); c.beginPath(); c.moveTo(X - r * 0.62, Y - r * 0.15); c.lineTo(X - r * 0.35, Y - r * 0.6); c.lineTo(X + r * 0.35, Y - r * 0.6); c.lineTo(X + r * 0.62, Y - r * 0.15); c.closePath(); c.fill();
  c.fillStyle = v.color('ink'); for (const k of [-0.55, 0.55]) { c.beginPath(); c.arc(X + k * r, Y + r * 0.38, r * 0.22, 0, 2 * Math.PI); c.fill(); } c.restore();
}
function goatIcon(v, s, x, y, r) {
  const c = s.ctx, X = s.X(x), Y = s.Y(y); c.save(); c.fillStyle = c.strokeStyle = v.color('muted'); c.lineCap = 'round'; c.lineWidth = Math.max(1.5, r * 0.13); c.beginPath(); c.ellipse(X - r * 0.1, Y, r * 0.62, r * 0.32, 0, 0, 2 * Math.PI); c.fill(); c.beginPath(); c.ellipse(X + r * 0.68, Y - r * 0.38, r * 0.27, r * 0.18, 0.5, 0, 2 * Math.PI); c.fill();
  const leg = (a, b, d, e) => { c.beginPath(); c.moveTo(X + a * r, Y + b * r); c.lineTo(X + d * r, Y + e * r); c.stroke(); }; for (const k of [-0.5, -0.28, 0.12, 0.32]) leg(k, 0.2, k, 0.72); leg(0.35, -0.1, 0.6, -0.35); leg(0.6, -0.5, 0.42, -0.82); leg(0.7, -0.52, 0.56, -0.86); leg(0.8, -0.24, 0.8, -0.02); c.restore();
}

export function montyViz(v) {
  const mode = v.select('show', [{ value: 'play', label: 'play a round' }, { value: 'many', label: '900 rounds' }, { value: 'people', label: 'people and pigeons' }], 'play');
  let round = freshRound(), tally = freshTally(), seed = 1;
  const rule = v.select('the host', RULES, 'goat', { onChange: () => { round = freshRound(); } }); // the readout judges a round by the rule on show, so a round never outlives its rule
  const q = v.slider('when free to choose, opens the higher-numbered door with chance q', 0, 1, 0.5, { step: 0.05, decimals: 2 });
  const pay = v.select('in training', [{ value: 'switch', label: 'switching pays' }, { value: 'stay', label: 'staying pays' }, { value: 'even', label: 'neither pays more' }], 'switch');
  const pick = (d) => { const car = 1 + Math.floor(3 * Math.random()), m = M.hostMove(rule.value, q.value, car, d, Math.random()); round = { phase: 'offer', pick: d, car, opened: m.opened, shown: m.shown, q: q.value, end: 0 }; if (m.shown || !m.opened) { round.phase = 'done'; tally[rule.value][4]++; } v.invalidate(); };
  const settle = (swap) => { if (round.phase !== 'offer') return; round.end = swap ? 6 - round.pick - round.opened : round.pick; round.phase = 'done'; tally[rule.value][(swap ? 2 : 0) + (round.end === round.car ? 0 : 1)]++; v.invalidate(); };
  const next = () => { round = freshRound(); v.invalidate(); };
  const doors = [1, 2, 3].map((d) => v.button(`Pick door ${d}`, () => pick(d))), stay = v.button('Stay', () => settle(false)), swap = v.button('Switch', () => settle(true)), again = v.button('Next round', next), more = v.button('Another 900 rounds', () => { seed++; v.invalidate(); });
  v.shareState('round and score', {
    get: () => ({ round: { ...round }, tally: Object.fromEntries(Object.entries(tally).map(([k, a]) => [k, [...a]])) }),
    validate: (d) => { const r = d?.round; return !!r && ['pick', 'offer', 'done'].includes(r.phase) && [r.pick, r.car, r.opened, r.end].every((x) => whole(x) && x <= 3) && (r.phase === 'pick' || (r.pick > 0 && r.car > 0 && r.opened !== r.pick)) && (r.phase !== 'offer' || (r.opened > 0 && r.opened !== r.car)) && (!r.end || r.end !== r.opened) && r.q >= 0 && r.q <= 1 && RULES.every(({ value }) => Array.isArray(d.tally?.[value]) && d.tally[value].length === 5 && d.tally[value].every(whole)); },
    set: (d) => { round = { ...d.round }; tally = Object.fromEntries(RULES.map(({ value }) => [value, [...d.tally[value]]])); },
  });
  keep(v, 'rounds seed', () => seed, (n) => { seed = n; });

  const D = v.stage({ title: 'Three doors', x: [0.4, 3.6], y: [0, 3], axes: false, height: 290, minWidth: 285, weight: 1.6 }), T = panel(v, 'Your rounds with this host', { x: [0.4, 3.6], y: [0, 6], xticks: [[1, 'you stayed'], [2, 'you switched'], [3, 'no choice']], ylabel: 'rounds', height: 290 });
  const H = panel(v, '900 rounds, piled up by what the host did', { x: [0, 3], y: [0, 700], ylabel: 'rounds', weight: 1.5 }), C = panel(v, 'Chance that switching wins, once it is offered', { x: [-0.04, 1.04], y: [-0.04, 1.04], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [[0, '0'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [1, '1']], xlabel: 'q, the host’s habit' });
  const NAMES = { axes: 'box', gutter: { l: 12 }, yticks: [], xticks: [0, 25, 50, 75, 100], height: 320, x: [-3, 103] }, P = panel(v, 'People: would you switch? (first answer)', { ...NAMES, y: [0, 3], xlabel: '% who would switch' }), L = panel(v, 'First and last part of training', { ...NAMES, y: [0, 4], xlabel: '% of trials with a switch', weight: 1.2 });
  const legend = legends(v); let read = '';
  D.onClick((x) => { const d = Math.min(3, Math.max(1, Math.round(x))); if (round.phase === 'pick') pick(d); else if (round.phase === 'offer' && d !== round.opened) settle(d !== round.pick); });

  const play = () => {
    const r = round, t = tally[rule.value], done = r.phase === 'done';
    legend([!done && ['blue', 'closed door'], r.pick > 0 && ['orange', 'your door'], (done || t[0] + t[2] > 0) && ['green', t[0] + t[2] > 0 ? 'the car; rounds won' : 'the car'], r.phase !== 'pick' || t[1] + t[3] > 0 ? ['muted', t[1] + t[3] > 0 ? 'goats; rounds lost' : 'goats'] : null, t[4] > 0 && ['purple', 'rounds with no choice']]);
    for (const d of [1, 2, 3]) {
      const open = d === r.opened || done, mine = d === (r.end || r.pick);
      D.rect(d - 0.4, 0.55, d + 0.4, 2.75, { fill: open ? 'panel' : 'blue', fillAlpha: open ? 1 : 0.28, color: mine ? 'orange' : 'ink', width: mine ? 5 : 1.5 });
      if (!open) D.text(String(d), d, 1.7, { size: 34, weight: 700, color: 'ink', align: 'center', baseline: 'middle' }); else { const w = Math.min(34, 0.3 * (D.X(1) - D.X(0))); if (d === r.car) carIcon(v, D, d, 1.55, w); else goatIcon(v, D, d, 1.55, w); }
      const says = mine ? (r.end && r.end !== r.pick ? 'you switched' : done && r.end ? 'you stayed' : 'your pick') : d === r.opened ? 'host opened' : d === r.pick ? 'first pick' : ''; if (says) D.text(says, d, 0.28, { size: 13, color: mine ? 'orange' : 'muted', align: 'center', baseline: 'middle' });
    }
    const top = Math.max(6, t[0] + t[1], t[2] + t[3], t[4]) * 1.18; T.setView([0.4, 3.6], [0, top]); T.setTicks(undefined, top < 12 ? [0, 2, 4, 6, 8, 10].filter((x) => x < top) : null);
    [[1, t[0], t[1]], [2, t[2], t[3]]].forEach(([x, won, lost]) => { if (won) T.rect(x - 0.32, 0, x + 0.32, won, { fill: 'green', fillAlpha: 0.75, color: 'panel', width: 1 }); if (lost) T.rect(x - 0.32, won, x + 0.32, won + lost, { fill: 'muted', fillAlpha: 0.4, color: 'panel', width: 1 }); T.text(won + lost ? `${won} of ${won + lost}` : '–', x, won + lost, { dy: -8, size: 13, color: 'ink', align: 'center' }); });
    if (t[4]) T.rect(2.68, 0, 3.32, t[4], { fill: 'purple', fillAlpha: 0.55, color: 'panel', width: 1 }); T.text(t[4] ? String(t[4]) : '–', 3, t[4], { dy: -8, size: 13, color: 'ink', align: 'center' });
    const ex = M.monty(rule.value, r.q), high = r.opened === M.others(r.pick)[1];
    if (r.phase === 'pick') read = `${RULE_SAYS[rule.value]}. The car was put behind a door at random.\nPick a door, then decide. The chances are shown after your decision.`;
    else if (r.phase === 'offer') read = `You picked door ${r.pick}. The host opened door ${r.opened} and shows a **goat**.\nStay, or switch to door ${6 - r.pick - r.opened}? What you see is the same under all three rules.`;
    else if (!r.opened) read = `You picked door ${r.pick}, a goat. This host opens nothing and offers nothing: the round is lost.\nAn offer from this host means that your first pick was right.`;
    else if (r.shown) read = `The host opened door ${r.opened} and the **car** is there. No choice is left, so the round is put aside.\nThis happens in one round of three when the host does not look.`;
    else { const x = high ? ex.after3 : ex.after2; read = `You ${r.end === r.pick ? 'stayed' : 'switched'} and **${r.end === r.car ? 'won' : 'lost'}**.\nWith this rule, and q = ${r.q.toFixed(2)}, switching after this door wins with chance **${pc(x)}** and staying with ${pc(1 - x)}. One round proves nothing; look at 900.`; }
  };
  const several = () => {
    const U = M.uniforms(seed, 1800), c = M.rounds(U, rule.value, q.value), ex = M.monty(rule.value, q.value), W = 30, only = rule.value === 'only', heaps = only ? [2, 3, 0] : [2, 3], n = heaps.length, sum = (h) => h.sw + h.stay + h.shown + h.none, offered = c[2].sw + c[2].stay + c[3].sw + c[3].stay;
    const top = 1.22 * W * Math.ceil(Math.max(...heaps.map((d) => sum(c[d])), 420) / W); H.setView([0, n], [0, top]); H.setTicks(heaps.map((d, i) => [i + 0.5, d ? `opened door ${d}` : 'no offer']), null);
    const sw = c[2].sw + c[3].sw, st = c[2].stay + c[3].stay, gone = c[2].shown + c[3].shown;
    const dotted = (d) => `after door ${d}: exact line${c[d].sw + c[d].stay ? ', dot from these rounds' : ''}`;
    legend([sw && ['green', 'switching wins'], st && ['blue', 'staying wins'], gone && ['muted', 'the car was shown: put aside'], c[0].none && ['muted', 'no offer: lost'], ['orange', dotted(3)], ['purple', dotted(2)], ['ink', 'all offers together: exact', { dash: true }]]);
    heaps.forEach((d, i) => {
      let k = 0; const w = 0.84 / W; for (const [key, color, a] of [['sw', 'green', 0.85], ['stay', 'blue', 0.75], ['shown', 'muted', 0.35], ['none', 'muted', 0.35]]) for (let j = 0; j < c[d][key]; j++, k++) { const x = i + 0.08 + w * (k % W), y = W * Math.floor(k / W); H.rect(x + w * 0.1, y + W * 0.1, x + w * 0.9, y + W * 0.9, { fill: color, fillAlpha: a, stroke: false }); }
      const o = c[d].sw + c[d].stay, wide = H.X(1) - H.X(0) > 150, say = d === 0 ? [`${sum(c[0])}`] : o ? (wide ? [`switch wins ${c[d].sw} of ${o}`] : ['switch wins', `${c[d].sw} of ${o}`]) : wide ? ['never opened'] : ['never', 'opened']; say.forEach((t, j) => H.text(t, i + 0.5, W * Math.ceil(k / W), { dy: -8 - 14 * (say.length - 1 - j), size: 12.5, weight: 600, color: 'ink', align: 'center' }));
    });
    const at = (f) => Array.from({ length: 41 }, (_, i) => [i / 40, f(M.monty(rule.value, i / 40))]).filter((p) => p[1] !== null);
    C.path(at((m) => m.after2), { color: 'purple', width: 7, alpha: 0.6 }); C.path(at((m) => m.after3), { color: 'orange', width: 3.5 }); C.path(at((m) => m.all), { color: 'ink', width: 1.5, dash: [6, 4] }); C.vline(q.value, { color: 'muted', width: 1, alpha: 0.6 });
    for (const [d, color] of [[2, 'purple'], [3, 'orange']]) { const o = c[d].sw + c[d].stay; if (o) C.dot(q.value, c[d].sw / o, { color, r: d === 2 ? 10 : 5.5 }); }
    const first = only ? `An offer came in ${offered} of 900 rounds, and switching won ${sw === 0 ? 'none of them' : sw}. An offer from this host tells you that you were right.` : `Of the ${offered} rounds with an offer, switching won **${sw}** (${pc(sw / offered)}) and staying ${st}.${gone ? ` In ${gone} rounds the car was shown.` : ''} Exact: ${pc(ex.all)} for switching.`;
    read = `${first}\nExact chance that switching wins after door 2: **${ex.after2 === null ? 'never opened' : pc(ex.after2)}**; after door 3: **${ex.after3 === null ? 'never opened' : pc(ex.after3)}**.\n${rule.value === 'goat' ? (q.value === 0.5 ? 'With no habit (q = 1/2) both doors give the same answer as all rounds together.' : q.value === 0 || q.value === 1 ? `If the host opens door ${q.value === 0 ? 3 : 2}, it was not free to choose, so the car is behind door ${q.value === 0 ? 2 : 3} for certain.` : 'The host’s habit moves the two answers apart, never below 1/2, and their weighted average stays 2/3.') : rule.value === 'random' ? 'A habit changes nothing here. A goat shown by luck speaks for both closed doors equally.' : 'A habit changes nothing here either.'}`;
  };
  const people = () => {
    const rows = TRAINING[pay.value], goal = { switch: 'Switching paid in 2 of 3 trials', stay: 'Staying paid in 2 of 3 trials', even: 'Staying and switching each paid in 1 of 3 trials' }[pay.value];
    legend([['blue', 'share of people, with its 95% interval'], ['orange', 'first part of training'], ['green', 'last part of training'], rows.some((r) => r.a) && ['muted', 'published 95% intervals']]);
    FIRST_ANSWERS.forEach((f, i) => { const y = 2.32 - i, [a, b] = M.wilson(f.x, f.n); P.text(`${f.name} (${f.n} people)`, 0, y + 0.3, { size: 13, color: 'ink', baseline: 'middle' }); P.line(100 * a, y, 100 * b, y, { color: 'blue', width: 3, alpha: 0.5 }); P.dot((100 * f.x) / f.n, y, { color: 'blue', r: 7 }); P.text(`${Math.round((100 * f.x) / f.n)}%`, 100 * b + 4, y, { size: 13, color: 'ink', baseline: 'middle' }); });
    L.setView([-3, 103], [0, rows.length]); const k = rows.length;
    rows.forEach((r, i) => { const y = k - i - 0.62, d = 6 / Math.abs(L.Y(1) - L.Y(0)); L.text(`${r.name} (${r.n})`, 0, y, { dy: -20, size: 13, color: 'ink', baseline: 'middle' }); if (r.a) { L.line(Math.max(0, r.a[0]), y + d, r.a[1], y + d, { color: 'muted', width: 2 }); L.line(Math.max(0, r.b[0]), y - d, r.b[1], y - d, { color: 'muted', width: 2 }); } L.arrow(r.from, y, r.to, y, { color: 'ink', width: 1.2, head: 5 }); L.dot(r.from, y, { color: 'orange', r: 6 }); L.dot(r.to, y, { color: 'green', r: 7 }); });
    read = `Told three different rules, 19%, 11% and 18% said they would switch. The differences are no larger than chance easily gives ($\\chi^2=1.26$, 2 degrees of freedom).\n${goal}. ${rows.map((r) => `${r.name[0].toUpperCase()}${r.name.slice(1)}: ${r.from}% to ${r.to}%, ${r.span}`).join('. ')}.${pay.value === 'switch' ? ' The students’ change is not distinguishable from none.' : pay.value === 'stay' ? ' The students’ change is not distinguishable from none.' : ' The average change is not distinguishable from none. The birds went different ways: at the end one switched on every trial, another on 2% of them.'}${rows.some((r) => r.b && r.b[0] < 0) ? ' One published interval reaches below 0%; it is cut at 0 here.' : ''}`;
  };
  v.render(() => {
    const m = mode.value, p = m === 'play'; vis([rule, q], m !== 'people'); vis([pay], m === 'people'); vis([more], m === 'many'); vis(doors, p && round.phase === 'pick'); vis([stay, swap], p && round.phase === 'offer'); vis([again], p && round.phase === 'done');
    [D, T].forEach((s) => show(s, p)); [H, C].forEach((s) => show(s, m === 'many')); [P, L].forEach((s) => show(s, m === 'people')); if (p) play(); else if (m === 'many') several(); else people();
  });
  v.readout(() => read);
}

/* ── 7.2 ── */
const WHO = { A: 'blue', B: 'teal', C: 'orange' };
const QUESTIONS = [{ value: 'A', label: 'A: name another who will die' }, { value: 'C', label: 'C asks the same' }, { value: 'yes', label: 'A: will B die?' }, { value: 'slip', label: 'a slip about B or C falls out' }];
export function prisonersViz(v) {
  const mode = v.select('show', [{ value: 'coin', label: 'the warder’s choice' }, { value: 'refuse', label: 'he may not answer' }, { value: 'ask', label: 'one sentence, four questions' }], 'coin');
  const ask = v.select('how the sentence came about', QUESTIONS, 'A');
  const q = v.slider('when free to choose, he names B with chance q', 0, 1, 0.5, { step: 0.05, decimals: 2 }), a = v.slider('he answers if A is the pardoned one (%)', 0, 100, 50, { step: 5, int: true }), b = v.slider('he answers if A is not (%)', 0, 100, 100, { step: 5, int: true });
  const heard2 = v.select('A hears', [{ value: 'B', label: '“B will die”' }, { value: 'C', label: '“C will die”' }], 'B'), heard3 = v.select('A is told', [{ value: 'B', label: '“B will die”' }, { value: 'C', label: '“C will die”' }, { value: 'none', label: 'no answer' }], 'B');
  const F = v.stage({ title: 'From the pardon to what is heard', x: [-0.12, 3.5], y: [-0.06, 1.12], axes: false, height: 360, minWidth: 300, weight: 1.6 }), R = panel(v, 'A’s chance after each thing that can be heard', { x: [0, 1], y: [0, 1.06], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [[0, '0'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [1, '1']], xlabel: 'width: how often it is heard', height: 360 });
  const legend = legends(v); let read = '';
  v.render(() => {
    const m = mode.value, question = m === 'ask' ? ask.value : 'A', refuse = m === 'refuse'; vis([ask], m === 'ask'); vis([q], m !== 'ask' || ['A', 'C'].includes(question)); vis([a, b], refuse); vis([heard2], m === 'coin'); vis([heard3], refuse);
    const rows = M.sentences(question, { q: q.value, a: refuse ? a.value / 100 : 1, b: refuse ? b.value / 100 : 1 }).filter((r) => refuse || r.key !== 'none'), key = m === 'coin' ? heard2.value : refuse ? heard3.value : 'B', now = rows.find((r) => r.key === key);
    legend([['blue', 'A is pardoned'], ['teal', 'B is pardoned'], ['orange', 'C is pardoned'], now.given && ['gold', 'what was heard'], ['ink', 'A’s chance before: 1/3', { dash: true }]]);
    // left: the pardon; middle: what is heard; right: the worlds still open, stretched to the full height
    const gap = 0.045, gone = {}, top = (list) => { let y = 1; return list.map((h) => { const r = [y - h * (1 - gap * (list.length - 1)), y]; y = r[0] - gap; return r; }); };
    const left = top([1 / 3, 1 / 3, 1 / 3]), alive = rows.filter((r) => r.p > 1e-9), mid = top(alive.map((r) => r.p)), kL = 1 - 2 * gap, kM = 1 - gap * (alive.length - 1);
    ['A', 'B', 'C'].forEach((w, i) => { gone[w] = left[i][1]; F.rect(0, left[i][0], 0.2, left[i][1], { fill: WHO[w], fillAlpha: 0.9, stroke: false }); F.text(w, 0.1, (left[i][0] + left[i][1]) / 2, { size: 15, weight: 700, color: 'panel', halo: false, align: 'center', baseline: 'middle' }); });
    alive.forEach((r, j) => {
      let y = mid[j][1]; const on = r === now;
      for (const w of ['A', 'B', 'C']) { if (r[w] < 1e-9) continue; const y0 = gone[w], y1 = y0 - r[w] * kL, z1 = y - r[w] * kM, S = Array.from({ length: 21 }, (_, i) => { const t = i / 20, e = t * t * (3 - 2 * t); return [0.2 + 1.2 * t, e]; }); F.poly([...S.map(([x, e]) => [x, y0 + (y - y0) * e]), ...S.reverse().map(([x, e]) => [x, y1 + (z1 - y1) * e])], { fill: WHO[w], fillAlpha: on ? 0.6 : 0.16, stroke: false }); F.rect(1.4, z1, 1.52, y, { fill: WHO[w], fillAlpha: on ? 0.95 : 0.35, stroke: false }); gone[w] = y1; y = z1; }
      if (on) F.rect(1.4, mid[j][0], 1.52, mid[j][1], { color: 'gold', width: 3 }); F.text(r.say, 1.57, (mid[j][0] + mid[j][1]) / 2, { size: 12, weight: on ? 700 : 400, color: on ? 'ink' : 'muted', baseline: 'middle', plate: true });
    });
    F.text('pardoned', -0.1, 1.08, { size: 13, color: 'muted', baseline: 'middle' }); F.text('heard', 1.4, 1.08, { size: 13, color: 'muted', baseline: 'middle' }); F.text('chances now', 3.44, 1.08, { size: 13, color: 'muted', align: 'right', baseline: 'middle' });
    if (now.given) { let y = 1; for (const w of ['A', 'B', 'C']) { const h = now.given[w]; if (h < 1e-9) continue; F.rect(2.72, y - h, 3.44, y, { fill: WHO[w], fillAlpha: 0.9, color: 'panel', width: 1 }); if (h > 0.05) F.text(`${w} ${pc(h)}`, 3.08, y - h / 2, { size: 13, weight: 700, color: 'panel', halo: false, align: 'center', baseline: 'middle' }); y -= h; } F.rect(2.72, 0, 3.44, 1, { color: 'gold', width: 3 }); } else F.text('never heard', 3.44, 0.5, { size: 13, color: 'muted', align: 'right', baseline: 'middle' });
    // right: widths add to 1, blue areas add to 1/3
    let x = 0; for (const r of alive) { const h = r.given.A, on = r === now; if (on) R.rect(x, 0, x + r.p, 1, { fill: 'gold', fillAlpha: 0.1, stroke: false }); if (h > 1e-9) R.rect(x, 0, x + r.p, h, { fill: 'blue', fillAlpha: on ? 0.75 : 0.3, color: 'panel', width: 1 }); if (on) R.rect(x, 0, x + r.p, 1, { color: 'gold', width: 2 }); const px = R.X(x + r.p) - R.X(x), words = r.say.replace('no, ', '').replace('yes, ', ''); if (px > 86) R.text(words, x + r.p / 2, 0.93, { size: 12, color: on ? 'ink' : 'muted', align: 'center', baseline: 'middle' }); else if (px > 44) words.split(' ').slice(0, 3).forEach((t, i) => R.text(t, x + r.p / 2, 0.95 - 0.055 * i, { size: 12, color: on ? 'ink' : 'muted', align: 'center', baseline: 'middle' })); if (px > 44) R.text(pc(h), x + r.p / 2, h > 0.6 ? h / 2 : h, { dy: h > 0.6 ? 0 : -9, size: 13, weight: 700, color: 'ink', align: 'center' }); x += r.p; }
    R.hline(1 / 3, { color: 'ink', dash: [6, 4], width: 1.5 });
    const g = now.given, sum = `Averaged over all that may be heard, A’s chance is ${pc(M.averageA(rows))}, as before.`;
    const word = key === 'none' ? 'After no answer' : `After “${now.say.replace('yes, ', '')}”`;
    if (!g) read = `With these settings A is never ${key === 'none' ? 'left without an answer' : 'told this'}, so there is no chance to state.\n${sum}`;
    else {
      const d = g.A - 1 / 3, same = Math.abs(d) < 1e-9; read = `${word}: A **${pc(g.A)}**, ${key === 'B' ? `C **${pc(g.C)}**` : key === 'C' ? `B **${pc(g.B)}**` : `B and C ${pc(g.B)} each`}.${key === 'none' || question !== 'A' ? '' : ` A has learned ${same ? 'nothing about their own fate' : d > 0 ? 'something: the chance rose' : 'something: the chance fell'}.`}\n${sum}`;
      if (m === 'ask') read += `\n${{ A: same ? 'The answer had to spare A, and a fair coin chose the name, so it says nothing about A. C could have been named and was not.' : 'The answer had to spare A, but the warder has a habit, and that makes the name itself news about A.', C: 'Now the answer had to spare C, and the two men change places.', yes: 'The question was about B alone. The answer treats A and C alike.', slip: 'The slip could have shown the pardoned man. That it did not speaks for A and C alike.' }[question]}`;
      else if (refuse) read += `\n${key === 'none' ? (a.value === b.value ? 'He is silent equally often in both cases, so silence tells A nothing.' : `Silence is ${a.value < b.value ? 'more' : 'less'} likely if A is pardoned, so silence is news.`) : a.value === b.value ? 'His willingness is the same in both cases, so only q matters.' : same ? `That he answered speaks ${a.value < b.value ? 'against' : 'for'} A, and that he said this name speaks ${a.value < b.value ? 'for' : 'against'} A. Here the two cancel exactly.` : 'His willingness depends on A’s fate, so the fact that he answered is news too.'}`;
      else read += q.value === 0.5 ? '\nWith a fair coin, both answers leave A at 1/3.' : `\nA’s chance would be ${pc(rows.find((r) => r.key !== key).given.A)} after the other name.`;
    }
  });
  v.readout(() => read);
}

/* ── 7.3 ── */
const FOUND = [{ value: 'search', label: 'every family with a boy' }, { value: 'elder', label: 'every family whose elder is a boy' }, { value: 'says', label: 'a parent says “one is a boy”' }];
export function familiesViz(v) {
  const mode = v.select('show', [{ value: 'found', label: '400 families' }, { value: 'tuesday', label: 'born on a Tuesday' }], 'found');
  const how = v.select('you keep', FOUND, 'search'), s = v.slider('a parent of one boy and one girl says “boy” with chance s', 0, 1, 0.5, { step: 0.05, decimals: 2 }), p = v.slider('chance of a boy at each birth', 0.3, 0.7, 0.5, { step: 0.01, decimals: 2 });
  const how2 = v.select('kept', [{ value: 'search', label: 'every family with a Tuesday boy' }, { value: 'says', label: 'a parent mentions one child' }, { value: 'elder', label: 'elder is a Tuesday boy' }], 'search'), n = v.slider('equally likely values of the detail (7 = weekdays)', 1, 30, 7, { step: 1, int: true });
  let seed = 3; const more = v.button('Another 400 families', () => { seed++; v.invalidate(); }); keep(v, 'families seed', () => seed, (k) => { seed = k; });
  const G = v.stage({ title: 'Each pair is one family: elder left, younger right', x: [-0.2, 20.2], y: [-0.2, 20.2], axes: false, height: 370, minWidth: 290, weight: 1.3 }), B = panel(v, 'Which kinds of family you keep', { x: [0.4, 4.6], y: [0, 130], ylabel: 'families', xlabel: 'elder, younger', height: 370, xticks: [[1, 'boy, boy'], [2, 'boy, girl'], [3, 'girl, boy'], [4, 'girl, girl']] });
  const Q = v.stage({ title: 'All equally likely families, by sex and detail', x: [-0.16, 2.02], y: [-0.16, 2.02], equal: true, axes: false, height: 370, minWidth: 290, weight: 1.2 }), C = panel(v, 'Chance that both are boys', { x: [0, 31], y: [0, 0.66], xticks: [1, 7, 12, 20, 30], yticks: [[0, '0'], [0.25, '1/4'], [1 / 3, '1/3'], [0.5, '1/2']], xlabel: 'number of values of the detail', height: 370 });
  const legend = legends(v); let read = ''; const KIND = ['teal', 'purple', 'purple', 'orange'];
  const found = () => {
    const list = M.families(M.uniforms(seed, 1200), p.value, how.value, s.value), ex = M.twoBoys(how.value, { p: p.value, s: s.value }), kept = list.filter((f) => f.kept), both = kept.filter((f) => f.elder && f.younger).length;
    legend([['teal', 'boy (square); families with two boys'], ['orange', 'girl (round)'], kept.length > both && ['purple', 'families with one of each'], ['muted', 'faint: families not kept'], ['ink', 'expected number kept']]);
    const u = G.X(1) - G.X(0), h = Math.abs(G.Y(1) - G.Y(0)), r = Math.min(u * 0.19, h * 0.34), c = G.ctx;
    list.forEach((f, i) => { const X = G.X(i % 20 + 0.5), Y = G.Y(19.5 - Math.floor(i / 20)); if (f.kept) G.rect(i % 20 + 0.03, 19.04 - Math.floor(i / 20), i % 20 + 0.97, 19.96 - Math.floor(i / 20), { fill: f.elder && f.younger ? 'teal' : 'purple', fillAlpha: 0.16, stroke: false }); c.save(); c.globalAlpha = f.kept ? 1 : 0.2; [f.elder, f.younger].forEach((boy, k) => { const x = X + (k ? 1 : -1) * r * 1.2; c.fillStyle = v.color(boy ? 'teal' : 'orange'); c.beginPath(); if (boy) c.rect(x - r, Y - r, 2 * r, 2 * r); else c.arc(x, Y, r, 0, 2 * Math.PI); c.fill(); }); c.restore(); });
    const kinds = [[1, 1], [1, 0], [0, 1], [0, 0]], all = kinds.map(([e, y]) => list.filter((f) => f.elder === e && f.younger === y)); B.setView([0.4, 4.6], [0, 1.12 * Math.max(120, ...all.map((x) => x.length))]);
    kinds.forEach(([e, y], i) => { const K = all[i].filter((f) => f.kept).length, exp = 400 * (e ? p.value : 1 - p.value) * (y ? p.value : 1 - p.value) * M.keepChance(how.value, e, y, s.value); B.rect(i + 0.62, 0, i + 1.38, all[i].length, { fill: 'muted', fillAlpha: 0.14, stroke: false }); if (K) B.rect(i + 0.62, 0, i + 1.38, K, { fill: KIND[i], fillAlpha: 0.8, stroke: false }); if (exp > 0) B.line(i + 0.55, exp, i + 1.45, exp, { color: 'ink', width: 2 }); B.text(String(K), i + 1, Math.max(K, exp), { dy: -8, size: 13, weight: 700, color: 'ink', align: 'center' }); });
    const rule = { search: 'You go through the records and keep every family with at least one boy', elder: 'You keep every family whose elder child is a boy', says: 'One parent from each family says “at least one is a …”, and you keep those who say “boy”' }[how.value];
    read = `${rule}: **${kept.length}** of 400. Two boys in ${both} of them (${kept.length ? pc(both / kept.length) : 'none kept'}). Exact chance: **${pc(ex.share)}**.\n${how.value === 'says' ? (s.value === 0.5 ? 'With a boy and a girl, either is mentioned equally often, so half of these families are lost.' : s.value === 1 ? 'These parents always mention the boy. That is the same as searching the records.' : s.value === 0 ? 'These parents always mention the girl if there is one, so “boy” means two boys.' : `A family with one of each is kept with chance ${s.value.toFixed(2)}, a family with two boys always.`) : how.value === 'elder' ? 'The statement is about one marked child, and says nothing about the other.' : 'Two boys, elder boy, younger boy: three kinds are kept, not two.'}${p.value !== 0.5 ? ` With a boy’s chance of ${p.value.toFixed(2)} the kinds are not equally likely.` : ''}`;
  };
  const tuesday = () => {
    const N = Math.round(n.value), g = M.traitGrid(N, how2.value), cell = 1 / N, mark = Math.min(1, N - 1);
    const half = how2.value === 'says' && N > 15 ? '; half square: kept half of the time' : ''; // the gold frames would hide squares this small
    legend([['teal', `kept, two boys${half}`], ['purple', `kept, one of each${half}`], how2.value === 'says' && !half && ['gold', 'half-filled: kept half of the time'], how2.value !== 'elder' && ['ink', 'both children fit: one family'], ['blue', 'chance if you search'], ['orange', 'chance under the other two rules']]);
    Q.rect(0, 1, 1, 2, { fill: 'teal', fillAlpha: 0.08, stroke: false }); for (const [x, y] of [[1, 1], [0, 0]]) Q.rect(x, y, x + 1, y + 1, { fill: 'purple', fillAlpha: 0.08, stroke: false });
    const at = (k) => k * cell; // elder to the right, younger downwards, boys first
    if (N <= 15) for (let i = 0; i <= 2 * N; i++) { Q.line(at(i), 0, at(i), 2, { color: 'grid', width: 0.7 }); Q.line(0, at(i), 2, at(i), { color: 'grid', width: 0.7 }); }
    for (const c of g.cells) { const x = at(c.e), y = 2 - at(c.y + 1), z = cell * 0.06, color = c.two ? 'teal' : 'purple'; if (c.w === 1) Q.rect(x + z, y + z, x + cell - z, y + cell - z, { fill: color, fillAlpha: 0.9, stroke: false }); else { Q.poly([[x + z, y + z], [x + cell - z, y + z], [x + z, y + cell - z]], { fill: color, fillAlpha: 0.9, stroke: false }); if (N <= 15) Q.rect(x + z, y + z, x + cell - z, y + cell - z, { color: 'gold', width: 1 }); } if (how2.value !== 'elder' && c.e === mark && c.y === mark) Q.rect(x, y, x + cell, y + cell, { color: 'ink', width: 2.5 }); }
    Q.line(1, 0, 1, 2, { color: 'ink', width: 1.5 }); Q.line(0, 1, 2, 1, { color: 'ink', width: 1.5 }); Q.rect(0, 0, 2, 2, { color: 'ink', width: 1.5 });
    Q.text('elder: boy', 0.5, -0.08, { size: 13, color: 'ink', align: 'center', baseline: 'middle' }); Q.text('elder: girl', 1.5, -0.08, { size: 13, color: 'ink', align: 'center', baseline: 'middle' }); const c = Q.ctx; for (const [t, y] of [['younger: boy', 1.5], ['younger: girl', 0.5]]) { c.save(); c.translate(Q.X(-0.08), Q.Y(y)); c.rotate(-Math.PI / 2); c.fillStyle = v.color('ink'); c.font = '13px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); }
    C.path(Array.from({ length: 30 }, (_, i) => [i + 1, M.traitGrid(i + 1, 'search').share]), { color: 'blue', width: 3 }); C.hline(0.5, { color: 'orange', width: 3 }); C.dot(N, g.share, { color: how2.value === 'search' ? 'blue' : 'orange', r: 7 });
    const day = N === 7 ? 'Tuesday' : 'marked'; read = how2.value === 'search' ? `Of ${4 * N * N} equally likely families, ${4 * N - 1} have a ${day} boy: ${2 * N - 1} with two boys and ${2 * N} with one of each. Chance of two boys: **${2 * N - 1}/${4 * N - 1}** = ${pc(g.share)}.\nThe detail has no effect on the other child. ${N === 1 ? 'With one value it is no detail at all, and the answer is the old 1/3.' : 'It is met more easily by families with two boys, because they have two chances; the framed family, where both children fit, is counted once.'}` : how2.value === 'says' ? `Every parent picks one child at random and tells you its sex and ${N === 7 ? 'weekday' : 'detail'}. You keep those who say “a boy, ${N === 7 ? 'Tuesday' : 'the marked value'}”.\nThe kept families weigh ${N} with two boys and ${N} with one of each: chance **1/2**, whatever the number of values.` : `One column is kept: ${N} ${N === 1 ? 'family' : 'families'} with two boys and ${N} with one of each. Chance **1/2**.\nThe detail belongs to a child already marked as the elder, so it tells nothing more.`;
  };
  v.render(() => { const f = mode.value === 'found'; vis([how, p, more], f); vis([s], f && how.value === 'says'); vis([how2, n], !f); [G, B].forEach((x) => show(x, f)); [Q, C].forEach((x) => show(x, !f)); if (f) found(); else tuesday(); });
  v.readout(() => read);
}

/* ── 7.11 ── */
const COIN = ['gold', 'gold', 'muted', 'muted', 'gold', 'muted'], LIMIT = 6000;
export function boxesViz(v) {
  const mode = v.select('show', [{ value: 'draw', label: 'open drawers' }, { value: 'three', label: 'Bertrand’s 300 boxes' }, { value: 'people', label: 'what people answer' }], 'draw');
  const g = v.slider('in the mixed box, the gold drawer is opened with chance g', 0, 1, 0.5, { step: 0.05, decimals: 2 });
  let N = 120, seed = 21, field = 1; // first seed: a typical run, near the exact share
   const one = v.button('Open one drawer', () => { N = Math.min(LIMIT, N + 1); v.invalidate(); }), lot = v.button('Open 300 more', () => { N = Math.min(LIMIT, N + 300); v.invalidate(); }), zero = v.button('Start again', () => { N = 0; seed++; v.invalidate(); }), again = v.button('Open all 300 boxes again', () => { field++; v.invalidate(); });
  keep(v, 'drawers opened', () => N, (k) => { N = k; }, LIMIT); keep(v, 'drawers seed', () => seed, (k) => { seed = k; }); keep(v, 'boxes seed', () => field, (k) => { field = k; });
  const word = v.select('question', [{ value: 'hidden', label: 'is the hidden side red too?' }, { value: 'faces', label: 'is it face R1 or R2?' }], 'hidden');
  const A = v.stage({ title: 'How often each drawer was opened', x: [-0.1, 6.5], y: [0, 10], axes: false, height: 370, minWidth: 295, weight: 1.4 }), S = panel(v, 'Among golds seen: the other is gold', { x: [0, 120], y: [0, 1.04], yticks: [[0, '0'], [0.5, '1/2'], [2 / 3, '2/3'], [1, '1']], xlabel: 'drawers opened', height: 370 });
  const F = v.stage({ title: 'One drawer opened in each of 300 boxes', x: [-0.3, 31.7], y: [-0.4, 12.2], axes: false, height: 330, minWidth: 295, weight: 1.4 }), K = panel(v, 'How many golds come up, if all is repeated', { x: [97, 203], y: [0, 9], xticks: [[100, '100'], [125, '125'], [150, '150'], [175, '175'], [200, '200']], xlabel: 'gold coins seen among 300', ylabel: '% of repeats' });
  const W = v.stage({ title: 'Three cards in a hat', x: [0, 6], y: [0, 6.4], axes: false, height: 330, minWidth: 285 }), P = panel(v, 'Answers given', { x: [0.4, 4.6], y: [0, 76], xticks: CARD_ANSWERS.answers.map((t, i) => [i + 1, t]), yticks: [0, 25, 50, 75], ylabel: '% of answers', xlabel: 'chance stated', weight: 1.2 });
  const legend = legends(v); let read = '', memo = null;
  const coin = (s, x, y, r, color, label) => { s.dot(x, y, { color, r }); if (label) s.text(label, x, y, { size: 12, weight: 700, color: 'panel', halo: false, align: 'center', baseline: 'middle' }); };

  const draw = () => {
    const key = `${seed} ${N} ${g.value}`; if (memo?.key !== key) memo = { key, z: M.openDrawers(M.uniforms(400 + seed, 2 * N), N, g.value) }; const { z } = memo, ex = M.otherGold(g.value), top = Math.max(4, ...z.count) * 1.05, base = 3.5, H = (c) => base + (5.7 * c) / top;
    legend([['gold', 'gold coin (G)'], ['muted', 'silver coin (S)'], N > 0 && ['ink', 'expected number of openings'], N > 0 && ['blue', 'drawer opened last'], z.seen > 0 && ['green', 'share in this run'], ['orange', 'exact share', { dash: true }]]);
    const xs = [0.55, 1.45, 2.75, 3.65, 4.95, 5.85], share = [0.5, 0.5, 0.5, 0.5, g.value, 1 - g.value];
    ['gold, gold', 'silver, silver', 'mixed'].forEach((t, i) => { const x0 = 0.08 + 2.2 * i, x1 = x0 + 1.84; A.rect(x0, 1.05, x1, 3.2, { fill: 'ink', fillAlpha: 0.06, color: 'ink', width: 2, radius: 5 }); A.line((x0 + x1) / 2, 1.05, (x0 + x1) / 2, 3.2, { color: 'ink', width: 1 }); A.text(t, (x0 + x1) / 2, 0.5, { size: 13, color: 'ink', align: 'center', baseline: 'middle' }); });
    xs.forEach((x, i) => { if (i === z.last) A.rect(x - 0.4, 1.2, x + 0.4, 3.05, { color: 'blue', width: 3.5, fill: 'blue', fillAlpha: 0.12 }); coin(A, x, 2.12, 11, COIN[i], i < 2 || i === 4 ? 'G' : 'S'); if (z.count[i]) A.rect(x - 0.33, base, x + 0.33, H(z.count[i]), { fill: COIN[i], fillAlpha: i < 2 || i === 4 ? 0.85 : 0.35, stroke: false }); if (N) { const e = (N / 3) * share[i]; A.line(x - 0.42, H(Math.min(e, top)), x + 0.42, H(Math.min(e, top)), { color: 'ink', width: 2 }); A.text(String(z.count[i]), x, H(Math.max(z.count[i], Math.min(e, top))), { dy: -8, size: 13, weight: 700, color: 'ink', align: 'center' }); } });
    A.line(0, base, 6.5, base, { color: 'muted', width: 1 }); if (!N) A.text('no drawer opened yet', 3.2, 6, { size: 14, color: 'muted', align: 'center' });
    S.setView([0, 1.03 * Math.max(10, N)], [0, 1.04]); S.hline(0.5, { color: 'grid', width: 1.5 }); if (z.path.length > 1) S.path(z.path, { color: 'green', width: 2.2 }); if (z.path.length) S.dot(...z.path.at(-1), { color: 'green', r: 5 }); S.hline(ex, { color: 'orange', dash: [7, 4], width: 2.5 });
    const now = z.seen ? `Gold was seen ${many(z.seen, 'time')}; the other coin was gold in **${z.gold}** (${pc(z.gold / z.seen)}).` : N ? 'No gold has come up yet.' : 'Open some drawers.';
    read = `${now} Exact chance: **${pc(ex)}**, that is $1/(1+g)$ with $g=${g.value.toFixed(2)}$.\n${g.value === 0.5 ? 'Each gold coin is as likely to be the one seen, and two of the three lie in the gold box.' : g.value === 1 ? 'Now somebody makes sure that you see gold whenever the box holds any. The three gold coins are no longer equal cases, and the two boxes are: 1/2.' : g.value === 0 ? 'The mixed box never shows its gold. If you see gold, the other coin is gold.' : `The gold coin of the mixed box is now seen ${g.value > 0.5 ? 'more' : 'less'} often than each coin of the gold box, so the three are not equal cases.`}${N >= LIMIT ? ` This run stops at ${LIMIT} drawers.` : ''}`;
  };
  const three = () => {
    const U = M.uniforms(900 + field, 100); let k = 0; legend([['gold', 'gold seen'], ['muted', 'silver seen'], ['blue', 'chance of each total'], ['green', 'this repeat', { dot: true }], ['orange', '200 golds: even chances', { dash: true }]]);
    for (let b = 0; b < 3; b++) for (let i = 0; i < 100; i++) { const gold = b === 0 || (b === 1 && U[i] < g.value); if (b === 1 && gold) k++; F.dot(10.75 * b + (i % 10) + 0.45, 9.5 - Math.floor(i / 10), { color: gold ? 'gold' : 'muted', r: Math.min(5, 0.36 * (F.X(1) - F.X(0))), hollow: false }); }
    F.rect(10.62, -0.15, 20.9, 10.2, { color: 'ink', width: 1.5, dash: [5, 4] }); ['100 gold', '100 mixed', '100 silver'].forEach((t, b) => F.text(t, 10.75 * b + 4.95, 11.3, { size: 13, color: 'ink', align: 'center', baseline: 'middle' }));
    const pmf = M.binomial(100, g.value), top = 100 * Math.max(...pmf), sure = g.value === 0 || g.value === 1, half = sure ? 1.6 : 0.42; K.setView([97, 203], [0, top * 1.12]); // a single possible total gets a wider bar, to be seen
    pmf.forEach((p, i) => { if (100 * p > top * 0.002) K.rect(100 + i - half, 0, 100 + i + half, 100 * p, { fill: 'blue', fillAlpha: 0.6, stroke: false }); });
    K.vline(200, { color: 'orange', dash: [7, 4], width: 2.5 }); K.dot(100 + k, 100 * pmf[k], { color: 'green', r: 6 });
    read = `This time **${100 + k}** gold coins are seen: 100 certain ones and ${k} from the mixed boxes. Pick one of the golds: the chance that its partner is gold is 100/${100 + k} = **${pc(100 / (100 + k))}**.\n${g.value === 1 ? 'With g = 1 every mixed box shows its gold. There are always 200, and the chance is exactly 1/2.' : g.value === 0 ? 'With g = 0 no mixed box shows its gold.' : `One expects ${Math.round(100 + 100 * g.value)}, which is fewer than 200, so the chance is above 1/2.${g.value === 0.5 ? ' That is Bertrand’s argument.' : ''}`}`;
  };
  const people = () => {
    const f = word.value === 'faces', D = CARD_ANSWERS[word.value], O = CARD_ANSWERS[f ? 'hidden' : 'faces']; legend([['red', 'red face'], ['muted', 'answers to the other wording'], ['blue', 'answers to this wording'], ['green', 'answer from counting faces: 2/3'], !f && ['ink', 'answered 1/2 in the study of 1982']]);
    [['red', 'red', 'R1', 'R2'], ['red', 'white', 'R3', 'W1'], ['white', 'white', 'W2', 'W3']].forEach(([a, b, s, t], i) => { const y = 4.5 - 1.75 * i; [[a, s, 1.35], [b, t, 3.05]].forEach(([c, l, x]) => { W.rect(x, y, x + 1.35, y + 1.35, { fill: c === 'red' ? 'red' : 'panel', fillAlpha: c === 'red' ? 0.75 : 1, color: 'ink', width: 1.5, radius: 5 }); if (f) W.text(l, x + 0.68, y + 0.68, { size: 17, weight: 700, color: 'ink', align: 'center', baseline: 'middle' }); }); W.text(`card ${i + 1}`, 0.15, y + 0.68, { size: 13, color: 'muted', baseline: 'middle' }); W.text(['red', 'white', 'out'][i], 5.2, y + 0.68, { size: 13, color: 'ink', align: 'center', baseline: 'middle' }); });
    W.text('front', 2.02, 6.12, { size: 13, color: 'muted', align: 'center', baseline: 'middle' }); W.text('other side', 5.2, 6.12, { size: 13, color: 'muted', align: 'center', baseline: 'middle' }); W.text('back', 3.72, 6.12, { size: 13, color: 'muted', align: 'center', baseline: 'middle' });
    P.vband(2.55, 3.45, { color: 'green', alpha: 0.14 }); CARD_ANSWERS.answers.forEach((t, i) => { P.rect(i + 0.6, 0, i + 1.05, D.share[i], { fill: 'blue', fillAlpha: 0.75, stroke: false }); P.rect(i + 1.08, 0, i + 1.4, O.share[i], { fill: 'muted', fillAlpha: 0.3, stroke: false }); P.text(`${D.share[i]}%`, i + 0.83, D.share[i], { dy: !f && i === 1 ? 16 : -8, size: 13, weight: 700, color: 'ink', align: 'center' }); }); if (!f) { P.line(1.55, 66, 2.45, 66, { color: 'ink', width: 2.5 }); P.text('66%, 1982', 2, 66, { dy: -8, size: 12, color: 'ink', align: 'center' }); }
    read = `A card is laid on the table and shows red. ${f ? 'Asked whether it is one of the faces R1 and R2' : 'Asked whether the hidden side is red too'}, ${many(D.n, 'student')} answered: **${D.share[1]}%** said 1/2 and **${D.share[2]}%** said 2/3.\n${f ? 'The faces R1, R2 and R3 are equally likely to lie on top. More people found 2/3, but more also said 1/3, two faces of six.' : 'One card is out, two are left, so 1/2: that is the tempting count. It counts cards, but red faces are the equal cases.'}`;
  };
  v.render(() => { const m = mode.value; vis([g], m !== 'people'); vis([one, lot, zero], m === 'draw'); vis([again], m === 'three'); vis([word], m === 'people'); [A, S].forEach((x) => show(x, m === 'draw')); [F, K].forEach((x) => show(x, m === 'three')); [W, P].forEach((x) => show(x, m === 'people')); if (m === 'draw') draw(); else if (m === 'three') three(); else people(); });
  v.readout(() => read);
}
