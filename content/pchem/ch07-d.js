// Physical chemistry, chapter 7, part d: 7.12 to 7.15. Views in ch07d.viz.js, models and cited values in ch07d.model.shared.js.
import { acidViz, bufferViz, silverViz, titrationViz } from './ch07d.viz.js';

const GUIDE = 'Atkins Focus 6 (syllabus guide; not read for this page)', PK = 'https://srd.nist.gov/jpcrdreprint/1.1416902.pdf', WATER = 'https://srd.nist.gov/jpcrdreprint/1.555643.pdf', CLARK = 'https://archive.org/download/determinationofh00clarrich/determinationofh00clarrich_djvu.txt';
const GOLD = 'Goldberg, Kishore & Lennen 2002, J. Phys. Chem. Ref. Data 31, 231 (acetate, pp. 238 and 359)';

export default {
  collection: 'pchem', chapter: 7,
  items: [
    {
      num: '7.12', kind: 'Definition', name: 'Acid–base equilibria: pH, Ka and pKa',
      deps: ['pchem-7.4'], see: ['pchem-7.13', 'physio-8.4'], tags: ['acid', 'pH', 'equilibrium constant'],
      refs: [GUIDE, GOLD, 'Marshall & Franck 1981, J. Phys. Chem. Ref. Data 10, 295 (ion product of water)', 'Harned & Ehlers 1933 (not read; their values as listed by Goldberg and co-workers)'],
      links: { 'constants of acids': PK, 'ion product of water': WATER },
      statement: String.raw`An acid HA in water gives protons to water molecules. In a dilute solution, with concentrations in mol/L standing for activities,
$$K_a=\frac{[\mathrm H^+][\mathrm A^-]}{[\mathrm{HA}]},\qquad \mathrm pK_a=-\log_{10}K_a.$$
Here $\mathrm H^+$ is short for the proton in water, and $\mathrm{pH}=-\log_{10}[\mathrm H^+]$. Water itself is split a little:
$$K_w=[\mathrm H^+][\mathrm{OH}^-]\approx1.0\times10^{-14}\quad(25\ ^\circ\mathrm C).$$
A solution is **neutral** when $[\mathrm H^+]=[\mathrm{OH}^-]$. That is pH 7 at 25 °C only.

With $c$ mol/L of acid, the charges must balance, $[\mathrm H^+]=[\mathrm A^-]+[\mathrm{OH}^-]$. Writing $h=[\mathrm H^+]$,
$$h=\frac{cK_a}{K_a+h}+\frac{K_w}{h}.$$
This has one positive solution, and it is always acid. On dilution the ionised share $K_a/(K_a+h)$ rises, while the solution becomes less acid.`,
      idea: String.raw`**Why dilution splits more acid.** Two ions must meet to form HA again, but one HA is enough to split. Thinning the solution makes meetings rarer, so the balance moves to the ions. At 0.1 mol/L acetic acid is 1.3% ionised; at $10^{-5}$ mol/L it is 71%.

**Why the pH stops at 7.** Each term on the right of the last equation is positive, so $h>K_w/h$: there are always more hydrogen ions than hydroxide ions. When $c$ goes to zero, $h$ goes to $10^{-7}$, set by water. The ionised share then tends to
$$\frac{K_a}{K_a+10^{-7}},$$
which is 99.4% for acetic acid. It does not reach 100%.

**A strong acid** is taken as fully ionised. At $10^{-8}$ mol/L its pH is 6.98. The rule $-\log_{10}c$ would say 8, a base.

**Acid and base together.** For the partner base $\mathrm A^-$, with constant $K_b=[\mathrm{HA}][\mathrm{OH}^-]/[\mathrm A^-]$, multiplying gives $K_aK_b=K_w$.`,
      caption: String.raw`**Dilute an acid:** press "dilute ten times" and follow your flask to the right. Teal grows, orange shrinks, and the pH climbs towards 7. Compare the dashed shortcut: it is good for acetic acid in the strong flasks and wrong in the thin ones. Now switch off the ions of water: the pH runs through 7 and acid in water seems to become a base. Switch the ions back on and repeat the dilution with a strong acid, then with an acid of your own; one with a $\mathrm pK_a$ of 10 hardly splits at all. **Warm it:** move the temperature. The measured constants of acetic acid bend, with their lowest value near 20 to 25 °C, so a straight van ’t Hoff line cannot follow them. At the same time the neutral point sinks: at 60 °C pure water has pH 6.52 and is still neutral.`,
      scope: String.raw`**Ideal solutions.** pH is defined by the activity of the hydrogen ion. Here concentrations replace activities. Ions disturb each other more as they become more concentrated, so the flasks from 0.1 mol/L up are a sketch; the strong acid is also taken as fully ionised there.

**Where the numbers come from.** $\mathrm pK_a=4.756$ and 13 measured values from 0 to 60 °C are Harned and Ehlers’, as listed by Goldberg and co-workers. The teal curve uses only that review’s values at 25 °C: enthalpy −0.41 kJ/mol and change of heat capacity −142 J/(K mol), held constant. It stays within 0.005 of the measurements. $K_w$ at other temperatures is the formula of Marshall and Franck, which gives 13.995 for $\mathrm pK_w$ at 25 °C; the dilution mode uses the round 14.

**Left out.** Carbon dioxide from the air, which makes real pure water slightly acid, and acids that give more than one proton.`,
      viz: acidViz,
    },
    {
      num: '7.13', kind: 'Proposition', name: 'Buffers and the Henderson–Hasselbalch equation',
      deps: ['pchem-7.12'], see: ['pchem-7.14', 'physio-8.2', 'physio-8.3'], tags: ['buffer', 'pH', 'acid'], credit: 'Henderson, 1908; Hasselbalch, 1917 (logarithmic form)',
      refs: [GUIDE, 'Henderson 1908, Am. J. Physiol. 21, 173', 'Hasselbalch 1917, Biochem. Z. 78, 112 (received October 1916; often cited as 1916)', 'Goldberg, Kishore & Lennen 2002, J. Phys. Chem. Ref. Data 31, 231 (pK values)'],
      links: { 'Henderson 1908': 'https://archive.org/details/sim_american-journal-of-physiology_february-1-may-1-1908_21_1-4', Hasselbalch: 'https://archive.org/details/sim_biochemische-zeitschrift-beitraege-zur-chemischen_1917_78', 'constants of buffers': PK },
      statement: String.raw`A **buffer** holds a weak acid HA and its partner base $\mathrm A^-$ together, both in good supply. Taking the logarithm of the acid constant gives
$$\mathrm{pH}=\mathrm pK_a+\log_{10}\frac{[\mathrm A^-]}{[\mathrm{HA}]}.$$
This is exact for the concentrations *present* in an ideal solution. The usual shortcut puts in the amounts *weighed in*, corrected for added strong acid $n$:
$$\mathrm{pH}\approx\mathrm pK_a+\log_{10}\frac{n_{\mathrm A^-}-n}{n_{\mathrm{HA}}+n}.$$
The shortcut holds while $[\mathrm H^+]$ and $[\mathrm{OH}^-]$ are both small beside the two amounts left. For a fixed total $C$, a very small dose of strong acid or base moves the pH least when
$$\mathrm pK_a=\mathrm{pH}.$$`,
      idea: String.raw`**A trade instead of a change.** Each added proton is caught by an $\mathrm A^-$ and becomes HA. The solution loses one and gains the other; almost no free $\mathrm H^+$ is left over. The pH follows the *ratio* of the two, through a logarithm. In a litre with 0.1 mol of each, 0.01 mol of strong acid moves the pH from 4.76 to 4.67. The same acid takes plain water from 7 to 2.

**Why it collapses.** The store of $\mathrm A^-$ is finite. At 0.09 mol the pH is 3.49, at 0.1 mol 2.73, and at 0.11 mol 1.99: from there on the acid is as free as in water.

**Why $\mathrm pK_a$ should match.** The steepness of the curve is governed by the product of the two shares, $\alpha(1-\alpha)$. It is greatest when half the acid is ionised, and that is where $\mathrm{pH}=\mathrm pK_a$. Henderson stated the rule in 1908 for holding neutrality: the best acid is one whose constant, corrected for the ionisation of its salt, equals the hydrogen-ion concentration of neutral water.`,
      caption: String.raw`**Add acid or base:** press "start again", then add acid 0.01 mol at a time. In the buffer teal turns to orange and the pH hardly moves; in water it drops at once. Go past the teal line, where the acetate is used up: red appears, and the two curves run close together. The dashed formula misses just before that point: at 0.099 mol it is wrong by 0.39. Then try base, and a buffer with little acetate. **Choose the acid:** the opening buffer is acetate, and it holds pH 7.4 badly. Move $\mathrm pK_a$ to the bottom of the valley. For a larger dose the best value lies a little below the pH. **Dilute the buffer:** the formula takes no notice of dilution, but the water does: the acetate share drifts away from what was weighed in, and the pH goes to 7.`,
      scope: String.raw`**Ideal solutions at 25 °C**, one litre, no change of volume on adding acid. In 0.1 mol/L of salt the forces between ions shift the pH by the order of 0.1, more than many differences shown here. Real recipes are checked with a meter.

**The history.** Henderson worked on carbonate and phosphate, not on acetate, and wrote $[\mathrm H^+]=K\,[\mathrm{HA}]/[\mathrm{salt}]$ without a logarithm. Hasselbalch wrote the logarithmic form for blood, with an extra factor for the ionisation of the salt that textbooks now drop, and credited the symbol $p_K$ to an unpublished proposal of N. Bjerrum.

**Choosing.** In the second mode the buffer has 0.1 mol/L in all and is first set to the wanted pH with strong acid or base. The four real acids are marked by their $\mathrm pK_a$ only. Carbonic acid can escape as gas; in an open system, such as blood in the lungs, that changes the answer. The page treats every vessel as closed.`,
      viz: bufferViz,
    },
    {
      num: '7.14', kind: 'Method', name: 'Titration curves',
      deps: ['pchem-7.13'], see: ['pchem-7.12'], tags: ['titration', 'indicator', 'pH'],
      refs: [GUIDE, 'Clark 1922, The Determination of Hydrogen Ions (indicator ranges, pp. 51 and 78; read as machine-read text)', GOLD],
      links: { 'Clark on indicators, 1922': CLARK, 'constants of acids': PK },
      statement: String.raw`Run a strong base of known concentration $c_b$ into a volume $V_a$ of acid. At the **equivalence point** the base added equals the acid that was there:
$$c_bV_e=c_aV_a.$$
The charge balance gives the volume for every pH of the flask. With $\alpha=K_a/(K_a+h)$ and $\Delta=h-K_w/h$,
$$V=V_a\,\frac{\alpha\,c_a-\Delta}{c_b+\Delta}.$$
- The pH rises steeply near $V_e$ if the acid is neither too weak nor too dilute.
- At $V_e$ the pH is 7 for a strong acid and **above 7** for a weak one, at 25 °C.
- At $\tfrac12V_e$ the pH is close to $\mathrm pK_a$, as long as few hydrogen and hydroxide ions are free beside the acid and its salt.

An indicator shows an **end point**: its own change of colour. It marks equivalence only if its pH range falls inside the steep part.`,
      idea: String.raw`**Three regions.** Before equivalence the flask is a buffer of acid and salt, so the curve is flat. Half way the two are nearly equal, so $\mathrm{pH}\approx\mathrm pK_a$. At equivalence only the salt is left, and its ion is a weak base: 0.1 mol/L acetic acid ends at pH 8.73. After it, strong base is simply in excess, and the curves run together, whatever the acid was, unless it was extremely weak.

**Why a jump.** Near $V_e$ the free ions are few, so a small excess is a large factor. For acetic acid at 0.1 mol/L the pH goes from 7.15 at 24.9 mL to 10.30 at 25.1 mL. At 0.001 mol/L the same step goes only from 7.14 to 8.33.

**When half way fails.** An acid that is fairly strong and dilute gives away protons before any base is added. The true ratio at half way is then not one. The exact balance repairs the reading, since the amount of $\mathrm A^-$ is known from the charges:
$$[\mathrm A^-]=[\mathrm{Na}^+]+[\mathrm H^+]-[\mathrm{OH}^-].$$`,
      caption: String.raw`**Run the burette:** add base and watch pH and colour. Slow down near 25 mL. With acetic acid, stop at 12.5 mL and read the $\mathrm pK_a$. Then switch to methyl orange: it changes long before the end. Change to a strong acid: now most indicators will do. Dilute both solutions and see the jump shrink. **Which indicator?** Each bar runs from the first to the last colour. The green stripe is 1% either side of equivalence; count the bars inside it while you change the acid and the dilution. **An unknown acid:** put the gold line where the readings climb fastest near the end; the page turns it into a concentration and a $\mathrm pK_a$. Then show the answer. In sample B the simple half-way rule is off by about 0.2 and the exact balance is not. In sample C the steepest place of all is at the very start; the end point is the small second bump.`,
      scope: String.raw`**Assumed.** 25 mL of acid, ideal solutions, 25 °C, $K_w=10^{-14}$, no carbon dioxide from the air, an indicator too thin to use up base itself, and an acid with one proton.

**Indicators.** Ranges differ between sources, and an eye does not see the change at the same place as a meter. All ten ranges are from one book, Clark’s of 1922: eight from its colour chart, methyl orange and phenolphthalein from Sørensen’s list in it. The same book gives 8.5–10.5 for phenolphthalein in another table. Colours on the page are schematic.

**The readings** in the third mode are invented: the exact curve plus an error of up to 0.02. The steepest place need not be the equivalence point exactly; for these samples the difference is less than the spacing of the readings. For very weak or very dilute acids there is no steep place to find, and other methods are needed.`,
      viz: titrationViz,
    },
    {
      num: '7.15', kind: 'Law', name: 'Solubility product and the common-ion effect',
      deps: ['pchem-7.4'], see: ['pchem-7.12', 'pchem-5.15'], tags: ['solubility', 'precipitation', 'complex ions'],
      refs: [GUIDE, 'Forbes & Cole 1921, J. Am. Chem. Soc. 43, 2492 (measured solubilities)', 'USGS, PHREEQC data files wateq4f.dat and minteq.v4.dat (constants for silver chloride)'],
      links: { 'Forbes and Cole 1921': 'https://archive.org/download/in.ernet.dli.2015.28264/2015.28264.The-Journal-Of-The-American-Chemical-Society-Vol---Xliii-1921_djvu.txt', 'constants, wateq4f': 'https://raw.githubusercontent.com/usgs-coupled/iphreeqc/master/database/wateq4f.dat' },
      statement: String.raw`When solid silver chloride is at equilibrium with a dilute solution, the product of the free ions has a fixed value at a given temperature:
$$[\mathrm{Ag}^+][\mathrm{Cl}^-]=K_{sp}\approx1.8\times10^{-10}\quad(25\ ^\circ\mathrm C).$$
If the product is larger, solid can form until it has fallen to $K_{sp}$. If it is smaller, any solid present dissolves; with no solid, the product may have any smaller value.

**Common-ion effect.** Added chloride therefore lowers the free silver, as $K_{sp}/[\mathrm{Cl}^-]$.

The law speaks of free $\mathrm{Ag}^+$, not of all dissolved silver $S$. With $c=[\mathrm{Cl}^-]$ and the dissolved forms $\mathrm{AgCl}$, $\mathrm{AgCl}_2^-$ and higher,
$$S=K_{sp}\!\left(\frac1c+\beta_1+\beta_2c+\beta_3c^2+\beta_4c^3\right).$$
So $S$ falls, reaches a least value and rises again.`,
      idea: String.raw`**Why a product.** Solid AgCl has the same activity whether there is a gram or a grain of it. In the law of mass action it drops out, and only the two ions remain.

**Why the path is straight.** Forming solid removes one $\mathrm{Ag}^+$ with each $\mathrm{Cl}^-$. On the map of the two concentrations the solution moves down a diagonal until it meets the curve. What it cannot do is lose silver alone.

**Three slopes.** Each form of silver holds a different number of chlorides, so each follows its own power of $c$: free silver falls as $1/c$, whole dissolved AgCl stays constant, $\mathrm{AgCl}_2^-$ rises as $c$. The least value lies near
$$c\approx\frac1{\sqrt{\beta_2}}=2.3\times10^{-3}\ \mathrm{mol/L},$$
where $S$ is about 0.48 µmol/L, against 13.7 in pure water. About 70% of that least silver is whole AgCl, which no salt can remove. In 1 mol/L of salt the model dissolves more silver than pure water does.`,
      caption: String.raw`**Mix silver and chloride:** add chloride in small steps. At first nothing happens: below the curve the solution stays clear. Once the orange point is above the curve, solid forms, and the green point slides down the diagonal to the curve. On the right, more chloride leaves less silver, but never none. **Add salt to the solid:** move the salt from "none" to 1 mol/L and watch which form takes over. Then count less: with the product alone the silver would fall without end. **Against measurement:** the points are from 1921. The product alone is too low by a factor of 16 at the first point and by hundreds of thousands at the last. With all forms counted the model passes near them, without any fitting here. Try the other set of constants and the correction for charges.`,
      scope: String.raw`**How good is the fit?** With the wateq4f constants the three lowest points lie about 40% above the model, and the highest about 30% below it. Forbes and Cole added silver nitrate until the liquid turned just cloudy, so their figure includes some colloid or solid. They gave dissolved molecules, colloid and precipitate together one constant, 0.63 µmol/L. Putting that in place of whole AgCl brings the low points close, but it was found from these same data, so it is no independent test.

**The correction for charges** is the Davies equation. At 0.36 mol/L it makes the agreement worse, by about a factor of two. That does not show that activities do not matter: this equation is poor in strong salt, and constants and corrections must be made for each other. The ideal curve above about 0.1 mol/L is a sketch.

**Constants.** The two USGS files are compilations, not a critical review. The first mode uses the product alone; whole AgCl would add 0.33 µmol/L to the silver. Solid may also be late to appear: a clear solution above the curve can last for a while.`,
      viz: silverViz,
    },
  ],
};
