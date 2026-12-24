// Materials Science, chapter 7, part b: 7.5 to 7.8. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { barViz, martensiteViz, temperViz, tttViz } from './ch07b.viz.js';

const COLLINS = 'https://www.mdpi.com/2075-4701/13/7/1168/pdf', NBS = 'https://nvlpubs.nist.gov/nistpubs/Legacy/MONO/nbsmonograph88.pdf', BORON = 'https://nvlpubs.nist.gov/nistpubs/jres/041/jresv41n6p545_A1b.pdf', FIELDING = 'https://www.phase-trans.msm.cam.ac.uk/2013/controversy_Fielding_MST_2013.pdf';
const guide = (s) => `${s} (syllabus guide; not read for this page)`, PAPER = 'Collins, Piemonte, Taylor, Fellowes & Pickering 2023, A rapid, open-source CCT predictor for low-alloy steels, Metals 13:1168 (CC BY 4.0)', MONO = 'National Bureau of Standards Monograph 88 (1966), Heat treatment and properties of iron and steel';

export default {
  collection: 'mat', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Method', name: 'Isothermal transformation (TTT) diagrams',
      deps: ['mat-7.4', 'mat-6.7'], see: ['mat-6.6', 'mat-2.7'], tags: ['steel', 'kinetics', 'bainite'], credit: 'E. S. Davenport & E. C. Bain, 1930',
      refs: [guide('Callister §10.5'), PAPER, MONO, 'Fielding 2013, The bainite controversy, Mater. Sci. Technol. (pp. 1–8)', 'Davenport & Bain 1930; Li and others 1998 (not read; known from the sources above)'],
      links: { 'the formulas (Collins and others)': COLLINS, 'published times (NBS)': NBS, 'the bainite dispute': FIELDING, 'the name “bainite”': 'https://www.phase-trans.msm.cam.ac.uk/2010/Bain.html' },
      statement: String.raw`Quench small pieces of austenite to one temperature $T$, hold them there, and take them out one by one. A **time–temperature–transformation (TTT) diagram** joins, over all $T$, the times at which the change starts (say 1%) and ends (99%). Each curve has the shape of a C.

A widely used formula for the time to reach the share $X$ of ferrite, pearlite or bainite is
$$t(X,T)=\frac{F\,S(X)\,e^{Q/RT}}{2^{aG}\,(T_0-T)^n}.$$
Here $F$ depends on the composition, $G$ is the grain size number, $T_0$ the highest temperature at which the reaction can run, $n$ is 3 (ferrite, pearlite) or 2 (bainite), $Q=115$ kJ/mol, and
$$S=\int_0^X\!\frac{dx}{x^{0.4(1-x)}(1-x)^{0.4x}}.$$
The diagram holds only for **an instant quench and a steady hold**. It is not to be read along a cooling curve.`,
      idea: String.raw`**Why a C.** Just below $T_0$ there is almost no driving force: $(T_0-T)^n$ is small. Far below, atoms hardly move: $e^{-Q/RT}$ is small. Between the two lies the quickest temperature, the *nose*.

**Why a final quench.** The coupon is quenched again when its time is up. Austenite that has not changed becomes martensite, which looks different under the microscope. So the last quench freezes the state and lets us count.

**Why alloying opens a gap.** Composition enters only through $F$ (and a little through $T_0$). One per cent of manganese multiplies pearlite’s time by $e^{4.36}\approx78$, but bainite’s only by $e^{0.85}\approx2.3$. Two C-curves that lay on top of each other move apart, and a temperature range appears where nothing happens for a long time.

**Why grain size only shifts.** New phases start mostly at grain boundaries. Finer grains offer more of them. In the formula this is a factor $2^{aG}$, the same at every temperature.`,
      caption: String.raw`**Make the diagram:** choose a hold and look at the eight coupons. Shift the first coupon and change the waiting factor until one coupon is still unchanged and the last is finished; then a green and a red gap appear. A smaller factor gives narrower gaps but covers less time. Record several temperatures, then switch on the computed curves. In the Ni–Cr–Mo steel try 440, 540 and 600 °C: the wait at 540 °C is far longer than at 440 °C. **Change the steel:** take EN8, then raise manganese, then molybdenum. The bars show which reaction each ingredient delays most. Then make the grains coarser. **Test the times:** slide the grain size and try to bring all six ratios to 1.`,
      scope: String.raw`**What is computed.** The coupons are drawings with the right shares, not micrographs. The formula is Li’s of 1998 as printed by Collins and others. The reactions share the austenite by a simple rule of ours: ferrite stops at the amount the lever rule allows, and pearlite and bainite divide the rest in the ratio of their speeds. Limits of composition are given only for the temperatures $T_0$ (0.30 to 0.63% carbon and similar ranges); EN8 lies below the lowest nickel, chromium and molybdenum in that table.

**Where it fails.** The third view uses a steel with 0.80% carbon, outside that range. The published times are round numbers from a government handbook (“about 15 minutes”). Near the nose the model is right within a factor of about two; just below $A_1$ it is about 15 times too quick. No grain size can repair this. For this steel the model also makes bainite far too slow, so we do not draw it.

**The name.** Davenport and Bain called the new structure “martensite-troostite” in 1930. “Bainite” came in 1934.

**An open dispute.** Does bainite grow by a shear of the lattice, with carbon leaving later, or at the pace of carbon diffusion? Fielding’s review lists Hehemann, Oblak and Bhadeshia for the first view, and Kinsman, Aaronson and Hillert for the second. The surface relief seen by Ko and Cottrell in 1952 speaks for shear; the growth rates they measured were taken to point to diffusion. A TTT diagram does not decide it.`,
      viz: tttViz,
    },
    {
      num: '7.6', kind: 'Method', name: 'Continuous-cooling diagrams and hardenability',
      deps: ['mat-7.5'], see: ['mat-4.11', 'pde-3.1', 'mat-6.6'], tags: ['steel', 'hardenability', 'additivity'], credit: 'Scheil, 1935 (sum rule); Jominy & Boegehold, 1938 (end-quench test)',
      refs: [guide('Callister §10.6'), guide('Callister §11.9'), PAPER, MONO, 'Digges, Irish & Carwile 1948, NBS Research Paper RP1938, J. Res. NBS 41, 545 (Fig. 20)', 'Bhadeshia, The Jominy end quench test (web page)', 'Scheil 1935; Jominy & Boegehold 1938; Avrami; Cahn (not read; known from the sources above)'],
      links: { 'sum rule, steels, hardness (Collins and others)': COLLINS, 'measured bars, with and without boron': BORON, 'cooling rates along the bar (NBS)': NBS, 'the test (Bhadeshia)': 'https://www.phase-trans.msm.cam.ac.uk/2012/Jominy/index.html', 'heat transfer at the quenched end': 'https://zenodo.org/records/10184099' },
      statement: String.raw`A part that is quenched cools through many temperatures. Let $\tau(T)$ be the time needed at the fixed temperature $T$ to reach a given share, say 1%. The **sum rule** says: on cooling, this share is reached when
$$\int\frac{dt}{\tau(T(t))}=1.$$
It is exact if the reaction is **additive**: if nucleation and growth keep the same ratio at all temperatures, or if all nuclei are there from the start and growth depends on temperature alone. Otherwise it is an approximation. Because time spent above the nose counts for little, starts on cooling lie **lower and later** than on the holding diagram.

**Hardenability** is the *depth* to which martensite forms, not the greatest hardness. In the **end-quench (Jominy) test** a bar 25.4 mm thick and 102 mm long is heated and cooled by water at one end only. Each distance has its own cooling rate, so one bar tests them all.`,
      idea: String.raw`**The clock.** Think of a clock that runs at the speed $1/\tau(T)$. At a fixed temperature it reads 1 after the time $\tau$. On cooling its speed changes with $T$, and we add up what it shows.

**When one clock is enough.** The rule supposes that the state is described by the share transformed alone. Suppose nuclei form best at low temperature and grow best at high temperature. Then two samples with the same share can hold very different numbers of nuclei, and they go on at different speeds. One number is not enough, and the rule fails.

**The bar.** Heat leaves mostly through the wet end. The cooling rate falls quickly with distance: here from about 350 K/s at 1.6 mm to 3 K/s at 50 mm. Near the end, the steel passes the nose before the clock reads 1 and turns to martensite. Deeper in, the clock wins.

**Why alloying helps.** It slows $1/\tau$, so slower cooling is enough. The hardness of martensite itself depends in plain and low-alloy steels on carbon.`,
      caption: String.raw`**Quench one end:** move the distance and compare the cut bar, the hardness and the cooling line; the coloured dots show where each structure starts. The points without boron are measured on a real steel with 0.43% carbon and 1.58% manganese. The model hardens it much too deeply. Now speed up the reactions: near a factor of 3 the whole measured curve is met. The pink points are the same steel with a trace of boron: same end hardness, far greater depth. Then compare EN8 with SA-540. **Test the sum rule:** move the two peaks together and the two curves coincide; move them apart and they part. Then let all nuclei exist from the start: only growth is left, and the two agree again. **Against measurements:** step through nine cooling rates for two real steels, and compare the wrong reading (where your run crosses the dashed curve), the sum rule (the ring) and the measured start.`,
      scope: String.raw`**The bar** is computed along its length only, with fixed properties (conductivity 30 W/m K, density 7,800 kg/m³, heat capacity 650 J/kg K, water side 15,000 W/m² K), starting at 870 °C, without the heat set free by the change. Published rates at 1/16, 4/16, 16/16 and 40/16 inch are 272, 69, 5.7 and 1.7 K/s; ours are 353, 57, 7.0 and 2.1.

**The factor 3 is fitted,** to 19 points read by us from a printed curve (±0.5 Rockwell C, turned into Vickers with the usual table). Best is about 3.2, with a typical miss of 21 HV against 137 HV without it. It does not say which part of the model is wrong. The model knows nothing of boron.

**The two measured steels** come from Collins and others; we read starts (±3 °C) and hardness (±2 HV) from their figures. Every start on this view means 1% of the whole steel, counted by the same model on holds and on cooling. For EN8 the sum rule meets the measured ferrite start within about 12 K up to 2 K/s; then it falls behind, by 36 K at 10 K/s and 71 K at 20 K/s. There the wrong reading lies nearer, only 2 and 17 K off. That does not rescue it: for one and the same curve it always gives too early a start, and here the model’s ferrite is too slow. At 50 K/s the model forms only 0.9% ferrite, so it has no start, while one was measured. In SA-540 at 0.1 K/s the model leaves almost no martensite, while a martensite start was measured.

**The sum-rule test** is a made-up reaction with bell-shaped speeds, solved exactly. It shows that the rule can fail, not how large the error is in steel. Scheil’s sum rule is not the Scheil equation for segregation in lesson 6.3.`,
      viz: barViz,
    },
    {
      num: '7.7', kind: 'Phenomenon', name: 'Martensitic transformation',
      deps: ['mat-6.6', 'mat-7.5'], see: ['mat-3.11', 'mat-3.4', 'mat-2.4', 'mat-1.4'], tags: ['martensite', 'habit plane', 'crystallography'], credit: 'E. C. Bain, 1924 (lattice correspondence); Wechsler, Lieberman & Read, 1953, and Bowles & Mackenzie (geometry of the plate); Koistinen & Marburger, 1959 (amount)',
      refs: [guide('Callister §10.5'), guide('Porter–Easterling ch. 6'), 'Bhadeshia, Worked Examples in the Geometry of Crystals (pp. 52–68)', 'Ramesh Babu, Ivanov & Porter 2019, ISIJ Int. 59, 169', `${MONO}, Fig. 10 (after Digges 1940)`, 'Hutchinson and others 2024, ISIJ Int. 64, 176', 'Nolze and others, arXiv 2011.10275 (axial ratio)', 'Cayron, Over the shear paradigm, arXiv 1706.07750', 'Bain 1924; Wechsler, Lieberman & Read 1953; Koistinen & Marburger 1959; Andrews 1965 (not read; known from the sources above)'],
      links: { 'the geometry, worked out (Bhadeshia)': 'https://www.phase-trans.msm.cam.ac.uk/2001/geometry2/Geometry.pdf', 'amount against temperature': 'https://www.jstage.jst.go.jp/article/isijinternational/59/1/59_ISIJINT-2018-424/_pdf', 'measured start temperatures (NBS)': NBS, 'cubic or tetragonal?': 'https://www.jstage.jst.go.jp/article/isijinternational/64/2/64_ISIJINT-2023-220/_pdf', 'axial ratio': 'https://arxiv.org/pdf/2011.10275', 'a dissenting view of shear': 'https://arxiv.org/pdf/1706.07750', 'test of the linear formula, 124 steels': 'https://zenodo.org/records/24502559', 'grain size': 'https://www.phase-trans.msm.cam.ac.uk/2009/MS_Scripta.pdf' },
      statement: String.raw`Cooled fast enough, austenite (fcc) changes into **martensite**, a body-centred lattice, by an orderly shift of all atoms **without diffusion**. Carbon is trapped.

- **Bain’s correspondence.** Inside two fcc cells lies a tall body-centred cell. Shortening it by about 20% and widening it by about 14% gives the new lattice.
- **The plate.** This strain leaves no plane undistorted. Together with a slip inside the plate and a rotation it can leave one plane exactly as it was, the **habit plane**. Along it, plate and austenite fit.
- **The amount** in plain iron–carbon alloys follows an empirical law. It starts at a temperature $M_s$, and below it
$$\begin{gathered}f=1-e^{-a(M_s-T)},\\ a\approx0.011/\text{K}.\end{gathered}$$
Time does not occur in it: to get more martensite, cool further.`,
      idea: String.raw`**Why a still plane is needed.** A plate grows inside solid austenite. If its face changed length, the misfit strain would grow with the plate. So the face must keep every length and every direction.

**When does one exist?** A strain leaves a plane undistorted exactly if one of its three principal stretches is 1, another is below 1 and the third above. Bain’s stretches are 1.136, 1.136 and 0.803: none is 1. Slip inside the plate, on planes along which the lattice is not harmed, changes the *shape* but not the *lattice*. At a slip of 0.265 the middle stretch passes through 1. A rotation by 9.9° then brings the undistorted plane back to where it was.

**What the plate does.** The result is a shear by 0.22 along the habit plane and an expansion by 3.7% across it. That is why a polished surface tilts where a plate meets it.

**Why no time.** Each plate forms in a flash and stops at the next obstacle. New plates need a stronger drive, which means a lower temperature.`,
      caption: String.raw`**Squeeze the cell:** run the change from 0 to 100% and turn the picture. The atoms of the blue cell stay together; only its shape changes. Add carbon: its places lie on the upright edges, and the finished cell stays slightly tall. **Find the still plane:** each point of the disc is a plane. With slip and rotation at zero, search for a plane that stays put: there is none, and even the best is moved by 14%. Set the slip that works: two green planes keep every length but are turned. Raise the rotation to 100%: one of them takes the full colour and stays put. Move your point there, or use the button. **How much forms:** hold longer: nothing is gained. Stop at a lower temperature: more forms. Raise carbon beyond 1% and see how much austenite survives at 20 °C; then go on to −196 °C.`,
      scope: String.raw`**The geometry** follows Bhadeshia’s worked example: slip on (101) along $[10\bar1]$, no carbon. Our own solution gives the same habit plane, (0.197 0.797 0.571), which is 2.7° from (3 15 10). A second slip, 0.401, also works; other slip systems give other planes, and the simple theory does not explain all plates seen. Cayron argues that simple shears are not the way atoms move and that the theory does not predict the lattice orientation by itself.

**Tall or cubic?** The line $c/a=1.000+0.045\,x$ ($x$ = weight % carbon) is the classical X-ray result. Hutchinson and others find martensite below about 0.2% carbon almost wholly cubic; they argue that it forms tetragonal and loses this while the quench is still going on. Others read the data differently. The cell is drawn with austenite of a fixed size.

**The start temperature.** The purple points are read by us (±4 °C) from a curve for very pure iron–carbon alloys. The green line, 539 − 423 $x$, is the carbon term of a formula fitted to steels; it runs far too low at high carbon. On 124 low-carbon steels (0.04 to 0.29% C) the full formula has a typical error of 27 K and a largest error of 86 K. Smaller austenite grains usually lower $M_s$.

**No time** is an approximation. Some alloys form martensite during a hold. The constant is disputed as well: a rule that ends the change 215 K below $M_s$ gives 0.0214. The grain is a drawing: its plates fill the computed share. Martensite also occurs in alloys other than steel.`,
      viz: martensiteViz,
    },
    {
      num: '7.8', kind: 'Method', name: 'Tempering of martensite',
      deps: ['mat-7.7', 'mat-2.7'], see: ['mat-5.11', 'mat-5.5', 'mat-4.11', 'mat-2.8'], tags: ['steel', 'tempering', 'toughness'], credit: 'Hollomon & Jaffe, 1945 (time–temperature parameter)',
      refs: [guide('Callister §10.8'), 'Judge, Speer, Clarke, Findley & Clarke 2018, Rapid thermal processing to enhance steel toughness, Sci. Rep. 8:445 (CC BY 4.0)', 'Tempered 4340 hardness data, Zenodo 23215479 (CC BY 4.0)', 'Horn & Ritchie 1978, Mechanisms of tempered martensite embrittlement in low alloy steels, Metall. Trans. 9A, 1039', 'Hollomon & Jaffe 1945 (not read; known from the sources above)'],
      links: { 'strength and toughness (Judge and others)': 'https://www.nature.com/articles/s41598-017-18917-3.pdf', 'hardness data': 'https://zenodo.org/records/23215479', 'two kinds of embrittlement (Horn & Ritchie)': 'https://www2.lbl.gov/ritchie/Library/PDF/1978_Horn_MetTransA_MechanismsOfTemperedMartensite.pdf' },
      statement: String.raw`Quenched martensite is hard but brittle. **Tempering** means heating it again, below the temperature at which austenite returns. Carbon leaves the lattice and forms carbides, dislocations rearrange, and leftover austenite decomposes. Hardness normally falls.

Time and temperature can replace each other. **Hollomon and Jaffe’s** rule says that hardness depends only on
$$P=T\,(C+\log_{10}t),$$
with $T$ in kelvin. The constant $C$ belongs to a **unit of time**: a value for hours is 3.556 larger than the same constant for seconds.

Toughness does **not** follow the same rule. On the whole it rises as hardness falls, but it can pass through a trough, **tempered martensite embrittlement**. Two treatments with equal $P$, and so nearly equal strength, can differ in toughness.`,
      idea: String.raw`**Where the rule comes from.** Suppose a given hardness is reached after a time that follows Arrhenius’ law, $t=t_0\,e^{Q/RT}$. Take logarithms:
$$T\,(\log_{10}t-\log_{10}t_0)=\frac{Q}{2.303\,R}.$$
If $t_0$ is the same for every hardness and only $Q$ grows as the steel softens, then $C=-\log_{10}t_0$, and the left side is one number for each hardness.

**A picture of the rule.** Plot $\log t$ against $1/T$. Treatments of equal hardness lie on straight lines. By this rule all lines meet in one point, at $1/T=0$ and $\log t=-C$. If instead one single energy $Q$ governed everything, the lines would be parallel. Data over a narrow range can hardly tell a fan from a set of parallels.

**Why the wide test is sharper.** Between 1 h and 24 h, $\log t$ changes by 1.4; between 1 s and 1 h by 3.6.

**Which atoms move.** Carbon sits between the iron atoms and moves early. Iron atoms themselves hardly move below about 400 °C in an hour. So carbides can form long before the iron lattice can recover by diffusion.`,
      caption: String.raw`**One number for two:** the numbers beside the points are measured hardness (443 is a mean of three). Move $C$: the points gather on one line for a wide range of values, and the lowest curve shows how flat the optimum is. Change to one energy $Q$: just as good. Step back to see fan and parallels. Now ask for a treatment of one second in place of 1 h at 330 °C. At their best constants the two rules agree, at about 390 °C. But the constant is poorly known: from $C=20$ to 60 the fit is nearly as good, and the answer runs from 460 down to 368 °C. Then test on strengths after 1 s and 1 h: now $C$ is pinned down better. **Same strength, same toughness?** Choose a strength and compare the two roads. Near 1.9 GPa the one-hour road sits at the bottom of its trough. **Which atoms move:** raise the temperature and find where iron begins to wander farther than one atom’s distance. Then temper above 600 °C and cool slowly.`,
      scope: String.raw`**Data.** Eleven hardness values of one 4340 steel, 300 to 360 °C; three of them repeat one treatment and differ by 6 HV. Strength and notch energy of another 4340 were read by us from a figure of Judge and others (±0.01 GPa, ±0.2 J). “1 s” is their name for a rapid treatment; heating and cooling took time as well. The best $C$ on their strengths, about 25 for hours, comes from our own smooth curve through ten points. They themselves used 16 for seconds, which is 19.6 for hours; much of the published range of $C$ is only a change of unit.

**Causes of the trough.** Horn and Ritchie blame carbide films between the laths together with leftover austenite that becomes unstable; impurities at the old grain boundaries can make it worse. Its place depends on the steel: near 300 °C in 4340, near 425 °C in a steel rich in silicon.

**Not to be confused.** *Temper embrittlement* appears when alloy steels tempered above 600 °C are held at, or cooled slowly through, 350 to 550 °C. The source gives no safe cooling time, and neither do we.

**Exceptions.** In steels with enough molybdenum, vanadium or tungsten hardness can rise again on tempering near 500 to 600 °C (secondary hardening; general knowledge, not in the sources above). The distances use $\sqrt{Dt}$ for undisturbed ferrite, with the constants of lesson 2.7. Martensite is full of dislocations, which are faster paths.`,
      viz: temperViz,
    },
  ],
};
