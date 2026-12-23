/* PSYCH 8: one trial runner for the experiments that readers do on themselves.

   const run = trialRunner(v, stage, config);   // call it BEFORE v.render or v.animate, once per task
   v.render(() => { const now = run.now ?? run.preview; draw(stage, now); ... });

   It adds under the stage: answer buttons, Start / Pause / Stop, a progress bar, a status line, the rules, and the
   sentence that nothing is stored. It draws nothing on the canvas; you draw what `now` says, in the same frame.
   No session starts by itself, and none starts under window.__vizStill. Never write DOM code in your view.

   run.now      null when no session is on, else { name, phase, trial, t, clock, answers, practice, starter, result }
                name    'ready' (before the first trial and after a pause), a name from your phases, 'feedback', 'gap', 'paused'
                phase   your own phase object (put letters, colours, places in it);  t  ms since this phase was first drawn
                clock   ms since the trial began;  answers  replies so far;  starter  true for the unscored trial of a chain
                result  the finished record, in 'feedback' and 'gap' only
   run.preview  the same shape for one example trial, { example: true }: draw it while run.now is null and call it an example
   run.records  every trial of the reader's session (format below), only in memory
   run.summary  summarise(run.records, rules), kept until a trial is added
   run.simulate(settings?, seed?)   { records, summary, memo } of config.observer in the same task and format, kept per setting:
                                    const data = who.value === 'you' ? run : run.simulate();
   run.memo(key, f)   f() again only when the records change: wrap every bootstrap in it (about 20 ms each),
                      because the view redraws at every frame of a session, and slow frames spoil the timing
   run.state 'idle' | 'running' | 'paused' | 'done' | 'stopped';  run.settings  as frozen at the start (null before);
   run.stale  true if the controls have moved since;  run.screen { hz, slow };  run.start() .pause() .resume() .stop() .clear()

   CONFIG (functions get plain data; `set` is the frozen settings; keep them pure, so that play() can test them)
   plan(r, set)       the scored trials in order: plain objects. `answer` = right value, null = "do not answer", missing = no
                      right value. `block` groups trials: a rest and brief() come between blocks. Use cross(), ordered(), abba().
   phases(trial, r, set, { calm })   [{ name, ms, ... }]. Flags of a phase:
        go: true      the reaction time counts from the first frame of this phase (default: the last phase); answers count
                      from here to the end of the list, so the deadline is the sum of ms from go on; ms: Infinity = no deadline
        loose: true   this phase may be a frame too long without the trial being called late (use it for random waits)
        big: true     its start changes the light of a large area. More than maxChanges (default 3) in any second throws.
                      400 ms picture + 100 ms blank makes 4 changes (2 flashes) in the worst second: needs maxChanges: 4;
                      800 + 100 makes 3
        ask: true     judge() may return null here; the answer then opens the next phase (several questions in one trial)
        answers, field   replace those of the config during this phase
   answers            [{ value, label, keys: ['f', 'ArrowLeft'], swatch: 'blue' }] or (trial, set) => such a list: buttons
                      and keys at once. Letters mean the key with that letter; also ' ', 'Enter', 'ArrowUp', '1'.
   columns            most buttons per row (never narrower than 44 px);  buttons: false hides them (only if tap offers every answer)
   tap                a value (a tap anywhere gives it) or (x, y, trial, set) => value | null, x and y in stage units
   field              'live' (text judged at every change, for typing) or 'enter' (sent with Enter or OK); numeric: true
   judge(reply, trial, all, set)   true, false or null = go on. reply { value, rt, x, y, phase, since }. Default: value === answer
   early              'redo' (default: an answer before go ends the trial, which comes again later), 'drop' or 'ignore'.
                      Repeats of all kinds end after half as many extra trials as planned (at least 4); the page says so
   chain: true        no gap: each answer starts the next trial and rt counts from the answer before (pointing). starter(trial)
                      gives the unscored trial that is put in after each start and pause.
   practice           unscored trials before each block (5), copies of trials of that block. If an item works only once, set 0
                      and mark trials of your own in the plan with practice: true.   rest  a pause after so many trials (40)
   ready, gap, feedback   ms: 1200, 500, { practice: 600, scored: 0 };  once: true  an interrupted trial does not come again
   rules              { min: 150, max: 3000, late: true, input: true, afterError: false }: fixed in advance and printed
   settings()         plain object from your controls, frozen at Start; if it changes during a run the run stops
   active()           false hides the panel and stops the run: use it for modes, e.g. () => mode.value === 'you'
   motion             text of a warning, for flicker, streams and moving displays. With prefers-reduced-motion Start then
                      asks twice, or, with calm: true, gives phases() { calm: true } for your version without flicker
   observer(trial, r, set, { limit })   the simulated reader: null (no answer), { value, rt, x, y } or a list of them. The first
                      rt counts from go (from the last answer in a chain), later ones from the answer before; rt < 0 is early.
   intro, brief(trial, set), label, preview: { phase, pick(trial), t }, track: true (pointer path in record.trail), onEnd(run)

   RECORD { n, trial, practice, block, status: 'ok' | 'timeout' | 'early' | 'interrupted', correct, value, rt, answers, input, x, y,
            trail, late, missed, shown: [{ name, planned, ms }] }
     rt is in ms or null. A phase starts at the frame nearest to its planned time and lasts at least one frame; `shown` has the
     real times. late = a phase was more than half a frame off, or the frame after go was slow. missed = skipped frames.

   WHAT THE TIMES MEAN. Onset = time stamp of the frame in which the picture was drawn; light leaves the screen one frame or
   more later, and keys and touch screens add their own delay. Both are in every rt of a session, so differences within one
   session are meaningful and absolute times are not. Say so on the page. Fitts times (chain) run from tap to tap.
   KEYS are taken only while a session runs and the focus is in the stage or its panel; only the keys of the task are held
   back, never with Ctrl, Alt or Meta. Escape stops. Losing focus, hiding or scrolling away the picture pauses; the
   trial then comes again (before go: at once; after go: at the end of its block) unless `once` is set.
   SHARE LINKS: the runner registers nothing with v.shareState, so do not do it with records yourself.

   STATISTICS (tested in tests/wave-psych8run.test.mjs)
   byCell(summary.rows, trial => key)  Map key → times, NaN for left-out trials, so that the bootstrap repeats the exclusion
   meanCI(cell), differenceCI(a, b), slopeCI([x...], [cell...])   { value, lo, hi, n, shown }; options { centre: 'median', B, seed }
     lo = hi = null when a cell has under 5 usable times. slopeCI: least squares over all usable trials (medians: weighted by n).
   bootstrap(cells, statistic, options)  the same for any number computed from cells, e.g. a throughput
   verdict(ci, null value 0)  1, -1, or 0 = "this run cannot tell" (null without an interval)
   wilson(k, n)  interval for a share. The bootstrap covers chance between trials of this session only, not practice or
     other days; with 12 to 20 skewed times per cell its 95% interval held the truth in 91 to 93% of simulated sessions.

   EXAMPLES. Each is a complete config; the test file runs every one of them. exGauss(r, mu, sigma, tau) draws a skewed time.

@example simple reaction
{ plan: () => Array.from({ length: 20 }, () => ({ answer: 'go' })), practice: 5, tap: 'go',
  answers: [{ value: 'go', label: 'Now', keys: [' '] }],
  phases: (q, r) => [{ name: 'wait', ms: foreperiod(r), loose: true }, { name: 'light', ms: 1500, go: true }],
  observer: (q, r) => ({ value: 'go', rt: exGauss(r, 220, 25, 40) }) }

@example go/no-go
{ plan: (r) => ordered(cross({ letter: ['A', 'A', 'E'] }, 12).map((q) => ({ ...q, answer: q.letter === 'A' ? 'go' : null })), r),
  answers: [{ value: 'go', label: 'It is A', keys: [' '] }],
  phases: (q, r) => [{ name: 'wait', ms: foreperiod(r), loose: true }, { name: 'letter', ms: 1000, go: true }],
  observer: (q, r) => (q.answer || r() < 0.05 ? { value: 'go', rt: exGauss(r, 300, 30, 60) } : null) }

@example choice among places
{ settings: () => ({ n: 4 }), columns: 4,          // settings: () => ({ n: slider.value })
  plan: (r, set) => ordered(cross({ place: Array.from({ length: set.n }, (_, i) => i) }, 10).map((q) => ({ ...q, answer: q.place })), r),
  answers: (q, set) => Array.from({ length: set.n }, (_, i) => ({ value: i, label: `${i + 1}`, keys: [`${i + 1}`] })),
  tap: (x, y, q, set) => (x >= 0 && x < set.n ? Math.floor(x) : null),
  phases: (q, r) => [{ name: 'wait', ms: r.uniform(500, 900), loose: true }, { name: 'lit', ms: 2500, go: true }],
  observer: (q, r, set) => ({ value: r() < 0.04 ? (q.place + 1) % set.n : q.place, rt: exGauss(r, 220 + 90 * Math.log2(set.n + 1), 35, 60) }) }

@example pointing back and forth
{ chain: true, practice: 4, rules: { min: 80, max: 3000 }, track: true,     // targets of width w, centres d apart, at -d/2 and d/2
  plan: (r) => abba([[40, 10], [80, 10], [80, 5]], r).flatMap(([d, w], b) => Array.from({ length: 12 }, (_, i) => ({ block: b, d, w, side: i % 2 ? 1 : -1 }))),
  starter: (q) => ({ ...q, side: -q.side }), tap: (x, y) => ({ x, y }),
  judge: (a, q) => Math.abs(a.x - (q.side * q.d) / 2) <= q.w / 2,
  phases: () => [{ name: 'aim', ms: 5000, go: true }],
  observer: (q, r) => { const x = (q.side * q.d) / 2 + r.normal(0, q.w / 4.13); return { value: { x, y: 0 }, x, y: 0, rt: 150 + 120 * Math.log2(q.d / q.w + 1) + r.normal(0, 40) }; } }

@example deadline
{ plan: (r) => abba(['fast', 'careful'], r).flatMap((say, b) => ordered(cross({ side: ['left', 'right'] }, 10), r).map((q) => ({ ...q, say, block: b, answer: q.side }))),
  brief: (q) => (q.say === 'fast' ? 'Answer within half a second.' : 'Take the time you need to be right.'),
  answers: [{ value: 'left', label: 'Left', keys: ['f', 'ArrowLeft'] }, { value: 'right', label: 'Right', keys: ['j', 'ArrowRight'] }],
  phases: (q, r) => [{ name: 'wait', ms: r.uniform(400, 800), loose: true }, { name: 'dots', ms: q.say === 'fast' ? 500 : 3000, go: true }],
  observer: (q, r) => { const ok = r() < (q.say === 'fast' ? 0.8 : 0.96); return { value: ok ? q.side : q.side === 'left' ? 'right' : 'left', rt: exGauss(r, q.say === 'fast' ? 330 : 480, 40, 70) }; } }

@example naming colours
{ practice: 12, rest: 36, rules: { min: 200, max: 3000, afterError: true },
  plan: (r) => ordered(cross({ kind: ['same', 'plain', 'other'], ink: ['blue', 'orange', 'purple', 'ink'] }, 12).map((q) => ({ ...q, answer: q.ink,
    word: q.kind === 'plain' ? 'XXXX' : q.kind === 'same' ? q.ink : r.pick(['blue', 'orange', 'purple', 'ink'].filter((c) => c !== q.ink)) })), r, (a, b) => a.ink !== b.ink),
  answers: ['blue', 'orange', 'purple', 'ink'].map((c, i) => ({ value: c, label: c === 'ink' ? 'text colour' : c, swatch: c, keys: ['dfjk'[i]] })),
  phases: () => [{ name: 'cross', ms: 500 }, { name: 'word', ms: 3000, go: true }],
  observer: (q, r) => ({ value: q.ink, rt: exGauss(r, { same: 600, plain: 620, other: 700 }[q.kind], 60, 110) }) }

@example cue before a target
{ rules: { min: 150, max: 1000 }, tap: 'seen', answers: [{ value: 'seen', label: 'Seen', keys: [' '] }],
  plan: (r) => ordered([...cross({ cue: ['valid'], side: [-1, 1], soa: [300, 400, 500, 600] }, 10), ...cross({ cue: ['invalid', 'neutral'], side: [-1, 1], soa: [300, 400, 500, 600] }, 2)]
    .map((q) => ({ ...q, answer: 'seen' })).concat(Array.from({ length: 12 }, () => ({ cue: 'valid', side: 0, soa: 600, answer: null }))), r),
  phases: (q, r) => [{ name: 'fix', ms: r.uniform(600, 1000), loose: true }, { name: 'cue', ms: q.soa }, { name: 'target', ms: 1000, go: true }],
  observer: (q, r) => (q.answer ? { value: 'seen', rt: exGauss(r, { valid: 260, neutral: 285, invalid: 310 }[q.cue], 30, 45) } : null) }

@example search display
{ rules: { min: 200, max: 4000 },
  plan: (r) => r.shuffle(['feature', 'conjunction']).flatMap((task) => ordered(cross({ n: [4, 8, 16], there: [true, false] }, 10), r).map((q) => ({ ...q, task, block: task, seed: r.int(1, 1e6), answer: q.there }))),
  answers: [{ value: true, label: 'There', keys: ['j'] }, { value: false, label: 'Not there', keys: ['f'] }],
  phases: () => [{ name: 'fix', ms: 500 }, { name: 'items', ms: 6000, go: true }],         // place the items with rng(now.trial.seed)
  observer: (q, r) => ({ value: q.there, rt: exGauss(r, 450 + (q.task === 'feature' ? 1 : q.there ? 20 : 40) * q.n, 50, 90) }) }

@example flicker
{ motion: 'Two pictures alternate with a grey blank, two flashes a second.', calm: true, maxChanges: 4, practice: 0, rules: { min: 0, max: Infinity },
  plan: (r) => r.shuffle([0, 1, 2, 3]).map((item) => ({ item, where: item })),
  phases: (q, r, set, { calm }) => (calm ? [{ name: 'A', ms: 4000, go: true }, { name: 'B', ms: 26000 }]      // one switch, no flicker
    : Array.from({ length: 120 }, (_, i) => ({ name: i % 2 ? 'blank' : i % 4 ? 'B' : 'A', ms: i % 2 ? 100 : 400, big: true, go: i === 0 }))),
  answers: [{ value: 'none', label: 'I see no change', keys: ['n'] }], tap: (x, y) => ({ x, y }),
  judge: (a, q) => a.value !== 'none' && Math.floor(a.x) === q.where,                        // the item is the square that was tapped
  observer: (q, r) => ({ value: { x: q.where + 0.5, y: 0 }, x: q.where + 0.5, y: 0, rt: exGauss(r, 3000, 500, 4000) }) }

@example moving display
{ motion: 'Shapes move for 20 seconds.', practice: 0, once: true, early: 'ignore', rules: { min: 0, max: Infinity },
  plan: (r) => [{ passes: 11, extra: r() < 0.8, seed: r.int(1, 1e6) }],                      // positions = f(now.t, trial.seed)
  phases: () => [{ name: 'move', ms: 20000 }, { name: 'count', ms: Infinity, go: true, ask: true, field: 'enter', answers: [] },
    { name: 'noticed', ms: Infinity, ask: true, answers: [{ value: 'yes', label: 'Yes', keys: ['y'] }, { value: 'no', label: 'No', keys: ['n'] }] }],
  numeric: true, judge: (a, q, all) => (all.length < 2 ? null : Math.abs(Number(all[0].value) - q.passes) <= 1),
  observer: (q, r) => [{ value: '11', rt: 2000 }, { value: r() < 0.5 ? 'yes' : 'no', rt: 1500 }] }

@example letter stream
{ motion: 'Small letters follow each other ten times a second.', early: 'ignore', rest: 24, columns: 6, rules: { min: 0, max: Infinity },
  plan: (r) => ordered(cross({ lag: [1, 2, 3, 5, 8] }, 12), r).map((q) => { const [a, b] = r.shuffle([...'ACDEFGHJKLMNPRTUVWXY']); return { ...q, first: r.int(5, 9), a, b }; }),
  phases: (q, r) => { const out = [{ name: 'fix', ms: 500 }]; let last = 0; for (let i = 1; i <= q.first + q.lag + 3; i++) { let d; do d = r.int(2, 9); while (d === last); last = d;
      out.push({ name: 'item', ms: 100, show: i === q.first ? q.a : i === q.first + q.lag ? q.b : `${d}` }); } return [...out, { name: 'ask', ms: Infinity, go: true }]; },
  answers: [...'ACDEFGHJKLMNPRTUVWXY'].map((c) => ({ value: c, label: c, keys: [c] })),
  judge: (a, q, all) => (all.length < 2 ? null : all.some((x) => x.value === q.a) && all.some((x) => x.value === q.b)),
  observer: (q, r) => [{ value: r() < 0.9 ? q.a : 'A', rt: 900 }, { value: r() < (q.lag > 1 && q.lag < 5 ? 0.5 : 0.85) ? q.b : 'A', rt: 700 }] }

@example same or different
{ practice: 8, rules: { min: 200, max: 7500 },
  plan: (r) => ordered(cross({ angle: [0, 50, 100, 150], mirror: [false, true], shape: [0, 1, 2] }, 4), r).map((q) => ({ ...q, answer: q.mirror ? 'mirror' : 'same' })),
  answers: [{ value: 'same', label: 'Same', keys: ['f'] }, { value: 'mirror', label: 'Mirror image', keys: ['j'] }],
  phases: () => [{ name: 'fix', ms: 500 }, { name: 'pair', ms: 7500, go: true }],
  observer: (q, r) => ({ value: r() < 0.93 ? q.answer : q.mirror ? 'same' : 'mirror', rt: exGauss(r, 900 + 10 * q.angle, 150, 300) }) }

@example typing
{ field: 'live', practice: 0, rest: 25, rules: { min: 300, max: 20000 },        // rt = first sight to last letter; answers holds every change
  plan: (r) => Array.from({ length: 52 }, (_, i) => ({ practice: i < 2, k: Math.max(1, i - 1), text: Array.from({ length: 5 }, () => r.pick([...'asdfjkl'])).join('') })),
  judge: (a, q) => (a.value.toLowerCase() === q.text ? true : null),            // goes on until the text is right
  phases: () => [{ name: 'text', ms: 20000, go: true }],
  observer: (q, r) => ({ value: q.text, rt: exGauss(r, 900 + 2500 * q.k ** -0.4, 100, 150) }) }
@end */

import { rng } from '../../assets/js/viz/math.js';
export { rng };
export { wilson } from './ch02.shared.js';

const HANG = 1000;                         // ms without a frame: the trial is lost
const DEFAULT_RULES = { min: 150, max: 3000, late: true, input: true, afterError: false };
const median = (a) => { const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const sum = (a) => a.reduce((s, x) => s + x, 0);
const thousands = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ',');

/* ── plans ── */
/** Every combination of the levels, n times: cross({ side: [-1, 1], cue: ['valid'] }, 10) → 20 trials. */
export function cross(levels, n = 1) {
  let out = [{}]; for (const [k, list] of Object.entries(levels)) out = out.flatMap((q) => list.map((x) => ({ ...q, [k]: x })));
  return Array.from({ length: n }, () => out.map((q) => ({ ...q }))).flat();
}
/** Random order in which follows(before, after) holds for all neighbours. Throws when 400 attempts find none. */
export function ordered(trials, r, follows = null) {
  if (!follows) return r.shuffle(trials);
  for (let go = 0; go < 400; go++) {
    const left = r.shuffle(trials), out = [];
    while (left.length) { const i = out.length ? left.findIndex((q) => follows(out[out.length - 1], q)) : 0; if (i < 0) break; out.push(left.splice(i, 1)[0]); }
    if (!left.length) return out;
  }
  throw new Error('No order of these trials satisfies the rule for neighbours.');
}
/** Conditions in random order, then in reverse: slow drift such as practice weighs on all alike. */
export const abba = (conditions, r) => { const a = r.shuffle(conditions); return [...a, ...a.slice().reverse()]; };
/** Random wait whose end cannot be guessed from the time already waited (exponential, cut off at max). */
export const foreperiod = (r, { min = 600, mean = 1100, max = 3000 } = {}) => min - (mean - min) * Math.log(1 - r() * (1 - Math.exp(-(max - min) / (mean - min))));
/** Normal plus exponential time in ms: a description of a skewed shape, not a model of the mind. */
export const exGauss = (r, mu, sigma, tau) => r.normal(mu, sigma) - tau * Math.log(1 - r());
/** Most phases marked big that start within any one second. */
export function bigChanges(phases) {
  let t = 0, most = 0; const at = []; for (const p of phases) { if (p.big) at.push(t); t += p.ms; }
  for (let i = 0, j = 0; i < at.length; i++) { while (at[i] - at[j] >= 1000 - 1e-6) j++; most = Math.max(most, i - j + 1); }
  return most;
}

/** Most extra trials in a session with n scored trials, for answers that came too early and for interruptions. */
export const repeatLimit = (n) => Math.max(4, Math.floor(n / 2));
/** What comes again, as a sentence for the page; empty when nothing does. */
export function repeatText(cfg) {
  const what = [(cfg.early ?? 'redo') === 'redo' && 'answered too early', !cfg.once && 'interrupted'].filter(Boolean);
  return what.length ? `A trial that was ${what.join(' or ')} comes again later; at most half as many trials as planned are added in this way, or four if that is more.` : '';
}

/* ── the session: no browser in here; time comes in through frame(now) and answer(value, time) ── */
export function createSession(cfg, { seed = 1, settings = {}, calm = false } = {}) {
  const r = rng(seed), rp = rng((seed ^ 0x9e3779b9) >>> 0), chain = !!cfg.chain, feedback = { practice: 600, scored: 0, ...cfg.feedback };
  const queue = [], records = []; let state = 'paused', why = 'start', i = 0, cur = null, last = null, period = 1000 / 60, gaps = [], redone = 0, sinceRest = 0, mark = null, paced = 0;
  { // practice trials are drawn from the block that follows them
    const blocks = []; for (const trial of cfg.plan(r, settings)) { const b = trial.block ?? null; if (!blocks.length || blocks[blocks.length - 1].b !== b) blocks.push({ b, list: [] }); blocks[blocks.length - 1].list.push(trial); }
    const k = cfg.practice ?? 5;
    blocks.forEach(({ b, list }, part) => { let pool = []; for (let j = 0; j < k; j++) { if (!pool.length) pool = chain ? list.slice() : r.shuffle(list); queue.push({ trial: pool.shift(), practice: true, block: b, part }); } for (const trial of list) queue.push({ trial, practice: !!trial.practice, block: b, part }); });
  }
  const repeats = repeatLimit(queue.filter((e) => !e.practice).length);

  const tail = (rec) => { const f = !rec ? 0 : rec.practice ? feedback.practice : feedback.scored; return { kind: 'tail', rec, k: 0, onset: [], phases: [{ name: 'feedback', ms: f }, { name: 'gap', ms: cfg.gap ?? 500 }].filter((p) => p.ms > 0) }; };
  const begin = () => { // the next trial, a rest, or the end
    if (i >= queue.length) { state = 'done'; cur = null; return; }
    const entry = queue[i], before = queue[i - 1];
    if (before && sinceRest > 0 && (before.part !== entry.part || sinceRest >= (cfg.rest ?? 40))) { state = 'paused'; why = before.part !== entry.part ? 'block' : 'rest'; cur = null; return; }
    const starter = chain && mark === null, trial = starter && cfg.starter ? cfg.starter(entry.trial) : entry.trial;
    const phases = cfg.phases(trial, rp, settings, { calm }).filter((p) => p.ms > 0); if (!phases.length) throw new Error('A trial needs at least one phase.');
    const most = bigChanges(phases), limit = Math.min(4, cfg.maxChanges ?? 3); if (most > limit) throw new Error(`${most} large changes of light within one second; the limit is ${limit}.`);
    let g = phases.findIndex((p) => p.go); if (g < 0) g = phases.length - 1;
    cur = { kind: 'trial', entry, trial, starter, phases, g, wait: sum(phases.slice(0, g).map((p) => p.ms)), limit: sum(phases.slice(g).map((p) => p.ms)), k: 0, onset: [], due: null, go: null, late: false, missed: 0, answers: [], trail: [] };
  };
  const show = (now) => { // the current phase is drawn for the first time in this frame
    const c = cur, off = c.due == null ? 0 : now - c.due, tol = Math.min(period, 25) / 2 + 1, before = c.phases[c.k - 1];
    if (c.kind === 'trial' && before && c.due != null && !before.loose && Math.abs(off) > tol) c.late = true;
    c.onset[c.k] = now; c.due = (c.due != null && Math.abs(off) <= tol ? c.due : now) + c.phases[c.k].ms; // no catching up after a late frame: nothing ever flashes by
    c.fresh = c.k === c.g; if (c.fresh) c.go = now;
  };
  const finish = (status, correct, reply, end) => {
    const c = cur, e = c.entry; c.onset.push(end);
    const rec = { n: records.length + 1, trial: c.trial, practice: e.practice, block: e.block, status, correct, value: reply?.value ?? null, rt: reply?.rt ?? null, answers: c.answers, input: reply?.input ?? null, x: reply?.x ?? null, y: reply?.y ?? null, trail: c.trail, late: c.late, missed: c.missed, shown: c.phases.slice(0, c.onset.length - 1).map((p, k) => ({ name: p.name, planned: p.ms, ms: c.onset[k + 1] - c.onset[k] })) };
    records.push(rec); i++; if (!e.practice) sinceRest++;
    const again = status === 'interrupted' ? !cfg.once : status === 'early' && (cfg.early ?? 'redo') === 'redo';
    if (again && !e.practice && redone < repeats) { redone++; if (chain) queue.splice(i, 0, e); else { let j = i; while (j < queue.length && queue[j].part === e.part) j++; queue.splice(j, 0, e); } }
    return rec;
  };
  const after = (rec) => { if (chain) begin(); else { cur = tail(rec); if (!cur.phases.length) begin(); } };

  return {
    records, get state() { return state; }, get why() { return why; }, get period() { return period; }, get current() { return cur; }, get next() { return queue[i] ?? null; }, settings,
    get progress() { return { done: Math.min(i, queue.length), total: queue.length }; },
    get now() {
      if (state === 'paused') return { name: 'paused', phase: null, trial: null, t: 0, clock: 0, answers: [], practice: false, starter: false, result: null };
      if (state !== 'running' || !cur) return null; const p = cur.phases[cur.k], t0 = cur.onset[cur.k];
      return { name: p.name, phase: p, trial: cur.trial ?? cur.rec?.trial ?? null, t: t0 == null ? 0 : last - t0, clock: cur.onset[0] == null ? 0 : last - cur.onset[0], answers: cur.answers ?? cur.rec?.answers ?? [], practice: !!(cur.entry ?? cur.rec)?.practice, starter: !!cur.starter, result: cur.rec ?? null };
    },
    resume() { if (state !== 'paused') return false; state = 'running'; why = ''; sinceRest = 0; last = null; mark = null; gaps = []; paced = 0; cur = { kind: 'lead', phases: [{ name: 'ready', ms: cfg.ready ?? 1200 }], k: 0, onset: [], due: null }; return true; },
    pause(reason = '') {
      if (state !== 'running') return false;
      if (cur?.kind === 'trial' && !cur.starter && cur.go != null) finish('interrupted', null, null, last); // before go nothing was seen: the same trial simply starts again
      cur = null; if (i >= queue.length) { state = 'done'; return true; } state = 'paused'; why = reason; return true;
    },
    stop() { if (state === 'done') return; if (state === 'running') this.pause('stop'); state = 'stopped'; cur = null; },
    frame(now) {
      if (state !== 'running') return;
      const gap = last === null ? 0 : now - last; last = now; if (gap > HANG) { this.pause('the page stood still for a moment'); return; }
      if (gap > 0 && cur && cur.kind !== 'trial') { gaps.push(gap); if (gaps.length > 60) gaps.shift(); if (++paced % 12 === 0) period = Math.max(3, median(gaps)); }
      const c = cur; if (c.onset[c.k] == null) { show(now); return; }
      if (c.kind === 'trial' && gap > 1.5 * Math.min(period, 25)) { c.missed += Math.max(1, Math.round(gap / period) - 1); if (c.fresh) c.late = true; }
      c.fresh = false; const end = c.k === c.phases.length - 1;
      if (now < c.due - (end && c.kind === 'trial' ? 0 : period / 2)) return;
      if (!end) { c.k++; show(now); return; }
      if (c.kind === 'trial') { if (c.starter) { this.pause('no answer came'); return; } const ok = c.trial.answer === null; mark = null; after(finish(ok ? 'ok' : 'timeout', ok, null, now)); } else begin();
      if (state === 'running' && cur) show(now);
    },
    /** One answer. Returns true when it was used. */
    answer(value, t, o = {}) {
      const c = cur; if (state !== 'running' || c?.kind !== 'trial') return false;
      if (c.starter) { mark = t; begin(); return true; }
      const p = c.phases[c.k], from = chain ? mark : c.go, rt = from == null ? -1 : t - from, reply = { value, t, rt, input: o.input ?? null, x: o.x ?? null, y: o.y ?? null, phase: p.name, since: c.onset[c.k] == null ? 0 : t - c.onset[c.k] };
      if (rt < 0) { if (cfg.early === 'ignore') return false; after(finish('early', null, { ...reply, rt: null }, Math.max(t, c.onset[c.k] ?? t))); return true; }
      if (!chain && rt > c.limit) return false; // the deadline has passed; the next frame ends the trial
      c.answers.push(reply); const verdict = cfg.judge ? cfg.judge(reply, c.trial, c.answers, settings) : 'answer' in c.trial ? value === c.trial.answer : true;
      if (verdict == null) { if (p.ask && c.k < c.phases.length - 1) { c.k++; c.due = null; } return true; }
      mark = t; const rec = finish('ok', !!verdict, reply, Math.max(t, c.onset[c.k] ?? t)); after(rec); return true;
    },
    /** Pointer path of the running trial, for track: true. */
    trace(t, x, y) { const c = cur, from = chain ? mark : c?.go; if (state === 'running' && c?.kind === 'trial' && !c.starter && from != null && c.trail.length < 3000) c.trail.push([t - from, x, y]); },
  };
}

/** The whole session in virtual time with config.observer as the reader. stall(frame number) → extra ms, to test late frames. */
export function play(cfg, { seed = 1, settings = cfg.settings?.() ?? {}, hz = 60, calm = false, stall = null } = {}) {
  const s = createSession(cfg, { seed, settings, calm }), r = rng((seed ^ 0x5bd1e995) >>> 0), step = 1000 / hz; let t = 0, asked = null, todo = [], from = null;
  for (let f = 0; s.state !== 'done'; f++) {
    if (f > 3e6) throw new Error('The simulated session does not end.');
    if (s.state === 'paused') s.resume();
    t += step + (stall?.(f) ?? 0); s.frame(t); const c = s.current; if (c?.kind !== 'trial') continue;
    if (c !== asked) { asked = c; todo = [].concat(cfg.observer(c.trial, r, settings, { limit: c.limit }) ?? []); if (!cfg.chain || c.starter) from = null; }
    if (!todo.length && c.go != null && c.due === Infinity) throw new Error(`The observer gives no answer in phase “${c.phases[c.k].name}”, which has no end.`);
    while (todo.length && s.current === c) {
      const a = todo[0], base = from ?? (a.rt < 0 ? c.onset[0] + c.wait : c.go ?? (c.starter ? c.onset[0] : null)); if (base == null || base + a.rt > t + step) break;
      todo.shift(); from = base + a.rt; if (!s.answer(a.value, from, { input: 'simulated', x: a.x, y: a.y })) from = null;
    }
  }
  return s.records;
}

/* ── exclusion and summary ── */
export const rulesOf = (cfg) => Object.freeze({ ...DEFAULT_RULES, ...cfg.rules });
/** The rules as a sentence, for the page. */
export function ruleText(q) {
  const a = [q.min > 0 && `answers under ${thousands(q.min)} ms`, q.max < Infinity && `answers over ${thousands(q.max)} ms`, q.late && 'trials with a late picture', q.input && 'answers by another input than the first one', q.afterError && 'the trial after an error'].filter(Boolean);
  return `Fixed before the start: ${a.length ? `${a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]} ${a.length > 1 || !q.afterError ? 'are' : 'is'} dropped; ` : ''}wrong answers are counted and left out of the times.`;
}
/**
 * Applies the rules to the scored trials. rows = records with `drop`: null (usable), 'wrong', 'no answer' (these two are results)
 * or the reason for dropping. shown = used + wrong + missed + dropped.
 */
export function summarise(records, rules = DEFAULT_RULES) {
  const scored = records.filter((q) => !q.practice), main = scored.find((q) => q.input && q.status === 'ok')?.input, reasons = {}; let prev = null;
  const rows = scored.map((q) => {
    const drop = q.status === 'interrupted' ? 'interrupted' : q.status === 'early' ? 'too early' : rules.late && q.late ? 'late picture' : rules.input && q.input && q.input !== main ? 'other input'
      : q.status === 'timeout' ? 'no answer' : q.rt != null && q.rt < rules.min ? 'too fast' : q.rt != null && q.rt > rules.max ? 'too slow' : q.correct === false ? 'wrong' : rules.afterError && prev && prev.correct === false ? 'after an error' : null;
    prev = q; return { ...q, drop };
  });
  const count = (d) => rows.filter((q) => q.drop === d).length; for (const q of rows) if (q.drop && q.drop !== 'wrong' && q.drop !== 'no answer') reasons[q.drop] = (reasons[q.drop] ?? 0) + 1;
  return { rows, shown: rows.length, used: count(null), wrong: count('wrong'), missed: count('no answer'), dropped: sum(Object.values(reasons)), reasons };
}
/** “60 trials: 52 used, 4 wrong, 1 without an answer, 3 dropped (2 too fast, 1 late picture).” */
export function describe(s) {
  const why = Object.entries(s.reasons).map(([k, n]) => `${n} ${k}`).join(', ');
  return `${s.shown} trial${s.shown === 1 ? '' : 's'}: ${s.used} used, ${s.wrong} wrong${s.missed ? `, ${s.missed} without an answer` : ''}, ${s.dropped} dropped${why ? ` (${why})` : ''}.`;
}

/* ── intervals ── */
/** Map from key(trial) to times; a trial that is left out stays in as NaN. Correct “do not answer” trials have no time and are skipped. */
export function byCell(rows, key) {
  const out = new Map(); for (const q of rows) { if (q.trial.answer === null) continue; const k = key(q.trial); if (!out.has(k)) out.set(k, []); out.get(k).push(q.drop === null && q.rt != null ? q.rt : NaN); } return out;
}
const kept = (a) => a.filter((x) => x === x);
const middle = (a, centre) => (centre === 'median' ? median(a) : sum(a) / a.length);
/**
 * Seeded percentile bootstrap: draws whole cells again with their left-out trials, leaves these out again, and computes
 * statistic([times of cell 1, ...]). One draw fewer than there are trials, which makes the spread of a mean unbiased.
 */
export function bootstrap(cells, statistic, { B = 2000, level = 0.95, seed = 8, least = 5 } = {}) {
  const good = cells.map(kept), n = good.map((a) => a.length), shown = cells.map((a) => a.length), value = n.every((k) => k > 0) ? statistic(good) : null;
  if (!cells.length || n.some((k) => k < least)) return { value, lo: null, hi: null, n, shown };
  const r = rng(seed), vals = [];
  for (let b = 0; b < B; b++) {
    const draw = cells.map((a) => { const out = []; for (let j = 1; j < a.length; j++) { const x = a[Math.floor(r() * a.length)]; if (x === x) out.push(x); } return out; });
    if (draw.every((a) => a.length)) { const x = statistic(draw); if (Number.isFinite(x)) vals.push(x); }
  }
  if (vals.length < 0.9 * B) return { value, lo: null, hi: null, n, shown };
  vals.sort((x, y) => x - y); const at = (p) => { const h = p * (vals.length - 1), k = Math.floor(h); return vals[k] + (h - k) * ((vals[k + 1] ?? vals[k]) - vals[k]); };
  return { value, lo: at((1 - level) / 2), hi: at((1 + level) / 2), n, shown };
}
export const meanCI = (cell, o = {}) => bootstrap([cell], ([a]) => middle(a, o.centre), o);
/** a minus b. */
export const differenceCI = (a, b, o = {}) => bootstrap([a, b], ([p, q]) => middle(p, o.centre) - middle(q, o.centre), o);
/** Least-squares line through the cell centres at xs, weighted by the number of trials; for means this is the line through all trials. */
export function lineFit(xs, cells, centre) {
  const w = cells.map((a) => a.length), W = sum(w), y = cells.map((a) => middle(a, centre)), mx = sum(xs.map((x, k) => w[k] * x)) / W, my = sum(y.map((q, k) => w[k] * q)) / W;
  const slope = sum(xs.map((x, k) => w[k] * (x - mx) * (y[k] - my))) / sum(xs.map((x, k) => w[k] * (x - mx) ** 2)); return { slope, intercept: my - slope * mx };
}
/** Slope over xs; also gives the intercept of the reader's own line. */
export const slopeCI = (xs, cells, o = {}) => ({ ...bootstrap(cells, (a) => lineFit(xs, a, o.centre).slope, o), intercept: cells.every((a) => kept(a).length) ? lineFit(xs, cells.map(kept), o.centre).intercept : null });
/** 1 above, −1 below, 0 “this run cannot tell” (the interval touches the null value), null without an interval. */
export const verdict = (ci, zero = 0) => (ci.lo == null ? null : ci.lo > zero ? 1 : ci.hi < zero ? -1 : 0);

/* ── the browser side ── */
const keyOf = (e) => (e.key.length === 1 ? (e.key.charCodeAt(0) > 127 && /^Key[A-Z]$/.test(e.code) ? e.code[3] : e.key).toLowerCase() : e.key);
const stamp = (e) => { const now = performance.now(); return e.timeStamp > 0 && Math.abs(now - e.timeStamp) < 5000 ? e.timeStamp : now; };
/** Time stamp of the frame being drawn. If the work before this moment ate whole frames, the picture is that much later. */
const frameTime = (period) => { const now = performance.now(), t = document.timeline?.currentTime; return Number.isFinite(t) && now - t >= 0 && now - t < 5000 ? t + Math.floor((now - t) / period) * period : now; };
const PRIVATE = 'Nothing is stored or sent, and a share link never contains your answers.';

export function trialRunner(v, stage, cfg) {
  const rules = rulesOf(cfg), dom = typeof document !== 'undefined' && typeof stage?.box?.addEventListener === 'function';
  const options = () => cfg.settings?.() ?? {}, active = () => (cfg.active ? !!cfg.active() : true);
  let session = null, frozen = '', version = 0, note = '', hush = false, asked = false, dead = false, count = 0, cache = new Map(), sims = new Map();
  const live = () => session?.state === 'running' || session?.state === 'paused';
  const touch = () => { version++; cache = new Map(); };
  const memoIn = (map, key, f, most = 40) => { if (!map.has(key)) { if (map.size >= most) map.delete(map.keys().next().value); map.set(key, f()); } return map.get(key); };
  const answersNow = () => { const c = session?.current; if (!c || c.kind === 'tail') return null; const p = c.kind === 'trial' ? c.phases[c.k] : {}, a = p.answers ?? cfg.answers ?? [], q = c.trial ?? session.next.trial; return { list: typeof a === 'function' ? a(q, session.settings) : a, field: 'field' in p ? p.field : cfg.field ?? null }; };
  let ui = null, after = () => {};

  const run = {
    get state() { return session?.state ?? 'idle'; }, get now() { return live() ? session.now : null; }, get records() { return session?.records ?? []; }, rules,
    get settings() { return session?.settings ?? null; }, get stale() { return !!session && frozen !== JSON.stringify(options()); }, get version() { return version; },
    get progress() { return session?.progress ?? { done: 0, total: 0 }; }, get screen() { const p = session?.period ?? 1000 / 60; return { hz: 1000 / p, slow: p > 25 }; },
    get summary() { return run.memo('summary', () => summarise(run.records, rules)); },
    memo: (key, f) => memoIn(cache, key, f),
    simulate(settings = options(), seed = 1) { return memoIn(sims, JSON.stringify([settings, seed]), () => { const records = play(cfg, { settings, seed }), own = new Map(); return { records, summary: summarise(records, rules), memo: (key, f) => memoIn(own, key, f) }; }); },
    get preview() {
      const set = options(); return memoIn(sims, `preview ${JSON.stringify(set)}`, () => {
        const q = cfg.preview ?? {}, plan = cfg.plan(rng(1), set), trial = plan.find((x) => (q.pick ? q.pick(x) : x.answer !== null)) ?? plan[0], phases = cfg.phases(trial, rng(1), set, { calm: false });
        const phase = phases.find((p) => (q.phase ? p.name === q.phase : p.go)) ?? phases[phases.length - 1]; return { name: phase.name, phase, trial, t: q.t ?? 0, clock: 0, answers: [], practice: false, starter: false, result: null, example: true };
      });
    },
    start(o = {}) {
      if (!dom || dead || !active()) return false; if (window.__vizStill) { note = 'Still picture: no session starts here.'; ui.sync(); return false; }
      const less = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (cfg.motion && less && !cfg.calm && !asked && !o.confirmed) { asked = true; note = `Your device asks for less motion. ${cfg.motion} Press the button again only if you want this.`; ui.sync(); return false; }
      asked = false; note = ''; const settings = Object.freeze(options()); frozen = JSON.stringify(settings);
      session = createSession(cfg, { seed: cfg.seed ?? ((Date.now() ^ (++count * 0x9e3779b1)) >>> 0), settings, calm: !!(cfg.calm && less) }); touch(); return run.resume();
    },
    resume() { if (!dom || dead || !session?.resume()) return false; ui.enter(); v.invalidate(); return true; },
    pause(reason) { if (!session?.pause(reason)) return false; after(); v.invalidate(); return true; },
    stop(reason = '') { if (!live()) return false; session.stop(); touch(); note = reason && `${reason} ${describe(run.summary)}`; ui?.leave(); v.invalidate(); return true; },
    /** Forget the reader's trials. */
    clear() { if (live()) run.stop(); session = null; note = ''; touch(); ui?.sync(); v.invalidate(); },
  };
  if (!dom) return run; // tests without a browser: preview, simulate and an idle state

  /* the panel under the stage */
  const el = (tag, css = '', text = '') => { const e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; }, zone = stage.el, box = stage.box;
  const pad = el('div', 'display:flex;flex-direction:column;gap:8px;padding:2px 2px 0'), replies = el('div', 'display:none;gap:8px;touch-action:none'), line = el('div', 'display:none;gap:8px;flex-wrap:wrap'), bar = el('div', 'display:flex;flex-wrap:wrap;gap:8px;align-items:center');
  const field = el('input', 'flex:1 1 140px;min-width:0;min-height:44px;font-size:18px;padding:6px 10px;border:1px solid var(--line-2);border-radius:6px;background:var(--panel);color:var(--ink)'), send = el('button', 'min-height:44px', 'OK');
  field.type = 'text'; for (const [k, x] of Object.entries({ autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Your answer', inputmode: cfg.numeric ? 'numeric' : 'text' })) field.setAttribute(k, x); line.append(field, send);
  const main = el('button'), halt = el('button', '', 'Stop'), wipe = el('button', '', 'Clear my answers'), meter = el('progress', 'flex:1 1 90px;min-width:60px;height:8px;accent-color:var(--c-accent)'), status = el('div', 'font-size:13.5px;line-height:1.45;color:var(--ink-2)'), small = el('div', 'font-size:12px;line-height:1.4;color:var(--ink-3)', [ruleText(rules), repeatText(cfg), PRIVATE].filter(Boolean).join(' '));
  for (const b of [send, main, halt, wipe]) { b.type = 'button'; b.className = 'btn'; } main.className = 'btn primary'; meter.value = 0; meter.setAttribute('aria-label', 'Progress'); status.setAttribute('role', 'status'); bar.append(main, halt, wipe, meter); pad.append(replies, line, bar, status, small); zone.append(pad); if (zone.parentElement) zone.parentElement.style.alignItems = 'flex-start'; // the panels beside it stay put when the buttons come and go
  const vis = (e, on, as = '') => { const d = on ? as : 'none'; if (e.style.display !== d) e.style.display = d; }, put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  const oldTouch = stage.canvas.style.touchAction; let map = new Map(), held = new Set(), drawn = null, inField = null, wasLive = false, calmPress = 0, shownPad = null, lastRecords = 0, trialKey = null, answered = false;

  const reply = (value, t, o) => { if (session?.state !== 'running') return; if (session.answer(value, t, o)) v.invalidate(); after(); };
  after = () => { if (!session) return; if (session.records.length !== lastRecords) { lastRecords = session.records.length; touch(); } if (session.state === 'done' && wasLive) { const s = run.summary; note = `Finished. ${describe(s)}`; ui.leave(); cfg.onEnd?.(run); } ui.sync(); };
  const focusBox = () => { hush = true; box.focus({ preventScroll: true }); hush = false; };
  const setAnswers = (a) => { // buttons, keys and text field of the current phase
    const sig = JSON.stringify(a); if (sig === drawn) return; drawn = sig; map = new Map(); if (replies.contains(document.activeElement)) focusBox(); replies.replaceChildren();
    for (const q of a.list) { for (const k of q.keys ?? []) { const name = k.length === 1 ? k.toLowerCase() : k; map.set(name, q.value); held.add(name); }
      const b = el('button', 'min-height:52px;min-width:0;padding:6px 4px;font-size:15px;flex-direction:row;flex-wrap:wrap;gap:2px 7px;touch-action:none;user-select:none;-webkit-user-select:none;white-space:normal;line-height:1.15;color:var(--ink);border-color:var(--line-2)'); b.type = 'button'; b.className = 'btn'; // fixed colours: a hover colour would point at one of the answers
      if (q.swatch) b.append(el('span', `width:16px;height:16px;border-radius:3px;border:1px solid var(--line-2);background:var(--c-${q.swatch})`)); b.append(el('span', '', q.label ?? String(q.value)));
      const key = q.keys?.[0], name = { ' ': 'space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }[key] ?? key?.toUpperCase(); if (name && name !== String(q.label).toUpperCase()) b.append(el('span', 'font-size:11px;color:var(--ink-3)', name));
      b.addEventListener('pointerdown', (e) => { if (e.button) return; reply(q.value, stamp(e), { input: e.pointerType || 'mouse' }); });
      b.addEventListener('click', (e) => { if (answered) return; reply(q.value, stamp(e), { input: 'keyboard' }); }); replies.append(b); }
    const n = a.list.length, cols = cfg.columns ?? 0; const k = Math.min(cols || n, Math.max(1, n)); replies.style.gridTemplateColumns = `repeat(auto-fit,minmax(max(44px,calc((100% - ${8 * (k - 1)}px) / ${k} - 0.1px)),1fr))`; inField = a.field; vis(send, a.field === 'enter');
  };
  ui = {
    enter() { // a run starts or goes on
      wasLive = true; lastRecords = session.records.length; held = new Set(); drawn = null; trialKey = null; box.tabIndex = 0; box.setAttribute('role', 'application'); box.setAttribute('aria-label', cfg.label ?? 'Picture of the task. The task needs sight of this picture.'); stage.canvas.style.touchAction = 'none';
      ui.sync(); focusBox(); const top = (document.querySelector('.site-header')?.offsetHeight ?? 0) + 8, all = zone.offsetHeight + top <= innerHeight, target = all ? zone : box; target.style.scrollMarginTop = `${top}px`; target.scrollIntoView({ block: all || innerHeight - top < box.offsetHeight + 60 ? 'nearest' : 'start' }); // on a small screen the picture goes to the top, to leave room for the buttons
    },
    leave() { wasLive = false; stage.canvas.style.touchAction = oldTouch; if (zone.contains(document.activeElement) && active()) { ui.sync(); hush = true; main.focus({ preventScroll: true }); hush = false; } box.removeAttribute('tabindex'); box.removeAttribute('role'); box.removeAttribute('aria-label'); ui.sync(); },
    sync() {
      const on = active(); if (on !== shownPad) { shownPad = on; vis(pad, on, 'flex'); } if (!on) return;
      const s = run.state, running = s === 'running', busy = live(), a = running ? answersNow() : null, c = session?.current;
      if (a) setAnswers(a);
      vis(replies, busy && cfg.buttons !== false && replies.childElementCount > 0, 'grid'); if (replies.style.opacity !== (s === 'paused' ? '0.45' : '')) replies.style.opacity = s === 'paused' ? '0.45' : '';
      const wants = busy && !!(a ? a.field : inField); if (!wants && document.activeElement === field) focusBox(); vis(line, wants, 'flex');
      const key = running && c?.kind === 'trial' ? c : null; if (key && key !== trialKey) { trialKey = key; field.value = ''; } if (key && a.field && document.activeElement !== field && zone.contains(document.activeElement)) { hush = true; field.focus({ preventScroll: true }); hush = false; }
      put(main, running ? 'Pause' : s === 'paused' ? 'Continue' : asked ? 'Start all the same' : s === 'idle' ? cfg.startLabel ?? 'Start' : 'Start again'); vis(halt, busy); vis(wipe, !busy && run.records.length > 0); vis(meter, busy, 'block'); vis(small, !busy);
      if (busy) { const p = session.progress; if (meter.max !== p.total) meter.max = p.total; if (meter.value !== p.done) meter.value = p.done; }
      const next = session?.next, brief = busy && next && cfg.brief ? ` ${cfg.brief(next.trial, session.settings)}` : '', left = busy ? session.progress.total - session.progress.done : 0;
      status.setAttribute('aria-live', running ? 'off' : 'polite');
      put(status, running ? `${c?.kind === 'lead' ? `Get ready.${brief}` : next?.practice || c?.entry?.practice ? 'Practice, not counted.' : `${left} to go.`} Stop or Escape ends the run.${run.screen.slow ? ' This page is drawing slowly: many trials may be dropped.' : ''}`
        : s === 'paused' ? `${{ block: 'New block.', rest: 'Time for a rest.' }[session.why] ?? (session.why ? `Paused: ${session.why}.` : 'Paused.')}${brief} ${left} trial${left === 1 ? '' : 's'} to go.`
          : note || (s === 'stopped' ? `Stopped. ${describe(run.summary)}` : [cfg.intro, cfg.motion].filter(Boolean).join(' ')));
      if (s === 'paused' && calmPress !== session) { calmPress = session; main.disabled = true; setTimeout(() => { main.disabled = false; if (!dead && run.state === 'paused' && (zone.contains(document.activeElement) || document.activeElement === document.body)) { hush = true; main.focus({ preventScroll: true }); hush = false; } }, 500); } else if (s !== 'paused') { calmPress = 0; main.disabled = false; }
    },
  };

  /* events: all on this stage or its panel, except leaving the window */
  const off = []; const listen = (on, type, f, o) => { on.addEventListener(type, f, o); off.push(() => on.removeEventListener(type, f, o)); };
  /* A press answers at once and may change the buttons under the finger; a touch then sends its click to the new button. So a
     click counts only on the button where its press began, and on an answer button that press has answered already. Clicks by
     keyboard (detail 0) and by helpers that send no pointer events count as they are. */
  const button = (e) => e.target?.closest?.('button') ?? null; let press; // undefined: no press since the last click; null: a press beside all buttons
  listen(window, 'pointerdown', (e) => { press = button(e); }, true);
  listen(window, 'click', (e) => { const b = button(e), began = press; press = undefined; answered = !!e.detail && began !== undefined; if (answered && b && b !== began && pad.contains(b)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  listen(main, 'click', () => { if (run.state === 'running') run.pause(); else if (run.state === 'paused') run.resume(); else run.start(); });
  listen(halt, 'click', () => run.stop()); listen(wipe, 'click', () => run.clear());
  const submit = (e) => { if (field.value.trim() !== '') { const x = field.value.trim(); field.value = ''; reply(x, stamp(e), { input: 'keyboard' }); } };
  listen(send, 'click', submit); listen(field, 'input', (e) => { if (inField === 'live') reply(field.value, stamp(e), { input: 'keyboard' }); });
  listen(zone, 'keydown', (e) => {
    if (!live()) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); run.stop(); return; }
    if (e.target === field) { e.stopPropagation(); if (e.key === 'Enter' && inField === 'enter' && !e.isComposing) submit(e); return; }
    if (run.state !== 'running' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' '))) return;
    const k = keyOf(e); if (!held.has(k)) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat && map.has(k)) reply(map.get(k), stamp(e), { input: 'keyboard' });
  });
  const place = (e) => { const b = stage.canvas.getBoundingClientRect(); return stage.inv(e.clientX - b.left, e.clientY - b.top); };
  listen(box, 'pointerdown', (e) => { const c = session?.current; if (run.state !== 'running' || cfg.tap === undefined || e.button || c?.kind !== 'trial') return; const [x, y] = place(e), value = typeof cfg.tap === 'function' ? cfg.tap(x, y, c.trial, session.settings) : cfg.tap; if (value != null) reply(value, stamp(e), { input: e.pointerType || 'mouse', x, y }); });
  if (cfg.track) listen(box, 'pointermove', (e) => { if (run.state === 'running') session.trace(stamp(e), ...place(e)); });
  listen(pad, 'mousedown', (e) => { if (live() && e.target !== field) e.preventDefault(); }); // a press beside or on a button keeps the focus where it is
  listen(zone, 'focusout', (e) => { if (!hush && run.state === 'running' && !zone.contains(e.relatedTarget)) run.pause('the focus left the task'); });
  listen(window, 'blur', () => run.pause('the window lost the focus')); listen(document, 'visibilitychange', () => { if (document.hidden) run.pause('the page was hidden'); }); listen(window, 'pagehide', () => run.stop()); listen(window, 'vizpause', () => run.pause('the page paused all pictures'));
  const eye = new IntersectionObserver((list) => { if (list[list.length - 1].intersectionRatio < (inField ? 0.2 : 0.5)) run.pause('the picture left the screen'); }, { threshold: [0, 0.2, 0.5, 1] }); eye.observe(box);
  off.push(() => eye.disconnect());

  /* runs first in every frame of the view, so the picture drawn after it belongs to this frame */
  v.render(() => {
    if (live() && !active()) run.stop('Stopped, because another view was chosen.'); else if (live() && run.stale) run.stop('Stopped, because a setting changed.');
    if (run.state === 'running') { session.frame(frameTime(session.period)); after(); if (run.state === 'running') v.invalidate(); } else ui.sync();
  });
  v.onCleanup(() => { dead = true; if (live()) session.stop(); session = null; for (const f of off) f(); pad.remove(); box.removeAttribute('tabindex'); box.removeAttribute('role'); box.removeAttribute('aria-label'); stage.canvas.style.touchAction = oldTouch; touch(); sims.clear(); });
  return run;
}
