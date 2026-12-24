// Physical chemistry, chapter 7, part b: 7.4, 7.5, 7.7, 7.8. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { exceptions, leChatelier, massAction, standards } from './ch07b.viz.js';

const ATKINS = 'Atkins Focus 6 (syllabus guide; not read for this page)', MS = 'M–S ch. 26 (syllabus guide; not read for this page)';
const JANAF = 'NIST-JANAF Thermochemical Tables (selected values)', JLINK = 'https://janaf.nist.gov/tables/N-032.txt', IUB = 'https://iubmb.qmul.ac.uk/thermod/th41.html';
const GW = 'https://archive.org/download/b22392932/b22392932_djvu.txt', LC = 'https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19_djvu.txt', EHR = 'https://archive.org/details/sim_zeitschrift_physikalische_chemie_1911_77';

export default {
  collection: 'pchem', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Law', name: 'Law of mass action',
      deps: ['pchem-7.3'], see: ['thermo-4.15', 'pchem-5.8', 'kin-1.9', 'kin-1.12'], tags: ['chemical equilibrium', 'mass action', 'activity'], credit: 'Guldberg & Waage, 1864–1879; activities: Lewis, 1907',
      refs: [ATKINS, MS, 'Guldberg & Waage 1867, Études sur les affinités chimiques, pp. 4–8, 12 and 19–20', 'Ganaras 2003, history of the law of mass action, L’Actualité chimique 265, pp. 43–44', JANAF, 'Guldberg & Waage 1864 and 1879 (not read; known from Ganaras)'],
      links: { 'Guldberg and Waage 1867': GW, 'the page with the table': 'https://archive.org/download/b22392932/page/n6_w1000.jpg', 'history (Ganaras)': 'https://new.societechimiquedefrance.fr/wp-content/uploads/2019/12/2003-265-juin-Ganaras-p.37.pdf', 'JANAF tables': JLINK },
      statement: String.raw`Let the reaction $a\,\mathrm A+b\,\mathrm B\rightleftharpoons c\,\mathrm C+d\,\mathrm D$ come to rest at a fixed temperature. Then, **whatever the starting mixture**, the activities $a_i$ satisfy
$$\frac{a_{\mathrm C}^{\,c}\,a_{\mathrm D}^{\,d}}{a_{\mathrm A}^{\,a}\,a_{\mathrm B}^{\,b}}=K(T).$$
The powers are the numbers in the balanced equation. For a perfect gas $a_i=p_i/p^\circ$, with $p^\circ=1$ bar. For a dilute solute $a_i\approx c_i/c^\circ$. For a pure solid $a_i=1$.

So for $\mathrm{N_2O_4\rightleftharpoons2\,NO_2}$ all mixtures at rest lie on one curve, a parabola:
$$p_{\mathrm{NO_2}}^2=K\,p^\circ\,p_{\mathrm{N_2O_4}}.$$
The law is about the state of rest. It assumes that the reaction can run and that every partner is still present.`,
      idea: String.raw`**One slope, one number.** The mixture stops where $\Delta_rG=\Delta_rG^\circ+RT\ln Q$ is zero, so $Q=e^{-\Delta_rG^\circ/RT}$. The right side knows the temperature and the equation, but not the start. The start only fixes the straight line on which the mixture can move: each N₂O₄ lost gives two NO₂.

**Why these powers.** Each mole of a gas adds $RT\ln a_i$ to $G$. A reaction that makes two NO₂ adds this term twice, and twice a logarithm is the logarithm of a square. The powers at rest come from this count. The powers in a *rate* law need not be the same.

**How it was found.** In 1864 Guldberg and Waage balanced two "forces" with powers taken from experiments. In 1867 the force was simply the product of the "active masses", the amounts per unit of volume. In 1879 the balance became one of two opposed speeds. Lewis put activities in place of concentrations in 1907. The law therefore has no single birthday.`,
      caption: String.raw`**Many starts, one curve:** each hollow dot is a start, each full dot the mixture now. Take the time back to 0.01, then let it run: every mixture slides along its own line and stops on the blue curve. Move your own start; the landing point moves, but the quotient on the right does not. Change the temperature: the whole curve moves. Now set the power to 1 or 3: the 13 final quotients no longer agree. Only the power 2 of the balanced equation gives one number. **Measured in 1867:** barium sulfate was boiled with potassium carbonate, sometimes with potassium sulfate already in the water. The law says that the orange points lie on one straight line through the origin. Move the ratio to find the best line. Then forget the sulfate put in at the start: the law fails for those flasks. Look at all 22 runs too, and at the flasks where only the solid or only the water was changed.`,
      scope: String.raw`**First view.** Perfect gases in a closed vessel of fixed volume. $K$ comes from the JANAF tables: about 0.15 at 298 K, 0.715 at 320 K. The way through time uses the speeds of the 1879 picture, $k\,p_{\mathrm{N_2O_4}}$ and $(k/K)\,p_{\mathrm{NO_2}}^2$ in bar. That is a model; the place of rest does not depend on it.

**Second view.** $\mathrm{BaSO_4+K_2CO_3\rightleftharpoons BaCO_3+K_2SO_4}$ at 100 °C. The two barium salts are solids, so only the ratio of the two dissolved salts counts. The authors chose the ratio 4 to fit the six results on their page 7. Over the 22 single runs of page 19 the misfit at 4 is larger, 3.6 points, and the best ratio is about 4.1. We left out six runs in which almost no barium sulfate remained; the law needs both solids. Where only the unchanged sulfate was printed, we took the rest as converted. The authors note that the carbonate for the first group of series 12 was not pure. Five of the 22 runs belong to it, among them the smallest dose; without them the best ratio is still about 4.1.

**Where it strains.** When the water rose from 67 to 1,000 molecules, the share fell from 27% to 15%. A ratio of two concentrations should not care. The page does not settle the cause. In general salts in solution need activities, not concentrations, and carbonate also reacts with water.

Pure solids have activity 1 in modern terms. Guldberg and Waage treated the active mass of a solid as an unknown to be found, constant only in special cases.`,
      viz: massAction,
    },
    {
      num: '7.5', kind: 'Proposition', name: 'Kp, Kc and standard states',
      deps: ['pchem-7.4', 'pchem-1.4'], see: ['pchem-3.14', 'pchem-5.8'], tags: ['equilibrium constant', 'standard state', 'units'], credit: 'Data: Sainte-Claire Deville & Troost, 1867; degree of dissociation from density: van ’t Hoff, 1884',
      refs: [ATKINS, MS, 'IUBMB/IUPAC Recommendations for Nomenclature and Tables in Biochemical Thermodynamics 1994, section 4.1', 'Sainte-Claire Deville & Troost 1867, C. R. Acad. Sci. 64, 237–242', JANAF],
      links: { 'standard concentration (IUPAC)': IUB, 'densities, 1867': 'https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6/page/n3_w900.jpg', 'JANAF tables': JLINK },
      statement: String.raw`An equilibrium constant is a pure number, but its value depends on the **standard state** used as the unit. For perfect gases use either $a_i=p_i/p^\circ$ or $a_i=c_i/c^\circ$. Since $p_i=c_iRT$,
$$K_p=K_c\left(\frac{RT\,c^\circ}{p^\circ}\right)^{\Delta n},$$
where $\Delta n$ is the number of moles of gas made minus the number used up. With $p^\circ=1$ bar and $c^\circ=1$ mol/L the bracket is $0.0831446\,T/\mathrm K$, or 24.79 at 298.15 K. A change of $p^\circ$ alone gives
$$K(p_2^\circ)=K(p_1^\circ)\left(\frac{p_1^\circ}{p_2^\circ}\right)^{\Delta n}.$$
The number and $\Delta_rG^\circ=-RT\ln K$ change together; **the mixture at rest does not**. If $\Delta n=0$, all these numbers are equal.`,
      idea: String.raw`**A unit, not a fact of nature.** The activity says how many times the standard state you have. Choose a standard ten times larger and every $a_i$ shrinks tenfold. In $K$ the factors of ten count once for each mole on the right and against each mole on the left. What is left is $10^{-\Delta n}$.

**Why nothing real changes.** Rest means $Q=K$. Both sides are written with the same standard, so both take the same factor. The condition for the real pressures stays as it was.

**$K_c$ is a $K_p$ in disguise.** A gas at 1 mol/L has the pressure $RT\,c^\circ$, about 24.8 bar at room temperature. So $K_c$ is the constant for the standard pressure $p^\circ=24.8$ bar. Both constants lie on the same straight line of the first view, whose slope is $-\Delta n$.

**Reading a flask.** If a share $\alpha$ of the N₂O₄ splits, $1+\alpha$ molecules stand where one stood, and the density falls from $D_0$ to $D_0/(1+\alpha)$. So $\alpha=D_0/D-1$, and with the total pressure $P$
$$K_p=\frac{4\alpha^2}{1-\alpha^2}\,\frac P{p^\circ}.$$`,
      caption: String.raw`**One gas, many rulers:** pick a reaction and move the standard pressure. $K$ slides along the blue line and $\Delta G^\circ$ follows, but the gold dot on the right stays: the vessel does not know your unit. Set $p^\circ$ to the orange line: $K$ is now $K_c$. Move the real pressure: now the mixture does change. Compare the two ammonia equations: the half equation gives the square root of the constant, for the same gas. For the last reaction the line is flat, since $\Delta n=0$. **Weighed in 1867:** go through the 14 flasks. Each density gives the split share, then $K_p$, then $K_c$. The gold stroke joins the two; its length is the factor $RT\,c^\circ/p^\circ$. The first flasks lie somewhat below the modern line. From 154 °C on, the formula asks for more than 100% and no constant can be read.`,
      scope: String.raw`Perfect gases only; at high pressure fugacities are needed. The bracket must hold $c^\circ$ and $p^\circ$: the short form $(RT)^{\Delta n}$ hides them. The factor is $0.0831\,T$ for bar and mol/L, $0.0821\,T$ for atmospheres. Older tables use 1 atm = 1.01325 bar. A constant always belongs to one written equation.

**First view.** Constants from JANAF, in straight pieces of $\ln K$ against $1/T$ between the table rows. The start is the plain mixture of the left side. Other reactions of these gases, such as the breakdown of NO₂ itself, are left out.

**Second view.** The densities are printed values from page 240 of the 1867 paper, relative to air. The barometer stood between 747 and 764 mm, but the page does not say which value belongs to which flask. The short bars therefore cover this range and ±0.005 in the density. The true errors may be larger. We used 1.007 bar, the middle, for the points, and van ’t Hoff’s 3.179 for pure N₂O₄. Nothing was fitted. Near full splitting the constant depends on a tiny rest of N₂O₄, so the last points are weak.`,
      viz: standards,
    },
    {
      num: '7.7', kind: 'Principle', name: 'Le Chatelier’s principle',
      deps: ['pchem-7.4'], see: ['thermo-4.15', 'pchem-3.12', 'pchem-3.13'], tags: ['chemical equilibrium', 'stability', 'response'], credit: 'Le Chatelier, 1884; van ’t Hoff, 1884 (temperature); limits: Ehrenfest, 1911',
      refs: [ATKINS, MS, 'Le Chatelier 1884, C. R. Acad. Sci. 99, 786–789', 'Ehrenfest 1911, Z. phys. Chem. 77, 227–244 (pp. 227–231 and 243–244 read, the rest skimmed)', JANAF, 'Raveau 1909 (not read; cited by Ehrenfest)'],
      links: { 'Le Chatelier 1884': LC, 'Ehrenfest 1911': EHR, 'JANAF tables': JLINK },
      statement: String.raw`**Rule of thumb.** Disturb a mixture at rest, and the reaction shifts so that it *partly* undoes the change. This is safe only if you say **what is held fixed**.

**The safe rules.** At constant temperature compare $Q$ with $K$: if $Q<K$ the reaction runs forward, if $Q>K$ backward. For small steps
$$\left(\frac{\partial\ln K}{\partial T}\right)_p=\frac{\Delta_rH^\circ}{RT^2},$$
$$\left(\frac{\partial\ln K_x}{\partial p}\right)_T=-\frac{\Delta_rV}{RT},$$
with $K_x$ the constant in mole fractions, for an ideal mixture. Heating at constant pressure favours the side that takes up heat; squeezing at constant temperature favours the side with less volume.

**The response.** Compare a gas whose composition is free with one whose composition is frozen. If you impose the *volume* or the *heat*, the shift makes the change of pressure or temperature **smaller**. If you impose the *pressure* or the *temperature*, it makes the change of volume or heat **larger**.`,
      idea: String.raw`**Why it is not one law.** Pressure and volume are partners, and so are temperature and heat. Free composition gives the gas one more way to yield, so it is *softer*. A softer thing pushes back less when you move it a given distance. It moves further when you push with a given force. Both follow from the same stability of the lowest $G$. Only the first looks like opposition.

**Where the words mislead.** Hold the pressure at a higher value. If the gas "opposed" that by pushing back, it would have to make more molecules. In fact more NO₂ pairs up and the volume shrinks further. Ehrenfest made this point for iodine vapour in 1911, and concluded that the principle is no rule to apply by rote: the sign must be found in each case. Ehrenfest still saw some use in the loose words as a guide.

**What Le Chatelier wrote.** The 1884 sentence is conditional: the system can only undergo changes that, *if they happened alone*, would change temperature or "condensation" in the opposite sense. "Condensation" there means pressure, concentration or number of molecules per unit volume. The text allows the change to be complete, partial or absent.`,
      caption: String.raw`**Disturb and watch:** choose a change. The upper cylinder is the old rest, the middle one the moment after, the lower one the new rest. Halve the *volume*: the gas darkens at once, then pales, but stays darker than before; the pressure falls back a little. Now change the *pressure* to 2 times the old: none of that change is undone, and the volume goes on shrinking. Add N₂O₄: part of it splits, yet the total pressure rises further. Raise the temperature: the bath holds it, and the reaction takes up heat. **What do you hold fixed?** The grey line is a gas that cannot react, the green line one that can; both start at 320 K and 1 bar. Impose the volume, then the pressure, and compare the hollow dot with the full one. Then switch to temperature and heat. On the right you see how much softer the free gas is at each starting temperature.`,
      scope: String.raw`Perfect gases N₂O₄ and NO₂, 1 mol of N₂O₄ put in, 320 K and 1 bar at the start, 39% split. $K$ from JANAF; the reaction takes up about 57 kJ per mole. Heat capacities are constant in the second view. The shade of the cylinder follows the NO₂ per litre but is not a measured colour. The middle state assumes that the change is faster than the reaction; no real time scale is shown.

At 320 K the free gas is about 1.12 times softer under pressure, and takes up about 9 times as much heat per degree as the frozen one. Both numbers fall towards 1 when almost nothing or almost everything is split. Other reactions give other numbers.

**"Partly" can fail.** If a phase can vanish, the change may be complete, as when a pure solid breaks up under a gas pressure held below its own. If the reaction neither makes nor removes gas molecules, pressure does not shift an ideal mixture at all. Adding one of the partners at constant pressure can even shift the reaction the "wrong" way: see 7.8.

An excerpt of 1888 in translation gives a simpler wording that is often repeated, about a change in the "condensation" of one substance. Read as concentration it says something different from "amount added".`,
      viz: leChatelier,
    },
    {
      num: '7.8', kind: 'Paradox', name: 'Le Chatelier’s exceptions: inert gas and added reactant',
      deps: ['pchem-7.7', 'pchem-7.5'], see: ['thermo-4.15'], tags: ['chemical equilibrium', 'ammonia', 'inert gas'], credit: 'Condition for ideal gases as in Uline, Koh, Franses & Corti, 2005',
      refs: [ATKINS, 'Uline, Koh, Franses & Corti 2005, AIChE Annual Meeting, abstract 327a', 'Le Chatelier 1888 (excerpt, transl. Farber)', JANAF, 'Corti & Franses 2003 (not read)'],
      links: { 'added nitrogen (Uline and others)': 'https://skoge.folk.ntnu.no/prost/proceedings/aiche-2005/non-topical/Non%20topical/papers/327a.pdf', 'Le Chatelier 1888': 'https://web.lemoyne.edu/giunta/LeChatelier1888.pdf', 'JANAF tables': 'https://janaf.nist.gov/tables/H-083.txt' },
      statement: String.raw`Take a mixture of perfect gases at rest at constant temperature. Add $dn_j$ of gas $j$, with number $\nu_j$ in the equation (positive on the right, zero for an inert gas). Let $n$ be the total amount and $\Delta\nu=\sum\nu_i$.

- At constant **volume**: $\;d\ln Q=\nu_j\,dn_j/n_j$. An inert gas does nothing.
- At constant **pressure**:
$$d\ln Q=\left(\frac{\nu_j}{n_j}-\frac{\Delta\nu}{n}\right)dn_j.$$
An inert gas shifts the reaction towards the side with **more** gas molecules.

For $\mathrm{N_2+3\,H_2\rightleftharpoons2\,NH_3}$, $\Delta\nu=-2$. A little N₂ added at constant pressure shifts it to the **left** when the mole fraction of N₂ exceeds $\tfrac12$. A finite dose of $\delta$ moles per mole of mixture with N₂ fraction $x$ shifts it left when
$$\delta>\frac1x-2.$$`,
      idea: String.raw`**Argon.** In a rigid vessel each gas keeps its amount and its volume, so its partial pressure stays, and so does $Q$. Under a piston the argon takes room. All partial pressures fall by the same factor, as if the gas had been expanded. The side with more molecules gains.

**Too much of a partner.** Under a piston, added N₂ does two things. It raises its own share, which pushes to the right. It also thins out H₂ and NH₃. Written with amounts, $Q$ contains
$$Q\propto\frac{n_{\mathrm{NH_3}}^2\,n^2}{n_{\mathrm{N_2}}\,n_{\mathrm{H_2}}^3}.$$
The dose multiplies $n^2$ by $(1+\delta)^2$ and $n_{\mathrm{N_2}}$ by $(x+\delta)/x$. So $Q$ grows when $(1+\delta)^2x>x+\delta$, which is $x(2+\delta)>1$. The thinning wins because three H₂ are lost to dilution against two NH₃.

**Nothing opposes itself.** The reaction makes more of the very gas you added. The law $Q=K$ holds all the while. What fails is the slogan "add a reactant and you get more product", used without saying what is held fixed.

**No such border for the others.** The same formula for H₂ would need a mole fraction above $\tfrac32$, which cannot be. Added NH₃ always shifts it left.`,
      caption: String.raw`**Let argon in:** raise the argon. In the rigid vessel the reacted share never moves. Under the piston N₂O₄ splits further, while ammonia breaks up. Try the third mixture: equal numbers on both sides, and nothing happens in either vessel. **Add more of a partner:** the map shows which way the reaction shifts. At the opening, 40% N₂ and a dose of 1 mole, it goes backwards. Make the dose small: now it runs forward. The border for this mixture is a dose of 0.5. Raise the N₂ above one half: no dose is small enough. Now hold the volume instead: the red field is gone. Finally add H₂ or NH₃ at constant pressure: one colour fills the map. On the right, the green line shows how far your mixture shifts for each dose.`,
      scope: String.raw`**Ideal gases** at constant temperature. The 2005 abstract reports that in real gases the limit of $\tfrac12$ can fall towards 0.1 under some conditions; we did not compute that. Argon in a rigid vessel is also without effect only for ideal gases.

**The industrial mixture does not show the paradox at small doses.** One N₂ to three H₂ is at most 25% N₂. Then the border lies at a dose of 2 moles or more per mole of mixture.

**First view.** Starts at rest: N₂O₄ at 320 K and 1 bar; one N₂ with three H₂ at 300 °C and 50 bar; CO with H₂O at 700 K and 1 bar. At 50 bar the ideal law is only a fair guide. The number of dots is proportional to the amounts, their places are random, and the volume is drawn as the width of the box.

**Second view.** One mole of mixture at rest, with fraction $x$ of N₂ and the rest half H₂, half NH₃. The border does not depend on how the rest is divided, nor on $K$; the size of the shift does depend on the division. The depth of colour shows how far $Q$ is moved away from $K$.

**A question of words.** An 1888 text by Le Chatelier speaks of a change in the "condensation" of one element. If this means concentration rather than amount added, this example does not contradict it in the same way.`,
      viz: exceptions,
    },
  ],
};
