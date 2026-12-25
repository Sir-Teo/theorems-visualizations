// Demography, chapter 7: 7.1, 7.2, 7.3 and 7.11. Views in ch07.viz.js, models in ch07a.model.shared.js, small tables in ch07.data.shared.js.
import { boserupViz, checksViz, essayViz, trapViz } from './ch07.viz.js';

const PHG = 'Preston, Heuveline & Guillot, Demography, ch. 1 (syllabus guide; not read for this page)';
const MALT = 'https://www.gutenberg.org/cache/epub/4239/pg4239.txt', MALT2 = 'https://www.econlib.org/library/Malthus/malPlong.html?chapter_num=3', NICO = 'https://e-archivo.uc3m.es/bitstream/handle/10016/420/wh060601.pdf?sequence=1', KOG = 'https://www.ucd.ie/economics/t4media/WP11_10.pdf', UCD = 'https://www.ucd.ie/economics/t4media/WP10_37.pdf', BOE = 'https://www.bankofengland.co.uk/-/media/boe/files/statistics/research-datasets/a-millennium-of-macroeconomic-data-for-the-uk.xlsx', EDR = 'https://api.ourworldindata.org/v1/indicators/1206887.data.json', CAMPOP = 'https://www.campop.geog.cam.ac.uk/blog/2025/07/17/was-malthus-right/', CAMPOP2 = 'https://www.campop.geog.cam.ac.uk/blog/2025/07/31/population-change/';
const BANK = 'Bank of England, A millennium of macroeconomic data for the UK, version 3.1 (sheets A18 and A48)', NICOLINI = 'Nicolini 2006, Was Malthus right? A VAR analysis, Universidad Carlos III WP 06-06', FERN = 'Fernihough 2010, Malthusian dynamics in a diverging Europe, UCD WP10/37 (abstract, introduction and the passage on the half-life)';

export default {
  collection: 'demo', chapter: 7, title: 'Population and development',
  summary: String.raw`In the picture that Malthus drew, more people meant less land for each, and births and deaths answered the harvest. This chapter first takes that picture apart and tests it: the trap in which better methods feed more people but not better, the two checks Malthus named, and Ester Boserup’s reply that density itself changes farming. It then follows the demographic transition, in which deaths fell and births followed, and the disputes about why: money or ideas, needs or values. World population growth was fastest in the 1960s. Today many countries have fewer births than replacement needs, and populations grow older. Each lesson sets a model or a claim against counted data, and says where the evidence stops.`,
  items: [
    {
      num: '7.1', kind: 'Model', name: 'The Malthusian population trap',
      deps: ['demo-1.4', 'micro-7.2'], see: ['macro-4.6', 'macro-4.7'], tags: ['Malthus', 'population', 'income'], credit: 'After Thomas Robert Malthus, 1798; the equations are a modern reading',
      refs: [PHG, NICOLINI, 'Ashraf & Galor, Dynamics and stagnation in the Malthusian epoch, CEPR DP 7057 (abstract only)', FERN, BANK],
      links: { 'the mechanism in words': NICO, 'societies of the years 1 to 1500': 'https://ideas.repec.org/p/cpr/ceprdp/7057.html', 'Northern Italy, 1650–1881': UCD, 'population and wages of England': BOE },
      statement: String.raw`People $N$ work a fixed amount of land $T$ with methods $A$:
$$Y=A\,T^{1-a}N^{a},\qquad 0<a<1.$$
So income per head $y=A\,(T/N)^{1-a}$ falls as $N$ rises. Let the birth rate $b(y)$ not fall with income and the death rate $d(y)$ not rise with it. Suppose the two curves cross once, at $y^*$, with $b<d$ below and $b>d$ above. Nobody moves in or out.
If $A$ stays constant, income returns to $y^*$ from **every** start, and
$$N\to N^*=T\left(\frac{A}{y^*}\right)^{1/(1-a)}.$$
Better methods, once, therefore raise the population for good and income only for a time. The level $y^*$ depends on the two curves alone. It is the income at which births equal deaths, not a bare minimum for life.`,
      idea: String.raw`Income above $y^*$ means more births than deaths. The land is then shared among more people, and income falls. Below $y^*$ the same chain runs backwards. In logarithms,
$$\frac{d\ln y}{dt}=g-(1-a)\,\bigl[b(y)-d(y)\bigr],$$
where $g$ is the growth rate of $A$. If $b-d$ grows by $\eta$ for each unit of $\ln y$, the gap halves in $\ln 2/\bigl((1-a)\eta\bigr)$ years. With $a=\tfrac12$ and $\eta=0.02$ that is 69 years. "For a time" means generations.
The equation also shows the ways out: steady progress $g$, output that land does not limit ($a=1$), or a birth rate that no longer rises with income.
**Is it seen?** Ashraf and Galor compare societies of the years 1 to 1500 and report that better land and earlier farming went with denser population but similar living standards. Fernihough finds the pull in Northern Italy, 1650–1881, but a weak one: half of a shock was left after 112 years.`,
      caption: String.raw`**One event:** begin with better methods, +20%. Press “25 years on” and watch: after 50 years income is 1.12, after 100 it is 1.07. Population ends at 1.44, more than the 20%. Try the epidemic: the survivors have more land each, and the gain fades in the same way. Now compare the two shifted curves. More deaths and fewer births, by 5 per 1,000, lead to the same income 1.28. But the first ends with 36.5 births and deaths per 1,000, the second with 31.5. Set both answers to 0, and nothing pulls income back.
**Break an assumption:** raise progress to 0.20% a year. Income settles at 1.22, not 1. Next set $a$ to 1, and it rises for ever. Put $a$ back to 0.5 and let births fall with income (−3): the steady point now repels.
**England:** press the three periods. The slope is −0.74, then +0.21, then +0.78.`,
      scope: String.raw`**The numbers of the first two views are ours.** Births and deaths start at 34 per 1,000 and are straight lines in $\ln y$; 10% more income stands for 0.1 in $\ln y$. The first view has $a=\tfrac12$. The second lets births exceed deaths by at most 3% a year; that ceiling decides when progress outruns people. Macro-4.6 and macro-4.7 carry the growing economy further.
**Epidemics.** Higher income after an epidemic is a statement about the average harvest of survivors. It is no argument that deaths are good.
**England.** Means of ten years, made by us from the Bank of England’s collection: population after Wrigley and others and the censuses, real wage after Gregory Clark. Clark’s is one of several wage series, and early values are uncertain. A slope is a description, not a test of cause: trade, new land abroad, coal and methods all changed too. The dashed green line only shows what fixed methods with $a=\tfrac12$ would give.
**Reading Italy.** Fernihough calls the result strong support for a Malthusian economy. The slow return is why others may miss it. Incomes for the years 1 to 1500 are very rough estimates.`,
      viz: trapViz,
    },
    {
      num: '7.2', kind: 'Concept', name: 'Preventive and positive checks',
      deps: ['demo-7.1'], see: ['demo-4.9', 'mathbio-1.2'], tags: ['Malthus', 'marriage', 'mortality', 'time series'], credit: 'Thomas Robert Malthus, 1798',
      refs: [PHG, 'Malthus 1798, An Essay on the Principle of Population, ch. 4 and 5; later edition, Book I ch. II', NICOLINI, 'Kelly & Ó Gráda 2011, The preventive check in medieval and pre-industrial England, UCD WP11/10', 'Klemp 2011, Copenhagen DP 11-20 (abstract)', 'Sharp & Weisdorf 2007, Copenhagen DP 07-20 (abstract)', 'Cambridge Group, Population change, 31 July 2025', BANK, 'Our World in Data, crude death rate, England and Wales (after Wrigley & Schofield 1981, not read)'],
      links: { 'the Essay of 1798': MALT, 'the later edition on the checks': MALT2, 'national rates and wages': NICO, '404 parishes': KOG, 'wages and fertility': 'https://www.economics.ku.dk/research/publications/wp/dp_2011/1120.pdf', 'marriages and wheat prices': 'https://www.economics.ku.dk/research/publications/wp/2007/0720.pdf', 'why England grew': CAMPOP2, 'population and wages': BOE, 'death rates': EDR },
      statement: String.raw`Two brakes can hold a population to its means. In modern terms, with income $y$:
- The **preventive check**: when life gets harder, people marry later or not at all, and the birth rate falls, $b'(y)>0$.
- The **positive check**: when life gets harder, more people die, $d'(y)<0$. “Positive” means acting, not good.
Either one alone is enough to bring income back in the model of demo-7.1. If near balance births change by $\beta$ and deaths by $\delta$ for each unit of $\ln y$, the closing of any gap is shared in the fixed ratio
$$\text{births that do not happen}:\text{extra deaths}=\beta:\delta.$$
If births answer only after $L$ years and deaths not at all, the return swings when
$$(1-a)\,\beta L>\frac1e\approx0.368,$$
and small swings do not die out from $(1-a)\,\beta L=\pi/2$ on.`,
      idea: String.raw`Both checks give the same average income path. They differ in who bears it, and that is what mattered to Malthus: the first acts by “a foresight of the difficulties attending the rearing of a family”, the second on an increase already begun. In 1798 every check counted as misery or vice; “moral restraint” came in a later edition.
Children do not lower wages at once, and marriages are not undone. A late answer goes on correcting a gap that has already closed. Hence the swings, which Malthus described too.
**What does England show?** Studies disagree. Nicolini, with national rates, finds the positive check gone in the 17th century and the preventive one before 1740. Kelly and Ó Gráda, with 404 single parishes, find a preventive check on marriages up to 1800 and on births until about 1750. They also cite their own earlier work, in which deaths answered wages more strongly in 1700–1749. Klemp finds a strong effect of farm wages on fertility.`,
      caption: String.raw`**Which brake works?** There are 20% more people than the land feeds at normal income. Move the years on and watch who closes the gap. With answers of 3 and 1 the split is 75 to 25 throughout. Set births to 0: every step is paid in lives. Set deaths to 0 as well, and nothing closes.
**Births answer late:** set births to 8, deaths to 0 and the delay to 0: a smooth return. Now raise the delay. Above 9.2 years it swings, and from 39.3 years the swings last. Set it to 45, where they last. Then raise deaths, which answer at once, to 3: the limit moves to 52.7 years, and at 45 the swings now die out.
**The English record:** the first 100 years give +0.47, the wrong sign for a positive check. Take the trends out and it is −0.27. Start in 1641: positive in both ways. Start in 1751: strongly negative, though by then Nicolini finds no such check. The last chart shows every start. Two rough series do not reveal a check.`,
      scope: String.raw`**The model.** $a=\tfrac12$, normal rates 34 per 1,000, straight lines in $\ln y$. In the second view a rate can move at most 24 per 1,000 from normal; without such a limit lasting swings would grow for ever. The years before the fall count as normal.
**The record.** Means of ten years, made by us; deaths are for England **and Wales**, with two values in each decade before 1861. Yearly answers to a bad harvest cannot be seen in such data. With values for every five years the first century gives +0.11 instead of +0.47: one more sign of how little it can bear. The grey band treats decades as independent. They are not, so true limits are wider. We found no open yearly series of English births or marriages from 1541, so none is drawn.
**In numbers.** For 1541–1640 Nicolini’s wage shock (one standard deviation) lowers deaths over ten years by over 17% of a year’s average; in the next two centuries the effect is about 2% either way. After 1740 a higher wage lowers births in these results.
**A sign is not a proof.** Sharp and Weisdorf find that marriages moved against the wheat price before the 19th century and with it afterwards, because good times raised both.
**Words.** Malthus meant late marriage, not contraception. The Cambridge Group puts 64% of the growth of 1750–1870 down to rising fertility.`,
      viz: checksViz,
    },
    {
      num: '7.3', kind: 'Hypothesis', name: 'Boserup: population pressure drives innovation',
      deps: ['demo-7.1'], see: ['macro-4.7', 'macro-4.6'], tags: ['Boserup', 'agriculture', 'innovation'], credit: 'Ester Boserup, 1965',
      refs: [PHG, 'Boserup 1965, The Conditions of Agricultural Growth: not read; known from Rueter’s reading notes and from the World Bank paper', 'Binswanger-Mkhize & Savastano 2014, Agricultural intensification: the status in six African countries, World Bank WPS 7116', FERN, 'Kremer 1993, Quarterly Journal of Economics 108, 681 (pp. 681–684 and the section on isolated regions)'],
      links: { 'reading notes on the book': 'https://web.pdx.edu/~rueterj/references/references-notes/boserup-1965.html', 'six African countries': 'https://openknowledge.worldbank.org/bitstreams/ccc6b48c-ccb8-51a4-9af6-7c4aa82c897c/download', 'Northern Italy, 1650–1881': UCD, 'more people, more ideas': 'https://gwern.net/doc/economics/1993-kremer.pdf' },
      statement: String.raw`**The hypothesis.** Density is a cause of farming methods, not only a result. When land grows scarce, the rest between crops (the fallow) is shortened, and manure, ploughs, irrigation and rights to land change with it. Output per **hectare** rises. Output per **hour** may fall, since such methods take more work.
**A form that can fail.** Let methods answer density as $A=N^{\varphi}$ on fixed land. Then
$$y=N^{\varphi-(1-a)}.$$
If $\varphi<1-a$, more people still means less for each: Malthus, with a softer slope. If $\varphi=1-a$, income does not depend on density. If $\varphi>1-a$, it rises with density. Need and hunger are not the only two outcomes: people may also move, trade or have fewer children.`,
      idea: String.raw`Why wait for pressure, if the intensive method feeds more? Because it costs more work for each meal. While land is plentiful, a long fallow lets the soil recover for nothing. Only when the land no longer allows it is the extra work worth doing. That is the reasoning of the first view, and it breaks if the new method saves work.
**Evidence.** A World Bank survey says that most African studies found change along Boserup’s lines, and that in a few areas farming only grew more crowded. Its own data from six countries show “several inconsistencies”. For Northern Italy, 1650–1881, Fernihough sees no such effect: “Necessity was not the mother of invention”.
**Another road to the same sign.** In Michael Kremer’s model more people have more ideas, which all can use. The driver is the number of minds, not need. Kremer finds that being forced to invent fits badly with incomes and growth rising together.`,
      caption: String.raw`**Shorten the fallow:** each square is a field. Begin with one person, then raise the number past 6, 15, 40 and 120: every time the old fallow fails and a shorter one takes over. Food per head stays full, food per hour falls. Now choose “forest fallow” with 30 people: only 6 harvests, a fifth of a ration each. Choose “every year” with the same 30: all are fed, but with more work than needed. Then go back to “least work that feeds all” and set the extra work to −10%: the most intensive method wins even for one person, and the hypothesis loses its reason.
**One number decides:** with $\varphi=0.25$ twice the people have 0.84 of the income, and the change fades. Go to 0.50, where it stays, and to 0.75, where it feeds itself. Then try a loss of people at 0.75.
**Need or more minds?** Here ideas *accumulate*. With $\psi=0$ income levels off at 1.105; with 0.5 it runs away after 1,332 years, with 1 after 786.`,
      scope: String.raw`**The village is a toy.** 120 fields; one harvest feeds one person for a year; forest fallow is one crop in 20 years, then one in 8, one in 3, every year, two a year. These numbers and the 25% of extra work for each step are ours, chosen to show the argument, not measured. Soil that is exhausted, bad years and limits on working hours are left out.
**Two different models.** In the second view methods depend on density **now**; the dividing line is $\varphi=1-a$. In the third they **grow** at a rate proportional to $N^{\psi}$, and every $\psi>0$ ends in a runaway, since the model puts no limit on births. A runaway is a fault of the model, not a forecast. In both, natural increase is $0.02\ln y$ a year; the third has $a=\tfrac12$. Nobody measured $\varphi$ or $\psi$ here, so no region is named on these pictures.
**Boserup did not say that pressure makes people rich.** Output per hour may fall.
**A test that is weaker than it looks.** Kremer compares regions cut off from each other by rising seas. There are four or five cases with uncertain populations, and land differed. It is no ranking of peoples.
The World Bank authors say that only data following the same farms through time can test the idea properly.`,
      viz: boserupViz,
    },
    {
      num: '7.11', kind: 'Paper', name: 'An Essay on the Principle of Population',
      paper: { authors: 'Thomas Robert Malthus', year: 1798, title: 'An Essay on the Principle of Population, as It Affects the Future Improvement of Society', venue: 'London: J. Johnson (published anonymously)', url: 'https://www.gutenberg.org/ebooks/4239' },
      introduces: ['demo-7.1', 'demo-7.2', 'macro-4.6'],
      deps: ['mathbio-1.2'], see: ['demo-7.1', 'demo-7.2', 'demo-1.10', 'macro-4.6'], tags: ['Malthus', 'exponential growth', 'history of ideas'], credit: 'Thomas Robert Malthus, 1798',
      refs: ['Malthus 1798, An Essay on the Principle of Population, first edition (ch. 1, 2, 4 and 5 read)', 'Davenport 2025, Was Malthus right?, Cambridge Group blog', 'U.S. census totals as used in demo-1.10', 'FAO 2026, FAOSTAT: Food Balances (2010–) and Food Balances (–2013, old methodology), licence CC BY 4.0; read through Our World in Data, daily supply of calories per person; UN World Population Prospects 2024'],
      links: { 'the first edition': MALT, 'was Malthus right?': CAMPOP, 'food supply per person': 'https://ourworldindata.org/grapher/daily-per-capita-caloric-supply.csv', 'FAO terms of use': 'https://www.fao.org/contact-us/terms/db-terms-of-use/en/', 'world population': 'https://ourworldindata.org/grapher/population' },
      statement: String.raw`Malthus starts from two postulates: food is necessary, and the passion between the sexes will stay as it is. Then come two rows. In steps of 25 years people, **when unchecked**, multiply; food, **at the very best**, adds equal amounts:
$$\begin{array}{lccccc}\text{people}&1&2&4&8&16\\ \text{food}&1&2&3&4&5\end{array}$$
For Britain, with 7 million people, this leaves 77 million without food after a century. So the first row can never be seen for long: some check must always act.
The straight line is not needed. If people unchecked grow at the rate $r$, it is enough that food in the long run grows more slowly than $e^{rt}$. Doubling in 25 years means
$$r=\frac{\ln2}{25}=2.77\%\text{ a year}.$$`,
      idea: String.raw`It is an argument by contradiction. Take the growth that would happen without checks, take the most food one could hope for, and see that they cannot both go on. The rows are therefore not a forecast, and the food row is no measurement. Malthus calls it “certainly far beyond the truth” for this island, a gift to the other side. The doubling in 25 years was taken from the United States.
Nor does the Essay foretell one great crash. More people share the same food; wages fall, food gets dearer, marriages are put off. Cheap labour then brings new land under the plough, food catches up, and the round begins again.
The book appeared without the author’s name, as an attack on William Godwin’s hope that people and society could be made perfect. It grew from about 60,000 to about 290,000 words over six editions.`,
      caption: String.raw`**The two rows:** green squares are people with a ration, red ones people without. The page opens after 100 years: 16 people share 5 rations. Step back to the start, then on again, to see the gap open. Then let food grow by a constant factor. Doubling in 50 years is still too slow. At 25 years the rows agree, and at 20 people never catch up. The speeds decide, not the straight line.
**Switch on the checks:** at first there is none. Raise the preventive check to 4: in year 100 births are at 31 per 1,000, deaths still at 20. Set it back to 0 and the positive check to 4: births stay at 48, deaths rise to 37. The ration is 0.66 both times; the price is not. Now set the preventive check to 8, the positive one to 0 and the delay to 25 years: the ration rises and falls.
**Against counts:** U.S. censuses doubled in 23.3 years on average up to 1860, then in 31.4. Then choose the world.`,
      scope: String.raw`**What the counts can say.** The U.S. row includes immigrants and enslaved people, and the growth took place on land taken from Native nations, whose losses it does not show. World food: supply in kcal, not food eaten; the series joins an older and a newer FAO method. That food outgrew people from 1961 to 2024 says nothing certain about the future, and averages hide hunger.
**“Malthus was right” and “Malthus was wrong”** are both too simple. The Essay describes a brake and names no date for a catastrophe. It did not foresee that births would fall while incomes rose.
**The checks in the second view** use our numbers: births 47.7 and deaths 20 per 1,000 as long as the ration is at least the first one. Below it both answer in proportion to $\ln$ of the ration, and births cannot fall below 0. Units differ between the rows: food is counted in rations of the first population.
**Uses of the book.** Malthus opposed the English poor laws, saying that they encouraged early marriage, yet granted that they had helped to prevent famine. In the 20th century the argument was used for population control, up to China’s one-child policy. The arithmetic alone justifies none of this. Romola Davenport, whose account we follow here, notes that women have no agency in Malthus’s picture. Later editions and Godwin were not read for this page.
Food data: FAO, FAOSTAT Food Balances, CC BY 4.0, joined by Our World in Data (CC BY 4.0). FAO does not endorse this page.`,
      viz: essayViz,
    },
  ],
};
