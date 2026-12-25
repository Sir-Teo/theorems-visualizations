// Models and case lists for SPORT 1.1 to 1.4. Codings marked "ours" are readings by the authors of this page, not data.

/* ── 1.1 the running track ── */
export const TRACK = { straight: 84.39, radius: 36.8, speed: 7 };
/** A point of the running line, s metres after the start; the finish lies 200 m on, diagonally opposite. */
export function trackPoint(s) {
  const { straight: L, radius: R } = TRACK;
  if (s <= L) return [-L / 2 + s, -R];
  const a = (s - L) / R; return [L / 2 + R * Math.sin(a), -R * Math.cos(a)];
}
export const HALF = TRACK.straight + Math.PI * TRACK.radius;
/** The route pulled from the running line (cut = 0) to the straight line across the grass (cut = 1). */
export function route(cut, n = 600) {
  const a = trackPoint(0), b = trackPoint(HALF), p = [];
  for (let i = 0; i <= n; i++) { const u = i / n, t = trackPoint(u * HALF), c = [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]; p.push([t[0] + cut * (c[0] - t[0]), t[1] + cut * (c[1] - t[1])]); }
  return p;
}
export const length = (p) => { let d = 0; for (let i = 1; i < p.length; i++) d += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return d; };
/** Three readings of the attitude (Hurka 2019, as the Stanford entry reports them): accept the rules; for the activity itself; for its difficulty. */
export const MOTIVES = {
  hard: { label: 'you want it to be hard', say: 'for the difficulty itself', reads: ['y', 'y', 'y'] },
  joy: { label: 'you enjoy the running', say: 'for the running itself, not for its difficulty', reads: ['y', 'y', 'n'] },
  pay: { label: 'you are paid', say: 'for pay', reads: ['y', 'n', 'n'] },
  seen: { label: 'only while someone looks', say: 'only while someone looks', reads: ['n', 'n', 'n'] },
};
export function raceParts(barrier, motive, cut) {
  const onGrass = cut > 0, rule = barrier === 'rule';
  const reads = !rule ? null : onGrass ? ['n', 'n', 'n'] : MOTIVES[motive].reads;
  return { goal: 'y', means: rule && onGrass ? 'n' : 'y', rules: rule ? 'y' : 'n', reads };
}

/* ── 1.1 the four parts ── */
export const PARTS = ['goal', 'means', 'rules', 'attitude'];
/** Do the parts stand, by our reading? y yes, n no, ? disputed. `off` holds what is left when one part is switched off. */
export const ACTIVITIES = [
  { key: 'golf', name: 'golf', parts: ['y', 'y', 'y', 'y'], as: 'You must get a ball into a hole, with clubs only, and you accept that so that there can be golf.', off: ['You swing a club and the ball flies. There is no hole and nothing to reach.', 'You may carry the ball to the hole and drop it in by hand.', 'You happen to use a club today. Nothing says that you must.', 'You use the club only because someone is watching. Alone, you would drop the ball in.'], note: '' },
  { key: 'kabaddi', name: 'kabaddi', parts: ['y', 'y', 'y', 'y'], as: 'A raider must touch a rival and get home across the middle line, all while chanting “kabaddi” without a break.', off: ['The raider crosses over, chants and walks back. Nobody is to be touched.', 'The raider may stop chanting, rest and breathe among the rivals for as long as they like.', 'Someone chants, some people run. Nothing says what a touch means.', 'The raider would stop chanting at once if the referee could not hear it.'], note: '' },
  { key: 'chess', name: 'chess', parts: ['?', 'y', 'y', 'y'], as: 'You must trap the rival king, moving each piece only in its own way.', off: ['Pieces are moved by the rules, but no position counts as the end.', 'You may lift the rival king off the board with your hand.', 'Pieces are pushed about. Any piece may go to any square.', 'You would shift a piece whenever the rival looked away.'], note: 'Can “checkmate” be described without the rules of chess? If not, is it a goal that comes before the game? No source read here settles it.' },
  { key: 'tag', name: 'tag', parts: ['?', '?', 'y', 'y'], as: 'One child is “It”. The others run away; whoever is touched is “It” next.', off: ['Children run about. Nobody is chased and nobody needs to get away.', 'Every way of not being touched is allowed: hide at home, or take a bus.', 'Touching someone has no effect. Nobody becomes “It”.', 'You run only because you are afraid of the other child.'], note: 'Maundrell sees no plain goal in tag, and running away is about the best means there is. Then tag is no game, or the test is wrong.' },
  { key: 'work', name: 'a working day', parts: ['y', 'n', 'y', 'n'], as: 'You have a job to finish. The rules of the office are there to help it get done, and you are paid.', off: ['You sit in the office with nothing to get done.', 'Even the helpful rules go: everybody does the job in any way they like.', 'No rules are left, only habits.', 'You keep the rules for the pay alone.'], note: 'Its rules are meant to help reach the end; in a game they stand in the way.' },
];
/** state 0: as it is; 1 to 4: that part switched off. */
export const partsAt = (a, state) => ACTIVITIES[a].parts.map((p, i) => (i === state - 1 ? 'n' : p));
export const all = (list) => (list.includes('n') ? 'n' : list.includes('?') ? '?' : 'y');

/* ── 1.2 the two definitions ── */
export const GATES = ['goal', 'permit', 'scope', 'better', 'reason'];
const RANK = { n: 0, '?': 1, y: 2 };
/** Our answers for each case. contest: does the activity have a winner? */
export const CASES = [
  { key: 'cut', name: 'the short cut', tell: 'A race round the track. One runner cuts across the grass. Is this runner playing?', a: ['y', 'n', 'y', 'y', 'y'], contest: 'y', note: 'The runner uses a means the rules forbid. On Suits’ later account you cannot break the rules and play at the same time. Critics reply that then every foul would end the game (Stanford entry). The case is ours.' },
  { key: 'climb', name: 'the mountain', tell: 'Someone climbs a mountain. There is an easier way to the summit.', a: ['y', 'y', 'y', 'y', 'y'], contest: 'n', note: 'Peter King: Suits has to call this a game, and that is a fault, because a game needs a contest. Suits asks for none. (Reported by Maundrell.)' },
  { key: 'tag', name: 'tag', tell: 'Children play tag until they are tired of it.', a: ['?', 'y', '?', '?', 'y'], contest: '?', note: 'Maundrell: no plain goal, no winner, and running away is about the most efficient means. Either tag is no game, or Wittgenstein was right.' },
  { key: 'cops', name: 'cops and robbers', tell: 'Children make believe that they are police and thieves, and invent the story as they go.', a: ['?', 'y', '?', '?', 'y'], contest: 'n', note: 'Suits calls it an “open game”: its goal is to keep the game going. Maundrell finds that one of the least satisfactory parts of the analysis. C. Thi Nguyen puts make-believe in a class of its own, but still among games.' },
  { key: 'crawl', name: 'the useless rule', tell: 'A race across a field. The only rule: nobody may run backwards.', a: ['y', 'y', 'y', 'n', 'y'], contest: 'y', note: 'The rule narrows the choice of means, but forbids nothing that would help. By our answers 1967 lets the race in and 1978 does not. The case is ours.' },
  { key: 'pupil', name: 'the pupil', tell: 'A pupil is made to run in the school race and does it to avoid trouble.', a: ['y', 'y', 'y', 'y', 'n'], contest: 'y', note: 'The rules are not accepted for the sake of the race. The short form of 1978 speaks of a “voluntary attempt”. If merely keeping the rules is enough, the pupil plays.' },
  { key: 'pro', name: 'the tired professional', tell: 'A professional keeps every rule, but it has all become a matter of money.', a: ['y', 'y', 'y', 'y', '?'], contest: 'y', note: 'Hurka: this player still plays a game in the societal sense, not in the personal one. The Stanford entry puts the reading that lets them play, whatever their motive, at the core of formalism.' },
  { key: 'trade', name: 'the trader', tell: 'A trader buys and sells by the rules of the stock exchange.', a: ['y', 'y', 'y', 'n', 'n'], contest: 'y', note: 'Maundrell: such rules are meant to help reach the ends, so this only looks like a game. The rules forbid some trades, which is why the wider clause of 1967 holds.' },
  { key: 'driver', name: 'the driver', tell: 'A driver keeps to the road, although the way across the park is shorter.', a: ['y', 'y', 'y', 'y', 'n'], contest: 'n', note: 'Goal, limits and even the forbidden short cut are all there. Only the reason is missing: the rule is accepted for safety. The case is ours.' },
  { key: 'cheat', name: 'the patient cheat', tell: 'A player would break the rules whenever nobody looks. In this match the chance never comes.', a: ['y', 'y', 'y', 'y', 'n'], contest: 'y', note: 'On Suits’ account this person only seems to play: the willingness to break the rules is enough (Stanford entry).' },
  { key: 'stones', name: 'the white stones', tell: 'A walker with no destination steps on white stones only, just to do it.', a: ['n', 'y', 'y', '?', 'y'], contest: 'n', note: 'There is a limit and the right reason, but nothing to bring about. Without a goal it is unclear what “more efficient” would mean. The case is ours.' },
];
/** If better ways are forbidden, the choice of means is narrower: `better` can never stand higher than `scope`. */
export function answer(a, gate, value) {
  const b = [...a], i = GATES.indexOf(gate); b[i] = value;
  if (gate === 'better' && RANK[b[2]] < RANK[value]) b[2] = value;
  if (gate === 'scope' && RANK[b[3]] > RANK[value]) b[3] = value;
  return b;
}
/** The clause whose answer `answer` changes along with the one given, or null. */
export const alsoChanged = (a, gate, value) => { const b = answer(a, gate, value); return GATES.find((g, i) => g !== gate && a[i] !== b[i]) ?? null; };
/** Verdict of one wording. Clauses in `drop` are left out; contest adds King’s demand. */
export function verdict(a, wording = '1967', { drop = [], contest = null } = {}) {
  const use = [['goal', a[0]], ['permit', a[1]], ['limit', wording === '1967' ? a[2] : a[3]], ['reason', a[4]]].filter(([k]) => !drop.includes(k)).map((x) => x[1]);
  if (contest !== null) use.push(contest);
  return all(use);
}

/* ── 1.3 king and pawn against king ── */
const ADJ = Array.from({ length: 64 }, (_, a) => { const o = []; for (let dr = -1; dr <= 1; dr++) for (let df = -1; df <= 1; df++) { const f = (a % 8) + df, r = (a >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) o.push(8 * r + f); } return o; });
const NEAR = new Uint8Array(4096); ADJ.forEach((l, a) => l.forEach((b) => { NEAR[a * 64 + b] = 1; }));
const hits = (p, s) => (s >> 3) === (p >> 3) + 1 && Math.abs((s % 8) - (p % 8)) === 1;
const LINES = [[1, 0], [-1, 0], [0, 1], [0, -1]], QUEEN = [...LINES, [1, 1], [1, -1], [-1, 1], [-1, -1]];
function rays(q, wk, dirs) { const o = new Set(); for (const [df, dr] of dirs) { let f = (q % 8) + df, r = (q >> 3) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8) { const s = 8 * r + f; o.add(s); if (s === wk) break; f += df; r += dr; } } return o; }
/** What a promotion on q brings White: 1 win, 0 draw (the new piece is taken at once, or stalemate when that draws). */
export function promotes(wk, q, bk, wins) {
  for (const dirs of [QUEEN, LINES]) {
    const at = rays(q, wk, dirs), flee = ADJ[bk].filter((s) => !at.has(s) && !NEAR[s * 64 + wk] && s !== wk);
    if (flee.includes(q)) continue; if (!flee.length && !at.has(bk) && !wins) continue; return 1;
  }
  return 0;
}
const legal = (wk, bk, p) => wk !== bk && wk !== p && bk !== p && !NEAR[wk * 64 + bk];
const solved = new Map();
/**
 * Exact result for one pawn square p (a White pawn on ranks 2 to 7) and all king squares. wins: does stalemate win for the side that gives it?
 * W, B: with White or Black to move, 0 if White does not win, else the step in which the win was found. LW, LB: 1 where Black wins (only possible if stalemate wins).
 */
export function solve(p, wins) {
  const key = p * 2 + (wins ? 1 : 0); if (solved.has(key)) return solved.get(key);
  const rank = p >> 3, W = new Uint8Array(4096), B = new Uint8Array(4096), LW = new Uint8Array(4096), LB = new Uint8Array(4096), q = p + 8, next = rank < 6 ? solve(q, wins) : null, jump = rank === 1 ? solve(q + 8, wins) : null;
  const left = new Uint8Array(4096).fill(255), hit = new Uint8Array(64), queue = [], lost = []; for (let s = 0; s < 64; s++) hit[s] = hits(p, s) ? 1 : 0;
  const kingMoves = (wk, bk) => { let n = 0; for (const s of ADJ[wk]) if (s !== p && !NEAR[s * 64 + bk]) n++; return n; };
  for (let wk = 0; wk < 64; wk++) for (let bk = 0; bk < 64; bk++) {
    if (!legal(wk, bk, p)) continue; const at = wk * 64 + bk;
    if (!hit[bk]) {
      const free = q !== wk && q !== bk, leap = free && jump && q + 8 !== wk && q + 8 !== bk;
      if (free && (rank === 6 ? promotes(wk, q, bk, wins) : next.B[at] || (leap && jump.B[at]))) { W[at] = 1; queue.push([at, true]); }
      if (wins && !free && !kingMoves(wk, bk)) { LW[at] = 1; lost.push([at, true]); }
    }
    let take = false, n = 0; for (const s of ADJ[bk]) { if (NEAR[s * 64 + wk] || hit[s]) continue; if (s === p) take = true; else n++; }
    if (take) left[at] = 200; else if (n) left[at] = n; else if (hit[bk] || wins) { B[at] = 1; queue.push([at, false]); }
  }
  for (let i = 0; i < queue.length; i++) { const [at, white] = queue[i], wk = at >> 6, bk = at & 63, step = Math.min(250, (white ? W : B)[at] + 1); // work backwards from the wins, nearest first
    if (white) { for (const s of ADJ[bk]) { const x = wk * 64 + s; if (legal(wk, s, p) && left[x] < 200 && --left[x] === 0) { B[x] = step; queue.push([x, false]); } } }
    else if (!hit[bk]) for (const s of ADJ[wk]) { const x = s * 64 + bk; if (legal(s, bk, p) && !W[x]) { W[x] = step; queue.push([x, true]); } } }
  if (wins) { // the few positions in which White is stalemated or driven there
    const doomed = (at) => { const wk = at >> 6, bk = at & 63, free = q !== wk && q !== bk; if (!legal(wk, bk, p) || hit[bk] || LW[at] || W[at] || (free && rank === 6)) return; for (const s of ADJ[wk]) if (s !== p && !NEAR[s * 64 + bk] && !LB[s * 64 + bk]) return; if (free && (!next.LB[at] || (jump && q + 8 !== wk && q + 8 !== bk && !jump.LB[at]))) return; LW[at] = 1; lost.push([at, true]); };
    if (next) for (let at = 0; at < 4096; at++) if (next.LB[at]) doomed(at);
    for (let i = 0; i < lost.length; i++) { const [at, white] = lost[i], wk = at >> 6, bk = at & 63; if (white) { for (const s of ADJ[bk]) { const x = wk * 64 + s; if (legal(wk, s, p) && !LB[x]) { LB[x] = 1; lost.push([x, false]); } } } else for (const s of ADJ[wk]) doomed(s * 64 + bk); }
  }
  const out = { W, B, LW, LB }; solved.set(key, out); return out;
}
/** Value for White of a position { wk, bk, p, turn: 'w' | 'b' }: 1 win, 0 draw, −1 loss; null if it is not a legal position. */
export function value({ wk, bk, p, turn }, wins) { if (!legal(wk, bk, p) || (turn === 'w' && hits(p, bk))) return null; const t = solve(p, wins), at = wk * 64 + bk; return turn === 'w' ? (t.W[at] ? 1 : t.LW[at] ? -1 : 0) : t.B[at] ? 1 : t.LB[at] ? -1 : 0; }
/** White’s legal moves with their values. */
export function whiteMoves({ wk, bk, p }, wins) {
  const o = [], at = wk * 64 + bk, q = p + 8;
  for (const s of ADJ[wk]) if (s !== p && !NEAR[s * 64 + bk]) o.push({ piece: 'king', to: s, v: value({ wk: s, bk, p, turn: 'b' }, wins), step: solve(p, wins).B[s * 64 + bk] });
  if (q !== wk && q !== bk) { if (q >= 56) o.push({ piece: 'pawn', to: q, v: promotes(wk, q, bk, wins), step: 0, end: true }); else { o.push({ piece: 'pawn', to: q, v: value({ wk, bk, p: q, turn: 'b' }, wins), step: 0 }); if (p >> 3 === 1 && q + 8 !== wk && q + 8 !== bk) o.push({ piece: 'pawn', to: q + 8, v: value({ wk, bk, p: q + 8, turn: 'b' }, wins), step: 0 }); } }
  return o;
}
/** Black’s best reply: the lowest value for White; among lost moves the one that lasts longest; else take the pawn or stay in front of it. */
export function blackReply({ wk, bk, p }, wins) {
  let best = null; const T = solve(p, wins);
  for (const s of ADJ[bk]) { if (NEAR[s * 64 + wk] || hits(p, s)) continue; const take = s === p, v = take ? 0 : value({ wk, bk: s, p, turn: 'w' }, wins), front = p + 8 < 56 ? p + 16 : p + 8, far = Math.max(Math.abs((s % 8) - (front % 8)), Math.abs((s >> 3) - (front >> 3))), score = -100000 * v + (v === 1 ? 10 * T.W[wk * 64 + s] : take ? 1000 : -10 * far); if (!best || score > best.score) best = { to: s, take, v, score }; }
  return best;
}
/** Is the game over? 'stalemate' names the side that cannot move. */
export function over({ wk, bk, p, turn }) { if (turn === 'w') return whiteMoves({ wk, bk, p }, false).length ? null : { kind: 'stalemate', side: 'White' }; return ADJ[bk].some((s) => !NEAR[s * 64 + wk] && !hits(p, s)) ? null : { kind: hits(p, bk) ? 'mate' : 'stalemate', side: 'Black' }; }
export const sq = (name) => 'abcdefgh'.indexOf(name[0]) + 8 * (name[1] - 1), nameOf = (s) => 'abcdefgh'[s % 8] + ((s >> 3) + 1);
/** Positions for one pawn square: [legal, won if stalemate draws, won if it wins] for White to move, then for Black to move. */
export function tally(p) { const a = solve(p, false), b = solve(p, true), o = [0, 0, 0, 0, 0, 0]; for (let wk = 0; wk < 64; wk++) for (let bk = 0; bk < 64; bk++) { if (!legal(wk, bk, p)) continue; const at = wk * 64 + bk; if (!hits(p, bk)) { o[0]++; o[1] += a.W[at] > 0; o[2] += b.W[at] > 0; } o[3]++; o[4] += a.B[at] > 0; o[5] += b.B[at] > 0; } return o; }
export const TOTALS = { w: [163328, 124960, 141832], b: [168024, 97604, 116588] }; // all 48 pawn squares; checked in the test
/** For pawns on files a to d (e to h are their mirror images), ranks 2 to 7: [positions, won if stalemate draws, won if it wins], White to move and Black to move. Computed with tally(); the test repeats it. */
export const COUNTS = { w: [[[3441,1840,2715],[3389,2316,2748],[3392,2395,2804],[3392,2536,2867]],[[3441,1887,2617],[3389,2186,2686],[3392,2219,2779],[3392,2337,2876]],[[3441,2308,2790],[3389,2369,2811],[3392,2352,2929],[3392,2395,3046]],[[3441,2707,2949],[3389,2639,2923],[3392,2574,2975],[3392,2558,3082]],[[3441,3054,3124],[3389,2962,3045],[3392,2894,3021],[3392,2922,3069]],[[3438,3321,3328],[3384,3229,3236],[3386,3240,3248],[3386,3240,3248]]], b: [[[3496,1214,2129],[3502,1575,2108],[3502,1570,2156],[3502,1581,2192]],[[3496,1307,2067],[3502,1569,2102],[3502,1507,2170],[3502,1456,2212]],[[3496,1790,2284],[3502,1835,2287],[3502,1711,2324],[3502,1663,2417]],[[3496,2260,2483],[3502,2169,2435],[3502,2029,2406],[3502,1928,2434]],[[3496,2690,2745],[3502,2573,2645],[3502,2446,2557],[3502,2355,2498]],[[3496,3052,3056],[3502,2924,2937],[3502,2794,2821],[3502,2804,2829]]] };
export const countAt = (p, turn) => COUNTS[turn][(p >> 3) - 1][Math.min(p % 8, 7 - (p % 8))];
/** Draws that become wins for Black if stalemate wins: only with the pawn on a7 or h7. The test repeats the count. */
export const blackGains = (p, turn) => (p >> 3 === 6 && (p % 8 === 0 || p % 8 === 7) ? { w: 2, b: 7 }[turn] : 0);
/** Share of the positions with this pawn square whose result the stalemate rule changes, for either side. */
export const changedShare = (p, turn) => { const [n, a, b] = countAt(p, turn); return (b - a + blackGains(p, turn)) / n; };

/* ── 1.3 clauses ── */
/** acts: does deleting it change which moves are legal or who wins? (our mark) waived: do the rule makers themselves let some games drop or change it? ? = not said in the source read. */
export const CLAUSES = [
  { key: 'hands', name: 'no hands', game: 'football', text: 'It is an offence if a player deliberately touches the ball with hand or arm (the goalkeeper has exceptions).', src: 'IFAB 2026/27, Law 12', acts: 'y', waived: 'n', note: 'McFee: one handball is a priced foul, but if everyone handles the ball all the time it is another game. The same rule changes class with its use.' },
  { key: 'eleven', name: 'eleven a side', game: 'football', text: 'Two teams of at most eleven; no match with fewer than seven in a team.', src: 'IFAB 2026/27, Law 3', acts: 'y', waived: 'y', note: 'National associations may change the number of players for youth, veterans, disability and grassroots football.' },
  { key: 'size', name: 'field 90–120 m', game: 'football', text: 'The touchline is between 90 and 120 metres long.', src: 'IFAB 2026/27, Law 1', acts: 'y', waived: 'y', note: 'The size of the field is on the list of things that associations may change for youth, veterans, disability and grassroots football.' },
  { key: 'shirt', name: 'undershirts', game: 'football', text: 'An undershirt must match the shirt sleeve in colour or pattern.', src: 'IFAB 2026/27, Law 4', acts: 'n', waived: 'n', note: 'It changes no kick and no score. Yet it is not on the list of Laws that associations may change.' },
  { key: 'mate', name: 'checkmate wins', game: 'chess', text: 'The objective is to attack the rival king so that the rival has no legal move. Whoever does it has won.', src: 'FIDE Laws 2023, 1.4', acts: 'y', waived: 'n', note: 'Without it nobody would know what to aim at.' },
  { key: 'stale', name: 'stalemate draws', game: 'chess', text: 'The game is drawn when the player to move has no legal move and the king is not in check.', src: 'FIDE Laws 2023, 5.2.1', acts: 'y', waived: 'n', note: 'Delete it and the results of many endings change, as the next two modes show. Many would still call the result chess.' },
  { key: 'passant', name: 'en passant', game: 'chess', text: 'A pawn that has just advanced two squares may be captured by a neighbouring pawn as if it had moved one.', src: 'FIDE Laws 2023, 3.7.3', acts: 'y', waived: 'n', note: 'It adds one kind of legal move that many games never use.' },
  { key: 'touch', name: 'touch-move', game: 'chess', text: 'A player who touches a piece on purpose must move it, if it can move.', src: 'FIDE Laws 2023, 4.3.1', acts: 'n', waived: '?', note: 'It changes no position’s value under best play. It changes what a slip costs. The next mode lets you test this.' },
  { key: 'write', name: 'write the moves', game: 'chess', text: 'Each player must record the moves, move after move.', src: 'FIDE Laws 2023, 8.1.1', acts: 'n', waived: 'y', note: 'The same Laws say that players in rapid games do not need to do it (Appendix A.2).' },
  { key: 'chant', name: 'the chant', game: 'kabaddi', text: 'The raider must chant “kabaddi” from entering the rival half until back over the middle line, or is out.', src: 'a kabaddi tutorial, not federation rules', acts: 'y', waived: '?', note: 'The chant works as a clock made of breath. The tutorial names no form of play without it.' },
  { key: 'seven', name: 'seven on court', game: 'kabaddi', text: 'A team has twelve players, of whom seven are on court.', src: 'a kabaddi tutorial, not federation rules', acts: 'y', waived: '?', note: 'The tutorial says nothing about other numbers, and rules differ between federations.' },
  { key: 'bonus', name: 'bonus line', game: 'kabaddi', text: 'With six defenders on court, a raider who crosses the bonus line earns a point.', src: 'a kabaddi tutorial, not federation rules', acts: 'y', waived: '?', note: 'The tutorial says that the game with a bonus line is “presently in vogue”. That suggests play without it, but does not say so.' },
];
/** How often does a test put a clause into the same tray as the reader? Only clauses in the two outer trays count, and only where the test has an answer. */
export function compare(trays) { const o = { acts: [0, 0], waived: [0, 0] }; CLAUSES.forEach((c, i) => { if (trays[i] !== 1 && trays[i] !== 3) return; const makes = trays[i] === 1; o.acts[1]++; o.acts[0] += (c.acts === 'y') === makes; if (c.waived !== '?') { o.waived[1]++; o.waived[0] += (c.waived === 'n') === makes; } }); return o; }

/* ── 1.4 borders ── */
export const FEATURES = [['body', 'bodily activity'], ['skill', 'needs skill'], ['wins', 'someone wins'], ['rules', 'fixed rules'], ['clubs', 'clubs or a federation']];
/** Bits in the order of FEATURES (ours). Esports: the first bit is the reader’s choice. */
export const SPORTS = [
  { key: 'football', name: 'football', f: [1, 1, 1, 1, 1] }, { key: 'kabaddi', name: 'kabaddi', f: [1, 1, 1, 1, 1] }, { key: 'skating', name: 'figure skating', f: [1, 1, 1, 1, 1] }, { key: 'yogasana', name: 'yogasana contest', f: [1, 1, 1, 1, 1] },
  { key: 'newball', name: 'a new ball game', f: [1, 1, 1, 1, 0] }, { key: 'alpinism', name: 'alpinism', f: [1, 1, 0, 0, 1] }, { key: 'yoga', name: 'yoga at home', f: [1, 1, 0, 0, 0] }, { key: 'walk', name: 'a Sunday walk', f: [1, 0, 0, 0, 0] },
  { key: 'esports', name: 'esports', f: [0, 1, 1, 1, 1] }, { key: 'chess', name: 'chess', f: [0, 1, 1, 1, 1] }, { key: 'bridge', name: 'duplicate bridge', f: [0, 1, 1, 1, 1] }, { key: 'crossword', name: 'a crossword', f: [0, 1, 0, 1, 0] }, { key: 'roulette', name: 'roulette', f: [0, 0, 1, 1, 0] },
];
export const maskOf = (f) => f.reduce((m, b, i) => m | (b << i), 0);
export const masks = (esports) => SPORTS.map((s) => maskOf(s.key === 'esports' ? [esports ? 1 : 0, ...s.f.slice(1)] : s.f));
/** An activity is inside a border that demands the features in d if it has all of them. */
export const inside = (mask, d) => (d & ~mask) === 0;
/** The strictest border that keeps every activity marked 1 inside: it demands exactly the features they share. */
export const strictest = (wish, m) => wish.reduce((d, w, i) => (w === 1 ? d & m[i] : d), 31);
/** Best border for a wish list (1 in, 2 out, 0 no matter). either = false: one list of demands. either = true: two lists, and meeting one of them is enough. */
export function search(wish, m, either) {
  if (!either) { const d = strictest(wish, m); return { d: [d], in: m.map((x) => inside(x, d)), miss: wish.map((w, i) => w === 2 && inside(m[i], d)) }; }
  let best = null; const bits = (d) => { let n = 0; for (; d; d &= d - 1) n++; return n; };
  for (let a = 0; a < 32; a++) for (let b = a; b < 32; b++) { let bad = 0; for (let i = 0; i < m.length; i++) if (wish[i]) bad += (inside(m[i], a) || inside(m[i], b)) !== (wish[i] === 1); const cost = 100 * bad + bits(a) + bits(b) + (a === b ? -20 : 0); if (!best || cost < best.cost) best = { cost, d: a === b ? [a] : [a, b] }; }
  const hold = m.map((x) => best.d.some((d) => inside(x, d))); return { d: best.d, in: hold, miss: wish.map((w, i) => (w === 1 && !hold[i]) || (w === 2 && hold[i])) };
}
/** Published borders. Verdicts are our readings of the quoted words: y in, n out, ? depends. */
export const BORDERS = [
  { key: 'suits', label: 'Suits 1973', who: 'Bernard Suits, “The Elements of Sport”, 1973', aim: 'Purpose: a definition in philosophy.', words: 'A game of skill; the skill is physical; the game has a wide following; the following is stable.', v: 'yyy?n?nn?nnnn', why: { yogasana: 'A contest with bodily skill. How wide and stable its following is, no source read here says.', newball: 'A game of physical skill, but nobody follows it yet.', alpinism: 'Physical skill and a stable following. But is it a game? Suits’ definition seems to say yes; Peter King objects.', yoga: 'Skill, but by our reading not a game.', walk: 'Neither a game nor a test of skill.', esports: 'Philosophers disagree on which bodily skills they test.', chess: 'A game of skill, but moving the body is not what decides it.', bridge: 'A game of skill, but not of physical skill.', crossword: 'Skill, but not physical.', roulette: 'Not a game of skill.', skating: 'In 1973 all sports counted as games for Suits. In 1988 judged performances were sports, but no longer games.' } },
  { key: 'europe', label: 'Europe 2021', who: 'Council of Europe, European Sports Charter, 2021, Article 2', aim: 'Purpose: a guide for public policy.', words: 'All forms of physical activity, casual or organised, aimed at fitness and mental well-being, social relationships or results in competition.', v: 'yyyyyyy??nnnn', why: { newball: 'Casual activity is named, so no following is needed.', alpinism: 'Bodily activity that also forms social ties. No contest is asked for.', yoga: 'Bodily activity aimed at fitness and well-being.', walk: 'In, if you walk for fitness, well-being or company. A walk to the bus stop has no such aim.', esports: 'It turns on whether playing them counts as physical activity.', chess: 'Not a form of physical activity.', bridge: 'Not physical. In 2015 an English court found it lawful for a sports council to use the older Charter’s words in this way.', crossword: 'Not a form of physical activity.', roulette: 'Not a form of physical activity.' } },
  { key: 'charity', label: 'Charities 2011', who: 'Charities Act 2011 (England and Wales), section 3(2)(d)', aim: 'Purpose: which bodies can be charities.', words: 'Sports or games which promote health by involving physical or mental skill or exertion.', v: 'yyy?y????yy?n', why: { yogasana: 'A contest with exertion; we read no ruling on it.', newball: 'A game with physical exertion. No following is asked for.', alpinism: 'Physical exertion, yes. Is it a “sport or game”? The words do not say.', yoga: 'Exertion, but is it a “sport or game”? We read no ruling.', walk: 'It may promote health, but is it a “sport or game”? We read no ruling.', esports: 'Mental skill counts here. Whether they promote health is open.', chess: 'A game of mental skill: the words can take it in.', bridge: 'The judge of 2015 names this Act beside the remark that one can define sport to include “mind sports” like bridge.', crossword: 'Mental skill, but is it a “game” that promotes health?', roulette: 'No skill or exertion, by our reading.' } },
  { key: 'lawbook', label: 'a law book', who: 'Beloff, Kerr, Demetriou and Beloff, Sports Law, as quoted by the court in 2015', aim: 'Purpose: a definition for lawyers.', words: 'An activity, human or animal; two or more compete against each other; by fixed rules; which decide who wins.', v: 'yyyyynnnyyyn?', why: { newball: 'Two sides, rules, a winner. No following is asked for.', alpinism: 'Nobody competes and nobody wins.', yoga: 'Nobody competes.', walk: 'Nobody competes.', esports: 'Two or more compete by rules that name a winner. No word about the body.', chess: 'Two compete by rules that name a winner. No word about the body.', bridge: 'Pairs compete by rules that name a winner.', crossword: 'One person, no rival.', roulette: 'There are rules and winnings, but do the players compete against each other?' } },
];
