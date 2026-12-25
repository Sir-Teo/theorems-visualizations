// Models for MEDIA 1.1–1.4. Everything here is computed; the few published numbers carry their source.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);
/** Seeded random numbers (mulberry32). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 1.1 What a medium keeps ── */
/** The first eight: Clark & Brennan 1991, pp. 141–142. The other three are additions of this page. */
export const PROPS = [
  { key: 'copresence', name: 'same place', means: 'both are in the same place' }, { key: 'visibility', name: 'seen', means: 'they see each other' }, { key: 'audibility', name: 'heard', means: 'they hear each other' }, { key: 'cotemporality', name: 'at once', means: 'a message is received as it is made' },
  { key: 'simultaneity', name: 'both together', means: 'both can send at the same time' }, { key: 'sequentiality', name: 'in order', means: 'turns stay in order' }, { key: 'reviewability', name: 'stays', means: 'the message can be looked at again' }, { key: 'revisability', name: 'can be redone', means: 'it can be changed before it is sent' },
  { key: 'many', name: 'many people', means: 'one message reaches a crowd', ours: true }, { key: 'fast', name: 'in minutes', means: 'it arrives within minutes', ours: true }, { key: 'reply', name: 'reply', means: 'the receiver can answer the same way', ours: true }];
/** Marks: 8 from Table 1 of Clark & Brennan for the first seven rows; everything else is this page’s judgement. */
export const MEDIA = [
  { name: 'face to face', has: '111111' + '00' + '011' }, { name: 'telephone', has: '001111' + '00' + '011' }, { name: 'video meeting', has: '011111' + '00' + '011' }, { name: 'typed talk', has: '000101' + '10' + '011' }, { name: 'answering machine', has: '001000' + '10' + '000' }, { name: 'email', has: '000000' + '11' + '001' }, { name: 'letter', has: '000000' + '11' + '001' },
  { name: 'town crier', has: '111111' + '00' + '111', ours: true }, { name: 'poster', has: '000000' + '11' + '100', ours: true }, { name: 'live radio', has: '001101' + '00' + '110', ours: true }, { name: 'group chat', has: '000000' + '11' + '111', ours: true }].map((m) => ({ ...m, has: [...m.has].map((c) => c === '1') }));
export const STAYS = 6, COLS = PROPS.length;
export const isPublished = (row, col) => row < 7 && col < 8;
/** The table after the reader’s own changes. flips: list of cell numbers row·11+col. */
export const table = (flips) => MEDIA.map((m, r) => m.has.map((h, c) => (flips.includes(r * COLS + c) ? !h : h)));
/** Does a row meet every need? The need “still there in ten years” is: the message stays, and somebody keeps it. */
export const lacks = (row, needs, proof, kept) => { const out = needs.filter((c) => !row[c]); if (proof && !(row[STAYS] && kept)) out.push(COLS); return out; };
/** Which media do the task alone, and which pairs share it: one does everything asked of the message, the other gives the proof. */
export function solve(rows, needs, proof, kept) {
  const miss = rows.map((r) => lacks(r, needs, proof, kept)), alone = miss.flatMap((m, i) => (m.length ? [] : [i])), does = rows.map((r) => needs.every((c) => r[c])), proves = rows.map((r) => r[STAYS] && kept), pairs = [];
  if (proof && needs.length) for (let i = 0; i < rows.length; i++) for (let j = 0; j < rows.length; j++) if (does[i] && proves[j] && !alone.includes(i) && !alone.includes(j)) pairs.push([i, j]);
  return { miss, alone, pairs };
}
export const TASKS = { warn: { label: 'warn all now', needs: [8, 9], proof: false }, prove: { label: 'prove it in ten years', needs: [], proof: true }, both: { label: 'warn aloud, prove later', needs: [2, 8, 9], proof: true }, show: { label: 'guide a repair', needs: [1, 2, 3, 10], proof: false } };
const SEVEN = MEDIA.slice(0, 7).map((m) => m.has.slice(0, 8));
export const score = (row, w) => sum(w.map((x, c) => (SEVEN[row][c] ? x : 0)));
/** Who leads the seven published media under these weights: all rows with the highest score. */
export function leaders(w) { const s = SEVEN.map((_, r) => score(r, w)), top = Math.max(...s); return s.flatMap((x, r) => (x === top ? [r] : [])); }
export const contains = (a, b) => SEVEN[b].every((x, c) => !x || SEVEN[a][c]);
/** The other rows that have every property of row r. */
export const above = (r) => SEVEN.flatMap((_, q) => (q !== r && contains(q, r) ? [q] : []));
export const favour = (r) => SEVEN[r].map((h) => (h ? 1 : 0));
export const lotWeights = (seed) => { const r = rng(seed); return Array.from({ length: 8 }, () => Math.floor(r() * 6)); };
/** Shares of leads over many random weightings (each weight equally likely between 0 and 1). */
export function leadTally(n = 2000, seed = 11) { const r = rng(seed), out = new Array(7).fill(0); for (let k = 0; k < n; k++) leaders(Array.from({ length: 8 }, r)).forEach((i) => { out[i]++; }); return out.map((x) => x / n); }
/** Kruger, Epley, Parker & Ng 2005: per cent read rightly, and what the people themselves expected. */
export const TONE = [
  { key: 'four-mail', study: 'Study 3', by: 'email', choices: 4, hit: 62.8, belief: 89.3, who: 'receivers' }, { key: 'four-voice', study: 'Study 3', by: 'voice', choices: 4, hit: 73.3, belief: 89.4, who: 'receivers' }, { key: 'four-face', study: 'Study 3', by: 'face to face', choices: 4, hit: 73.9, belief: 89.4, who: 'receivers' },
  { key: 'two-1', study: 'Study 1', by: 'email', choices: 2, hit: 84, belief: 97, who: 'senders' }, { key: 'two-4', study: 'Study 4', by: 'email', choices: 2, hit: 62.8, belief: 72.3, who: 'senders' }];
export const hits = (understood, choices) => understood + (1 - understood) / choices;
export const understood = (hit, choices) => (hit - 1 / choices) / (1 - 1 / choices);

/* ── 1.2 Innis ── */
export const T_USE = 't', S_USE = 's', NONE = 'n', OPEN = '?';
/** stuff: the material as Innis classes it (h heavy or lasting, l light); piece: can a person carry one piece (h no, l yes)? */
export const CASES = [
  { name: 'Royal tombs of Egypt', short: 'Egypt, stone', stuff: 'h', piece: 'h', innis: true, use: 't', text: 'Stone and hieroglyphs. Innis ties pyramids and tomb writing to the wish to control time, and to a monarchy ruling by divine right.', src: 'Innis 1949, p. 458' },
  { name: 'Roman administration', short: 'Rome, papyrus', stuff: 'l', piece: 'l', innis: true, use: 's', text: 'Papyrus rolls. Innis: ruling vast areas depended on supplies of papyrus, and the empire had trouble with the problem of time.', src: 'Innis 1949, p. 467' },
  { name: 'Church and monasteries', short: 'West, parchment', stuff: 'h', piece: 'l', innis: true, use: 't', text: 'Parchment books. Innis: durable, right for large Scriptures, a monopoly of knowledge that stressed religion. Yet they “could be moved over long distances”.', src: 'Innis 1949, pp. 467–468' },
  { name: 'Late medieval cities', short: 'Europe, paper', stuff: 'l', piece: 'l', innis: true, use: 's', text: 'Paper. Innis: it helped trade, cities, lawyers and vernaculars, weakened the hold of the Church and stressed space in nationalism.', src: 'Innis 1949, pp. 470–471' },
  { name: 'Sumerian city states', short: 'Sumer, clay', stuff: 'h', piece: 'l', innis: true, use: 't', text: 'Clay tablets. Innis: hard to transport, so they favoured many small states, each led by the chief priest of a temple. Many tablets were accounts.', src: 'Innis 1949, p. 459' },
  { name: 'Laws of Hammurabi', short: 'Babylon, stone', stuff: 'h', piece: 'h', innis: false, use: '?', text: 'Stone. In the same essay Innis has kings of Babylon use it for laws meant to bring uniformity to vast empires.', src: 'Innis 1949, p. 460' },
  { name: 'Letters of Sargon II', short: 'Assyria, clay', stuff: 'h', piece: 'l', innis: false, use: '?', text: 'Clay tablets about as large as a mobile phone, 721–705 BC. Relays of riders on mules carried them between governors and king. About 1,200 survive.', src: 'Radner 2015, pp. 62–64' },
  { name: 'Tamil devotional texts', short: 'Tamil, palm leaf', stuff: 'l', piece: 'l', innis: false, use: '?', text: 'Palm leaf. In the Indian climate a leaf lasts one or two centuries, says Francis. A hymn of perhaps the 7th century still exists, because it was copied again and again.', src: 'Francis 2018 (abstract)' },
  { name: 'Letters from Novgorod', short: 'Rus’, birch bark', stuff: 'l', piece: 'l', innis: false, use: '?', text: 'Birch bark, about 1020–1500: personal, business, religious and official notes, sent within a city or to other cities, then often thrown away.', src: 'Gardner-Thorpe, Harvard project page' }];
export const expectedUse = (cls) => (cls === 'h' ? 't' : 's');
/** Count sorted cases for and against the tendency under a rule and a choice of cases. */
export function tally(uses, rule, set) { const c = { with: 0, against: 0, neither: 0, open: 0, cells: { ht: [], hs: [], lt: [], ls: [] }, n: 0 }; CASES.forEach((k, i) => { if (set === 'innis' && !k.innis) return; if (set === 'other' && k.innis) return; c.n++; const u = uses[i]; if (u === '?') c.open++; else if (u === 'n') c.neither++; else { c.cells[k[rule] + u].push(i); c[u === expectedUse(k[rule]) ? 'with' : 'against']++; } }); return c; }
/** Survival trap. rel: share of temple texts; tie: 0 = material chosen by toss, 1 = temple texts always on the durable one, the rest on the light one. */
export function trap(rel, tie, sHeavy, sLight) { const ph = (1 + tie) / 2, a = ph * sHeavy + (1 - ph) * sLight, b = (1 - ph) * sHeavy + ph * sLight, found = rel * a + (1 - rel) * b; return { relLives: a, stateLives: b, found, seen: found ? (rel * a) / found : NaN, factor: b ? a / b : NaN }; }
export function world(seed, n, rel, tie, sHeavy, sLight) { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n < rel, u = r(), z = r(), heavy = u < (a ? (1 + tie) / 2 : (1 - tie) / 2); out.push({ rel: a, heavy, alive: z < (heavy ? sHeavy : sLight) }); } return out; }
/** Transport. Piece weight and animal load in kg; distances in km. */
export const ROAD = { km: 700, load: 60 };
export const kmPerDay = (speed, hours) => speed * hours;
/** Where is the letter after t days, and when does it arrive? The rider starts each day at hour 0 and rides `hours` hours. */
export const placeAt = (t, speed, hours) => Math.min(ROAD.km, speed * (hours * Math.floor(t) + Math.min(hours, 24 * (t - Math.floor(t)))));
export function arrival(speed, hours) { const full = Math.ceil(ROAD.km / (speed * hours) - 1e-9) - 1; return full + (ROAD.km - full * speed * hours) / (24 * speed); }
export const animals = (pieces, kg, load = ROAD.load) => (kg > load ? Infinity : Math.ceil(pieces / Math.floor(load / kg + 1e-9)));

/* ── 1.3 The medium is the message ── */
export const ROOM = { fan: 0.75, other: 0.35 };
/** Two rooms. choice: 0 = no link between leaning and room, 1 = every supporter watches and every other listens. effect: points the pictures add. */
export const gapExpected = (choice, effect) => (ROOM.fan - ROOM.other) * choice + effect;
export function rooms(seed, n, choice, effect) { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const fan = i % 2 === 0, tv = r() < (fan ? (1 + choice) / 2 : (1 - choice) / 2), yes = r() < (fan ? ROOM.fan : ROOM.other) + (tv ? effect : 0); out.push({ fan, tv, yes }); } return out; }
export function gapOf(people) { const s = (tv) => { const g = people.filter((p) => p.tv === tv); return g.length ? g.filter((p) => p.yes).length / g.length : NaN; }; return s(true) - s(false); }
export const WORLDS = [{ choice: 0, effect: 0 }, { choice: 0, effect: 0.2 }, { choice: 0.5, effect: 0 }, { choice: 0.5, effect: 0.2 }];
export const hiddenWorld = (seed) => WORLDS[Math.floor(rng(seed * 7 + 3)() * 4)];
/** Druckman 2003: the first Kennedy–Nixon debate seen or only heard. */
export const DEBATE = { tv: { n: 85, share: 0.81 }, audio: { n: 86, share: 0.6 }, facts: [{ key: 'all', name: 'everybody', tv: [4.0, 0.94, 82], audio: [3.59, 1.16, 85] }, { key: 'less', name: 'less practised in politics', tv: [3.93, 1.03, 41], audio: [3.2, 1.23, 41] }, { key: 'more', name: 'more practised in politics', tv: [4.07, 0.85, 41], audio: [3.96, 0.96, 44] }] };
const LF = [0]; const lf = (n) => { while (LF.length <= n) LF.push(LF.at(-1) + Math.log(LF.length)); return LF[n]; }, lc = (n, k) => lf(n) - lf(k) - lf(n - k);
/** All ways to deal the labels: exact chance of each gap in shares when a of n1 and b of n2 said yes. */
export function deals(a, n1, b, n2) { const K = a + b, N = n1 + n2, out = []; for (let x = Math.max(0, K - n2); x <= Math.min(K, n1); x++) out.push({ gap: x / n1 - (K - x) / n2, p: Math.exp(lc(K, x) + lc(N - K, n1 - x) - lc(N, n1)), x }); return out; }
export function dealP(a, n1, b, n2) { const D = deals(a, n1, b, n2), g = a / n1 - b / n2; return { one: sum(D.filter((d) => d.x >= a).map((d) => d.p)), two: sum(D.filter((d) => Math.abs(d.gap) >= Math.abs(g) - 1e-12).map((d) => d.p)), gap: g }; }
export const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; };
export const above0 = (z) => (1 - erf(z / Math.SQRT2)) / 2;
/** Gap in the vote with its rough 95% interval, for the real groups or for two groups of n with the same shares. */
export function voteAt(n) { const [n1, n2] = n === 85 ? [85, 86] : [n, n], a = Math.round(DEBATE.tv.share * n1), b = Math.round(DEBATE.audio.share * n2), p = a / n1, q = b / n2, se = Math.sqrt((p * (1 - p)) / n1 + (q * (1 - q)) / n2); return { n1, n2, a, b, p, q, gap: p - q, se }; }
/** Difference of mean scores with its standard error. n is the size of a whole group; every row, also the two halves by practice, is scaled by k = n/85. people: viewers and listeners that this row then counts. */
export function factsAt(key, n) { const f = DEBATE.facts.find((x) => x.key === key), k = n / 85, d = f.tv[0] - f.audio[0], se = Math.sqrt((f.tv[1] ** 2 / f.tv[2] + f.audio[1] ** 2 / f.audio[2]) / k); return { d, se, z: d / se, one: above0(d / se), two: 2 * above0(d / se), f, people: [f.tv[2] * k, f.audio[2] * k] }; }
/** Three gates in a row. order = true: the authority has only as many channels built as it licenses. */
export function gates(device, law, money, order) { const d = order ? Math.min(device, law) : device, out = Math.min(d, law, money), g = [d, law, money], tight = g.flatMap((x, i) => (x === out ? [i] : [])); return { built: d, out, tight }; }
/** Voices gained by one more place at a gate, the others fixed. */
export const oneMore = (device, law, money, order, i) => gates(device + (i === 0), law + (i === 1), money + (i === 2), order).out - gates(device, law, money, order).out;

/** The gates that must all widen by one before another voice is heard: every gate set at the present number of voices. (Building no more than is licensed does not change this: the smallest of the three numbers still decides.) */
export const together = (device, law, money) => [device, law, money].flatMap((x, i, g) => (x === Math.min(...g) ? [i] : []));

/* ── 1.4 Living memory ── */
export const STEPS = 12, START = 7;
/** An invented country. Each step a village dies out or sends out a new one, each with chance move; every mismatch between list and country is put right with chance fit, unless the name is guarded. */
export function lineage(seed, fit, move, guarded = 0) {
  const luck = rng(seed), mend = rng(seed + 100003), row = Array.from({ length: START }, (_, i) => ({ id: i, born: 0, dies: null })), told = [new Set(row.map((v) => v.id))]; let now = new Set(row.map((v) => v.id)); const country = [new Set(now)];
  for (let g = 1; g <= STEPS; g++) {
    for (const v of [...now]) { const u = luck(); if (u < move && now.size > 1) { now.delete(v); row[v].dies = g; } else if (u >= move && u < 2 * move) { now.add(row.length); row.push({ id: row.length, born: g, dies: null }); } }
    const list = new Set(told[g - 1]); for (const v of [...list]) if (!now.has(v) && mend() < fit && v >= guarded) list.delete(v); for (const v of now) if (!list.has(v) && mend() < fit) list.add(v);
    told.push(list); country.push(new Set(now));
  }
  return { row, told, country, ...marks(told[STEPS], now) };
}
/** Two measures of the last telling: agreement with the present (shared names over all names) and share of the first list kept. */
export function marks(list, now) { const both = [...list].filter((v) => now.has(v)).length, all = new Set([...list, ...now]).size; let first = 0; for (let i = 0; i < START; i++) if (list.has(i)) first++; return { agree: both / all, kept: first / START, first, both, all }; }
export function average(fit, move, guarded = 0, runs = 300, from = 1) { let a = 0, k = 0; for (let s = from; s < from + runs; s++) { const z = lineage(s, fit, move, guarded); a += z.agree; k += z.kept; } return { agree: a / runs, kept: k / runs }; }
/** One retelling by k tellers who check one another: each forgets with chance m; in the share r of cases they forget together or not at all. */
export const lossPerStep = (m, k, r = 0) => r * m + (1 - r) * m ** k;
export const lasts = (years, step, m, k, r = 0) => (1 - lossPerStep(m, k, r)) ** (years / step);
export const halfLife = (step, m, k, r = 0) => (step * Math.log(0.5)) / Math.log1p(-lossPerStep(m, k, r));
/** Evidence for five cases. by: how the source named uses it (a = the story was adjusted, k = it kept an event, b = fits both or limits the claim). */
export const STORIES = [
  { name: 'Gonja: the founder’s sons', where: 'Northern Ghana, about 1900 and sixty years later', who: 'Goody & Watt 1963, p. 310', adj: 'who changed the story and when, and whether the seven of 1900 had been adjusted before.', keep: 'why the later tellers named five. Were two left out, or was another version recorded?', items: [
    ['a', 'About 1900 the founder has seven sons, one for each division that could provide the ruler. Sixty years later there are five.', 'Goody & Watt'], ['a', 'In between, two of the seven divisions had disappeared from the map.', 'Goody & Watt'], ['b', 'Chiefs who could not provide the ruler also claimed descent from sons of the founder, outside the usual story. Their number did not change.', 'Goody & Watt, note 14'], ['b', 'The second count rests on unpublished field notes of one of the two authors.', 'this page']] },
  { name: 'Tiv: the lists of ancestors', where: 'Nigeria, lists written early in British rule, compared forty years later', who: 'Goody & Watt 1963, pp. 308–309, after L. Bohannan', adj: 'how we know that the Tiv lists moved, when the only older version is the one that officials wrote down.', keep: 'why the Tiv disputed the written lists, and why the depth stays at about twelve generations.', items: [
    ['a', 'Forty years on, the Tiv said that the written lists were wrong. Officials took them for records of what had happened.', 'Goody & Watt'], ['a', 'The lists were argued over in court, where they decided rights and duties of living people.', 'Goody & Watt'], ['a', 'They stay about twelve generations deep, although new generations are born.', 'Goody & Watt'], ['b', 'Written documents are also selective, copied and used for present ends. The remedy is to test each source.', 'Vansina 1978, in another dispute']] },
  { name: 'Australia: the drowned coast', where: 'Aboriginal stories from 21 places on the coast', who: 'Nunn & Reid 2016 (abstract)', adj: 'why 21 places tell of a sea that came in to stay.', keep: 'how a story stays recognisable through hundreds of retellings, and why it means this flood and no later one.', items: [
    ['k', 'Stories from 21 places tell of a time when the sea covered land that people had used.', 'Nunn & Reid'], ['k', 'Set against the known rise of the sea, the depths they need give ages of about 7,250 to 13,070 years.', 'Nunn & Reid'], ['b', 'The ages hold only if the stories mean that rise of the sea, not a later local flood or an explanation of the landscape.', 'this page']] },
  { name: 'Klallam: the great flood', where: 'Olympic Peninsula, Washington State', who: 'Banse 2019, news report on the dig at Tse-whit-zen', adj: 'why the fresh water turns salty in the story, as a wave from the sea would make it.', keep: 'which of several floods it tells of. The dig dates waves, not words.', items: [
    ['k', 'In the story, told by the Klallam elder Ed Sampson, fresh water turns salty and people save themselves in canoes.', 'Banse'], ['k', 'A dig at the old village found signs of as many as five tsunamis in the last 2,700 years.', 'Banse'], ['k', 'The latest gap in the dates roughly fits the great earthquake of 1700. The tribal chairwoman Frances Charles: the story “is not a myth”.', 'Banse'], ['b', 'The dig shows that floods happened. It gives no date for the story.', 'this page']] },
  { name: 'LoDagaa: the Bagre', where: 'West Africa, a myth recorded by Goody', who: 'Leach 1988, on Goody’s later work', adj: 'what each change fits. To vary with the occasion is not yet to follow a change in society.', keep: 'which parts stayed the same through all tellings. The review names none.', items: [
    ['a', 'Goody later found that the text varies a great deal over short distances and short times.', 'Leach'], ['a', 'It probably varies with the occasion on which it is told.', 'Leach'], ['b', 'The essay of 1963 had expected recital in ritual to shield memory from the present, at least in part.', 'Goody & Watt, p. 308']] }];
