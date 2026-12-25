// Agriculture, chapter 1, part c: 1.8 to 1.10. Views in ch01c.viz.js, models in ch01c.model.shared.js, data in ch01c.data.shared.js.
import { booksViz, fieldViz, yieldViz } from './ch01c.viz.js';

const GUIDE = '(syllabus guide; not read for this page)', FAO = 'https://www.fao.org/faostat/en/#data/QCL';

export default {
  collection: 'agri', chapter: 1,
  items: [
    {
      num: '1.8', kind: 'Paper', name: 'The Experimental Error of Field Trials',
      paper: { authors: 'W. B. Mercer and A. D. Hall', year: 1911, title: 'The Experimental Error of Field Trials', venue: 'The Journal of Agricultural Science 4 (2): 107–132', doi: '10.1017/s002185960000160x' },
      deps: ['stat-13.8', 'causal-2.5', 'geog-8.2'], see: ['geog-8.4'], tags: ['field trials', 'soil variation', 'replication', 'blocking'], credit: 'Mercer & Hall, with an appendix by “Student”, 1911',
      refs: ['Mercer & Hall 1911, with the appendix by “Student” (wheat part and appendix)', 'Wright, R package agridat 1.27, data set mercer.wheat.uniformity (MIT licence)'],
      links: { 'the paper (scan)': 'https://zenodo.org/records/2220822', 'the 500 yields': 'https://raw.githubusercontent.com/kwstat/agridat/main/data/mercer.wheat.uniformity.txt' },
      statement: String.raw`At Rothamsted, England, an acre of wheat that looked uniform was harvested in 1910 as **500 plots**, all treated alike. The grain per plot ran from 2.73 to 5.16 pounds. The standard deviation was 11.6% of the mean. No treatment made these differences. They are the **experimental error**.

If plots were unrelated, the mean of $n$ of them would have the standard deviation
$$s_n=\frac{s_1}{\sqrt n}.$$
Neighbours are alike, so a solid block does worse: 5.1% for 50 plots, not 1.6%. The authors found that bigger plots help slowly beyond about 1/50 acre. **Scattering** helps more: a tenth of an acre had 5.1% in one piece and 2.4% as five separate pieces. They advised five plots of 1/40 acre for each thing compared, spread in a regular way over the land.`,
      idea: String.raw`Let plots have equal variance $s_1^2$, and let $r$ be the average correlation of all pairs in a block of $n$. Then
$$s_n^2=s_1^2\,\frac{1+(n-1)\,r}{n}.$$
With $r=0$ this is the law above. With $r>0$ it never falls below $s_1^2\,r$, however many like plots are joined. In this field the correlation is 0.52 for neighbours north to south and 0.29 west to east.

**Shape counts.** The west of the field bore more than the east. A strip from west to east takes in both, so its errors cancel: 50 plots as two full rows have 2.3%, as a compact block 5.2%.

**Pairs.** In the appendix “Student” compares each plot with its neighbour. What two neighbours share drops out of their difference. For wheat, he found, this needs less than half the land that plots placed at random would need.`,
      caption: String.raw`**Join plots:** the blue frame is one block. Join more rows and watch the blue dot stay above the green law; the orange rings are the printed values. The rings at 10, 20 and 50 plots belong to blocks five columns wide; set the columns to 5 to meet them. Then set the rows back to 1 and join all 25 columns. This strip has 2.9% where the law gives 2.3%, much nearer than the compact block of 5 by 5 with 5.6%. Now shuffle the yields and join five rows of five columns: the block obeys too, because neighbours are no longer alike.

**Five equal varieties:** go back to the yields as harvested. All five are the same wheat, yet one wins. Lay the trial out again a few times. Note the marks “half” and “1 in 20”. With five plots each, any other way of laying them moves both to the left of their place for single rows. For plots chosen by lot, more plots move them further; in the regular pattern and in single rows the marks sometimes jump back.

**Make A win:** begin with the chequer and then give A the west. Tap tiles, or use the slider and the button, to push the lead further. Compare with lots drawn in pairs. Then give A a true lead and see which layouts hide or inflate it. The readout gives the root-mean-square of all false leads: square them, take the mean, then the root.`,
      scope: String.raw`**What is ours.** The paper has no varieties. The five equal varieties, the lots, the strips of five and the two varieties on twenty tiles are our additions, run on its 500 numbers. Its authors advised a *regular* scattering; choosing plots by lot is a principle that R. A. Fisher argued for later. “Student” did propose neighbouring pairs, the smallest kind of block. Our regular pattern has few forms, 100 with five plots of each variety and 50 with ten, so its histogram is lumpy.

**Few blocks, rough figures.** The printed values for 1/25 and 1/10 acre rest on 20 to 25 and on 10 blocks. For the largest shapes here only 2 to 5 blocks remain.

**One field, one year.** “Student” warns in the appendix that there is no absolute error for a plot size; it changes with land, crop and season. The authors add that only repetition over years and soils shows how a variety answers to them.

**A puzzle.** The main text says that yields change from north to south and not from east to west. Its own Table VII and the appendix show the opposite: the west half beats the east half by 8.3%. The two directions seem to have been exchanged in the sentence. Part of the unevenness could be seen: 187 plots with many thistles gave 3.79 pounds on average, the other 313 gave 4.04.

**Data.** Grain weights from the R package agridat (Kevin Wright; MIT licence); the paper is marked CC0 on Zenodo. The whole west column and the south row were checked against the printed table.`,
      viz: fieldViz,
    },
    {
      num: '1.9', kind: 'Phenomenon', name: 'Do yields keep rising in a straight line?',
      deps: ['stat-12.1', 'stat-14.9'], see: ['demo-1.10'], tags: ['crop yields', 'forecasting', 'yield plateau', 'FAOSTAT'], credit: 'Tests of levelling: Lin & Huybers, 2012; lines against a doubling: Ray, Mueller, West & Foley, 2013',
      refs: ['Villalobos & Fereres ch. 35', `Villalobos & Fereres is Principles of Agronomy for Sustainable Agriculture ${GUIDE}`, 'FAO, FAOSTAT Crops and livestock products, updated 31 December 2025', 'Lin & Huybers 2012, Reckoning wheat yield trends, Environmental Research Letters 7, 024016', 'Ray, Mueller, West & Foley 2013, PLOS ONE 8(6), e66428 (abstract and part of the methods)', 'Cassidy, West, Gerber & Foley 2013, Environmental Research Letters 8, 034015 (range of demand forecasts)'],
      links: { FAOSTAT: FAO, 'has wheat levelled? (2012)': 'https://iopscience.iop.org/article/10.1088/1748-9326/7/2/024016/pdf', 'enough to double? (2013)': 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0066428', 'demand forecasts (2013)': 'https://iopscience.iop.org/article/10.1088/1748-9326/8/3/034015/pdf' },
      statement: String.raw`The world’s yield of wheat rose from 1.1 to 3.6 tonnes per hectare between 1961 and 2024. A straight line
$$y(t)=a+b\,t$$
fits well, with $b=40$ kg per hectare more each year. On a line the *percentage* falls: this $b$ was 3.5% of the yield on the line in 1961 and is 1.1% in 2024.

But the line is **not a law for every country**. It is one of three simple shapes:

- a **straight line**: the same number of kilograms each year;
- **constant growth**: the same percentage each year;
- **rise, then level**: a line up to a year $c$, then flat.

Shown only the years to 2009, the line best forecast wheat in India and maize in the USA up to 2024. The level curve did best for wheat in France and Britain, and constant growth for rice in Bangladesh.`,
      idea: String.raw`**Why hide years?** A curve can always be bent to suit the years it has seen. The level curve has one constant more than the line, so it may win by its freedom alone. Hidden years have no such pity.

**The score** in the second task charges for that freedom. With $n$ years and the sum of squared misses $S$ of a curve with $k$ constants, it is
$$n\ln\frac Sn+2k.$$
Plotted is the score of the level curve minus that of the line. Below zero the level curve is ahead.

**A false alarm.** With Indian wheat to 2010 the level curve leads by 22 points, with a stop in 2001. Then yields rose again, from 2.8 to 3.6 t/ha in 2024. In France a stop near 1996 has stood the test for 28 years. In 2010 the two verdicts looked alike.`,
      caption: String.raw`**Forecast hidden years:** drag the gold point, or use its slider, to your own forecast for 2024. Until you move it, it stands at the mean of the last five years seen and is not ranked. Then show the later years. The pale bars give each curve’s miss on the years it saw, the full bars on the hidden ones. Go through the countries; note where the best curve changes.

**Has it stopped?** Switch the later years off, choose India and set today to 2010. Read the verdict, then show the later years. Move today to 2024 and watch the gold score climb back above zero. Do the same with France, from 1999 onwards. The green band shows how uncertain the year of the bend is.

**Enough by 2050?** The blue line continues the years 1989–2008. Set how much more output you want and how the harvested area changes. The growth panel is about yield, output per hectare. It shows why a line can fall behind: its percentage shrinks, while the red growth must not. More land lowers the red line. Ask for only 20% more output with 40% more land, and it falls below zero.`,
      scope: String.raw`**What “level” does not say.** The curve can only rise and then stay. It cannot show a fall or a restart, and it knows no cause. Lin and Huybers tested 50 wheat series to 2010 and found that 27 had levelled at the 80% confidence level, India among them. They name European farm policy that no longer pays for the highest yield, warming, and nearness to a biological limit. How much each counts is open. Averages also move when a crop shifts to better or worse land.

**What the score hides.** Good and bad years come in runs, so the score sounds surer than it is. The band of bends (score within 3.84 of the best) has the same weakness. The search needs ten years before a bend and four after it. One harvest proves little: French wheat gave 5.29 t/ha in 2016, 7.25 in 2017 and 5.97 in 2024.

**World rice** to 2024 favours the level curve, with a bend near 2016. After India in 2010 this is a question, not an answer.

**Doubling?** Ray and colleagues fitted lines to 1989–2008 and projected 67% more maize, 42% more rice and 38% more wheat by 2050. Our simple fit to world averages gives 63, 40 and 39%. That output must double is an assumption about demand; Cassidy and colleagues cite forecasts from 60 to 120% more between 2005 and 2050. The needed growth here assumes that every crop hectare counts alike.

**Data.** FAO, FAOSTAT, CC BY 4.0, 1961–2024, updated 31 December 2025; some values are estimates. Rice is weighed in the husk. “China” is the mainland. The curves and forecasts are ours, not FAO’s.`,
      viz: yieldViz,
    },
    {
      num: '1.10', kind: 'Concept', name: 'Four old farming books give advice',
      deps: ['agri-1.6', 'agri-1.8'], see: ['epi-2.9'], tags: ['history of agriculture', 'coding texts', 'agreement', 'field trials'], credit: 'Columella, 1st century; Jia Sixie, 6th century; Ibn al-ʿAwwām, 12th century; the unknown author of the Krishi-Parashara',
      refs: ['Van Alfen (ed.): history of agriculture', `Van Alfen (ed.) is Encyclopedia of Agriculture and Food Systems ${GUIDE}`, 'Jia Sixie, Qimin yaoshu, book 1 (Chinese text)', 'Columella, Of Husbandry, London 1745, book II (parts)', 'Ibn al-ʿAwwām, Libro de agricultura, tr. J. A. Banqueri, vol. 1, Madrid 1802 (parts)', 'Filāḥa Texts Project, page on Ibn al-ʿAwwām', 'Majumdar & Banerji, Krsi-Parasara, Asiatic Society, Calcutta 1960 (introduction and parts; paraphrased only)'],
      links: { 'Qimin yaoshu, book 1': 'https://zh.wikisource.org/wiki/齊民要術/卷第一', 'Columella (1745)': 'https://archive.org/details/ljuniusmoderatus00colu', 'Ibn al-ʿAwwām (1802)': 'https://wellcomecollection.org/works/guuvfnu5', 'about Ibn al-ʿAwwām': 'https://www.filaha.org/author_ibn_al_awwam.html', 'Krishi-Parashara (1960)': 'https://archive.org/download/Bibliotheca_Indica_Series/KrishiParasara-GirijaPrasannaMajumdarScBanerji1960bis_djvu.txt' },
      statement: String.raw`Four books, from China, Italy, al-Andalus and India, advise on dung, seed, seasons and signs. Each of them mixes kinds of advice that a reader today may want to keep apart.

Two questions must not be confused:

- **What kind of advice is it?** That depends on the rule of sorting. Two careful readers can differ, so a sorting should come with its rule and with a second reader. If two sortings agree on a share $p$ of the cards, and their totals alone would give $p_0$, then
$$\kappa=\frac{p-p_0}{1-p_0}$$
measures the agreement beyond that. It is 1 for full agreement and 0 for no more than the totals give.
- **Does it work?** The kind does not tell. A moon rule can be put to a trial, and a sound-looking rule can fail one.`,
      idea: String.raw`**Comparison.** A rule says “do this and the crop will be better”. Better than what? A trial needs a partner that differs in nothing but the rule. Ibn al-ʿAwwām’s source on flax says that they had tried it themselves; what they compared we are not told.

**Noise.** Two plots differ even if treated alike (lesson 1.8). A gain shows only if it is larger than chance makes. Partners side by side share their soil, so less is left to chance.

**Confounding.** Growing and waning moon come half a month apart. Whoever sows by both sows one plot earlier. If the date matters, the moon gets the credit. Taking turns over the years cancels this.

**Base rate.** If it rains on 70 days in 100, rain follows *any* sign about 70 times in 100. The sign says something only if it comes more often before rain than before dry days.`,
      caption: String.raw`**Sort the advice:** read a card and press the kind you would give it. The next card follows. Use the slider to go back and change your mind.

**Compare two sortings:** first see our two. Rule 1 asks what the advice is *about*; rule 2 asks what *decides* when and how to act. Move the card slider to the cards that lie off the green squares and ask which rule split them. Count timing and ritual as one kind: the agreement rises. Then set your own sorting against each.

**Test a rule:** *Lupins:* with five pairs, lay partners anywhere, then side by side, and read the chance that a gain of 10% stands out. Add pairs; try a gain of 5%. *Flax and the moon:* the true gain is set to zero, yet the trial finds one. Take turns and go through 1, 2 and 3 years. *Ants and frogs:* begin with signs that come as often before dry days, then make them rarer there.`,
      scope: String.raw`**A selection.** We chose three cards from each book, some practical and some about luck or sky. They do not show how much of each a book contains. The kinds and both sortings are ours, not the authors’. These are books by and for people who could read; what most farmers did they do not tell.

**The texts.** All cards are our own short retellings. *Qimin yaoshu*, book 1, by Jia Sixie, governor under the Later Wei; read in Chinese. *Columella*, book II, in the English version of 1745. *Ibn al-ʿAwwām*, in the Spanish of 1802, made from one line of manuscripts; Seville, probably late 12th century. The *Krishi-Parashara* has no sure date: its editors weigh clues that point to different centuries, up to about 1100. Its cards follow verses 109–111, 66 and 123–126 in their translation.

**Whose words?** The books collect. The forbidden days come from an older book, and a note in the Chinese text advises against following them closely. Ibn al-ʿAwwām cites 112 authors; in his prologue, his translator reports, he claims to give nothing as his own that he had not tested often. The test of the refilled hole is reported there from others, and the book adds at once that Ibn Hajjaj did not find it reliable.

**Likeness is not descent.** The Chinese book, too, ploughs in green crops: mung bean first, then small bean and sesame. We cannot tell from these texts who learned from whom, or whether anybody did.

**The trials are models.** The lupin trial uses the wheat field of 1910 and treats a trial as a success if the gain passes what chance alone reaches in one trial of 20, either way. A real one needs two seasons. The loss per day of late sowing, the true gains and the diary are invented settings. Nothing here is advice for a farm.`,
      viz: booksViz,
    },
  ],
};
