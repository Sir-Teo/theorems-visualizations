// Materials Science, chapter 7: 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js. 7.5 to 7.11: later parts.
import { avramiViz, curveViz, sitesViz, strainViz } from './ch07.viz.js';

const LIU = 'https://arxiv.org/pdf/1901.05729', GPZONES = 'https://www.nature.com/articles/s41598-021-83920-8.pdf', SITES = 'https://arxiv.org/pdf/2504.00250', PEARSON = 'https://www.osti.gov/servlets/purl/7305757', KOLMO = 'https://www.mathnet.ru/php/getFT.phtml?jrnid=im&paperid=3359&what=fullt', COLLINS = 'https://www.mdpi.com/2075-4701/13/7/1168/pdf';
const GUIDE = ' (syllabus guide; not read for this page)';

export default {
  collection: 'mat', chapter: 7, title: 'Kinetics of phase transformations',
  summary: String.raw`A phase diagram says what should form. Kinetics says when, where and how finely. A new phase must first get over a barrier of interface energy and strain, and it does so most easily at walls, grain boundaries and their edges and corners. Nucleation and growth together give the C-shaped curves of time against temperature, and the Avrami equation describes how the regions fill the body until they meet. The second half of the chapter puts this to work: TTT and cooling diagrams, hardenability, martensite, which forms without diffusion, its tempering, and shape memory. It ends with two ways in which a structure goes on changing or takes its form: coarsening, and the dendrites of a freezing alloy.`,
  items: [
    {
      num: '7.1', kind: 'Model', name: 'Nucleation in solids with strain energy',
      deps: ['pchem-4.10'], see: ['thermo-4.10', 'mat-4.9', 'mat-2.3'], tags: ['nucleation', 'strain energy', 'precipitation'],
      refs: [`Porter–Easterling ch. 5${GUIDE}`, `Callister §10.3${GUIDE}`, 'Liu, Papadimitriou, Lin & LLorca 2019, arXiv 1901.05729 (energy as a function of volume and shape; θ″ in Al–Cu)', 'Miyoshi, Kimizuka, Ishii & Ogata 2021, Sci. Rep. 11, 4503 (GP1 and GP2 zones, CC BY)', 'Eshelby 1957 (strain of an ellipsoid; not read, used in its known form)'],
      links: { 'theta-double-prime in Al–Cu': LIU, 'GP zones': GPZONES },
      statement: String.raw`A particle that grows inside a crystal must fit into the space it takes. If the lattices do not match, the fit costs elastic strain energy $\Delta g_s\ge0$ per volume. With driving force $|\Delta g_v|$ per volume and interface energy $\gamma$, a sphere of volume $V$ and surface $S$ has
$$\Delta G=-V\,(|\Delta g_v|-\Delta g_s)+S\gamma .$$
If $|\Delta g_v|>\Delta g_s$, the barrier and the critical radius are
$$\Delta G^*=\frac{16\pi\gamma^3}{3(|\Delta g_v|-\Delta g_s)^2},$$
$$r^*=\frac{2\gamma}{|\Delta g_v|-\Delta g_s}.$$
If $|\Delta g_v|\le\Delta g_s$, there is **no finite barrier**: a particle of this kind never pays, at any size. Both $S/V$ and $\Delta g_s$ depend on the **shape**, so the condition must be checked for each shape.`,
      idea: String.raw`Strain and driving force both grow with the volume, so strain simply takes away part of the driving force. The interface grows with the surface only. That is why strain can forbid a particle altogether, while interface energy only makes it wait for a large enough fluctuation.
**Why discs.** Cut out a hole, let the new phase take its own size, and squeeze it back in. If it is too long in one direction only, a disc lying across that direction has a tiny excess at its thin side, and the matrix can give way. The strain energy per volume falls as the disc gets thinner, while its surface rises. The best shape is a compromise. If the misfit is the **same in all directions**, a disc gains nothing in an isotropic material, and the sphere wins.
**Why two kinds can take turns.** A coherent particle, whose lattice planes run on into the crystal, has a small $\gamma_c$ but must pay for strain. A less coherent one has a larger $\gamma_i$ and, in this model, no strain. Their energies are equal at
$$r=\frac{3(\gamma_i-\gamma_c)}{\Delta g_s}.$$
The driving force cancels out. Small particles are mostly surface, so there the coherent kind is cheaper. But it starts first only if its **barrier** is lower too.`,
      caption: String.raw`**Pay for strain:** the solid shape is the hole, the dashed one the piece that must fit in. At the first settings a sphere has no finite barrier, but a disc does. Make the disc thinner and find the lowest barrier. Then raise the misfit in the plane to 100%: thin discs lose their advantage, and here nothing can form. **Two rivals:** move the driving force. The gold line, where the energies are equal, stays in place, while the barriers change a lot. Now bring the driving force down to 60: the less coherent kind takes the lead, and at 50 the coherent one has no finite barrier at all. **Copper in aluminium:** published energies of real clusters. Heat the alloy from 400 to 460 K and see GP2 overtake GP1. Then add copper and find the new temperature of equal barriers.`,
      scope: String.raw`**Continuum theory at its limit.** Sharp interface, bulk properties, spheroids only, one interface energy for all sides. Real interface energies differ from side to side, and this alone can flatten a particle. For θ″ in Al–Cu at 190 °C, Liu and others compute a barrier of $2.48\cdot10^{-20}$ J, about 4 kT, for a disc of aspect ratio 6.7; without strain it would be 3.7. That nucleus has 0.95 nm³ and is thinner than one unit cell of θ″, so the number is formal.
**What is computed here.** The strain energy follows Eshelby’s method for a spheroid in an isotropic body with the same stiffness inside and out, and Poisson’s ratio 1/3. The first misfit setting, 31%, is the ratio of the strains Liu and others use for θ″ (−1.7% and −5.4%). The other numbers of the first two modes are chosen, not measured. "Two rivals" uses spheres and treats each kind by itself; a particle that loses coherency on the way needs new dislocations, which have a barrier of their own.
**GP zones.** The energies per cluster are fits to atomistic simulations by Miyoshi and others, not measurements. GP1 has one layer of copper; GP2 has two layers with aluminium between them, drawn here with three. The page finds equal barriers at 439 K for 4% copper by weight and 453 K for 4.5%, as published. The picture shows a cut through round clusters.
How particles strengthen an alloy as it ages is the subject of mat-4.9; how they coarsen is that of mat-7.10.`,
      viz: strainViz,
    },
    {
      num: '7.2', kind: 'Phenomenon', name: 'Heterogeneous nucleation',
      deps: ['mat-7.1', 'pchem-11.9'], see: ['thermo-4.10', 'mat-3.10', 'mat-4.6'], tags: ['nucleation', 'grain boundaries', 'contact angle'], credit: 'P. J. Clemm & J. C. Fisher, 1955 (faces, edges, corners); J. W. Cahn, 1956 (which site dominates)',
      refs: [`Porter–Easterling ch. 4${GUIDE}`, `Callister §10.3${GUIDE}`, 'Blaschke, Hunter & Preston 2025, arXiv 2504.00250 (formulas for faces, edges and corners; site densities)', 'Clemm & Fisher 1955 and Cahn 1956 (not read; known from Blaschke and others)', 'Liu and others 2019, arXiv 1901.05729 (dislocations in Al–Cu)'],
      links: { 'grain-boundary nuclei': SITES, 'nucleation on dislocations': LIU },
      statement: String.raw`A nucleus that covers part of an existing surface saves that surface. With incoherent interfaces of energy $\gamma$, no strain and flat surroundings, its skin is made of pieces of spheres with the **same critical radius** as in the bulk, but the barrier is smaller by the factor
$$f=\frac{\Delta G^*_{\rm site}}{\Delta G^*_{\rm bulk}}=\frac{V_{\rm site}}{V_{\rm sphere}}.$$
On a foreign wall with contact angle $\theta$ the nucleus is one cap:
$$f=\tfrac14(2+\cos\theta)(1-\cos\theta)^2.$$
On a grain face it is a lens of **two** caps and $f$ is twice as large, with
$$\cos\theta=k=\frac{\gamma_{\rm gb}}{2\gamma}.$$
Where three grains meet (an edge) or four (a corner), $f$ is smaller still. The barrier vanishes, and the site is wetted, at $k=1$ (face), $\sqrt3/2$ (edge) and $\sqrt{2/3}$ (corner).`,
      idea: String.raw`At the critical size the energies are in a fixed proportion: surface terms count $+3$, the volume term $-2$, and the sum $+1$. This holds for every one of these shapes, since all their energies scale as $r^2$ and $r^3$. So the barrier is always half of the volume term, and comparing barriers means comparing **volumes**. The radius does not shrink, because it is set by the balance of pressure across a curved interface, and that is the same everywhere.
A low barrier is not enough to win. In a body with grains of size $D$ and boundaries of thickness $\delta$, only a share of about $\delta/D$ of the atoms sits in faces, $(\delta/D)^2$ in edges and $(\delta/D)^3$ in corners. The rate of each kind of site is
$$\text{rate}\propto(\text{share of atoms})\;e^{-f\Delta G^*/kT}.$$
If the barrier is high, that is, at a **small** driving force, the exponential decides and corners win. As the driving force grows, the number of sites matters more: first edges take over, then faces, and at last the inside of the grains.`,
      caption: String.raw`**A drop on a wall:** change the contact angle. The peaks in the energy plot move down, never sideways. The readout adds up the energy from the areas and gets the share of the volume. At 90° the wall still halves the barrier, while a grain face is no help. **Face, edge, corner:** the same radius, seen at the same scale as the dashed sphere. Turn the view. Raise $k$ slowly to 0.82, 0.87 and 1, and watch corner, edge and face become wetted in this order. **Which site wins:** here $k$ has its own slider, at 0.6. Start at a barrier of 400 kT, where corners win, and lower it. The lead passes to edges, faces and the bulk. Then make the grains smaller: at 100 kT they hand the lead back from edges to corners below about 0.04 µm.`,
      scope: String.raw`**For a few atoms** or for coherent, faceted particles the smooth caps fail, and strain is left out here.
**Measured, assumed, computed.** Everything here is computed. The third mode assumes grains shaped like truncated octahedra, with boundary area $3.348/D$, edge length $8.485/D^2$ and $12/D^3$ corners per volume, a boundary thickness of 0.5 nm and one attempt rate for all atoms. Another thickness shifts the borders of the map. It gives the rate at the start; later the few corners and edges are used up, and the ranking can change.
**Wetted** means that this model has no barrier at that site. It does not say how fast the layer grows.
**Assisted is not the same as easy.** Dislocations are sites too. Liu and others compute that a dislocation loop lowers the barrier for θ′ in Al–Cu by 88%, to $2.5\cdot10^{-16}$ J. At 190 °C that is still about 39,000 kT.
The order of the sites with driving force is Cahn’s result as reported by later authors.`,
      viz: sitesViz,
    },
    {
      num: '7.3', kind: 'Phenomenon', name: 'Transformation rate versus undercooling: the C-curve',
      deps: ['mat-7.1', 'mat-2.7'], see: ['mat-6.7', 'thermo-4.10', 'kin-2.1'], tags: ['C-curve', 'nucleation', 'growth', 'pearlite'],
      refs: [`Callister §10.3${GUIDE}`, 'Pearson 1977, Ames Laboratory thesis report, OSTI 7305757 (pearlite growth, Tables 2 and 5)', 'Collins, Piemonte, Taylor, Fellowes & Pickering 2023, Metals 13, 1168 (rate law of Li and others 1998 for steels)'],
      links: { 'pearlite growth data': PEARSON, 'rate laws for steels': COLLINS },
      statement: String.raw`Cool a phase by $\Delta T=T_0-T$ below its equilibrium temperature $T_0$ and hold it there. Two rates matter. **Nuclei** appear at a rate
$$I\propto e^{-Q/RT}\,e^{-\Delta G^*/kT},$$
$$\Delta G^*\approx\frac{\text{const}}{\Delta T^2}.$$
**Growth** of a region, near equilibrium, goes as
$$G\propto \Delta T\,e^{-Q/RT}.$$
Near $T_0$ both vanish, for lack of driving force. Far below $T_0$ both fade, for lack of atomic motion. So the time needed to transform a given share is long, short and long again: a **C-curve** with a nose. The nose needs both ends. Nucleation usually peaks well below growth, so slow, coarse structures form near $T_0$ and fine ones lower down.`,
      idea: String.raw`The common phrase "driving force times mobility" describes **growth**. For nucleation the driving force sits squared in the denominator of an exponent, which acts much more sharply: just below $T_0$ there is practically nothing, and then the rate shoots up.
In a thin film with steady nucleation and growth the share transformed is $1-e^{-\frac{\pi}{3}IG^2t^3}$ (mat-7.4), so the time to one half goes as $(IG^2)^{-1/3}$. Its fastest temperature lies between the two peaks. The number of grains in the end goes as $(I/G)^{2/3}$. It is large where nuclei are many and growth is slow.
For a simple rate law $\Delta T^m e^{-Q/RT}$, setting the derivative to zero gives the place of the nose:
$$T_0-T=\frac{mRT^2}{Q}.$$
This is our own short calculation for that law, not a result of nucleation theory. With the values Li and others use for pearlite ($m=3$, $Q=115$ kJ/mol, $T_0=724$ °C) it gives about 570 °C.`,
      caption: String.raw`**Hold a film:** the gold point is your temperature and time, and the square is a simulated film at that moment. At 760 K compare how far it has come with what the law says, then try another film. Go to 850 K, wait longer, and see why the window is then too small to judge by. Now break the C. Set $Q$ to 0: atoms move as easily in the cold, and the nose is gone. Put $Q$ back to 150 and set $B$ to 0: nuclei no longer have a barrier, and the nose jumps up to 966 K, held down only by the driving force for growth. **Measured pearlite:** fronts of pearlite driven at a fixed speed. Without a mobility factor, $m=2$ fits well. Now set $Q$ to 115 and find a better $m$: about 3, but the law meets fewer points, and its nose lies beyond the last measurement.`,
      scope: String.raw`**The film is invented.** $T_0=1{,}000$ K, and the two rates at 750 K are fixed by us: at the first settings 0.0035 nuclei per µm² and second, and 0.55 µm/s. $B$ stands for $\Delta G^*\,\Delta T^2/k$. Changing $Q$ leaves the rates at 750 K as they are. Steady rates from the first moment, no sites at boundaries and no change of composition are assumed. The film repeats itself at its edges.
**The pearlite is measured.** Eleven samples of an iron–carbon eutectoid steel with speed and temperature, two more with speed and spacing only, from Pearson (1977). The growth was **forced** in a temperature gradient, without nucleation, so these data show the upper arm only and contain no nose. The errors are those stated in the table. Our misfit weighs the points by the error in temperature. Pearson’s own fit is $V=0.00817\,\Delta T^{1.99}$ µm/s; another table of the report prints 0.0087. The layer picture uses the average spacing and one eighth of cementite, the usual textbook share; real layers bend and vary.
A better fit without $Q$ does not mean that atoms need no activation. The layers get finer as it gets colder, which shortens their way, and this simple law leaves that out.`,
      viz: curveViz,
    },
    {
      num: '7.4', kind: 'Law', name: 'Avrami (JMAK) equation',
      deps: ['mat-7.3'], see: ['prob-3.7.2a', 'mat-4.10', 'cg-5.1'], tags: ['Avrami equation', 'impingement', 'grain size'], credit: 'A. N. Kolmogorov, 1937; W. A. Johnson & R. F. Mehl, 1939; M. Avrami, 1939–1941',
      refs: [`Callister §10.3${GUIDE}`, `Porter–Easterling ch. 5${GUIDE}`, 'Kolmogorov 1937, Izv. AN SSSR, Ser. Mat. 1, 355–359 (Russian, German summary; eqs 4–7a)', 'Shirzad & Viney 2023, J. R. Soc. Interface 20, 20230242 (exponents for diffusion-controlled growth; soft impingement)', 'Johnson & Mehl 1939; Avrami 1939–1941 (not read)'],
      links: { 'Kolmogorov 1937': KOLMO, 'review of the Avrami equation': 'https://doi.org/10.1098/rsif.2023.0242' },
      statement: String.raw`Regions of a new phase start at points and grow until they touch. Let $X_e$ be the **extended** share: the volume they would fill if each grew on through the others. If the starting points are **random and independent**, the regions are spheres or are convex, alike in shape and lie parallel, at each moment all regions grow at the same speed, they stop on contact, and the body is large, then the share really transformed is
$$X=1-e^{-X_e}.$$
In three dimensions, with $a$ nuclei per volume and time and constant speed $c$,
$$X=1-e^{-\frac{\pi}{3}ac^3t^4}.$$
With $b$ nuclei per volume, all present at the start,
$$X=1-e^{-\frac{4\pi}{3}bc^3t^3}.$$
Both have the form $1-e^{-Kt^n}$. Then $\ln(-\ln(1-X))$ against $\ln t$ is a straight line of slope $n$.`,
      idea: String.raw`Ask when a given point is **still** untouched: if no nucleus has started close enough, early enough. For random independent starts the number of nuclei that could have reached the point follows a Poisson law with mean $X_e$. The chance of none is $e^{-X_e}$. Overlaps need no further care.
The exponent counts powers of time: one for each dimension of growth if the radius grows as $t$, one half for each if it grows as $\sqrt t$, and one more if nuclei are born steadily. In three dimensions this gives 4 and 3 for constant speed, and 5/2 and 3/2 for $\sqrt t$.
Many processes share one value, so **n does not prove a mechanism**. And a mixture has no single $n$: its slope changes with time.
The same argument gives the final grain size. Births count only on matrix that is still free, and adding them up gives
$$N=0.896\,(a/c)^{3/4}$$
grains per volume.`,
      caption: String.raw`**Let regions grow:** play the film and compare the sheet with the law. Then put the nuclei in clumps, or space them evenly: about the same number of nuclei, but the law fails, in opposite directions. Go back to random places and choose steady births: the slope goes from about 2 to about 3. **Read n backwards:** choose a process and fit $n$. Then look for the other dots within the gold band. Try a sheet with steady births at constant speed, and then a block with all nuclei at the start: both give about 3. Now mix both kinds of nuclei half and half, and watch the points bend. **Count the grains:** move $a/c$. The simulated blocks follow the power 3/4, not the 4/3 printed in 1937.`,
      scope: String.raw`**The runs are simulations.** Each test point gets its arrival time, the earliest of birth time plus travel time over all nuclei. The body repeats itself at its edges, except in the case "piece cut off". Another sample gives another slope: with 300 random nuclei it scatters by several hundredths, and with few nuclei far more.
**Clumped, even, cut off.** The random starts are what carries the law. Nuclei on grain boundaries are clumped in this sense, so a measured $n$ below the ideal value may come from the places, not from the growth.
**Steady births with growth as $\sqrt t$** break one condition: a young region grows faster than an old one. The law also counts nuclei on ground that is already transformed. They never form, but in the formula they can overtake. So it is only close here. In our runs, which leave them out, the share lies up to about 1 percentage point below the law, and $n$ 0.01 to 0.02 below its ideal value.
**Growth as $\sqrt t$** is typical of particles that must collect atoms from far away. Such regions slow each other down before they touch ("soft impingement"), which this page leaves out; Shirzad and Viney list the same exponents and this warning.
**The misprint.** Eq. 7a of Kolmogorov’s paper prints the power of $a/c$ as 4/3. The units do not allow it, and eq. 6a on the same page leads to 3/4.
**Credit.** Kolmogorov’s paper was received on 20 April 1937 and treats the three-dimensional case, with rates that may depend on time. Johnson and Mehl, and Avrami, published from 1939 on. We have not read their papers and cannot say what they knew of his.`,
      viz: avramiViz,
    },
  ],
};
