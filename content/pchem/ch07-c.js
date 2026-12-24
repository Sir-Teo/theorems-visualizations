// Physical chemistry, chapter 7, part c: 7.9, 7.10 and 7.16. Views in ch07c.viz.js, models in ch07c.model.shared.js, numbers in ch07c.data.shared.js.
import { couplingViz, ellinghamViz, vantHoffViz } from './ch07c.viz.js';

const ATKINS = 'Atkins Focus 6 (syllabus guide; not read for this page)', MS = 'M–S ch. 26 (syllabus guide; not read for this page)';
const JANAF = 'NIST-JANAF Thermochemical Tables, NIST Standard Reference Database 13, doi 10.18434/T42S31';

export default {
  collection: 'pchem', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Theorem', name: 'Van ’t Hoff equation',
      deps: ['pchem-7.3', 'pchem-3.13'], see: ['pchem-2.11', 'pchem-4.4', 'kin-2.1'], tags: ['equilibrium constant', 'temperature', 'reaction enthalpy'], credit: 'J. H. van ’t Hoff, 1884',
      refs: [ATKINS, MS, 'J. H. van ’t Hoff, Études de dynamique chimique (1884), pp. 130–133 and 161–170', 'H. Sainte-Claire Deville and L. Troost, C. R. Acad. Sci. 64 (1867), 237–242', `${JANAF}: tables N-007, N-032, H-083, C-093, C-095`],
      links: { 'van ’t Hoff 1884, p. 132': 'https://archive.org/download/etudesdedynamiqu00hoff/page/n147_w700.jpg', 'van ’t Hoff 1884, text': 'https://archive.org/download/etudesdedynamiqu00hoff/etudesdedynamiqu00hoff_djvu.txt', 'densities of 1867': 'https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6/page/n3_w900.jpg', 'NO₂ table': 'https://janaf.nist.gov/tables/N-007.txt', 'N₂O₄ table': 'https://janaf.nist.gov/tables/N-032.txt', 'NH₃ table': 'https://janaf.nist.gov/tables/H-083.txt' },
      statement: String.raw`Let $K$ be the equilibrium constant of a reaction, with standard states at the fixed pressure of 1 bar, and $\Delta_rH^\circ$ its standard enthalpy: the heat it takes up at constant pressure. Then at every temperature $T$
$$\frac{d\ln K}{dT}=\frac{\Delta_rH^\circ}{RT^2},$$
or, in a plot of $\ln K$ against $1/T$,
$$\frac{d\ln K}{d(1/T)}=-\frac{\Delta_rH^\circ}{R}.$$
So warming raises $K$ if the reaction takes up heat and lowers it if the reaction gives off heat. **If** $\Delta_rH^\circ$ is the same at all temperatures from $T_1$ to $T_2$, the plot is a straight line and
$$\ln\frac{K_2}{K_1}=-\frac{\Delta_rH^\circ}{R}\left(\frac1{T_2}-\frac1{T_1}\right).$$
For gases with the constant $K_c$, written in concentrations, the energy $\Delta_rU^\circ$ takes the place of $\Delta_rH^\circ$.`,
      idea: String.raw`**Where it comes from.** Lesson 7.3 gives $\ln K=-\Delta_rG^\circ/(RT)$. The Gibbs–Helmholtz equation says how $G/T$ changes with temperature:
$$\frac{d}{dT}\left(\frac{\Delta_rG^\circ}{T}\right)=-\frac{\Delta_rH^\circ}{T^2}.$$
Divide by $-R$, and the law is there. The entropy has dropped out: it sets the height of the curve, not its slope.

**Why the line bends.** The heat of reaction changes with temperature when products and reactants have different heat capacities:
$$\frac{d\,\Delta_rH^\circ}{dT}=\Delta_rC_p^\circ.$$
Then the slope changes too. The exact change of $\ln K$ is the area under $\Delta_rH^\circ/R$ over $1/T$. If the heat passes through zero, $K$ has a highest or lowest value there.

**What it is good for.** Two values of $K$ at two temperatures give the heat of a reaction without a calorimeter.`,
      caption: String.raw`**Real reactions:** for ammonia, the straight line drawn from 298 K overshoots: at 700 K its $K$ is 3.6 times too large. Compare the shaded area with the change of $\ln K$. Move temperature 1 closer to temperature 2 and the error shrinks. Then try the other two reactions. **Make a reaction:** the heat capacity bends the curve; at the opening values $K$ is largest where the heat is zero. Change only the entropy: the curve moves up or down and keeps its slope. Then set the heat at 298 K to +20, the entropy to −50 and the heat capacity to −200: $K$ rises, turns round at 398 K, and falls. **Van ’t Hoff’s own example:** the opening pair, 26.7 and 111.3 °C, is the one printed in 1884. Choose two neighbours, 35.4 and 39.8 °C, and see how wide the range of possible heats becomes.`,
      scope: String.raw`**Exact** for the true constant $K$ with $\Delta_rH^\circ$ taken at each temperature. A straight line is an approximation. Between 298 and 700 K the heat of $\mathrm{N_2+3H_2\to2NH_3}$ goes from −91.8 to −105.2 kJ/mol.

**The tables** already contain this law: heats and constants were computed together. So the first view tests the mathematics, not nature. Its area is a sum of trapezia between table rows and misses up to 0.03 in $\ln K$. The $\mathrm{N_2O_4}$ rows treat only these two gases; hot $\mathrm{NO_2}$ also breaks up into other gases.

**The example of 1884** is a test against nature. Van ’t Hoff took the densities of Deville and Troost, the share split $x=3.179/D-1$, and $K_c\propto x^2/[T(1-x^2)]$, which assumes ideal gases and the same pressure in both runs; the barometer moved between 747 and 764 mm. With $R$ rounded to 2 cal this gives 12,900 cal at constant volume, about 54 kJ. From heat-capacity measurements by Berthelot and Ogier, van ’t Hoff found 12,500 cal. The modern tables give 54.6 kJ/mol at 25 °C. The last two densities, at 154.0 and 183.2 °C, would mean that more than 100% is split. They are shown in red and give no $K$. The error bars show only rounding of the density to two decimals.

In words, van ’t Hoff put it so: cooling shifts an equilibrium towards the side whose formation gives off heat. Le Chatelier’s note of the same year cites this.`,
      viz: vantHoffViz,
    },
    {
      num: '7.10', kind: 'Concept', name: 'Coupled reactions and ATP',
      deps: ['pchem-7.3'], see: ['pchem-2.9', 'kin-6.1', 'physio-1.7'], tags: ['ATP', 'coupling', 'biochemistry'],
      refs: [ATKINS, 'IUBMB/IUPAC, Recommendations for Nomenclature and Tables in Biochemical Thermodynamics 1994, §4.2 and Table III', 'Bennett et al. 2009, Nat. Chem. Biol. 5, 593 (concentrations in E. coli)', 'Alberty 2003, Table 4.1, and Rosing & Slater 1972, Table VIII (both not read; values as listed in BioNumbers 106580 and 101989)'],
      links: { 'recommended values': 'https://iubmb.qmul.ac.uk/thermod/th42.html', 'concentrations in E. coli': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2754216/', 'values from Alberty': 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=106580', 'values of 1972': 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101989' },
      statement: String.raw`A reaction that would run uphill can run if it is **one and the same event** with a reaction that runs further downhill. The Gibbs energies of the parts add. For glucokinase, at 25 °C, pH 7, pMg 3 (free $\mathrm{Mg^{2+}}$ 1 mM) and ionic strength 0.25 M, in kJ/mol:

- glucose + $\mathrm{P_i}$ → G6P + water: **+11.60**
- ATP + water → ADP + $\mathrm{P_i}$: **−32.49**
- together, glucose + ATP → G6P + ADP:
$$+11.60-32.49=-20.89.$$
G6P is glucose 6-phosphate and $\mathrm{P_i}$ free phosphate. The last one is the reaction that takes place; the first two only help to add. These are standard values $\Delta_rG'^\circ$. The direction is decided by the mixture:
$$\Delta_rG'=\Delta_rG'^\circ+RT\ln Q'.$$
Here $Q'$ is the reaction quotient of total concentrations in mol/L; water is left out.`,
      idea: String.raw`**Why sharing matters.** $G$ depends only on the state, so energies add on paper whatever the molecules do. But adding on paper moves nothing. If ATP is split in one place and glucose waits in another, the drive of the first reaction becomes heat. The enzyme passes the phosphate straight from ATP to glucose, and there is no way to do one half without the other.

**Enzymes choose the paths, not the goal.** With glucokinase alone, the pot comes to rest with almost all glucose phosphorylated. Add enzymes that let phosphate escape to water, and the pot goes on to a lower rest, where the gain is lost. Cells must avoid such leaks, or pay for them.

**Where the drive comes from.** No bond “stores” it. Splitting ATP pays because the cell keeps the mixture far from equilibrium: much ATP, little ADP. In a mixture at equilibrium ATP drives nothing at all.`,
      caption: String.raw`**One pot, three enzymes:** the pot starts with 5 mM glucose, 10 mM ATP and 10 mM phosphate. With enzymes 1 and 2 both reactions run side by side, yet hardly any glucose is phosphorylated. Switch them off and enzyme 3 on, and let the time run to 100: over 99.9%. Now add the first two again and move time from the start: up to a quarter, then down. A bar at zero means that this step has come to rest. **ATP in a cell:** the view opens with everything at 1 M. Press the button for *E. coli*, then the one for equilibrium. The right panel applies your mixture to five published standard values. **Pass the phosphate on:** each level shows what splitting would release. For ATP to glucose set the giver’s ratio to 0.01 and the taker’s to 100: the drive becomes +1.94 kJ/mol, and the step runs backwards although its standard value is −20.89.`,
      scope: String.raw`**Conditions decide the standard value.** The table of 1994 gives −32.49 kJ/mol for ATP. Textbooks often print −30.5. Other sources list −36.1 to −37.6 (Alberty 2003, magnesium not stated in the entry), −33.5 (no magnesium, ionic strength 0) and −27.9 (10 mM magnesium, ionic strength 0.1 M). Methods and dates differ as well as magnesium. Always give the conditions with the number.

**The cell.** Bennett and co-authors measured 9.6 mM ATP and 0.56 mM ADP in *E. coli* growing on glucose. They did **not** measure phosphate; 20 mM is an assumption. With the table’s value this gives −49.2 kJ/mol, with −30.5 it gives −47.2. All views use 25 °C; the cells grew at 37 °C and have their own pH and magnesium.

**The pot** uses the four table energies. The speeds are our choice, equal in size for the three enzymes, with rates that vanish at each equilibrium. With other speeds the peak moves, but every end state is the same. Side reactions, such as ADP to AMP, are left out.

**Sharing** can also mean a common intermediate made by one reaction and used by the next; the source for the numbers shows only the direct transfer. The values are apparent ones, for sums of species such as $\mathrm{ATP^{4-}}$ and $\mathrm{MgATP^{2-}}$. In the table only differences have a meaning.`,
      viz: couplingViz,
    },
    {
      num: '7.16', kind: 'Method', name: 'Ellingham diagram',
      deps: ['pchem-7.3'], see: ['pchem-7.9', 'tech-3.3', 'tech-7.3', 'tech-3.1'], tags: ['metallurgy', 'oxides', 'reduction'], credit: 'H. J. T. Ellingham, 1944',
      refs: [ATKINS, `${JANAF}: tables of the oxides, CO and CO₂`, 'DoITPoMS, University of Cambridge, Ellingham diagrams', 'Gavarri and Carel, A review about wüstite (2018), used for the 570 and 592 °C points only', 'Ellingham 1944, J. Soc. Chem. Ind. 63, 125 (not read; known from DoITPoMS)'],
      links: { 'about the diagram': 'https://www.doitpoms.ac.uk/tlplib/ellingham_diagrams/ellingham.php', 'CO table': 'https://janaf.nist.gov/tables/C-093.txt', 'CO₂ table': 'https://janaf.nist.gov/tables/C-095.txt', 'Cr₂O₃ table': 'https://janaf.nist.gov/tables/Cr-014.txt', 'MgO table': 'https://janaf.nist.gov/tables/Mg-010.txt', 'wüstite table': 'https://janaf.nist.gov/tables/Fe-001.txt', 'review on wüstite': 'https://arxiv.org/pdf/1712.03741' },
      statement: String.raw`For each metal, plot the standard Gibbs energy of burning it with **one mole of $\mathrm{O_2}$**:
$$\tfrac{2x}{y}\mathrm M+\mathrm{O_2}\to\tfrac2y\mathrm M_x\mathrm O_y,$$
$$\Delta G^\circ=\Delta H^\circ-T\,\Delta S^\circ.$$
Because every line is for the same amount of oxygen, two lines can be subtracted. A substance whose line lies **lower** can take the oxygen from an oxide whose line lies higher:
$$\begin{aligned}\Delta_rG^\circ&=\Delta G^\circ_{\text{reducer}}-\Delta G^\circ_{\text{oxide}},\\\Delta_rG^\circ&<0.\end{aligned}$$
All substances are in their standard states: pure solids and liquids, gases at 1 bar. Lines of metals rise, since a gas is used up. The line of $\mathrm{2C+O_2\to2CO}$ **falls**, since two moles of gas replace one. So with enough heat carbon passes one oxide after another. If CO has the pressure $p$, its line moves to
$$\Delta G=\Delta G^\circ+2RT\ln\frac{p}{1\ \mathrm{bar}}.$$`,
      idea: String.raw`**Slopes are entropies.** The slope of a line is $-\Delta S^\circ$. For a solid metal and a solid oxide the reaction loses one mole of gas, so most such lines rise at a similar rate. For $\mathrm{C+O_2\to CO_2}$ the number of gas moles stays the same, and the line is almost flat.

**Bends** come from melting and boiling. When a metal boils, its vapour carries much entropy and the line turns sharply upwards. Magnesium does so at 1,366 K.

**A crossing** is the temperature where the reaction of the two has $\Delta_rG^\circ=0$ and $K=1$. It marks where standard states change sides.

**Why pumping helps.** Carbon and the oxide make CO. Take it away, and the reaction must go further to replace it. The CO line then turns downwards around absolute zero, and all its crossings move to lower temperatures.

**Why iron ore meets CO.** In a blast furnace much of the oxide is reduced by CO gas rather than by touching coke. What counts then is the ratio of CO to $\mathrm{CO_2}$, and the ore changes in steps.`,
      caption: String.raw`**Oxide against reducer:** the opening case, chromium oxide and carbon at 1,200 K, is uphill. Raise the temperature past 1,523 K. The right panel shows the gap between the two lines. Then choose aluminium as the reducer: downhill at every temperature shown. Choose Cu₂O, then MgO, and find the bend where magnesium boils. **Pump the CO away:** lower the pressure and watch the blue line turn. For chromium, 0.001 bar brings the crossing down from 1,523 to about 1,140 K. **Iron in CO gas:** at 1,000 K and 60% CO the ore stops at wüstite; go above 61.2% to get iron. Then lower the temperature: the step through wüstite disappears.`,
      scope: String.raw`**What it does not say.** The diagram knows nothing of speed. Copper oxide lies above the $\mathrm{CO_2}$ line of carbon already at room temperature, so the reaction is downhill, yet a mixture of the powders just lies there. A crossing is not a furnace temperature. It holds for pure substances at 1 bar. Silicon, titanium, aluminium and chromium form carbides with carbon, and these are left out. Metals dissolved in slag or in another metal have other energies.

**Below 973 K** the $\mathrm{CO_2}$ line is the lower of the two carbon lines, and it decides there. So the first view compares each oxide with the lower one. “FeO” means wüstite, tabulated as $\mathrm{Fe_{0.947}O}$.

**Numbers.** The lines are ours: a few corner points worked out from the NIST-JANAF tables, joined by straight pieces within 0.5 kJ of the table values. Crossings can be off by a few kelvin. The line of $\mathrm{Cu_2O}$ ends at 2,000 K, where its table ends. In the second view the vapour of magnesium stays at 1 bar; at a lower pressure it would escape too, and the limit would fall further.

**Iron in gas** is computed from the same tables for pure phases and an ideal gas; hematite needs only a trace of CO. Small errors matter here. We find wüstite above 889 K (616 °C), while the review by Gavarri and Carel gives the classical value 570 °C and one diagram with 592 °C. Real wüstite varies in composition. The soot line is for CO and $\mathrm{CO_2}$ together at 1 bar; blast-furnace gas also holds nitrogen.`,
      viz: ellinghamViz,
    },
  ],
};
