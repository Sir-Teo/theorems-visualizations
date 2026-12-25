// Historical method, chapter 1, part b: 1.5, 1.6, 1.7 and 1.12. Views in ch01b.viz.js, models and texts in ch01b.model.shared.js.
import { datesViz, healerViz, strikeViz, supportViz } from './ch01b.viz.js';

const GUIDE = ' (syllabus guide; not read for this page)', TOSH = (n) => `Tosh & Lang, The Pursuit of History, ch. ${n}${GUIDE}`, SEPREF = 'J.-M. Kuukkanen, Philosophy of History and Historiography, Stanford Encyclopedia of Philosophy';
const RIB = (n) => `https://romaninscriptionsofbritain.org/inscriptions/TabVindol${n}`, LS = 'https://www.gutenberg.org/cache/epub/29637/pg29637.txt', SEP = 'https://plato.stanford.edu/entries/history/', WIKI = (p) => `https://en.wikipedia.org/wiki/${p}`, JLL = 'https://www.jameslindlibrary.org/';

export default {
  collection: 'hist', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Concept', name: 'Fact, inference and interpretation',
      deps: ['hist-1.4'], see: ['phil-6.2', 'phil-6.6', 'epi-2.2'], tags: ['evidence', 'inference', 'interpretation'], credit: 'The letter: Claudia Severa, about 100; its editors: Alan Bowman & David Thomas; single facts joined: Langlois & Seignobos, 1898',
      refs: [TOSH(9), `${SEPREF}, sections 2.2, 3.4 and 3.5`, 'Tab. Vindol. 291, 292, 293 and 635, Roman Inscriptions of Britain online: records read whole', 'Langlois & Seignobos 1898, Introduction to the Study of History, tr. G. G. Berry, Book II ch. VII and VIII'],
      links: { 'tablet 291': RIB(291), 'tablet 292': RIB(292), 'tablet 293': RIB(293), 'tablet 635': RIB(635), 'Langlois & Seignobos': LS, 'philosophy of history': SEP },
      statement: String.raw`A sentence about the past can have three kinds of support.
- **Attested:** a source says it.
- **Inferred:** no source says it, but it follows from sources and a rule that can be stated.
- **Judged:** it weighs what something meant or how much it mattered.
These are **kinds of support, not degrees of truth**. A source can lie or err. An inference can be nearly certain. To see what a sentence rests on, take one source away and ask what falls.
Weak clues can also hold each other up. If each of $m$ clues is $k$ times as likely when the sentence is true as when it is not, and the clues are independent, then
$$\text{odds after}=\text{odds before}\times k^{\,m}.$$
Copies of one source count once.`,
      idea: String.raw`About the year 100 Claudia Severa invited Sulpicia Lepidina to a birthday. The thin wooden letter was found in 1985 at Vindolanda, a fort in northern Britain. It gives a day, 11 September, and no year. The years 97 to 105 come from the place in the ground. That the farewell is in Severa’s own hand comes from a change of writing, seen again in other letters. That it is among the earliest known Latin in a woman’s hand needs both, and a survey of everything else.
So sentences form a **network**. Some hang on one thread, others on several, and a sentence can hang on other sentences. Even the words of a source may be inferred. One lost word of this letter was first restored as “you”. Then the editors thought “him” more likely. Tablet 635, with the same greeting in clearer state, brought them back to “you”.
Langlois and Seignobos saw how weak facts help each other: “the facts do not, in the strict sense of the word, prove, but they confirm each other.” Their warning: agreeing papers may all be copies of one.`,
      caption: String.raw`**Label the sentences:** read each of the seven and give it a label. Under it appears what we think it rests on. Compare our label and the reason. Watch for sentence 2, which looks attested in the printed translation, and for sentence 7.
**Take a source away:** switch off “where it lay”. The date falls, and sentence 5 falls with it, though it never touched the ground itself. Put it back. Now switch off tablet 292, then 293, then 635. Sentence 4 holds until the last of them goes, and then it is only weaker. Which single sources bring down sentence 5? There are three.
**Weak clues together:** each clue is only twice as likely if the sentence is true. Five of them reach 97%, above one plain statement trusted at 80%. Now let four of the five repeat the first: 67% is left. Put the strength at 1.0 and add clues as you like.`,
      scope: String.raw`**The network is ours.** The facts and readings come from the editors’ records. Which sentence hangs on which source, and what counts as “weaker”, are our rules. Other tablets and finds also bear on the date and on the two households; they are left out here. The editors themselves are “quite certain” about the hand.
**The formula** needs clues that are independent, and a strength $k$ that is rarely known in history. The numbers in the third view are chosen, not measured. The trust in the plain statement is taken as a finished figure.
**Judged is not arbitrary.** A judgement can be argued for and can lose its support too.
**Disputed:** is there a clean line between fact and interpretation? The Stanford Encyclopedia reports constructivists, for whom concepts such as “the Renaissance” are supplied by historians, and realists, for whom good ones are found in the past. Maurice Mandelbaum (1938) defended objective knowledge by keeping facts apart from values. We take no side; the three labels are a tool.
**“Sister”** was an address between friends too, so the letter does not show that the two were related.`,
      viz: supportViz,
    },
    {
      num: '1.6', kind: 'Concept', name: 'Presentism: today’s eyes on yesterday’s world',
      deps: ['hist-1.5'], see: ['behav-3.15'], tags: ['presentism', 'anachronism', 'medicine'], credit: 'The challenge: Jan Baptist van Helmont, about 1643, printed 1648; the fallacy named: David Hackett Fischer, 1970',
      refs: [TOSH(2), 'J. B. van Helmont, Ortus medicinae (Amsterdam 1648), pp. 526–527, in the translation of I. M. L. Donaldson, James Lind Library (CC BY 4.0)', 'I. M. L. Donaldson 2016, van Helmont’s proposal around 1643, James Lind Library', 'Fischer 1970, Historians’ Fallacies (not read; known from the encyclopedia page on presentism)', `${SEPREF}, section 3.7`],
      links: { 'the challenge': `${JLL}van-helmont-jb-1648/`, 'Donaldson’s article': `${JLL}articles/joan-baptista-van-helmonts-proposal-around-1643-for-a-randomised-comparison-of-using-or-withholding-bloodletting-and-purging-when-treating-fevers/`, presentism: WIKI('Presentism_(historical_analysis)'), 'germ theory': WIKI('Germ_theory_of_disease'), oxygen: WIKI('Oxygen'), 'significance tests': WIKI('Statistical_significance'), 'controlled trials': WIKI('Randomized_controlled_trial'), 'William Harvey': WIKI('William_Harvey') },
      statement: String.raw`**Presentism**, as the word is used here, means reading today’s ideas and standards into the past. When we explain why a person acted, two questions must be kept apart.
- **Why did they do it?** Only ideas that the person could have had can answer. An idea that did not yet exist is ruled out by its date.
- **Was it wise, or right?** Here we may use what we know and value, if we say that the standard is ours.
For the first question the date is **necessary, not sufficient**. That an idea was in print does not show that this person knew it, or acted on it. For that we need a source.`,
      idea: String.raw`Jan Baptist van Helmont, a physician born in Brussels, refused to bleed and purge people with fevers. It is tempting to nod: of course, bleeding takes away oxygen and does nothing against germs. But oxygen got its name in 1777, and van Helmont died in 1644. If we praise van Helmont for our reasons, we have not understood the healer’s own: that the body has no humours to put right, that the usual cures failed, and that a ruler inside the body, the archeus, had to be calmed.
The other side had reasons too. Fever was seen as too much hot blood, and foul matter left inside would bring the fever back worse. **Within that picture bleeding made sense.**
Van Helmont proposed a contest with lots and a count of funerals. It looks like a modern trial. The translator, Donaldson, warns against forcing on the text a distinction “whose existence would not have occurred to its author”. Presentism can praise as easily as it can blame.`,
      caption: String.raw`**Give the reasons:** choose cards that explain why van Helmont did not bleed the sick in 1643. Try D, oxygen: it is crossed out, and the line below shows how far off it lies. Put it back and take C, the circle of the blood: no date error, since it had been in print for 15 years, but no source we read says that van Helmont used it. Press “only the reasons on record”. Then choose the physicians, who bled, and press it again. Now add D and move the year until it is allowed. Go back to 1643 and ask “what do we say today?”: oxygen is welcome now, and hot blood only tells us what people believed.
**Read the challenge:** eight claims a modern reader might make. For each, decide whether the passage says it, leaves it open or does not have it. The words that matter light up after your answer.`,
      scope: String.raw`**Sources.** Van Helmont’s words are in Donaldson’s translation. The physicians’ reasons are those which van Helmont’s book puts into their mouths and which Donaldson finds typical; we did not read the physicians. For any other year on the slider the healer is nobody in particular.
**Dates** are first printings or first namings, from encyclopedia pages, and first ideas have forerunners. Michael Sendivogius described such a gas in 1604. Girolamo Fracastoro proposed a form of contagion by germs in 1546; card F has the later claim of 1658 that living things under the microscope are the cause. “Not thought of yet” means: not in these words. Cards without such a date, like the archeus or the count of deaths, are never ruled out here.
**The contest.** Donaldson argues that it never took place, since van Helmont would have reported a win and could not have survived a loss.
**Judging the past is disputed.** Many historians hold back from it. Steven F. Lawson and others answer that people of the time judged as well: enslaved people resisted, and Quakers and abolitionists objected. In 2022 James Sweet’s essay against presentism drew strong protest and an apology; David A. Bell replied with “Two Cheers for Presentism”. We know these texts only from reports.
**Another meaning:** François Hartog calls presentism a state of society in which the present crowds out past and future.`,
      viz: healerViz,
    },
    {
      num: '1.7', kind: 'Concept', name: 'Sentences nobody could have written at the time',
      deps: ['hist-1.5'], see: ['hist-1.6', 'behav-3.15'], tags: ['narrative sentences', 'hindsight', 'time'], credit: 'Arthur C. Danto, 1962',
      refs: ['Danto 1962, Narrative Sentences, History and Theory 2 (2), 146–179 (not read; quoted by Haddock)', `${SEPREF}, sections 2.2 and 3.1.2`, 'Adrian Haddock, Danto’s Dialectic, Stirling repository, pp. 2–6', 'Encyclopedia pages on the Thirty Years’ War, English and German, the latter for the debate on the name', 'Kepler, De raris mirisque anni 1631 phaenomenis, Leipzig 1629 (not read; known from R. H. van Gent, Utrecht University, Transits of Venus)'],
      links: { 'Danto’s Dialectic': 'https://storre.stir.ac.uk/bitstream/1893/1247/1/Danto%27s%20Dialectic%20-%20Final.pdf', 'philosophy of history': SEP, 'the war': WIKI('Thirty_Years%27_War'), 'the name of the war (German)': 'https://de.wikipedia.org/wiki/Dreißigjähriger_Krieg', 'the window in Prague': WIKI('Defenestrations_of_Prague'), 'Kepler’s pamphlet of 1629': 'https://webspace.science.uu.nl/~gent0113/venus/venus_text17.htm', 'transits of Mercury': WIKI('Transit_of_Mercury'), 'Vilém Slavata': WIKI('Vilém_Slavata_of_Chlum') },
      statement: String.raw`A **narrative sentence** refers to at least two events at different times, but describes only the earlier one. An example of Danto’s: “The Thirty Years’ War began in 1618.” It is about 1618, and it is true only because of what happened up to 1648.
So if the first event happens at time $t_1$ and the later one, not fixed in advance, at $t_2$, then
$$\textbf{no witness of }t_1\textbf{ can know the sentence before }t_2,$$
however well they see. Keep three things apart: that the sentence is **true**, that somebody can **know** it, and that somebody **uses the name**.`,
      idea: String.raw`On 23 May 1618 two governors and their secretary were thrown from a window in Prague. A perfect observer could write down every word and movement. But “today a war of thirty years began” is not among the things to be seen. Its truth hangs on the peace signed on 24 October 1648, 11,112 days later. Danto imagined an ideal chronicler who records everything as it happens. Even that record would lack such sentences, and they are the ones historians write.
Not every sentence with a hindsight ring is of this kind. “The war has now lasted ten years” is a plain count, possible in 1628. “This will be a long war” is a guess and says so. And some later events are **fixed by a law**. Johannes Kepler predicted in print in 1629 that Mercury would cross the Sun, and Pierre Gassendi saw it on 7 November 1631.
The limit is one of time, not of persons. Vilém Slavata, one of the men thrown out, lived until 1652 and could then know what the fall had begun.`,
      caption: String.raw`**Move the date of writing:** it is April 1640 and sentence 4 is chosen. The war is in its 22nd year and nobody can know where the count will stop. Press “go to the next change” until October 1648, when sentence 4 turns green. Press on: the birth of the author of the Principia must wait until 1687. The next press starts again in 1610. Go on and compare sentence 5, green for one year only, with sentence 6, worked out in advance. Then give the news some weeks to travel: an event can have happened while this writer cannot know it yet.
**One day in 1618:** you are in Prague that evening. Put eight sentences into three boxes. “Tomorrow is Ascension Day” and the roses are the hard ones.
**Build a sentence:** choose an event and a later one that describes it. The green part of a life is the time in which that person could know the sentence. Start with the window and the peace. Then change the second event to the Principia: now only Newton is left.`,
      scope: String.raw`**What is not claimed.** The people of 1618 did not lack the name because it is modern. S. H. Steinberg wrote in 1947 and later that no contemporary used it. Konrad Repgen showed from many sources that people counted the years from 1618 and that the name arose about the time of the peace. Johannes Burkhardt adds that it may still join several wars into one, and some historians follow Steinberg to this day. The start in 1618 is disputed too. We know this debate from the German encyclopedia page.
**An objection.** A chronicle that goes on for years holds both events, so many narrative sentences can be drawn from it later. Haddock therefore says that the first form of Danto’s argument misfires. The safe claim is the one above: about a witness, at the time.
**The border is open.** “They are planting roses” looks ahead to flowers. Danto noted that sentences about actions often have this shape, so the class is very wide.
**Dates.** Prague, 1631 and the peace are in the New Style; Newton’s birth is given by the English calendar. Kepler’s forecast stands in a pamphlet with the imprint Leipzig 1629; a second edition came out in Frankfurt in 1630. Where only a month or a year is known we take its last day; a step of the slider is one month. The four lives are chosen by us. The three boxes and our answers are ours.`,
      viz: datesViz,
    },
    {
      num: '1.12', kind: 'Concept', name: 'Fair or neutral? Choosing the facts (contested)',
      deps: ['hist-1.5', 'hist-1.6'], see: ['epi-6.2', 'hist-1.7'], tags: ['selection', 'bias', 'objectivity'], credit: 'The dispute: Carl Becker, 1932; Maurice Mandelbaum, 1938',
      refs: ['Becker 1932, Everyman His Own Historian, American Historical Review 37 (2) (known from a long extract; see the links)', TOSH(9), `${SEPREF}, sections 2.2, 3.4 and 3.5`, 'OpenStax, World History vol. 1, section 1.3', 'Encyclopedia page on Irving v Penguin Books Ltd, quoting paragraphs 13.167–13.168 of the judgment (judgment not read)'],
      links: { 'an extract of Becker': 'https://boston1775.blogspot.com/2025/10/the-history-that-does-work-in-world.html', 'philosophy of history': SEP, 'OpenStax, section 1.3': 'https://openstax.org/books/world-history-volume-1/pages/1-3-causation-and-interpretation-in-history', 'Irving v Penguin Books': WIKI('Irving_v_Penguin_Books_Ltd') },
      statement: String.raw`Nobody can tell everything, so every account **chooses**. From 30 facts one can take six in
$$\binom{30}{6}=593{,}775$$
ways. “Neutral” cannot mean “everything”, nor “from no point of view”. Whether an account can be neutral in some better sense is disputed. Whether it is **fair** can be examined. We propose four checks:
- Every fact told is true.
- The facts told support the conclusion.
- No known fact is hidden that would turn the conclusion round.
- The rule of choice is open to the reader.
A one-sided choice may pass all four, and a well-balanced one may fail.`,
      idea: String.raw`A choice of true facts does not lie by being a choice. The owner of a mill may tell what a strike cost, and a striker why they walked out. Both can be right, because they answer **different questions**. Trouble begins when the conclusion says more than the choice can carry. “Only the strikers broke the agreement” is a claim about the other side too. Whoever knows that the owner also broke it, and keeps silent, misleads with nothing but true words.
Counting sides does not help. Two facts for each party look fair, and the decisive one can still be missing. Nor is the truth halfway between two accounts: if one of them has changed a number, the middle is wrong as well.
Chance gives a yardstick. If ten of the thirty facts help the owner, a blind choice of six takes all six from that group about once in 2,828 times. So a lopsided six shows that somebody **chose**. It does not show that anything told is false.`,
      caption: String.raw`**Tell it in six facts:** choose the six you would tell. Then compare with the owner, a striker and a neighbour, and switch on whom each fact helps. The sorting is ours; you may see some facts otherwise.
**Test a telling:** the owner’s six pass with conclusion 1. Move to conclusion 4, “Only the strikers broke the agreement”: the words stay true, and a check fails. Now choose the striker and conclusion 5: the same fault from the other side. The even teller has two facts for each side and two for neither, and fails as well. Choose the neighbour and tell one fact falsely. That is a fault of another kind. Then test your own six.
**Six by blind choice:** ten facts help one side. See how rare a six from that side alone is. Put the number at 15 and look again. The right plot shows that two blind tellers often share one fact or none.`,
      scope: String.raw`**Invented:** the mill, the town, the strike and all thirty facts. So is the list of what is “known”; in real cases it is never complete, and whether a fact turns a conclusion round can itself be argued. The four checks are our proposal. A fifth is harder to test: to ask the same proof from both sides.
**Who holds what.** Becker wrote that every generation must play on the dead “whatever tricks it finds necessary for its own peace of mind”: each age tells the past anew to meet its needs. Mandelbaum held that objective knowledge is possible, since facts can be kept apart from values. The Stanford Encyclopedia reports a middle ground: even constructivists typically insist that facts constrain what can be written. The OpenStax textbook says that bias cannot be fully removed and can open new questions. We leave this open.
**Not open** is falsification. In Irving v Penguin Books and Lipstadt (High Court, London, April 2000) the judge found that David Irving had “persistently and deliberately misrepresented and manipulated historical evidence”. The matter was the murder of Europe’s Jews, and Richard Evans had checked how Irving used the documents. The case was one of libel. It turned on the treatment of evidence, not on having an opinion, and the judge did not define neutral history.
**The blind teller** is only a yardstick. No one chooses so.`,
      viz: strikeViz,
    },
  ],
};
