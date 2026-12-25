// Linguistics, chapter 9, part b: 9.4, 9.5, 9.6 and 9.12. Views in ch09b.viz.js, models in ch09b.model.shared.js, data in ch09b.data.shared.js.
import { clockViz, paperViz, ratesViz, sharesViz } from './ch09b.viz.js';

const SANKOFF = 'https://aclanthology.org/C69-4901.pdf', WORDS2DATES = 'https://www.cs.auckland.ac.nz/~davidw/davidw_files/atkinson%202005%20From%20words%20to%20dates%20water%20into%20wine,%20mathemagic%20or%20phylogenetic%20inference.pdf', DATEDIFF = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3049109/', IECOR = 'https://github.com/lexibank/iecor', IECOR_PAPER = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12405575/', LISTS = 'https://raw.githubusercontent.com/concepticon/concepticon-data/master/concepticondata/conceptlists.tsv', GRAY = 'https://ora.ox.ac.uk/objects/uuid:d6aef57c-ce30-40fb-8786-f64c4a70afd1/datastreams/ATTACHMENT01', STAROSTIN = 'https://starlingdb.org/new100/grm.pdf', PAGEL = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3666749/';
const GUIDE = 'Fromkin et al. (syllabus guide; not read for this page)', IE_REF = 'Heggarty, Anderson & Scarborough (eds.), IE-CoR 1.1 (data); Anderson and others 2025, Scientific Data 12, 1541 (parts)';

export default {
  collection: 'ling', chapter: 9,
  items: [
    {
      num: '9.4', kind: 'Method', name: 'Lexicostatistics and the Swadesh list',
      deps: ['ling-9.1'], see: ['ling-8.4', 'bioinf-6.5'], tags: ['historical linguistics', 'cognates', 'word lists', 'trees'], credit: 'Morris Swadesh, lists of 1950, 1952 and 1955',
      refs: [GUIDE, 'Sankoff 1969, Simulation of word-meaning stochastic processes, pp. 1–15', 'Atkinson, Nicholls, Welch & Gray 2005, pp. 193–196', IE_REF, 'Swadesh 1950, 1952, 1955 (not read; lists known from Concepticon)'],
      links: { 'the assumptions, by Sankoff': SANKOFF, 'from words to dates': WORDS2DATES, 'word data (IE-CoR)': IECOR, 'how the data were made': IECOR_PAPER, 'Swadesh’s lists': LISTS, 'English loans': GRAY },
      statement: String.raw`**Lexicostatistics** compares languages by counting words.

(a) Fix a list of basic meanings before looking at any word: *hand*, *two*, *water*, *die*.
(b) Write down the usual word for each meaning in each language.
(c) Decide which words are **cognate**, that is, go back to one word of a common ancestor. Known loans do not count.
(d) For each pair of languages compute
$$c=\frac{\text{meanings with cognate words}}{\text{meanings compared}}$$
(e) Group the languages by $c$.

Swadesh drew up lists of 215 meanings (1950), 200 (1952) and 100 (1955). Step (c) rests on regular sound correspondences, so counting does not replace the comparative method (8.4). A higher $c$ does **not** prove closer kinship, unless all languages lose words at one pace, share no hidden loans, and the difference is larger than the luck of the count.`,
      idea: String.raw`Why basic words? Numbers, parts of the body and simple actions are needed by every community and are borrowed less often. About half of the English vocabulary comes from French and Latin, but only about 5% of the English entries in the list of 200.

Why not trust the eye? *Day* and Spanish *día* look alike and are unrelated; *five* and French *cinq* do not look alike and are cognate. Sound laws decide, not looks.

Why can shares mislead? Two languages may be similar because they share **changes**, or because both **kept** old words. A language that loses words fast looks distant even from its nearest relative. If all branches change at one pace, joining the most similar pair is safe, provided the list is long enough. **Neighbour joining** drops this condition: it estimates a separate length for each branch.

A share is also an estimate. With $n$ independent words its standard error is
$$\sqrt{c(1-c)/n}$$
For $c=0.56$ and $n=170$ this is 0.038, so a difference of a few points means little.`,
      caption: String.raw`**Judge the words:** tap a pair, or use the slider and the buttons, and decide: one origin or two? Try the rule *same first letter* on English and French, then show the specialists’ answer: the rule fails for 13 of 24 pairs. Move on to English and Hindi. **From shares to a tree:** joining the most similar puts German and Dutch with Danish and Swedish, and leaves English outside. Switch to *neighbour joining*: English returns to German and Dutch. Now count the known loans as cognate, and it leaves again. Take other lists, or redraw the list at random, to see which groups are firm. **One fast language:** speed up A until B looks closer to C. With the split at 2.0 the turn comes at exactly 2×.`,
      scope: String.raw`**Assumptions** (after Sankoff): basic, universal meanings exist; each language has one word per meaning at a time; each word runs the same small risk of replacement at any time; words are replaced independently. None holds exactly. The error bars need the last one.

**Data.** Words and cognate sets are from IE-CoR 1.1 (CC BY 4.0), a database of 170 meanings, a third list beside Swadesh’s. Cognacy there is a judgement of specialists and concerns the main root of a word. A loan starts a new cognate set; two languages that took the same loan (*fruit*, *Frucht*) still count as sharing it, also in the shares shown here. Among the word pairs we mark this one as a loan and do not judge your answer to it. *Count known loans* joins each loan to its source where the source is in our eleven languages or is a set found in them. Several usual words in one language count as shared if one of them matches. The languages are written in Latin letters.

**The twenty-four pairs** were picked by us because they are instructive. They are no fair sample, so compare them with the purple bar for the whole list.

**The tree.** That English, German and Dutch form one group (West Germanic) is the classification used in IE-CoR. Neighbour joining needs an outside point; we use Hindi, which is a choice, not a result. The numbers in the tree come from redrawing the list 200 times. They measure the luck of the words, not errors shared by all lists, such as loans that nobody noticed. A group can return often and be wrong: joining the most similar puts German and Dutch with Danish and Swedish in about 9 of 10 redrawn lists.

**Steady and unsteady meanings** are ranked by the number of cognate sets in the 108 modern languages of the database: *two* and *five* have one, *dirty* has 69. This ranking uses the same languages that the tree then compares.

**The fast language** is our model, with invented rates and dates. For A and B that split $\tau$ millennia ago and C at 3, B and C pass A and B when A loses words $6/\tau-1$ times as fast as B. For very long lists equal pace is sufficient for joining the most similar, not necessary: a moderate difference does no harm. In short lists luck can mislead even at equal pace: with the split at 2.5 and 50 words, only about 6 of 10 lists give the true pair. Even neighbour joining cannot restore what was thrown away when a list became one percentage; Atkinson and co-authors name this loss of information first among the objections.`,
      viz: sharesViz,
    },
    {
      num: '9.5', kind: 'Method', name: 'Glottochronology',
      deps: ['ling-9.4', 'pma-8.6', 'popgen-3.9'], see: ['geol-2.6'], tags: ['historical linguistics', 'dating', 'exponential decay', 'clock'], credit: 'Morris Swadesh, from 1950; Robert Lees, 1953',
      refs: [GUIDE, 'Atkinson, Nicholls, Welch & Gray 2005, p. 194', 'Gray, Atkinson & Greenhill 2011, section on glottochronology', 'Sankoff 1969, pp. 1–3 and 9–14', IE_REF, 'Lees 1953 (not read; known from Sankoff)'],
      links: { 'the formula': WORDS2DATES, 'the rate of 81%': DATEDIFF, 'the model and the thirteen pairs': SANKOFF, 'word data (IE-CoR)': IECOR },
      statement: String.raw`**Glottochronology** turns the share $c$ of cognates (9.4) into a date. Suppose that every word of a basic list survives 1,000 years with the same probability $r$, in every language and at every time, independently of the other words.

After $t$ millennia one language keeps the share $r^t$ of the old list. Two languages that separated $t$ millennia ago lose words **independently**, so a word is still common only if both kept it:
$$c=r^t\cdot r^t=r^{2t}$$
Hence
$$t=\frac{\ln c}{2\ln r}$$
with $c$ as a proportion, not in per cent. For the list of 200 meanings about $r=0.81$ is used. The formula also needs that there was no unnoticed borrowing after the split, and that the two never replaced a word in the same way.`,
      idea: String.raw`A constant risk gives exponential decay: whatever is left shrinks by the same factor in each further millennium. At $r=0.81$ half of a list is replaced after about 3,290 years in one language. Two languages lose at both ends, so their common share halves in half that time. This is the 2 in the formula. Forget it, and every date doubles.

The same law describes radioactive atoms (geol-2.6) and, on average, changes in genes (popgen-3.9). The formula is the same; the reasons are not. Atoms of one isotope are alike, while words, languages and centuries differ.

Where does $r$ come from? From languages with a written past. Lees compared thirteen pairs, each an old language and its descendant, on the list of 215 meanings. The step to languages without old texts is an extrapolation.

The error grows with age, because fewer and fewer common words are left to count. At $c=0.60$ and $r=0.81$, 200 words give 1,212 years, with a 95% range from 956 to 1,513.`,
      caption: String.raw`**Two lists drift apart:** move the time slider. Green words are kept by both languages, and only they count. Compare the green points with the law $r^{2t}$, draw other random words, and read what happens to the date without the 2. **From a share to a date:** choose a pair and follow the dashed line to the curve and down to the date. Then change the rate $r$: all nine dates move together, and the orange range does not cover that error. With *your own numbers*, set the share to 0. **Do the dates come out right?** Forty language pairs of the same age are dated. Without loans about 95% of the ranges hold the true age. Now set the unnoticed loans to 10%, so that in each 1,000 years one tenth of the differing words become alike again: dates turn too young, and the promise fails.`,
      scope: String.raw`**What the range covers.** The 95% range (exact, after Clopper and Pearson) covers only the luck of which words were lost. It leaves out the error of $r$, doubtful cognates, and every failure of the assumptions. Lesson 9.6 tests the most important one.

**The rate belongs to the list.** Gray, Atkinson and Greenhill, and Atkinson and co-authors, give 81% for the list of 200. Another list needs another rate. The pairs shown use the 170 meanings of IE-CoR 1.1 (CC BY 4.0), for which no rate is agreed (9.6 measures it in ten languages and finds no common value); the dates show how the formula works and are no results about these languages. For the same reason the page names no “true” date beside them.

**Direct descent.** Between an old text and its own descendant only one line loses words: use $r^t$, without the 2.

**Loans in the third view** are our addition to the model. In each 1,000 years a fixed fraction of the words that differ becomes alike again, because one language takes the other’s word and nobody notices. The average share then cannot fall below a floor, and the age computed from it cannot pass a ceiling, however old the split. Single lists scatter around both. A loan that is recognised is simply not counted and does no such harm. Contact can also work the other way: loans from a third language make two relatives look older.

**No shared word left** gives a smallest age, not a date. The chance that all common words are gone, or drown among chance resemblances, is what limits the method at great depth (9.9).

**Name.** *Lexicostatistics* is the counting; *glottochronology* adds the clock. Atkinson and co-authors wrote in 2005 that most linguists regard it as discredited. The data and the wish to date languages have survived in other methods, which let rates vary (9.7).`,
      viz: clockViz,
    },
    {
      num: '9.6', kind: 'Phenomenon', name: 'Why glottochronology fails: rates vary',
      deps: ['ling-9.5'], see: ['ling-8.9', 'bioinf-6.4', 'popgen-3.9'], tags: ['historical linguistics', 'dating', 'Old Norse', 'rate variation'], credit: 'Knut Bergsland & Hans Vogt, 1962; Robert Lees’s data of 1953, judged by David Sankoff, 1969',
      refs: [GUIDE, 'Gray, Atkinson & Greenhill 2011, section on glottochronology', 'Sankoff 1969, pp. 10–15', 'Starostin, Germanic word lists (cognate numbers counted by us)', 'Pagel, Atkinson, Calude & Meade 2013, introduction and Table 1', IE_REF, 'Bergsland & Vogt 1962; Blust 2000 (not read; known from Gray, Atkinson & Greenhill)'],
      links: { 'Icelandic and Norwegian, as reported': DATEDIFF, 'the first test of the rate': SANKOFF, 'word data (IE-CoR)': IECOR, 'a second Germanic list': STAROSTIN, 'words at their own pace': PAGEL },
      statement: String.raw`Glottochronology needs one rate for all languages, all times and all words. Languages with old texts allow a test. If $k$ of $n$ old words are kept after $T$ millennia, one line has the rate
$$r=\left(\frac{k}{n}\right)^{1/T}$$
For ten such lines on one list of 170 meanings, $r$ runs from **0.67** (Vedic to Hindi) to **0.88** (Old High German to German). The best common value is 0.793, but the misfit is $\chi^2=58$ with 9 degrees of freedom. Below 21.7 it could pass at the 1% level: **one common rate is rejected**.

Bergsland and Vogt showed the consequence in 1962. In about 1,000 years Norwegian, as reported, kept 81% of the Old Norse list and Icelandic over 95%. The same formula makes the Icelandic side look younger than 250 years.`,
      idea: String.raw`Three things vary.

**Languages.** Rates follow history. Of the 54 words that English replaced since Old English, 26 are now known loans; for Icelandic it is 1 of 24. Leave out all meanings now filled by a known loan, and English falls in line with the others. So a good part of its “fast clock” is contact, which the law excludes. Contact is not the whole story: without the loans one rate is still rejected.

**Words.** Under equal risks, about 3 of 160 words should have survived in all ten lines. There are 12: *come, ear, five, fly, four, hand, name, one, star, three, tongue, two*. At the other end 16 words survived in four lines or fewer, where 5 are expected. The fast words are lost early and the slow ones remain, so an old list decays ever more slowly. A single rate, measured on young splits, then makes old splits look **too young**.

**Times.** The risk need not be steady even within one language.

A longer list reduces the luck of counting. It cures none of these.`,
      caption: String.raw`**Ten languages with old texts:** move the rate. Whatever you choose, some known ages fall outside their ranges. Press *Use the best common rate* and read the misfit. Then leave out Hindi, then both Hindi and English: now one rate passes. Take all back in and leave out the loans instead: better, but still rejected. **Two heirs of Old Norse:** slide through the words, or tap the tiles, and see who kept what. On the right, one text gets a different age from each heir and each list. **Every word its own pace:** with equal words the orange line misses both ends of the counts. Press *Find the best value*. On the right, old splits now read too young. Then move the age at which the rate is measured to 5 millennia: now young splits read too old.`,
      scope: String.raw`**The ten lines** are ours, from IE-CoR 1.1 (CC BY 4.0). Ages are those of the texts, as set in the database. For the Vedic text the database gives no single number; we use 3,150 years, and the slider lets you change it. An older text only partly helps: Hindi would fit the rate of the others if the text were about 6,000 years old. Vedic and Old Icelandic are close relatives of the true ancestors, not proven direct ones, and Bokmål grew partly out of written Danish. Several usual words for one meaning make shares slightly high.

**Leaving out languages** after seeing the result is a way to explore, not a test. That eight lines agree with one rate does not prove a common rate: eight lines can miss a moderate difference.

**Lees’s own data** already strained the law. Sankoff reports that his misfit passes the 1% limit, and that doubtful dates bring it down only to 25.9–27.5, where the limit for thirteen pairs is 26.2. Lees gave four reasons for not rejecting. Sankoff judged that the constant rate fails, but defended chance models of word loss, and objected that Bergsland and Vogt had chosen only striking cases.

**Icelandic and Norwegian** depend on the list. Reported from 1962: 95 and 81%. IE-CoR: 86 and 72%. Starostin’s list of 110 items, counted by us: 106 and 98 of 109, only 7 points apart. In all three Icelandic keeps more. That it has a strong written tradition and had less contact is general knowledge, not measured here. In a survey of Malayo-Polynesian languages, Blust found 5 to 50% kept after about 4,000 years, and named contact and large changes in population as causes.

**A fast loss of words** says something about history. It says nothing about the worth or quality of a language.

**Words.** The two-speed mixture is our simplest model: half of the words are slower than average by a chosen percentage, half faster by the same. The best value depends on these ten lines; three of them are Germanic. It uses the common rate 0.793. Pagel and co-authors estimate that most words have a half-life of 2,000 to 4,000 years, and some over 10,000. They connect slow words with frequent use. That is a correlation between words, and it does not explain differences between languages.

**A way out** is to let rates vary and to say how much (9.7). Then a date comes with wider, more honest limits.`,
      viz: ratesViz,
    },
    {
      num: '9.12', kind: 'Paper', name: 'Lexico-statistic Dating of Prehistoric Ethnic Contacts',
      paper: { authors: 'Morris Swadesh', year: 1952, title: 'Lexico-statistic dating of prehistoric ethnic contacts',
               venue: 'Proceedings of the American Philosophical Society 96: 452–463', url: 'https://www.jstor.org/stable/3143802' },
      introduces: ['ling-9.4', 'ling-9.5'], deps: ['ling-8.4', 'geol-2.6'], see: ['ling-9.6'], tags: ['historical linguistics', 'dating', 'word lists', 'history of science'], credit: 'Morris Swadesh, 1952',
      refs: ['Swadesh 1952 (the paper itself was not read; known from the works below)', 'Sankoff 1969, pp. 1–3 and 9–14', 'Atkinson, Nicholls, Welch & Gray 2005, p. 194', 'Gray, Atkinson & Greenhill 2011, section on glottochronology', 'Concepticon, entries Swadesh-1950-215, Swadesh-1952-200 and Swadesh-1955-100', IE_REF],
      links: { 'the method retold by Sankoff': SANKOFF, 'the formula, retold in 2005': WORDS2DATES, 'later judgement': DATEDIFF, 'the list of 200 meanings': LISTS, 'word data (IE-CoR)': IECOR },
      statement: String.raw`Can languages without old texts be dated? Swadesh’s answer, as later authors report it, has two steps. **Measure:** take an old language with known age $T$ and its descendant, and count the share $s$ of basic words that was kept. **Date:** count the share $c$ that two living relatives have in common.
$$s=r^{T},\qquad c=r^{2t}$$
The rate drops out, and the date is the known age times a ratio of logarithms:
$$t=T\,\frac{\ln c}{2\ln s}$$
The paper prints a list of 200 meanings (pp. 456–457). Its subtitle names the first field of use, the languages of native North America. The method stands on one hypothesis: the rate found with the yardstick holds for the pair that is dated.`,
      idea: String.raw`The appeal is easy to see. For most languages of the world there are no old texts. Sankoff tells how the work began: Swadesh compared Old English with Modern English, about 1,000 years apart, took the rate as a constant, and dated the splits among the Salish languages of western North America. Robert Lees, in 1953, repeated the measurement on thirteen pairs and gave the method its statistics.

Look at the formula once more. Another yardstick changes $T/\ln s$, and so it multiplies **all** dates by one factor. The **ratio** of two dates does not depend on it. If the rates are equal everywhere, the order of the splits is safer than the dates.

The law is often compared with radiocarbon (geol-2.6). A carbon sample has billions of atoms, all alike, so counting fixes the age sharply. A list has 200 words. And a second difference weighs more: each language brings a rate of its own.

Gray, Atkinson and Greenhill point out that this clock came a full decade before the molecular clock in biology (popgen-3.9).`,
      caption: String.raw`**Measure, then date:** add words with the slider and watch the date settle as the band narrows. Count the whole list. Then change the yardstick from Old English to Old High German: the same pair moves from about 800 to 2,240 years. **Change the yardstick:** each row holds ten dates for one pair. Move the yardstick: every blue point jumps, but the ratio of the two pairs in the read-out stays. **Words and atoms:** move from 200 units to a billion and see the error shrink. Then let the rate vary: the red curve goes flat, and more counting no longer helps.`,
      scope: String.raw`**What was read.** We could not read the paper of 1952. The formula, the rate of about 81% for the list of 200, the use of Old English and the work on Salish are reported from Sankoff (1969), Atkinson and co-authors (2005) and Gray, Atkinson and Greenhill (2011); the list and its pages from Concepticon. Sankoff ties the first rate and the Salish dates to Swadesh’s article of 1950. Nothing on this page is a quotation from Swadesh. The full title uses an older name for the Inuit and Yupik peoples.

**The examples are ours.** They use 170 meanings of IE-CoR 1.1 (CC BY 4.0), a later list with its own cognate judgements, and ages of texts as set there (Vedic: 3,150 years, our choice). They show the method at work, not dates for these languages. The words are counted in the order of the database.

**The band** combines the errors of both counts by a normal approximation for $\ln t$ and treats them as independent, although both use the same meanings. It is rough for the first ten or twenty words. It leaves out that rates differ, which is the larger error: for English and German the ten yardsticks give 735 to 2,237 years.

**Ratios.** That the ratio of two dates survives is algebra, not evidence. It holds as long as *one* rate serves both pairs, which is the very point in doubt (9.6).

**Words and atoms.** The blue curve is the approximate error for $n$ independent units with a known rate. The red one adds the scatter of rates among the ten lines (35% of the mean, after removing the luck of counting), halved in variance because two languages share the loss. Ten lines from one family are a small and uneven sample.

**Later.** Most historical linguists gave up the dates. The lists remained: Gray and Atkinson worked with cognate judgements for a list of 200 Swadesh meanings, and IE-CoR chose its meanings partly from the lists of 100 and 200.`,
      viz: paperViz,
    },
  ],
};
