// Physical Chemistry, chapter 7, part e: 7.11, 7.17 and 7.18. Views in ch07e.viz.js, models in ch07e.model.shared.js, data in ch07e.data.shared.js.
import { circulationViz, haberBoschViz, noteViz } from './ch07e.viz.js';

const HABER = 'https://www.nobelprize.org/uploads/2018/06/haber-lecture.pdf', JOHNSON = 'https://link.springer.com/content/pdf/10.1007/978-3-030-85532-1.pdf', ANDRESEN = 'https://www.fys.ku.dk/~andresen/BAhome/ownpapers/ammonia.pdf', NH3 = 'https://janaf.nist.gov/tables/H-083.txt';

export default {
  collection: 'pchem', chapter: 7,
  items: [
    {
      num: '7.11', kind: 'Invention', name: 'Haber–Bosch ammonia synthesis',
      deps: ['pchem-7.7', 'pchem-7.9', 'kin-6.1'], see: ['kin-2.1', 'pchem-3.14', 'pchem-7.18'], tags: ['ammonia', 'catalyst', 'optimal temperature', 'industry'],
      credit: 'F. Haber and R. Le Rossignol, laboratory process, 1908–1909; C. Bosch, A. Mittasch and coworkers at BASF, industrial process and iron catalyst; plant at Oppau, 1913',
      refs: ['Atkins Focus 6 (syllabus guide; not read for this page)', 'Larson & Dodge 1923, J. Am. Chem. Soc. 45, 2918–2930', 'Månsson & Andresen 1986, Ind. Eng. Chem. Process Des. Dev. 25, 59–65 (pp. 59–62 read)', 'ChemCatChem 2024, e202400890 (rate measurements at 90 bar)', 'Haber, Nobel lecture (prize of 1918), pp. 336–340', 'Bosch, Nobel lecture (prize of 1931), opening pages', 'Johnson 2022, Making Ammonia, chapters 7, 8 and 12', 'NIST–JANAF Thermochemical Tables, H-083'],
      links: { 'Larson & Dodge 1923': 'https://archive.org/download/dli.ernet.229538/page/n1345_w1100.jpg', 'Månsson & Andresen': ANDRESEN, 'rates in 2024': 'https://publikationen.bibliothek.kit.edu/1000175798/155347839', 'Haber’s lecture': HABER, 'Bosch’s lecture': 'https://www.nobelprize.org/uploads/2018/06/bosch-lecture.pdf', 'Making Ammonia': JOHNSON, 'Royal Society 2020': 'https://royalsociety.org/-/media/policy/projects/green-ammonia/green-ammonia-policy-briefing.pdf', 'food and fertiliser': 'https://ourworldindata.org/how-many-people-does-synthetic-fertilizer-feed', JANAF: NH3 },
      statement: String.raw`$$\mathrm{N_2+3\,H_2\rightleftharpoons2\,NH_3}$$
The reaction gives off heat (105 kJ at 700 K for the equation as written) and turns four gas molecules into two. With mole fractions $x$ and pressure $p$,
$$\frac{x_{\mathrm{NH_3}}}{x_{\mathrm{N_2}}^{1/2}\,x_{\mathrm{H_2}}^{3/2}}=p\,K_p .$$
$K_p$ falls when the gas gets hotter. So **equilibrium asks for cold gas under high pressure**.

**Speed asks for the opposite.** Cold gas does not react in any useful time, even on a catalyst. For a given catalyst, gas flow and pressure there is one temperature at which most ammonia leaves the bed. It lies where the rising curve of speed meets the falling curve of equilibrium.

A better catalyst does not move the equilibrium. It moves this best temperature **down**, and so gives more ammonia.`,
      idea: String.raw`**Pressure.** Far from completion the ammonia share is nearly proportional to $p$. That is why the process needed compressors and steel vessels as much as chemistry.

**Temperature.** The net speed is the difference between building and breaking ammonia. Heating speeds up both, but the breaking more. At rest the two are equal. So close to equilibrium more heat harms, and far from it more heat helps. In between is the best temperature. It falls as the gas gets richer in ammonia.

**The heat.** Each per cent of ammonia made warms the gas by about 18 degrees if no heat is taken out. A bed left alone therefore runs up a slope until it hits the equilibrium line and stops. The remedy is to take heat out on the way, or to use several beds with coolers between them. Haber passed the heat on to the incoming gas.

**From bench to plant.** Bosch told in the Nobel lecture how the first steel tubes burst after 80 hours, because hydrogen took the carbon out of the steel. The way out was a soft inner lining and a strong outer mantle with small holes. Mittasch’s group found that iron with small additions could stand in for the rare osmium.`,
      caption: String.raw`**What equilibrium allows:** drag the gold point, or use the sliders. Up and to the left there is more ammonia. The coloured dots are measurements of 1923. The second picture shows how far the chosen gas law misses them, with bars for the error that the authors allow. Both laws are worked out for that gas, with its 0.3% argon. Switch to the perfect gas: most misses grow.

**What the catalyst allows:** the green line is equilibrium, the blue hill is what leaves the bed. Set 450 °C, then 380 °C, then 550 °C: too cold is slow, too hot is hopeless. Now take the catalyst that is 10 times better: the hill moves to the left and up. The weaker one moves it to the right and down. More flow acts just like a weaker catalyst.

**The heat it makes:** press “200 atm, flow 20,000, one bed”. The gas enters at 400 °C and runs into the green line at 12%. Add beds one by one. Then lower the inlet temperature to 340 °C with four beds: now the later beds are too cold, and four do no better than three. With a flow of only 2,000 there is time enough, and the fourth bed helps again.`,
      scope: String.raw`**Dates matter.** Haber’s words for the industry of about 1920 are “vicinity of 200 atmospheres” and “about 500–600 °C”. The best temperatures in our model lie lower at the flow we open with, 20,000. They depend on the catalyst and on the gas flow: at 200 atm and five times the flow, the same catalyst does best near 500 °C. We do not know the flow behind Haber’s figure.

**Gas law.** The correction for real gases is that of Gillespie and Beattie, taken from Månsson and Andresen. It is close to the measurements up to 100 atm; above that it is extrapolated here. At 200 atm and 450 °C it gives 27.4%, the perfect gas 25.5%. The gas of 1923 had 0.3% argon, which we count when we compare, and 3.2 H₂ to 1 N₂, where we use 3. The map itself is for gas without argon. The bars stand for the largest error the authors allow, 3% of the equilibrium constant.

**The rate is a model.** Its form goes back to Temkin and Pyzhev (not read); the constants were fitted in 2024 at 90 bar and 350–500 °C. We use pressures where the paper uses activities, and other pressures. The formula breaks down without ammonia, so all gas enters with 2%. Limits set by diffusion, poisons and ageing are left out. The heat is computed with perfect-gas values at 700 K.

**Scale.** The Royal Society counted 176 million tonnes of ammonia a year (2018), with 1.8% of the world’s CO₂ emissions. Erisman and coauthors, as reported by Our World in Data, estimate that nitrogen fertiliser supported 48% of the world’s people in 2008; the site itself says that firm figures are hard to give.

**War.** The process also fed the making of explosives in the First World War. Haber proposed and organised the use of chlorine as a weapon. The first large attack, at Ypres on 22 April 1915, killed hundreds and injured thousands.`,
      viz: haberBoschViz,
    },
    {
      num: '7.17', kind: 'Paper', name: 'Sur un énoncé général des lois des équilibres chimiques',
      paper: { authors: 'H. Le Chatelier', year: 1884, title: 'Sur un énoncé général des lois des équilibres chimiques', venue: 'Comptes rendus hebdomadaires des séances de l’Académie des sciences 99: 786–789', url: 'https://archive.org/details/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19' },
      introduces: ['pchem-7.7'], deps: ['pchem-7.4', 'pchem-7.9'], see: ['pchem-7.8', 'pchem-3.13', 'pchem-7.1'], tags: ['history', 'response to change', 'phase change', 'metastable'],
      credit: 'H. Le Chatelier, 1884; the part on temperature follows J. H. van ’t Hoff, 1884',
      refs: ['Le Chatelier 1884', 'van ’t Hoff 1884, Études de dynamique chimique, pp. 128 and 161–170', 'NIST–JANAF Thermochemical Tables', 'Robie & Hemingway 1995, U.S. Geological Survey Bulletin 2131 (calcite, lime)'],
      links: { 'the note (text)': 'https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19_djvu.txt', 'van ’t Hoff 1884': 'https://archive.org/download/etudesdedynamiqu00hoff/etudesdedynamiqu00hoff_djvu.txt', 'JANAF, CO₂': 'https://janaf.nist.gov/tables/C-095.txt', 'JANAF, HI': 'https://janaf.nist.gov/tables/H-005.txt', 'USGS Bulletin 2131': 'https://pubs.usgs.gov/bul/2131/report.pdf' },
      statement: String.raw`Four pages, no formula. Van ’t Hoff had just shown that cooling shifts any equilibrium towards the side whose formation gives off heat. Le Chatelier widens this to “condensation”, by which the note means pressure, concentration, or number of molecules per unit volume.

**The claim** (our translation, shortened). A system in stable chemical equilibrium, under an outside cause that tends to change its temperature or its condensation, can only undergo inner changes that, **if they occurred alone**, would change temperature or condensation in the opposite sense.

**How large is the change?** The note tells three kinds apart:
- usually **gradual and partial**;
- **sudden and complete**, if no uniform part of the system changes its own condensation;
- **nil**, if the change could not act against the cause.

And the change is only **possible, not necessary**. A system that stays as it was is then no longer stable.`,
      idea: String.raw`**Today’s test.** A mixture moves forward if its quotient $Q$ is below $K$. A small outside change moves the two apart by
$$\begin{aligned}d\ln\frac KQ&=\frac{\Delta_rH}{RT}\,\frac{dT}T\\&\quad-\Delta\nu\,\frac{dp}p,\end{aligned}$$
where $\Delta_rH$ is the heat taken up and $\Delta\nu$ the number of gas molecules made. The note’s rules for heating and for squeezing are the two signs. Its zero cases are $\Delta\nu=0$ (hydrogen iodide) and $\Delta_rH=0$ (ester).

**Why some changes are complete.** If the partners share one gas, their proportions change as the reaction runs. $Q$ moves until it meets $K$ again: a partial change. When water boils under a fixed pressure, nothing in $Q$ depends on how much vapour there already is. So $Q$ cannot catch up with $K$, and the change goes on to the end.

**Two causes at once.** The note speaks of one cause. With two, words are not enough, because one must know which push is stronger. The formula answers that.

**What the note does not contain:** ammonia, added nitrogen, an inert gas, or the short sentence quoted in most textbooks. An excerpt of 1888 has a simpler wording.`,
      caption: String.raw`**Partly, wholly or not at all:** choose a system and heat it. CO₂ gives way little by little. Chalk and water jump from nothing to all. Now lower the pressure to 0.01 bar. The jumps move to cooler places, the CO₂ curve moves too, and HI does not stir. The ester, two pink dots, hardly notices 210 degrees.

**Two causes at once:** each dot is a reaction. Systems on the green side of the purple border go forward. At the start all are heated by 5% and squeezed to twice the pressure: some obey the heat, others the squeeze. Press “let the two causes cancel”: the border turns until it passes through your reaction. Then heat without squeezing: coke burning to CO goes the other way from all the rest.

**Possible, not necessary:** hot CO₂ is chilled at once. The orange arrow keeps the split share. The gas is far from rest, and may stay so. Let the change happen with the last slider and watch the gold ball go downhill.`,
      scope: String.raw`**The note’s eight points** (pp. 787–789). Heating the whole (1) and squeezing the whole (3) are tested here, as are the partial (5), complete (6) and nil cases (7) and the last one (8). Points 2 and 4, about heating or squeezing only a part, include conduction, thermoelectric currents and diffusion. We do not show them.

**Modern additions.** Ammonia and coke are ours. So are all curves: the note prints no numbers. The two ester values, 65.2% at 10 °C and 66.5% at 220 °C, are quoted by van ’t Hoff in the same year. They give a heat of about 0.6 kJ/mol, small but not zero. That the heat is nil is Le Chatelier’s statement.

**Computed for perfect gases.** CO₂ splits into CO and O₂ only; above about 2,500 K oxygen atoms also form, which we leave out. Chalk stands in pure CO₂ held at the given pressure. HI is drawn from 500 K, where iodine is a gas. The first view uses tables; the second treats heats as constant and ignores the pressure on the liquid ester mixture.

**“Complete” needs a held pressure.** In a closed vessel chalk stops splitting when the CO₂ reaches its border pressure.

**No clock.** The third view shows a sequence, not a time. How fast hot CO₂ really changes on cooling is a question of kinetics. The heat given off uses 283 kJ per mole of CO burnt.`,
      viz: noteViz,
    },
    {
      num: '7.18', kind: 'Paper', name: 'Technische Darstellung von Ammoniak aus den Elementen',
      paper: { authors: 'F. Haber and R. Le Rossignol', year: 1913, title: 'Über die technische Darstellung von Ammoniak aus den Elementen', venue: 'Zeitschrift für Elektrochemie und angewandte physikalische Chemie 19 (2): 53–72', doi: '10.1002/bbpc.19130190201' },
      introduces: ['pchem-7.11'], deps: ['pchem-7.7', 'pchem-7.9', 'kin-6.1', 'pchem-7.17'], see: ['pchem-7.3', 'pchem-3.13'], tags: ['history', 'ammonia', 'recycling', 'high pressure'],
      credit: 'F. Haber and R. Le Rossignol, 1913 (work of 1908–1909)',
      refs: ['Haber & Le Rossignol 1913 (not read: no open copy found; described here from the two sources below)', 'Haber, Nobel lecture (prize of 1918), pp. 336–340', 'Johnson 2022, Making Ammonia, chapters 11 and 12 (open access, CC BY 4.0)', 'NIST–JANAF Thermochemical Tables, H-083', 'NIST Chemistry WebBook, ammonia, vapour pressure (Stull 1947)'],
      links: { 'Haber’s lecture': HABER, 'Making Ammonia': JOHNSON, JANAF: NH3, 'vapour pressure': 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7664417&Units=SI&Mask=4' },
      statement: String.raw`The report was ready in 1909 and appeared only in 1913, because BASF guarded the details. **We could not read it.** What follows is the work as told in Haber’s Nobel lecture and in Johnson’s history.

At 1 atm, a mixture of 3 H₂ and 1 N₂ holds only 0.13% ammonia at rest at 500 °C. Two moves made this useful:
- **High pressure.** At 200 atm Haber calculated 17.6% for the same temperature. The share grows almost as fast as the pressure while it is small.
- **A closed loop.** Gas passes the hot catalyst, is cooled until ammonia turns liquid, and goes round again **without letting the pressure go**. A small yield per pass is then enough.

If one round removes the part $c$ of the nitrogen and hydrogen, then after $n$ equal rounds
$$1-(1-c)^n$$
has become ammonia.

A catalyst has to bring the gas near to rest in a short time. Haber and Le Rossignol found osmium and uranium. Haber speaks of about 5% ammonia at 200 atm, and several grams per hour from each cubic centimetre of catalyst space.`,
      idea: String.raw`**Why pressure stands in for cold.** Haber put it this way: at 200 atm one finds, some 300 degrees hotter, the conditions that at 1 atm exist only between 200 and 300 °C. Hot is where catalysts work. The first view lets you check this.

**Why the loop works.** Taking ammonia out of the gas keeps $Q$ below $K$, so the reaction can go on. The equilibrium limits one pass, not the process.

**Why the pressure also helps the cooler.** Liquid ammonia keeps a vapour pressure that depends on its temperature: about 1.9 atm at −20 °C. At 200 atm that is under 1% of the gas. At 30 atm it is over 6%, more than a catalyst at 550 °C can make: nothing would condense.

**What was shown.** On 2 July 1909 the apparatus ran for guests from BASF, among them Alwin Mittasch. It made liquid ammonia for several hours at about 175 atm. Robert Le Rossignol built the equipment and shared the measurements; Johnson reports a contract that gave Le Rossignol 40% of Haber’s later profits.`,
      caption: String.raw`**What pressure buys:** start at 500 °C and 200 atm. The red line leads to the temperature at which 1 atm gives the same share: 309 degrees cooler. Try 400 and 600 °C. Haber’s “300 degrees” is a round number: it is about 250 and 370 there. On the right, the dashed line is share in step with pressure. The curve leaves it once ammonia is no longer rare.

**Send the gas round:** press “Haber’s 5%”, then raise “times round”. The green curve climbs far above the first pass. Set the catalyst to 0%: no ammonia forms, whatever the equilibrium says. Press “Haber’s 5%” again, then lower the pressure to 30 atm: the cooler catches nothing, however often the gas goes round.

**What builds up:** fresh gas with 1% argon replaces what was turned into ammonia. Let nothing out, and after 150 rounds the loop is 30% argon. Now let out 1% per round: the output stays higher, but some hydrogen is lost.`,
      scope: String.raw`**Calculated or measured?** All of Haber’s table on p. 336 is calculated, with perfect gases, from a formula fitted to experiments. Measured points shown here are the mean values of 1907 at 1 atm and of 1908 at 30 atm, as reprinted by Johnson, who added the percentages for 1907. The curves use modern JANAF values, independent of those experiments. The point of 1908 at 974 °C is the value from slower gas; the paper gives “above 0.144%”.

**Perfect gas.** At 500 °C and 200 atm the real-gas relation of 7.11 gives 18.8% instead of 17.6%.

**The loop is our model, not data of the paper.** In each pass the catalyst carries the gas a chosen part of the way to rest. You choose that part; no rate is computed. The loop holds its pressure. The cooler leaves the ammonia share given by the vapour pressure divided by the total pressure. In dense gas more stays behind. The temperatures of the cooler are ours.

**Second and third view.** The second follows one charge of gas without fresh supply. The third keeps the gas at 200 atm and 500 °C, with a catalyst that goes 90% of the way and a cooler at −20 °C, and counts argon as a perfect gas that never dissolves. Build-up of argon is a point of later plant practice; we do not know whether the paper treats it.`,
      viz: circulationViz,
    },
  ],
};
