// Models for LAW 1.1–1.4: cards against tests, the island of rules, the unjust statute, the town of eight demands. No page code here.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Repeatable uniform numbers (mulberry32). */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 1.1 cards and tests ── */
/** The five tests that can be put to a single rule, and one that cannot. `own` is the question in full. */
export const TESTS = [
  { key: 'force', name: 'a threat backs it', own: 'Is a penalty threatened for breaking it?' },
  { key: 'made', name: 'a state made it', own: 'Did an organ of one state make it?' },
  { key: 'known', name: 'a state applies it', own: 'Do state law or state courts treat it as law today?' },
  { key: 'judge', name: 'someone decides', own: 'Is somebody appointed to decide about breaches?' },
  { key: 'all', name: 'binds without consent', own: 'Does it claim to bind people who never agreed to it?' },
];
/** The cards. a: our answers to the five tests, y = yes, n = no, o = open. why: the reason for each answer. */
export const CARDS = [
  { id: 'insurance', name: 'car insurance', where: 'Great Britain, Road Traffic Act 1988, s 143', text: 'Nobody may use a motor vehicle on a road unless an insurance policy covers that use.', a: 'yyyyy',
    why: ['The section makes a breach an offence.', 'An Act of Parliament.', 'British courts apply it.', 'The criminal courts.', 'It asks no driver for consent.'] },
  { id: 'will', name: 'two witnesses', where: 'England and Wales, Wills Act 1837, s 9', text: 'A will is valid only if it is in writing, signed, and witnessed by two people present together.', a: 'nyyyy',
    why: ['Nobody is punished for making no will. A faulty one is just void.', 'An Act of Parliament.', 'Courts apply it to every will made there.', 'The courts decide whether a will is valid.', 'Whoever wants to make a will there must use this form.'] },
  { id: 'supreme', name: 'supreme law', where: 'South Africa, Constitution of 1996, s 2', text: 'The Constitution is the supreme law. Law or conduct inconsistent with it is invalid.', a: 'nyyyy',
    why: ['The clause makes bad law invalid. It threatens nobody.', 'A constitutional assembly made it.', 'South African courts apply it to other law.', 'The courts, up to the Constitutional Court.', 'It binds everyone in the Republic.'] },
  { id: 'decree', name: 'decree of 1941', where: 'Germany, Eleventh Decree, 25 November 1941', text: 'Jews who live abroad lose their German citizenship.', a: 'oynyy',
    why: ['It takes a status away. It does not punish the breach of a rule.', 'The government of the day issued it.', 'In 1968 the Federal Constitutional Court held it void from the beginning.', 'Offices of the state applied it at the time.', 'It asked nobody.'] },
  { id: 'fono', name: 'village curfew', where: 'Samoa, Village Fono Act 1990, text of 2017, s 5', text: 'A village council may set a curfew in its village and classify misconduct and penalties.', a: 'ynyyy',
    why: ['The council may set penalties.', 'The council of the village makes the rule. The state’s Act allows it.', 'The Act recognises it. Village misconduct is not by itself an offence against state law.', 'The village council.', 'It applies in the village.'] },
  { id: 'custom', name: 'custom', where: 'Vanuatu, Constitution of 1980', text: 'Customary law continues to have effect as part of the law of the Republic.', a: 'onyyy',
    why: ['Some customs know offences, others do not.', 'No organ of the state made the customs.', 'The Constitution says so.', 'The Constitution calls for village or island courts, with a role for chiefs.', 'A custom does not wait for each person’s consent.'] },
  { id: 'kadhi', name: 'Kadhis’ courts', where: 'Kenya, Constitution of 2010, Art. 170(5)', text: 'Muslim law governs status, marriage, divorce or inheritance if all parties are Muslims and submit to the court.', a: 'nnyyn',
    why: ['The clause gives a power to decide. It threatens nobody.', 'The state set up the court. It did not make the religious law.', 'The Constitution gives the court its powers.', 'The Kadhi.', 'All parties must submit to the court.'] },
  { id: 'treaty', name: 'keep treaties', where: 'Vienna Convention on the Law of Treaties, 1969, Art. 26', text: 'A treaty in force binds its parties, and they must perform it in good faith.', a: 'noyon',
    why: ['No sovereign stands over the states, and the clause threatens nothing.', 'Many states made it together. No single one could.', 'States and courts treat it as law.', 'An international court can decide only where states have accepted it.', 'It binds the parties to the treaty.'] },
  { id: 'practice', name: 'state practice', where: 'Statute of the International Court of Justice, Art. 38(1)(b)', text: 'The Court applies international custom, as evidence of a general practice accepted as law.', a: 'noyoo',
    why: ['The clause threatens nothing.', 'It grows from the practice of many states. Nobody enacts it.', 'The Court must apply it.', 'The Court can decide only where states have accepted it.', 'No signature is needed. Whether it binds a state that always objected is debated.'] },
  { id: 'eye', name: 'eye for an eye', where: 'Babylon, Hammurabi’s collection, § 196, 18th century BCE', text: 'A man who destroys the eye of another man shall have his own eye destroyed.', a: 'yynoy',
    why: ['The text names the harm.', 'It was issued in the name of the king.', 'No state applies it today.', 'Judges existed. Whether they used this text is disputed.', 'It asks nobody for consent.'] },
  { id: 'chess', name: 'touch and move', where: 'FIDE Laws of Chess, from 1 January 2023, Art. 4.3.1', text: 'A player on the move who touches their own piece, meaning to move it, must move it if it can be moved.', a: 'ynnyn',
    why: ['Persistent refusal to obey the Laws loses the game.', 'An international federation made it.', 'It is a rule of the game.', 'The arbiter.', 'It binds those who sit down to play.'] },
  { id: 'club', name: 'club by-law', where: 'invented example', text: 'Members who have not paid by 1 March lose their key. The committee decides.', a: 'ynoyn',
    why: ['The key is lost.', 'The members made it.', 'In some countries courts enforce club rules as a contract.', 'The committee.', 'It binds members, who joined.'] },
  { id: 'web', name: 'website terms', where: 'invented example', text: 'Accounts that insult others are closed. Our staff decide.', a: 'ynoyn',
    why: ['The account is closed.', 'A firm made it.', 'Courts may treat terms as a contract, but not all of them.', 'The firm’s staff.', 'Users click to agree.'] },
  { id: 'gunman', name: 'the gunman', where: 'thought experiment, H. L. A. Hart, 1958', text: 'Your money or your life.', a: 'ynnny',
    why: ['The threat is the whole point.', 'One armed person said it.', 'Robbery is a crime.', 'The gunman alone, appointed by nobody.', 'The victim never agreed.'] },
  { id: 'queue', name: 'the queue', where: 'everyday rule', text: 'Join the queue at its end.', a: 'onnny',
    why: ['Angry looks, but no fixed penalty.', 'Nobody made it.', 'Courts do not hear such cases.', 'Nobody is appointed.', 'It is expected of strangers too.'] },
  { id: 'promise', name: 'keep promises', where: 'moral rule', text: 'Keep your promises.', a: 'onony',
    why: ['Blame, but no fixed penalty.', 'Nobody made it.', 'Some promises are contracts. Most are not.', 'Nobody is appointed.', 'It is meant for everyone.'] },
];
/** Two invented sorters. l = law, n = not law, u = unsure. */
export const SORTERS = { one: 'lllnlluullnnunnn', two: 'llllllluuluLnnnn'.toLowerCase() };
export const EMPTY = '-'.repeat(CARDS.length);
export const isSorting = (s) => typeof s === 'string' && s.length === CARDS.length && /^[-lnu]+$/.test(s);
/** What becomes of one card: hit, wide (the test lets in what you keep out), narrow (it shuts out what you let in), open (the test has no clear answer) or free (you are unsure or have not said). */
export const judge = (mine, answer) => (mine !== 'l' && mine !== 'n' ? 'free' : answer === 'o' ? 'open' : (mine === 'l') === (answer === 'y') ? 'hit' : mine === 'l' ? 'narrow' : 'wide');
/** Count the fates of all cards under a list of answers. */
export function tally(sorting, answers) { const t = { hit: 0, wide: 0, narrow: 0, open: 0, free: 0, fate: [] }; for (let i = 0; i < CARDS.length; i++) { const f = judge(sorting[i], answers[i]); t[f]++; t.fate.push(f); } t.miss = t.wide + t.narrow; return t; }
export const answersOf = (k) => CARDS.map((c) => c.a[k]);
/** The recipe “at least k of these tests”: yes if enough are passed, no if even the open ones cannot save it, otherwise open. */
export const recipe = (tests, k) => CARDS.map((c) => { let y = 0, o = 0; for (const t of tests) { if (c.a[t] === 'y') y++; else if (c.a[t] === 'o') o++; } return y >= k ? 'y' : y + o < k ? 'n' : 'o'; });
/** Try every recipe of this kind: 31 sets of tests, each with every k. Fewest misses first, then fewest open cards. */
export function bestRecipe(sorting) { let best = null; for (let m = 1; m < 32; m++) { const tests = [0, 1, 2, 3, 4].filter((t) => m & (1 << t)); for (let k = 1; k <= tests.length; k++) { const t = tally(sorting, recipe(tests, k)); if (!best || t.miss < best.miss || (t.miss === best.miss && t.open < best.open)) best = { tests, k, miss: t.miss, open: t.open }; } } return best; }

/* ── 1.2 the island of rules ── */
export const ISLE = { rules: 24, years: 60, start: 20, drift: 0.05, clearUp: 0.05, forget: 0.04, change: 0.75, list: 0.75, sideDoubt: 0.5, byJudge: 0.1, quarrel: { clear: 0.05, outdated: 0.1, doubtful: 0.15 }, fade: 0.2, judge: 0.7, judgeDoubt: 0.35 };
/** Yearly chances under the powers now in force. on: {list, change, judge} true or false; a: share of the time officials keep to the rules about rules. */
export function chances(on, a, events, K = ISLE) {
  const c = on.change ? K.change * a : 0, l = on.list ? K.list * a : 0, j = on.judge ? a : 0;
  return { event: events / K.rules, change: c, side: K.sideDoubt * (1 - (on.list ? a : 0)), list: l, byJudge: K.byJudge * j, fadeClear: 1 - (1 - K.fade) * (1 - K.judge * j), fadeDoubt: 1 - (1 - K.fade) * (1 - K.judgeDoubt * j), jClear: K.judge * j, jDoubt: K.judgeDoubt * j };
}
const OFF = { list: false, change: false, judge: false };
/** Exact expected numbers, year by year. State of a rule: clear or doubtful, up to date or outdated. */
export function expected(on, a, events, K = ISLE) {
  let s = [1, 0, 0, 0], q = [0, 0]; const out = [{ quarrels: 0, doubtful: 0, outdated: 0, acts: 0 }]; // index = outdated + 2·doubtful
  for (let y = 1; y <= K.years; y++) {
    const c = chances(y > K.start ? on : OFF, a, events, K); let acts = 0; const age = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) for (const [o, po] of i & 1 ? [[1, 1]] : [[1, c.event], [0, 1 - c.event]]) for (const [d, pd] of i & 2 ? [[1, 1]] : [[1, K.forget], [0, 1 - K.forget]]) age[o + 2 * d] += s[i] * po * pd;
    const mid = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) { const p = age[i]; if (!(i & 1)) { mid[i] += p; continue; } const made = p * c.change, drift = p * (1 - c.change) * K.drift; acts += made; mid[i] += p - made - drift; mid[i & 2] += drift; mid[2] += i & 2 ? made : made * c.side; if (!(i & 2)) mid[0] += made * (1 - c.side); }
    s = [...mid]; for (const i of [2, 3]) { const p = mid[i], byList = p * c.list, byJ = (p - byList) * c.byJudge, self = (p - byList - byJ) * K.clearUp; acts += byList; s[i] = p - byList - byJ - self; s[i - 2] += byList + byJ + self; }
    const N = K.rules, qc = q[0] + N * (s[0] * K.quarrel.clear + s[1] * K.quarrel.outdated), qd = q[1] + N * (s[2] + s[3]) * K.quarrel.doubtful;
    q = [qc * (1 - c.fadeClear), qd * (1 - c.fadeDoubt)]; acts = acts * N + qc * c.jClear + qd * c.jDoubt;
    out.push({ quarrels: q[0] + q[1], doubtful: N * (s[2] + s[3]), outdated: N * (s[1] + s[3]), acts });
  }
  return out;
}
/** One run with chance. Returns the four counts for every year, and the state of every rule for every year. */
export function runIsle(on, a, events, seed, K = ISLE) {
  const r = rng(seed), N = K.rules, o = new Uint8Array(N), d = new Uint8Array(N); let qc = 0, qd = 0; const out = [{ quarrels: 0, doubtful: 0, outdated: 0, acts: 0, rules: Array(N).fill(0) }];
  for (let y = 1; y <= K.years; y++) {
    const c = chances(y > K.start ? on : OFF, a, events, K); let acts = 0;
    for (let i = 0; i < N; i++) { const u = [r(), r(), r(), r(), r(), r(), r(), r()]; if (u[0] < c.event) o[i] = 1; if (u[1] < K.forget) d[i] = 1;
      if (o[i]) { if (u[2] < c.change) { o[i] = 0; acts++; if (u[3] < c.side) d[i] = 1; } else if (u[4] < K.drift) o[i] = 0; }
      if (d[i]) { if (u[5] < c.list) { d[i] = 0; acts++; } else if (u[6] < c.byJudge || u[7] < K.clearUp) d[i] = 0; } }
    for (let i = 0; i < N; i++) { const u = r(); if (d[i]) qd += u < K.quarrel.doubtful; else qc += u < (o[i] ? K.quarrel.outdated : K.quarrel.clear); }
    const end = (n, pj) => { let left = 0; for (let k = 0; k < n; k++) { const u = r(), w = r(); if (u < pj) acts++; else if (w >= K.fade) left++; } return left; }; qc = end(qc, c.jClear); qd = end(qd, c.jDoubt);
    out.push({ quarrels: qc + qd, doubtful: d.reduce((x, y2) => x + y2, 0), outdated: o.reduce((x, y2) => x + y2, 0), acts, rules: Array.from(o, (x, i) => x + 2 * d[i]) });
  }
  return out;
}
/** Mean of a list of yearly records over the last 20 years. */
export const lateMean = (run) => { const t = run.slice(-20), m = (k) => t.reduce((s, x) => s + x[k], 0) / t.length; return { quarrels: m('quarrels'), doubtful: m('doubtful'), outdated: m('outdated'), acts: m('acts') }; };

/** Chance that two officials drawn at random apply different versions. p: share who hold the listed version anyway; a: share who follow the list. */
export const twoJudges = (p, a) => 2 * (1 - a) * (1 - p) * (a + (1 - a) * p);
/** A bench of n officials: exactly p·n hold the listed version, exactly a·n follow the list, chosen independently. ans 1 = listed version. */
export function bench(n, p, a, seed) { const r = rng(seed), mix = () => { const x = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }; const h = mix(), f = mix(), np = Math.round(p * n), na = Math.round(a * n); const hold = Array(n).fill(0), follow = Array(n).fill(0); h.slice(0, np).forEach((i) => { hold[i] = 1; }); f.slice(0, na).forEach((i) => { follow[i] = 1; }); const ans = hold.map((x, i) => (follow[i] ? 1 : x)), one = ans.reduce((x, y) => x + y, 0); return { hold, follow, ans, one, split: (2 * one * (n - one)) / (n * (n - 1)) }; }

/* ── 1.3 the unjust statute ── */
/** Verdicts on a statute. u: injustice 0–10 as the reader rates it; evil: from here Hart’s reader refuses to obey; edge: from here Radbruch’s conflict is intolerable (11 = never); denied: equality was deliberately betrayed. */
export function lanes(u, evil, edge, denied) {
  return {
    hart: { law: true, bind: u < evil, key: u < evil ? 'law' : 'evil' },
    radbruch: { law: !denied && u < edge, bind: !denied && u < edge, key: denied ? 'never' : u >= edge ? 'yields' : u ? 'flawed' : 'law' },
    natural: { law: true, bind: u === 0, key: u ? 'weak' : 'law' },
  };
}
/** The informer: three decisions and what follows for the informer and for the judges who passed the sentence. Assumed: the old code punishes unlawful deprivation of liberty, and a valid statute is an excuse. valid: the statute is law; reach: a later statute may punish the old deed; old: the report was a crime even under a valid statute. */
export function informer(valid, reach, old) {
  const ways = []; if (!valid) ways.push('void'); if (reach) ways.push('reach'); if (old) ways.push('old');
  return { ways, informer: ways.length > 0, judges: valid ? 'covered' : 'exposed' };
}
export const GROUNDS = { never: 'the old rule was never law', own: 'the old state’s own law forbade the act', both: 'the old law and international law forbade it', trust: 'trust in the old excuse gives way' };
export const COURTS = [
  { id: 'bamberg', name: 'Bamberg, 27 July 1949', court: 'Court of Appeal, Bamberg', deed: [1944, 1944], what: 'an informer of 1944', year: 1949, about: 'Someone had reported another person’s remarks about Hitler. A court martial passed sentence. Was the report itself a crime?', ground: 'own', said: 'The statutes stood. The informer had no duty to report and used the court martial as a tool, against the Criminal Code of 1871 (as reported by Dyzenhaus, 2008).' },
  { id: 'citizen', name: 'Karlsruhe, 14 February 1968', court: 'Federal Constitutional Court, BVerfGE 23, 98', deed: [1941, 1941], what: 'the decree of 1941', year: 1968, about: 'The decree took German citizenship from Jews who lived abroad. Had they really lost it?', ground: 'never', said: 'The conflict with justice had reached so intolerable a degree that the decree was void from the beginning.' },
  { id: 'border', name: 'Karlsruhe, 24 October 1996', court: 'Federal Constitutional Court, BVerfGE 95, 96', deed: [1971, 1989], what: 'border deaths, GDR', year: 1996, about: 'Leaders and a soldier of the GDR were convicted later of killings at its border. They relied on the GDR’s law and practice.', ground: 'trust', said: 'The ban on retroactive punishment is absolute, but it rests on trust. A state that calls for the gravest wrong beyond its written law, and gravely disregards human rights, offers no such trust.' },
  { id: 'strasbourg', name: 'Strasbourg, 22 March 2001', court: 'European Court of Human Rights, Streletz, Kessler and Krenz v. Germany', deed: [1971, 1989], what: 'border deaths, GDR', year: 2001, about: 'Three former leaders of the GDR complained that they were punished for acts that were no crime when they were done.', ground: 'both', said: 'The acts were offences under the law of the GDR itself, and under international law on human rights, when they were committed.' },
];

/* ── 1.4 the town ── */
export const DEMANDS = ['there is a rule', 'it is published', 'it looks ahead', 'it can be understood', 'it does not contradict', 'it can be obeyed', 'it stays put', 'officials keep to it'];
export const DEMAND_SHORT = ['a rule', 'published', 'looks ahead', 'clear', 'consistent', 'possible', 'stable', 'applied'];
export const DEMAND_FAIL = ['cases are decided one by one, without a rule', 'the rule is secret', 'the rule comes after the deed', 'nobody can understand the rule', 'the rule contradicts another one', 'the rule asks for the impossible', 'the rule changes before it is used', 'officials do something else'];
export const product = (l) => l.reduce((x, y) => x * y, 1), weakest = (l) => Math.min(...l), average = (l) => l.reduce((x, y) => x + y, 0) / l.length;
/** Share of plans that work when a share `score` rest on knowledge and the others on a blind choice among m options. */
export const planShare = (score, m) => 1 / m + (1 - 1 / m) * score;
/** A town of n residents. Each plan passes eight independent steps; if one fails, the official’s choice is one of m at random. Result per resident: 2 known, 1 lucky, 0 failed. */
export function town(levels, m, n, seed) { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { let ok = true; for (let k = 0; k < 8; k++) if (r() >= levels[k]) ok = false; const luck = r() < 1 / m; out.push(ok ? 2 : luck ? 1 : 0); } return out; }
