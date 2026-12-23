// Linguistics, chapter 8, part d: 8.10, 8.11, 8.12 and 8.16. Views in ch08d.viz.js, models in ch08d.model.shared.js, data in ch08d.data.shared.js.
import { curveViz, goingViz, storesViz, timeViz } from './ch08d.viz.js';

const LANGLOG = 'https://languagelog.ldc.upenn.edu/myl/labov1986.pdf', THESIS = 'https://languagelog.ldc.upenn.edu/myl/THE_SOCIAL_STRATIFICATION_OF_E.pdf', GUY = 'https://repository.upenn.edu/pwpl/vol24/iss2/7', BECKER = 'https://www.reed.edu/linguistics/becker/BeckerAston_NWAV_2012.pptx.pdf';

export default {
  collection: 'ling', chapter: 8,
  items: [
    {
      num: '8.10', kind: 'Concept', name: 'Grammaticalisation',
      deps: ['ling-3.2'], tags: ['language change', 'grammaticalisation', 'going to', 'corpus'], credit: 'Term from Meillet, 1912 (not read); accounts of “going to” by Hopper & Traugott, 1993 and 2003, and by Garrett, 2012',
      refs: ['Fromkin et al.', 'Garrett 2012, The historical syntax problem, pp. 66–70', 'Hopper & Traugott 2003, Grammaticalization, ch. 5', 'Traugott 2002, handout for Linguistics 203 (from Hopper & Traugott ch. 4)', 'Budts & Petré 2016, Folia Linguistica Historica 37 (abstract)', 'Newmeyer 1998; Campbell 2001; Janda 2001; Danchev & Kytö 1994 (not read; known from Hopper & Traugott and from Garrett)'],
      links: { 'Garrett on going to': 'https://linguistics.berkeley.edu/~garrett/garrett-2012.pdf', 'Traugott’s examples': 'https://web.stanford.edu/class/linguist203/203-2.html', 'one-way change, for and against': 'https://www.flf.vu.lt/dokumentai/_dokumentai/5_hypothesis_of_unidirectionality.pdf', 'from intention to prediction': 'https://repository.uantwerpen.be/docman/irua/fe5ff4/136908.pdf', 'book counts': 'https://books.google.com/ngrams', 'licence of the counts': 'https://storage.googleapis.com/books/ngrams/books/datasetsv3.html' },
      statement: String.raw`**Grammaticalisation** is the change by which a word or phrase with a full meaning comes to do the work of grammar. English *be going to* is a standard example. Taken literally, it needs a journey. As grammar it marks the future, even for things that cannot travel or plan: *It is going to rain*. The sentence is then divided in another way:
$$\begin{aligned}&[\text{be going}]\ [\text{to } V]\\ &\quad\to\ [\text{be going to } V]\end{aligned}$$
The old use stays beside the new one. Only the new one can shrink: *We’re gonna win*, but not *We’re gonna the market*.

Such changes mostly run from content word to grammar word to clitic (a small word that leans on its neighbour) to ending. Whether this is a law, a strong tendency, or only a by-product of other changes is disputed.`,
      idea: String.raw`How can we tell from an old text that *going to* no longer means a journey? Not from the words alone: whoever is going to deliver a letter both travels and plans. Two questions help. Is anyone on the way to somewhere? Can the subject mean to do it? A jacket that *was going to be translated* (Dekker, 1630) does neither, so only the future is left.

Two accounts explain the step. For Hopper and Traugott it began with a journey made for a purpose: whoever goes to do something will do it later. For Garrett it began with another old sense, *turn to an activity*, in phrases such as *he going to warde it* (1593), “getting ready to”. This would explain why the future has the form *be going*, with *-ing*.

A second step followed. Budts and Petré find a shift from intention to prediction in the first half of the eighteenth century.`,
      caption: String.raw`**Sort the sentences:** slide through eighteen sentences and answer the two questions for each. Dots move to the row that your answers give, and the read-out compares your choice with a published reading, or ours. Then press *Sort all*, go back to the first sentence and change its journey to *no*: the first sentence *about to happen* now stands 146 years before the next. **Count them in books:** compare two decades. From the 1800s to the 2010s *going to be* wins. From the 1750s to the 1850s it falls. From the 1980s to the 2010s *going to church* grows faster. Choosing the dates is choosing the story. **Is it a one-way street?** Count or drop the four reversals and see which of the two claims depends on them.`,
      scope: String.raw`**The sentences** were picked by scholars, or by us from Traugott’s list, because they are instructive. They are no fair sample, and the date of the first example is only the date of the first one *found*. Ten readings are by Garrett, Traugott, or Hopper and Traugott; the rest are ours. Garrett says there is no textual evidence that the uses came one after another. The quotations of 1628 and 1632 come from modern-spelling editions.

**The text of 1482** (c. 1483 in Garrett) tells of a soul led to hell. Traugott sees a journey, as people believed in one, but adds that the direction of *going* already recedes and the near future comes forward: a “possible early instance” of the new use. Our sorting has room for only one answer and puts it under the journey. Garrett calls the text an outlier and compares its sense with that of 1611: something was about to happen, and was interrupted. Another early date in the literature, 1567, is a misprint for 1657, as Garrett shows.

**The counts** are ours, from yearly values of the Google Books Ngram Viewer (English, no smoothing, CC BY 3.0), averaged by decade. They count printed strings, not meanings: *going to do* can be a journey. The mix of books changes over time, and *gonna* in books shows when it was printed, not when people first said it. Before 1800 the counts rest on few books. The picture starts in 1750.

**One way?** Newmeyer takes “any example of upgrading as sufficient to refute” the one-way claim, and doubts that grammaticalisation is a process of its own. Hopper and Traugott answer that it is not an absolute principle, and that counterexamples are “sporadic”. They accept Estonian *ep*. They call the English genitive *’s* evidence against the claim on most analyses, while saying that there is little agreement about it. Of *wotte* they say that it appears to be the only exact mirror image cited so far. Words lifted out of grammar, as in *to up the ante*, have in their view almost nothing to do with grammaticalisation.`,
      viz: goingViz,
    },
    {
      num: '8.11', kind: 'Phenomenon', name: 'S-curves of language change',
      deps: ['ling-8.1'], see: ['ode-1.6', 'epi-7.4', 'demo-1.10', 'stat-6.9'], tags: ['language change', 'do-support', 'logistic curve', 'constant rate'], credit: 'Ellegård, 1953 (counts); Kroch, 1989 (constant rate)',
      refs: ['Fromkin et al.', 'Kauhanen & Walkden 2018, Nat. Lang. Linguist. Theory (Table 1 reprints Kroch’s Table 3)', 'Kauhanen 2023, J. Historical Syntax 7', 'Ahern, Newberry, Clark & Plotkin 2016, arXiv:1608.00938', 'Baayen, languageR 1.6 (Ellegård’s counts)', 'Kroch 1989, Lang. Var. Change 1, 199; Ellegård 1953; Warner 2005; Paolillo 2011 (not read; known from Kauhanen)'],
      links: { 'table of the five sentence types': 'https://link.springer.com/article/10.1007/s11049-017-9380-1/tables/1', 'data file with totals': 'https://zenodo.org/records/7734358', 'comparison of models': 'https://historicalsyntax.org/hs/index.php/hs/article/view/148/124', 'drift or selection?': 'https://arxiv.org/pdf/1608.00938', 'counts of plain statements': 'https://cran.r-project.org/src/contrib/languageR_1.6.tar.gz' },
      statement: String.raw`When a new form replaces an old one, its share often starts slowly, speeds up and levels off. A common model for the share $p$ at time $t$ is the **logistic curve**
$$\ln\frac{p}{1-p}=s\,(t-k).$$
Here $k$ is the year in which the forms are level, and $s$ is the speed. The step from 10% to 90% takes $4.39/s$ years.

Between 1400 and 1700, English moved from *I see not* towards *I do not see*. Kroch’s **constant rate hypothesis** says that such a change moves at one speed in every kind of sentence: each has its own $k$, all share $s$. For five kinds of sentence up to 1575, one speed describes the counts no worse than five, though they scatter about the curves more than chance allows. Later the rise stalls, and the logistic curve itself fails.`,
      idea: String.raw`The logistic curve arises if converts are won in proportion to $p(1-p)$, that is, when users of the old form meet users of the new. The log-odds then grow by equal steps, so on that scale the curve is a straight line. One speed for all sentences means parallel lines.

Why should the speeds agree? Kroch’s answer: under the surface only one thing changes, a rule of grammar, and it shows in many places. Equal speeds fit this idea. They do not prove it.

The five best separate slopes lie so close together that four extra numbers gain almost nothing: twice the log-likelihood rises by only 0.48. By chance alone it would rise by about 4. Yet Paolillo warned that a test which finds no difference proves nothing. Kauhanen therefore compared models by their price in extra numbers (AIC), and up to 1575 one speed wins by 7.5.

Nor does an S-shape show that a form was *preferred*. Pure chance in copying, sampled in long periods, can draw the same shape. For *do* in negative statements a test rejected such drift; for questions it did not.`,
      caption: String.raw`**Fit the curves:** the dots are counts, larger for more sentences; the curves are fitted anew at each step. Compare one speed with five, then set the years from 10% to 90% by hand and find where the data object. Watch the misfit of the curves drawn. Now use later periods: the curves flatten and miss. **One speed or five?** Left, the speed of each kind of sentence with its error. Right, which model earns its numbers. Move the end of the data past 1575 and read the misfit too. **A rise that fell:** *I do see it*, as a plain statement, also spread. Choose what a forecaster could know, and compare the forecast with what came.`,
      scope: String.raw`**The data.** Shares and totals for five kinds of sentence come from Kroch’s Table 3, after Ellegård, in Kauhanen’s open file (MIT licence). We turned shares into whole numbers of sentences and put each period at its middle year. The fits are ours; we have not seen Kroch’s printed slopes. In the right-hand picture we add one half to each count, so that a count of zero can be drawn. Our example sentences are modern.

**The test** treats sentences as independent. They come from texts by a limited number of writers, and the counts show it. The misfit (deviance divided by the number of counts to spare) would be about 1 for independent sentences. With one speed it is 2.1 up to 1575 and 8.4 for all periods; five speeds do no better, 2.4 and 8.3. So the logistic curve is only a rough description even before 1575. We widen all ranges by the square root of the misfit. After 1575 the test compares two poor models and says little: once the scatter is allowed for, the clear win of five speeds is gone. If curved lines in log-odds are allowed, Kauhanen finds that one speed with a curve does nearly as well up to 1575, and five curved lines win on the whole series.

**What happened after 1575?** Negative statements with *do* fall from 38.0% to 23.8%. Kroch saw a rebuilding of the grammar. Warner saw effects of style and social setting, with everyday speech perhaps running on smoothly. We know both views through Kauhanen, who says that on either view the later data must be treated apart.

**Plain statements** come from another table, in the R package languageR (GPL), with slightly different periods. We never join the two. Its totals are round numbers and look like estimates. Kauhanen calls this case a failed change and leaves it out. It shows that a good start does not promise a finish: the logistic curve has no way down.

**Drift.** In the study by Ahern and colleagues, drift was rejected for *do* in negative statements (p = 0.01) and commands (p = 0.02), not in affirmative questions (0.23) or negative ones (0.77). The last rest on 513 cases. Not rejecting drift is no proof of it.`,
      viz: curveViz,
    },
    {
      num: '8.12', kind: 'Concept', name: 'Change in progress: Labov’s sociolinguistics',
      deps: ['ling-8.11'], see: ['demo-1.6', 'epi-1.10', 'ling-8.16'], tags: ['sociolinguistics', 'apparent time', 'age and change', 'New York'], credit: 'Labov, 1963 and 1966',
      refs: ['Fromkin et al.', 'Labov 1964 (thesis), The Social Stratification of English in New York City, pp. 319–321', 'Labov 1986 printing, The social stratification of (r) in New York City department stores, pp. 316–323', 'Guy 2018, Penn Work. Pap. Linguist. 24.2, 49', 'Becker & Aston 2012, slides, NWAV 41', 'MIT OpenCourseWare 24.914, lecture 8 (summary of Labov 1963)', 'Blake & Josey 2003, Lang. Soc. 32 (abstract); Josey 2004 (abstract of a thesis)', 'Labov 1963; Fowler 1986 (unpublished); Mather 2012 (not read; known from the works above)'],
      links: { 'store survey': LANGLOG, 'thesis of 1964': THESIS, 'four surveys, 1962 to 2017': GUY, 'interviews, 1962 and 2006': BECKER, 'Martha’s Vineyard, summary': 'https://ocw.mit.edu/courses/24-914-language-variation-and-change-spring-2019/4e4e7466b390d5670b733da6cb2525e4_MIT24_914s19_lec8.pdf', 'the island forty years on': 'https://www.cambridge.org/core/journals/language-in-society/article/ay-diphthong-in-a-marthas-vineyard-community-what-can-we-say-40-years-after-labov/1458F193DBD3E9865E3D9837865C6E16', 'the island, thesis abstract': 'https://listserv.linguistlist.org/pipermail/linguist/2004-February/022895.html' },
      statement: String.raw`Labov asked whether a sound change can be watched while it happens. One way is to compare the ages in a single survey: older people may show how the language was when they grew up. This is change in **apparent time**. Coming back years later shows change in **real time**.

The two can differ. Let the log-odds of the new form rise by $g$ per ten years of birth (each generation learns it more), by $a$ per ten years of youth (the young use it and drop it later), and by $c$ per ten calendar years (everybody changes). Then
$$\begin{aligned}\text{one survey: ages}&\ \ g+a,\\ \text{two surveys: years}&\ \ g+c.\end{aligned}$$
Here years are compared at the same age. The two agree only if $a=c$, for instance if grown people keep their speech.`,
      idea: String.raw`Labov named two conditions for reading ages as time: the difference must not be one that returns in every generation, and older speakers must not be taking up what the young do. The conditions, they wrote, “are rarely fulfilled”.

Following the same people does not break the tie. They change by $c-a$, which is just the second number minus the first. Year of birth, age and year of survey are tied: any two fix the third. Adding a number to $g$ and taking it from both $a$ and $c$ leaves the whole table unchanged. Evidence of another kind must decide: recordings of the same people, or what they say about their lives.

On the island of **Martha’s Vineyard**, Labov heard the vowels of *right* and *house* begin higher in the mouth, most among people of 31 to 45, less among the oldest and the youngest. They linked it to loyalty to the island: of four pupils aged 15, the two who meant to leave scored 0 to 40, the two who meant to stay 90 to 119. Age alone would have misled.`,
      caption: String.raw`**Run a change:** each point of the map is one age in one year. The blue line is the survey of 1962, the orange one your second survey, the green one people born in one year. Start with a change by generations. Then press *Same picture, other cause*: the sliders move, the map does not. Set the first and third sliders to 0 and the second to +0.50: the ages of 1962 look just as before, but nothing ever changes. **Two stores, 1962 to 2017:** move the year and watch the staff of 1962 grow older. Choose what newcomers do, and compare the forecast with later counts. Then switch to Macy’s, where the older staff used more r in 1962.`,
      scope: String.raw`**The model** assumes straight lines in log-odds; its starting level is ours. Real changes need not be so regular.

**The stores.** “r” means r in every word of *fourth floor* that the person said, each time, as Labov counted; not everybody said all four. Ages were guessed by eye, and only nine people at Saks were judged 15 to 30. For all staff together Labov found **no** trend with age in 1962 (24, 20 and 20%); it differs by store. For the forecast we take ages as spread evenly within each group and the mix of ages as constant. That mix, and the constant share of newcomers, are our assumptions. The error band covers only the small numbers of 1962. The error of the share that newcomers would need covers these and, where known, the size of the later survey, but not a wrong assumption. For Saks in 1986 it is so large that the share stays undetermined.

The printed sources do not agree in everything. The age figure for Macy’s gives 32 people with r every time, two other figures 25, so the forecast starts at 27% and not 20%. Guy prints 29% for Saks in 1962, Labov 30%, and Guy dates the survey 1963; it was made in November 1962. Fowler’s survey of 1986 and Mather’s of 2009 are known to us through Guy, who gives no number of people for 1986. The low-price stores were different ones each time, so they are left out.

**What happened.** Labov read the pattern at Macy’s as the lower middle class taking up a new norm later in life. By Guy’s account older staff still led there in 1986, but in 2009 and 2017 the young led in both stores. In 2017 the counts were 78 and 57%. Interviews on the Lower East Side point the same way: mean r in the lower middle class was 21% in 1962 and 84% in 2006, in the upper middle class 34 and 71%. For middle-aged speakers of the lower middle class alone, the same slides give a smaller rise, from 21 (aged 40 and over, careful speech) to 55% (Becker and Aston; samples and methods differ).

**The island.** We could not read Labov’s article of 1963 and give no table of it. The scores are averages on a scale of 0 to 4, times 100, as quoted in the MIT slides, which note that no spread was published. Later studies by Blake and Josey found another pattern, and Josey reports a change away from the raised vowels.

Labov also warned that New Yorkers shift their style so much that adults may change too.`,
      viz: timeViz,
    },
    {
      num: '8.16', kind: 'Paper', name: 'The Social Stratification of English in New York City',
      paper: { authors: 'William Labov', year: 1966, title: 'The Social Stratification of English in New York City', venue: 'Washington, DC: Center for Applied Linguistics, 1966', url: 'https://archive.org/details/socialstratifica0000labo' },
      introduces: ['ling-8.12'],
      deps: ['ling-2.1'], see: ['ling-8.12'], tags: ['sociolinguistics', 'survey', 'New York', 'speech style'], credit: 'William Labov, 1966 (survey of November 1962; thesis 1964)',
      refs: ['Labov 1964 (thesis, basis of the book), pp. 221–242', 'Labov 1986 printing, The social stratification of (r) in New York City department stores, pp. 304–329', 'Guy 2018, Penn Work. Pap. Linguist. 24.2, 49', 'Becker & Aston 2012, slides, NWAV 41', 'The book of 1966 itself was not read; pages are those of the thesis and of the 1986 printing'],
      links: { 'store survey, 1986 printing': LANGLOG, 'thesis of 1964': THESIS, 'four surveys, 1962 to 2017': GUY, 'later surveys': BECKER },
      statement: String.raw`In New York around 1960 one and the same speaker might say *fourth* and *floor* with an r or without. This looked like free variation. Labov showed that it has a pattern.

In November 1962 Labov asked 264 people working in three department stores for something on the fourth floor, pretended not to hear, and often got the answer again. By advertising, prices and working conditions the stores ranked Saks, Macy’s, S. Klein. r was heard every time from **30, 20 and 4%** of the staff, in this order.

In long interviews on the Lower East Side, the average share of r rose with a scale of social class, and in every class group with care:
$$\begin{array}{lccc}\text{classes}&0\text{–}2&3\text{–}5&6\text{–}9\\ \text{casual}&2.5&4&12.5\\ \text{word pairs}&49.5&55&70\end{array}$$`,
      idea: String.raw`Interviews have a flaw: people who know that they are recorded speak with care. Labov wanted to observe how people talk when they are not being observed. In the stores, “language and the use of language never appeared at all” (p. 310). A question with one natural answer offered everybody the same two words and up to four chances for an r; 115 of the 264 people used all four. The whole survey took about 6.5 hours.

The interviews had what the stores lacked: recordings, and facts on work, schooling and income. Two methods with different weaknesses gave the same order, and that is the strength of the study.

The most striking result appears when the middle group is split. In casual speech classes 6 to 8 hardly use r. In word lists and pairs they pass class 9, “from a low of (r)-04 to a high of (r)-78” (thesis, p. 242). Labov’s reading: r was a new norm of good speech, and people who wished to meet it overshot when they paid attention.`,
      caption: String.raw`**Ask in three stores:** choose the word and the answer, and see one dot for each person. The chart shows all four places. Compare two steps in each store: from *fourth* to *floor*, and from the first answer to the repetition. Stop the survey early and draw another order: how many people are needed before the stores part? **Who was asked?** Compare complete answers, like with like, or two parts of one store, and read the chance that luck alone makes such a gap. Some gaps vanish when you change the measure. **Class and style:** slide from casual speech to word pairs. The three printed groups never cross. Split the middle group, and they do.`,
      scope: String.raw`**Counts** are from Table I and the figures of the 1986 printing; the chart is ours. The column for the first *fourth* at Saks adds up to 69 for 68 people; we show it as printed. In the figure Macy’s has 27 and 22% for *fourth*, while the table gives 29 and 21%. Doubtful cases were left out by Labov. Many people did not repeat both words, and the tables do not say who gave which four answers. If the survey is stopped early, we therefore draw each of the four places separately; for Macy’s ground floor Labov did not ask regularly.

**Intervals and chances** are our calculation. They treat the staff as an independent random sample, which they were not: whoever was at hand was asked. Percentages were turned back into whole people. By the share with r every time, Saks and Macy’s are not clearly apart (chance 0.16); Klein is.

**Word or care?** In all stores together the step from *fourth* to *floor* is larger than the step from first answer to repetition: Labov prints 23, 39, 24 and 48% for the four places and concludes that emphasis may matter little beside the position in the word (p. 323). Store by store this is not so. At S. Klein it is the other way round (3 and 4 points against 8 and 10), and at Macy’s asking again adds 17 points to *floor*, about as much as the word itself. The totals also mix the stores unevenly, because Macy’s lost half of its repetitions. The strong effect of style comes from the interviews.

**Weak points named by Labov** (pp. 316–323): one investigator, who knew the aim; no recording; ages guessed. A bias could have turned doubtful cases into r at Saks and into no r at Klein.

**Class** is a scale of the survey from 0 to 9, built from work, schooling and income. It is no judgement of people, and no way of saying *fourth* is better than another. The group numbers are averages without a printed spread; the groups have 14 to 30 people. The values for classes 6–8 and 9 were read by us from Figure 10 (error 1 to 2 points), except 4, 78 and 18, which the text gives. Lists and pairs show how people read single words, not how they talk.

**Ethics.** The staff were not told that they took part. Labov counted this as the strength of the method. The pages we read do not discuss consent, and we leave the question open.

**Later.** r has gained ground in all repeats of the survey at Saks and Macy’s (8.12).`,
      viz: storesViz,
    },
  ],
};
