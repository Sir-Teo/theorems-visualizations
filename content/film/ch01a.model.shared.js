// Models, tables and readouts for FILM 1.1–1.4. Marks, tags and scenes are our own unless a source is named beside them.
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const list = (xs, join = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${join} ${xs.at(-1)}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/* ── 1.1 What counts as a performance? ── */
export const MARKS = [
  { id: 'W', name: 'someone watches', short: 'watched' },
  { id: 'I', name: 'someone stands for somebody else', short: 'a role' },
  { id: 'K', name: 'a work or folklore is performed', short: 'a work' },
  { id: 'P', name: 'it is prepared', short: 'prepared' },
  { id: 'N', name: 'the watchers know that they watch', short: 'they know' },
];
/** name, marks W I K P N, and what is doubtful about them. */
export const EVENTS = [
  ['a play', 'WIKPN', ''],
  ['a rehearsal in an empty hall', 'IKP', 'Do the others in the cast watch?'],
  ['a puppet show', 'WIKPN', 'Who stands for somebody, the puppet or the hand?'],
  ['an improvised comedy', 'WIKN', 'We count a work made in the playing as a work.'],
  ['invisible theatre in a café', 'WIKP', 'The guests watch, but do not know that it is a play.'],
  ['a battle re-enacted', 'WIPN', 'Is there a script? Then add “a work”.'],
  ['a concert', 'WKPN', 'Does a singer stand for somebody?'],
  ['a song sung at home, alone', 'KP', 'Prepared? You know the song.'],
  ['a busker nobody notices', 'KP', 'They pass by. Does that count as watching?'],
  ['a dance flash mob', 'WKPN', 'At what moment do the passers-by know?'],
  ['a street procession', 'WKPN', 'For those in it, it may be a duty or an act of faith.'],
  ['a wedding', 'WPN', 'Fixed words: are they a work?'],
  ['a court hearing', 'WPN', 'A duty with a public. Is it prepared, or only ordered?'],
  ['a fashion show', 'WPN', 'With a story it would have roles.'],
  ['a political speech', 'WPN', 'Is a written speech a literary work?'],
  ['a football match', 'WN', 'The game is practised, but its course is not.'],
  ['a streamed video game', 'WN', 'Does the player play a role?'],
  ['a street surveillance video', 'WN', 'One watcher, and the people do not know.'],
  ['children playing shop, alone', 'I', 'Do they watch each other?'],
  ['a con man posing as a policeman', 'WIP', 'The victim looks on and believes it.'],
].map(([name, marks, doubt]) => ({ name, marks: MARKS.reduce((s, m, i) => s | (marks.includes(m.id) ? 1 << i : 0), 0), doubt }));
export const RULES = {
  brook: { label: 'Brook', long: 'Someone acts, someone watches', need: 1, by: 'Peter Brook' },
  bentley: { label: 'Bentley', long: 'A plays B while C looks on', need: 3, by: 'Eric Bentley' },
  treaty: { label: 'WIPO treaty', long: 'A work or folklore is performed', need: 4, by: 'the 1996 treaty' },
  routine: { label: 'routine', long: 'Prepared, watched or not', need: 8, by: 'the prepared-routine view' },
};
/** The knowing mark means nothing without a watcher. */
export const tidy = (m) => (m & 1 ? m : m & ~16);
export const passes = (marks, need, how = 'all') => (how === 'all' ? (marks & need) === need : (marks & need) !== 0);
/** With `know`, a definition that asks for a watcher asks for one who knows it. */
export const strict = (need, know) => (know && need & 1 ? need | 16 : need);
export const judge = (marks, know) => Object.fromEntries(Object.entries(RULES).map(([k, r]) => [k, passes(marks, strict(r.need, know))]));
export const twins = (marks) => { const g = new Map(); marks.forEach((m, i) => g.set(m, [...(g.get(m) ?? []), i])); return [...g.values()]; };
/** say: '' | 'in' | 'out' for each event. `floor` is the least number of clashes for ANY rule that sees only the marks. */
export function clashes(marks, say, need, how) {
  const bad = marks.map((m, i) => i).filter((i) => say[i] && (say[i] === 'in') !== passes(marks[i], need, how));
  const torn = twins(marks).map((g) => [g.filter((i) => say[i] === 'in'), g.filter((i) => say[i] === 'out')]).filter(([a, b]) => a.length && b.length);
  return { bad, torn, floor: sum(torn.map(([a, b]) => Math.min(a.length, b.length))), said: say.filter(Boolean).length, admitted: marks.filter((m) => passes(m, need, how)).length };
}
const bits = (n) => { let c = 0; for (; n; n &= n - 1) c++; return c; };
/** The simple rule (all or any of a set of marks) with the fewest clashes; among equals the one with the fewest marks. */
export function closest(marks, say) { let best; for (const how of ['all', 'any']) for (let need = 0; need < 32; need++) { const n = clashes(marks, say, need, how).bad.length, k = [n, bits(need), how === 'all' ? 0 : 1, need]; if (!best || k.some((x, i) => x < best.k[i] && k.slice(0, i).every((y, j) => y === best.k[j]))) best = { need, how, n, k }; } return best; }
/** An invented reader's answers, to have something to argue with. */
export const READER = EVENTS.map((e) => (['a play', 'a rehearsal in an empty hall', 'a puppet show', 'an improvised comedy', 'invisible theatre in a café', 'a battle re-enacted', 'a concert', 'a busker nobody notices', 'a dance flash mob', 'a street procession', 'a fashion show'].includes(e.name) ? 'in' : 'out'));
export const ruleText = (need, how) => { const n = MARKS.filter((m, i) => need >> i & 1).map((m) => m.short); return !n.length ? (how === 'all' ? 'nothing is needed' : 'no mark is named') : n.length === 1 ? `needed: ${n[0]}` : how === 'all' ? `needed: ${list(n)}` : `enough: ${list(n, 'or')}`; };
export function sayEvent(i, marks, know) {
  const j = judge(marks, know), yes = Object.keys(j).filter((k) => j[k]), no = Object.keys(j).filter((k) => !j[k]), who = (ks) => list(ks.map((k) => RULES[k].by));
  const head = !yes.length ? 'none of the four definitions counts it' : !no.length ? 'all four definitions count it' : `**counted by ${who(yes)}**; not by ${who(no)}`;
  return `${cap(EVENTS[i].name)}${marks === EVENTS[i].marks ? '' : ', with your marks'}: ${head}.${EVENTS[i].doubt ? `\nOpen to doubt: ${EVENTS[i].doubt}` : ''}`;
}
export function sayRule(marks, say, need, how) {
  const z = clashes(marks, say, need, how), nm = (i) => EVENTS[i].name;
  const head = `This rule counts **${z.admitted} of 20** events.`;
  if (!z.said) return `${head} Now give your own answers, or borrow the invented reader’s.`;
  const mid = z.bad.length ? (z.said === 1 ? ' It differs from the one answer given.' : ` It differs from ${z.bad.length} of the ${z.said} answers given.`) : ` It agrees with ${z.said === 1 ? 'the one answer' : `all ${z.said} answers`} given.`;
  if (!z.floor) return `${head}${mid}\nNo two events with the same marks got different answers, so some rule on these marks fits them all.`;
  const [[a], [b]] = z.torn[0]; return `${head}${mid}\n**No rule on these marks can do better than ${z.floor}**: you count ${nm(a)} but not ${nm(b)}, and their marks are the same.`;
}

/* ── 1.2 Describe, interpret, judge ── Hazlitt's text is public domain (Gutenberg 59506, vol. 8 of the Collected Works, 1903).
   Each sentence is a list of [layer, words]: r = reports, i = interprets, j = judges. The layers are OUR reading, not a key. */
export const LAYERS = { r: ['reports', 'blue'], i: ['interprets', 'teal'], j: ['judges', 'orange'] };
export const FIRST = [
  [['r', 'Mr. Kean (of whom report had spoken highly) last night made his appearance at Drury-Lane Theatre in the character of Shylock.']],
  [['j', 'For voice, eye, action, and expression, no actor has come out for many years at all equal to him.']],
  [['r', 'The applause, from the first scene to the last, was general, loud, and uninterrupted.']],
  [['j', 'Indeed, the very first scene in which he comes on with Bassanio and Antonio, shewed the master in his art,'], ['i', 'and at once decided the opinion of the audience.']],
  [['j', 'Perhaps it was the most perfect of any.']],
  [['j', 'Notwithstanding the complete success of Mr. Kean in the part of Shylock,'], ['i', 'we question whether he will not become a greater favourite in other parts.']],
  [['r', 'There was a lightness and vigour in his tread,'], ['i', 'a buoyancy and elasticity of spirit, a fire and animation,'], ['j', 'which would accord better with almost any other character than with the morose, sullen, inward, inveterate, inflexible malignity of Shylock.']],
  [['i', 'The character of Shylock is that of a man brooding over one idea, that of its wrongs, and bent on one unalterable purpose, that of revenge.']],
  [['j', 'In conveying a profound impression of this feeling, or in embodying the general conception of rigid and uncontroulable self-will, equally proof against every sentiment of humanity or prejudice of opinion, we have seen actors more successful than Mr. Kean;'], ['i', 'but in giving effect to the conflict of passions arising out of the contrasts of situation,'], ['r', 'in varied vehemence of declamation, in keenness of sarcasm, in the rapidity of his transitions from one tone and feeling to another,'], ['j', 'in propriety and novelty of action, presenting a succession of striking pictures, and giving perpetually fresh shocks of delight and surprise, it would be difficult to single out a competitor.']],
  [['j', 'The fault of his acting was (if we may hazard the objection), an over-display of the resources of the art,'], ['i', 'which gave too much relief to the hard, impenetrable, dark groundwork of the character of Shylock.']],
  [['j', 'It would be endless to point out individual beauties,'], ['r', 'where almost every passage was received with'], ['j', 'equal and deserved'], ['r', 'applause.']],
  [['j', 'We thought,'], ['r', 'in one or two instances, the pauses in the voice'], ['j', 'were too long,'], ['j', 'and too great a'], ['r', 'reliance placed on the expression of the countenance,'], ['i', 'which is a language intelligible only to a part of the house.']],
  [['j', 'The rest of the play was, upon the whole, very respectably cast.']],
  [['j', 'It would be an equivocal compliment to say of Miss Smith,'], ['i', 'that her acting often reminds us of Mrs. Siddons.']],
  [['r', 'Rae played Bassanio; but the abrupt and harsh tones of his voice'], ['j', 'are not well adapted to the mellifluous cadences of Shakespear’s verse.']],
];
export const SECOND = [
  [['r', 'Mr. Kean appeared again in Shylock,'], ['j', 'and by his admirable and expressive manner of giving the part, fully sustained the reputation he had acquired by his former representation of it,'], ['r', 'though he laboured under the disadvantage of a considerable hoarseness.']],
  [['r', 'He assumed a greater appearance of age and feebleness than on the first night,'], ['j', 'but the general merit of his playing was the same.']],
  [['j', 'His style of acting is, if we may use the expression, more significant, more pregnant with meaning, more varied and alive in every part, than any we have almost ever witnessed.']],
  [['r', 'The character never stands still; there is no vacant pause in the action;'], ['i', 'the eye is never silent.']],
  [['j', 'For depth and force of conception, we have seen actors whom we should prefer to Mr. Kean in Shylock; for brilliant and masterly execution, none.']],
  [['j', 'It is not saying too much of him, though it is saying a great deal, that he has all that Mr. Kemble wants of perfection.']],
  [['i', 'He reminds us of the descriptions of the ‘far-darting eye’ of Garrick.']],
  [['j', 'We are anxious to see him in Norval and Richard, and anticipate more complete satisfaction from his performance of the latter part, than from the one in which he has already stamped his reputation with the public.']],
  [['r', 'Miss Smith played Portia'], ['j', 'with much more animation than the last time we saw her, and in delivering the fine apostrophe on Mercy, in the trial-scene, was highly impressive.']],
];
export const whole = (s) => s.map((x) => x[1]).join(' ');
export const words = (t) => t.split(' ').length;
export const layersOf = (s) => [...new Set(s.map((x) => x[0]))];
/** A sentence tag is a set of layers as bits: 1 reports, 2 interprets, 4 judges. */
export const BIT = { r: 1, i: 2, j: 4 };
export const OURS = FIRST.map((s) => sum(layersOf(s).map((k) => BIT[k])));
/** What the critic holds, where it is said, and the REPORTS that another watcher could have checked (an interpretation is no ground): [sentence, part], counted from 0. */
export const VERDICTS = [
  ['The applause was deserved', 10, [[2, 0], [10, 1], [10, 3]]],
  ['Kean has no equal of recent years', 1, [[8, 2]]],
  ['The pauses were too long', 11, [[11, 1]]],
  ['He relied too much on his face', 11, [[11, 4]]],
  ['Another part would suit him more', 6, [[6, 0]]],
  ['Rae’s voice did not fit the verse', 14, [[14, 0]]],
  ['Miss Smith: a doubtful compliment', 13, []],
  ['The rest was respectably cast', 12, []],
];
/** how: 'none' | 'words' (only the judging words) | 'sentence' (every sentence with a judgement by the tags given). Returns kept(s, p). */
export const keeper = (how, tags) => (s, p) => (how === 'none' ? true : how === 'words' ? FIRST[s][p][0] !== 'j' : !(tags[s] & 4));
export function strike(how, tags) {
  const keep = keeper(how, tags); let left = 0, all = 0; FIRST.forEach((s, i) => s.forEach(([, t], p) => { const n = words(t); all += n; if (keep(i, p)) left += n; }));
  const alive = VERDICTS.map(([, , ev]) => ev.filter(([s, p]) => keep(s, p)).length); return { keep, left, all, alive, open: alive.filter(Boolean).length };
}
const LAYER_WORD = { 1: 'report', 2: 'interpretation', 4: 'judgement' };
export const tagText = (t) => list([1, 2, 4].filter((b) => t & b).map((b) => LAYER_WORD[b]));
export function sayTags(tags, at, shown) {
  const n = tags.filter(Boolean).length, two = tags.filter((t) => bits(t) > 1).length, same = tags.filter((t, i) => t === OURS[i]).length, mine = tags[at];
  const head = n ? `You tagged ${n} of 15 sentences, ${two || 'none'} with more than one layer.` : 'No sentence is tagged yet.';
  if (!shown) return `${head} Sentence ${at + 1}: ${mine ? `you say **${tagText(mine)}**` : '**what does it do?**'}`.replace(/([^.?*])$/, '$1.').replace(/(\*\*)$/, (m) => (mine ? '**.' : m));
  return `${head} Sentence ${at + 1}: ${mine ? `you say ${tagText(mine)}; ` : ''}**we say ${tagText(OURS[at])}**.${n ? (n === 1 ? ` Your one tagged sentence has ${same ? 'the same tags as' : 'other tags than'} ours.` : ` Same tags as ours: ${same} of the ${n} you tagged.`) : ''} Ours are one reading, not a key.`;
}
export function sayStrike(how, z, at, enough) {
  const [name, , ev] = VERDICTS[at], yes = enough.filter((x) => x === 'yes').length, no = enough.filter((x) => x === 'no').length;
  const head = how === 'none' ? `The whole notice has ${z.all} words.` : `**${z.left} of ${z.all} words are left.**`;
  const what = !ev.length ? `For “${name}” the notice gives no ground at any setting.` : z.alive[at] ? `“${name}” still has words that another watcher could confirm or deny.` : `The ground for “${name}” went with the judgement.`;
  return `${head} Of 8 verdicts, **${z.open} ${z.open === 1 ? 'keeps' : 'keep'} some ground in the text**. ${what}${yes + no ? `\nYou say: enough to disagree for ${yes}, not enough for ${no}.` : ''}`;
}
/** Two notices of the same part, 27 January and 2 February 1814: [topic, [sentence, parts] of the first, of the second, does the second notice itself claim a change?] */
export const TOPICS = [
  { name: 'pauses', a: [11, [0, 1, 2]], b: [3, [0]], claims: 'It does not mention the first night here. “Pauses in the voice” and “pause in the action” may not even be the same thing.' },
  { name: 'age', a: [6, [0]], b: [1, [0]], claims: 'It says so itself: “than on the first night”.' },
  { name: 'voice', a: [8, [2]], b: [0, [2]], claims: 'It reports the hoarseness, but does not say that the first night had none.' },
  { name: 'Miss Smith', a: [13, [0, 1]], b: [8, [0, 1]], claims: 'It says so itself, “than the last time we saw her”, but not when that was.' },
  { name: 'rank', a: [8, [0]], b: [4, [0]], claims: 'It says that “the general merit of his playing was the same”.' },
  { name: 'applause', a: [2, [0]], b: null, claims: 'It is silent. Silence is not a report of a quiet house.' },
];
export const CHOICES = ['', 'the evening', 'the critic’s words', 'cannot tell'];
export function sayNights(at, mine) { const n = mine.filter(Boolean).length, t = TOPICS[at], c = mine[at]; const k = [1, 2, 3].map((x) => mine.filter((y) => y === x).length);
  return `${c ? `You say: ${['', 'the evening was different', 'only the critic’s words differ', 'the text cannot tell'][c]}. **What the second notice says:** ${t.claims}` : `Read both passages on ${t.name === 'Miss Smith' ? t.name : `the ${t.name}`}. **What do they show?**`}${n ? `\nSo far: evening ${k[0]}, words ${k[1]}, cannot tell ${k[2]}, open ${6 - n}.` : ''}`; }

/* ── 1.3 What a script, score or film leaves out ── */
export const QUESTIONS = ['Which words were spoken?', 'Who stood where?', 'What path did a hand take?', 'What did a face show?', 'Which line was louder?', 'In what order did they enter?', 'When did the light fade?', 'What happened off camera?', 'What did the audience do?', 'What was the pause to mean?'];
/** Our marks: 1 answers, 0.5 in part, 0 does not. `plan` = holds what was agreed, not what happened on the night. */
export const RECORDS = {
  script: { label: 'script', plan: true, a: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0.5] },
  prompt: { label: 'prompt book', plan: true, a: [1, 1, 0, 0, 0, 1, 1, 1, 0, 0.5] },
  photo: { label: 'photograph', plan: false, a: [0, 0.5, 0, 1, 0, 0, 0, 0, 0, 0] },
  score: { label: 'movement score', plan: true, a: [0, 1, 1, 0, 0, 1, 0, 1, 0, 0] },
  film: { label: 'film with sound', plan: false, a: [1, 0.5, 0.5, 1, 1, 0.5, 1, 0, 0.5, 0] },
  notes: { label: 'a watcher’s notes', plan: false, a: [0.5, 0.5, 0, 0.5, 0.5, 1, 0.5, 0.5, 1, 0] },
  house: { label: 'camera on the house', plan: false, a: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0] },
};
export const KEYS = Object.keys(RECORDS);
export const freshMarks = () => KEYS.map((k) => RECORDS[k].a.map((x) => 2 * x));
/** If the company strayed from the plan, a plan answers only in part. Marks are kept doubled: 0, 1, 2. */
export const marksNow = (m, strayed) => m.map((row, i) => (strayed && RECORDS[KEYS[i]].plan ? row.map((x) => Math.min(x, 1)) : row));
export const union = (m, set) => QUESTIONS.map((_, q) => Math.max(0, ...m.filter((_, i) => set >> i & 1).map((r) => r[q])));
export const total = (m, set) => sum(union(m, set)) / 2;
/** The best total with all seven records, and every smallest set that reaches it. */
export function bestSets(m) { const top = total(m, 127); let size = 8, sets = []; for (let s = 0; s < 128; s++) { if (total(m, s) !== top) continue; const n = bits(s); if (n < size) { size = n; sets = [s]; } else if (n === size) sets.push(s); } return { top, size, sets }; }
/** What each record adds that no other chosen record holds. */
export const alone = (m, set, i) => (set >> i & 1 ? total(m, set) - total(m, set & ~(1 << i)) : 0);
const dec = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
export function saySet(m, set) {
  const u = union(m, set), n = bits(set), full = u.filter((x) => x === 2).length, part = u.filter((x) => x === 1).length, none = QUESTIONS.filter((_, q) => !u[q]), best = bestSets(m), t = total(m, set), names = KEYS.filter((_, i) => set >> i & 1).map((k) => RECORDS[k].label);
  if (!n) return 'No record is kept. Only memory is left, and the page has none.';
  const idle = KEYS.filter((_, i) => set >> i & 1 && alone(m, set, i) === 0).map((k) => RECORDS[k].label);
  return `${n === 1 ? 'One record' : `${n} records`}: **${full} of 10 answered**${part ? `, ${part} in part` : ''}${none.length ? `, ${none.length} not at all` : ''}. ${t === best.top ? (n === best.size ? `This is the most these seven can give, and no smaller set gives it.` : `This is the most these seven can give, but ${best.size} would do.`) : `All seven together would reach ${dec(best.top)} points; this set has ${dec(t)}.`}${idle.length && n > 1 ? `\nYou could leave out ${idle.length === 1 ? idle[0] : `any one of these: ${list(idle, 'or')}`}.` : ''}`;
}
/** The invented scene, 20 s. Positions in metres on a stage 8 m wide and 5 m deep; y = 0 is the front edge. */
export const LONG = 20, FRAME = [2.6, 8];
const PATHS = { host: [[0, 3.4, 2.6], [11, 3.4, 2.6], [12.4, 4.2, 2.2], [20, 4.2, 2.2]], guest: [[2, 8.6, 3.2], [4.5, 6.2, 2.6], [11.1, 6.2, 2.6], [12.2, 6.9, 2.9], [17.5, 6.9, 2.9], [20, 5.5, 2.4]], servant: [[9, -0.6, 4.2], [10.5, 1.2, 4.2], [11.05, 1.2, 4.2], [13, 1.2, 1.4], [20, 1.2, 1.4]] };
export function where(who, t) { const p = PATHS[who]; if (t < p[0][0]) return null; for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const u = (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]), s = u * u * (3 - 2 * u); return [p[i - 1][1] + s * (p[i][1] - p[i - 1][1]), p[i - 1][2] + s * (p[i][2] - p[i - 1][2])]; } return p.at(-1).slice(1); }
export const pathOf = (who) => PATHS[who];
/** [start, end, speaker, words, loudness 0–1] */
export const LINES = [[5, 6.6, 'host', 'You are late.', 0.8], [7.2, 9, 'guest', 'The road was bad.', 0.55], [17, 17.8, 'host', 'Stay.', 0.2]];
export const LAUGH = [9.1, 10.6], FADE = [13, 16], PHOTO = 11.6;
export const light = (t) => 1 - 0.6 * clamp((t - FADE[0]) / (FADE[1] - FADE[0]), 0, 1);
/** The right hand of the host above the floor (m): it rises as the host stands. */
export const hand = (t) => 0.75 + 0.75 * (() => { const u = clamp((t - 11) / 1.2, 0, 1); return u * u * (3 - 2 * u); })() - 0.55 * (() => { const u = clamp((t - 17) / 1.5, 0, 1); return u * u * (3 - 2 * u); })();
export const now = (t) => { const l = LINES.find((x) => t >= x[0] && t <= x[1]), s = [t >= 2 && t < 4.5 && 'the guest comes in', t >= 9 && t < 10.5 && 'the servant comes in at the far left', t >= 11 && t < 13 && 'all three move', t >= FADE[0] && t < FADE[1] && 'the light fades', t >= 17.5 && 'the guest comes back'].filter(Boolean); return { line: l, laugh: t >= LAUGH[0] && t <= LAUGH[1], acts: s }; };
export function sayScene(t, key) {
  const z = now(t), r = RECORDS[key], bitsOf = [z.line ? `the ${z.line[2]} says “${z.line[3]}”` : '', ...z.acts, z.laugh ? 'the audience laughs' : ''].filter(Boolean);
  const seen = { script: 'keeps the words and entrances, not the time.', prompt: 'keeps the agreed places and cues.', photo: `keeps only one instant, ${PHOTO} s.`, score: 'keeps who moves where and how the host’s hand travels.', film: 'keeps the sound and what its frame lets in. The servant is outside it.', notes: 'keep what one person noticed.', house: 'keeps the audience and nothing else.' }[key];
  return `At ${t.toFixed(1)} s ${bitsOf.length ? list(bitsOf) : 'nobody speaks or moves'}.\n**${key === 'notes' ? 'A watcher’s notes' : key === 'house' ? 'A camera on the house' : `The ${r.label}`}** ${seen}`.replace('.”.', '.”');
}
/** Two starts a gap g (s) apart, f frames a second, first frame at a random time: the chance that a frame falls between them. */
export const orderChance = (g, f) => Math.min(1, g * f);
/** A third start lies halfway between the two. The chance that a frame falls into both halves, so that the whole order shows. */
export const allThree = (g, f) => clamp(g * f - 1, 0, 1);
export const framesAt = (f, phase, a, b) => { const out = [], n0 = Math.ceil((a - phase / f) * f - 1e-9); for (let n = n0; ; n++) { const t = (n + phase) / f; if (t > b + 1e-9) break; out.push(t); } return out; };
/** What this run of frames shows. `edge` = left edge of the picture in metres from the left wall; the servant stands at 1.2 m. */
export const SERVANT = 1.2, START = 11;
export function firstMover(g, f, phase, edge) { const T = framesAt(f, phase, START - 0.6, START + 1), inside = (a, b) => T.filter((t) => t > a + 1e-9 && t <= b + 1e-9).length, one = inside(START, START + g / 2), two = inside(START + g / 2, START + g); return { frames: T, one, two, between: one + two, seen: edge <= SERVANT - 0.3 + 1e-9 }; }
const chance = (c) => (c >= 1 - 1e-9 ? '100%' : c <= 0 ? '0%' : c > 0.995 ? 'over 99%' : c < 0.005 ? 'under 1%' : `${Math.round(100 * c)}%`);
export function sayFrames(g, f, phase, edge) {
  const z = firstMover(g, f, phase, edge), ms = Math.round(1000 * g);
  const a = `**Host or guest first?** The host is ${ms} ms ahead. ${z.between ? `${z.between === 1 ? 'One frame falls' : `${z.between} frames fall`} in between: the order shows` : 'No frame falls in between: both seem to start at once'}. If the camera starts at random, the chance is ${chance(orderChance(g, f))}.`;
  const b = !z.seen ? '**And the servant?** Outside the picture. No number of frames helps; only a wider picture does.' : z.one && z.two ? '**And the servant?** In the picture, and seen to start second.' : '**And the servant?** In the picture, but these frames do not give the full order. Now more frames help.';
  return `${a}\n${b}`;
}

/* ── 1.4 Is a live stream live? ── times in seconds */
export const SHOW = 7200, LIGHTSPEED = 299792.458, SOUND = 343, GEO = 35786;
export const soundDelay = (m) => m / SOUND;
export const HOP = (2 * GEO) / LIGHTSPEED;
export function span(s) {
  const f = (x) => (x >= 99.5 ? String(Math.round(x)) : x >= 9.95 ? x.toFixed(0) : String(Number(x.toPrecision(2))));
  if (s < 0.9995) return `${Number((1000 * s).toPrecision(1000 * s < 9.95 ? 2 : 3))} ms`; if (s < 119.5) return `${f(s)} s`; if (s < 3570) return `${f(s / 60)} min`; if (s < 47.95 * 3600) return `${f(s / 3600)} h`; return `${f(s / 86400)} days`;
}
/** State: place 'hall' | 'away'; delay D (s); edited; two-way link; news = delay with which the result can reach you another way; same = the delay you still call the same time. You watch the moment that is halfway through a show of two hours. */
export function lights({ place, D, edited, link, news, same }) {
  const call = 2 * D, left = SHOW / 2; const heard = (place === 'hall' || link) && call < left;
  return { place: place === 'hall', time: D <= same, uncut: !edited, heard, open: D <= news, call, late: (place === 'hall' || link) && !heard };
}
export const SWITCHES = [['place', 'same place'], ['time', 'same time'], ['uncut', 'uncut'], ['heard', 'they can hear you'], ['open', 'outcome still open']];
export const USES = [['default', 'the default definition', (z) => z.place && z.time], ['broadcast', '“live broadcast”', (z) => z.time], ['recorded', '“recorded live”', (z) => (z.time ? null : true)]];
export function sayEvening(s) {
  const z = lights(s), d = span(s.D), on = SWITCHES.filter(([k]) => z[k]).map((x) => x[1]), head = `${s.place === 'hall' ? `The sound of each moment reaches you **${d} late**` : `You get each moment **${d} late**`}. ${on.length === 5 ? 'All five lights are on.' : on.length ? `Lights on: ${list(on)}.` : 'No light is on.'}`;
  const cut = s.edited ? (s.D < 1 ? ` An editor with ${d} in hand can hide almost nothing.` : ` An editor can swap at most what fits into ${d}.`) : '';
  const answer = z.heard ? ` Your shout reaches the stage ${span(z.call)} after the moment it answers.` : z.late ? ' Your shout would arrive after the end of the show.' : ' Nobody on stage can hear you.';
  return `${head}${cut || answer}\n**Default definition: ${z.place && z.time ? 'live' : 'not live'}.** As a “live broadcast”: ${z.time ? 'yes' : 'no'}, because you call up to ${span(s.same)} the same time.`;
}
/** Eight ways of attending; we count 5 s as the same time and half an hour as too late.
    Eight ways to be there: lights place, time, uncut, heard, open. Our marks for each kind of evening. */
export const WAYS = [
  ['a seat in the hall', [1, 1, 1, 1, 1]],
  ['a screen in the next room', [1, 1, 1, 0, 1]],
  ['a video call: they hear you', [0, 1, 1, 1, 1]],
  ['a direct relay to a cinema', [0, 1, 1, 0, 1]],
  ['a relay 5 s late, one word cut', [0, 1, 0, 0, 1]],
  ['a stream, half an hour late', [0, 0, 1, 0, 0]],
  ['an edited recording', [0, 0, 0, 0, 0]],
  ['an uncut film you know nothing of', [0, 0, 1, 0, 1]],
];
export const KINDS = [['play', 'a play'], ['concert', 'a concert'], ['match', 'a football match']];
/** For one evening: say[i] = '' | 'yes' | 'no'. Is a light needed (every live case has it) or enough (every case with it is live)? null = nothing to go by. */
export function conditions(say) { return SWITCHES.map((_, k) => { const live = WAYS.filter((_, i) => say[i] === 'yes'), dead = WAYS.filter((_, i) => say[i] === 'no'), lit = [...live, ...dead].filter((w) => w[1][k]); return { needed: live.length ? live.every((w) => w[1][k]) : null, enough: lit.length ? lit.every((w) => live.includes(w)) : null }; }); }
/** All lights shared by the live cases together (`need`): do they also suffice? Two ways with the same lights and different answers show that no rule on the lights fits. `least` = every smallest set of shared lights that already keeps live and not live apart. */
export function borderOf(say) { const c = conditions(say), need = c.map((x, k) => k).filter((k) => c[k].needed), live = say.filter((x) => x === 'yes').length, dead = say.filter((x) => x === 'no').length; const slips = live ? WAYS.map((_, i) => i).filter((i) => say[i] === 'no' && need.every((k) => WAYS[i][1][k])) : []; let torn = null; WAYS.forEach((a, i) => WAYS.forEach((b, j) => { if (say[i] === 'yes' && say[j] === 'no' && a[1].join() === b[1].join()) torn ??= [i, j]; })); let least = []; if (live && dead && !slips.length) for (let s = 0; s < 32; s++) { const set = c.map((_, k) => k).filter((k) => s >> k & 1); if (!set.every((k) => c[k].needed) || WAYS.some((w, i) => say[i] === 'no' && set.every((k) => w[1][k]))) continue; if (!least.length || set.length < least[0].length) least = [set]; else if (set.length === least[0].length) least.push(set); } return { c, need, live, dead, slips, torn, least }; }
export const BORROW = { default: WAYS.map(([, l]) => (l[0] && l[1] ? 'yes' : 'no')), broadcast: WAYS.map(([, l]) => (l[1] ? 'yes' : 'no')) };
export function sayBorder(kind, say) {
  const z = borderOf(say), name = KINDS.find((k) => k[0] === kind)[1], n = z.live + z.dead; if (!n) return `For ${name}, no answer yet. **Which of the eight would you call live?**`;
  if (!z.live) return `For ${name} you call ${z.dead === 1 ? 'the one you judged' : `all ${z.dead} you judged`} not live. Mark one that is live, and the page can compare.`;
  const need = z.need.map((k) => SWITCHES[k][1]), head = `For ${name}, you call ${z.live} live and ${z.dead} not.${n < 8 ? ` ${plural(8 - n, 'answer')} open.` : ''}`;
  const a = need.length ? ` All your live cases share: **${list(need)}**.` : ' **No single light is shared by all your live cases.**';
  const names = z.least.map((s) => list(s.map((k) => SWITCHES[k][1]))), few = z.least[0]?.length;
  const fits = !z.least.length ? '' : few === need.length ? (few === 1 ? 'That light alone fits the answers you gave.' : 'Together they fit the answers you gave, and none can be left out.') : `${few === 1 ? `One light already fits your answers: **${list(names, 'or')}**.` : `**${cap(names[0])}** already fit your answers${names.length > 1 ? ', and so would another choice of as many' : ''}.`} These cases cannot tell whether you need more.`;
  const b = z.torn ? `\nNo rule on these lights fits: “${WAYS[z.torn[0]][0]}” and “${WAYS[z.torn[1]][0]}” have the same lights.` : !z.dead ? '\nNothing is refused yet, so the border is not tested.' : !z.slips.length ? `\n${fits}` : `\n${need.length ? `Shared, but not enough: “${WAYS[z.slips[0]][0]}” has ${need.length === 1 ? 'it' : 'them'} too, and you refuse it.` : 'So what you ask for is not one light, nor several together.'}`;
  return head + a + b;
}
/** NESTA 2010, Table 5: agree and strongly agree, in per cent. Cinema n = 1,316, theatre n = 1,216. */
export const SURVEY = { emotion: ['felt an emotional response', 88.2, 72.7], world: ['lost track of time', 63.2, 47.8], absorbed: ['were totally absorbed', 92.1, 77.2] };
export const NC = 1316, NT = 1216;
/** Two groups of people; an easily moved one says yes with chance e, the other with chance o, WHEREVER they sit. c, t: share of the first group in the cinema and in the theatre. All in per cent. */
export const noEffect = (c, t, e, o) => [(c * e + (100 - c) * o) / 100, (t * e + (100 - t) * o) / 100];
export const margin = (pc, pt) => 196 * Math.sqrt(((pc / 100) * (1 - pc / 100)) / NC + ((pt / 100) * (1 - pt / 100)) / NT);
export function saySurvey(key, c, t, e, o) {
  const [, C, T] = SURVEY[key], [a, b] = noEffect(c, t, e, o), off = Math.max(Math.abs(a - C), Math.abs(b - T)), fit = off <= 1.5, g = a - b;
  return `Survey: cinema ${C.toFixed(1)}%, theatre ${T.toFixed(1)}%, a gap of ${(C - T).toFixed(1)} points. Model: ${a.toFixed(2)}% and ${b.toFixed(2)}%, a gap of ${g.toFixed(2).replace('-', '−').replace(/^−0\.00$/, '0.00')}.\n${fit ? '**The model comes within 1.5 points of both bars, and in it the place does nothing.** So the survey alone cannot rule it out.' : e === o ? 'Both groups answer alike, so the mix cannot make a gap.' : c === t ? 'Both houses have the same mix, so the model has no gap.' : 'Not yet: one of the bars is off by more than 1.5 points.'}`;
}
