// Short quotations and printed counts for Ethics 1.5, 1.7 and 1.8. Every quotation was compared by program with the page named beside it.

/** 1.5. kind: our own sorting, with the words it rests on. Public-domain translations, except hadith (sunnah.com, no open licence found) and Talmud (Koren Noe edition, CC BY-NC): one line each, quoted with credit. */
export const TEXTS = [
  { id: 'Analects', where: 'Analects XV.23, Confucius; tr. Legge', quote: 'What you do not want done to yourself, do not do to others.', kind: 'not', why: 'It forbids: “do not do”.' },
  { id: 'Leviticus', where: 'Leviticus 19:18, Hebrew Bible; King James Version', quote: 'thou shalt love thy neighbour as thyself', kind: 'love', why: 'It asks for love, not for a kind of deed. Reading it as a rule for deeds is an interpretation.' },
  { id: 'Matthew', where: 'Matthew 7:12, New Testament; King James Version', quote: 'all things whatsoever ye would that men should do to you, do ye even so to them', kind: 'do', why: 'It commands deeds: “do ye even so”.' },
  { id: 'Hadith', where: 'al-Nawawī, Forty Hadith, no. 13; sunnah.com', quote: 'None of you [truly] believes until he loves for his brother that which he loves for himself.', kind: 'love', why: 'It speaks of loving for another what one loves for oneself. The square brackets are the translator’s.' },
  { id: 'Mahābhārata', where: 'Mahābhārata, Anuśāsana Parva 113; tr. Ganguli', quote: 'One should never do that to another which one regards as injurious to one’s own self.', kind: 'not', why: 'It forbids: “never do that”. A few lines earlier the passage also praises treating all creatures as one’s own self.' },
  { id: 'Talmud', where: 'Babylonian Talmud, Shabbat 31a, Hillel; Koren Noe edition', quote: 'That which is hateful to you do not do to another', kind: 'not', why: 'It forbids: “do not do”.' },
  { id: 'Dhammapada', where: 'Dhammapada 130; tr. Müller', quote: 'remember that thou art like unto them, and do not kill, nor cause slaughter', kind: 'like', why: 'It argues from likeness: all love life. It also contains a “do not”, so other sortings are easy to defend.' },
];

const C64 = 'Commons, 21 Dec 1964', L65 = 'Lords, 19 Jul 1965';
/** 1.7. Eight lines from members who voted for the Bill (side 1) and eight from members who voted against it (side −1). code: OUR coding, by one coder, not by a historian. */
export const LINES = [
  { who: 'Henry Brooke', at: `${C64}, col. 910`, side: 1, code: 'fact', quote: 'I do not see in those figures support, still less proof, of the argument that the death penalty is a uniquely powerful deterrent.', why: 'reads the figures' },
  { who: 'Lord Denham', at: `${L65}, col. 551`, side: -1, code: 'fact', quote: 'under certain conditions the death penalty provides a deterrent that no other acceptable sentence can provide.', why: 'claims an effect on murder' },
  { who: 'Shirley Summerskill', at: `${C64}, col. 950`, side: 1, code: 'value', quote: 'I believe that unnecessary killing is morally wrong and that death authorised by law is morally wrong.', why: 'states a principle' },
  { who: 'Lord St Helens', at: `${L65}, col. 534`, side: -1, code: 'value', quote: 'society has not only the right but the obligation to protect itself.', why: 'states a principle' },
  { who: 'Lord Henley', at: `${L65}, col. 516`, side: 1, code: 'word', quote: 'Do not forget that hanging is vengeance; it is not a punishment.', why: 'says which word fits. It plainly judges as well, so “value” can be defended' },
  { who: 'Mr Iremonger', at: `${C64}, col. 962`, side: -1, code: 'weight', quote: 'the possibility that the deterrent of capital punishment might save one innocent life.', why: 'sets a life perhaps saved against an innocent person hanged' },
  { who: 'S. C. Silkin', at: `${C64}, col. 901`, side: 1, code: 'word', quote: 'Retribution, I think, today has no element of vengeance about it.', why: 'says what a word means' },
  { who: 'Earl Ferrers', at: `${L65}, col. 517`, side: -1, code: 'fact', quote: 'statistics with regard to deterrence prove nothing: they neither prove that capital punishment is a deterrent nor that it is not', why: 'says what figures can show' },
  { who: 'Lord Morris of Borth-y-Gest', at: `${L65}, col. 538`, side: 1, code: 'weight', quote: 'we should wish to banish even that small risk, but we must accept it if the arguments for the retention of the death penalty are compelling.', why: 'sets the risk of error against other reasons' },
  { who: 'Lord Ailwyn', at: `${L65}, col. 489`, side: -1, code: 'value', quote: 'but rather on the score of retributive justice and the greatest possible protection for the community at large.', why: 'names the principles the case rests on' },
  { who: 'Mark Carlisle', at: `${C64}, col. 920`, side: 1, code: 'fact', quote: 'It is abundantly clear that capital punishment is not the unique deterrent and cannot be proved to be so.', why: 'denies an effect on murder' },
  { who: 'Sir Peter Rawlinson', at: `${C64}, col. 890`, side: -1, code: 'weight', quote: 'no amount of statistics, of studies and reports affect in most people’s minds their final decision.', why: 'says how little the figures count. It is also a claim about people, so “fact” can be defended' },
  { who: 'Marquess of Hertford', at: `${L65}, col. 581`, side: 1, code: 'value', quote: 'I do not believe that either an individual or a State has any right to take the life of a man or a woman even if that man or woman is a murderer.', why: 'states a principle' },
  { who: 'Mr Iremonger', at: `${C64}, col. 963`, side: -1, code: 'weight', quote: 'I give the benefit of the doubt in favour of retaining the deterrent and the protection.', why: 'says what to do when the evidence is unsure' },
  { who: 'Viscount Norwich', at: `${L65}, col. 520`, side: 1, code: 'word', quote: 'there can be no good punishment which does not contain within itself at least some element of correction. This, by its very definition, the death penalty can never do', why: 'argues from what punishment means. “Value” can be defended too' },
  { who: 'Earl Ferrers', at: `${L65}, col. 519`, side: -1, code: 'fact', quote: 'If one were to know […] that the removal of the death penalty would have no effect upon the potential criminal, then I think I should vote for the Bill.', why: 'makes the vote hang on an effect' },
];

/** 1.7. Curry, Mullins & Whitehouse 2019, p. 53 and note 10: paragraphs coded for “fairness” by raters 1 and 2 together and by rater 3. */
export const FAIRNESS = { both: 22, onlyFirst: 37, onlySecond: 148, neither: 1219 };
export const SEVEN = { same: 8704, all: 9982, kappa: 0.58 };
/** 1.8. Awad and others 2020: averages of 42 country averages, per cent accepting the sacrifice. CC BY 4.0. */
export const TROLLEY = [['Switch', 81], ['Loop', 72], ['Footbridge', 51]];
