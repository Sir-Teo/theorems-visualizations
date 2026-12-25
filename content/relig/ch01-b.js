// Religions and Worldviews, chapter 1, part b: 1.5–1.7. Views in ch01b.viz.js, models and tables in ch01b.model.shared.js, texts and counts in ch01b.data.shared.js.
import { describeViz, parallelViz, questionViz } from './ch01b.viz.js';

const POH = 'https://discovery.ucl.ac.uk/10159263/', PEE = 'https://doi.org/10.23675/ua.v87i3.24732', SCH = 'https://www.law.cornell.edu/supremecourt/text/374/203', PEW = 'https://www.pewresearch.org/religion/2025/06/09/how-the-global-religious-landscape-changed-from-2010-to-2020/', ROD = 'https://www.gutenberg.org/cache/epub/2800/pg2800.txt';
const CAN = 'https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib4-cann1244-1253_en.html', PAE = 'https://www.vatican.va/content/paul-vi/en/apost_constitutions/documents/hf_p-vi_apc_19660217_paenitemini.html', JAI = 'https://jainworld.com/philosophy/austerities-taps/others/', UGL = 'https://en.wikipedia.org/wiki/Ugly_duckling_theorem';
const SAN = 'https://gospelstudies.org.uk/biblicalstudies/pdf/jbl/parallelomania_sandmel.pdf', LEG = 'https://www.gutenberg.org/ebooks/216', LON = 'https://www.gutenberg.org/ebooks/15877', WEB = 'https://ebible.org/', KAB = 'https://www.gutenberg.org/ebooks/6519';

export default {
  collection: 'relig', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Principle', name: 'Describing without endorsing or debunking',
      deps: ['relig-1.4'], tags: ['method', 'neutrality', 'description'],
      credit: 'Clifford Geertz, 1966 (the rule in the form used here); Peter Berger, 1969 and 1974',
      refs: ['RHRM ‘Introduction’ (syllabus guide; not read for this page)', 'Geertz, Religion as a Cultural System, in The Interpretation of Cultures (1973), p. 123', 'Pohran 2022, Belief-Inclusive Research, Current Anthropology 63(6), pp. 691–695', 'Berger 1969 and 1974 (not read; known from Pohran)', 'Peedu 2024, Usuteaduslik Ajakiri 87(3) (English abstract only)', 'School District of Abington Township v. Schempp, 374 U.S. 203 (1963)'],
      links: { 'Pohran 2022': POH, 'Peedu 2024': PEE, 'Abington v. Schempp': SCH, 'Qur’an, tr. Rodwell': ROD, 'World English Bible': WEB, 'Pew estimates for 2020': PEW },
      statement: String.raw`A study of religion describes what people do, say and hold. It does not decide, in its own voice, whether a god has spoken or a spirit has come. Geertz asks the scholar to put aside both “the tone of the village atheist” and “that of the village preacher”.
In practice there are three repairs:
- **attribute:** many Muslims hold that Muhammad received the Qur’an from God
- **report** what anyone present could see or read: the shaman sings and says that the journey has begun
- **date it and name the source**
The rule binds the description, not the private belief of the scholar. And it covers only what ordinary evidence cannot settle. That a council met at Nicaea in 787 needs no “they claim”.`,
      idea: String.raw`A sentence can take a side in two ways. It can affirm the belief itself, or it can plant a doubt with a word such as “merely” or “pretends”. Attribution moves the belief out of the page’s mouth into that of the people who hold it.
But attribution has faults of its own. It can speak for **all** members, when nobody asked them all. It can put words into the wrong mouth. It can dress a plain fact as an opinion. And it can be shared out unfairly: if one tradition “holds” and another “claims”, each sentence may pass alone while the page takes a side. So test sentences singly, then compare them. A useful check is to put your own tradition or worldview in the place of the other and read again.
Equal treatment is necessary, not sufficient: a page that sneers at everybody is fair and still not neutral.`,
      caption: String.raw`**Repair a sentence:** the first wording has no word that a warning list would mark, and yet it takes a side. Change who speaks, what is said and the source until all three readers can let it stand. There is more than one way. Then pick another sentence. The one about a life without gods has a word on the list, “only”, that does no harm there. The small table keeps the wordings you have tried; press a cell to go there.
**Weigh a whole page:** the textbook, invented by us, states the beliefs of one group as facts and doubts the others. Press “a one-sided page” again to favour another group. Try “doubt everyone”: all are treated alike, and it is still not neutral. “Mark every line” dresses four checkable facts as opinion. Then mark the beliefs only.
**Can a word list do it?** Switch words of the list off and on. “Cult” is a fault in one sentence and an exact term in another, so every list errs. The purple dots are our judgement. Change those you see differently, and the count follows.`,
      scope: String.raw`**The three readers are ours.** They follow a few fixed rules; real believers, sceptics and historians differ among themselves. “Acceptable to all three” is an aim, not a theorem: a date or an author’s name can itself be disputed between them.
**The principle is disputed.** Berger, as Pohran quotes him, wanted the study to bracket ultimate truth claims. Pohran accepts that for the written text, but argues that a researcher who hides their own beliefs in the field may learn less, and that neutrality there is neither possible nor desirable. Peedu compares four such positions and finds none fully satisfying.
**A legal cousin,** for the United States only: in 1963 the Supreme Court ruled against devotional exercises required in state schools and allowed study of religion “when presented objectively as part of a secular program of education”.
**The sentences are invented,** except where a source stands in them. “Shaman” comes from Siberia and is debated as a general term. In the word list every ambiguous word stands once in each kind of sentence, because we chose it so. The counts say nothing about real books.`,
      viz: describeViz,
    },
    {
      num: '1.6', kind: 'Method', name: 'A comparison needs a question',
      deps: ['relig-1.5'], tags: ['method', 'comparison', 'similarity'],
      credit: 'Jonathan Z. Smith (the method); Satosi Watanabe, 1969 (the counting theorem)',
      refs: ['RHRM ‘Comparison’ (syllabus guide; not read for this page)', 'Smith, The “End” of Comparison, in A Magic Still Dwells (2000), p. 239', 'Watanabe 1969 (not read; the theorem is known from Wikipedia and recomputed here)', 'Code of Canon Law (1983), canons 1249–1253', 'Paul VI, Paenitemini (1966), norms II–VI', 'The Koran, tr. Rodwell, 2:183–187', 'Jainworld, list of austerities'],
      links: { 'Canons 1249–1253': CAN, Paenitemini: PAE, 'Qur’an, tr. Rodwell': ROD, 'Jain austerities': JAI, 'ugly duckling theorem': UGL },
      statement: String.raw`Things are not alike or unlike as such, but **with respect to** something. Write a question $Q$ as a list of yes/no marks. The distance of two things under $Q$ is
$$d_Q(x,y)=\text{number of marks in }Q\text{ on which they differ}.$$
Which pair is nearest depends on $Q$. Smith names four moments of the work: description, comparison, redescription, and correction of the scholar’s own categories. Comparing is not its own end.
Leave the question out, and likeness disappears. **Theorem** (Watanabe’s “ugly duckling”): take $n\ge2$ things and count **every** possible yes/no property of them, all with equal weight. Then any two different things agree on exactly
$$2^{\,n-1}\ \text{of}\ 2^{\,n}$$
properties. Both have $2^{\,n-2}$ of them, and both lack as many.`,
      idea: String.raw`A yes/no property of $n$ things is a choice, for each thing, of yes or no: $2^n$ choices. Fix two things. Once the answer for the first is chosen, the second has the same answer in just half of the cases, whatever the others do. That is the whole proof. It breaks as soon as some properties are left out or weigh more than others, and that is what asking a question means.
So likeness is not simply found. The scholar chooses the marks, says why, and answers for the choice. The choice is not free of the facts: once the question is fixed, the texts decide the answers.
Smith adds that **difference** is what makes a comparison interesting. Finding likeness is easy: ask coarsely. Finding difference is easy too: ask finely. The work lies between, where the question has a use.`,
      caption: String.raw`**Ask a question:** three texts about fasting, 13 marks. Under “what is given up” two pairs tie. Take the Jain fast without water, and Ramadan and the Jain fast are nearest. Set it back to boiled water and let “meat” mean “none is eaten”: now it is Lent and the Jain fast. Ask “whom it binds”: Lent and Ramadan. Ask “when it is kept”: no pair is nearest. Press a row to make your own question. The bars run through every question that these marks allow.
**Count every property:** eight properties for three things, and every pair agrees on four. Move the number of things to 5: 16 of 32. Then count a random half; as a rule the pairs differ at once.
**Coarse or fine:** make the question finer in two steps. All three are alike, then two, then none. Change the topic: at the middle step another pair may stay together. Under “drinking”, with boiled water, the two that were alike turn out to be opposites.`,
      scope: String.raw`**These are three texts, not three religions.** Lent here means the two full fast days, Ash Wednesday and Good Friday, in the law of the Latin Catholic Church. The rule of one full meal stands in the text of 1966; the code of 1983 gives the ages. That law also asks for abstinence from meat on Fridays, and bishops may change much of it. Eastern churches and many Protestants do otherwise. Ramadan here means Qur’an 2:183–187 in Rodwell’s English; later law says more, and the verse on feeding a poor person is disputed. The Jain fast is **upavās** as one Jain website describes it; sects and families differ.
**The marks are our coding.** An empty circle means that the text read does not say so. The change in the meaning of “meat” shows how much hangs on one definition. That all 13 marks give 8, 8 and 8 is an accident of our list, not the theorem.
**Not answered:** who is watching, and what comes after the fast. The texts we read do not say enough to compare that.
**The theorem** needs a finite set and equal weights. It is a statement about counting, not about religions.`,
      viz: questionViz,
    },
    {
      num: '1.7', kind: 'Paper', name: 'Parallelomania',
      paper: { authors: 'Samuel Sandmel', year: 1962, title: 'Parallelomania', venue: 'Journal of Biblical Literature 81 (1): 1–13', doi: '10.2307/3264821' }, introduces: [],
      deps: ['relig-1.6', 'stat-7.5'], see: ['stat-7.13'], tags: ['method', 'parallels', 'influence', 'texts'],
      credit: 'Samuel Sandmel, presidential address to the Society of Biblical Literature, 27 December 1961',
      refs: ['RHRM ‘Comparison’ (syllabus guide; not read for this page)', 'Sandmel 1962, pp. 1–11 (the last two pages were not read)', 'The Tao Teh King, tr. J. Legge', 'Thoughts of Marcus Aurelius Antoninus, tr. G. Long', 'World English Bible', 'Songs of Kabir, tr. R. Tagore'],
      links: { 'Sandmel 1962 (retyped copy)': SAN, 'Tao Teh King': LEG, 'Marcus Aurelius': LON, 'World English Bible': WEB, 'Songs of Kabir': KAB },
      statement: String.raw`Sandmel calls parallelomania “that extravagance among scholars which first overdoes the supposed similarity in passages and then proceeds to describe source and derivation” as if the direction were settled. Three claims must each be shown:
- the passages are **truly parallel**, in their contexts and not only as excerpts
- there is a **connection** between the texts
- it ran in **this direction**
A count of parallels shows neither the third nor, alone, the second. If two texts of $L$ words end up differing at a random share $e$ of their places, the expected number of places where a shared run of $n$ words starts is
$$(L-n+1)\,(1-e)^n,$$
whether B copied A, A copied B, or both copied a lost text.
The key word, Sandmel says, is **extravagance**: he wants to encourage the study of parallels, not to end it.`,
      idea: String.raw`**The pile.** Search long enough and parallels come. Two books with no known link share more and more short phrases as more text is searched, because both are written in English. Of the great commentary of Strack and Billerbeck, Sandmel says that “the height of the pile” misleads the hasty reader; nowhere else, Sandmel finds, is quantity “so confused for quality”.
**The yardstick.** How many would come by chance? That depends on what chance is allowed to know. Shuffled words forget all grammar, so almost any two books look related. Chance that keeps which word follows which gives many more. Other unrelated books are a third yardstick. This is a garden of forking paths (stat-7.5): measure, length and comparison can each be chosen after the result is seen.
**The direction.** Agreement is symmetric. In our model a place agrees when nobody changed it, and that has the same chance in all three histories. Sandmel says most would hold that the Chronicler borrowed from Samuel–Kings, but from close study of the texts, not from the number of parallels.
**The meaning.** Even 259 true parallels between Paul and the rabbis, a number made up for the argument, would not show that they agree about the Torah.`,
      caption: String.raw`**Collect parallels:** each dot is a run of four words that stands in both books. Step through them, read what stands around each, and keep those that strike you. Then take word-by-word chance and do the same: some turn up there too. With the words shuffled there are few or none; press “another chance text” to see. Go back to the two books and raise the length to five: four are left; at six none. The two tellings of the death of Saul look quite different: long runs, in the same order, along a line.
**Search longer:** move the search from 2,500 words to the whole book. The pile grows. Compare the yardsticks: from 5,000 words on, no shuffled text reaches the real count of four-word runs. Word-by-word chance comes nearer, but from 10,000 words on none of its 200 texts reaches the real count either. Yet the books have no known link: a count beyond this chance is no proof of borrowing. The dots of four other unrelated pairs, all at 10,000 words, are set side by side so that none is hidden. Try each length, then add Matthew and Mark.
**Which way did it run?** Let it happen again a few times. One plot shows 400 histories of each of the three stories: the three heaps lie on top of one another, so the number of shared runs does not tell the stories apart. Change the story: without the switch “show who changed what” the picture gives no clue, and no reader has that switch. In the last plot 13% of changed words is fitted at runs of four words. The curve lies above the two chapters for runs of two and three words, and below them from five on.`,
      scope: String.raw`**There are no statistics in Sandmel’s paper;** the counts and models are ours. Exact word runs are one narrow measure. Translations into one language, in one period, share the translators’ idiom; such counts say nothing about the Chinese or the Greek, and they settle no real dispute.
**The texts:** the first 8,000 words of Legge’s Tao Teh King, and Long’s Marcus Aurelius without Long’s notes: 14,000 words in the first view, up to all 45,576 in the second. The four other pairs without a known link are the Tao Teh King and Marcus Aurelius, each with Songs of Kabir and with Proverbs. That Matthew and Mark share just 259 runs of six words in our count has nothing to do with Sandmel’s made-up 259. The real count of four-word runs lies above all 200 word-by-word chance texts from 10,000 words on. Shared idiom longer than pairs of words may be the reason; we did not test this.
**The two chapters** are 1 Samuel 31 and 1 Chronicles 10 in one modern translation, which may have made them more alike in English than in Hebrew. For the last view we laid them side by side in the longest common order of words and counted places, as in the model; the first view counts different runs, so its numbers differ a little. The 13% is **our fit** to the runs of four words. Yet 22% of the words of 1 Samuel 31 have no partner. The real changes come in clumps, and the model scatters them, so one rate cannot fit all lengths.
**The word:** Sandmel met it in a French book of about 1830, and notes that Goodrick (1913) seems to give it to Menzel. Neither was checked here. Later answers to Sandmel were not searched.`,
      viz: parallelViz,
    },
  ],
};
