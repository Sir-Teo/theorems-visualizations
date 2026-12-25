// Models for ANTHRO 1.1–1.4. Everything here is invented or coded by the authors of the page, except the counts of the
// queue study (QUEUE), which are reported by a secondary source (PsyBlog 2008, on Milgram, Liberty, Toledo & Wackenhut 1986).

/* ── 1.1 Ethnocentrism ── */
/** Twelve yes/no habits: [short label, sentence for "yes", sentence for "no"]. */
export const HABITS = [
  ['Shoes off at the door', 'shoes come off at the door', 'shoes stay on indoors'],
  ['Food before talk', 'a guest eats before the talk begins', 'talk comes first, food later or not at all'],
  ['One shared dish', 'all eat from one dish', 'each person has a plate'],
  ['Eat with the hands', 'food is eaten with the hand', 'food is eaten with tools'],
  ['Quiet at table', 'people are quiet while they eat', 'people talk while they eat'],
  ['Child in parents’ bed', 'small children sleep beside their parents', 'small children sleep apart'],
  ['Rest after midday', 'work stops after midday', 'work goes on through the afternoon'],
  ['Walk in, no knock', 'neighbours walk in', 'neighbours knock and wait'],
  ['Strangers greet', 'strangers greet each other', 'strangers pass in silence'],
  ['Bargain over prices', 'prices are bargained over', 'prices are fixed'],
  ['First name for elders', 'elders are called by first name', 'elders are called by a title'],
  ['Open gifts at once', 'a gift is opened at once', 'a gift is put aside unopened'],
];
/** Four invented villages: of nine households, how many do each thing. Nine is odd, so a usual way always exists. */
export const VILLAGES = { Ash: [9, 7, 8, 6, 2, 8, 7, 9, 8, 3, 1, 2], Elm: [8, 2, 1, 0, 6, 3, 1, 2, 1, 0, 3, 7], Fir: [1, 8, 7, 5, 7, 6, 2, 3, 7, 9, 2, 1], Oak: [2, 3, 1, 1, 1, 2, 8, 6, 9, 8, 7, 8] };
export const NAMES = ['You', ...Object.keys(VILLAGES)];
export const MINE = [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1];
export const usual = (village) => VILLAGES[village].map((k) => (k >= 5 ? 1 : 0));
/** Uniform numbers from a small generator, so that a run can be repeated: number j of series s. */
export const draw = (s, j) => { let x = (Math.imul(s + 1, 2654435761) ^ Math.imul(j + 1, 1597334677)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; x = Math.imul(x, 3266489917) >>> 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; };
/** The households: for each habit the exceptions go to the houses with the highest lot. The lots are random with a fixed seed, and some houses (chosen by LEAN) are more often the exception. */
const LEAN = [0, 0.1, 0.25, 0, 0.2, 0.05, 0.3, 0, 0.15], DEAL = {};
Object.entries(VILLAGES).forEach(([name, ks], n) => { DEAL[name] = Array.from({ length: 9 }, () => []); ks.forEach((k, i) => { const u = k >= 5 ? 1 : 0, few = u ? 9 - k : k, lot = LEAN.map((x, h) => [x + draw(n, i * 9 + h), h]).sort((p, q) => q[0] - p[0]).slice(0, few).map((p) => p[1]); for (let h = 0; h < 9; h++) DEAL[name][h][i] = lot.includes(h) ? 1 - u : u; }); });
export const household = (village, h) => DEAL[village][h];
export const distance = (a, b) => a.reduce((n, x, i) => n + (x !== b[i] ? 1 : 0), 0);
/** All places at the largest distance from home h; there may be a tie. */
export const farthest = (d, h) => { const m = Math.max(...d.filter((_, i) => i !== h)); return d.flatMap((x, i) => (i !== h && x === m ? [i] : [])); };
/** Rating that `judge` gives to `other`: what the judge makes of each difference (w) times the number of differences. */
export const rating = (w, lists, judge, other) => w[judge] * distance(lists[judge], lists[other]) + 0;
/** Where a judge puts the own group: 'top', 'tied' (shares the first place) or 'below'. */
export const place = (w, lists, judge) => { const r = lists.map((_, k) => (k === judge ? -Infinity : rating(w, lists, judge, k))), m = Math.max(...r); return m < 0 ? 'top' : m === 0 ? 'tied' : 'below'; };

/** What a judging word does. */
export const MOVES = { past: 'puts them back in time', motive: 'claims to know their reasons', fault: 'calls it a fault', small: 'makes it look poor', want: 'counts what the writer misses' };
/** Invented sentences. A slot is [loaded words, what was seen, kind of judgement]; `turned` is the same sentence written from the other side. */
export const SENTENCES = [
  { name: 'eating', here: ['They', ['still', '', 'past'], 'eat with their', ['bare', '', 'small'], 'hands and', ['refuse to', 'do not', 'motive'], 'use forks.'], turned: ['They', ['still', '', 'past'], 'eat with', ['cold', '', 'small'], 'metal and', ['refuse to', 'do not', 'motive'], 'touch their food.'] },
  { name: 'whistling', here: ['Nobody may whistle indoors: a', ['superstition', 'custom', 'fault'], 'that they', ['blindly', '', 'fault'], 'follow and', ['cannot even', 'do not', 'want'], 'explain.'], turned: ['Nobody may open an umbrella indoors: a', ['superstition', 'custom', 'fault'], 'that they', ['blindly', '', 'fault'], 'follow and', ['cannot even', 'do not', 'want'], 'explain.'] },
  { name: 'sleeping', here: ['Small children', ['cannot even', 'do not', 'want'], 'sleep alone; they', ['crowd into', 'share', 'small'], 'the', ['only', '', 'want'], 'bed with their parents.'], turned: ['Small children', ['may not even', 'do not', 'want'], 'sleep beside anyone; they', ['are shut into', 'have', 'fault'], 'a room', ['all', '', 'small'], 'by themselves.'] },
  { name: 'midday', here: ['They', ['waste', 'spend', 'fault'], 'the early afternoon', ['lying about', 'resting', 'small'], 'and', ['do not bother to', 'do not', 'motive'], 'open the shops.'], turned: ['They', ['slave', 'work', 'fault'], 'through the early afternoon,', ['worn out', 'without a rest', 'small'], ', and', ['are too greedy to', 'do not', 'motive'], 'close the shops.'] },
  { name: 'prices', here: ['They', ['haggle', 'talk', 'small'], 'over every price and', ['are unable to', 'do not', 'want'], 'buy without', ['a quarrel', 'an exchange of offers', 'fault'], 'first.'], turned: ['They', ['meekly', '', 'small'], 'pay what the label says and', ['do not dare to', 'do not', 'motive'], 'ask, as if', ['a printed number were holy', 'the price were settled', 'fault'], '.'] },
];
/** Parts of a sentence as pieces { t, slot }, a slot staying whole. swapped: set of slot numbers written as what was seen. */
export const written = (parts, swapped = new Set()) => { let k = -1; const out = []; for (const p of parts) { if (typeof p === 'string') { p.split(' ').forEach((t) => out.push({ t, slot: -1 })); continue; } k++; const on = swapped.has(k), t = on ? p[1] : p[0]; if (t) out.push({ t, slot: k, on }); else out.push({ t: '', slot: k, on }); } return out; };
export const plain = (pieces) => { const s = pieces.map((p) => p.t).filter(Boolean).join(' ').replace(/ ([.,;])/g, '$1').replace(/,,/g, ','); return s[0].toUpperCase() + s.slice(1); };

/* ── 1.2 Nacirema ── */
/** Six things from Miner's text: details in our paraphrase, and which details each reading explains (our judgement). */
export const THINGS = [
  { name: 'the shrine', details: ['every household has at least one', 'rich houses have several', 'what is done there is private', 'walls faced with stone or pottery'], readings: [['kitchen', '1001'], ['bedroom', '1110'], ['bathroom', '1111']] },
  { name: 'the charm-box', details: ['a chest built into the wall', 'filled by order of medicine men', 'nearly too full to close', 'old packets stay, their use forgotten'], readings: [['kitchen cupboard', '1011'], ['medicine cabinet', '1111'], ['safe', '1000']] },
  { name: 'the font', details: ['small, just below the charm-box', 'everyone in turn uses it daily', 'waters are mixed in it', 'used for a short washing'], readings: [['washbasin', '1111'], ['bathtub', '0010'], ['kitchen sink', '0010']] },
  { name: 'the holy-mouth-man', details: ['visited once or twice a year', 'has probes and boring tools', 'makes holes in teeth larger', 'fills them; people come back'], readings: [['priest', '1000'], ['doctor', '1100'], ['dentist', '1111']] },
  { name: 'the latipso', details: ['only for the very sick', 'attendants in special dress', 'a gift to enter and to leave', 'the clothes are taken away'], readings: [['prison', '0101'], ['hospital', '1111'], ['church', '0110']] },
  { name: 'the listener', details: ['the visitor only tells troubles', 'drives out what haunts the head', 'starts with the first memories', 'some go back to their own birth'], readings: [['psychotherapist', '1111'], ['priest', '1100'], ['fortune-teller', '0001']] },
];
export const CODED = ['Nacirema', 'latipso', 'Notgnihsaw', 'Pa-To-Mac'];
export const backwards = (w) => { const r = [...w.toLowerCase()].reverse().join(''); return r[0].toUpperCase() + r.slice(1); };
export const guessed = (s) => !/\b(south|latin|central|native|not)\b/i.test(s) && (/\b(north )?americans?\b|\bamerica\b|\busa\b|united states|\bthe states\b/i.test(s) || /\bUS\b|\bU\.S\./.test(s));
/** The six devices: key, label for the switch, what it takes from the reader, and whether it hides a fact or puts a wrong one in its place. */
export const DEVICES = [
  ['names', 'rename the objects', 'with what?', 'hides'], ['rite', 'words of ritual', 'what is done?', 'hides'], ['belief', '“they believe”', 'is there evidence for it?', 'hides'],
  ['they', '“they” for “we”', 'is the writer one of them?', 'hides'], ['aim', 'leave out the aim', 'what for?', 'hides'], ['rule', 'the rare case as the rule', 'how common is the extreme?', 'wrong'],
];
/** One everyday scene in both voices. Pieces are [plain, strange, device]; true wording on both sides except for `rule`. */
export const SCENES = {
  teeth: { name: 'brushing teeth', parts: [['We', 'They', 'they'], ['clean our teeth', 'perform a rite of the mouth', 'rite', ['clean their teeth']], 'twice a day with', ['a toothbrush and paste', 'a small bundle of bristles and a coloured paste', 'names'], ['to remove what is left of food', '', 'aim'], '.', ['The dentist says that this slows decay.', 'The belief is that it keeps decay away.', 'belief'], ['A few people press too hard and hurt their gums.', 'The gums are made to bleed.', 'rule']] },
  coffee: { name: 'coffee at work', parts: [['We', 'They', 'they'], ['stop work every morning for', 'break off all labour every morning for a libation of', 'rite'], ['coffee', 'a hot black infusion of burnt seeds', 'names'], ['to wake up and to talk', '', 'aim'], '.', ['It makes a tired person more alert.', 'The belief is that the drink drives out sleep.', 'belief'], ['A few people get a headache on days without it.', 'Those kept from it suffer pains in the head.', 'rule']] },
  phone: { name: 'the phone at night', parts: [['We', 'They', 'they'], ['put', 'lay to rest', 'rite'], ['the phone', 'a glowing tablet', 'names'], 'beside the bed every night', ['so that its alarm can wake us', '', 'aim', ['so that its alarm can wake them']], '.', ['It rings at the hour that was set.', 'The belief is that it knows the hour of rising.', 'belief'], ['Some people wake up and read messages.', 'In the night they rise to read its signs.', 'rule']] },
};
export const compose = (scene, on) => { const out = []; for (const p of SCENES[scene].parts) { if (typeof p === 'string') { out.push({ t: p, dev: null }); continue; } const strange = on[p[2]], t = strange ? p[1] : on.they && p[3] ? p[3][0] : p[0]; if (t) out.push({ t, dev: strange ? p[2] : null }); } return out; };
export const joined = (pieces) => pieces.map((p) => p.t).join(' ').replace(/ ([.,;])/g, '$1').replace(/\s+/g, ' ').trim();
/** Our little dictionary for the reader's own sentence: things, and ways of doing. Longer entries are tried first. */
const NOUN = { 'cell phone': 'glowing tablet', 'mobile phone': 'glowing tablet', 'orange juice': 'the pressed blood of a fruit', smartphone: 'glowing tablet', phone: 'glowing tablet', mobile: 'glowing tablet', coffee: 'a black infusion of burnt seeds', tea: 'an infusion of dried leaves', toothbrush: 'bundle of bristles', toothpaste: 'coloured paste', shower: 'small house of falling water', bath: 'basin of warm water', bus: 'crowded hall on wheels', train: 'long hall on rails', tram: 'long hall on rails', metro: 'hall under the ground', underground: 'hall under the ground', subway: 'hall under the ground', car: 'private wheeled cabin', bicycle: 'two-wheeled frame', bike: 'two-wheeled frame', mirror: 'silvered glass', alarm: 'bell of rising', 'alarm clock': 'bell of rising', bread: 'baked paste of ground seeds', toast: 'twice-burnt paste of ground seeds', milk: 'the milk of a cow kept by strangers', cereal: 'dried flakes of grain', porridge: 'boiled grain', eggs: 'the eggs of a captive bird', egg: 'the egg of a captive bird', juice: 'the pressed blood of a fruit', breakfast: 'the first meal of the day', news: 'tales of distant strangers', newspaper: 'sheet of tales about strangers', radio: 'box of voices', messages: 'signs sent by absent people', message: 'sign sent by an absent person', email: 'signs sent by absent people', emails: 'signs sent by absent people', bed: 'sleeping platform', clothes: 'day coverings', shoes: 'foot coverings', shirt: 'day covering', tie: 'knotted neck-cloth', 'make-up': 'face paint', makeup: 'face paint', lipstick: 'lip paint', razor: 'sharp blade', soap: 'cake of scented fat', towel: 'drying cloth', keys: 'metal tokens of the door', key: 'metal token of the door', dog: 'four-legged house companion', cat: 'small house hunter', computer: 'machine of signs', laptop: 'folding machine of signs', office: 'hall of labour', school: 'house of instruction', gym: 'hall of lifted weights', umbrella: 'folding roof', glasses: 'framed lenses', deodorant: 'scented stick', perfume: 'scented water', music: 'recorded song', sugar: 'white crystals', church: 'house of worship', children: 'young ones', kids: 'young ones', teeth: 'mouth bones', face: 'front of the head', hair: 'growth of the head' };
const DO = { 'wake up': 'rise from the sleep', 'get up': 'leave the place of sleep', 'get dressed': 'robe themselves', 'put on': 'robe themselves in', drink: 'take into the body', eat: 'take into the body', brush: 'rub, in fixed gestures,', clean: 'purify', wash: 'purify', check: 'consult', read: 'study the signs of', shave: 'scrape', comb: 'set in order', walk: 'go on foot', run: 'run though nobody follows', drive: 'steer', 'listen to': 'attend to', feed: 'bring offerings to', kiss: 'press the lips to', make: 'prepare', cook: 'treat with fire', watch: 'gaze upon', catch: 'hurry to meet', take: 'seek out', lock: 'seal', 'turn off': 'silence', 'turn on': 'waken' };
const WHO = { i: 'they', "i'm": 'they are', 'i’m': 'they are', we: 'they', me: 'them', us: 'them', my: 'their', our: 'their', myself: 'themselves', ourselves: 'themselves', am: 'are' };
const AIM = /,?\s*\b(?:because|so that|in order to|to (?:keep|stay|get|be|feel|avoid|save|see|wake|look|have))\b(?:(?!\s(?:and|or|then)\s(?!(?:to|because|so that|in order to)\b))[^,.;!?])*/gi;
/** After these words “to …” names the act and not its aim: “have to get up”, “like to have coffee”. */
const GOVERNS = /(?:^|[^\p{L}])(?:have|has|had|having|need|needs|needed|want|wants|wanted|like|likes|liked|love|loves|loved|hate|hates|hated|prefer|prefers|preferred|try|tries|tried|trying|start|starts|started|starting|begin|begins|began|beginning|continue|continues|going|used|got|able|about|ready|time|hope|hopes|hoped|plan|plans|planned|manage|manages|managed|forget|forgets|forgot|remember|remembers|remembered|ought|supposed|how|what|when|where)$/iu;
/** The text without its aims, and the parts left out. */
export function dropAims(t) {
  const gone = []; let out = '', at = 0; AIM.lastIndex = 0;
  for (let m; (m = AIM.exec(t)); ) { const to = m[0].match(/^\s*to\b/i); if (to && GOVERNS.test(t.slice(0, m.index))) { AIM.lastIndex = m.index + to[0].length; continue; } gone.push(m[0]); out += t.slice(at, m.index); at = AIM.lastIndex; }
  return { text: (out + t.slice(at)).replace(/^[\s,;]+/, ''), gone };
}
/** Rewrite the reader's own words. on: { names, rite, they, aim, belief }. Returns the pieces, how many of the reader's words were changed or left out, and how many there were. */
export function estrange(text, on) {
  const src = text.trim().replace(/\s+/g, ' '), words = (s) => (s.match(/[\p{L}\p{N}’'-]+/gu) ?? []).length, total = words(src); let left = 0, t = src;
  if (on.aim) { const q = dropAims(t); t = q.text; left = words(q.gone.join(' ')); }
  const dict = new Map(); if (on.names) for (const k in NOUN) dict.set(k, ['names', NOUN[k]]); if (on.rite) for (const k in DO) dict.set(k, ['rite', DO[k]]); if (on.they) for (const k in WHO) dict.set(k, ['they', WHO[k]]);
  const tokens = t.match(/[\p{L}\p{N}’'-]+|[^\s\p{L}\p{N}’'-]+/gu) ?? [], out = []; let changed = 0, start = true;
  for (let i = 0; i < tokens.length; i++) {
    const two = i + 1 < tokens.length ? `${tokens[i]} ${tokens[i + 1]}`.toLowerCase() : '', one = tokens[i].toLowerCase(), hit = dict.has(two) ? [dict.get(two), 2] : dict.has(one) ? [dict.get(one), 1] : null; let s = tokens[i], dev = null;
    if (hit) { [dev, s] = hit[0]; changed += hit[1]; i += hit[1] - 1; const prev = out.at(-1); if (dev === 'names' && /^(the|a|an) /.test(s) && prev) { if (/^(the|a|an)$/i.test(prev.t)) { const cap = /^[A-Z]/.test(prev.t); out.pop(); if (cap) start = true; } else if (/^(my|our|their|his|her|your|some)$/i.test(prev.t)) s = s.replace(/^(the|a|an) /, ''); } else if (dev === 'names' && prev && /^an?$/i.test(prev.t)) prev.t = (/^[aeiou]/.test(s) ? 'an' : 'a').replace(/^a/, prev.t[0]); }
    if (start && /\p{L}/u.test(s)) { s = s[0].toUpperCase() + s.slice(1); start = false; } if (/[.!?]$/.test(s)) start = true; out.push({ t: s, dev });
  }
  if (on.belief && total) { if (out.length && !/[.!?]$/.test(out.at(-1).t)) out.push({ t: '.', dev: null }); out.push({ t: `${on.they ? 'They believe' : 'We believe'} that a day begun in another way goes badly.`, dev: 'belief' }); }
  return { pieces: out, changed, left, total };
}

/* ── 1.3 Culture ── */
export const DEFS = [['habit', 'learned habit'], ['meaning', 'shared meaning'], ['whole', 'whole way of life'], ['contested', 'contested practice']];
/** [case, our example coding under the four definitions, our example of the five tests (learned, shared, meaning, by people, argued over), wanted in?] */
export const CASES = [
  ['a sneeze', '0000', '00000', 0], ['saying “bless you”', '1110', '11110', 1], ['covering a cough', '1111', '11111', 1], ['a wedding toast', '1111', '11111', 1], ['a family nickname', '1110', '11110', 1],
  ['biting one’s nails', '1000', '10010', 0], ['shaking hands', '1111', '11111', 1], ['an old bronze pot', '0010', '01010', 1], ['a tax form', '0011', '01111', 1], ['digesting food', '0000', '00000', 0],
  ['breakfast foods', '1110', '11110', 1], ['a dialect word', '1111', '11111', 1], ['own lucky sock', '1000', '10110', 0], ['a football chant', '1111', '11111', 1], ['the law on the flag', '0111', '01111', 1],
  ['riding a bicycle', '1010', '11010', 1], ['a queue', '1111', '11111', 1], ['handshake for two', '1100', '11110', 0], ['monkeys wash food', '1000', '11000', 1], ['a disputed statue', '0111', '01111', 1],
];
export const TESTS = [['learned', 'learned from others'], ['shared', 'shared by a group'], ['meaning', 'means something to them'], ['people', 'done or made by people'], ['argued', 'argued over']];
export const bits = (s) => [...s].map(Number);
/** codes: rows of 0/1 under four definitions. */
export function agreement(codes) {
  const n = codes.length, k = codes[0].length, count = Array.from({ length: k }, (_, j) => codes.reduce((a, r) => a + r[j], 0)), same = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => codes.filter((r) => r[a] === r[b]).length)), split = codes.map((r) => new Set(r).size > 1);
  const P = codes.reduce((a, r) => { const y = r.reduce((s, x) => s + x, 0); return a + (y * (y - 1) + (k - y) * (k - y - 1)) / (k * (k - 1)); }, 0) / n, p = count.reduce((a, x) => a + x, 0) / (n * k), E = p * p + (1 - p) ** 2;
  return { count, same, split, unanimous: split.filter((x) => !x).length, kappa: p === 0 || p === 1 ? null : (P - E) / (1 - E), chance: E, observed: P };
}
/** Does a case pass a definition made of tests? mask: 0/1 for the five tests; rule 'all' or 'any'. With no test asked, 'all' lets everything in; 'any' is not used then. */
export const passes = (feat, mask, rule) => { const asked = mask.map((m, i) => (m ? feat[i] : null)).filter((x) => x !== null); return !asked.length ? true : rule === 'any' ? asked.some(Boolean) : asked.every(Boolean); };
export const verdicts = (mask, rule, want) => { let out = 0, extra = 0, inside = 0; CASES.forEach(([, , f], i) => { const y = passes(bits(f), mask, rule); inside += y; if (want[i] && !y) out++; if (!want[i] && y) extra++; }); return { out, extra, inside, wrong: out + extra }; };
/** All different definitions that can be built: no test, one test (all = any), or two to five tests joined by 'all' or 'any'. 58 in number. */
export const BUILDS = Array.from({ length: 32 }, (_, m) => [16, 8, 4, 2, 1].map((b) => (m & b ? 1 : 0))).flatMap((mask) => (mask.filter(Boolean).length < 2 ? [[mask, 'all']] : [[mask, 'all'], [mask, 'any']]));
export const best = (want) => { let w = 99, list = []; for (const [mask, rule] of BUILDS) { const q = verdicts(mask, rule, want).wrong; if (q < w) { w = q; list = []; } if (q === w) list.push([mask, rule]); } return { wrong: w, list }; };

/* ── 1.4 Unspoken rules ── */
/** Three invented places. Each has four things one may do: [button text, short name if done, short name if not done]. truth: index into RULES. */
export const PLACES = {
  lift: { name: 'the lift', acts: [['stand right beside the other', 'close', 'not close'], ['face the other person', 'facing', 'not facing'], ['hum a tune', 'humming', 'not humming'], ['hold the door for a runner', 'door held', 'door not held']] },
  queue: { name: 'the queue', acts: [['step in ahead of others', 'stepping in', 'not stepping in'], ['ask them first', 'asking', 'not asking'], ['leave a wide gap in front', 'wide gap', 'no wide gap'], ['hum while waiting', 'humming', 'not humming']] },
  meal: { name: 'the meal', acts: [['start before the others', 'early start', 'no early start'], ['take the last piece', 'last piece taken', 'last piece left'], ['reach across the table', 'reaching', 'not reaching'], ['leave the table first', 'leaving first', 'not leaving first']] },
};
/** The 56 candidate rules: { type: 'one' | 'both' | 'either', x, y } with literals [act, done?]. */
export const RULES = (() => { const out = []; for (let a = 0; a < 4; a++) for (const s of [1, 0]) out.push({ type: 'one', x: [a, s] }); for (const type of ['both', 'either']) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) for (const s of [1, 0]) for (const t of [1, 0]) out.push({ type, x: [a, s], y: [b, t] }); return out; })();
const holds = ([a, s], scene) => scene[a] === s;
export const breaks = (rule, scene) => (rule.type === 'one' ? holds(rule.x, scene) : rule.type === 'both' ? holds(rule.x, scene) && holds(rule.y, scene) : holds(rule.x, scene) || holds(rule.y, scene));
export const SCENE16 = Array.from({ length: 16 }, (_, k) => [(k >> 3) & 1, (k >> 2) & 1, (k >> 1) & 1, k & 1]);
export const sceneIndex = (s) => s[0] * 8 + s[1] * 4 + s[2] * 2 + s[3];
const find = (type, x, y) => RULES.findIndex((r) => r.type === type && String(r.x) === String(x) && String(r.y ?? '') === String(y ?? ''));
export const HIDDEN = { lift: find('both', [0, 1], [1, 1]), queue: find('both', [0, 1], [1, 0]), meal: find('either', [0, 1], [1, 1]) };
/** Rules that leave the ordinary scene (nothing done) quiet. New hidden rules are drawn from these 28. */
export const QUIET = RULES.map((r, i) => i).filter((i) => !breaks(RULES[i], [0, 0, 0, 0]));
const lit = (place, [a, s]) => PLACES[place].acts[a][s ? 1 : 2];
export const ruleText = (place, i) => { const r = RULES[i]; return r.type === 'one' ? lit(place, r.x) : `${lit(place, r.x)} ${r.type === 'both' ? '+' : 'or'} ${lit(place, r.y)}`; };
export const ruleSay = (place, i) => { const r = RULES[i]; return r.type === 'one' ? `${lit(place, r.x)}` : r.type === 'both' ? `${lit(place, r.x)} together with ${lit(place, r.y)}` : `${lit(place, r.x)}, and also ${lit(place, r.y)}`; };
/** Weight of each rule after a log of trials { k: scene, hit: 0 | 1, p: chance that a breach is answered }. Equal weights at the start; a scene that breaks no rule is never answered. */
export function weigh(log) { const w = RULES.map((r) => log.reduce((q, t) => { const b = breaks(r, SCENE16[t.k]); return q * (t.hit ? (b ? t.p : 0) : b ? 1 - t.p : 1); }, 1)), sum = w.reduce((a, x) => a + x, 0); return sum > 0 ? w.map((x) => x / sum) : w; }
/** The next scene whose answer is hardest to foretell, that is, which splits the weight most evenly. null if every scene is foretold. */
export function nextScene(w, p) { let bestK = null, b = 1e-9; SCENE16.forEach((s, k) => { const q = RULES.reduce((a, r, i) => a + (breaks(r, s) ? w[i] : 0), 0), u = q * (1 - q); if (u > b + 1e-12) { b = u; bestK = k; } }); return p > 0 ? bestK : null; }
/** The queue study as PsyBlog (2008) reports it: share of queues with any objection. The exact share for one intruder is given only as "about half". */
export const QUEUE = [{ key: 'one', name: 'one intruder', p: 0.5, about: true, intruders: 1, buffers: 0 }, { key: 'two', name: 'two intruders', p: 0.91, intruders: 2, buffers: 0 }, { key: 'buffers', name: 'one intruder, two buffers', p: 0.05, intruders: 1, buffers: 2 }];
export const allSilent = (p, n) => (1 - p) ** n;
export const visitsFor = (p, sure = 0.95) => Math.ceil(Math.log(1 - sure) / Math.log(1 - p) - 1e-9);
