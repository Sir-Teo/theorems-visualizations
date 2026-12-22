import { malthusViz, technologyViz, wagesViz, hyperbolaViz, plagueViz, labourViz, marriageViz, richestViz, climateViz, centuriesViz, doomsdayViz } from './ch06.viz.js';

const CLARK = 'https://faculty.econ.ucdavis.edu/faculty/gclark/Farewell%20to%20Alms/';
const BOE = 'Bank of England, A millennium of macroeconomic data for the UK, v3.1';

export default {
  collection: 'bighist', chapter: 6,
  title: 'The Malthusian world',
  summary: String.raw`Before about 1800, technological progress raised the number of people rather than their living standards: higher income raised births or lowered deaths until income fell back. English real wages show the pattern over six centuries, most dramatically after the Black Death, when labour became scarce and wages doubled. World population nonetheless grew faster than exponentially over the long run, a pattern that models of population-driven innovation try to explain.`,
  items: [
    {
      num: '6.1', kind: 'Model', name: 'Malthusian dynamics in pre-industrial economies',
      deps: ['demo-7.1', 'mathbio-1.4'], tags: ['Malthus', 'population', 'income'], credit: 'Malthus, 1798',
      refs: ['Clark ch. 2', 'Clark ch. 7 (production curve and land share)', 'Clark ch. 4 and 5 (English evidence)'], links: { source: CLARK + 'FTA-chapter7-a.pdf' },
      statement: String.raw`Let births per person rise with income $y$ and deaths fall with it, and let income fall as more people share fixed land:
$$b=B+\beta\ln y,\qquad d=D-\delta\ln y,\qquad y=A\,N^{-c}\quad(0<c<1).$$
Then exactly one income keeps population constant,
$$y^*=e^{(D-B)/(\beta+\delta)},$$
and it depends only on the birth and death schedules. From any starting point the logarithmic gap between income and $y^*$ shrinks exponentially at rate $c\,(\beta+\delta)$, with rates counted per person per year. “Subsistence” here means the income at which births equal deaths; it need not be the edge of starvation.`,
      idea: String.raw`Population grows at rate $b-d=(\beta+\delta)\ln(y/y^*)$. Because $\ln y=\ln A-c\ln N$, income changes at $-c$ times that rate. So $x=\ln(y/y^*)$ obeys $x'=-c(\beta+\delta)x$, a pure decay. This is crowding acting on growth as in the logistic model (mathbio 1.4), except that the brake works on $\ln N$ rather than $N$. The adjustment is slow: with land share 0.4 and a combined response of 14 per 1000, half of a disturbance is still there after about 124 years.`,
      caption: String.raw`Start with too few people (below 1) or too many, then move the years forward. The gold bar on the left is natural increase; it closes as income returns to the green line. Now change the land share or the starting population and check that $y^*$ stays put, and that only the birth and death schedules move it.`,
      scope: String.raw`Holds when land is fixed, technology is constant, and births and deaths respond only to average income. The logarithmic schedules and all default rates are illustrative choices, not estimates for England. Decade by decade in England from 1540 to 1800, Clark finds at best a modest link between income and birth rates and none between income and death rates, which he puts down to death schedules that shifted over time.`,
      viz: malthusViz,
    },
    {
      num: '6.2', kind: 'Theorem', name: 'Technology raises population, not income',
      deps: ['bighist-6.1'], tags: ['Malthus', 'technology', 'steady state'],
      refs: ['Clark ch. 2', 'Clark ch. 7'], links: { source: CLARK + 'FTA-chapter7-a.pdf' },
      statement: String.raw`In the model of bighist 6.1, multiply the technology level $A$ by $J>1$ once and for all. Income jumps by the factor $J$, but in the long run

(a) income returns to the same $y^*$;

(b) population settles at $J^{1/c}$ times its old level.

If instead $A$ grows steadily at rate $g$, population grows at rate $g/c$ and income settles at $y^*e^{g/(cs)}$, where $s=\beta+\delta$ is the demographic response. Continuing progress therefore holds income above $y^*$ by a fixed factor, but does not make it grow.`,
      idea: String.raw`The resting income solves births = deaths, an equation in which $A$ does not appear. Once income is back at $y^*$, the production curve $y^*=JA\,N^{-c}$ gives $N\propto J^{1/c}$. With steady progress the log gap obeys $x'=g-csx$, whose resting point is $g/(cs)$. Clark uses the relation $g=c\,g_N$ backwards: with a land share of 0.25 and rough world population estimates, technology before 1750 advanced by less than 0.05% a year.`,
      caption: String.raw`Set the invention’s size and move the year forward. The gold path jumps up to the new curve, then slides along it to the right until income is back at 1. Add steady progress: income now levels off above 1, at the teal line, and stays level while population keeps growing.`,
      scope: String.raw`A theorem about the stated model with fixed land and a stable demographic response. It fails when income growth lowers fertility, when capital or trade replaces land, or when progress is fast: steady growth of 1% a year with $c=0.25$ and $s=14$ per 1000 would need income $e^{2.86}\approx17$ times higher, far outside any range where the schedules are believable.`,
      viz: technologyViz,
    },
    {
      num: '6.3', kind: 'Phenomenon', name: 'English real wages, 1200–1800',
      deps: ['bighist-6.2'], tags: ['real wages', 'England', 'data'],
      refs: ['Clark ch. 3', BOE + ', sheets A2 and A47'], links: { source: CLARK + 'FTA-chapter3-a.pdf', data: 'https://www.bankofengland.co.uk/statistics/research-datasets' },
      statement: String.raw`Divide an English building worker’s day wage by the cost of a basket of consumer goods. Clark’s series shows no lasting gain between 1200 and 1800: the best decades fall between 1400 and 1550, long before industrialisation.

Plotted against population, the decades from the 1240s to the 1590s lie close to one falling curve. For craftsmen its elasticity is about $-0.56$, so 10% more people went with roughly 5% lower real wages. From about 1650 the decades leave that curve: population stayed above its medieval peak, yet wages rose above what the curve predicts instead of falling.`,
      idea: String.raw`With technology fixed, more hands on the same land lower the output of each extra worker, so wages slide down a curve as numbers rise and climb back when numbers fall. The plague supplied the large fall in numbers that lets us see most of the curve. A shift of the whole curve is a change in what a given population could earn. That is what bighist 6.2 calls technology, though here trade, capital and new goods are included in it.`,
      caption: String.raw`Slide the window that chooses the decades to be fitted. Long windows ending by the 1590s give a firmly negative slope; short ones before the plague, when population changed little, can give a positive one, and so does 1600 to 1800. Highlight a decade to compare its wage with the fitted curve, and switch to labourers for a steeper medieval curve.`,
      scope: String.raw`Decade averages, with 1860–69 set to 100. These are day wages: they do not record days worked, women’s work, payments in kind or farm families’ own produce, and other scholars’ wage indices differ. Before parish registers begin in the 1500s, population is itself reconstructed from sparse benchmarks, with annual values interpolated. The fit describes the data; it does not prove what caused them.`,
      viz: wagesViz,
    },
    {
      num: '6.4', kind: 'Model', name: 'Hyperbolic growth of world population',
      deps: ['bighist-6.2', 'demo-1.10'], tags: ['world population', 'hyperbolic growth', 'forecasting'],
      refs: ['Clark ch. 7', 'Kremer 1993, Quarterly Journal of Economics 108: 681–716', 'von Foerster, Mora & Amiot 1960', 'US Census Bureau, Historical Estimates of World Population'], links: { source: 'https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html', data: 'https://ourworldindata.org/grapher/population' },
      statement: String.raw`If a population’s growth rate is proportional to its size, $N'/N=N/C$, then
$$N(t)=\frac{C}{t_0-t},$$
which becomes infinite at a finite date $t_0$. Its doubling time is not constant, as in exponential growth, but half the time remaining until $t_0$.

Estimates of world population over two millennia follow this shape roughly up to the 1960s. Since then the growth rate has fallen, from about 2% a year to under 1%, while population kept rising. That is the opposite of what the model requires.`,
      idea: String.raw`Separate variables: $dN/N^2=dt/C$ gives $1/N=(t_0-t)/C$, so $1/N$ falls in a straight line and reaches zero. One reading of the mechanism, modelled by the economist Michael Kremer in 1993, joins two ideas. In the Malthusian model population tracks technology (bighist 6.2), and if more people have more ideas, technology improves in proportion to $N$. The link breaks when richer families choose fewer children, as happened after the 1960s. Like the logistic fits of demo 1.10, a good fit to the past was a poor guide to the future.`,
      caption: String.raw`Move $t_0$ and shorten the range of estimates used, and see how many singular years look acceptable on the logarithmic axis. On the right the model is the claim “growth rate $=N/C$”. Follow the green points from 1950: they rise briefly, then turn down as population grows.`,
      scope: String.raw`A descriptive fit to totals. Early estimates differ widely: for the year 1 they run from 170 to 400 million. The grey bars show each range, and the fit uses the geometric middle, which is our choice. A finite-time singularity cannot happen to a real population, so the model must fail before $t_0$.`,
      viz: hyperbolaViz,
    },
    {
      num: '6.5', kind: 'Event', name: 'The Black Death as an SIR epidemic',
      deps: ['mathbio-7.1', 'mathbio-7.3'], tags: ['Black Death', 'epidemic', 'network'], credit: 'Black Death in Europe, 1347–1351',
      refs: ['Clark ch. 5', 'Gómez & Verdú 2017, Scientific Reports 7: 43467, Table S4'], links: { source: 'https://www.nature.com/articles/srep43467', wikipedia: 'https://en.wikipedia.org/wiki/Black_Death' },
      statement: String.raw`Plague reached Constantinople in 1347 and the Baltic by 1350, killing perhaps 30 to 50 percent of Europe’s people. As a first model, let each town have susceptible and infectious fractions $S_i,I_i$ and let neighbouring towns seed one another:
$$\dot S_i=-\beta S_i\Bigl(I_i+\sum_j w_{ij}I_j\Bigr),\qquad \dot I_i=-\dot S_i-\gamma I_i .$$
With $R_0=\beta/\gamma>1$, a well-exposed town eventually has a fraction $z$ infected, where $z=1-e^{-R_0z}$. If each infection kills with probability $f$, mortality is $fz$. The links $w_{ij}$ then govern mainly *when* a town is struck, and $R_0$ and $f$ govern *how hard*.`,
      idea: String.raw`Dividing $\dot S$ by the removal rate gives $\ln S_\infty=-R_0z$ inside one town, the final-size relation of mathbio 7.4. Weak links add almost nothing to the total infected but start each epidemic, so the wave moves town by town, with a delay for each local outbreak to grow. The comparison is a sobering one. Default settings match the recorded year in 19 of 32 towns, but answering “1348” everywhere does equally well, and a single $R_0$ cannot reproduce reported death rates that run from 10% in Milan to 75% in Ajaccio.`,
      caption: String.raw`Move the months forward to watch the wave leave the Mediterranean. Then lengthen the sea scale or strengthen contact, and see the arrival dates below bunch together too early. Raising $R_0$ shifts the red mortality line but never spreads it out like the reported figures.`,
      scope: String.raw`An illustration, not a reconstruction. Plague spread through fleas and rodents, and in pneumonic form between people; a person-to-person SIR model leaves that out. The links, distance scales, June 1347 start and all rates are our choices, tuned only roughly. Arrival years and mortality are one published compilation, precise to the year, for a selection of its towns; chroniclers’ death rates are uncertain.`,
      viz: plagueViz,
    },
    {
      num: '6.6', kind: 'Phenomenon', name: 'After the plague: the golden age of labour',
      deps: ['bighist-6.5', 'bighist-6.3'], tags: ['Black Death', 'real wages', 'skill premium'],
      refs: ['Clark ch. 3', 'Clark ch. 5', BOE + ', sheets A2 and A47'], links: { source: CLARK + 'FTA-chapter5-a.pdf', data: 'https://www.bankofengland.co.uk/statistics/research-datasets' },
      statement: String.raw`The reconstruction used here puts England’s population at about 4.8 million in 1348 and 2.6 million in 1351. A building labourer’s real wage did not leap at once: money wages rose by about a quarter by 1350, but so did prices. The gain built up over a century. By about 1450 the labourer’s real wage was roughly **twice** its level of 1340–47, and the craftsman’s about 1.7 times. As numbers recovered in the sixteenth century the gain was lost: averaged over the 1590s, the labourer was back about where he had started and the craftsman was about a sixth below.`,
      idea: String.raw`Fewer workers on the same land each produce more, so the economy moves up the wage curve of bighist 6.3 and slides back when numbers recover. Splitting the change as $\ln(\text{real wage})=\ln(\text{money wage})-\ln(\text{prices})$ shows why the gain came late: at first prices rose almost in step. Repeated outbreaks kept population low, so the shock lasted far longer than one epidemic. The unskilled gained most: the craftsman’s premium over the labourer fell from about 80% just before the plague to about 46% around 1450 (eleven-year averages).`,
      caption: String.raw`Drag the year from 1342 to 1600. The middle panel uses a logarithmic scale, so the green line is the gap between blue and orange; it stays small in the 1350s and widest around 1450. On the left the decades climb the curve and come back down it. Compare the craftsman with the labourer.`,
      scope: String.raw`Clark’s day-wage and price series with the population estimates of Broadberry and colleagues. Money wages were also held down by law after 1349, and payments in kind can hide rises that wage records miss. Annual population values between benchmarks are interpolated, so the exact shape of the fall and recovery is uncertain.`,
      viz: labourViz,
    },
    {
      num: '6.7', kind: 'Concept', name: 'Preventive checks: the European marriage pattern',
      deps: ['bighist-6.1'], tags: ['marriage', 'fertility', 'preventive check'], credit: 'John Hajnal, 1965',
      refs: ['Clark ch. 4, tables 4.1 and 4.2 and figure 4.1'], links: { source: CLARK + 'FTA-chapter4-a.pdf', wikipedia: 'https://en.wikipedia.org/wiki/Western_European_marriage_pattern' },
      statement: String.raw`In north-western Europe before 1790 women typically first married at 24 to 26, and 10 to 25 percent never married, while births outside marriage were few. If a wife of age $a$ bears children at rate $f(a)$, a woman who survives to 45 has on average
$$F=(1-p)\int_M^{45}f(a)\,da$$
births, where $M$ is the age at marriage and $p$ the share never marrying. With English rates, $M=25.2$ and $p=12\%$, this gives about 4.8, roughly half of what universal marriage at 16 would give. In the Malthusian model a lower birth schedule means a **higher** resting income.`,
      idea: String.raw`The area picture does the accounting: late marriage cuts a strip from the bottom of the rectangle, non-marriage cuts one from the side. Because young wives are the most fertile, late marriage removes a larger share of births than of years: at a marriage age of 25.2, 42% of births against 32% of fertile years. In bighist 6.1, $\ln y^*=(D-B)/(\beta+\delta)$, so lowering $B$ raises $y^*$: with fewer births at each income, balance is reached at lower mortality and better living. Malthus called this the preventive check.`,
      caption: String.raw`Raise the marriage age or the share never marrying and watch births fall in the middle panel and resting income move right in the last. Load “China about 1800” with English birth rates inside marriage: the model gives 8.0 births, which is far too many. That mismatch is the point of the scope note.`,
      scope: String.raw`The birth rates are Clark’s English figures for ages 20–44; applying the 20–24 rate at ages 16–19 is our assumption, and early deaths and births outside marriage are ignored. Marriage was not the only check: Clark reports that Chinese women married near 19, but birth rates within marriage were much lower, leaving overall fertility similar to Europe’s. The income panel is illustrative.`,
      viz: marriageViz,
    },
    {
      num: '6.8', kind: 'Hypothesis', name: 'Survival of the richest (contested)',
      deps: ['bighist-6.2'], tags: ['fertility', 'wealth', 'contested'], credit: 'Gregory Clark & Gillian Hamilton, 2006',
      refs: ['Clark ch. 6, table 6.5', 'de la Croix, Schneider & Weisdorf 2018, LSE Economic History Working Paper 276, table D.1'], links: { source: CLARK + 'FTA-chapter6-a.pdf', critique: 'https://www.lse.ac.uk/asset-library/information/wp276.pdf' },
      statement: String.raw`In wills from Suffolk, 1620–38, men who left £1000 or more had about 2.0 adult sons each, and men who left under £10 about 1.0. Clark argues that over centuries the children of the economically successful moved down the social scale and spread habits such as thrift and hard work, helping to prepare the Industrial Revolution.

Two steps are contested. **Did the rich have more descendants?** De la Croix, Schneider and Weisdorf, using parish registers, find that once people who never married or had no children are counted, the *middle* classes (traders and farmers) reproduced most and the upper class least. **Were the traits passed on?** Family size alone cannot show that.`,
      idea: String.raw`Net reproduction is a product of four margins: marrying, not being childless, births, and child survival. Studies that count births only within fertile marriages miss the first two. Wills do include single and childless men, but cover only men who left one, in part of England, and may omit some children. For the second step, suppose carriers of a trait have $w$ times as many children and each child keeps the parent’s type with probability $h$, otherwise taking a type at random from the parents’ population. The share then moves by
$$p'-p=h\,\frac{p(1-p)(w-1)}{1+p(w-1)},$$
which vanishes when $h=0$, however large $w$ is.`,
      caption: String.raw`Switch the count in the middle panel: the upper class drops from the highest group to the lowest. On the right, set how many more children carriers have and how faithfully the trait passes on. Reducing $h$ to zero stops the spread completely.`,
      scope: String.raw`The wills are a selected group: the figure for men with no will was inferred by Clark and is not plotted. In the register study the gap between the middle classes (traders and farmers) and the upper class is statistically supported at the 5% level (one-sided); the others are not. The two studies cover different periods and measures. The trait model is ours, uses invented numbers and says nothing about genes; no trait was measured.`,
      viz: richestViz,
    },
    {
      num: '6.9', kind: 'Hypothesis', name: 'The Little Ice Age and the seventeenth-century crisis',
      deps: ['bighist-6.1'], tags: ['climate', 'revolts', 'correlation'],
      refs: ['Christian', 'Zhang et al. 2011, PNAS 108: 17296–17301 (abstract)', 'Luterbacher et al. 2016, Environmental Research Letters 11: 024001 (data)', 'Wikipedia, List of peasant revolts'], links: { source: 'https://www.pnas.org/doi/10.1073/pnas.1104268108', data: 'https://www.ncei.noaa.gov/access/paleo-search/study/19600', wikipedia: 'https://en.wikipedia.org/wiki/The_General_Crisis' },
      statement: String.raw`The seventeenth century was cold in Europe and full of war, famine and revolt. Zhang and colleagues argue that cooling between 1560 and 1660 was the ultimate cause: poor harvests raised grain prices, and dear food brought unrest and population loss.

A simple test with public data does **not** settle it. Over 1500–1799 the decades with colder European summers did not see more peasant revolts begin on the list used here: the correlation of warmth with revolts is $+0.08$, where the hypothesis needs a negative number. Windows of 120 years, begun every ten years, give anything from $-0.19$ to $+0.40$ depending only on where they start.`,
      idea: String.raw`Cold can shorten the growing season, and in the Malthusian model a worse harvest acts like a fall in technology, lowering income and raising deaths. That makes the mechanism plausible, not proven. Decade series are short and each drifts slowly, so two unrelated ones often line up by chance; choosing the window after seeing the data makes this worse. Sliding one series past the other keeps each one’s own drift and shows how often a match that strong appears when the dates are wrong.`,
      caption: String.raw`The chart opens on 1500–1619; set the length to 300 for the full-period figure, or slide the start: the gold dot runs along the purple curve, which shows every answer you could have reported. Try English price growth, and 20-year bins. A result worth believing would keep its sign across these choices.`,
      scope: String.raw`Association only. The list of revolts is Wikipedia’s, cut to Europe and dated by first year; it is uneven across countries, treats a riot and a war alike and is not a sample. The temperatures are a tree-ring-based reconstruction of June–August with sizeable uncertainty, not shown. Prices are English. The published study used other, finer series and tests, so this panel neither reproduces nor refutes it.`,
      viz: climateViz,
    },
    {
      num: '6.10', kind: 'Paper', name: 'Seven Centuries of the Prices of Consumables',
      paper: { authors: 'E. H. Phelps Brown and Sheila V. Hopkins', year: 1956, title: 'Seven Centuries of the Prices of Consumables, Compared with Builders’ Wage-Rates', venue: 'Economica 23 (92): 296–314', doi: '10.2307/2551457' },
      introduces: ['bighist-6.3'], deps: [], tags: ['price index', 'real wages', 'England'], verify: true,
      refs: ['Clark ch. 3 (later series)', BOE + ', sheets A2 and A47'], links: { data: 'https://www.bankofengland.co.uk/statistics/research-datasets' },
      statement: String.raw`Phelps Brown and Hopkins priced a basket of everyday goods in southern England for nearly every year from 1264 to 1954 and set it beside the day wage of a building craftsman. Taking 1451–75 as 100, the ratio of the two gives a real-wage index:
$$\text{real wage}_t=100\times\frac{W_t/W_0}{P_t/P_0},\qquad \frac{P_t}{P_0}=\sum_i w_i\,\frac{p_{i,t}}{p_{i,0}} .$$
The long chart shows a high plateau in the fifteenth century, a deep fall through the sixteenth, and a sustained rise only in the nineteenth. It became the standard long view of English living standards and the starting point for later series.`,
      idea: String.raw`A single commodity misleads. When grain becomes dear, a household that also buys meat, drink, fuel and cloth is hurt less than one living on bread. A fixed basket with weights $w_i$ averages the price rises in proportion to spending. The same arithmetic shows the index’s weakness: real households switch away from what has become dear and take up new goods, and a fixed basket cannot. Later work, including Clark’s, rebuilt both wages and prices from more records.`,
      caption: String.raw`Pick a period to zoom in, then move the year. Where the orange cost line climbs faster than the blue wage line, the green ratio falls. Population (dashed) runs against it until about 1600, and leaves the top of its panel after about 1810. In the last panel, change the price rises and compare the cost of three different baskets; the readout says what a doubled wage buys on each.`,
      scope: String.raw`**The plotted lines are Clark’s later series, not the paper’s own index**, whose table we could not obtain; they stop in 1869, and only the base period 1451–75 follows the paper. The description of the paper rests on its published citation and general accounts, not on reading its text. The three baskets and their price rises are invented to show the arithmetic.`,
      viz: centuriesViz,
    },
    {
      num: '6.11', kind: 'Paper', name: 'Doomsday: Friday, 13 November, A.D. 2026',
      paper: { authors: 'Heinz von Foerster, Patricia M. Mora and Lawrence W. Amiot', year: 1960, title: 'Doomsday: Friday, 13 November, A.D. 2026', venue: 'Science 132 (3436): 1291–1295', doi: '10.1126/science.132.3436.1291' },
      introduces: ['bighist-6.4'], deps: ['mathbio-1.2'], tags: ['world population', 'extrapolation', 'least squares'],
      refs: ['von Foerster, Mora & Amiot 1960', 'US Census Bureau, Historical Estimates of World Population', 'Our World in Data, population (UN World Population Prospects)'], links: { data: 'https://ourworldindata.org/grapher/population' },
      statement: String.raw`The authors let a population’s growth rate increase with its size, on the argument that people cooperate against nature rather than merely compete: $N'/N=a_0N^{1/k}$. The solution is
$$N(t)=\frac{K}{(t_0-t)^k}.$$
The authors collected 24 estimates of world population from the time of Christ to 1958 and fitted them by least squares, leaving 1958 itself out. This gave $t_0=2026.87\pm5.50$, $k=0.990\pm0.009$ and $K=(1.79\pm0.14)\times10^{11}$. At $t_0$, a Friday in November 2026, the formula is infinite. The date has now passed with about 8 billion people alive.`,
      idea: String.raw`Exponential growth (mathbio 1.2) has a constant growth rate; here the rate is $k/(t_0-t)$, so it rises without limit. Taking logarithms, $\ln N=\ln K-k\ln(t_0-t)$ is a straight line only for the right $t_0$, which is how the paper draws its figure. The formula ran up to about 12% low until the early 1990s, crossed the recorded figures around 1995, then pulled away: about 12% too high for 2000, and 47 billion for 2023. The authors were making a point about a growth law that could not continue. What stopped it was falling birth rates, not, as they joked, being “squeezed to death”.`,
      caption: String.raw`Drag $t_0$ and look for the setting that straightens the points on the left; the button moves to the best one. Hold back the later estimates and the best date shifts by decades, often to before 1960, where the slider stops. The right-hand panel tracks recorded population against the 1960 formula as it breaks away.`,
      scope: String.raw`Our points are **not the authors’ 24**, which the paper plots but does not tabulate. We use the middle of the US Census Bureau’s range of published estimates, which places early populations higher. With them the best $t_0$ is about 1991 and $k$ about 0.70, so the fitted date depends strongly on which early estimates are believed, more than the paper’s quoted error suggests.`,
      viz: doomsdayViz,
    },
  ],
};
