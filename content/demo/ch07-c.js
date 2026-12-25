// Demography, chapter 7, part c: 7.8 to 7.10. Views in ch07c.viz.js, models in ch07c.model.shared.js, official statistics in ch07c.data.shared.js.
import { ageingViz, easterlinViz, growthViz } from './ch07c.viz.js';

const PHG = (n) => `Preston, Heuveline & Guillot, Demography, ch. ${n} (syllabus guide; not read for this page)`;
const WPP = 'https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/', WS = 'https://population.un.org/wpp/assets/Files/WPP2024_Summary-of-Results.pdf';
const UN = 'United Nations, World Population Prospects 2024, medium variant (data, CC BY 3.0 IGO)', SUMMARY = 'United Nations, World Population Prospects 2024: Summary of Results';

export default {
  collection: 'demo', chapter: 7,
  items: [
    {
      num: '7.8', kind: 'Phenomenon', name: 'Population ageing',
      deps: ['demo-5.2', 'demo-3.7'], see: ['demo-6.4', 'demo-6.5', 'demo-5.3', 'demo-5.10'], tags: ['ageing', 'old-age dependency', 'stable population', 'counterfactual'], credit: 'Ansley Coale, 1956, on fertility as the main cause; the attribution is still debated',
      refs: [PHG(6), UN, SUMMARY + ' (key messages and Box 2.3)', 'De Santis & Salinari 2024, Int. J. Popul. Stud. (abstract and introduction)', 'De Santis & Salinari, N-IUSSP, 25 March 2024 (opening part)', 'Coale 1956; Keyfitz 1975; Preston & Stokes 2012; Lee & Zhou 2017; Murphy 2017 (not read; known from De Santis & Salinari)'],
      links: { 'UN data': WPP, 'UN report': WS, 'the case for survival': 'https://flore.unifi.it/retrieve/4db69ca0-750b-4800-8318-54254608da25/2024%20DeSantis%2cSalinari%20RAS%20IJPS.pdf', 'short version': 'https://niussp.org/?p=9131' },
      statement: String.raw`A population ages when the share of old people, or its median age, rises. Let birth and death rates stay constant and nobody move. In the long run the number of people aged $x$ is then proportional to
$$e^{-rx}\,\ell(x),$$
where $\ell(x)$ is the chance to live to age $x$ and $r$ the yearly growth rate that these births and deaths produce (demo-6.4).
- **Lower fertility** lowers $r$. With $\ell$ unchanged this always makes the population older.
- **Longer life** acts twice. It raises $\ell(x)$, most at high ages: older. But more children live to be parents, so $r$ rises: younger.
The second effect can win. A common measure is the old-age ratio
$$100\times\frac{\text{people aged 65 or over}}{\text{people aged 15 to 64}}.$$`,
      idea: String.raw`**Why fertility always works one way.** Each birth adds a person of age 0. Fewer births take people away at the bottom only, year after year.
**Why longer life can work both ways.** Where many small children die, most of the lives saved are young ones. With six children per woman, going from a life expectancy of 35.5 to 84.6 years moves the median age **down** from 18.8 to 15.5. With 2.1 children the median ends where it began, at 42.0, while the share aged 65 or over rises from 16.1% to 23.9%. With one child it goes from 56.8 up to 65.4.
**What has happened?** The world’s old-age ratio was 8.4 in 1950 and 15.4 in 2023. The UN projection has 25.8 for 2050 and 40.2 for 2100.
**Which cause is the main one?** Following Coale (1956) and Keyfitz (1975), many hold that the fall of fertility is; Lee and Zhou defended this in 2017. Preston and Stokes, Murphy, and De Santis and Salinari stress survival. The last two write: “Higher survival, not low fertility, is the main long-term driver of population ageing”. They compare each population with the one its own life table would keep up for ever, not with its own past. These are two questions, and they can have two answers.`,
      caption: String.raw`**Two causes, one map:** at six children per woman slide life expectancy from left to right. The gold median line sinks: longer life makes this population *younger*. Now lower fertility to 2.1, then to 1, and slide again: at 1 longer life makes it much older. Where a line on the map leans to the left as it climbs, longer life makes the population younger. You can also drag the gold point. Switch the colour to *share aged 65 or over*: above some 60 years its lines lean to the right, so the answer depends on the measure.
**What happened:** the blue line lets all changes through. Set mortality to 0%, then fertility to 0% and mortality to 100%. Bring both to 100% and compare the two rows: the same change adds a different number of points when it is counted first or second. Choose Japan, start in 1950, then in 1990: the leading cause changes. In Nigeria the fall of mortality made the population slightly younger.
**Who counts as old?** Raise the border by 0.8 years every ten years: the world’s ratio of 2023 comes close to that of 1950. By 2100 even this is not enough. Then try other areas.`,
      scope: String.raw`**First view.** Births follow the age pattern of India in 1990, with 105.5 boys for 100 girls. The life tables are mixtures of four UN tables: Nigeria 1950, India 1990, Sweden 2000, Japan 2023. The lines on the map bend where one table takes over from another. Another age pattern of births moves the numbers. The world’s rates are never constant, so the purple path is no history of its age structure.
**Second view.** Our own projection in steps of five years, without migration. Italy’s distance from the UN line is mostly due to that. “50% let through” means half-way between the old rates and the real ones. The parts do not add up, so there is no single “share of the cause”: it depends on starting year and order.
**China.** Part of the change came under policies that limited births, among them the one-child policy. The calculation shows what the rates did, not whether a policy was right.
**Third view.** Working age is 15 up to the border. The UN’s report uses 20 to 64, so its ratios are higher. People are spread evenly inside five-year groups. All values after 2023 are projections.
**A ratio is not a burden.** Many people over 64 work, care for others or live on savings, and many younger ones have no paid work. The UN also describes measures by remaining years of life and by consumption and work. A border that rises with longer life is a convention, not advice about pensions.`,
      viz: ageingViz,
    },
    {
      num: '7.9', kind: 'Hypothesis', name: 'Easterlin’s relative-cohort-size hypothesis',
      deps: ['demo-5.9'], see: ['demo-6.7', 'demo-4.6'], tags: ['cohort size', 'baby boom', 'feedback', 'forecasting'], credit: 'Richard Easterlin, from the 1960s on',
      refs: [PHG(6), 'Hill 2015, Easterlin revisited: relative income and the baby boom, UPF WP 1453 (abstract and introduction)', 'Macunovich 1998, J. Popul. Econ. 11, 53–111 (abstract)', 'Waldorf & Byun 2005, J. Popul. Econ. 18, 15–40 (abstract)', 'Lesthaeghe 2011, The second demographic transition: a conceptual map, Hist. Soc. Res. 36(2), pp. 181–182', UN, 'Easterlin 1966, 1973, 1980; Lee 1974 (not read; known from the sources above)'],
      links: { 'test with census data': 'https://econ-papers.upf.edu/papers/1453.pdf', '76 studies': 'https://ideas.repec.org/a/spr/jopoec/v11y1998i1p53-111.html', '334 estimates': 'https://ideas.repec.org/a/spr/jopoec/v18y2005i1p15-40.html', 'why the forecast was given up': 'https://d-nb.info/1186851953/34', 'UN data': WPP },
      statement: String.raw`**Claim.** People compare the income they can expect with the living standard of their childhood home. If it looks better, they marry earlier and have more children. A small cohort meets less competition for jobs, so it earns relatively more and has **more** children per head; a large cohort has **fewer**.
**Model.** Let $B(t)$ be the births of year $t$ (1 = normal), and $f(a)$ the share of children born at the parents’ age $a$. With an answer $m$ to the size of one’s own cohort,
$$\begin{aligned}B(t)&=\sum_a f(a)\,m(b_a)\,b_a,\\ b_a&=B(t-a).\end{aligned}$$
Near normal size, 1% more people in a cohort means $\beta$% fewer children per head. Then small swings
- return after **one** generation and fade if $\beta<1$,
- return after **two** generations and fade if $\beta$ is a little above 1,
- last only if $\beta$ passes a limit above 2.`,
      idea: String.raw`**Why two generations?** For $\beta=0$ a large cohort simply has many children: an echo, 28 years later in this model. For $\beta>1$ the answer overshoots. A large cohort has fewer children *in all* than a normal one, so the next generation is small, and the one after that is large.
**Why a limit?** Parents of one cohort have their children over many years. That smears each wave. With a spread of 6 years the answer must be stronger than $\beta=2.24$ to make up for it: a cohort 10% larger must have about 19% fewer children per head. With hardly any spread the limit falls to 2.
**The American record.** From 1950 to 1979 children per woman and the ratio of younger to older adults moved in opposite ways: correlation −0.95. The small cohorts came back into the ages of family life around 2000. The second boom did not. After 1979 the correlation is +0.04.
**What reviews say.** Macunovich (1998) went through 76 analyses; of 22 with North American data on persons and 22 on totals, 15 each gave significant support. Waldorf and Byun (2005) looked at 334 estimates of the link with age structure. They found its support undermined, and signs of publication bias, first for and later against the idea. Hill (2015), with census data, finds that relative income explains 12% of the American baby boom.`,
      caption: String.raw`**A wave that feeds itself:** begin with β = 0. The boom comes back every 28 years, lower and wider. Raise β to 0.5: the echo fades faster. At 1 hardly a ripple is left. At 2 the waves are back, but now two generations long, and the gold point lies *below* 1: the boom cohort has fewer children in all. Go to 3: with the answer that levels off the swings stop growing after two crests and settle. Choose *never levels off*: at the same β they grow until the curve stops in year 184, with births below a third of the normal number. Go back to *levels off* and to 2.2, then change the spread of ages: at 2 years the swings last, at 8 they die out.
**United States:** the line has seen the years up to 1979 and fits them well. Follow the red line: for 2007 it promises 4.09 children per woman; 2.10 were counted. Move the last year to 1990: the fit is as good and the promise as wrong. Move it to 2018, and almost nothing is left of the fit.`,
      scope: String.raw`**The model is ours**, a bare form of the idea. Ages at birth follow a normal curve about 27, cut at 15 and 45. A person answers only to the size of the own birth year. “Levels off” is $m=2/(1+B^{2\beta})$: nobody has more than twice the normal number of children. “Never levels off” is $m=B^{-\beta}$. The hypothesis does not name a formula, and the height of a lasting swing comes from it. Neither form gives a lasting swing below the limit. We found no measured $\beta$ for the United States, so the limit cannot be compared with reality here.
**Hidden conditions:** few workers come from abroad, older workers cannot do the jobs of young ones, one main earner, and nothing else that moves fertility. Contraception, women’s work and pay, housing and education are left out.
**The test.** For 2007 the ratio, 0.70, lies outside the range of 1950 to 1979 (0.78 to 1.13), so the line is stretched. For 1990, inside that range, it still gives 2.65 against 2.07. A smooth swing seen once is little evidence: calendar year alone correlates with births at −0.87 over the same 30 years. The ratio stands for relative cohort size, not for income.
**Why it was given up as a forecast.** Lesthaeghe writes that the theory accounts “very nicely” for the boom of the 1960s and the bust of the 1970s. But it promised fertility above replacement once smaller cohorts came of age. By the mid-1980s he and van de Kaa no longer expected that.
**Persons.** An average over a cohort says nothing about any one person’s reasons.`,
      viz: easterlinViz,
    },
    {
      num: '7.10', kind: 'Phenomenon', name: 'World population growth peaked in the 1960s',
      deps: ['demo-7.4', 'demo-1.4'], see: ['demo-1.10', 'demo-5.7', 'macro-4.6'], tags: ['world population', 'growth rate', 'doubling time', 'projection'], credit: 'United Nations estimates; the figures here are those of the 2024 revision',
      refs: [PHG(1), UN, SUMMARY + ' (key messages)', 'Our World in Data, Population (after HYDE 3.3, Gapminder and the UN)', 'US Census Bureau, Historical estimates of world population', 'Kremer 1993, Q. J. Econ. 108, 681–716 (pp. 681–684)', 'Song 2013, on the famine of 1959–61 (abstract)'],
      links: { 'UN data': WPP, 'UN report': WS, 'long series': 'https://ourworldindata.org/grapher/population', 'range of old estimates': 'https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html', 'growth in step with size': 'https://gwern.net/doc/economics/1993-kremer.pdf', 'the famine in China': 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:23495746&format=json&resultType=core' },
      statement: String.raw`Let $P$ be the number of people on Earth and $r$ the yearly growth rate, births minus deaths per person. Then
$$P'=r\,P,$$
and at a constant rate $P$ doubles in $\ln 2/r$ years.
In the UN’s 2024 figures $r$ was highest in **1963**, at 2.28% (30 years to double). In 2023 it was 0.87% (80 years).
**A falling rate is not a falling population.** The yearly additions $A=rP$ change by
$$A'=(r^2+r')\,P.$$
They go on rising as long as $r^2>-r'$, and the total rises as long as $r>0$. If $r$ only falls, the peaks come in a fixed order: rate, additions, total. For the world: 1963, 1990 (93.7 million) and, in the projection, 2084 (10.29 billion).`,
      idea: String.raw`**Why the rate rose and fell.** Deaths fell first and births followed later (demo-7.4). Between 1963 and 2023 life expectancy rose from 53.7 to 73.2 years and children per woman fell from 5.31 to 2.25. While the gap between births and deaths widens, growth speeds up; when it closes, growth slows.
**Why additions peaked so much later.** From 1963 to 1990 the rate fell by about a quarter, but there were two thirds more people. A smaller share of a larger number was still more.
**Why just 1963?** Partly because of a catastrophe. The famine in China of 1959–61, which resulted from the Great Leap Forward, cut births and raised deaths. World growth fell to 1.58% in 1960. Many births made up afterwards then lifted it. Leave China out, and growth is flat: 2.01% to 2.05% in every year from 1958 to 1964. So “in the 1960s” is safer than one year.
**A new thing.** Over most of ten thousand years larger populations grew faster. Kremer (1993) explains this by ideas: more people, more inventions. Growth in step with size would reach infinity on a fixed date. From about 1700 to the 1960s the world was near such a path; since then it has left it.`,
      caption: String.raw`**Three peaks:** the number in each panel is the year of its highest value. Move the year from 1963 to 1990 and on to 2084. The rate falls, with small bumps, yet the total rises. Look at the dip of 1960 and the jump after it, then leave China out: the dip is gone, and the highest rate, 2.05% in 1964, hardly stands out.
**Let the rate fall:** at first the rate of 1963 stays for ever. That would have given 12.56 billion in 2023, not 8.09, and 73 billion in 2100. Now let it fall by 0.235 points every ten years, the real average until 2023. Three peaks appear: 1963, 1995 and 2060. This one straight line comes near the history and stays near the projection until about 2050. After that it falls too fast: 8.0 billion in 2100, where the UN has 10.2. Let it fall by 0.6: the additions now peak at once, but the total still rises for 38 years.
**Twelve thousand years:** the orange law lets growth rise in step with size. Compare the points with it: only those from about 1700 to the 1960s lie near the line. The oldest climb far more slowly than the law asks, and start more than eight times above it; between the years 0 and 1700 they lie at less than half of it. After the 1960s they turn down, away from it. Change the starting year or the strength: the date of infinity moves, but it never fails to come.`,
      scope: String.raw`**What is counted.** Values up to 2023 are UN estimates built from censuses, registers and surveys; those for China around 1960 are reconstructions and uncertain. An older figure, “about 2.1% around 1968”, matches a small second bump here: 2.09% in 1968. New revisions can move the year again. “China” is the UN’s mainland entry, without Hong Kong, Macao and Taiwan.
**After 2023** all is projection. The UN gives a chance of 80% that the total peaks within this century. The dashed lines show only its middle path.
**Without China** growth is births minus deaths plus the small balance of people moving; leaving out another large country would change the curve too.
**The second view** is a straight line for the rate, chosen for its simplicity, not a forecast. Taken past the peak it goes on falling, which nothing requires.
**Before 1950** the points are reconstructions, not counts, joined from different sources at 1800 and 1950. The US Census Bureau lists 425 to 540 million for the year 1500 and 1,550 to 1,762 million for 1900. Each point is a mean over 10 to 1,000 years, so losses such as those of the 14th century do not show.
**The orange law.** We chose its strength, 0.55, by eye: started in 1700, it then stays within 10% of the figures up to 1910; in 1950 it is already a third too high. So this agreement is no test of the law. The points before 1700 do not support growth strictly in step with size: up to 3000 BC the number of people rose about tenfold, the growth rate not even twofold.
**No verdict.** Fast growth does not prove that there are too many people, nor slow growth that there are too few.`,
      viz: growthViz,
    },
  ],
};
