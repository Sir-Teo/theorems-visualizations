// Physical chemistry, chapter 7: 7.1–7.3 and 7.6. Views in ch07.viz.js, models and table values in ch07a.model.shared.js.
import { extentViz, quotientViz, constantViz, betweenViz } from './ch07.viz.js';

const JANAF = (id) => `https://janaf.nist.gov/tables/${id}.txt`, USGS = 'https://pubs.usgs.gov/bul/2131/report.pdf', IUBMB = 'https://iubmb.qmul.ac.uk/thermod/th41.html';
const DT = 'https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6/comptes-rendus-hebdomadaires-academie-des-sciences_1867-02-11_64_6_djvu.txt';
const LC = 'https://archive.org/download/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19/comptes-rendus-hebdomadaires-academie-des-sciences_1884-11-10_99_19_djvu.txt';
const unread = (s) => `${s} (syllabus guide; not read for this page)`, TABLES = 'NIST-JANAF Thermochemical Tables, SRD 13, doi 10.18434/T42S31', RULES = 'IUBMB–IUPAC Recommendations 1994, Biochemical Thermodynamics, §4.1, eqs 11 and 17–24';

export default {
  collection: 'pchem', chapter: 7,
  title: 'Chemical equilibrium',
  summary: String.raw`At fixed temperature and pressure a reacting mixture runs downhill in Gibbs energy. The slope of that hill is the reaction Gibbs energy $\Delta_rG=\Delta_rG^\circ+RT\ln Q$, and where it is zero the quotient $Q$ equals the equilibrium constant, with $\Delta_rG^\circ=-RT\ln K$. From this one condition follow the law of mass action, the conversion between constants for pressures and for concentrations, and the reason why mixtures stop part of the way while pure solids do not. Le Chatelier’s principle tells which way a disturbed equilibrium moves, if it is worded with care; van ’t Hoff’s equation tells how far heating moves it. The same reasoning is then put to work: on ATP and coupled reactions, on ammonia, acids, buffers and titrations, sparingly soluble salts and the smelting of ores. Two papers end the chapter: Le Chatelier’s note of 1884 and the ammonia synthesis of Haber and Le Rossignol.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Extent of reaction and reaction Gibbs energy',
      deps: ['pchem-5.2'], see: ['thermo-4.15', 'kin-1.1', 'pchem-3.10'], tags: ['extent of reaction', 'Gibbs energy', 'dissociation'],
      credit: 'Deville and Troost, 1867 (the densities); van ’t Hoff, 1884 (dissociation read from them)',
      refs: [unread('Atkins Focus 6'), unread('M–S ch. 26'), RULES, `${TABLES}: NO₂ (N-007), N₂O₄ (N-032)`, 'Sainte-Claire Deville & Troost 1867, C. R. Acad. Sci. 64: 237–243 (table on p. 240 read from the page scan)'],
      links: { 'table for NO₂': JANAF('N-007'), 'table for N₂O₄': JANAF('N-032'), 'densities of 1867': DT, 'recommended symbols': IUBMB },
      statement: String.raw`Write a reaction as $0=\sum_i\nu_iA_i$, with $\nu_i<0$ for what is used up and $\nu_i>0$ for what is formed. If no other reaction runs and nothing enters or leaves, one number describes the progress. It is the **extent of reaction** $\xi$, in moles, counted from a chosen start:
$$n_i=n_{i,0}+\nu_i\,\xi .$$
The **reaction Gibbs energy** is the slope of the total Gibbs energy along $\xi$, at fixed temperature and pressure:
$$\Delta_rG=\left(\frac{\partial G}{\partial\xi}\right)_{T,p}=\sum_i\nu_i\,\mu_i .$$
If $\Delta_rG<0$, the reaction can run forward by itself; if $\Delta_rG>0$, backward. At a lowest point of $G$ inside the range, $\Delta_rG=0$: this is equilibrium.
Both $\xi$ and $\Delta_rG$ belong to the equation **as it is written**.`,
      idea: String.raw`At fixed $T$ and $p$ a small change of the amounts changes $G$ by $\sum\mu_i\,dn_i$ (5.2). In one reaction the amounts cannot change independently: $dn_i=\nu_i\,d\xi$. So $dG=\left(\sum\nu_i\mu_i\right)d\xi$, and the slope is a balance of chemical potentials. For N₂O₄ ⇌ 2 NO₂ it is $2\mu_{\mathrm{NO_2}}-\mu_{\mathrm{N_2O_4}}$.
Despite the $\Delta$, this is not the difference between pure products and pure reactants. It is a slope at the present mixture, and it changes on the way. At 25 °C and 1 bar one mole of pure N₂O₄ has $G$ = 97.79 kJ, and the two moles of NO₂ made from it have 102.52 kJ. Yet pure N₂O₄ reacts, because $G$ first falls, to 96.84 kJ at $\xi$ = 0.189 mol.
Halve all the $\nu_i$, and $\xi$ counts twice as many moles for the same change, while $\Delta_rG$ is half as large. The place of the valley, in moles of each gas, stays.`,
      caption: String.raw`**Read the slope:** your extent is 0.5 mol, beyond the valley. The pink line measures the slope of $G$ over a step; the purple one comes from the chemical potentials, and it is also the gap in the right-hand picture. Shorten the step and watch the two numbers meet. Then press “go to the bottom”: the gap closes. Lower the pressure and press again: the valley has moved. You can also tap the left curve.
**Write it differently:** choose another equation. The scale of $\xi$, the slope and the sign change. The two amounts at the bottom of the valley do not.
**Weigh the vapour:** step through the fourteen measurements. The more molecules the gas holds, the lighter it is than N₂O₄. Compare each measured extent with the valley computed from modern tables. The last two come out above 1, which no extent can be.`,
      scope: String.raw`**One reaction only.** With several reactions each has its own $\xi$. The gases are taken as ideal, and at 25 °C and several bar N₂O₄ would partly condense, so the high-pressure end is a calculation. A negative $\Delta_rG$ says what can happen by itself, not how fast.
**Table values.** $\Delta_fG^\circ$ at 298.15 K: 97.787 (N₂O₄) and 51.258 kJ/mol (NO₂); $\Delta_fH^\circ$: 9.079 and 33.095 kJ/mol. For other temperatures $\Delta_rH^\circ$ = 57.11 kJ/mol is kept constant.
**The densities.** Deville and Troost weighed a flask of the vapour, opened and sealed again at each temperature, at 747 to 764 mm of mercury. The curve is for 1 bar. For the twelve measurements up to 135 °C the root-mean-square difference from the curve is 0.013. No constant was fitted here, but we did not check how far the modern tables themselves rest on measurements of this equilibrium. At 154 and 183 °C the densities are about 1% below that of pure NO₂. Deville and Troost warned that a little air left in the flask would make the density slightly too low, and that this could not be checked. They judged that almost all of it had gone, and called differences of this size negligible, given the errors of such measurements.
**Reading them as an extent came later.** Deville and Troost themselves held that such densities allow no conclusion about the make-up of the vapour, and they rejected Wurtz’s view that the substance dissociates. The formula $\xi=3.179/D-1$ for one mole is the one van ’t Hoff used.`,
      viz: extentViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'ΔᵣG = ΔᵣG° + RT ln Q',
      deps: ['pchem-7.1', 'pchem-5.4'], see: ['pchem-3.14', 'pchem-5.8', 'thermo-4.15'], tags: ['reaction quotient', 'spontaneity', 'standard state'],
      refs: [unread('Atkins Focus 6'), unread('M–S ch. 26'), RULES, `${TABLES}: N-007, N-032, NH₃ (H-083)`],
      links: { 'recommended symbols': IUBMB, 'table for NH₃': JANAF('H-083'), 'table for N₂O₄': JANAF('N-032') },
      statement: String.raw`For a reaction among ideal gases at temperature $T$, with partial pressures $p_i$ and the standard pressure $p^\circ$ = 1 bar,
$$\Delta_rG=\Delta_rG^\circ+RT\ln Q,$$
$$Q=\prod_i\left(\frac{p_i}{p^\circ}\right)^{\nu_i}.$$
$Q$ is the **reaction quotient** of the mixture as it is now. $\Delta_rG^\circ$ is the value when every gas stands at 1 bar; it depends on $T$ only. For real mixtures the activities $a_i$ take the place of $p_i/p^\circ$.
The reaction runs forward if $\Delta_rG<0$ and backward if $\Delta_rG>0$. The sign of $\Delta_rG$ decides, not the sign of $\Delta_rG^\circ$. With $K=e^{-\Delta_rG^\circ/RT}$ the rule is: forward for $Q<K$, backward for $Q>K$, rest for $Q=K$.`,
      idea: String.raw`In an ideal-gas mixture each gas has the chemical potential $\mu_i=\mu_i^\circ+RT\ln(p_i/p^\circ)$, as if it were alone at its partial pressure (5.4). Put this into $\Delta_rG=\sum\nu_i\mu_i$ (7.1). The standard parts add up to $\Delta_rG^\circ$. The logarithms add up to the logarithm of a product, and that product is $Q$.
Each gas thus pushes with $\nu_iRT\ln(p_i/p^\circ)$. A product at low pressure and a reactant at high pressure push forward. A gas at 1 bar pushes neither way. The numbers $\nu_i$ count: for N₂ + 3 H₂ ⇌ 2 NH₃ a tenfold change of the hydrogen moves $\Delta_rG$ three times as far as a tenfold change of the nitrogen.
The ratio of the two gases alone does not fix $Q$. For N₂O₄ ⇌ 2 NO₂ at equal pressures, $Q$ is that pressure in bar. So a one-to-one mixture runs backward at 0.5 bar each and forward at 0.1 bar each.`,
      caption: String.raw`**Any mixture:** set the two pressures, or tap the map. On the black line $\Delta_rG=0$; the green path shows where a closed vessel comes to rest, always on that line. Every mixture also lies on the straight line on the right. Now set both gases to 1 bar, then both to 0.1 bar: the direction turns round, although the mixture is one to one both times. Switch on “judge by $\Delta_rG^\circ$ alone”: in the hatched part of the map that rule names the wrong direction. Heat the gas and see the black line move. At 325 K $\Delta_rG^\circ$ changes sign, and the hatching jumps to the other side.
**Who pushes?** At 298 K $\Delta_rG^\circ$ for ammonia is −32.7 kJ/mol, yet the mixture you find here runs backward. Raise the hydrogen until the sum turns negative. Then put the hydrogen back to 0.01 bar and raise the nitrogen instead: it takes far more.`,
      scope: String.raw`**What it assumes.** Ideal gases, one temperature throughout, and a reaction that has not changed the pressures yet: $\Delta_rG$ holds for the present mixture, per mole of reaction as written. If a gas is absent, $\ln Q$ is infinite and the reaction can only make that gas.
**What it does not say.** It gives a direction, not a speed. Nitrogen and hydrogen at room temperature do not visibly react, although $\Delta_rG$ is strongly negative in most mixtures.
**The closed vessel** is computed at fixed volume and temperature, from $Q=K$ and the count of atoms. The sign rule is the same there, because the slope of the Helmholtz energy at fixed volume is also $\sum\nu_i\mu_i$.
**Data.** NIST-JANAF values for all gases. For N₂O₄ ⇌ 2 NO₂ the enthalpy 57.11 kJ/mol is taken as constant between 270 and 400 K. For ammonia the table gives $\log_{10}K_f$ = 2.867, −0.501 and −2.029 at 298.15, 500 and 700 K for one mole of NH₃; the equation here makes two. At 10 bar the gases would no longer be ideal, and N₂O₄ would partly be liquid at the lower temperatures; this part of the map is a calculation.`,
      viz: quotientViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'ΔᵣG° = −RT ln K',
      deps: ['pchem-7.2'], see: ['thermo-4.15', 'pchem-3.13', 'pchem-3.9'], tags: ['equilibrium constant', 'standard Gibbs energy', 'uncertainty'],
      refs: [unread('Atkins Focus 6'), unread('M–S ch. 26'), RULES, `${TABLES}: NH₃ (H-083)`],
      links: { 'recommended symbols': IUBMB, 'table for NH₃': JANAF('H-083') },
      statement: String.raw`Let a reaction be at equilibrium at temperature $T$. Then its quotient $Q$ has one definite value, the **equilibrium constant** $K$, and
$$\Delta_rG^\circ=-RT\ln K,$$
$$K=e^{-\Delta_rG^\circ/RT}.$$
$K$ depends on the temperature, on the standard state and on the way the equation is written, but not on the starting mixture. Multiply the equation by $s$, and $\Delta_rG^\circ$ becomes $s\,\Delta_rG^\circ$ while $K$ becomes $K^s$. Turn it round, and $K$ becomes $1/K$.
A factor of ten in $K$ always costs the same energy,
$$RT\ln10,$$
which is 5.708 kJ/mol at 298.15 K and 9.57 kJ/mol at 500 K.`,
      idea: String.raw`Set $\Delta_rG=0$ in $\Delta_rG=\Delta_rG^\circ+RT\ln Q$ (7.2). The mixture that satisfies it has $\ln Q=-\Delta_rG^\circ/RT$, and the right-hand side knows nothing of the start.
So a table of standard Gibbs energies, made from heats and entropies, predicts how far a reaction goes that nobody has run. And the other way round: count the molecules at equilibrium and you have $\Delta_rG^\circ$. The exponential works for the first direction like a magnifier. An error of 1 kJ/mol already changes $K$ at 298 K by a factor of 1.50.
For the second direction it is a wall. If $K$ is $10^{10}$, almost no reactant is left to count. Among $N$ molecules one of the rarer kind is expected only while $\abs{\Delta_rG^\circ}$ is below about $RT\ln N$. For ten thousand molecules this is 22.8 kJ/mol. Beyond it, one needs a more sensitive method or a way round, through other reactions whose $\Delta_rG^\circ$ add up to the one wanted.`,
      caption: String.raw`**Turn the dial:** the reaction is A ⇌ B, so $K$ is the ratio of B to A. Move $\Delta_rG^\circ$ by 5.7 kJ/mol: one power of ten. A few such steps, and the thousand molecules look all alike. Heat the mixture: the same $\Delta_rG^\circ$ now gives a $K$ closer to 1. Set the error to 4.2 kJ/mol, one kilocalorie: $K$ is uncertain by a factor of 5.4 either way at 298 K.
**Count molecules:** 400 imaginary experimenters each count a sample. Near zero the results lie close together. Move the true value towards the red zone: the spread grows, and more and more of them find no A at all. Then count more molecules.
**Rewrite the equation:** pick another form. $K$ and $\Delta_rG^\circ$ change together along one line, and the mixture stays. Then switch on “forget to change K” (offered for every form but the first).`,
      scope: String.raw`**The dial.** A and B are ideal and have the same number of molecules, so pressure does not enter. When the temperature moves, $\Delta_rG^\circ$ stays where you set it; for a real reaction it would change too (7.9). The grid shows the expected share to the nearest whole molecule. A real sample would scatter around it.
**The count** is a simulation: each molecule is A or B by chance with the equilibrium share, as in a sample taken from a large vessel. Errors of the instrument are left out, so real measurements do worse. Below a mean of 200 the rarer kind is drawn from the exact binomial law, above it from the normal approximation. The ink curve is a rule for small errors and fails near the red zone.
**The rewritten equation** uses the NIST-JANAF table for ammonia, 298 to 1,000 K, with ideal gases. Haber and many later authors used the form with one NH₃. When you read a value of $K$, look for the equation and for the standard pressure that go with it (7.5).
**Dimension.** $K$ is a pure number, because each pressure is divided by $p^\circ$ first.`,
      viz: constantViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'Why equilibrium lies between pure reactants and products',
      deps: ['pchem-7.1', 'pchem-5.4'], see: ['pchem-5.9', 'pchem-6.7', 'thermo-4.15', 'thermo-4.12'], tags: ['mixing', 'entropy', 'decomposition', 'lime'],
      refs: [unread('Atkins Focus 6'), 'Le Chatelier 1884, C. R. Acad. Sci. 99: 786–789, points 5 and 6 on p. 788 (read)', 'Robie & Hemingway 1995, U.S. Geological Survey Bulletin 2131: tables for calcite, lime and carbon dioxide'],
      links: { 'USGS tables': USGS, 'Le Chatelier 1884': LC },
      statement: String.raw`Let reactants and products **share one phase** in which they mix ideally. At fixed $T$ and $p$ the Gibbs energy along the reaction is a straight line plus the mixing term. For A ⇌ B, one mole in all, with a share $x$ of B:
$$G=G_A+x\,\Delta_rG^\circ+RT\left[x\ln x+(1-x)\ln(1-x)\right].$$
The slope $\Delta_rG^\circ+RT\ln\frac{x}{1-x}$ falls to $-\infty$ at pure A and rises to $+\infty$ at pure B. So $G$ has **exactly one lowest point, and it is never at an end**, however large $\Delta_rG^\circ$ is.
If nothing mixes, as with pure solids and a gas held at a fixed pressure, the line stays straight. Then the reaction runs to one end, unless the slope is exactly zero.`,
      idea: String.raw`The first few molecules of B in a sea of A can be in so many places that they gain entropy without limit per mole: that is the $\ln x$. No finite price $\Delta_rG^\circ$ can outweigh it, only push the balance closer to the end. The same holds at the other end for the last few molecules of A.
The law has a natural limit. At 298 K, $\Delta_rG^\circ$ = −136 kJ/mol leaves about one molecule of A in a whole mole. Beyond that, “some A is left” is only a statement about averages.
Ideal mixing is not needed. If A and B avoid each other, a term $RT\chi x(1-x)$ is added. It may give two valleys, but its slope is finite at the ends, so the logarithm still wins there.
For CaCO₃ ⇌ CaO + CO₂ the two solids do not mix. Along the way neither they nor a gas at fixed pressure change their state: only the amounts change, and $G$ is straight. In a closed vessel the pressure of the CO₂ grows with the reaction, and that can stop it.`,
      caption: String.raw`**Mix or keep apart:** move the share of B and look at the slope. Its line on the right crosses zero. Now keep A and B apart: the slope is the same everywhere, and nothing stops the reaction. Mix again and push $\Delta_rG^\circ$ to −100 or +100 kJ/mol. On the left the bottom seems to sit at the end; on the right, where the ends are stretched, it still lies inside.
**A and B avoid each other:** with $\chi$ above 2 and a small $\Delta_rG^\circ$ there are two valleys, and still none at an end. Lower $\chi$ below 2, or raise $\Delta_rG^\circ$, until one is left.
**Solids: the lime kiln:** the line is straight. Raise the CO₂ pressure past the black curve and the end changes from all lime to no lime. The button gives the one pressure where the line is flat. Then close the vessel: now the reaction can stop part of the way. Make the vessel very large and it runs to the end again.`,
      scope: String.raw`**The usual sentence is too broad.** “No reaction goes to completion” holds where reactants and products share a phase. Le Chatelier made this distinction in 1884: changes of an equilibrium are gradual, they wrote, in all systems whose parts are not merely side by side but form homogeneous mixtures, and total where the parts keep their condensation; the examples include melting ice and CaO,CO₂ (points 5 and 6). “Total” holds there for a fixed CO₂ pressure other than the one of equilibrium.
**Not entropy alone.** Where the minimum lies depends on $\Delta_rG^\circ$ and, if the number of gas molecules changes, on the pressure: by the numbers of 7.1, 52% of N₂O₄ is split at 0.1 bar and 6% at 10 bar, at 25 °C.
**The wall** between A and B is a thought experiment at 298.15 K. In the second mode the gas is one uniform phase; for $\chi$ > 2 it could also separate into two (6.7). The higher valley is a resting place only as long as it does not. When $\Delta_rG^\circ=0$ both valleys are equally deep.
**The kiln.** $\Delta_fG^\circ$ comes from the USGS tables every 100 K, 800 to 1,200 K, with straight lines between. They give 1 bar of CO₂ at 1,161 K (888 °C). The solids are taken as pure and without volume, the gas as ideal, and speed is left out: a real kiln must be hotter to work fast. In the closed vessel temperature and volume are fixed, so the Helmholtz energy $A$ replaces $G$.`,
      viz: betweenViz,
    },
  ],
};
