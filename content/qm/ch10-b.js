// Quantum Mechanics, chapter 10, part b: 10.5, 10.6 and 10.7. Views in ch10b.viz.js, models in ch10b.model.shared.js, data in ch10b.data.shared.js.
import { bunchViz, homViz, spinViz } from './ch10b.viz.js';

const LJ = 'https://bohr.physics.berkeley.edu/classes/221/notes/identpart.pdf', MULLIN = 'https://arxiv.org/pdf/physics/0304067', JELTES = 'https://arxiv.org/pdf/cond-mat/0612278', REVIEW = 'https://arxiv.org/pdf/2006.09335', LOPES = 'https://arxiv.org/pdf/1501.03065', BOCQ = 'https://arxiv.org/pdf/1301.7093', LYONS = 'https://arxiv.org/abs/2312.03575', DATA = 'https://researchdata.gla.ac.uk/1524/', PAULI = 'https://www.nobelprize.org/uploads/2018/06/pauli-lecture.pdf', OMAR = 'https://arxiv.org/pdf/quant-ph/0511002', JABS = 'https://arxiv.org/pdf/0810.2399', BERRY = 'https://michaelberryphysics.wordpress.com/publications/';

export default {
  collection: 'qm', chapter: 10,
  items: [
    {
      num: '10.5', kind: 'Phenomenon', name: 'Exchange forces: bunching and antibunching',
      deps: ['qm-10.2'], tags: ['identical particles', 'bunching', 'antibunching', 'exchange'],
      refs: ['Griffiths §5.1 (syllabus guide; not read for this page)', 'Mullin & Blaylock 2003, Quantum statistics: Is there an effective fermion repulsion or boson attraction? (pp. 1–5 read)', 'Jeltes et al. 2007, Comparison of the Hanbury Brown–Twiss effect for bosons and fermions, Nature 445, 402 (arXiv version, pp. 1–5 read)'],
      links: { 'Mullin & Blaylock': MULLIN, 'Jeltes et al.': JELTES },
      statement: String.raw`Two particles that exert no force on each other sit in two orthogonal states $\psi_a,\psi_b$ of one box. Measure both places, again and again. Compare particles that can be told apart with identical bosons (symmetric in the places) and identical fermions (antisymmetric):
$$\begin{aligned}\langle(x_1-x_2)^2\rangle_{\pm}&=\langle(x_1-x_2)^2\rangle_{\text{lab}}\\&\quad\mp2\,|x_{ab}|^2,\end{aligned}$$
$$x_{ab}=\int\psi_a^*(x)\,x\,\psi_b(x)\,dx.$$
The upper sign is for bosons. If $x_{ab}\ne0$, bosons are found closer together (**bunching**) and fermions farther apart (**antibunching**).
The *mean* distance $\langle|x_1-x_2|\rangle$ is smaller for bosons than for fermions whenever $\psi_a\psi_b$ is not zero everywhere.
The name “exchange force” is old, but **no force acts**. In all three cases the energy is $E_a+E_b$.`,
      idea: String.raw`Being symmetric adds a term to the density of the pair, being antisymmetric subtracts the same term. For real states it is $\psi_a(x_1)\psi_b(x_1)\,\psi_a(x_2)\psi_b(x_2)$. At $x_1=x_2$ it is a square: it doubles the density for bosons and cancels it for fermions. The sum over all pairs of places is zero, because the states are orthogonal. So the term only **moves** pairs from one distance to another.
Which average notices this? Large distances count more in $\langle|x_1-x_2|^p\rangle$ the larger $p$ is. For $0<p<2$ the kernel $|x-y|^p$ has a fixed sign on functions with integral zero, so fermions always win. At $p=2$ the gain is $4|x_{ab}|^2$, which can vanish. Above 2 the order may turn round.
A force would change speeds. Here two free packets run through each other and their energy of motion never changes. What differs is where pairs are found, not how they are driven.`,
      caption: String.raw`**Measure pairs:** each line is one measurement. With 12 pairs the order comes out partly wrong. Press the button for 500 more a few times: the dots settle on the curves. Then put one particle in each half: all differences are gone, because the two states never overlap.
**Change the yardstick:** choose states 1 and 3. At $p=1$ fermions are farther apart. Move $p$ to 2: all three agree. Move on to 4: now the *fermions* are closer. The other panel shows why. The dashed line compares the pairs alone: fermions gain at middle distances and lose at both ends. The filled curve gives each distance $d$ its weight $d^p$. A high power makes the loss at short distances count for almost nothing, and the loss at long ones decides. With states 1 and 2 the order stays the same on the whole slider.
**Is it a force?** Without a push the energy of motion is flat for all three, though the fermions leave an empty line at distance 0. Now raise the push to 100%: the energy dips. Bosons feel it most and fermions least, since fermions are seldom close.`,
      scope: String.raw`**Conditions.** One dimension, no interaction, two orthogonal states, and a spin part that is symmetric (for example both spins alike). Electrons with opposite spins in a singlet have a *symmetric* space part and bunch in this sense. The statement on powers below 2 was argued for this page and checked by numbers; it is not quoted from a source.
**The word “force” is disputed.** Many textbooks speak of a statistical attraction or repulsion; Mullin and Blaylock list several of them, and trace a formula for it to Uhlenbeck and Gropper (1932). They ask to drop the idea “completely”: free packets are not accelerated, and for collisions without angular momentum the exclusion *removes* the effect of a real force between spinless fermions.
**Measured.** Jeltes and others dropped clouds of cold helium in one apparatus. Helium-4 (bosons) arrived bunched, helium-3 (fermions) antibunched. The detector blurs the effect by a factor of about ten. The ratio of the two contrasts came out as $2.4\pm0.2$, where about 1.5 was expected; the authors discuss why.
**This page.** The pairs are drawn by a random generator from the exact densities, up to 20,000 of each kind; the list always starts with the same 12. Numbers for the box: mean distances 0.270, 0.157 and 0.383 (labelled, bosons, fermions) for states 1 and 2. In the panel of what each distance adds, the filled curve is divided by the labelled average of $d^p$. The packets move with a push of bell shape, reach 0.4, against a packet width of 1.5 (units with $\hbar=m=1$). “Bosons most” holds for these settings, not for every force.`,
      viz: bunchViz,
    },
    {
      num: '10.6', kind: 'Phenomenon', name: 'Hong–Ou–Mandel effect',
      deps: ['qm-10.5', 'waves-4.11'], see: ['qm-7.9'], tags: ['two-photon interference', 'beam splitter', 'coincidences', 'visibility'], credit: 'Hong, Ou & Mandel, 1987; theory at the same time by Fearn & Loudon; Rarity & Tapster worked on it too',
      refs: ['Sakurai ch. 7 (syllabus guide; not read for this page)', 'Hong, Ou & Mandel 1987, Phys. Rev. Lett. 59, 2044–2046 (not read; known from the review below)', 'Bouchard et al. 2020, Two-photon interference: the Hong–Ou–Mandel effect (pp. 1–3, 5 and 8 read in part)', 'Lopes et al. 2015, Atomic Hong–Ou–Mandel experiment (pp. 2–5 read in part)', 'Bocquillon et al. 2013, Coherence and indistinguishability of single electrons (pp. 2–7 read in part)', 'Lyons et al. 2023, Fluorescence Lifetime Hong–Ou–Mandel Sensing (pp. 2–5 read) and its data set'],
      links: { 'review, 2020': REVIEW, 'with atoms': LOPES, 'with electrons': BOCQ, 'Lyons et al.': LYONS, 'Glasgow data': DATA },
      statement: String.raw`One photon enters each side of a lossless beam splitter that reflects the share $R$ and lets $T=1-R$ through. Let $|g|^2$ say how alike the two are in time, colour, polarisation and shape: 1 for no difference, 0 for perfectly distinguishable. The chance to find **one on each side** afterwards is
$$P_{11}=T^2+R^2-2RT\,|g|^2 .$$
For a 50:50 splitter and photons that are fully alike, $P_{11}=0$: **both always leave together**. Distinguishable photons give $\tfrac12$. When the delay between them is scanned, the coincidences dip.
Two ordinary light waves with a random phase between them also give a dip, but never below **half** of the level outside.
Ideal fermions have $+2RT|g|^2$. Fully alike, they always leave on different sides.`,
      idea: String.raw`There are two ways to end with one on each side: both pass, or both bounce. If nothing tells the photons apart, these two ways lead to *the same* final state. Then amplitudes add, not chances. A splitter without loss forces opposite signs, $T$ and $-R$ (the minus is the one in the Stokes relations, waves-4.11). So $P_{11}=(T-R)^2$, which is zero for equal shares. For fermions the exchange turns the minus into a plus, and $(T+R)^2=1$.
If a delay lets you tell who is who, the two ways become different events and their chances add. How much they overlap sets the depth. The width of the dip is thus given by the length of the light pulses in time, a few dozen micrometres of path, not by the wavelength.
Ordinary waves know no such pairs. Behind the plate the two beams swing against each other with the phase: one gains what the other loses. Averaged over all phases, their product falls to one half at best.`,
      caption: String.raw`**Send pairs:** send 1,000 pairs that can be told apart: about half end with one on each side. Choose photons: never. Choose fermions: always. Back to photons, make the two less alike, or let the plate reflect 30% only: the two ways no longer cancel.
**Scan the delay:** first set $R$ back to 50%. Bring the delay to 0: photons fall to zero, ordinary waves stop at the dashed line. Widen the filter: the dip gets narrower. Turn one polarisation to 45°: the photon dip is only 50% deep and proves nothing any more. At 90° it is gone.
**A measured dip:** real counts from Glasgow. The dip is lopsided, because dye light starts suddenly and fades slowly. The page opens with 1.6 ps, the value the paper gives for the dye it names. Move the slider until the gold curve fits.`,
      scope: String.raw`**What a dip proves.** A dip alone proves nothing; more than 50% rules out ordinary waves with random phase. The curves are ideal: bell-shaped colour spectrum around 810 nm, slow detectors, no stray counts. Then a 10 nm filter gives a dip 137 fs wide, or 41 µm of path. Real dips do not reach zero. In the plot the levels are divided by the level far from the dip; for the waves we take equal strength on both sides, which gives the deepest dip.
**Not only light.** Lopes and others saw the dip with helium atoms, 65 ± 7% deep. Bocquillon and others sent single electrons against each other and saw a “Pauli dip”. That is a dip in the *noise* of the current. It comes from electrons leaving on different sides, so it is the opposite of a dip in coincidences.
**History.** The review of 2020 names three groups that worked on it independently and does not say who was first.
**The Glasgow data** (CC BY 4.0) mix the glow of a dye with a laser pulse. In these files the dip is under 1% deep. It serves as a clock. We divided by the single counts, averaged in 200 steps and fitted a sudden start with a fading tail, blurred by a bell-shaped pulse. The ranges allow about two standard errors, after stretching the errors where even the best curve misses more than chance allows (0.6 nm: 1.3 per free value). The page takes the root of the rise in misfit, after this stretching, as the distance in standard errors; up to two “fits”, above three “does not fit”. Beyond 48 ps the 0.6 nm counts rise for a reason we do not know; those points, for both filters, are shown but not used. With them the best values move by less than 1 ps.
**A puzzle in the files.** The paper names Allura Red, 1.6 ps, for this figure. Both files say about 5 to 7 ps, close to the paper’s 6.23 ps for the dye 4-DASPI. In the archive the 0.6 nm file is identical to the three files that should hold three different dyes. The depths do not match the paper either. In its printed figure the 0.6 nm dip is about 9% deep and the 10 nm dip, drawn ten times enlarged, about 0.7% (both read off by eye); the text calls the second about ten times smaller. The files give 0.80% and 0.43%. So the 0.6 nm file is probably not the curve printed there. We take it for a mix-up in the archive; we have not asked the authors.`,
      viz: homViz,
    },
    {
      num: '10.7', kind: 'Theorem', name: 'Spin–statistics connection',
      deps: ['qm-10.1', 'qm-7.8'], see: ['qm-7.7'], tags: ['spin', 'statistics', 'locality', 'quantum fields'], credit: 'Markus Fierz, 1939; Wolfgang Pauli, 1940 (free fields)',
      refs: ['Sakurai ch. 7 (syllabus guide; not read for this page)', 'Pauli 1946, Exclusion principle and quantum mechanics, Nobel lecture (pp. 27–41 read in part)', 'Omar 2005, Indistinguishable particles in quantum mechanics (pp. 12–15 read)', 'Jabs, Connecting spin and statistics in quantum mechanics (pp. 2–3 read)', 'Littlejohn, Physics 221B Notes 29, Identical particles (secs. 1–7 read)', 'Fierz 1939 and Pauli 1940, Phys. Rev. 58, 716–722 (not read; known from the works above)'],
      links: { 'Pauli’s Nobel lecture': PAULI, Omar: OMAR, Jabs: JABS, Littlejohn: LJ, 'Berry’s list of papers': BERRY },
      statement: String.raw`Particles of **whole** spin are bosons, particles of **half-odd** spin are fermions. This is a theorem of quantum *field* theory. It needs
(a) laws that are the same for all steadily moving observers (relativity) and a vacuum that looks the same to all of them;
(b) an energy that is **bounded below**;
(c) fields that commute or anticommute at places too far apart for light (**locality**);
(d) no negative probabilities.
The proof of 1940 is for free fields. Within non-relativistic quantum mechanics the connection is a postulate (10.1).
A picture makes it plausible. Turn a pair by $180°$ about an axis through its middle. The places are exchanged, and if both spins have the same value $m$ along the axis, the spins give
$$e^{-i\pi m}\,e^{-i\pi m}=(-1)^{2j}.$$
To read this as the sign of a **swap** is an extra assumption, not a proof.`,
      idea: String.raw`*The turn.* Each particle turns by $180°$, together a full turn, and a full turn brings $-1$ for half-odd spin (7.8). But turning a pair and exchanging two labels are different operations. That they agree, without any other sign, is what a proof would have to show.
*The proof has two halves, for two reasons.* A field is built from steps that add or remove one quantum. For **spin 0** use the exclusion rule: the relation between fields at two distant places is then not zero, even where light cannot pass. The order of distant measurements would matter. With the boson rule it is exactly zero there.
For **spin ½** the energy comes out as
$$H=\sum\varepsilon\,(a^\dagger a-b\,b^\dagger).$$
With the boson rule the second kind of quantum *lowers* the energy, without end. The exclusion rule gives $b\,b^\dagger=1-b^\dagger b$: the sign turns, and apart from a constant every quantum costs energy.
So one half fails by locality, the other by energy.`,
      caption: String.raw`**Turn a pair:** with spin ½ and both $m=\tfrac12$ go to 180°: factor −1. A switch appears. Turn the assumption on and off: without it the last step is missing. Try spin 1: factor 1. Go back to spin ½ and change $m_1$: the factor is 1, but now the *values* have moved along, so this is not the swapped pair. Only the green squares count, and the switch is gone.
**Spin 0: is it local?** The gold dot is a second measurement. With the boson rule the area at the sides, too far for light, is empty. Take the exclusion rule: it fills. Move the dot by distance and time and read the value.
**Spin ½: is there a floor?** Under the boson rule add quanta of the second kind: the energy sinks with every press. Switch to the exclusion rule: the same quanta now stand above zero, and repeated ones are refused.`,
      scope: String.raw`**What is shown.** The turn is an argument for plausibility. It is about particles in the same spin state and clouds that the turn carries onto each other. For two spins ½ joined to a singlet the turn gives +1, so the factor of a turn must not be read as the sign of a swap in general.
**Two simplified tests, not the whole proof.** Spin 0 is a free field with *one* dimension of space; there the values are Bessel functions, $\tfrac12J_0$ and $K_0/\pi$ of $\sqrt{|x^2-t^2|}$. Spin ½ is a free field on a ring with four momentum states and one spin direction. We subtract the constant energy of the empty state. The general theorem covers every spin and three dimensions. By Omar’s account Fierz showed in 1939 that the usual pairing works, and Pauli in 1940 that the other one does not.
**No simple proof?** Feynman wrote in 1965 of “one of the few places in physics where there is a rule which can be stated very simply, but for which no one has found a simple and easy explanation” (quoted by Jabs and by Omar). Berry and Robbins proposed a construction without relativity in 1997, and published alternatives to it in 2000. Jabs offers another way and counts more than a hundred papers since 1965. Omar notes that such claims are not undisputed. We did not read the papers of Berry and Robbins.
**Compounds.** An object made of $k$ fermions, swapped as a whole, brings $(-1)^k$. A helium-3 atom has five and is a fermion; helium-4 has six and is a boson. This holds as long as the parts are not disturbed.
**In two dimensions** other phases are possible; the theorem above is for ordinary space.`,
      viz: spinViz,
    },
  ],
};
