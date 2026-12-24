// Quantum mechanics, chapter 10, part d: 10.11, 10.13 and 10.14. Views in ch10d.viz.js, models in ch10d.model.shared.js, our own tables in ch10d.data.shared.js.
import { bandsViz, exchangeViz, gasViz } from './ch10d.viz.js';

const guide = (s) => `${s} (syllabus guide; not read for this page)`, WIKI = 'https://en.wikipedia.org/wiki/', ARXIV = 'https://arxiv.org/pdf/', IOFFE = 'https://www.ioffe.ru/SVA/NSM/Semicond/';

export default {
  collection: 'qm', chapter: 10,
  items: [
    {
      num: '10.11', kind: 'Model', name: 'Free electron gas',
      deps: ['qm-10.3', 'qm-8.1'], see: ['cm-1.1', 'thermo-8.9', 'thermo-8.14', 'qm-10.13'], tags: ['Fermi gas', 'degeneracy pressure', 'metals'], credit: 'Fermi, 1926; Dirac, 1926',
      refs: [guide('Griffiths §5.3'), 'Fermi 1926, On the quantization of the monoatomic ideal gas, English by A. Zannoni, arXiv cond-mat/9912229 (pp. 1–4)', 'Pauli 1946, Nobel lecture (printed p. 33)', 'Wikipedia: Elastic properties of the elements; Lattice constant; Lithium, Sodium, Potassium, Rubidium, Caesium'],
      links: { 'Fermi’s paper in English': ARXIV + 'cond-mat/9912229', 'Pauli’s lecture': 'https://www.nobelprize.org/uploads/2018/06/pauli-lecture.pdf', 'measured stiffness': WIKI + 'Elastic_properties_of_the_elements_(data_page)', 'lattice constants': WIKI + 'Lattice_constant', sodium: WIKI + 'Sodium' },
      statement: String.raw`Put $N$ electrons in a cube of volume $V$ and let them ignore each other. Each wave $\mathbf k$ holds two of them, one for each spin. At zero temperature the lowest waves are filled. For large $N$ they form a ball in $k$-space whose radius depends only on the density $n=N/V$:
$$k_F=(3\pi^2n)^{1/3},\qquad E_F=\frac{\hbar^2k_F^2}{2m}.$$
The mean energy is $\tfrac35E_F$, and the gas presses on its walls even at absolute zero:
$$P=\tfrac25\,n\,E_F\ \propto\ n^{5/3}.$$
Its bulk modulus (resistance to squeezing) is $\tfrac53P$. This assumes a uniform gas of slow, independent particles. Without spin, $3\pi^2$ becomes $6\pi^2$.`,
      idea: String.raw`**Why squeezing costs energy.** In a smaller cube every wave is shorter. All energies in a cube grow as $V^{-2/3}$, so
$$P=-\frac{dE}{dV}=\frac{2E}{3V}.$$
This holds for *any* number of particles at zero temperature, and for bosons too. The power $5/3$ is therefore not the mark of the exclusion principle.

**What exclusion adds is the size.** Bosons may all share the lowest wave. In a large box that wave has almost no energy. Electrons must stack up to $E_F$, however large the box. Their energy per particle depends on density alone.

**Why a ball.** The allowed $\mathbf k$ form a cubic grid with one state in each cell of volume $(2\pi)^3/V$. Filling the grid from the centre gives a ball: $2\cdot\tfrac43\pi k_F^3\,V/(2\pi)^3=N$. With few electrons it is ragged.

**History.** In 1926 Fermi took Pauli’s rule from the atom to a gas: at most one molecule for each set of quantum numbers. For the counting he used a harmonic trap, not a box. Dirac reached the same statistics in that year.`,
      caption: String.raw`**Squeeze the cold box:** set the room to 80, then to 40. The grid of waves spreads, and the pressure grows 3.17-fold. The lines for electrons and for fermions without spin are parallel to the law. Step through the full shells: the ball gets rounder, its radius stays. Now choose bosons: with joined faces they do not press at all. Take hard walls: now the bosons have a line too, lower but with the same slope. Raise the number to 2,000: the energy of the bosons sinks towards zero. Choose electrons again: theirs stays near the green line, a little above it because of the walls. **Warm it:** at 0.1 of the Fermi temperature the electron pressure is only 4% above its value at zero, while a classical gas would have a quarter of that value. Slide up to 1.5: in proportion, the gases draw together. Electrons press 7% more than a classical gas, bosons 15% less. **Real metals:** go through them. The law comes near for K, Rb and Cs. For Al it is three times too high, for Cu half the measured value. Count one electron per atom in Al: now it is too low.`,
      scope: String.raw`**Metals.** The stiffness of the gas alone is within 20% of the measured one for K, Rb and Cs, 35% too high for Na, and off by a factor of 2 to 3 for Li, Cu and Al. The attraction of the ions and the repulsion between electrons are left out. A free metal does not fly apart, so other forces must balance the electron pressure; agreement in one number is no proof of the model. Lattice constants (near room temperature) and moduli were taken from Wikipedia, a secondary source.

**The box.** With hard walls the surface is felt for long: the mean energy of 1,030 electrons is $0.72\,E_F$, against $0.60\,E_F$ with joined faces. The pressure shown is a real squeeze: the energy of all particles at two volumes that differ by 0.02%. The gold dots mark a top shell that is only partly filled; which of its waves are taken is then open. The dots are a cut, not the whole ball; with hard walls all $k$ are positive and an eighth of a ball appears.

**Heat.** The curves come from numerical Fermi and Bose integrals for a very large gas. The bosons are thought particles with the mass of the electron and no spin; their curve bends at 0.69 of the electrons’ Fermi temperature, where they begin to condense. Copper melts long before its electrons leave the cold regime: its Fermi temperature is about 82,000 K.

**Elsewhere.** White dwarfs, where the same pressure holds up a star and electrons become fast, are the subject of 10.12. The Fermi ball of a metal in detail: see cm-1.1.`,
      viz: gasViz,
    },
    {
      num: '10.13', kind: 'Model', name: 'Bands: metals, insulators, semiconductors',
      deps: ['qm-10.11', 'qm-9.8'], see: ['cm-1.6', 'cm-4.2', 'thermo-8.13', 'cm-4.4', 'qm-9.10'], tags: ['band theory', 'semiconductors', 'insulators'], credit: 'Bloch, Peierls and A. H. Wilson, 1931 and before',
      refs: [guide('Griffiths §5.3'), 'Harrow, MIT 8.06 (2016), chapter 4, pp. 20–21', 'Ioffe Institute, NSM archive: silicon, germanium, gallium arsenide, diamond', 'Computer History Museum, 1931: The Theory of Electronic Semi-Conductors is published', 'arXiv 1411.4372, The Mott criterion (p. 10)', 'arXiv 2001.11436, Doped NiO (pp. 1–2)', 'Wilson 1931; de Boer and Verwey 1937; Mott and Peierls 1937 (not read; known from the sources above)'],
      links: { 'MIT notes on bands': 'https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2016/6e02558ecf4b7af37d2cdff550fc0f71_MIT8_06S16_chap4.pdf', 'silicon (Ioffe)': IOFFE + 'Si/bandstr.html', 'germanium (Ioffe)': IOFFE + 'Ge/bandstr.html', 'gallium arsenide (Ioffe)': IOFFE + 'GaAs/bandstr.html', 'diamond (Ioffe)': IOFFE + 'Diamond/bandstr.html', 'Wilson in Leipzig': 'https://www.computerhistory.org/siliconengine/the-theory-of-electronic-semi-conductors-is-published/', 'where bands fail': ARXIV + '1411.4372', 'nickel oxide': ARXIV + '2001.11436' },
      statement: String.raw`Take independent electrons in a perfect crystal with $N$ cells, each band open to both spins. A band then has room for $2N$ electrons. At zero temperature, under a weak steady push:

- a **partly filled** band carries current: a **metal**;
- a **full** band carries none. If all bands are full or empty, with a gap between, the crystal is an **insulator**.

An **odd** number of electrons per cell therefore means a metal. An **even** number permits an insulator but does not ensure one: bands may overlap.

In a pure crystal heat lifts some electrons over the gap $E_g$:
$$n_i=\sqrt{N_cN_v}\;e^{-E_g/2kT}.$$
With a small gap this is a **semiconductor**. The border to insulators is one of degree.`,
      idea: String.raw`**Why a full band is idle.** A push raises every $k$ by the same amount. An electron leaving the zone on one side is the same as one entering on the other. A full band looks as before. The velocities $dE/d(\hbar k)$ add up to zero, before and after. In a partly filled band the whole group shifts, and the velocities no longer cancel.

**Why two per cell.** A crystal of $N$ cells has $N$ values of $k$ in each band, and each takes two spins.

**Why even is not enough.** On a chain the bands follow one another and never overlap. In a plane the top of the first band and the bottom of the second lie at *different* $k$. In our square crystal the energies of the two directions add, so the first band ends at $2E_1^{\max}$ and the second begins at $E_1^{\min}+E_2^{\min}$. The chain may have a gap while the square has none.

**Why half the gap.** Lifting one electron makes two carriers, the electron and the hole it leaves. The product of their numbers has the factor $e^{-E_g/kT}$. In a pure crystal the two are equal, so each gets the square root.`,
      caption: String.raw`**A chain:** with one electron per cell the push moves the orange dots, and current flows. Slide to 2: all dots move, some re-enter on the other side, and the current is zero. At 2.5 it is back. Return to 2 and lower the barrier to 0: the gap is gone, and so is the insulator. **A square crystal:** put the barrier back to 10. There are two electrons per cell and the chain insulates, yet in the square some fill waves outside the thick frame (orange): a metal. Raise the barrier: above 14.1 the bands part and the frame is exactly full. Try four electrons, then six: only near the end of the slider does six insulate. **Heat:** compare the four crystals at 300 K, then warm silicon. Choose diamond: the same law, but almost no carriers. Go back to silicon at 300 K and add 10¹⁵ donors: now ten kelvin more change next to nothing.`,
      scope: String.raw`**The rule rests on** independent electrons and bands that hold both spins. It fails for some oxides that band theory calls conductors: de Boer and Verwey pointed them out in 1937, and Mott and Peierls answered with the repulsion between electrons. Nickel oxide is the standard example. Its partly filled d shell should conduct; it insulates.

**The chain** is the one of 9.8: barriers of width 0.3 cell, energies in units $\hbar^2/2ma^2$ (0.42 eV for cells of 3 Å). The current is that of a very long chain, summed exactly from the bands; the 24 dots illustrate it. The push is taken as too weak to throw electrons over a gap, however small. With no barrier there is no gap, and they run on. Scattering, which limits a real current, is absent.

**The square crystal** has the potential $V(x)+V(y)$, a special case that can be solved. The overlap closes at a barrier of 14.1. With four electrons the bands that matter are $E_1(k_x)+E_2(k_y)$ and $E_2(k_x)+E_1(k_y)$. They cover the same range of energies, so they overlap at any height.

**Carriers.** The curves follow formulas of the Ioffe archive, not new measurements. For Ge, Si and GaAs the gap shrinks with heat as the archive states. For diamond the archive gives only rough values and a gap of 5.46 to 5.6 eV; we use 5.5 eV throughout. Our silicon value at 300 K is $8.7\times10^9$; the archive prints $10^{10}$. The line for “any gap” gives both carriers the mass of a free electron.

**Carriers are not yet conduction.** That also needs their mobility, which in metals falls with heat; in doped crystals too it usually falls near room temperature (general knowledge, not from the sources above). Donors are assumed to have all given their electron. A. H. Wilson, working in Leipzig in 1931, put the peculiar properties of semiconductors down to such impurities.`,
      viz: bandsViz,
    },
    {
      num: '10.14', kind: 'Model', name: 'Exchange interaction and the Heisenberg model',
      deps: ['qm-10.8', 'qm-7.16'], see: ['cm-5.2', 'cm-5.3', 'cm-5.5'], tags: ['exchange', 'magnetism', 'spin chain'], credit: 'Heisenberg, Dirac, 1926–1929; Bethe, 1931 (chain)',
      refs: [guide('Griffiths §5.1'), 'Karbach & Müller, Introduction to the Bethe Ansatz I, arXiv cond-mat/9809162 (pp. 1, 6–7)', 'Karbach, Hu & Müller, Introduction to the Bethe Ansatz II, arXiv cond-mat/9809163 (pp. 2–3, 9)', 'Lieb, The Hubbard model: some rigorous results and open problems, arXiv cond-mat/9311033 (pp. 1, 6)', 'Coldea and others, La₂CuO₄, arXiv cond-mat/0006384 (p. 1)', 'Lake and others 2013, KCuF₃, arXiv 1307.4071 (pp. 1–3)', 'Hammar and others 1998, copper pyrazine dinitrate, arXiv cond-mat/9809068 (p. 1)', 'NIST Atomic Spectra Database, helium levels', 'Heisenberg 1928; Dirac 1929; Bethe 1931; Lieb & Mattis 1962 (not read; known from the sources above)'],
      links: { 'the chain, part I': ARXIV + 'cond-mat/9809162', 'the chain, part II': ARXIV + 'cond-mat/9809163', 'Lieb’s review': ARXIV + 'cond-mat/9311033', 'La₂CuO₄': ARXIV + 'cond-mat/0006384', 'KCuF₃': ARXIV + '1307.4071', 'copper pyrazine dinitrate': ARXIV + 'cond-mat/9809068', 'helium levels (NIST)': 'https://physics.nist.gov/asd' },
      statement: String.raw`Two electrons repel each other by a force that ignores spin. Still their energy depends on spin, because a singlet is symmetric in the two places and a triplet antisymmetric. Keep one singlet and one triplet level. On these states the energy is exactly
$$H=\text{const}-J\,\mathbf S_1\!\cdot\mathbf S_2,$$
$$J=E_{\text{singlet}}-E_{\text{triplet}}.$$
**Both signs occur.** $J>0$ favours parallel spins, $J<0$ opposite ones. (Spins are in units of $\hbar$; some authors write $-2J$.)

The **Heisenberg model** gives many spins this coupling:
$$H=-J\sum_{\text{neighbours}}\mathbf S_i\cdot\mathbf S_j.$$
In a long chain of spins ½ with coupled neighbours no lasting order survives at any $T>0$, for either sign. For $J<0$ there is none even at $T=0$.`,
      idea: String.raw`**The numbers $-\tfrac34$ and $\tfrac14$.** These are the values of $\mathbf S_1\cdot\mathbf S_2$ in the singlet and the triplet. They differ by 1, so one coefficient $J$ reproduces any splitting.

**Where parallel wins.** In a triplet the two electrons are never at the same place. If both kinds of state use the same two orbitals, this saves repulsion, as in the excited levels of helium (10.8).

**Where opposite wins.** In a singlet both electrons may use the smoothest wave, which has no nodes. The lowest state of *two* electrons in any fixed potential, without a magnetic field, is therefore a singlet. Parallel spins as the lowest state of all need more than two electrons.

**Why up-down-up-down is not the answer.** For $J<0$ the coupling contains $S_i^+S_j^-+S_i^-S_j^+$, which swaps neighbours: ↑↓ becomes ↓↑. A rigid pattern gives $-\tfrac14$ for each spin. Letting pairs swap gives down to $-\tfrac38$, but wipes out the pattern. The true state finds a compromise with energy
$$\left(\tfrac14-\ln2\right)|J|=-0.4431\,|J|$$
for each spin of an endless chain (Hulthén, by Bethe’s method).

**Why heat wins in a chain.** One turned stretch costs the same energy however long it is. In a long chain there is always room for many.`,
      caption: String.raw`**Two electrons:** try to bring the triplet below the lowest singlet, with the wall, the repulsion and the tilt. It cannot be done; a high wall only makes $J$ small. Now compare with the next singlet, as in excited helium: $J$ is positive. Set the repulsion to 0: that $J$ vanishes. **A ring, warmed:** 10 spins with $J>0$. At temperature 0 all go with the gold one. At 0.2 the far side has already lost two thirds of it. Look at the right chart: larger rings lose more. Change the sign: the agreement alternates. Go to 0: even there the far side agrees less than the neighbours, and larger rings lose more. **How low can it go?** Let the pairs of the trial flip, from 0 to 50%. The energy falls from −0.250 to −0.375, and the gold dots at long range sink to zero. The true state lies lower still and keeps a fading pattern. Make the ring longer: the up-down patterns become a small part of it.`,
      scope: String.raw`**The two electrons** live on a line of 17 places in a box 6 Å wide, a model and not a molecule. Their repulsion is that of two charges, softened within 0.5 Å. All states of the 17 places are kept. For an open chain with hopping between neighbours Lieb’s review states the ordering as a theorem (Lieb and Mattis), for any repulsion. With other softening or more places $J$ changes in size.

**Chart of sizes.** Helium: 1s2s levels of the NIST tables. La₂CuO₄: about 136 meV, KCuF₃: 33.5 meV, copper pyrazine dinitrate (CuPzN): 0.90 meV; all three prefer opposite spins. These papers write the coupling with the other sign. The lowest bar is the energy scale of two spins as small magnets 2.5 Å apart, 0.0034 meV or 0.04 K: far too weak to explain magnetism at room temperature. In oxides the coupling runs through the oxygen (superexchange; general knowledge, not sourced here).

**The rings** were solved exactly by us, up to 12 spins with heat and 20 without. Agreement is the mean of $\mathbf S\cdot\mathbf S$: at most ¼ for two spins, at least −¾. For $J>0$ and $T=0$ a ring of $N$ spins has $N+1$ lowest states, all fully parallel; the figures are their average. That order is absent in the endless chain at $T>0$ is a theorem (Mermin and Wagner; named from memory). Small rings only show the trend.

**Real chains** are never quite alone. KCuF₃ orders below 39 K through weak coupling between its chains. In two and three dimensions the answer changes; antiferromagnets with real order are the subject of cm-5.2.`,
      viz: exchangeViz,
    },
  ],
};
