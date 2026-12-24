// Ecology, chapter 7, part b: 7.4, 7.5, 7.7 and 7.9. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { cycleViz, turnoverViz, litterViz, carbonViz } from './ch07b.viz.js';

const YANAI = 'https://www.esf.edu/srm/yanai/documents/yanai-2013-missing-sink-2013.pdf', JOOS = 'https://acp.copernicus.org/articles/13/2793/2013/', HARMON = 'https://harvardforest1.fas.harvard.edu/publications/pdfs/Harmon_GlobalChangeBio_2009.pdf', ZHANG = 'https://www.cern.ac.cn/manage/ewebeditor/uploadfile/200991110402361.pdf', ZHANG_DB = 'https://ecolab.cals.cornell.edu/download/ZD_Litter%20_database.xls', ADAIR = 'https://doi.org/10.1111/j.1365-2486.2008.01674.x', GCB = 'https://essd.copernicus.org/articles/17/965/2025/', WEAK = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12422194/';
const BEGON = 'Begon ch. 18 (syllabus guide; not read for this page)';

export default {
  collection: 'ecol', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Model', name: 'Box models of nutrient cycling',
      deps: [], see: ['pharm-3.10', 'climate-7.1'], tags: ['nitrogen', 'compartments', 'steady state', 'mass balance'],
      refs: [BEGON, 'Yanai et al. 2013, Environ. Sci. Technol. 47, 11440–11448 (pp. 11440–11445 with Table 1)', 'Bormann, Likens & Melillo 1977 (only the abstract read; numbers from Yanai et al.)'],
      links: { 'Yanai et al., 2013': YANAI },
      statement: String.raw`Put the nitrogen of a place into boxes: soil $S$, plants $P$, animals $A$. **Suppose** each flow is a fixed share per year of the box it *leaves*:
$$\begin{aligned}\dot S&=-uS+dP+wA\\\dot P&=uS-(d+g)P\\\dot A&=gP-wA\end{aligned}$$
Here $u$ is uptake, $d$ litter, $g$ grazing, $w$ dung and death. What leaves one box enters another, so $S+P+A=N$ never changes.
If every box can be reached from every other, there is **one** state of rest for each total $N$:
$$P=\frac{u}{d+g}\,S,\qquad A=\frac gw\,P,$$
and every start leads to it. If nitrogen also enters at a rate $I$ and a share $\ell$ of the soil stock is washed out each year, the end no longer depends on the start: $S=I/\ell$.`,
      idea: String.raw`At rest each box must lose what it gains. Flow out is proportional to the stock, so a box that empties quickly holds little. That gives the ratios. The total fixes the rest.
Conservation alone does **not** give this result. It says that nothing gets lost, not how the flows depend on the stocks. Let uptake need plants as well as soil, $cSP$ in place of $uS$. The plants then draw the soil down to $S=(d+g)/c$ whatever the total is, and extra nitrogen goes into plants and animals. With too little nitrogen the plants die out.
A leak changes the question of time. The closed cycle settles within years. With a leak of a thousandth a year the total needs about a thousand years. So a flow that looks too small to matter decides the stock in the long run.`,
      caption: String.raw`**A closed cycle:** change the start. The coloured lines set out differently and end alike, and the ink line stays flat. Raise uptake from 0.020 to 0.040: plants end at 117 kg, not at twice 62.3. Now choose “needs plants too”. From soil alone nothing happens. Raise the total to 1,500: the rings on the right show where the two other starts end. Start with all in plants: the soil still ends at 1,000. Lower the total to 900 and the plants vanish. The third rule adds a way out without return.
**A small leak:** move the year on to 10,000. All three starts meet at 7,490 kg. Double the leak: the end is halved. Set the leak to 0: no end is left.
**A real forest:** choose a period and follow the books from left to right. What does not add up is the pink bar. It changed from a missing source to a missing sink. Then plan a soil survey: move the gold point out of the grey zone.`,
      scope: String.raw`**The rates are invented** round numbers. Real uptake depends on water, season, microbes and roots, and soil nitrogen is mostly bound in matter that plants cannot use at once. The leak view uses the default rates of the first view. A box that is a dead end, or one that cannot be reached, breaks “every box can be reached from every other”; the dead end then collects everything.
**The forest** is watershed 6 of Hubbard Brook, New Hampshire. The numbers are those printed by Yanai et al.; small sums differ by 0.1 through rounding. Not all are measured. Organic nitrogen in rain before 1997 and in the stream before 1992, dust, woody debris and part of the forest-floor terms are estimates. The change of the forest floor, 1.7 kg a year, has a 95% interval of ± 19.2: it cannot be told from zero.
**Why the books stay open.** The mineral soil holds about 5,900 kg per hectare, with a standard deviation of 2,700. With 60 pits the smallest change that can be detected is about 730 kg. We let this limit fall with the square root of the number of pits, which is our assumption. The authors name two main candidates for the missing nitrogen, storage in the soil and loss as gas, and leave the question open. Earlier, the missing source had been called nitrogen fixation. Later measurements found far too little of it.`,
      viz: cycleViz,
    },
    {
      num: '7.5', kind: 'Concept', name: 'Residence time and turnover',
      deps: ['ecol-7.4'], see: ['climate-7.2', 'climate-7.1', 'pharm-3.10'], tags: ['residence time', 'turnover', 'tracer', 'age distribution'],
      refs: [BEGON, 'Joos et al. 2013, Atmos. Chem. Phys. 13, 2793–2825 (Table 5; the CO₂ pulse)'],
      links: { 'the CO₂ pulse': JOOS },
      statement: String.raw`A box holds the stock $M$ and is in **steady state**: inflow and outflow are both $F$. Its turnover time is
$$\tau=\frac MF .$$
$\tau$ is always the mean time from entry to exit, whatever goes on inside.
If the box is also **well mixed**, every atom has the same chance to leave next. Then the share of a tagged pulse that is still there after $t$ years is
$$e^{-t/\tau},$$
37% after $\tau$ and 5% after $3\tau$. Only then does the washout show $\tau$ as the slope of a straight line on a log scale. The mean age of what is inside is $\tau$ too.
Without mixing, neither statement holds. In a pipe nothing leaves for $\tau$ years, then everything. The mean age inside is $\tau/2$.`,
      idea: String.raw`Why is stock over flow the mean stay? Follow all atoms that enter in one year. Together they spend $F\times(\text{mean stay})$ atom-years inside, and in a steady box this must fill the stock $M$.
That is a statement about a mean. The washout shows the whole distribution. Take a stock of which 7% turns over in 2 years and 93% in 233, as a rough picture of soil matter. Then $\tau$ is 26.8 years, but most of what enters is gone within a few years, and what is inside has a mean age of 218 years. No single number describes both.
If the inflow grows, stock and flows no longer match. Then $M/F_\text{in}$ is too short: the stock still belongs to the smaller inflows of the past. In a mixed box it settles at
$$\frac1{1/\tau+g}$$
for an inflow that grows at the rate $g$.`,
      caption: String.raw`**Follow a dye:** 400 atoms enter together. Press the button that sets the gold line to stock ÷ flow: it fits the mixed tank. Then choose the pipe. The stock and the flow are the same, yet no line comes closer than 50 points in 100. Choose the fast and slow part: most dye leaves at once, a little stays for centuries. Compare the three bars: the first two always agree, the third does not. Now set both shares of the slow part to 50%: the two parts act as one mixed tank.
**When the inflow changes:** the true time stays at 20 years. With 2% growth, stock ÷ inflow drifts to 14.3 years. Set the change to 0 and the two agree again. Set it to −5%: the blue curve climbs without limit, and at year 50 it already shows 3.5 times the truth. The right panel gives the same year for every rate of change.`,
      scope: String.raw`**The tanks are invented.** The dye atoms leave at times drawn at random from the law of the tank, so the purple count scatters by some atoms around it; in the pipe the time is exact. The pulse enters in the same proportions as the inflow. For a dye put straight into the slow part the washout would differ. “Points” are measured from release to $5\tau$.
**Soil is not one box.** It is often described with several pools; our two are the simplest case. A turnover time computed from the total stock of soil carbon and its yearly input therefore says little about how soon new carbon leaves again.
**A warning about CO₂.** The mean stay of a CO₂ molecule in the air, about 4 years, is not the time that extra CO₂ lasts. Molecules are swapped with land and sea, and the excess stays. In the mean of the models compared by Joos et al. 68% of a pulse of 100 Gt C is still in the air after 10 years and 41% after 100. Lesson 7.2 of the climate collection treats this.
Some texts use “residence time” for the age inside, others for the time still to come. In a mixed steady box all of these agree, elsewhere they do not.`,
      viz: turnoverViz,
    },
    {
      num: '7.7', kind: 'Model', name: 'Exponential litter decomposition (Olson)',
      deps: ['ecol-7.4'], see: ['ecol-7.5', 'kin-1.9'], tags: ['litter', 'decomposition', 'exponential decay', 'LIDET'], credit: 'Jerry S. Olson, 1963',
      refs: [BEGON, 'Olson 1963, Ecology 44, 322–331 (not read; known from Harmon et al.)', 'Harmon et al. 2009, Global Change Biology 15, 1320–1338 (read in part)', 'Zhang, Hui, Luo & Zhou 2008, J. Plant Ecology 1, 85–93 (pp. 85–90) and its database', 'Adair et al. 2008, Global Change Biology 14 (abstract)'],
      links: { 'Harmon et al., 2009': HARMON, 'Zhang et al., 2008': ZHANG, 'their database': ZHANG_DB, 'Adair et al., 2008': ADAIR },
      statement: String.raw`Litter falls at a constant rate $L$. **Suppose** that all of it is of one kind and that a constant share $k$ of what lies there is lost per year:
$$\frac{dX}{dt}=L-kX .$$
A single year’s fall then shrinks as $e^{-kt}$. A layer that starts from nothing grows as
$$X(t)=\frac Lk\left(1-e^{-kt}\right)$$
and stops growing at the **steady store** $L/k$. It has 95% of it after $3/k$ years.
So the same litter fall can feed a thin layer or a thick one. A forest with $k=0.0625$ per year ends with 64 times the store of one with $k=4$. Turned round, $k=L/X$ gives the rate from a layer at rest.
Real litter often breaks the first condition: its last part rots more slowly.`,
      idea: String.raw`Look at the bands. Each year adds one of the same thickness, and all of them shrink by the same factor each year. The layer stops growing when all the bands together lose as much as one new band brings. That is a geometric sum, and it gives $L/k$.
The law turns a short experiment into a forecast: weigh litter bags for a year, find $k$, compute the store. This is right only if $k$ stays the same. If 30% of the litter rots ten times more slowly, the first year shows mostly the quick part. The forecast then misses more than half of the store.
In the ten-year LIDET experiment, with 27 sites, nine litters and 234 cases, the single exponential was biologically reasonable in 27–65% of the cases, depending on the test. The long-term rate was on average 75% of the first-year rate. A rate of 75% means a store one third larger.`,
      caption: String.raw`**Build a litter layer:** raise the decay rate to 1, then lower it to 0.1 per year. The same litter fall gives 5 or 50 t/ha. The gold band is the litter of one year; move it and see how it thins. Let the litter stop after year 30 and move the year beyond it: the store does not last.
**Forecast from few years:** one year of bags gives the blue line. Compare it with the later bags and with the store on the right. Use more years. Then set the slow part to 0%: the law is exact and one year is enough.
**27 real sites:** each orange dot is a real site at the end of the experiment. Step through the sites from cold to warm. Neither temperature nor rain puts the dots on a line. On the right, the straight line of the paper falls below zero in the cold.`,
      scope: String.raw`**What the store does not say.** Low $k$ in the cold helps to build thick litter. It does not by itself explain the large carbon stocks of northern *soils*. Litter lasts for years, soil matter for centuries; waterlogging, frost and minerals are usually named as further causes.
**Real sites.** Values are those printed by Harmon et al., Tables 1 and 3: mean mass left at the last sampling, after up to ten years. The last dates differ between sites, so compare roughly. Dry sites do not agree with each other: at 298 mm of rain Jornada had 0.1% of the maple leaves left, at 254 mm Sevilleta had 36%. The straight lines here are our own.
**Decay rates.** The compilation of Zhang et al. holds 293 values from 70 studies, from 0.006 to 4.993 per year. Its authors print $k=0.0376\,T+0.0819$ with $R^2=0.29$ in the text and other coefficients in a table for 163 values. We show classes and a fit of our own for the 210 values with a temperature: $\ln k=-2.12+0.082\,T$, $R^2=0.30$, or 2.3 times faster per 10 °C. The database has no open licence, so only our summary is shipped. Temperature and rain together explain 30% (163 values). C:N ratio and total nutrient content of the litter explain 70%, but on another sample of 68 values.
**Two kinds of litter** is our example, not a fit. Adair et al. used three pools for the LIDET data and account for about 70% of the variation.`,
      viz: litterViz,
    },
    {
      num: '7.9', kind: 'Model', name: 'Global carbon-cycle box model',
      deps: ['ecol-7.4'], see: ['ecol-7.5', 'climate-7.7', 'climate-7.2'], tags: ['carbon cycle', 'airborne fraction', 'land sink', 'buffer factor'],
      refs: [BEGON, 'Friedlingstein et al. 2025, Global Carbon Budget 2024, Earth Syst. Sci. Data 17, 965 (abstract, sections 3.5–3.9)', 'Randerson et al. 2025, The weak land carbon sink hypothesis, Science Advances (abstract and sections on the budget)', 'Joos et al. 2013, Atmos. Chem. Phys. 13, 2793–2825 (Table 5)'],
      links: { 'Global Carbon Budget 2024': GCB, 'weak land sink': WEAK, 'Joos et al., 2013': JOOS },
      statement: String.raw`Five boxes hold carbon: air $A$, surface sea $M$, deep sea, plants $V$ and soil. What people emit is shared out, and nothing is lost:
$$E=\Delta A+\Delta\text{sea}+\Delta\text{land}.$$
Three assumptions decide the shares.
(a) **Plants grow faster** with more CO₂, $n=n_0\left(1+\beta\ln\frac A{A_0}\right)$, while decay follows the grown *stock*.
(b) **Sea water resists**: its carbon rises only about a tenth as much, in per cent, as the CO₂ in the air (buffer factor 10).
(c) **Mixing** into the deep sea is slow.
Then the share that stays in the air is **no constant of nature**. It mirrors the history of emissions. In a linear system it settles at a fixed value while they grow at a steady rate. This model is not quite linear: at 2% growth each year’s share stays within 43–47% from about year 50 to 174. It shifts when the growth stops.`,
      idea: String.raw`The land takes up carbon only while growth is ahead of decay. When growth jumps, decay does not follow at once: it depends on the stock of wood and soil, which must first build up. The gap between the two *is* the sink. As the stock catches up, the gap closes, though the plants go on growing faster. So the sink lives on *rising* growth.
The sea lags as well, for two reasons. Its surface is soon nearly full, because chemistry lets in little carbon for a given rise in the air. And the deep sea can take over only as fast as water sinks.
Lags of this kind give a steady share only if the driver grows in a steady way. Under steady exponential growth in a linear system every box grows in step, and the ratios stay fixed. Change the growth, and the shares change.`,
      caption: String.raw`**Draw the emissions:** the page opens with 2% growth throughout. The orange share of each year holds near 44% for a century and then climbs past 50%, because plant growth rises only with the logarithm of CO₂. Let emissions stay constant after year 174: the orange share sinks to a third by year 224 and goes on falling. Then let them fall to zero at once: the air loses carbon, and at year 224 the land gives carbon back. Move the year to 174 and set the buffer factor to 1: only 23% stays in the air. Set it back to 10 and the plant response to 0: 66%.
**Why the land takes up:** growth jumps by 20%, and the blue-green gap is the sink. It fades. Let the rise take 100 years: the sink lasts as long as the rise and then goes. Let the death rate rise by 20% as well: the plants end where they began, and only the soil gains.
**Close the real budget:** move the gold point onto the green line. Many pairs do it. Take the two published budgets: both close, with land sinks that differ by a factor of two.`,
      scope: String.raw`**The parameters are our choice.** At the start air 591, surface sea 900, deep sea 37,000, plants 450, soil 1,650 Gt C; plant growth 56.5, gas exchange 54, mixing 60 Gt C a year; 700 Gt C emitted in 174 years. With $\beta=0.4$ the model leaves 45% in the air, close to the observed mean of 44%. That is **no test**: $\beta$ was chosen with such numbers in mind. Warming is left out. It speeds up decay and slows uptake by the sea, so later uptake is too large here. The buffer factor really grows as CO₂ rises. Growth that goes on after year 174 is arithmetic, not a forecast.
**Observed** (Global Carbon Budget 2024, means of 2014–2023, Gt C a year): fossil 9.7 ± 0.5, land use 1.1 ± 0.7, growth in the air 5.2, sea 2.9 ± 0.4, land 3.2 ± 0.9. The last sink is counted before losses from land use. The items miss closure by about 0.4. The share in the air was 48% in that decade and about 44% on average since 1960, without a clear trend.
**The dispute.** For 2000–2019 Randerson et al. argue from plant biomass that the *net* land sink was 0.8 ± 0.7, about half of the 1.6 ± 0.6 of the Global Carbon Project. They call this a hypothesis; the sea would have to take up 8% more and fossil emissions be 6% lower. Closing the budget cannot decide between the two. Our distances treat the errors as independent.
**A rise in growth is no proof of storage.** If trees also die sooner, the plants store nothing more.`,
      viz: carbonViz,
    },
  ],
};
