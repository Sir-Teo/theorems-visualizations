// Models for LAW 1.5–1.8: relations between two people, one claim and its voice, old rules on injury, one crash in four countries.

/* ── 1.5 Rights, duties, powers and immunities ──
 * X owns a fenced piece of land. `leave`: Y may go in. Each promise of X is 0 (none), 1 (offered) or 2 (binding contract).
 * Our assumption: a binding promise to keep the leave makes taking it back without effect. */
export const PROMISES = { gate: 'to leave the gate open', keep: 'not to take the leave back', go: 'to go in and water the trees' };
export const START = { leave: 0, gate: 0, keep: 0, go: 0 };
const P = Object.keys(PROMISES);
/** All moves that are open in a state: [name, who, promise or null, next state]. */
export function moves(s) {
  const out = [];
  if (!s.leave) out.push(['give', 'X', null, { ...s, leave: 1 }]);
  else if (s.keep !== 2) out.push(['take', 'X', null, { ...s, leave: 0, keep: 0 }]);
  for (const p of P) {
    if (s[p] === 0 && (p !== 'keep' || s.leave)) out.push(['offer', 'X', p, { ...s, [p]: 1 }]);
    if (s[p] === 1) out.push(['withdraw', 'X', p, { ...s, [p]: 0 }], ['accept', 'Y', p, { ...s, [p]: 2 }]);
    if (s[p] === 2) out.push(['release', 'Y', p, { ...s, [p]: 0 }]);
  }
  return out;
}
export const play = (s, name, p = null) => moves(s).find((m) => m[0] === name && m[2] === p)?.[3] ?? null;
export const key = (s) => `${s.leave}${s.gate}${s.keep}${s.go}`;
export const unkey = (k) => ({ leave: +k[0], gate: +k[1], keep: +k[2], go: +k[3] });
/** Every state that can be reached from the start, by walking through all moves. */
export const STATES = (() => { const seen = new Map([[key(START), START]]); for (const s of seen.values()) for (const m of moves(s)) if (!seen.has(key(m[3]))) seen.set(key(m[3]), m[3]); return [...seen.values()]; })();
/** Has this person a duty to the other to do this act? */
export const duty = (s, who, act) => ({ 'Y off': !s.leave, 'Y in': false, 'X off': false, 'X in': s.go === 2, 'X open': s.gate === 2, 'X lock': false })[`${who} ${act}`];
const OPPOSITE = { in: 'off', off: 'in', open: 'lock', lock: 'open' };
export const privilege = (s, who, act) => !duty(s, who, OPPOSITE[act]);
/** Can this person change that part of the other's position by an act of their own? Read off from the list of moves, not written down twice. */
export const power = (s, who) => moves(s).some((m) => m[1] === who && (who === 'X' ? m[0] === 'give' || m[0] === 'take' : true));
/** The six lines of the board: [id, X's word, sentence, Y's word, pair]. */
export function board(s) {
  const first = (who, act, yes, no) => { const d = duty(s, who, act), a = d ? 'duty' : 'privilege', b = d ? 'claim' : 'no-right', pair = d ? 'claim' : 'privilege'; return who === 'X' ? [`${who} ${act}`, a, d ? yes : no, b, pair] : [`${who} ${act}`, b, d ? yes : no, a, pair]; };
  const px = power(s, 'X'), py = power(s, 'Y');
  return [
    first('Y', 'off', 'Y must stay off the land', 'Y may go in'),
    first('X', 'off', '', 'X may go in'),
    first('X', 'in', 'X must go in', 'X may stay out'),
    first('X', 'open', 'X must leave the gate open', 'X may lock the gate'),
    ['leave', px ? 'power' : 'disability', s.leave ? (px ? 'X can take the leave back' : 'X cannot take the leave back') : 'X can give Y leave to go in', px ? 'liability' : 'immunity', px ? 'power' : 'immunity'],
    ['promise', py ? 'liability' : 'immunity', !py ? 'Y has nothing to accept or release' : P.some((p) => s[p] === 1) ? 'Y can accept an offer of X' : 'Y can release X from a promise', py ? 'power' : 'disability', py ? 'power' : 'immunity'],
  ];
}
const ACTS = [['Y', 'off', 'Y must stay off, so Y may stay off'], ['X', 'in', 'X may go in, and must'], ['X', 'open', 'X may leave the gate open, and must']];
/** Sentences people say about rights: when they speak of a state at all, whether they hold there, and which fact breaks them. */
export const SAYINGS = [
  { id: 'let', text: 'If Y may go in, X must let Y in', about: (s) => !!s.leave, holds: (s) => duty(s, 'X', 'open'), why: () => 'Y may go in, yet X may lock the gate' },
  { id: 'free', text: 'Who may do a thing is not bound to do it', about: () => true, holds: (s) => !ACTS.some(([w, a]) => privilege(s, w, a) && duty(s, w, a)), why: (s) => ACTS.find(([w, a]) => duty(s, w, a))[2] },
  { id: 'back', text: 'What X has allowed, X can forbid again', about: (s) => !!s.leave, holds: (s) => power(s, 'X'), why: () => 'X is bound by contract, so the leave stays' },
  { id: 'owes', text: 'Who has a liability owes something already', about: (s) => power(s, 'X') || power(s, 'Y'), holds: (s) => (!power(s, 'X') || duty(s, 'Y', 'off')) && (!power(s, 'Y') || duty(s, 'X', 'in') || duty(s, 'X', 'open')), why: (s) => (power(s, 'X') && !duty(s, 'Y', 'off') ? 'X can end the leave, so Y has a liability, and Y owes nothing on this board' : 'Y can act on a promise, so X has a liability, and X owes no act on this board') },
  { id: 'waive', text: 'Who holds a claim can give it up', about: (s) => duty(s, 'Y', 'off') || duty(s, 'X', 'in') || duty(s, 'X', 'open'), holds: (s) => (!duty(s, 'Y', 'off') || !!play(s, 'give')) && ['go', 'gate'].every((p) => s[p] !== 2 || !!play(s, 'release', p)), why: () => '' },
];
export const judge = (saying, s) => (!saying.about(s) ? 'silent' : saying.holds(s) ? 'holds' : 'breaks');
/** Everyday sentences with “right”: what each of the four relations would say, and how it stands to the words. said | more | against | open */
export const RELATIONS = ['claim', 'privilege', 'power', 'immunity'];
export const SENTENCES = [
  { say: '“I have a right that you stay off my land.”', from: 'after Hohfeld’s own example, United States, 1913', read: { claim: ['said', 'You have a duty to stay off. This is what the words say.'], privilege: ['more', 'I may go in myself. True of most owners, but the sentence speaks of what you must do.'], power: ['more', 'I can end your duty by giving leave. Often true, but not said.'], immunity: ['more', 'You cannot end my claim by yourself. Often true, but not said.'] } },
  { say: '“I have a right to walk on my own land.”', from: 'after Hohfeld’s own example, United States, 1913', read: { claim: ['more', 'You must not stop me. A further relation: it can be missing where the first is present.'], privilege: ['said', 'I have no duty to you to stay off. This is what the words say.'], power: ['against', 'A walk changes nobody’s duties. The words do not speak of a legal change.'], immunity: ['more', 'You cannot forbid it. Often true, but not said.'] } },
  { say: '“Eat the salad, if you can; you have our license to do so, but we don’t agree not to interfere with you.”', from: 'the owners of a salad, in Hohfeld 1913', read: { claim: ['against', 'The owners would have to let the eater eat. They say that they do not agree to this.'], privilege: ['said', 'The eater who succeeds wrongs nobody. This is what the words say.'], power: ['against', 'The eater could change the owners’ duties. Nothing here says so.'], immunity: ['open', 'The owners could not take the licence back. They do not say whether they can.'] } },
  { say: '“An owner has the right to sell.”', from: 'an everyday sentence; the reading follows Hohfeld 1913 on transfer', read: { claim: ['more', 'Others must not hinder the sale. A further relation, not said.'], privilege: ['more', 'Selling breaks no duty. Usually true, but an owner can be able to sell and yet have promised not to.'], power: ['said', 'By an act of will the owner ends one person’s ownership and makes another’s.'], immunity: ['more', 'Others cannot sell it for the owner. Often true, but not said.'] } },
  { say: '“A traveller has a right to a room at the inn.”', from: 'common law of innkeepers in the United States, as discussed by Hohfeld 1913', read: { claim: ['open', 'The innkeeper has a duty to everybody even now. Bruce Wyman, whom Hohfeld quotes, saw it so.'], privilege: ['against', 'It would only say that asking for a room is no wrong. The words ask for more.'], power: ['open', 'By asking and offering to pay, the traveller creates the duty. This is Hohfeld’s own reading.'], immunity: ['against', 'The innkeeper could not change the traveller’s position. The words are about getting a room.'] } },
  { say: '“Every child has the right … to have a legal practitioner assigned to the child by the state”', from: 'Constitution of South Africa, 1996, s 28(1)(h), for civil cases where substantial injustice would otherwise result', read: { claim: ['said', 'The state has a duty to the child. This is what the words say.'], privilege: ['against', 'The child does no wrong by having a lawyer. True, but far less than the words say.'], power: ['open', 'The child can start the duty by asking. The section does not say who must ask.'], immunity: ['more', 'Ordinary laws cannot take it away. That would follow from other parts of a constitution, not from these words.'] } },
  { say: '“The company has a right not to be taxed.”', from: 'an exemption in a charter; Hohfeld 1913 files such cases under immunity', read: { claim: ['open', 'The state would have a duty not to tax. Hohfeld’s point is that this is not the best description.'], privilege: ['more', 'The company does no wrong by not paying. True as long as no tax is laid on it.'], power: ['against', 'The company could change the state’s position. The words do not speak of that.'], immunity: ['said', 'The state cannot create a tax duty for it. This is Hohfeld’s reading.'] } },
  { say: '“All persons … can call upon public authorities to enforce the rights of nature.”', from: 'Constitution of Ecuador, 2008, Art. 71', read: { claim: ['open', 'The authorities would then owe the caller an answer. The sentence does not say what they must do.'], privilege: ['open', 'Nobody does wrong by calling, even without a personal stake. True, but perhaps too little.'], power: ['open', 'A call sets the authorities in motion and so changes what they must do. A likely reading; it is ours.'], immunity: ['against', 'The authorities could not change the caller’s position. The words do not speak of that.'] } },
];

/* ── 1.6 Who can be a legal person? ──
 * Three questions for one claim. Status: yes | no | open (the passages read for the page do not say). */
export const HOLDERS = {
  child: { name: 'a child', short: 'child', law: 'South Africa, Constitution 1996 and Children’s Act 2005', voice: 'the parent or guardian', limit: 'A full person who mostly acts through others: having rights and using them are two things.' },
  company: { name: 'a company', short: 'company', law: 'England and Wales, Companies Act 2006', voice: 'the directors', limit: 'Not every right of a human being. South Africa’s Constitution, s 8(4), gives juristic persons basic rights only as far as the nature of both allows.' },
  deity: { name: 'a temple deity', short: 'deity', law: 'India, Supreme Court, 29 March 2000 and 9 November 2019', voice: 'the shebait (manager)', limit: 'In law the person is the consecrated idol, as the seat of a pious purpose. In 2019 the Court refused to make a piece of land a person.' },
  river: { name: 'Te Awa Tupua', short: 'Te Awa Tupua', law: 'Aotearoa New Zealand, Act 2017 No 7, as first enacted', voice: 'Te Pou Tupua', limit: 'The Act creates no rights in water and leaves existing private property rights as they were (s 16).' },
  nature: { name: 'nature, Pacha Mama', short: 'nature', law: 'Ecuador, Constitution of 2008', voice: 'one caller', limit: 'The text calls nature a subject of rights. The articles read here do not use the word “person”.' },
};
export const GATES = ['Is there a holder?', 'Who may speak?', 'Whose is the result?'];
const GATE = {
  child: {
    sue: [['yes', 'The child, from birth on. Section 28 gives rights to “every child”.'], { here: ['yes', 'A parent or guardian assists or represents the child (Act, s 18(3)). The child may also bring the matter, with help (s 14).'], gone: ['yes', 'The child, with help (Act, s 14). Others may act for the child when a basic right or the Act is at stake (s 15). The state assigns a lawyer if substantial injustice would otherwise result.'] }, ['yes', 'The child’s. A guardian must safeguard the child’s property (Act, s 18(3)).']],
    owe: [['open', 'The passages read say that children have rights. They do not say when a child owes money.'], { here: ['yes', 'The guardian assists or represents the child in contractual and other legal matters (Act, s 18(3)).'], gone: ['yes', 'The state assigns a lawyer in civil proceedings affecting the child, if substantial injustice would otherwise result (s 28(1)(h)).'] }, ['open', 'Whose money would pay is not said in the passages read.']],
  },
  company: {
    sue: [['yes', 'The company, from the date of incorporation (s 16).'], { here: ['yes', 'People act for it. A paper is signed by two authorised signatories, or by one director before a witness (s 44).'], gone: ['yes', 'If a director’s breach is the cause, a member may claim on behalf of the company (s 260). A court must permit it to go on (s 261).'] }, ['yes', 'The company’s. In the member’s claim, too, relief is sought on behalf of the company (s 260).']],
    owe: [['yes', 'The company. It can do all that an incorporated company can do (s 16).'], { here: ['yes', 'People act for it, as before: directors sign, for example (s 44).'], gone: ['open', 'A company must have a director (s 154), and the government can order it to appoint one (s 156). Who answers until then is not in the sections read.'] }, ['yes', 'The company pays. In a company limited by shares, members owe at most what is unpaid on their shares (s 3).']],
  },
  deity: {
    sue: [['yes', 'The idol, once consecrated and installed at a public place (2000). It can hold property.'], { here: ['yes', 'The shebait, much as a guardian acts for a minor (2000).'], gone: ['yes', 'A worshipper, as next friend, when the shebait neglects the duty or acts against the deity. If the next friend’s good faith is contested, the court must test it (2019).'] }, ['yes', 'The deity’s. The court does not hand the property to the next friend, who speaks in this one case only (2019).']],
    owe: [['yes', 'The deity can be party to a case: an older judgment quoted in 2019 speaks of defending the property in court and of being taxed.'], { here: ['yes', 'The shebait, who has the property in charge.'], gone: ['open', 'The passages read deal with claims for the deity, not with claims against it.'] }, ['open', 'Taxes fall on the deity through the shebait. Other debts are not covered by the passages read.']],
  },
  river: {
    sue: [['yes', 'Te Awa Tupua, “a legal person” with all the rights, powers, duties and liabilities of one (s 14).'], { here: ['yes', 'Te Pou Tupua, an office of two persons: one nominated by the iwi with interests in the river, one on behalf of the Crown (ss 18–20).'], gone: ['no', 'Its rights “must be exercised” by Te Pou Tupua (s 14(2)). The sections read name no other voice. The right remains, unused, until the office is filled.'] }, ['yes', 'Te Awa Tupua’s. It holds its own fund, Te Korotete, for its health and well-being (ss 57–58).']],
    owe: [['yes', 'Te Awa Tupua has the liabilities of a legal person (s 14).'], { here: ['yes', 'Te Pou Tupua, in the name of Te Awa Tupua (s 14(2)).'], gone: ['no', 'Te Pou Tupua must take the responsibility (s 14(2)). With the office empty, the sections read name nobody who answers.'] }, ['yes', 'Te Pou Tupua is responsible, apart from exclusions for land (ss 21, 56). Its two members do not pay themselves if they acted in good faith within their functions.']],
  },
  nature: {
    sue: [['yes', 'Nature, which has the right to respect for its existence and its cycles (Arts 10, 71).'], { here: ['yes', 'Any person, community, people or nation can call on the authorities (Art. 71). No office is named.'], gone: ['yes', 'Anybody else. The right to call belongs to all persons and communities (Art. 71), so one silent caller stops nothing.'] }, ['yes', 'Nature’s: it has the right to be restored, apart from any payment to people who depend on it (Art. 72).']],
    owe: [['no', 'Arts 10, 71 and 72 give nature rights. They lay no duty or debt on it.'], { here: ['no', 'The question does not arise.'], gone: ['no', 'The question does not arise.'] }, ['no', 'The question does not arise.']],
  },
};
/** The three answers, where the claim stops (0–2, or 3 when it runs through), and doubt: how many answers are not in the passages read. */
export function claim(who, kind, voice) {
  const [a, b, c] = GATE[who][kind], gates = [a, b[voice], c], stop = gates.findIndex((g) => g[0] === 'no'), doubt = gates.filter((g) => g[0] === 'open').length;
  return { gates, stop: stop < 0 ? 3 : stop, doubt };
}
/** UK Companies Act 2006, ss 3, 16, 51: who bears a contract debt. Pounds; day 0 is the day of incorporation; a company limited by shares. */
export function bears({ day, agreed = false, debt, assets, unpaid }) {
  if (day < 0) return agreed ? { bound: 'nobody', company: 0, members: 0, founder: 0, creditor: debt } : { bound: 'founder', company: 0, members: 0, founder: debt, creditor: 0 };
  const company = Math.min(debt, assets), members = Math.min(debt - company, unpaid); return { bound: 'company', company, members, founder: 0, creditor: debt - company - members };
}

/* ── 1.7 The first written law collections ── Rules in our own words. Amounts are kept in the units of each text. */
export const TEXTS = [
  { id: 'ur', name: 'Ur-Nammu', place: 'Ur, Mesopotamia', year: -2100, when: 'c. 2100 BCE' },
  { id: 'ham', name: 'Hammurabi', place: 'Babylon, Mesopotamia', year: -1750, when: 'c. 1750 BCE' },
  { id: 'tables', name: 'Twelve Tables', place: 'Rome, Italy', year: -450, when: 'by tradition 451–450 BCE' },
  { id: 'gortyn', name: 'Gortyn', place: 'Crete', year: -450, when: 'before c. 450 BCE' },
];
export const INJURIES = ['eye', 'limb', 'tooth'];
export const RULES = {
  eye: { ur: ['Another man’s eye knocked out: half a mina of silver, 30 shekels.'], ham: ['Eye of a man of high rank: the offender’s eye (196).', 'Of a commoner: one mina, 60 shekels (198).', 'Of a slave: half the slave’s price (199).'], tables: [], gortyn: [] },
  limb: { ur: ['Limb smashed with a club in a fight: one mina, 60 shekels.', 'Foot cut off: 10 shekels.'], ham: ['Bone of a man of high rank: the offender’s bone (197).', 'Of a commoner: one mina, 60 shekels (198).', 'Of a slave: half the slave’s price (199).'], tables: ['Broken limb: the same in return, unless the two settle (VIII 2).', 'Bone broken by hand or club: 300 asses if the victim is free, 150 if a slave (VIII 3).'], gortyn: [] },
  tooth: { ur: ['Another man’s tooth knocked out: 2 shekels of silver.'], ham: ['Tooth of an equal: the offender’s tooth (200).', 'Of a commoner: a third of a mina, 20 shekels (201).'], tables: [], gortyn: [] },
};
/** Our own coding: what the offender suffers or pays (money, like, both, none) and whether the victim's rank is named. */
export const CODING = Object.fromEntries(INJURIES.map((i) => [i, Object.fromEntries(TEXTS.map(({ id }) => [id, !RULES[i][id].length ? ['none', 'none'] : id === 'ur' ? ['money', 'no'] : ['both', 'yes']]))]));
/** Test a claim on the codes of one injury, texts in the order of time. codes: { textId: [penalty, rank] }, '' = not coded. */
export const CLAIMS = {
  revenge: { text: 'First came revenge, later money', test(c) { const seq = TEXTS.filter(({ id }) => c[id][0] && c[id][0] !== 'none'), first = seq.findIndex(({ id }) => c[id][0] !== 'like'), bad = first < 0 ? null : seq.slice(first + 1).find(({ id, year }) => c[id][0] !== 'money' && year > seq[first].year); return seq.length < 2 ? ['few'] : bad ? ['against', `${seq[first].name} already takes money, and the later ${bad.name} still has like for like`] : ['fits']; } },
  rank: { text: 'The price always depends on rank', test(c) { const seq = TEXTS.filter(({ id }) => c[id][1] && c[id][1] !== 'none'), bad = seq.find(({ id }) => c[id][1] === 'no'); return bad ? ['against', `${bad.name} names no rank for this injury in the clause we have`] : seq.length < 2 ? ['few'] : ['fits']; } },
  all: { text: 'Every early law had a rule for this', test(c) { const bad = TEXTS.filter(({ id }) => c[id][0] === 'none'); return bad.length ? ['against', `no rule in what we have of ${bad.map((t) => t.name).join(' and ')}`] : TEXTS.every(({ id }) => c[id][0]) ? ['fits'] : ['few']; } },
};
/** Hammurabi 196–205 as a table: rank of offender and victim, kind of injury. Ranks: high, common, slave. */
export const RANKS = { high: 'high rank', common: 'commoner', slave: 'slave' };
export const HARMS = { eye: 'an eye', bone: 'a bone', tooth: 'a tooth', blow: 'a blow' };
export function babylon(harm, offender, victim, price = 20) {
  if (harm === 'blow') {
    if (offender === 'slave') return victim === 'slave' ? { kind: 'none' } : { kind: 'body', section: 205, text: 'the striker’s ear is cut off', doubt: true };
    if (offender === 'high') return victim === 'high' ? { kind: 'money', section: 203, shekels: 60 } : { kind: 'none' };
    return victim === 'high' ? { kind: 'body', section: 202, text: 'sixty strokes with an ox-hide whip, in public' } : victim === 'common' ? { kind: 'money', section: 204, shekels: 10 } : { kind: 'none' };
  }
  if (harm === 'tooth') return victim === 'slave' ? { kind: 'none' } : victim === 'common' ? { kind: 'money', section: 201, shekels: 20, unsaid: offender !== 'high' } : offender === 'high' ? { kind: 'body', section: 200, text: 'the offender’s tooth is knocked out' } : { kind: 'none' };
  const n = harm === 'eye' ? 196 : 197, unsaid = offender !== 'high';
  return victim === 'high' ? { kind: 'body', section: n, text: `the offender’s ${harm} is ${harm === 'eye' ? 'put out' : 'broken'}`, unsaid } : victim === 'common' ? { kind: 'money', section: 198, shekels: 60, unsaid } : { kind: 'money', section: 199, shekels: price / 2, share: true, unsaid };
}
/** Chance to find at most k citations in n records, if each record would cite a law in force with chance r, one independently of the other. */
export function silence(n, r, k = 0) { if (r <= 0) return 1; let logp = n * Math.log1p(-r), sum = 0; for (let j = 0; j <= Math.min(k, n); j++) { if (j) logp += Math.log(((n - j + 1) / j) * (r / (1 - r))); sum += Math.exp(logp); } return Math.min(1, sum); }
/** The citing rate at which that chance is just 5%: above it, so few finds would be a surprise. */
export function rateLimit(n, k = 0) { let lo = 1e-9, hi = 0.999; for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); if (silence(n, m, k) > 0.05) lo = m; else hi = m; } return Math.sqrt(lo * hi); }
export const PIECES = [
  { short: 'no clear citation', text: 'No legal document from Mesopotamia names the Code, though a great many survive. Two mentions of “a stele” come closest.', use: 'against', who: 'An argument that goes back to Benno Landsberger (1950). Slanski (2012) puts it more mildly: “very few” trial records refer to the stele.' },
  { short: 'decrees are cited', text: 'Many judgments do cite royal debt-relief decrees (mīšarum).', use: 'against', who: 'Used against the Code: judges could cite a king’s rule when there was one to apply.' },
  { short: '“royal decree”', text: 'One copy of the Code calls it a “royal decree” (ṣimdat šarrim), a word for rules that were enforced.', use: 'for', who: 'Listed on the side of legal force.' },
  { short: 'practice', text: 'Do everyday contracts and judgments agree with the Code?', use: 'both', who: 'Disputed. Slanski reports a consensus that the Code does not conflict with practice in contracts; the survey we read says that many judgments run counter to it.' },
  { short: 'gaps', text: 'Whole fields are missing, such as the work of shepherds, and some cases are unlikely, such as threshing with goats.', use: 'against', who: 'The shepherds are Marc Van De Mieroop’s point.' },
  { short: 'the epilogue', text: 'The stele itself invites an oppressed man with a case to stand before the king’s image, have the text read, and find his case explained.', use: 'both', who: 'It claims a use in justice. Slanski reads it as public performance and royal memory, not as a statute book.' },
];

/* ── 1.8 One event, many branches of law ── status: open | maybe | closed | scheme | unread */
export const COUNTRIES = { DE: 'Germany', GB: 'Great Britain', IN: 'India', NZ: 'New Zealand' };
export const LANES = ['crime', 'injury', 'ticket', 'public'];
export const LANE = { crime: 'Punishment', injury: 'Money for the injury', ticket: 'Claim from the ticket', public: 'Claim against a public body' };
export function branches({ country, drunk, careless, death, passenger, city, coach }) {
  const c = country, hurt = death ? 'death' : 'injury', out = {}, set = (lane, status, who, text) => { out[lane] = { status, who, text }; };
  const state = 'the state against the driver';
  if (c === 'DE') {
    if (!drunk && !careless) set('crime', 'closed', state, 'No offence in the sections read: neither drink nor carelessness.');
    else set('crime', 'open', state, drunk && careless ? `Endangering others because unfit through drink (StGB § 315c), and causing ${hurt} through carelessness (§ ${death ? 222 : 229}).` : drunk ? 'Driving while unfit through drink (StGB § 316), or § 315c if the drink led to the danger.' : `Causing ${hurt} through carelessness (StGB § ${death ? 222 : 229}).`);
    set('injury', 'open', 'the victim or family against the keeper of the bus', `No fault is needed (StVG § 7); only force majeure frees the keeper. § 12 sets a cap.${careless ? ' The driver was at fault, so the driver is liable too (§ 18), and the Civil Code (§ 823) has no such cap.' : ''}`);
    if (!passenger) set('ticket', 'closed', 'nobody', 'The person on the pavement has no contract with the carrier.');
    else set('ticket', careless ? 'open' : 'maybe', 'the passenger against the carrier', `${careless ? 'A duty under the contract was broken (BGB § 280).' : 'BGB § 280 needs a broken duty for which the carrier must answer; here it is doubtful.'}${coach ? ' EU Regulation 181/2011, Art. 7, sets floors for national ceilings.' : ''}`);
    if (!city) set('public', 'closed', 'nobody', 'A private firm runs the bus.');
    else set('public', careless ? 'maybe' : 'closed', careless ? 'the victim against the city' : 'nobody', careless ? 'Only if driving the bus was the exercise of a public office (Basic Law, Art. 34; BGB § 839). StVG § 8a treats a public carrier as a commercial one.' : 'No breach of an official duty in these facts (Basic Law, Art. 34).');
  } else if (c === 'GB') {
    if (!drunk && !careless) set('crime', 'closed', state, 'No offence in the sections read: neither over the limit nor careless.');
    else set('crime', 'open', state, drunk && careless ? (death ? 'Causing death by careless driving when under the influence (s 3A), an offence of its own.' : 'Over the limit (s 5), and causing serious injury by careless driving (s 2C).') : drunk ? 'Over the limit (s 5). Section 3A is not made out, even if someone died: it needs careless driving.' : death ? 'Causing death by careless driving (s 2B).' : 'Causing serious injury by careless driving (s 2C).');
    set('injury', careless ? 'open' : 'maybe', 'the victim or family against the driver or operator; the insurer pays', careless ? 'The compulsory policy covers liability for death or injury (s 145). Carelessness is the usual ground of liability.' : 'The compulsory policy covers liability only (s 145). Somebody must be liable first, and nobody drove carelessly here.');
    if (!passenger) set('ticket', 'closed', 'nobody', 'The person on the pavement has no contract with the carrier.');
    else set('ticket', careless ? 'open' : coach ? 'maybe' : 'closed', coach || careless ? 'the passenger against the carrier' : 'nobody', coach ? `Regulation 181/2011 as kept in UK law, Art. 7: compensation under national law, any ceiling at least £190,000.${careless ? '' : ' Whether national law makes the carrier liable here is doubtful.'}` : careless ? 'The service was not given “with reasonable care and skill” (Consumer Rights Act 2015, s 49).' : 'The service was given with reasonable care and skill (Consumer Rights Act 2015, s 49).');
    if (!city) set('public', 'closed', 'nobody', 'A private firm runs the bus.'); else set('public', 'maybe', 'the victim against the city', 'Only if the city acted against a Convention right (Human Rights Act 1998, ss 6 and 7). A crash alone does not show that.');
  } else if (c === 'IN') {
    if (!drunk && !careless) set('crime', 'closed', state, 'No offence in the sections read: neither drink nor dangerous driving.');
    else set('crime', drunk ? 'open' : 'maybe', state, `${drunk ? 'Over 30 mg of alcohol in 100 ml of blood (s 185).' : ''}${careless ? `${drunk ? ' ' : ''}Dangerous driving (s 184), if it fell far below what a careful driver does.` : ''}${careless && death ? ' The general criminal code was not read.' : ''}`);
    set('injury', 'open', 'the victim or family, before a Claims Tribunal', `A fixed sum without proof of fault: ${death ? '500,000 rupees for a death' : '250,000 rupees for a grievous injury'} (s 164). Or an award of what is “just”, against insurer, owner or driver (ss 166, 168). Taking the first ends the second.`);
    set('ticket', passenger ? 'unread' : 'closed', passenger ? 'the passenger against the carrier' : 'nobody', passenger ? 'No text on the contract was read for this page. The tribunal is open to passengers too.' : 'The person on the pavement has no contract with the carrier.');
    set('public', city ? 'unread' : 'closed', city ? 'the victim against the city' : 'nobody', city ? 'No separate rule was read. As owner, the city can be named in the tribunal’s award (s 168).' : 'A private firm runs the bus.');
  } else {
    set('crime', 'unread', state, drunk || careless ? 'There are such offences, but we could not open the statute, so nothing is shown.' : 'These facts name no drink and no carelessness, but we could not open the statute, so nothing is shown.');
    set('injury', 'scheme', 'the victim or family to the public accident scheme', 'A public scheme pays, whoever was at fault. No court may give compensation for an injury that the Act covers (s 317).');
    set('ticket', 'closed', 'nobody', passenger ? 'Not for the injury. A suit on an express term of the contract is possible, but no compensation for the injury may be given (s 317(2) and (3)).' : 'The person on the pavement has no contract with the carrier.');
    set('public', 'closed', 'nobody', city ? 'The bar holds for “any rule of law or any enactment” (s 317(1)), so it protects the city like anybody else.' : 'A private firm runs the bus.');
  }
  return out;
}
export const SOURCE = {
  DE: 'StGB, StVG (§ 12 in the text of 1 July 2026), BGB and Basic Law, read December 2026',
  GB: 'Road Traffic Act 1988 unless another act is named, read December 2026',
  IN: 'Motor Vehicles Act 1988 with later amendments, from a private site that does not vouch for it',
  NZ: 'Accident Compensation Act 2001, s 317, as quoted by the Supreme Court, 2021',
};
/** Rome II, Art. 4: which land's law governs the claim for damages (not contracts, not crimes). */
export function romeTwo({ damage, liable, injured, closer = '' }) {
  const rule1 = damage, shared = liable === injured, rule2 = shared ? liable : rule1, moved = !!closer && closer !== rule2;
  return { rule1, shared, rule2, moved, law: moved ? closer : rule2, by: moved ? 3 : shared ? 2 : 1 };
}
/** German strict liability for one crash, StVG § 12(1) no. 1 and (2), in millions of euros: `on` passengers of a paid bus, `off` other people. */
export function cap({ on, off, each, robot = false }) { const limit = (robot ? 10 : 5) + 0.6 * Math.max(0, on - 8), total = (on + off) * each; return { limit, total, share: total > limit ? limit / total : 1, missing: Math.max(0, total - limit) }; }
