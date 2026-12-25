// Models and texts for HIST 1.11 and 1.13.
// 1.11: Langlois & Seignobos, tr. Berry 1898 (Gutenberg 29637). Tab. Vindol. 291, 292, 293, 635 and 250 (Roman Inscriptions of Britain online).
//       The pass "of Vercingetorix": text printed in the French Wikipedia article on Denis Vrain-Lucas. Seneca, Letters 89.4-5: Latin text, and Gummere's translation of 1920.
// 1.13: the slips, the four cases and all rates are invented by us. What Mr. Everyman did follows L. T. Ulrich's retelling (2009) and an extract printed by J. L. Bell (2025).

/* ── 1.11: the five stations ── */
export const STEPS = [
  { id: 'text', name: 'Text', ask: 'Are these the words that were written?' },
  { id: 'origin', name: 'Origin', ask: 'Who made it, when and where?' },
  { id: 'meaning', name: 'Meaning', ask: 'What did the writer mean?' },
  { id: 'belief', name: 'Belief', ask: 'Did the writer believe it, with good reason?' },
  { id: 'compare', name: 'Comparison', ask: 'What do other sources say? Are they separate?' },
];
export const ID = STEPS.map((s) => s.id);
/** ok: the sentence when the step is done. bad: the sentence when it is skipped (null = no harm here, see `same`). caught: what a later comparison finds, or null with `blind` = why it finds nothing. */
export const DOCS = {
  pass: {
    label: 'a pass by Vercingetorix', root: 'origin',
    about: 'A signed pass, in French. Vercingetorix, who led the Gauls against Caesar, lets young Trogus Pompeius go back to Caesar.',
    steps: {
      text: { ok: 'Nothing is missing. The words are all there.', same: 'Nothing was missing, so nothing was lost by skipping.' },
      origin: { ok: 'Made in the 1860s by Denis Vrain-Lucas and sold to the mathematician Michel Chasles.', bad: 'Vercingetorix wrote and signed it.', caught: null, blind: 'The names agree with the history books. That proves nothing: the forger had read them too.' },
      meaning: { ok: 'It is meant to read like a pass from the Gallic War.', same: 'The words are plain. Skipping did no harm here.', spoilt: 'Vercingetorix lets the young man go back to Caesar.' },
      belief: { ok: 'Its maker knew that it was false, and sold it.', same: 'Its origin has already told us that it is false.', spoilt: 'It is an order and gains nothing by lying, so he meant it.' },
      compare: { ok: 'It is one of more than 27,000 papers sold to the same buyer: a source for Paris in the 1860s.', bad: 'A single false paper, sold once.', spoilt: 'It agrees with the history books, so it is confirmed.' },
    },
  },
  severa: {
    label: 'a letter from Severa', root: null,
    about: 'A thin wooden letter of about 100, found at Vindolanda in Britain. Claudia Severa invites Sulpicia Lepidina to her birthday.',
    steps: {
      text: { ok: 'One lost word is restored: her husband and son greet “you”, Lepidina.', bad: 'Her husband and son greet “him”. (The printed translation has a question mark there.)', caught: 'Tablet 635 has the same greeting, better kept: “you”.' },
      origin: { ok: 'Two hands: someone else wrote the letter, Severa herself the farewell.', bad: 'One hand wrote it all: Severa’s own.', caught: 'Tablet 292 has another main hand, but the same hand in the farewell.' },
      meaning: { ok: '“Sister” is a warm form of address. It does not prove kinship.', bad: 'Severa and Lepidina were daughters of the same parents.', caught: 'In tablet 250 one officer ends a letter to another with “farewell, brother”.' },
      belief: { ok: 'The day is her own birthday: she knows it. “Dearest soul” in a farewell measures nothing.', bad: 'Nobody was dearer to Severa than Lepidina.', caught: null, blind: 'The four letters of hers compared here all go to Lepidina. They cannot show how she wrote to others.' },
      compare: { ok: 'It shows what one officer’s wife did. For more we need other people’s letters.', bad: 'All women on the frontier wrote letters like this.' },
    },
  },
  seneca: {
    label: 'a line of Seneca', root: 'text',
    about: 'A line on the word “philosophy” from Seneca’s Letters (no. 89), first century. It reached us only through copies of copies.',
    steps: {
      text: { ok: 'Two words had been cut in the wrong place. Restored: “by its very name it confesses what it loves”.', bad: 'He wrote nonsense: “by its very name it confesses. Some also wisdom so some defined”.', caught: null, blind: 'Copies of a faulty copy repeat its fault. Their number proves nothing.' },
      origin: { ok: 'By Seneca. Here nobody doubts the title.', same: 'We trusted the title. It was right, by luck and not by proof.' },
      meaning: { ok: '“Some” call wisdom the knowledge of things divine and human. He reports them.', bad: 'Seneca’s own definition of wisdom: knowledge of things divine and human.', caught: 'A few lines earlier he gives his own: the perfect good of the human mind.', spoilt: 'Whoever defines wisdom here, the broken line does not tell. We guess.' },
      belief: { ok: 'He speaks of others and names nobody. Who they were stays open.', bad: 'We have the exact words of those others.', caught: null, blind: 'In the lines compared here he names nobody, so we cannot look them up.', spoilt: 'We ask what he knew, but of a sentence that he never wrote.' },
      compare: { ok: 'He says himself that there were several definitions. One letter is one voice.', bad: 'This is how the Romans defined wisdom.', spoilt: 'We compare a copyist’s slip with other authors.' },
    },
  },
};
/** done: {text: bool, ...}; back: whether comparison may send the paper back. Returns one row per step: state good | same | wrong | spoilt | idle | caught. */
export function machine(id, done, back) {
  const D = DOCS[id], fixes = back && done.compare; let spoilt = false;
  return ID.map((k) => {
    const s = D.steps[k]; let r;
    if (spoilt && s.spoilt && !done[k]) r = { state: 'idle', text: 'Skipped. It would not have saved us: the mistake was already in.' };
    else if (spoilt && s.spoilt) r = { state: 'spoilt', text: s.spoilt };
    else if (done[k]) r = { state: 'good', text: s.ok };
    else if (!s.bad) r = { state: 'same', text: s.same };
    else if (fixes && s.caught) r = { state: 'caught', text: s.ok, note: s.caught };
    else r = { state: 'wrong', text: s.bad, note: fixes && s.blind ? s.blind : '' };
    if (k === D.root && r.state === 'wrong') spoilt = true;
    return { id: k, done: !!done[k], ...r };
  });
}

/* ── 1.11: mistakes from the book ── */
export const SLIPS = [
  { text: 'The same line stands twice in this manuscript. The author wanted to stress it.', step: 'text', why: 'Copyists often write letters, syllables or words twice by accident. The book lists this among the usual slips.' },
  { text: 'The museum’s label says Leonardo da Vinci. So Leonardo painted it.', step: 'origin', why: 'The label was put there by the management, not by the painter.' },
  { text: 'The word suffragium stands in a medieval charter. So the people voted.', step: 'meaning', why: 'In classical Latin it is a vote; in medieval Latin it can mean help.' },
  { text: 'On election day the bishop called himself unworthy. So he was a humble man.', step: 'belief', why: 'Comparison showed that the refusal was a set form. He knew what was expected.' },
  { text: 'Three chroniclers tell the story in the same words. So it is proved three times.', step: 'compare', why: 'If two copied the third, there is one observation. The book asks this question twice, under origin and under comparison.', also: 'origin' },
  { text: 'Many manuscripts name Saint Bonaventura as the poet of the Philomena. So the poem shows us his soul.', step: 'origin', why: 'The book holds that he certainly did not write it. A name on a page is only a presumption.' },
  { text: 'The charter is authentic. So what it says is true.', step: 'belief', why: 'Authentic tells where a paper comes from. It does not tell whether its writer was sincere or well informed.' },
  { text: 'This sentence, cut out of a long chapter, gives the author’s view.', step: 'meaning', why: 'The rule of context: read the whole before using a phrase. It may be an opponent’s view, or a jest.' },
  { text: 'An old general wrote it in his memoirs, and he was there. So the hour is right.', step: 'belief', why: 'Written years later, it is a recollection. The book calls memoirs second-hand documents.' },
];

/* ── 1.11: a chain of n steps, each right with chance p; an error is caught and mended with chance c ── */
export const stepRight = (p, c) => p + (1 - p) * c;
export const chain = (p, c, n) => stepRight(p, c) ** n;
/** Fréchet bounds: whatever the dependence between the steps, the chance that all are right lies between these. */
export const chainBounds = (p, c, n) => { const q = stepRight(p, c); const low = 1 - n * (1 - q); return [low < 1e-9 ? 0 : low, q]; };
export const needed = (goal, n) => goal ** (1 / n);

/* ── 1.13: the drawer. side a = as remembered, b = the other answer, n = neither. src: papers with the same src go back to one source. ── */
export const CASES = [
  { id: 'wood', label: 'the firewood', ask: 'Whom do you owe for the firewood?', memory: 'North Yard brought it in March. You have not paid.', a: 'North Yard', b: 'South Yard', truth: 'b',
    slips: [
      { name: 'Note in your coat', text: '“Pay North Yard for the firewood.”', who: 'Yours, from the day you ordered. That was two weeks before any wood came.', side: 'a', src: 'you' },
      { name: 'North Yard’s order book', text: '“Two loads. No beech left: passed to South Yard.”', who: 'Written that day by North Yard, which gives away a sale by it.', side: 'b', src: 'north' },
      { name: 'South Yard’s ledger', text: '“10 March: two loads of beech delivered. Not paid.”', who: 'Kept by South Yard, which loses money if a delivery is forgotten.', side: 'b', src: 'south' },
      { name: 'Reminder by post', text: '“Two loads, 10 March. Please pay South Yard.”', who: 'Copied from South Yard’s ledger. It is no second witness.', side: 'b', src: 'south' },
      { name: 'Your calendar', text: '“10 March: wood came.”', who: 'Yours, from the same evening. It knows the day, not the yard.', side: 'n', src: 'day' }],
    end: { a: 'North Yard sends the money back, and South Yard still asks for it. The mistake comes home, because someone loses by it.', b: 'South Yard signs for the money. Nobody has anything left to correct.', c: 'South Yard asks again next week. Someone who loses by your silence will speak.' } },
  { id: 'roof', label: 'the roof', ask: 'Have you paid Vale, the roofer?', memory: 'You paid in June.', a: 'paid', b: 'not paid', truth: 'a',
    slips: [
      { name: 'Vale’s ledger', text: '“Roof, house no. 7: not paid.”', who: 'Entered by a clerk with forty others in one evening. House no. 9 is on the next line.', side: 'b', src: 'vale' },
      { name: 'First reminder', text: '“Our books show that you have not paid.”', who: 'Copied from the ledger.', side: 'b', src: 'vale' },
      { name: 'Second reminder', text: '“We ask again for payment.”', who: 'Copied from the ledger too.', side: 'b', src: 'vale' },
      { name: 'Bank list', text: '“9 June, to Vale: the full sum.”', who: 'Written on the day by the bank, which answers to both sides.', side: 'a', src: 'bank' },
      { name: 'Receipt', text: '“9 June. Received with thanks. Vale.”', who: 'Signed by Vale in person, who gives up a claim by signing.', side: 'a', src: 'hand' }],
    end: { a: 'Vale finds your payment on the line of house no. 9 and corrects the ledger. Your memory was better than the book.', b: 'You pay twice. Now you agree with the ledger, and both are wrong.', c: 'A third reminder comes, copied from the same line.' } },
  { id: 'bridge', label: 'the bridge', ask: 'When did the village bridge open?', memory: 'On 1 May. You were a child, and the band played.', a: '1 May', b: 'a later day', truth: 'b',
    slips: [
      { name: 'Plate on the bridge', text: '“Opened 1 May.”', who: 'Made forty years later by a committee that asked old neighbours.', side: 'a', src: 'plate' },
      { name: 'Caption in the album', text: '“The new bridge, 1 May.”', who: 'Written when the album was put in order, and taken from the plate.', side: 'a', src: 'plate' },
      { name: 'Newspaper, 28 April', text: '“The bridge opens on 1 May, with music.”', who: 'Printed before the day. It knows the plan, not the event.', side: 'a', src: 'news' },
      { name: 'Council minutes, 2 May', text: '“Opening put off: high water.”', who: 'Written one day later by the secretary, for the council’s own use.', side: 'b', src: 'council' },
      { name: 'Builder’s bill', text: '“Barrier taken away on 17 May.”', who: 'Paid by the day, and checked by the council before it paid.', side: 'b', src: 'builder' }],
    end: { a: 'You tell it to a visitor. Nobody loses by it, so nobody objects. The mistake can last a lifetime.', b: 'You tell it to a visitor. Nobody asked for the correction, and nobody pays for it.', c: 'Nobody minds. The plate goes on saying 1 May.' } },
  { id: 'ladder', label: 'the ladder', ask: 'Whose ladder stands in your shed?', memory: 'It belongs to Ines.', a: 'Ines’s', b: 'Omar’s', truth: null,
    slips: [
      { name: 'Label on the ladder', text: '“I…”, and the rest is worn off.', who: 'Nobody knows who wrote it, or when.', side: 'a', src: 'label' },
      { name: 'Message from Ines', text: '“Do you still have my ladder?”', who: 'Two years old. She once lent you a short one too.', side: 'a', src: 'ines' },
      { name: 'Message from Omar', text: '“Keep the ladder until autumn.”', who: 'It has no year.', side: 'b', src: 'omar' },
      { name: 'List by Omar’s father', text: '“One ladder, twelve rungs.”', who: 'Yours has twelve rungs. So have many others.', side: 'b', src: 'father' },
      { name: 'Photograph of the shed', text: 'The ladder already stands there.', who: 'Taken two summers ago. It shows no owner.', side: 'n', src: 'photo' }],
    end: { a: 'The slips do not settle it, and we left it open. Ines and Omar can both still be asked.', b: 'The slips do not settle it, and we left it open. Ines and Omar can both still be asked.', c: 'That is as far as the slips go. Say it like that, and name them.' } },
];
/** Papers and separate sources on each side among the opened slips. */
export function tally(k, opened) { const S = opened.map((i) => CASES[k].slips[i]), of = (side) => { const T = S.filter((s) => s.side === side); return { papers: T.length, sources: new Set(T.map((s) => s.src)).size }; }; return { a: of('a'), b: of('b'), n: of('n') }; }

/* ── 1.13: who corrects a wrong memory? ── */
/** Chance that the consulted record says the wrong one of two things. kind: one | three (separate, majority) | copies (three copies of one). */
export const recordError = (r, kind) => (kind === 'three' ? 3 * r * r - 2 * r ** 3 : r);
/** Share of memories wrong after t months: each month a share c is replaced by what the record says. */
export const wrongAfter = (w0, c, R, t) => R + (w0 - R) * (1 - c) ** t;
const CROWD = 400;
let seed = 20; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
for (let i = 0; i < 20; i++) rnd();
const PEOPLE = Array.from({ length: CROWD }, () => ({ m: rnd(), t: rnd(), r: [rnd(), rnd(), rnd()] }));
/** 400 invented memories under the same rules; the draws are fixed, so a slider moves people and not luck. */
export function crowd(w0, c, r, kind, t) {
  return PEOPLE.map((p) => { const seen = c > 0 && 1 - p.t <= 1 - (1 - c) ** t && t > 0, bad = p.r.map((x) => x < r), rec = kind === 'three' ? bad.filter(Boolean).length >= 2 : bad[0]; return { checked: seen, wrong: seen ? rec : p.m < w0 }; });
}

/* ── 1.13: eight operations ── */
export const OPS = [
  { text: 'Remember that something happened', every: true, why: 'Mr. Everyman wakes with the feeling of having forgotten something.' },
  { text: 'Look it up in a record', every: true, why: 'A note in the pocket says: pay Smith for the coal.' },
  { text: 'Notice that two records clash', every: true, why: 'Smith’s office says that the order went to Brown.' },
  { text: 'Search on until the picture fits', every: true, why: 'Brown’s ledger, then Brown’s invoice at home.' },
  { text: 'Ask who made each record, and why', every: false, why: 'In the retelling we read, nobody asks this about the ledger.' },
  { text: 'Check what costs you nothing if wrong', every: false, why: 'Becker’s example is the signing of the Declaration, remembered for 4 July.' },
  { text: 'Say what stays open', every: false, why: 'The coal story ends with a settled picture.' },
  { text: 'Name the sources, so that others can check', every: false, why: 'The payment needs no footnote.' },
];
/** What the reader did in the drawer. cases: [{opened, asked, open}] in the order of CASES. Null: the drawer gives no way to do it. */
export function yours(cases) {
  const both = (k) => { const t = tally(k, cases[k].opened); return t.a.papers > 0 && t.b.papers > 0; }, any = (f) => cases.some(f);
  return [true, any((c) => c.opened.length > 0), any((c, k) => both(k)), any((c) => c.opened.length >= 3), any((c) => c.asked.length > 0), cases[2].opened.length >= 3, any((c) => c.open), null];
}
