// Models and lists for SPORT 1.5 to 1.8. The lists are our own readings unless a source is named beside them.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 1.5 Contest and chance ── */
/** Chance that the stronger player wins one game: skill decides a share 1 − e (won with chance q), a fair coin the share e. */
export const perGame = (q, e) => q * (1 - e) + e / 2;
const lgamma = (x) => { let s = 0; while (x < 12) { s -= Math.log(x); x++; } const y = 1 / (x * x); return s + (x - 0.5) * Math.log(x) - x + 0.918938533204672742 + (1 / 12 - y * (1 / 360 - y * (1 / 1260 - y / 1680))) / x; };
/** Chance to win a majority of n (odd) independent games, each won with chance p ≥ 1/2. The losing tail is summed. */
export function matchChance(p, n) {
  if (p >= 1) return 1; if (p === 0.5) return 0.5;
  let k = (n - 1) / 2, lose = 0, t = Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p)); const r = (1 - p) / p;
  for (; k >= 0; k--) { lose += t; if (t < lose * 1e-16) break; t *= (k / (n - k + 1)) * r; }
  return 1 - lose;
}
/** The shortest odd match in which the stronger player wins with chance at least goal; null if p = 1/2. */
export function lengthFor(p, goal = 0.95) {
  if (p <= 0.5) return null; let hi = 0; while (matchChance(p, 2 * hi + 1) < goal) hi = hi ? hi * 2 : 1; let lo = hi >> 1; if (hi <= 1) return matchChance(p, 1) >= goal ? 1 : 3;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (matchChance(p, 2 * m + 1) >= goal) hi = m; else lo = m; } return 2 * hi + 1;
}
/** All n games of one match are played, so that the record always has the chosen length. */
export function playMatch(q, e, n, r) { return Array.from({ length: n }, () => { const coin = r() < e; return { coin, won: r() < (coin ? 0.5 : q) }; }); }
export function playMany(q, e, n, count, r) { const p = perGame(q, e); let wins = 0; for (let i = 0; i < count; i++) { let w = 0; for (let k = 0; k < n; k++) if (r() < p) w++; if (2 * w > n) wins++; } return wins; }

export const KINDS = [
  { id: 'agon', name: 'contest', word: 'agôn', color: 'blue' }, { id: 'alea', name: 'chance', word: 'alea', color: 'gold' },
  { id: 'ilinx', name: 'dizziness', word: 'ilinx', color: 'red' }, { id: 'mimicry', name: 'make-believe', word: 'mimicry', color: 'purple' },
];
export const SORTS = { f: 'fundamental', c: 'contingent', x: 'forbidden' };
/** Caillois’ sorting of the six pairs, after Henricks 2010, p. 173, with a case to argue about. */
export const PAIRS = [
  { a: 0, b: 1, sort: 'f', test: 'Card games: the deal is luck, the play is skill.', from: 'our case' },
  { a: 3, b: 2, sort: 'f', test: 'Mask and panic together in festivals.', from: 'Caillois’ case' },
  { a: 0, b: 3, sort: 'c', test: 'A costume contest; fans who live the match as if they played.', from: 'Caillois’ cases' },
  { a: 1, b: 2, sort: 'c', test: 'The giddy surrender of a gambler to luck.', from: 'Caillois’ case' },
  { a: 0, b: 2, sort: 'x', test: 'A downhill race: contest with vertigo, or against it?', from: 'our case' },
  { a: 3, b: 1, sort: 'x', test: 'A role-playing game where dice decide what your hero can do.', from: 'our case' },
];
/** Does every kind have exactly one partner of each sort? list: six sorts, null where undecided. */
export function onePartnerEach(list) { if (list.some((s) => !s)) return null; return KINDS.every((_, k) => Object.keys(SORTS).every((s) => PAIRS.filter((p, i) => list[i] === s && (p.a === k || p.b === k)).length === 1)); }
/** Activities: kind (index in KINDS) and place from 0 (free improvisation) to 10 (strict rules). First places are ours; * marks examples Henricks reports from Caillois. */
export const ACTIVITIES = [
  ['tag', 0, 3], ['chess', 0, 9], ['oil wrestling, Kırkpınar', 0, 7], ['downhill ski race', 0, 8], ['counting-out rhyme', 1, 4], ['lottery', 1, 8], ['roulette', 1, 9], ['playing cowboys*', 3, 1], ['carnival masks*', 3, 4], ['role-play with dice', 3, 7], ['a play on a stage', 3, 9], ['spinning on the spot', 2, 1], ['fairground ride*', 2, 4], ['high-wire act*', 2, 6], ['your childhood game', null, 5],
].map(([name, kind, rule]) => ({ name, kind, rule }));
export const third = (x) => (x < 10 / 3 ? 0 : x <= 20 / 3 ? 1 : 2);

/* ── 1.6 Huizinga’s marks ── */
/** Two definitions in Homo ludens; the numbering is ours. */
export const DEFS = {
  p41: { label: 'summing-up, p. 41', marks: ['free', '“not meant”, outside ordinary life', 'no material gain', 'set bounds of time and place', 'orderly, by rules', 'secrecy or disguise'] },
  p56: { label: 'shorter form, p. 56', marks: ['voluntary', 'set bounds of time and place', 'rules freely accepted, yet binding', 'its goal lies in itself', 'tension and joy', 'a sense of being “other”'] },
};
/** Ticks: 1 or 0. In h, H = Huizinga’s own text says so (pages in the lesson), o = our reading. play: our first verdict, before counting. */
export const CASES = [
  { name: 'young dogs romping', play: true, p41: [1, 1, 1, 0, 1, 0], h41: 'HHooHo', p56: [1, 0, 1, 1, 1, 1], h56: 'HoHoHH' },
  { name: 'roulette', play: true, p41: [1, 1, 0, 1, 1, 0], h41: 'oHHooo', p56: [1, 1, 1, 0, 1, 1], h56: 'oooHoH' },
  { name: 'carnival', play: true, p41: [1, 1, 1, 1, 0, 1], h41: 'oHoooo', p56: [1, 1, 0, 1, 1, 1], h56: 'oooooH' },
  { name: 'professional match', play: true, p41: [0, 0, 0, 1, 1, 0], h41: 'oHoooo', p56: [0, 1, 1, 0, 1, 0], h56: 'oooooH' },
  { name: 'stock exchange', play: false, p41: [1, 0, 0, 1, 1, 0], h41: 'oHHooo', p56: [1, 1, 1, 0, 1, 0], h56: 'oooHoH' },
  { name: 'lawsuit', play: false, p41: [0, 1, 0, 1, 1, 1], h41: 'oHoHHH', p56: [0, 1, 1, 0, 0, 1], h56: 'oHHooH' },
  { name: 'surgical operation', play: false, p41: [0, 0, 0, 1, 1, 1], h41: 'oooooo', p56: [0, 1, 0, 0, 0, 1], h56: 'oooooo' },
  { name: 'tax return', play: false, p41: [0, 0, 0, 0, 1, 0], h41: 'oooooo', p56: [0, 0, 0, 0, 0, 0], h56: 'oooooo' },
  { name: 'washing up', play: false, p41: [0, 0, 0, 0, 0, 0], h41: 'oooooo', p56: [0, 0, 0, 0, 0, 0], h56: 'oooooo' },
];
export const count = (row) => row.reduce((a, b) => a + b, 0);
/** Cases where “at least need marks” and the verdict disagree. */
export const misfits = (ticks, play, need) => ticks.flatMap((row, i) => (count(row) >= need) === play[i] ? [] : [i]);
const bits = (n) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
/**
 * Which verdict lists could a count reproduce? sheets: the tick sheets on offer. need: a number, or null when it may be chosen afterwards (1 to 6).
 * drop: marks may be left out. flips: ticks that may be changed. Lists are bit masks: bit i set = case i is called play.
 * rule[mask] = {sheet, keep, need, flips} of the first (simplest) way found.
 */
export function reach(sheets, { need = null, drop = false, flips = 0 }) {
  const n = sheets[0].length, size = 1 << n, rule = Array(size).fill(null), cost = new Uint8Array(size);
  const keeps = drop ? Array.from({ length: 63 }, (_, i) => 63 - i).sort((a, b) => bits(b) - bits(a)) : [63];
  sheets.forEach((T, sheet) => { const code = T.map((row) => row.reduce((a, x, j) => a | (x << j), 0));
    for (const keep of keeps) { const m = bits(keep), c = code.map((x) => bits(x & keep)); for (const k of need == null ? [1, 2, 3, 4, 5, 6] : [need]) { if (k > m) continue;
      cost[0] = c.reduce((a, x) => Math.min(99, a + Math.max(0, x - k + 1)), 0); if (cost[0] <= flips && (!rule[0] || rule[0].flips > cost[0])) rule[0] = { sheet, keep, need: k, flips: cost[0] };
      for (let s = 1; s < size; s++) { const i = 31 - Math.clz32(s & -s), z = cost[s & (s - 1)] - Math.max(0, c[i] - k + 1) + Math.max(0, k - c[i]); cost[s] = z; if (z <= flips && (!rule[s] || rule[s].flips > z)) rule[s] = { sheet, keep, need: k, flips: z }; } } } });
  return { rule, hits: rule.reduce((a, r) => a + (r ? 1 : 0), 0), size };
}
export const maskOf = (play) => play.reduce((a, x, i) => a | (x ? 1 << i : 0), 0);

/* ── 1.7 Families ── */
/**
 * Answers (ours): obj an object is played; run a runner scores while others chase the object; still the aim is a standing mark (nearness or a hit);
 * enter you may enter the rival’s ground while the object is live; block a rival may touch or move the object between your turns;
 * half each side has its own ground; body a person is the target; touch rivals touch or hold each other. tool: what moves the object. pub: the printed family.
 */
const G = (id, name, place, plan, a, tool, pub = null) => ({ id, name, place, plan, tool, pub, obj: 0, run: 0, still: 0, enter: 0, block: 0, half: 0, body: 0, touch: 0, ...Object.fromEntries(a.split(' ').filter(Boolean).map((k) => [k, 1])) });
export const GAMES = [
  G('football', 'football', 'worldwide', 'field', 'obj enter block half', 'foot', 'invasion'),
  G('sepak', 'sepak takraw', 'Southeast Asia', 'net3', 'obj block half', 'foot', null),
  G('golf', 'golf', 'worldwide', 'golf', 'obj still', 'stick', 'target'),
  G('pesis', 'pesäpallo', 'Finland', 'zigzag', 'obj run block', 'stick', null),
  G('kabaddi', 'kabaddi', 'South Asia', 'raid', 'enter half touch', 'none', null),
  G('squash', 'squash', 'worldwide', 'wall', 'obj block', 'stick', 'net/wall'),
  G('curling', 'curling', 'worldwide', 'curling', 'obj still block', 'hand', 'target'),
  G('kokboru', 'kok boru', 'Kyrgyzstan', 'horse', 'obj enter block half', 'hand', null),
  G('ulama', 'ulama', 'Sinaloa, Mexico', 'line', 'obj block half', 'foot', null),
  G('cricket', 'cricket', 'worldwide', 'cricket', 'obj run block', 'stick', 'striking'),
  G('dodgeball', 'dodgeball', 'worldwide', 'dodge', 'obj block half body', 'hand', 'moving target'),
  G('oil', 'oil wrestling', 'Kırkpınar, Türkiye', 'wrestle', 'enter touch', 'none', null),
  G('hurling', 'hurling, camogie', 'Ireland', 'posts', 'obj enter block half', 'stick', null),
  G('archery', 'archery', 'worldwide', 'archery', 'obj still', 'hand', 'target'),
  G('lapta', 'lapta', 'Russia', 'lapta', 'obj run block', 'stick', null),
  G('volleyball', 'volleyball', 'worldwide', 'net', 'obj block half', 'hand', 'net/wall'),
  G('khokho', 'kho kho', 'South Asia', 'kho', 'enter touch', 'none', null),
  G('shagai', 'knuckle-bone shooting', 'Mongolia', 'bones', 'obj still', 'hand', null),
  G('jaialai', 'jai alai', 'Basque origin', 'fronton', 'obj block', 'stick', 'net/wall'),
  G('chovqan', 'chovqan', 'Azerbaijan', 'arcs', 'obj enter block half', 'stick', null),
  G('oina', 'oină', 'Romania', 'oina', 'obj run block', 'stick', null),
  G('swimming', 'swimming', 'worldwide', 'lanes', '', 'none', 'competing'),
  G('bocce', 'bocce', 'Italian origin', 'bocce', 'obj still block', 'hand', 'target'),
  G('baseball', 'baseball', 'worldwide', 'diamond', 'obj run block', 'stick', 'striking'),
];
export const TRAY = {
  none: 'outside: no object', race: 'race (“competing”)', body: 'rival held or tagged', strike: 'strike and field', target: 'target', moving: 'moving target', invade: 'invasion', net: 'net or wall', divided: 'divided court', wall: 'shared court (wall)', rest: 'no question left',
  stick: 'stick, bat or racket', hand: 'hand or bow', foot: 'foot, hip or body',
};
export const QUESTIONS = { obj: 'Is an object played?', run: 'Does a runner score while others chase it?', still: 'Is the aim a mark that stands still?', enter: 'May you enter the rival’s ground?' };
/** Our rule. on: the questions asked; late: “may a rival touch it between your turns?” is asked before the standing mark. Returns the tray and the path of [question, answer]. */
export function trayOf(g, on = {}, late = false) {
  const q = { obj: true, run: true, still: true, enter: true, half: false, body: false, kind: false, ...on }, path = [], ask = (k) => { path.push([k, !!g[k]]); return !!g[k]; };
  const end = (tray) => ({ tray, path });
  if (q.obj && !ask('obj')) return end(q.kind ? (g.touch ? 'body' : 'race') : 'none');
  if (q.run && ask('run')) return end('strike');
  if (q.body && ask('body')) return end('moving');
  const mark = () => q.still && ask('still');
  if (!late && mark()) return end('target');
  if (q.enter && ask('enter')) return end('invade');
  if (late) { if (!q.enter && !q.still) return end('rest'); if (g.obj && g.block) return end(q.half ? (g.half ? 'divided' : 'wall') : 'net'); if (mark()) return end('target'); }
  if (!q.enter) return end('rest');
  return end(q.half ? (g.half ? 'divided' : 'wall') : 'net');
}
/** Pairs of games whose printed family is known: how many printed-together pairs are split, how many printed-apart pairs share a tray? */
export function pairCheck(tray) {
  const P = GAMES.filter((g) => g.pub), z = { together: 0, split: 0, apart: 0, mixed: 0, cases: [] };
  P.forEach((a, i) => P.slice(i + 1).forEach((b) => { const same = tray(a) === tray(b); if (a.pub === b.pub) { z.together++; if (!same) z.split++; } else { z.apart++; if (same) { z.mixed++; z.cases.push([a.name, b.name]); } } })); return z;
}

/* ── 1.8 Three judges ── */
export const JUDGES = [['letter', 'Letter'], ['custom', 'Custom'], ['point', 'Point']];
export const YES = 'yes', NO = 'no', OPEN = 'open';
const v = (r, why, src = false) => ({ r, why, src });
/**
 * Five cases. s: the situation (steps), r: the rule text (2 steps), c: the custom (2 steps); w: what the third judge takes the game to be for (0 excellence only, 1 play and inclusion too).
 * Each judge returns {r: yes | no | open, why, src}. src: the source itself says so; otherwise it is our reading in that judge’s manner.
 */
export const DISPUTES = [
  { id: 'hurt', name: 'a rival lies hurt', where: 'Football. Law 5 as printed for 2026/27.', ask: 'May you play on and score?',
    s: ['slight injury', 'serious injury'], r: ['Law 5 as it is', 'invented: stop for any injury'], c: ['kick it out for the hurt', 'both sides agreed: play on'],
    letter: (s, r) => (r ? v(NO, 'This invented law stops play for every injury.') : s ? v(NO, 'Law 5: the referee stops play if a player is seriously injured.', true) : v(YES, 'Law 5 lets play go on when a player is only slightly injured.', true)),
    custom: (s, r, c) => (c ? (s ? v(OPEN, 'They agreed to play on, but hardly with this in mind.') : v(YES, 'The usual custom was set aside by both sides.')) : v(NO, 'No rule asks for it, but players put the ball out so that help can come.', true)),
    point: (s, r, c, w) => (s ? v(NO, 'A goal while a player needs a doctor shows no football skill.') : w ? v(NO, 'If the match is also play among partners, helping comes first.') : v(OPEN, 'Scoring against ten players proves little; stopping for each fall rewards acting.')) },
  { id: 'runout', name: 'the early runner', where: 'Cricket. The non-striker leaves the ground too soon.', ask: 'May the bowler run them out?',
    s: ['before the final stride', 'in the stride, arm rising', 'arm past its highest'], r: ['wording since Jan 2023', 'wording 2000–2017'], c: ['here a warning comes first', 'no such custom here'],
    letter: (s, r) => (s === 2 ? v(NO, r ? 'Safe since the bowler entered the final stride.' : 'Law 38.3: no longer possible once the arm has passed its highest point.', true) : r && s === 1 ? v(NO, 'Then, runners were safe once the back foot had landed.', true) : v(YES, r ? 'Then too: possible before the final stride.' : 'Law 38.3 allows it, and no warning has ever been required.', true)),
    custom: (s, r, c) => (s === 2 || (r && s === 1) ? v(NO, 'Custom adds a courtesy to this rule. It does not add a dismissal.') : c ? v(YES, 'Without such a custom nothing speaks against the Law.') : v(NO, 'In some countries a warning is expected. None was given.', true)),
    point: (s, r, c, w) => (s === 2 ? v(NO, 'The bowler should now bowl; waiting on would be a trap.') : w ? v(OPEN, 'The runner steals ground, but the ball that all came to play is never bowled.') : v(YES, 'Leaving early gains a run that no running has earned.')) },
  { id: 'mack', name: 'the forgotten rule', where: 'Baseball. Louisville against Brooklyn, 1887.', ask: 'Does the team-mate’s run count?',
    s: ['blocker still a runner', 'blocker has just scored'], r: ['rules of 1887', 'rules after the change'], c: ['nobody has met this', 'imagined: all teams do it'],
    letter: (s, r) => (!s ? v(NO, 'Base runners were forbidden to hinder a fielder.', true) : r ? v(NO, 'Now those who are no longer runners are named as well.', true) : v(YES, 'After scoring, Reddy Mack was no longer a runner. No rule covered it.', true)),
    custom: (s, r, c) => (c ? v(YES, 'If everybody did it, usage would allow it, however rough.') : s && !r ? v(OPEN, 'A thing nobody has met has no custom.') : v(NO, 'Players keep to the plain rule.')),
    point: () => v(NO, 'Baseball tests running, batting, throwing and catching, not wrestling.', true) },
  { id: 'own', name: 'the own goal', where: 'Football. Barbados against Grenada, Caribbean Cup, 1994.', ask: 'Score an own goal on purpose?',
    s: ['to force extra time', 'to go through by losing'], r: ['the cup’s rule of 1994', 'invented: ban on such goals'], c: ['no custom known to us', 'imagined: always attack'],
    letter: (s, r) => (r ? v(NO, 'This invented rule forbids it.') : v(YES, s ? 'Grenada could lose by one and still go through. No rule was in the way.' : 'No rule was broken, and the golden goal counted double.')),
    custom: (s, r, c) => (c ? v(NO, 'All sides here have understood: you attack the other goal.') : v(OPEN, 'We read no source that tells what players then expected.')),
    point: (s, r, c, w) => (w ? v(OPEN, 'The press told of laughter, and of a coach who felt cheated.') : v(NO, 'Football tests scoring against the others. Here that is turned round.')) },
  { id: 'serve', name: 'the underarm serve', where: 'Tennis, with a rule borrowed from cricket to compare.', ask: 'May the server strike underarm?',
    s: ['to surprise the rival', 'because a shoulder hurts'], r: ['tennis: no rule against it', 'as in cricket: if agreed before'], c: ['it is seen as disrespect', 'both agreed before the match'],
    letter: (s, r, c) => (!r ? v(YES, 'No rule of tennis forbids it.', true) : c ? v(YES, 'Such a rule hands the question to the players, and they agreed.') : v(NO, 'Cricket’s Law 21.1.2 allows underarm bowling only by agreement before the match.', true)),
    custom: (s, r, c) => (c ? v(YES, 'Both sides have settled it.') : s ? v(OPEN, 'Is it still an insult if the server can do no other?') : v(NO, 'Convention treats it as disrespect to the rival.', true)),
    point: (s, r, c, w) => (s || w ? v(YES, w ? 'It lets more people play, and the rival still has to answer.' : 'The rally still tests both players.') : v(OPEN, 'A test of alertness, or a trick to avoid the test?')) },
];
export const verdicts = (d, f) => JUDGES.map(([k]) => d[k](f.s, f.r, f.c, f.w));
/** For each judge and each fact: in how many of the comparable settings does a change of this fact alone change the verdict? */
export function listens(d) {
  const K = ['s', 'r', 'c', 'w'], dim = { s: d.s.length, r: 2, c: 2, w: 2 }, out = JUDGES.map(() => K.map(() => [0, 0]));
  const all = []; for (let s = 0; s < dim.s; s++) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) for (let w = 0; w < 2; w++) all.push({ s, r, c, w });
  for (const f of all) K.forEach((k, j) => { for (let x = f[k] + 1; x < dim[k]; x++) { const a = verdicts(d, f), b = verdicts(d, { ...f, [k]: x }); a.forEach((z, i) => { out[i][j][1]++; if (z.r !== b[i].r) out[i][j][0]++; }); } });
  return { out, all, agree: all.filter((f) => { const z = verdicts(d, f); return z.every((y) => y.r === z[0].r); }).length };
}
const poisson = (mu, n) => { const p = [Math.exp(-mu)]; for (let k = 1; k <= n; k++) p.push((p[k - 1] * mu) / k); return p; };
/**
 * A side leads by d with t minutes left, needs to win by two, and each side scores at the steady rate g per 90 minutes.
 * h: chance to score the golden goal. double: that goal counts as two. tie: extra chance that the rival breaks a level score on purpose before the whistle.
 */
export function goThrough(d, t, { g = 1.35, h = 0.5, double = true, tie = 0 } = {}) {
  const P = poisson((g * t) / 90, 40); let up = 0, level = 0; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const w = P[i] * P[j], e = d + i - j; if (e >= 2) up += w; else if (e === 0) level += w; }
  return up + (double ? h * level * (1 - tie) : 0);
}
export const playOn = (t, o = {}) => goThrough(1, t, o), ownGoal = (t, o = {}) => goThrough(0, t, o);
/** Minutes left at which the two plans are equally good; null if one is better all through 90 minutes. */
export function evenAt(o) { const f = (t) => ownGoal(t, o) - playOn(t, o); if (f(0) <= 0) return null; let a = 0, b = 90; if (f(90) > 0) return 90; for (let i = 0; i < 45; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; }
