// Quantum mechanics, chapter 10: Identical particles (10.1–10.4). Views in ch10.viz.js, models in ch10a.model.shared.js.
import { exclusionViz, pairViz, postulateViz, slaterViz } from './ch10.viz.js';

const LJ = 'https://bohr.physics.berkeley.edu/classes/221/notes/', PAULI = 'https://www.nobelprize.org/uploads/2018/06/pauli-lecture.pdf', HEI = 'https://arxiv.org/pdf/2504.04116';

export default {
  collection: 'qm', chapter: 10, title: 'Identical particles',
  summary: String.raw`Two electrons carry no name tags. Nature adds a rule for such particles: swapping two of them leaves the state of bosons alone and reverses the sign of the state of fermions. From this sign follow the exclusion principle and the determinants that describe many fermions, and it changes how often two particles are found together, for atoms as for photons at a beam splitter. Relativistic quantum field theory ties the sign to the spin. The chapter then uses the rule: in the two families of helium levels, in the order of the periodic table, in the chemical bond, in the electron gas that resists being squeezed, in metals and insulators, and in the coupling of spins that lies behind magnetism.`,
  items: [
    {
      num: '10.1', kind: 'Postulate', name: 'Symmetrization postulate',
      deps: ['qm-5.1', 'qm-7.7'], see: ['qm-7.16', 'ladr-9.17', 'thermo-8.4', 'thermo-8.5'], tags: ['exchange', 'bosons', 'fermions'], credit: 'Heisenberg and Dirac, 1926',
      refs: ['Griffiths §5.1 (syllabus guide; not read for this page)', 'Sakurai ch. 7 (syllabus guide; not read for this page)', 'Littlejohn, Physics 221B Notes 29, Identical Particles, §§5–8', 'Pauli 1946, Nobel lecture, printed pp. 31–32', 'Gimeno and others, Heisenberg’s 1926 helium atom, arXiv:2504.04116, p. 5', 'Nakamura and others 2020, arXiv:2006.14115, p. 1', 'Wang & Hazzard, arXiv:2308.05203, pp. 1–2'],
      links: { 'notes on identical particles': LJ + 'identpart.pdf', 'Pauli’s lecture': PAULI, 'Heisenberg in 1926': HEI, anyons: 'https://arxiv.org/pdf/2006.14115', paraparticles: 'https://arxiv.org/pdf/2308.05203' },
      statement: String.raw`Let $P_{ij}$ swap **all** coordinates of particles $i$ and $j$, place and spin together. For $N$ identical particles in three dimensions, only those states occur that every swap sends to plus themselves, or every swap to minus themselves:
$$P_{ij}\Psi=+\Psi\quad\text{(bosons)},$$
$$P_{ij}\Psi=-\Psi\quad\text{(fermions)}.$$
Bosons have spin $0,1,2,\dots$; fermions have spin $\tfrac12,\tfrac32,\dots$
It is a **postulate**. The rules about states and measurements do not imply it. If the energy operator treats the particles alike, it only follows that a state stays in its class.
The probability density $|\Psi|^2$ is then the same after a swap. The converse is false: an unchanged density does not make a state symmetric or antisymmetric.`,
      idea: String.raw`**What cannot be asked.** “Is there a particle here?” has an answer. “Is it number 1?” has none. The position of particle 1 is not an observable, since the operator $x_1$ leads out of the allowed class. The middle $(x_1+x_2)/2$ is one.

**Two particles.** Swapping twice does nothing, so $P_{12}$ has the values $+1$ and $-1$ only. Every state splits into one part of each kind. A mixture of both can be written down, and nothing in the other postulates forbids it. That is what this one adds.

**Three particles.** Here a third sort of state appears. The mixed state on this page keeps its sign when 1 and 2 are swapped, yet it turns into another state when 1 and 3 are. So “two swaps are no swap” proves nothing about three particles. With $d=3$ one-particle states there are 27 states: 10 symmetric, 1 antisymmetric and 16 others. The postulate removes the 16, and leaves each kind of particle only one of the first two families.`,
      caption: String.raw`**Two particles:** at the start the state is a plain product, and its density is lopsided. Raise the phase to 90°: the density now equals its swapped copy, but the mean of the swap is still 0. Then move the mix to 0° and to 90°. Only there is the mean $+1$ or $-1$. Drag the gold point to compare any place with its mirror place.
**Three particles:** with the mixed state, try the three swaps in turn. Then choose the other states. Raise $d$ and watch the red share grow for three particles; for two there is none.
**A turning molecule:** move nucleus 1 by 180°. The nuclei have changed places. Compare odd and even $\ell$, then replace one nucleus by ¹⁴C.`,
      scope: String.raw`**Hypotheses.** Three space dimensions and a wave function with one number for each arrangement. In two dimensions other phases are possible. At filling 1/3 an interferometer showed jumps “consistent with” a braiding phase of $2\pi/3$ (Nakamura and others, 2020); the particles there are collective excitations, not elementary ones. Wang and Hazzard construct solvable spin models whose excitations are neither bosons nor fermions. No elementary particle of another kind is claimed.
**Where it comes from.** Non-relativistic quantum mechanics has to take the rule from experiment. Relativistic field theory derives it from further assumptions (10.7).
**Molecule.** That odd levels of ¹²C₂ do not exist, and that all levels occur with ¹⁴C, is quoted from Littlejohn’s notes. The energies are those of a rigid rotor, $E=B\,\ell(\ell+1)$, with $B$ belonging to each molecule. The electrons and the vibration are taken to be in states that the swap leaves alone.
**History.** Pauli credits Heisenberg with showing first that wave mechanics separates the classes. According to Gimeno and others, Heisenberg also proposed the link with Bose–Einstein counting, and its final derivation was due to Dirac. We did not read the papers of 1926.
**Model.** The two-particle state is $\cos t\,\psi_S+e^{i\varphi}\sin t\,\psi_A$, built from levels 1 and 2 of a box of length 1.`,
      viz: postulateViz,
    },
    {
      num: '10.2', kind: 'Theorem', name: 'Symmetric and antisymmetric two-particle states',
      deps: ['qm-10.1', 'ladr-9.71', 'qm-7.16'], see: ['ladr-9.17', 'qchem-3.1', 'qm-3.4'], tags: ['exchange', 'overlap', 'two-particle density'],
      refs: ['Griffiths §5.1 (syllabus guide; not read for this page)', 'Littlejohn, Physics 221B Notes 29, §5 and §8', 'Littlejohn, Physics 221B Notes 30, Helium, pp. 4–6'],
      links: { 'notes on identical particles': LJ + 'identpart.pdf', 'notes on helium': LJ + 'helium.pdf' },
      statement: String.raw`Let $a$ and $b$ be normalised one-particle states with $\langle a|b\rangle=0$. The normalised symmetric and antisymmetric states built from them are
$$\psi_\pm=\frac{a(x_1)b(x_2)\pm b(x_1)a(x_2)}{\sqrt2}.$$
At equal places
$$\begin{aligned}\psi_-(x,x)&=0,\\ |\psi_+(x,x)|^2&=2\,|a(x)b(x)|^2 .\end{aligned}$$
The second is **twice** the value for two *different* particles, one in $a$ and one in $b$.
If the states overlap, $S=\langle a|b\rangle\ne0$, then $\sqrt2$ becomes $\sqrt{2(1\pm|S|^2)}$, and the factor 2 becomes
$$\frac{2}{1+|S|^2}.$$
It is 1 for $a=b$; there $\psi_-$ is not a state at all.`,
      idea: String.raw`Square the sum. For real orbitals
$$\begin{aligned}|\psi_\pm|^2={}&\tfrac12a^2b'^2+\tfrac12b^2a'^2\\ &\pm ab\,a'b',\end{aligned}$$
where the dash marks the place $x_2$. The first two terms are what labelled particles give if we ignore the labels. The last one is **interference** between the two ways of filling $a$ and $b$. At $x_1=x_2$ it is as large as the first two together: it doubles them, or cancels them. If $a$ and $b$ never overlap, the last term is zero everywhere, and nothing distinguishes the three cases. That is why an electron here need not be antisymmetrised with one on the Moon.

**With spin** the whole state counts. Two electrons in the spin singlet, which is antisymmetric, have a symmetric state in space. They then follow the symmetric curves although electrons are fermions. In a spin triplet they follow the antisymmetric ones.

“Labelled” does not mean classical. It stands for two particles that really differ, such as two species of atom.`,
      caption: String.raw`**Guess the kind:** the source sends pairs in one of the three states. Take more pairs until one kind is left, then guess. With orbitals 1 and 2 the kinds differ more, and few pairs will do. “New source” draws a kind afresh; it may be the same one again. Then take orbitals 1 and 3: asking for the same half is now useless. Change the question to “closer than 0.1?”.
**Where is the other?** Drag the gold point, or use the slider. The purple curve touches zero at the gold line and the teal one is double the orange one. Look further along: the order of the curves changes.
**Pull them apart:** raise $L$. The three curves of the distance merge, and so do the three averages. Then go down to $L=0$: both packets are one, and the symmetric curve lies on the labelled one.`,
      scope: String.raw`**Conditions.** “Exactly twice” needs orthogonal orbitals and a place where $a$ and $b$ are both non-zero. It holds on the diagonal; away from it the symmetric density can be lower than the labelled one.
**Products are special.** A general antisymmetric state is a sum of such pairs (10.4). A product of a space part and a spin part can always be chosen for the energy states of two electrons if the energy does not depend on spin; a general state may be a sum of both kinds.
**Guessing.** The pairs are drawn by computer from the exact densities. “Within two standard errors” uses the spread that each hypothesis predicts. It is our choice; now and then the true kind falls outside. Our detector is perfect.
**The two halves.** Orbitals 1 and 3 are both even about the middle, so their overlap over the left half is zero, and with it the difference in this question.
**Packets.** Two bell curves; $\sigma$ is the standard deviation of each density, so $S=e^{-L^2/8}$ with $L$ in units of $\sigma$. The antisymmetric state exists for every $L>0$, however small, but not at $L=0$.`,
      viz: pairViz,
    },
    {
      num: '10.3', kind: 'Principle', name: 'Pauli exclusion principle',
      deps: ['qm-10.2'], see: ['qchem-3.1', 'qm-3.3', 'thermo-8.4', 'thermo-8.9', 'cm-1.1'], tags: ['Pauli principle', 'fermions', 'Pauli crystals'], credit: 'Wolfgang Pauli, 1925; counting of electrons in subgroups: Edmund Stoner, 1924',
      refs: ['Griffiths §5.1 (syllabus guide; not read for this page)', 'Pauli 1946, Nobel lecture, printed pp. 29–32', 'Holten and others 2020, Observation of Pauli Crystals, arXiv:2005.03929, pp. 1–3', 'Omran and others 2015, arXiv:1510.04599, p. 1', 'Shi and others 2018 (VIP-2), arXiv:1804.04446, pp. 2 and 15'],
      links: { 'Pauli’s lecture': PAULI, 'Pauli crystals': 'https://arxiv.org/pdf/2005.03929', 'atoms in a lattice': 'https://arxiv.org/pdf/1510.04599', 'search for a violation': 'https://arxiv.org/pdf/1804.04446' },
      statement: String.raw`**Two identical fermions are never in the same one-particle state.** Putting both into $\varphi$ and antisymmetrising gives
$$\varphi(x_1)\varphi(x_2)-\varphi(x_2)\varphi(x_1)=0,$$
which is no state. For electrons the one-particle state includes the spin: one orbital in space takes two electrons, one $\uparrow$ and one $\downarrow$.
For independent particles this fixes the ground state: fill the levels from the bottom. In a box with levels $E_n=n^2E_1$, $N$ fermions of one spin state need at least
$$E=\tfrac16N(N+1)(2N+1)\,E_1,$$
while $N$ bosons need only $N E_1$.`,
      idea: String.raw`The principle is not a force and has no strength. It is a cancellation. An antisymmetric state changes sign when two particles are swapped; if both are in the same state the swap changes nothing; and only zero equals its own negative.

**What it costs.** The eighth fermion in the box cannot join the first at energy 1. It has to go to level 8, at energy 64. So eight fermions of one spin state need 204, with two spin states 60, and eight bosons 8. The first two totals grow like $N^3$ for many particles; the last one like $N$. This is why matter made of electrons takes up room and why atoms have shells.

**What it does to positions.** Three fermions in a round trap fill the lowest state and the two next ones. They do not repel each other. Yet pictures of them avoid having two atoms close together, and the most probable arrangement is a triangle. No picture is exactly that triangle, and each is turned at random. The pattern appears only when every picture is centred and turned first, and turning alone already makes some pattern.`,
      caption: String.raw`**Fill a box:** level 2 already has one fermion. Press “add one here” and read what happens. Then go to level 4 and add one. Take one away from level 1 and press “let them settle”. Choose two spin states, then bosons, and each time add twice to level 2.
**Photographs of trapped atoms:** on the left the pictures lie on top of each other and show a round cloud. In the middle each is turned before it is added, and three places appear. Now show atoms from different pictures: turning finds a weaker pattern there too, because it looks for one. The fair test is on the right, where nothing is turned: fermions rarely stand close together. Then try 6 atoms: once turned, both kinds show a star, and only the panel on the right tells them apart clearly.`,
      scope: String.raw`**Exact and model.** The zero of $\Psi$ holds with any interaction. “Which level is filled” has an exact meaning only for independent particles.
**Bosons** may share a state, but nothing forces them to at a temperature above zero.
**Pictures.** The atoms here are drawn by computer from the squared determinant of the ideal ground state. Holten and others photographed 3 and 6 lithium-6 atoms of one spin state with the interaction switched off. Their pictures show **momenta**; in this trap the law has the same form for places. They too moved the centre and turned each picture. Our rule for turning is our own: the 3-fold (or 5-fold) sum of $r^2e^{im\theta}$ points up. The comparison takes each atom from another picture, so the average cloud before centring is the same. The word “crystal” is a nickname; nothing holds the atoms in place.
**In a lattice,** Omran and others found the fluctuations of the number of atoms more than ten times below the value for independent particles.
**Tests.** VIP-2 sent new electrons through copper and looked for forbidden X-rays. The analysis of 2018 gives $\beta^2/2\le3.4\times10^{-29}$ at 99.7% confidence. Limits from nuclei in closed systems are far smaller numbers, but the authors warn that they answer another question.
**History.** Pauli found the rule in Hamburg in the spring of 1925, building on Stoner’s count. In 1946 Pauli recalled having stressed already in the first paper that “I was unable to give a logical reason for the exclusion principle or to deduce it from more general assumptions”, and still felt this to be a deficiency. The papers of 1924 and 1925 were not read for this page.`,
      viz: exclusionViz,
    },
    {
      num: '10.4', kind: 'Definition', name: 'Slater determinants',
      deps: ['qm-10.3', 'ladr-9.46'], see: ['qchem-3.2', 'qchem-3.6', 'ladr-9.67', 'pma-9.34'], tags: ['Slater determinant', 'permanent', 'natural orbitals'], credit: 'Named after John C. Slater; antisymmetric combinations: Heisenberg and Dirac, 1926',
      refs: ['Sakurai ch. 7 (syllabus guide; not read for this page)', 'Littlejohn, Physics 221B Notes 32, Hartree–Fock, §5, pp. 10–11', 'Gimeno and others, Heisenberg’s 1926 helium atom, arXiv:2504.04116, p. 5'],
      links: { 'notes on Hartree–Fock': LJ + 'hartfock.pdf', 'Heisenberg in 1926': HEI },
      statement: String.raw`Take $N$ orthonormal one-particle states $\varphi_1,\dots,\varphi_N$, spin included. Their **Slater determinant** is the $N$-fermion state
$$\Phi(1..N)=\frac1{\sqrt{N!}}\det\big[\varphi_j(i)\big].$$
Row $i$ belongs to particle $i$, column $j$ to orbital $j$. Then:
- swapping two particles swaps two rows: $\Phi$ changes sign;
- two particles at the same place with the same spin give two equal **rows**: $\Phi=0$;
- one orbital used twice gives two equal **columns**: $\Phi=0$ everywhere.
Replacing the orbitals by combinations of themselves with matrix $A$ gives
$$\Phi_{\text{new}}=\det A\;\Phi .$$
So $\Phi$ belongs to the *space* that the orbitals span, not to the single orbitals.
Not every antisymmetric state is a determinant.`,
      idea: String.raw`A determinant is a signed sum over all ways to give each particle another orbital. For three particles there are six products. An even number of swaps counts plus, an odd number minus. This is just what antisymmetry asks for. With all signs plus one gets the *permanent*, which describes bosons in three different orbitals.

**“Particle 2 is in orbital 2”** is not a fact about the state. Turn two filled orbitals into each other by any angle: both curves change, and $\Phi$ does not. Only the filled space is real.

**When one is not enough.** Two fermions in four orbitals have six amplitudes $c_{ij}$ with $\sum c_{ij}^2=1$. The state is a single determinant exactly when
$$\begin{aligned}c_{12}c_{34}&-c_{13}c_{24}\\ &+c_{14}c_{23}=0 .\end{aligned}$$
For $|12\rangle$ and $|34\rangle$ in equal parts the left side is $\tfrac12$. For $|12\rangle$ and $|13\rangle$ it is 0: that sum is $|1\rangle$ together with one new orbital made of 2 and 3. A state that fails the test needs several determinants. All of them together form a basis, but a long one: 10 electrons in 20 spin-orbitals have 184,756.`,
      caption: String.raw`**Six products:** the bars are the six products with their signs; the gold bar is their sum over $\sqrt6$. Swap particles 1 and 2: the gold bar turns over. Put 2 on top of 1: it vanishes. Move particle 2 away again, then choose orbital 1 for column 3: it vanishes wherever the particles are. Choose all plus: the sum is there again.
**Mix the orbitals:** both orbitals are turned by the same angle at first. Compare the solid curve with the dashed one. Turn only one of them: the area shrinks, and $\Phi$ with it. At a difference of 90° nothing is left.
**Is it one determinant?** Move $t$ to 0°, 45° and 90°. Then choose |13⟩ as the second part and repeat.`,
      scope: String.raw`**What it can do.** One determinant is the exact kind of state for independent fermions. Interacting electrons need sums of them. The best single one is the starting point of the Hartree–Fock method.
**Orthonormal orbitals** are needed for the factor $1/\sqrt{N!}$. If they are only independent, $\Phi$ must be normalised again; if they are dependent, it is zero.
**The test number** in this form is for two fermions and four orbitals, with real amplitudes here. The “best” orbitals are those in which the state has no cross terms between different orbitals; they are called natural orbitals. Their fillings follow from the test number $p$ as $\tfrac12\big(1\pm\sqrt{1-4p^2}\big)$, each twice.
**Bosons.** The factor $1/\sqrt6$ is right for three *different* orbitals only. If an orbital is used twice, the permanent needs another factor; the page then shows the sum without it.
**The example.** Box of length 1, orbitals $\sqrt2\sin n\pi x$, all particles with the same spin. At the places 0.20, 0.45 and 0.80 with orbitals 1, 2 and 3, $\Phi=-3.213$; all plus gives 0.399.
**Credit.** According to Gimeno and others, Heisenberg’s work of 1926 already has an antisymmetric state for the whole system. We opened neither that paper nor Slater’s own. The atlas treats spin-orbitals, and how a third electron changes the picture, in qchem-3.2.`,
      viz: slaterViz,
    },
  ],
};
