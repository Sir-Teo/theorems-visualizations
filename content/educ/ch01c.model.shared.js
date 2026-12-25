// Models and invented texts for EDUC 1.9, 1.10 and 1.11. Nothing here is a measurement except TIME, which is quoted from Lew-Levy et al. 2020.
import { PASSAGES } from './ch01c.data.shared.js';

/* ── 1.9 ── */
export const SCENES = [
  { name: 'nature talk', who: 'Charles A. Eastman (Ohiyesa), Santee Dakota, in exile on the northern plains (today Manitoba and North Dakota), about 1860s to 1870s', book: 'Indian Boyhood, 1902', lesson: false },
  { name: 'beadwork', who: 'Zitkala-Ša, Yankton Dakota, by the Missouri River in Dakota Territory (today South Dakota), about 1880', book: 'American Indian Stories, 1921', lesson: false },
  { name: 'home, field', who: 'Waheenee, Hidatsa, North Dakota, about 1850s, told to G. L. Wilson', book: 'Waheenee: An Indian Girl’s Story, 1921', lesson: false },
  { name: 'farm boy', who: 'Hamlin Garland, settler farms: herding in Iowa, about 1870s (11, 12); at home in Wisconsin, late 1860s (13)', book: 'A Son of the Middle Border, 1917', lesson: false },
  { name: 'village school', who: 'Hamlin Garland, country school, Iowa, about 1870s', book: 'A Son of the Middle Border, 1917', lesson: true },
  { name: 'Confucius class', who: 'Etsu Inagaki Sugimoto, a priest’s private lessons, Echigo, Japan, about 1880', book: 'A Daughter of the Samurai, 1925', lesson: true },
  { name: 'city school', who: 'Rabindranath Tagore, two schools in Calcutta, about 1860s', book: 'My Reminiscences, 1917, in English translation', lesson: true },
];
export const CODES = [['S', 'shows'], ['T', 'tells'], ['A', 'asks'], ['C', 'corrects'], ['W', 'watches, listens in'], ['P', 'tries, practises'], ['J', 'joins real work']];
export const OURS = PASSAGES.map((p) => CODES.map(([c]) => p[2].includes(c)));
/** The four conditions of a definition of teaching. */
export const CONDITIONS = [['i', 'done so that this child learns'], ['t', 'at a time or place set aside'], ['a', 'led by an adult'], ['b', 'from a book or set words']];
/** Which passages meet every chosen condition? */
export const matches = (rule) => PASSAGES.map((p) => [...rule].every((c) => p[3].includes(c)));
export const tally = (rule) => { const m = matches(rule); let lesson = 0, other = 0; m.forEach((x, i) => { if (x) { if (SCENES[PASSAGES[i][0]].lesson) lesson++; else other++; } }); return { lesson, other, all: lesson + other }; };
export const LESSONS = PASSAGES.filter((p) => SCENES[p[0]].lesson).length;
/** Lew-Levy et al. 2020, section 5: percentages. */
export const TIME = { hadza: { name: 'Hadza', where: 'Tanzania', n: 35, time: 14, adult: 23, sight: 57 }, bayaka: { name: 'BaYaka', where: 'Republic of Congo', n: 38, time: 11, adult: 27, sight: 69 } };

/* ── 1.10 ── */
/** The invented writer: drafts, what is thought at each step, and what the finished text shows of it (n nothing, r the result only, b result and reason). */
export const DRAFTS = [
  'Our street floods. It rains a lot here. The drains are old. Last week my cousin lost a bike. The playground was covered with tar in May. Everything was drowned. The council should do something.',
  'Mill Lane floods. It rains a lot here. The drains are old. Last week my cousin lost a bike. The playground was covered with tar in May. Everything was drowned. The council should do something.',
  'Mill Lane floods because of the new playground. It rains a lot here. The drains are old. Last week my cousin lost a bike. The playground was covered with tar in May. Everything was drowned. The council should do something.',
  'Mill Lane floods because of the new playground. It rains a lot here. The drains are old. The playground was covered with tar in May. Everything was drowned. The council should do something.',
  'Mill Lane floods because of the new playground. On 9 April 30 mm of rain fell and the street stayed dry. On 12 June 28 mm fell and it flooded. The drains are old. The playground was covered with tar in May. Everything was drowned. The council should do something.',
  'Mill Lane floods because of the new playground. On 9 April 30 mm of rain fell and the street stayed dry. In May the playground was covered with tar. On 12 June 28 mm fell and it flooded. The drains are old. Everything was drowned. The council should do something.',
  'Mill Lane floods because of the new playground. On 9 April 30 mm of rain fell and the street stayed dry. In May the playground was covered with tar. On 12 June 28 mm fell and it flooded. The drains are old, but they were old in April too. Everything was drowned. The council should do something.',
  'Mill Lane floods, probably because of the new playground. On 9 April 30 mm of rain fell and the street stayed dry. In May the playground was covered with tar. On 12 June 28 mm fell and it flooded. The drains are old, but they were old in April too. The water stood 12 cm deep. The council should do something.',
  'Mill Lane floods, probably because of the new playground. On 9 April 30 mm of rain fell and the street stayed dry. In May the playground was covered with tar. On 12 June 28 mm fell and it flooded. The drains are old, but they were old in April too. The water stood 12 cm deep. Please have the playground’s runoff checked before the autumn rain.',
];
export const STEPS = [
  { name: 'reader', card: 'Who will read this?', say: 'Who reads this? The roads office, not my friends. They do not know which street is “ours”. So I name it.', shows: 'r' },
  { name: 'point', card: 'What is my one point?', say: 'What is my one point? Not that it rains, it always rained. I think the new playground sends us its water. That goes first.', shows: 'r' },
  { name: 'cut', card: 'What does not help my point?', say: 'The bike is true, and sad, but it does not help my point. Out it goes.', shows: 'n' },
  { name: 'evidence', card: 'How could I be wrong?', say: 'How could I be wrong? If heavy rain had flooded us before May as well. I look it up: more rain in April, and a dry street.', shows: 'r' },
  { name: 'order', card: 'What must stand next to what?', say: 'My evidence is a before and an after. So the tar has to stand between the two dates.', shows: 'r' },
  { name: 'doubt', card: 'What will a doubter say?', say: 'Somebody will say: it is the old drains. They were as old in April. I say so before they do.', shows: 'b' },
  { name: 'strength', card: 'Do I claim too much?', say: 'Two dates are not proof, so I write “probably”. And “drowned” is how it felt. A depth in centimetres is better here.', shows: 'r' },
  { name: 'request', card: 'What should the reader do?', say: 'I read it as the office would. What shall they do on Monday? It does not say. So I ask for one thing they can do.', shows: 'b' },
];
export const SHOWN = { n: 'nothing', r: 'the result, not the reason', b: 'result and reason' };
/** Words of b that are new, and words of a that are gone (longest common subsequence). */
export function diff(a, b) {
  const A = a.split(' '), B = b.split(' '), n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const gone = A.map(() => true), fresh = B.map(() => true); let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { gone[i++] = false; fresh[j++] = false; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return { A, B, gone, fresh };
}
/** Invented chances that the pupil takes each decision well alone. */
export const OWN = [0.7, 0.8, 0.65, 0.6, 0.85, 0.55, 0.9, 0.95];
export const EQUAL = OWN.map(() => 0.8);
/** Move every chance by s on the scale of log-odds. */
export const shift = (p, s) => p.map((x) => 1 / (1 + ((1 - x) / x) * Math.exp(-s)));
export const allRight = (p, on) => p.reduce((q, x, i) => q * (on[i] ? 1 : x), 1);
/** Chance of a paragraph with all eight right when k cards are left, k = 8, 7, ..., 0. secure = true: take the card of the surest decision first. */
export const fadePath = (p, secure) => { const s = [...p].sort((a, b) => (secure ? b - a : a - b)), out = [1]; for (const x of s) out.push(out.at(-1) * x); return out; };
/** Index of the card to take next, or −1. */
export const nextCard = (p, on, secure) => { let best = -1; p.forEach((x, i) => { if (on[i] && (best < 0 || (secure ? x > p[best] : x < p[best]))) best = i; }); return best; };

/** Beginner of the last mode: chances before the course. */
export const START = [0.2, 0.35, 0.15, 0.1, 0.45, 0.08, 0.55, 0.7];
/** One paragraph. With a card the decision goes right, and closes the share a of the gap to 1. Alone it goes right with chance p, and closes b of the gap only then. */
export const learn = (p, card, a, b) => p + (card ? a : b * p) * (1 - p);
/** A course of n paragraphs; a card goes when the own chance reaches the limit t (t ≥ 1: never). */
export function course(t, a, b, n) {
  const p = [...START], path = p.map((x) => [x]), cards = p.map(() => []); let way = 0;
  for (let k = 0; k < n; k++) { let q = 1; for (let i = 0; i < p.length; i++) { const c = t >= 1 || p[i] < t; cards[i].push(c); if (!c) q *= p[i]; p[i] = learn(p[i], c, a, b); path[i].push(p[i]); } way += q / n; }
  return { path, cards, way, end: p.reduce((x, y) => x * y, 1), p };
}

/* ── 1.11 ── */
/** Our reading of the twenty drawn sentences: a accepts, r rejects, n neither. */
export const OURS_DEWEY = [['n', 'A wide meaning of the word is set out.'], ['n', 'A remark on how speech behaves.'], ['n', 'About foresight. Experience is mentioned on the way.'], ['a', 'These habits are called essential to life together.'], ['a', 'Habit as a power to act: the good side of the word.'], ['a', 'Habit as knowing one’s materials.'], ['a', 'The thinking part of a habit keeps growth going.'], ['n', 'One view of development. The next sentence says that it “is not final”.'], ['r', 'Growth towards a fixed goal is the “false idea”.'], ['a', 'The best known thesis of the chapter.'], ['a', 'Experience that gives meaning to what came before.'], ['a', 'The sum of the chapters so far.'], ['n', 'Plants. The example is about aims, not about growth.'], ['n', 'Dewey quotes a student of the nervous system.'], ['a', 'Here is the measure of a good experience.'], ['r', 'Hit and miss is ranked below reflection. A close call: Dewey says all experience has some of it.'], ['a', 'Reflective habits are wanted; the usual practice is doubted.'], ['a', 'What a school is for.'], ['a', 'What knowledge does for experience.'], ['a', 'Efficient habits are good, and knowledge adds more.']];
/** Three invented classrooms. Each version: [text, does the class link result and deed?, can they steer it better next time?, our note]. */
export const ROOMS = [
  { name: 'bread', told: 'A class bakes bread. The teacher reads each step from a card and the pupils do it. The loaves come out flat. They eat them, and the card goes back into the drawer.', v: [
    ['', 0, 0, 'Dewey counts acting “from being told”, without seeing what one’s deed leads to, as capricious.'],
    ['Change: each group leaves out or doubles one thing, says first what that will do, and then compares the loaves.', 1, 1, 'Trying, meeting the result, and joining the two.'],
    ['Change: they bake from the card every Friday. By winter the loaves rise, always by the card.', 0, 1, 'Dewey’s routine: more skill at one thing, no new meaning.'],
    ['Change: afterwards the teacher explains that the yeast was old. The pupils write it down. They do not bake again.', 1, 0, 'The link is told, and nothing is tried with it. One could also answer no: they only copied.']] },
  { name: 'lamp', told: 'Pairs wire the same lamp kit ten times. They get quicker each time. If a lamp stays dark, the teacher swaps the part.', v: [
    ['', 0, 1, 'Quicker, but the dark lamp stays a riddle. Routine, in Dewey’s sense.'],
    ['Change: before switching on, each pair says which lamps will light, and then looks for the reason if it was wrong.', 1, 1, 'The result now says something about what they did.'],
    ['Change: thirty times instead of ten. They can do it without looking.', 0, 1, 'More doing adds speed. It adds no link.'],
    ['Change: the teacher draws the path of the current. When a lamp stays dark, the pairs now follow the path to the fault.', 1, 1, 'Telling can serve the link too, if it is put to use.']] },
  { name: 'beans', told: 'Groups disagree about how much water beans need. Each waters a bed its own way, measures every week, argues about the rotten bed, and changes its plan.', v: [
    ['', 1, 1, 'They act, undergo the result, connect the two and act anew.'],
    ['Change: the teacher fixes the amounts and keeps the log. The pupils carry the cans.', 0, 0, 'The same garden, and the thinking is done by somebody else.'],
    ['Change: no beds. They watch a film of the beans and argue about why one bed rotted.', 1, 0, 'They link a result to a deed, but not to one of their own. Dewey wants both sides, trying and undergoing.'],
    ['Change: the holidays come. Six weeks later all beans are dead, and nobody knows why.', 0, 0, 'Something happened to them, joined to nothing they did.']] },
];
export const KIND = (link, power) => (link && power ? 'educative' : power ? 'routine' : link ? 'link only' : 'capricious');
