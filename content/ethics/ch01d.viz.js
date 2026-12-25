// Visualizations for ETHICS 1.12 and 1.13. Models: ch01d.model.shared.js. All people, villages and lists are invented.
import * as M from './ch01d.model.shared.js';

const panel = (v, title, o = {}) => v.stage({ title, axes: 'box', gutter: true, grid: false, height: 310, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const sheet = (v, title, o = {}) => v.stage({ title, axes: false, height: 310, minWidth: 285, x: [0, 1], y: [0, 1], ...o });
const show = (stage, on) => { stage.el.style.display = on ? '' : 'none'; };
const vis = (controls, on) => controls.forEach((c) => { (c.el ?? c).hidden = !on; });
const legends = (v) => { let shown; return (rows) => { const list = rows.filter(Boolean), key = JSON.stringify(list); if (key !== shown) { shown = key; v.legend(list); } }; };
const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const fixed = (x, d = 1) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
/** Per cent with one decimal; never a false 0 or 100. */
const pct = (p) => (p > 0 && p < 0.0005 ? 'under 0.1%' : p < 1 && p > 0.9995 ? 'over 99.9%' : `${fixed(100 * p, 1)}%`);
const comma = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const plural = (n, one, many = `${one}s`) => `${comma(n)} ${n === 1 ? one : many}`;
/** Wrapped text from (x, y) in data units, at most `wide` data units broad. Returns the pixel row below the last line. */
function wrap(s, str, x, Y, wide, st = {}) {
  const size = st.size ?? 13, step = size * 1.38, room = s.X(x + wide) - s.X(x); let line = '', y = Y;
  s.ctx.save(); s.ctx.font = `${st.weight ?? 400} ${size}px Inter, system-ui, sans-serif`;
  const rows = []; for (const w of str.split(' ')) { const next = line ? `${line} ${w}` : w; if (line && s.ctx.measureText(next).width > room) { rows.push(line); line = w; } else line = next; } rows.push(line); s.ctx.restore();
  for (const r of rows) { s.textPx(r, s.X(x), y, { ...st, size, baseline: 'middle', align: 'left' }); y += step; }
  return y;
}

/* ── 1.12 ── */
const HELD = { cliff: '“That cliff is dangerous”', kin: '“I ought to help my kin”', favour: '“I ought to return favours”' };
const WORLD = { cliff: ['the cliff is dangerous', 'the cliff is safe'], kin: ['suppose there is such a duty', 'suppose there is none'], favour: ['suppose there is such a duty', 'suppose there is none'] };
const GENS = 500, ORDER = (() => { const a = seq(100, (i) => i); let k = 7; for (let i = 99; i > 0; i--) { k = (k * 1103515245 + 12345) % 2147483648; const j = k % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; })();

const PLACES = {
  against: { who: 'Sharon Street (2006), antirealism', says: 'Value depends on our own valuing attitudes. Selection came first and helped to shape them. So it is no surprise that what we value and what paid overlap.', ask: 'How can a whole people be wrong, if their attitudes agree with each other?', reply: 'Street: a judgement can be mistaken if it would not survive reflective equilibrium (1.13) with the person’s other judgements.' },
  open: { who: 'Richard Joyce (2006)', says: 'The origin of our moral concepts and beliefs can be told without any moral truth. So we should hold back: no claim to moral knowledge, and no denial either.', ask: 'Is that story complete? If we grasped some truths by reasoning, it leaves them out.', reply: 'The question comes from William FitzPatrick. Whether the story is complete is just what the two sides dispute.' },
  less: { who: 'William FitzPatrick (2014 and later), realism', says: 'Some moral beliefs may come from our own thinking about reasons, as in mathematics. If there are enough of them, the argument does not go through.', ask: 'Street: reflection tests values only by other values. If all were shaped, are the tools not as suspect as the material?', reply: 'FitzPatrick: that they were all shaped is the very premise in dispute.' },
  none: { who: 'The first horn of the dilemma', says: 'The truths are there, and selection pushed our judgements with no regard to them. Only luck could have brought the two together.', ask: 'Why trust the judgements at all? Street: then “many or most of our evaluative judgements are off track”.', reply: 'Realists look for another answer: tracking, a third factor, or less influence.' },
  tracked: { who: 'The second horn: the tracking account', says: 'Ancestors who grasped the truths about value did better, as those did who saw the cliff.', ask: 'What does truth add? The judgements may have paid simply by the acts they led to, true or not. Street calls this the adaptive link account and the better science.', reply: 'A realist may answer by a third factor, or by denying that all judgements were shaped so strongly.' },
  third: { who: 'Erik Wielenberg (2010); David Enoch (2011)', says: 'No contact with the truths is needed. Something else ties the two together. In Enoch’s version survival is itself good, so what paid and what is good tend to agree.', ask: 'How do we know that survival is good, if not by one of the judgements under suspicion?', reply: 'Realists: the debunker, too, starts from a disputed premise.' },
  needs: { who: 'David Copp (2008), naturalist realism', says: 'Moral truths are about the rules that let societies meet their basic needs. Selection for life in groups would then lead us roughly to them.', ask: 'Why believe this theory of morality? Street (2008): it seems right to minds shaped by the same selection.', reply: 'Copp answered again in 2019.' },
};
const QUESTIONS = [
  { ask: '1  Values true whatever anyone feels?', opts: [['yes', ['yes']], ['no', ['no']], ['open', ['we cannot', 'tell']]] },
  { ask: '2  Did selection shape our judgements?', opts: [['greatly', ['greatly,', 'all of them']], ['less', ['less: reflection', 'did a lot']]] },
  { ask: '3  How do judgements and truths meet?', opts: [['none', ['not', 'at all']], ['tracked', ['selection', 'tracked']], ['third', ['a third', 'factor']], ['needs', ['society’s', 'needs']]] },
];

export function evolvedViz(v) {
  const mode = v.select('show', [{ value: 'grow', label: 'grow a belief' }, { value: 'prove', label: 'what does it prove?' }, { value: 'walk', label: 'walk the dilemma' }], 'grow');
  const belief = v.select('belief', [{ value: 'cliff', label: 'the cliff is dangerous' }, { value: 'kin', label: 'help kin' }, { value: 'favour', label: 'return favours' }], 'cliff');
  const gens = v.slider('generations', 0, GENS, 100, { int: true });
  const fall = v.slider('loss of those who do not see a real danger', 0.02, 0.2, 0.1, { step: 0.01, decimals: 2 }), detour = v.slider('loss from a needless detour', 0, 0.1, 0.02, { step: 0.01, decimals: 2 });
  const r = v.select('kin are', [{ value: 0.5, label: 'full siblings, r = 1/2' }, { value: 0.25, label: 'half-siblings, r = 1/4' }, { value: 0.125, label: 'cousins, r = 1/8' }], 0.5);
  const B = v.slider('benefit B of help (cost C = 1)', 1, 10, 3, { step: 0.5, decimals: 1 }), n = v.slider('meetings with the same partner', 1, 60, 10, { int: true }), start = v.slider('holders at the start (%)', 1, 30, 1, { int: true });
  const pay = v.slider('what truth itself pays', 0, 1, 0, { step: 0.05, decimals: 2 }), s = v.slider('strength of selection', 0.01, 0.1, 0.05, { step: 0.01, decimals: 2 });
  const prior = v.slider('your credence before (%)', 1, 99, 50, { int: true }), L1 = v.slider('share who hold it if it is true (%)', 0.1, 99.9, 94.3, { step: 0.1, decimals: 1 }), L0 = v.slider('share who hold it if it is false (%)', 0.1, 99.9, 94.3, { step: 0.1, decimals: 1 });
  const reply = v.select('add a reply', [{ value: 'none', label: 'none' }, { value: 'bridge', label: 'a third factor' }, { value: 'reflect', label: 'a check by reflection' }], 'none');
  const q = v.slider('trust in the link “what pays is good” (%)', 0, 100, 60, { int: true }), h = v.slider('chance that reflection judges rightly (%)', 50, 99, 90, { int: true });
  const run = memo((b, o) => M.villages(b, o, GENS)), settings = () => ({ s: s.value, B: B.value, r: r.value, n: n.value, pay: belief.value === 'cliff' ? 0 : pay.value, fall: fall.value, detour: detour.value, start: belief.value === 'favour' ? start.value / 100 : 0.01 });
  const both = () => { const o = settings(); return run(`${belief.value}|${JSON.stringify(o)}`, belief.value, o); };
  const copy = v.button('Copy the shares from the villages', () => { const g = Math.round(gens.value), [a, b] = both(), put = (p) => Math.min(99.9, Math.max(0.1, Math.round(1000 * p) / 10)); L1.set(put(a[g])); L0.set(put(b[g])); });
  const qs = [v.select('values true whatever anyone feels?', [{ value: 'yes', label: 'yes' }, { value: 'no', label: 'no' }, { value: 'open', label: 'we cannot tell' }], 'yes'), v.select('shaped by selection?', [{ value: 'greatly', label: 'greatly, all of them' }, { value: 'less', label: 'less: reflection did a lot' }], 'greatly'), v.select('judgements and truths meet', [{ value: 'none', label: 'not at all' }, { value: 'tracked', label: 'selection tracked them' }, { value: 'third', label: 'by a third factor' }, { value: 'needs', label: 'in society’s needs' }], 'none')];
  const place = () => (qs[0].value === 'no' ? 'against' : qs[0].value === 'open' ? 'open' : qs[1].value === 'less' ? 'less' : qs[2].value);
  const see = v.button('Show this position in the model', () => {
    const p = place(), blind = () => { mode.value = 'prove'; prior.set(50); L1.set(94.3); L0.set(94.3); };
    if (p === 'tracked') { mode.value = 'grow'; belief.value = 'kin'; r.value = 0.5; B.set(3); s.set(0.05); pay.set(0.5); gens.set(300); } else { blind(); reply.value = p === 'third' || p === 'needs' ? 'bridge' : p === 'less' ? 'reflect' : 'none'; q.set(60); h.set(90); }
  });
  const V = sheet(v, 'Two invented villages, 100 people each', { x: [0, 22], y: [0, 12.6], height: 300, minWidth: 285, weight: 1.15 }), P = panel(v, 'Share who hold the belief', { x: [0, GENS], y: [0, 104], height: 300, xticks: [0, 100, 200, 300, 400, 500], yticks: [0, 25, 50, 75, 100], xlabel: 'generations', ylabel: '% of the village' });
  const S = panel(v, 'All the ways it could be', { xticks: [], yticks: [[0, '0'], [0.5, '50'], [1, '100']], xlabel: 'width: your credence before', ylabel: '% who hold the belief', height: 310 }), C = panel(v, 'Your credence that the claim is true', { x: [0, 100], y: [0, 3.2], yticks: [], xticks: [0, 25, 50, 75, 100], xlabel: '%', height: 310 });
  const T = sheet(v, 'Three questions', { height: 410, x: [-0.025, 1.025] }), W = sheet(v, 'Where this puts you', { height: 410, x: [-0.025, 1.025] });
  const legend = legends(v), YES = 'blue', NO = 'orange'; let read = '';

  const grow = () => {
    const b = belief.value, o = settings(), [t, f] = both(), g = Math.round(gens.value), now = [t[g], f[g]], small = V.width < 420;
    now.forEach((p, k) => { const x0 = k ? 11.6 : 0.4, on = Math.round(100 * p), hue = k ? NO : YES; ORDER.forEach((c, i) => { const x = x0 + 0.5 + (c % 10), y = 0.7 + Math.floor(c / 10); if (i < on) V.dot(x, y, { color: hue, r: small ? 5 : 7 }); else V.dot(x, y, { color: 'muted', r: small ? 3.6 : 5, hollow: true, alpha: 0.6 }); });
      V.text(small ? { cliff: ['dangerous', 'safe'], kin: ['a duty', 'no duty'], favour: ['a duty', 'no duty'] }[b][k] : WORLD[b][k], x0, 11.9, { size: 13, color: hue, weight: 600, baseline: 'middle' }); V.text(pct(p), x0 + 10, 10.8, { size: 13, align: 'right', baseline: 'middle', color: 'ink' }); });
    P.path(t.map((p, i) => [i, 100 * p]), { color: YES, width: 3.4 }); P.path(f.map((p, i) => [i, 100 * p]), { color: NO, width: 2.6, dash: [7, 6] }); P.vline(g, { color: 'gold', width: 2 }); P.dot(g, 100 * now[0], { color: YES, r: 6 }); P.dot(g, 100 * now[1], { color: NO, r: 4 });
    legend([[YES, b === 'cliff' ? 'where the cliff is dangerous' : 'where the duty is supposed to exist'], [NO, b === 'cliff' ? 'where the cliff is safe' : 'where it is supposed not to', { dash: true }], now.some((p) => Math.round(100 * p) < 100) && ['muted', 'villager without the belief', { dot: true }], ['gold', 'generation shown']]);
    const alike = b !== 'cliff' && o.pay === 0, shown = pct(now[0]) === pct(now[1]);
    const first = `${plural(g, 'generation')}: ${HELD[b]} is held by ${alike ? `**${pct(now[0])}** in both villages` : `**${pct(now[0])}** where it is true, **${pct(now[1])}** where it is false`}.`;
    let why = '';
    if (b === 'cliff') why = o.detour === 0 ? 'Without a cost for the needless detour, nothing removes the false belief.' : 'Truth enters the payoff: the belief pays where the danger is real, and costs where it is not.';
    else if (b === 'kin') { const x = o.r * o.B; why = `$rB=${fixed(x, 2)}$ ${x > 1 ? 'is more than' : x < 1 ? 'is less than' : 'equals'} $C=1$, so ${x > 1 ? 'help to these kin pays' : x < 1 ? 'help to these kin does not pay' : 'help to these kin neither pays nor costs'}.`; }
    else { const w = M.favourThreshold(o.n, o.B); why = w === null ? 'With so few meetings, or so small a benefit, returning favours never pays by itself.' : `By itself it pays only when more than ${pct(w)} hold it.`; }
    if (b !== 'cliff') why += alike ? ' Whether the duty exists enters no payoff: we left it out, and that is the point in dispute.' : shown ? ' Truth pays too, but at one decimal the villages do not differ here.' : ' Truth pays too, so the villages part.';
    read = `${first}\n${why}`;
  };
  const prove = () => {
    const p = prior.value / 100, a = L1.value / 100, b = L0.value / 100, post = M.holdsSo(p, a, b), kind = reply.value, end = kind === 'bridge' ? M.bridge(post, q.value / 100) : kind === 'reflect' ? M.reflect(post, h.value / 100) : post;
    S.rect(0, 0, p, 1, { fill: YES, fillAlpha: 0.1, color: YES, width: 1 }); S.rect(p, 0, 1, 1, { fill: NO, fillAlpha: 0.1, color: NO, width: 1 }); S.rect(0, 0, p, a, { fill: YES, fillAlpha: 0.65, stroke: false }); S.rect(p, 0, 1, b, { fill: NO, fillAlpha: 0.65, stroke: false });
    if (p >= 0.2) S.text('true', p / 2, 0.06, { align: 'center', baseline: 'middle', size: 13 }); if (p <= 0.8) S.text('false', (1 + p) / 2, 0.06, { align: 'center', baseline: 'middle', size: 13 });
    C.setView([0, 100], [kind === 'none' ? 1.05 : 0, 3.2]); const rows = [['before', p], ['told that people hold it', post]]; if (kind !== 'none') rows.push([kind === 'bridge' ? 'with the third factor' : 'after the check', end]);
    rows.forEach(([name, x], i) => { const y = 2.55 - i; C.rect(0, y - 0.2, 100 * x, y + 0.2, { fill: YES, fillAlpha: 0.65, stroke: false }); C.rect(100 * x, y - 0.2, 100, y + 0.2, { fill: NO, fillAlpha: 0.3, stroke: false }); C.text(`${name}: ${pct(x)}`, 1, y + 0.38, { size: 13, baseline: 'middle' }); });
    legend([[YES, 'the claim is true; dark: and people hold the belief', { area: true }], [NO, 'the claim is false; dark: and people hold the belief', { area: true }]]);
    const same = L1.value === L0.value, first = same ? 'The belief is held as often if false as if true. If you know nothing else, it is **no evidence**: your credence stays. It is not shown to be false.' : `The belief is held ${a > b ? 'more' : 'less'} often if it is true, so meeting it ${a > b ? 'raises' : 'lowers'} your credence ${pct(p) === pct(post) ? `a little, by less than 0.1 points: **${pct(post)}**` : `from ${pct(p)} to **${pct(post)}**`}.`;
    read = `${first}\n${kind === 'none' ? 'Now add a reply.' : kind === 'bridge' ? (q.value === 0 ? 'A link that you do not trust adds nothing.' : `The third factor lifts it to **${pct(end)}**. Debunkers ask where the trust in the link comes from, if not from an evolved judgement.`) : h.value === 50 ? 'A check that is right half the time changes nothing: Street’s “equally contaminated” tools.' : `Passing the check gives **${pct(end)}**. How good the check is, and whether it is independent, is the dispute.`}`;
  };
  const boxes = [];
  const walk = () => {
    const at = place(), used = [true, qs[0].value === 'yes', qs[0].value === 'yes' && qs[1].value === 'greatly'], tops = [0.985, 0.66, 0.335]; boxes.length = 0; let from = null;
    QUESTIONS.forEach((Q, k) => { const y1 = tops[k] - 0.085, y0 = y1 - 0.15, m = Q.opts.length, w = (1 - 0.02 * (m - 1)) / m; let next = null;
      if (from !== null && used[k]) T.arrow(from, tops[k - 1] - 0.235, from, tops[k] - 0.0, { color: 'gold', width: 2.5, head: 7 });
      T.text(Q.ask, 0, tops[k] - 0.04, { size: T.width < 420 ? 12 : 14.5, baseline: 'middle', weight: 600, alpha: used[k] ? 1 : 0.45, plate: false });
      Q.opts.forEach(([key, label], i) => { const x0 = i * (w + 0.02), on = used[k] && qs[k].value === key; boxes.push([k, key, x0, y0, x0 + w, y1]); T.rect(x0, y0, x0 + w, y1, { fill: on ? 'gold' : 'muted', fillAlpha: on ? 0.32 : used[k] ? 0.1 : 0.04, color: on ? 'gold' : 'muted', width: on ? 2.5 : 1, alpha: used[k] ? 1 : 0.4, radius: 7 });
        label.forEach((l, j) => T.text(l, x0 + w / 2, (y0 + y1) / 2, { align: 'center', baseline: 'middle', size: T.width < 420 && m === 4 ? 12 : 13, dy: 15 * (j - (label.length - 1) / 2), alpha: used[k] ? 1 : 0.45, halo: false })); if (on) next = x0 + w / 2; });
      from = next; });
    const X = PLACES[at]; const tiny = W.width < 420, fs = tiny ? 12.5 : 15; let Y = W.Y(0.965); Y = wrap(W, X.who, 0, Y, 1, { size: tiny ? 13 : 17, weight: 700 }) + (tiny ? 3 : 10);
    for (const [head, str, color] of [['Says', X.says, 'teal'], ['Must explain', X.ask, 'red'], ['And then', X.reply, 'purple']]) { W.textPx(head, W.X(0), Y, { size: tiny ? 12 : 14, color, weight: 700, baseline: 'middle', align: 'left' }); Y = wrap(W, str, 0, Y + (tiny ? 16 : 23), 1, { size: fs }) + (tiny ? 2 : 11); }
    legend([['gold', 'your answers', { area: true }], ['teal', 'what the position says'], ['red', 'the question put to it'], ['purple', 'what is answered, or still open']]);
    vis([see], at !== 'against');
    read = `${{ against: 'You deny truths that hold whatever anyone feels. Then questions 2 and 3 pose no dilemma, and the price lies elsewhere. The model asks about truths that hold whatever anyone feels, so it has nothing to show here.', open: 'You suspend judgement on moral truth itself, so questions 2 and 3 are not needed.', less: 'You refuse the first step of the dilemma, so question 3 does not arise in full.', none: 'You stand on the first horn of Street’s dilemma.', tracked: 'You stand on the second horn of Street’s dilemma.', third: 'You look for a link that needs no tracking.', needs: 'You tie moral truth to something that selection could favour.' }[at]} No answer here is marked right.`;
  };
  T.onClick((x, y) => { const b = boxes.find(([, , x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1); if (b) qs[b[0]].value = b[1]; });
  v.render(() => {
    const m = mode.value, g = m === 'grow', b = belief.value, w = m === 'walk';
    vis([belief, gens], g); vis([fall, detour], g && b === 'cliff'); vis([r], g && b === 'kin'); vis([n, start], g && b === 'favour'); vis([B, pay, s], g && b !== 'cliff');
    vis([prior, L1, L0, reply, copy], m === 'prove'); vis([q], m === 'prove' && reply.value === 'bridge'); vis([h], m === 'prove' && reply.value === 'reflect');
    vis([qs[0]], w); vis([qs[1]], w && qs[0].value === 'yes'); vis([qs[2]], w && qs[0].value === 'yes' && qs[1].value === 'greatly'); vis([see], w);
    [V, P].forEach((x) => show(x, g)); [S, C].forEach((x) => show(x, m === 'prove')); [T, W].forEach((x) => show(x, w)); ({ grow, prove, walk })[m]();
  });
  v.readout(() => read);
}

/* ── 1.13 ── */
const RULES = [['more good', ['', 'act only for', 'or do nothing']], ['no using', ['', 'never use', 'or to save life']], ['keep word', ['', 'never break it', 'or to save life']]];
const LISTS = [[1, 0, 1, 0, 0, 1, 0, 1], [1, 1, 1, 0, 0, 1, 0, 1], [0, 0, 0, 0, 0, 1, 0, 1]];
const ACTS = ['deceive', 'break my word', 'use as a tool', 'ignore a plea'], TO_OUTSIDERS = ['deceive outsiders', 'break a promise to outsiders', 'use outsiders as a tool', 'ignore a plea of outsiders'];
const ENDS = Object.fromEntries(['strict', 'amended'].map((k) => [k, M.lists(k).map((l) => M.toBits(l.list))])), BYLIST = M.SETS.amended.map((s) => ({ set: s, list: M.verdicts(s) }));

export function equilibriumViz(v) {
  const mode = v.select('show', [{ value: 'fit', label: 'make them fit' }, { value: 'two', label: 'two people' }, { value: 'wide', label: 'look wider' }], 'fit');
  let first = 0; v.shareState('first list', { get: () => ({ first }), validate: (d) => Number.isInteger(d?.first) && d.first >= 0 && d.first < LISTS.length, set: (d) => { first = d.first; } });
  const wording = [['act only for more good', 'more good, or do nothing'], ['never use a person', 'unless it saves a life'], ['never break your word or lie', 'unless it saves a life']];
  const rule = ['more good', 'no using', 'keep word'].map((name, i) => v.select(name, [{ value: 0, label: 'not held' }, { value: 1, label: wording[i][0] }, { value: 2, label: wording[i][1] }], 1));
  const may = M.CASES.map((c, i) => v.toggle(`may ${c.name}`, !!LISTS[0][i]));
  const load = (k) => { first = k; LISTS[k].forEach((x, i) => may[i].set(!!x)); rule.forEach((s) => { s.value = 1; }); };
  const again = v.button('Start again', () => load(first)), next = v.button('Another first list', () => load((first + 1) % LISTS.length));
  const offer = v.select('principles', [{ value: 'strict', label: 'three, unamended' }, { value: 'amended', label: 'amendments allowed' }], 'strict');
  const steps = [v.slider('person 1: first list', 1, 256, M.stepFor(M.toBits(LISTS[0])) + 1, { int: true }), v.slider('person 2: first list', 1, 256, M.stepFor(M.toBits([1, 1, 1, 0, 1, 1, 1, 0])) + 1, { int: true })];
  const weight = v.slider('weight of the other’s judgements', 0, 4, 0, { int: true, fmt: (x) => ['0', '1/4', '1/2', '3/4', '1'][Math.round(x)] }), tie = v.select('if several ends are equally near', [{ value: 'near', label: 'take the pair that agrees most' }, { value: 'far', label: 'take the pair that agrees least' }], 'near'), who = v.select('a press on the board moves', [{ value: 0, label: 'person 1' }, { value: 1, label: 'person 2' }], 0);
  const scope = v.select('these duties are owed', [{ value: 'own', label: 'to my own group' }, { value: 'all', label: 'to everyone' }], 'own'), out = TO_OUTSIDERS.map((a) => v.toggle(`may ${a}`, true));
  const swap = v.toggle('accept: “I would refuse this rule if I were the outsider”', false), origin = v.toggle('accept: “I was taught the difference before I knew any of them”', false);
  const G = sheet(v, 'Judgements and principles', { x: [-0.2, 10.15], y: [0, 8.7], height: 350, weight: 1.25 }), D = panel(v, 'All 26 sets of principles', { x: [-0.6, 8.6], y: [0, 14.6], yticks: [], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], xlabel: 'your judgements it contradicts', height: 350 });
  const K = sheet(v, 'All 256 first lists', { x: [-0.2, 16.2], y: [-0.2, 16.2], height: 330 }), Q = sheet(v, 'First lists and ends', { x: [-0.2, 10], y: [0, 9.3], height: 330 }), H = panel(v, 'All 65,536 pairs of people', { x: [-0.6, 8.6], y: [0, 66], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], xlabel: 'cases on which the two differ', ylabel: '% of pairs', height: 210, full: true });
  const Z = sheet(v, 'Two groups, one rule', { x: [-0.2, 10.15], y: [0, 8.7], height: 330, weight: 1.25 }), E = panel(v, 'How well each rule fits', { x: [-0.6, 4.6], y: [-0.7, 5.7], xticks: [0, 1, 2, 3, 4], yticks: [0, 1, 2, 3, 4, 5], xlabel: 'judgements on outsiders changed', ylabel: 'red marks that count', height: 330 });
  const legend = legends(v), pairs = memo(M.allPairs); let read = '';
  const badge = (s, x, y, yes, hue, o = {}) => { s.rect(x, y - 0.36, x + 1.25, y + 0.36, { fill: hue, fillAlpha: yes ? 0.5 : 0.1, color: hue, width: 1.5, radius: 6, ...o }); s.text(yes ? 'may' : 'no', x + 0.625, y, { size: 12, align: 'center', baseline: 'middle', halo: false }); };
  const rowY = (k) => 7.6 - 0.98 * k, ruleY = [7.2, 5.2, 3.2, 1.05];

  const fit = () => {
    const J = may.map((t) => (t.value ? 1 : 0)), set = rule.map((s) => s.value), any = set.some(Boolean), red = M.clashes(J, set), start = LISTS[first], changed = M.misses(J, start);
    M.CASES.forEach((c, k) => [0, 1, 2].forEach((i) => { if (set[i] && !M.PERMITS[i][set[i]](c) && !J[k]) G.line(5, rowY(k), 6.75, ruleY[i], { color: 'teal', width: 1.3, alpha: 0.55 }); }));
    red.forEach(([k, i]) => G.line(5, rowY(k), 6.75, ruleY[i], { color: 'red', width: 2.8, dash: i === 3 ? [6, 5] : false }));
    M.CASES.forEach((c, k) => { G.text(c.name, 0, rowY(k), { size: G.width < 420 ? 12 : 13.5, baseline: 'middle' }); badge(G, 3.75, rowY(k), J[k], 'blue'); if (J[k] !== start[k]) G.dot(3.8, rowY(k) + 0.34, { color: 'gold', r: 4.5 }); });
    RULES.forEach(([name, words], i) => { const y = ruleY[i], on = set[i]; G.rect(6.75, y - 0.72, 10, y + 0.72, { fill: on ? 'purple' : 'muted', fillAlpha: on ? 0.16 : 0.04, color: on ? 'purple' : 'muted', width: on === 2 ? 2.8 : 1.4, alpha: on ? 1 : 0.5, radius: 8 }); G.text(name, 8.375, y, { dy: -8, size: 13, weight: 600, align: 'center', baseline: 'middle', halo: false, alpha: on ? 1 : 0.55 }); G.text(on ? (on === 2 ? words[2] : 'strict') : 'not held', 8.375, y, { dy: 9, size: 12, align: 'center', baseline: 'middle', halo: false, color: 'muted' }); });
    const loose = red.filter(([, i]) => i === 3).length; if (loose) { G.text('no principle', 8.375, ruleY[3], { dy: -8, size: 12.5, align: 'center', baseline: 'middle', color: 'red' }); G.text('forbids it', 8.375, ruleY[3], { dy: 9, size: 12.5, align: 'center', baseline: 'middle', color: 'red' }); }
    const far = BYLIST.map((x) => M.misses(x.list, J)), low = Math.min(...far), heap = new Array(9).fill(0), key = set.join(''); BYLIST.forEach((x, i) => { const mine = x.set.join('') === key, y = 0.75 + heap[far[i]]++; D.dot(far[i], y, { color: mine ? 'gold' : far[i] === 0 ? 'teal' : 'muted', r: mine ? 8 : 5.5, alpha: mine || far[i] === 0 ? 1 : 0.6 }); });
    const other = red.some(([, i]) => i < 3), fits0 = far.some((d, i) => d === 0 && BYLIST[i].set.join('') !== key);
    legend([['blue', 'your judgement: may, or no', { area: true }], other && ['red', 'conflict: a principle forbids what you allow'], loose && ['red', 'conflict: you forbid it, no principle does', { dash: true }], any && J.some((x, k) => !x && [0, 1, 2].some((i) => set[i] && !M.PERMITS[i][set[i]](M.CASES[k]))) && ['teal', 'support: a principle forbids what you forbid'], ['purple', 'principle held; thick: amended', { area: true }], changed > 0 && ['gold', 'gold dot: judgement changed since the start', { dot: true }], any && ['gold', 'plot: your set of principles', { dot: true }], fits0 && ['teal', 'plot: another set that fits', { dot: true }], ['muted', 'plot: other sets', { dot: true }]].filter((x) => x && (x[1] !== 'principle held; thick: amended' || any)));
    const near = new Set(BYLIST.filter((_, i) => far[i] === low).map((x) => x.list.join(''))).size, here = any ? M.misses(M.verdicts(set), J) : 9;
    read = `${!any ? 'No principle is held, so there is nothing to fit.' : red.length ? `**${plural(red.length, 'red mark')}** on ${plural(here, 'case')}.` : '**No red mark.** Judgements and principles fit. That shows order, not truth.'} Changed so far: ${changed} of 8 judgements; amended: ${set.filter((x) => x === 2).length} of 3 principles.\n${low === 0 ? (here === 0 ? 'Now switch one judgement, or try another first list.' : 'Another set of principles would fit these judgements as they stand.') : `No set here fits these judgements: the nearest ${near === 1 ? 'verdict list misses' : `${near} verdict lists, equally near, miss`} ${low}. A judgement must go, or a new principle must come.`}`;
  };
  const PERSON = ['blue', 'orange'];
  const two = () => {
    const ends = ENDS[offer.value], at = steps.map((s) => M.walk(Math.round(s.value) - 1)), S = at.map((p) => M.startAt(...p)), w = Math.round(weight.value), near = tie.value === 'near', choice = [M.endsOf(S[0], ends, S[1], w), M.endsOf(S[1], ends, S[0], w)], [e1, e2, d] = M.pairOf(...choice, near), one = e1 === e2;
    // Colours follow the same rule as the ends: each person’s half counts the other person’s list with weight w.
    let mixed = false, others = false, only = [false, false]; for (let c = 0; c < 16; c++) for (let y = 0; y < 16; y++) { const s = M.startAt(c, y), a = M.endsOf(s, ends, S[1], w).includes(e1), b = M.endsOf(s, ends, S[0], w).includes(e2), x0 = c + 0.06, x1 = c + 0.94, y0 = y + 0.06, y1 = y + 0.94;
      if (!a && !b) others = true; if (one && a !== b) only[a ? 0 : 1] = true; if (one && a && b) K.rect(x0, y0, x1, y1, { fill: 'purple', fillAlpha: 0.5, stroke: false }); else if (a && b) { mixed = true; K.poly([[x0, y0], [x0, y1], [x1, y1]], { fill: 'blue', fillAlpha: 0.5, stroke: false }); K.poly([[x0, y0], [x1, y0], [x1, y1]], { fill: 'orange', fillAlpha: 0.5, stroke: false }); } else K.rect(x0, y0, x1, y1, { fill: a ? 'blue' : b ? 'orange' : 'muted', fillAlpha: a || b ? 0.5 : 0.13, stroke: false }); }
    [e1, e2].forEach((e, i) => { if (i && one) return; const p = M.walk(M.stepFor(e)); K.rect(p[0], p[1], p[0] + 1, p[1] + 1, { color: one ? 'purple' : PERSON[i], width: 3.5, fill: false }); });
    const together = S[0] === S[1]; at.forEach((p, i) => { const dx = together ? (i ? 0.2 : -0.2) : 0; K.dot(p[0] + 0.5 + dx, p[1] + 0.5, { color: PERSON[i], r: 9 }); K.text(String(i + 1), p[0] + 0.5 + dx, p[1] + 0.5, { size: 12, weight: 700, align: 'center', baseline: 'middle', color: 'panel', halo: false }); });
    const F = [S[0], e1, e2, S[1]].map(M.fromBits), X = [3.75, 5.35, 6.95, 8.55]; ['1 first', 'end', 'end', '2 first'].forEach((t, i) => Q.text(t, X[i] + 0.625, 8.75, { size: 12, align: 'center', baseline: 'middle', color: PERSON[i > 1 ? 1 : 0], weight: 600 }));
    M.CASES.forEach((c, k) => { const y = 7.8 - 0.98 * k; if (F[1][k] !== F[2][k]) Q.rect(5.2, y - 0.46, 8.35, y + 0.46, { fill: 'red', fillAlpha: 0.22, stroke: false }); Q.text(c.name, 0, y, { size: Q.width < 420 ? 12 : 13.5, baseline: 'middle' }); F.forEach((f, i) => badge(Q, X[i], y, f[k], PERSON[i > 1 ? 1 : 0])); if (F[0][k] !== F[1][k]) Q.dot(5.17, y, { color: 'gold', r: 4.5 }); if (F[2][k] !== F[3][k]) Q.dot(8.37, y, { color: 'gold', r: 4.5 }); });
    const z = pairs(`${offer.value}|${w}|${near}`, ends, w, near), top = Math.max(...z.after, ...z.before) / 655.36; H.setView([-0.6, 8.6], [0, Math.max(35, 1.08 * top)]); z.before.forEach((n, i) => H.rect(i - 0.36, 0, i - 0.02, n / 655.36, { fill: 'muted', fillAlpha: 0.55, stroke: false })); z.after.forEach((n, i) => H.rect(i + 0.02, 0, i + 0.36, n / 655.36, { fill: 'green', fillAlpha: 0.7, stroke: false }));
    const moved = F[0].some((x, k) => x !== F[1][k]) || F[3].some((x, k) => x !== F[2][k]);
    const there = (i) => (w ? `can end there, given person ${i}’s list` : 'can end there alone');
    legend([one ? ['purple', `common end (frame), and lists that ${w ? 'can end there for either person, given the other’s list' : there(0)}`, { area: true }] : ['blue', `person 1: list, end (frame), and lists that ${there(2)}`, { area: true }], one && ['blue', `person 1${only[0] ? '; squares: only person 1 can end at the frame from there' : ''}`, only[0] ? { area: true } : { dot: true }], one ? ['orange', `person 2${only[1] ? '; squares: only person 2 can end at the frame from there' : ''}`, only[1] ? { area: true } : { dot: true }] : ['orange', `person 2: the same${w ? ', given person 1’s list' : ''}${mixed ? '; split square: can end at either' : ''}`, { area: true }], moved && ['gold', 'judgement given up', { dot: true }], d > 0 && ['red', 'the two ends differ', { area: true }], ['muted', `${others ? 'board: other lists; ' : ''}bars: pairs before`, { area: true }], ['green', 'bars: pairs after', { area: true }]]);
    const ties = choice.map((c) => c.length), before = M.apart(S[0], S[1]);
    read = `At first the two differ on **${before}** of 8 cases, at the end on **${d}**.${ties[0] * ties[1] > 1 ? ` Equally near ends: ${ties[0]} for person 1, ${ties[1]} for person 2.` : ''}\nOver all pairs: ${fixed(M.average(z.before), 1)} cases on average before, ${fixed(M.average(z.after), 1)} after, with ties settled for the ${near ? 'most' : 'least'} agreement. Only ${ends.length} lists can be an end here.`;
  };
  K.onClick((x, y) => { const c = Math.floor(x), r = Math.floor(y); if (c >= 0 && c < 16 && r >= 0 && r < 16) steps[who.value].set(M.stepOf(c, r) + 1); });
  const wide = () => {
    const J = out.map((t) => (t.value ? 1 : 0)), all = scope.value === 'all', R = M.widened(J, all, swap.value, origin.value), k = J.filter((x) => !x).length, y = (i) => 7.0 - 1.45 * i, total = R.counted + R.rule, box = (y0, a, b, hue, on) => { Z.rect(7, y0 - 0.72, 10, y0 + 0.72, { fill: on ? hue : 'muted', fillAlpha: on ? 0.16 : 0.04, color: on ? hue : 'muted', width: 1.6, alpha: on ? 1 : 0.5, radius: 8 }); [a, b].forEach((t, i) => Z.text(t, 8.5, y0, { dy: i ? 8 : -8, size: 12, weight: i ? 400 : 600, align: 'center', baseline: 'middle', halo: false, alpha: on ? 1 : 0.55 })); };
    if (R.rule) Z.line(8.5, 6.2, 8.5, 4.7, { color: 'red', width: 3 });
    R.clash.forEach((c, i) => { if (c) Z.line(6.3, y(i), 7, 6.9, { color: 'red', width: R.weak[i] ? 1.3 : 2.8, alpha: R.weak[i] ? 0.6 : 1, dash: R.weak[i] ? [3, 5] : false }); }); R.weak.forEach((x, i) => { if (x) Z.line(6.3, y(i), 7, 1.35, { color: 'pink', width: 1.6, dash: [5, 5] }); });
    Z.text('own', 4.17, 8.2, { size: 12, align: 'center', color: 'blue', weight: 600, baseline: 'middle' }); Z.text('outsider', 5.67, 8.2, { size: 12, align: 'center', color: 'teal', weight: 600, baseline: 'middle' });
    ACTS.forEach((a, i) => { Z.text(a, 0, y(i), { size: Z.width < 420 ? 12 : 13.5, baseline: 'middle' }); badge(Z, 3.55, y(i), 0, 'blue'); badge(Z, 5.05, y(i), J[i], 'teal', R.weak[i] ? { dash: [3, 3], fillAlpha: 0.15 } : {}); if (!J[i]) Z.dot(4.925, y(i), { color: 'gold', r: 4.5 }); });
    box(6.9, 'duties owed', all ? 'to everyone' : 'to my group', 'purple', true); box(4, 'swap places', swap.value ? 'accepted' : 'not weighed', 'ink', swap.value); box(1.35, 'its origin', origin.value ? 'accepted' : 'not weighed', 'pink', origin.value);
    for (let c = 0; c <= 4; c++) { E.dot(c - 0.11, c + (swap.value ? 1 : 0), { color: 'purple', r: 6 }); E.dot(c + 0.11, origin.value ? 0 : 4 - c, { color: 'ink', r: 6, hollow: true }); } E.dot(all ? k + 0.11 : k - 0.11, total, { color: 'gold', r: 11, hollow: true, width: 3 });
    legend([['blue', 'judgements about my own group', { area: true }], ['teal', 'judgements about outsiders', { area: true }], k > 0 && ['gold', 'dot by a badge: changed since the start', { dot: true }], (R.counted > 0 || R.rule > 0) && ['red', 'conflict that counts'], R.light > 0 && ['red', 'conflict with a judgement no longer trusted: not counted', { dash: true }], R.weak.some(Boolean) && ['pink', 'judgement that lost its weight', { dash: true }], ['purple', 'the rule held; plot: rule for my group', { dot: true }], ['ink', 'plot: rule for everyone', { dot: true }], ['gold', 'plot: where you are (ring)', { dot: true }]]);
    const head = total ? `**${plural(total, 'red mark')}.**` : '**No red mark that counts.**'; let say;
    if (R.rule) say = `You hold a rule that you say you would refuse as an outsider.${R.counted ? ` ${plural(R.counted, 'judgement')} also ${R.counted === 1 ? 'conflicts' : 'conflict'} with it.` : ''} Give up the rule, or take back the refusal: fit alone does not say which.`;
    else if (total) say = all ? `The rule protects outsiders, but ${plural(R.counted, 'judgement')} still ${R.counted === 1 ? 'does' : 'do'} not.` : `The rule leaves outsiders out, but ${plural(k, 'judgement')} now ${k === 1 ? 'protects' : 'protect'} them.`;
    else if (!all) say = origin.value ? 'But the four judgements behind the rule no longer carry weight: nothing you still trust speaks for it.' : 'Everything fits, and outsiders are owed nothing. This is the critics’ point: a prejudice made consistent is still a prejudice.';
    else if (R.light) say = `${plural(R.light, 'judgement')} still ${R.light === 1 ? 'disagrees' : 'disagree'} with the rule, but you no longer trust ${R.light === 1 ? 'it' : 'them'}. Here a wider look has overruled the first judgements.`;
    else if (swap.value) say = 'Everything fits. With “swap places” accepted, only the rule for everyone can reach zero.';
    else say = origin.value ? 'Everything fits, and outsiders are protected. Knowing where the first judgements came from took away their weight, but it does not by itself rule out the rule for my group.' : 'Everything fits, and outsiders are protected. Without a wider look, fit does not choose between this end and the first one.';
    read = `${head} ${say}`;
  };
  v.render(() => {
    const m = mode.value; vis([...rule, ...may, again, next], m === 'fit'); vis([offer, ...steps, weight, tie, who], m === 'two'); vis([scope, ...out, swap, origin], m === 'wide');
    [G, D].forEach((s) => show(s, m === 'fit')); [K, Q, H].forEach((s) => show(s, m === 'two')); [Z, E].forEach((s) => show(s, m === 'wide')); ({ fit, two, wide })[m]();
  });
  G.onClick((x, y) => { if (x < 5.2) { const k = M.CASES.findIndex((_, i) => Math.abs(rowY(i) - y) < 0.49); if (k >= 0) may[k].set(!may[k].value); } else if (x > 6.7) { const i = [0, 1, 2].find((j) => Math.abs(ruleY[j] - y) < 0.8); if (i !== undefined) rule[i].value = (rule[i].value + 1) % 3; } });
  v.readout(() => read);
}
