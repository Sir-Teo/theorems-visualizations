import { forceViz, coilViz, fluxViz, ampereViz } from './ch07c.viz.js';

const CODATA = 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt', OLD = (y) => `https://physics.nist.gov/cuu/Constants/ArchiveASCII/allascii_${y}.txt`;
const SI = 'https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-EN.pdf', MAXWELL = 'https://archive.org/download/electricandmagne02maxwrich/electricandmagne02maxwrich_djvu.txt';
const LINES = 'https://arxiv.org/pdf/2601.00903', PDG = 'https://pdg.lbl.gov/2024/reviews/rpp2024-rev-mag-monopole-searches.pdf', HNIZDO = 'https://arxiv.org/pdf/physics/0303103', KITANO = 'https://arxiv.org/pdf/2311.15877';

export default {
  collection: 'em', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Law', name: 'Force between parallel currents',
      deps: ['em-7.8', 'em-7.6'], see: ['em-6.1'], tags: ['ampere', 'magnetic constant', 'SI units'],
      refs: ['Griffiths §5.2 (syllabus guide; not read for this page)', 'Purcell ch. 6 (syllabus guide; not read for this page)', 'BIPM, SI Brochure, 9th edition: ampere and CIPM 1946, Resolution 2', 'CODATA 2010, 2014, 2018 and 2022 adjustments (NIST tables)'],
      links: { si: SI, codata2022: CODATA, codata2018: OLD(2018), codata2014: OLD(2014), codata2010: OLD(2010) },
      statement: String.raw`Two long, straight, thin wires lie parallel in vacuum, a distance $d$ apart. They carry steady currents $I_1$ and $I_2$, counted positive in the same direction. Each metre of either wire is pulled toward the other with the force
$$\frac FL=\frac{\mu_0 I_1I_2}{2\pi d}.$$
Equal directions **attract**; opposite directions make the sign negative, and the wires **repel**. Two currents of 1 A at 1 m give $2.000\times10^{-7}$ N on each metre; two of 100 A at 1 cm give 0.2 N.
Until 20 May 2019 this force *defined* the ampere, and $\mu_0$ was exactly $4\pi\times10^{-7}$ N/A². Now the charge $e$ is exact and $\mu_0$ is measured:
$$\begin{aligned}\mu_0&=1.256\,637\,061\,27(20)\\&\quad\times10^{-6}\ \mathrm{N/A^2}.\end{aligned}$$`,
      idea: String.raw`The left wire makes a field that circles it, of size $\mu_0I_1/2\pi d$ at the right wire (7.8). That field stands at right angles to the right wire, so the force on each metre is $I_2$ times the field (7.6). With both currents out of the page, the field at the right wire points up, and the force $\mathbf I\times\mathbf B$ points left, toward the other wire. Reverse one current and the force turns round. Reverse both and it does not.
The wires are neutral, and that matters. Two beams of like charges, each with speed $v$, attract magnetically and repel electrically. The electric force is larger by $c^2/v^2$, so in vacuum such beams always repel. If a share $f$ of the charge is cancelled by opposite charges at rest, the electric force on a whole beam, its moving and resting charges together, shrinks to $(1-f)^2$ of its value. Held together like this, the beams attract once $1-f<v/c$. The moving charges alone need more: for them the push shrinks only to $1-f$, and they are pulled together once $1-f<v^2/c^2$. The resting charges feel no magnetic force; the other beam’s surplus of charge pulls them toward it.`,
      caption: String.raw`**Two wires:** give both currents the same sign, then opposite signs: the red arrows turn round. Then shorten the facing pieces, or pull them apart: the green curve leaves the long-wire law when the distance is no longer small beside the length.
**The ampere:** keep $2\times10^{-7}$ N/m at 1 m and step through the years. Then make the balance better and better. With the constants of 2010 the error of the current keeps falling; with those of 2022 it meets a floor set by $\mu_0$.
**Two beams:** raise the speed: the red line falls toward the teal one and meets it only at the speed of light. Then cancel some of the charge and find the speed where the push on the whole beam becomes a pull. Above that speed the moving charges alone may still be pushed apart: read the last line.`,
      scope: String.raw`**Conditions.** Steady currents, no iron nearby, wires long and thin beside $d$. The formula also needs the rest of each circuit to be far away. The pieces of finite length are only a part of two closed circuits; their formula is $F/F_\infty=\sqrt{1+(d/L)^2}-d/L$, and the picture sums it piece by piece.
**The ampere.** The definition of 1946, in force from 1 January 1948, spoke of two conductors of infinite length and negligible circular cross-section, 1 m apart. No laboratory can build that. Today the ampere is fixed by $e=1.602176634\times10^{-19}$ C and the second.
**Is it still $4\pi\times10^{-7}$?** The 2022 value is lower by 1.3 parts in $10^{10}$, with an uncertainty of 1.6. The 2018 value was higher by 5.4, with an uncertainty of 1.5. Both numbers come from fits to many experiments, not from a force between wires. The balance in the second picture is imagined, with a perfectly known distance and statistical errors only.
**Beams.** Thin, parallel, with uniform charge along the line, far from walls, 1 A each and 1 cm apart. The forces shown are those on a whole beam: we assume that something holds the resting charges and the moving ones together. The forces are those seen in the laboratory; what the beams do next is not computed.`,
      viz: forceViz,
    },
    {
      num: '7.10', kind: 'Model', name: 'Helmholtz coils',
      deps: ['em-7.8'], see: ['em-7.9'], tags: ['uniform field', 'coil design', 'Taylor series'], credit: 'Helmholtz’s name is attached; the part of Gaugain was called unsettled in 1934',
      refs: ['Purcell ch. 6 (syllabus guide; not read for this page)', 'Maxwell, Treatise vol. II (1873), Arts. 712–715 and errata for p. 318', 'McKeehan 1934, Nature 133, 832 (abstract only)', 'Kenyon College, Early Apparatus: Tangent Galvanometer', 'J. J. Thomson 1897, Phil. Mag. 44, 293 (transcription)'],
      links: { maxwell: MAXWELL, priority: 'https://www.nature.com/articles/133832a0', kenyon: 'https://physics.kenyon.edu/EarlyApparatus/Electrical_Measurements/Tangent_Galvanometer/Tangent_Galvanometer.html', thomson: 'https://web.lemoyne.edu/~giunta/thomson1897.html' },
      statement: String.raw`Two equal thin coils of radius $R$ and $N$ turns share an axis. Each carries the current $I$ in the same sense, and their planes are a distance $d$ apart. At the middle point the first and third derivatives of the axial field vanish for every $d$. The **second** vanishes only if $d=R$. Then, for small $z$ along the axis,
$$\begin{aligned}B(0)&=\left(\tfrac45\right)^{3/2}\frac{\mu_0NI}{R},\\ \frac{B(z)}{B(0)}&=1-\frac{144}{125}\frac{z^4}{R^4}+\cdots\end{aligned}$$
The number in front of $\mu_0NI/R$ is 0.7155. The field is flat at the centre, not uniform: it is 0.18% weaker at $z=0.2R$ and 5.4% weaker in the planes of the coils. Along the axis it stays within 1% as far as $0.314R$ each way.`,
      idea: String.raw`On the axis, one coil’s field is a hump. Close to its top the hump bends down; farther out it bends up. The bend changes sign half a radius from the coil. Put the middle point there for both coils: their slopes cancel by symmetry, and each bend is zero. What is left starts with $z^4$.
**Flattest is not longest.** If you allow an error of 1%, let the coils stand slightly too far apart. The field then dips in the middle, rises a little on both sides and falls later. At $d=1.1R$ it stays within 1% as far as $0.476R$. That gain is on the axis only. We also counted the volume where the whole field vector is within 1%: it is 0.22 $R^3$ at $d=R$ and 0.12 $R^3$ at $d=1.1R$; coils slightly *closer* than $R$ do best.
A third coil can remove $z^4$ too. In Maxwell’s design all three lie on one sphere of radius $C$: a great circle with 64 turns, and at $\sqrt{3/7}\,C$ on each side a circle of radius $\sqrt{4/7}\,C$ with 49 turns.`,
      caption: String.raw`**Move two coils:** start at $d=R$ and press “longest stretch on the axis”: the gold bar grows, but the green patch gets thinner. A little farther still, and the hump touches the red line: the good stretch collapses at once.
**What is left over:** near the centre the lines fall with slopes 2, 4 and 6. Move $d$ away from 1 and the slope of the pair goes back to 2 near the centre. Change the turns of the outer coils and the same happens to the three.
**Thick windings:** move the shape until the $z^2$ term is zero. Compare with the green and the red line, for a thin winding first.`,
      scope: String.raw`**Computed, not measured.** We found no open table of a measured field along a real pair. Coils here are thin rings in air, exactly equal, with equal currents. The off-axis field uses complete elliptic integrals.
**A real pair.** J. J. Thomson placed two coils one radius apart in 1897, and used a search coil to find the mean field: 60 times the current over the length of the plates. The coils were as wide as the plates were long, so the field over the plates was far from even.
**A printing error.** For a rectangular winding, Maxwell’s page 318 gives depth to breadth as 36 to 31. The errata of the same volume correct this to $\sqrt{36}$ to $\sqrt{31}$, about 1.08. Our average over the winding agrees for thin windings; thicker ones need more, 1.106 at a breadth of $0.3R$ with the mean planes one radius apart.
**Who was first?** Maxwell says that Gaugain hung the magnet half a radius from one coil, and that Helmholtz added the second. The Kenyon College collection dates Helmholtz’s step to 1849. In 1934 McKeehan wrote that it “seems unsettled” whether Helmholtz improved a device of Gaugain or invented it all, earlier. We read neither Gaugain nor Helmholtz.`,
      viz: coilViz,
    },
    {
      num: '7.11', kind: 'Theorem', name: 'The magnetic field is divergence-free',
      deps: ['em-7.7', 'pma-10.43'], see: ['em-1.14'], tags: ['Gauss’s law for magnetism', 'field lines', 'monopoles'],
      refs: ['Griffiths §5.3 (syllabus guide; not read for this page)', 'Franklin, Griffiths & Schroeter, A Taxonomy of Magnetostatic Field Lines (arXiv:2601.00903)', 'Particle Data Group 2024, review 95: Magnetic Monopoles'],
      links: { taxonomy: LINES, monopoles: PDG },
      statement: String.raw`Let currents of density $\mathbf J$ fill a bounded region, and let $\mathbf B$ be their Biot–Savart field (7.7). Then at every point where $\mathbf J$ is smooth
$$\nabla\cdot\mathbf B=0,$$
and for every closed surface $S$
$$\oint_S\mathbf B\cdot d\mathbf a=0:$$
as much flux leaves as enters. The proof needs no steady current. For thin wires the surface must not touch a wire.
As a **law of nature** the same equation says more: there is no magnetic charge from which field could spread. None has been confirmed.
It does **not** say that field lines close. A line may close, run to infinity, wind round for ever, or end at a point where $\mathbf B=0$.`,
      idea: String.raw`Since $(\mathbf r-\mathbf r')/|\mathbf r-\mathbf r'|^3=-\nabla(1/|\mathbf r-\mathbf r'|)$, the Biot–Savart integral is a curl:
$$\mathbf B=\nabla\times\frac{\mu_0}{4\pi}\int\frac{\mathbf J(\mathbf r')}{|\mathbf r-\mathbf r'|}\,d^3r'.$$
The divergence of a curl is zero, because mixed derivatives cancel. The divergence theorem turns that into zero flux.
**Why lines need not close.** Around a single loop each line stays in a plane through the axis and comes back to its start. Add a straight wire along the axis: its field pushes the line sideways. After one trip round the loop wire it is back at the same distance from the axis, but further round by a fixed angle. It closes only if that angle is a fraction $p/q$ of a turn; for almost every ratio of currents it is not.
**Why lines can end.** Two equal loops with opposite currents cancel midway. Two lines run into that point along the axis and stop there; the flux escapes sideways, so the total is still zero.`,
      caption: String.raw`**Move a closed surface:** each line that enters through the blue side leaves through the red one. Drag the gold point or use the sliders: red and blue change, the sum does not. Use more cells: what is left shrinks toward zero, as long as no wire or charge is near. Then put in the imagined charge, far left and high, and move the surface over it: now the sum tends to the charge’s own flux.
**Follow one line:** start with no current in the straight wire, then add a little. Take more trips and see whether a crossing ever meets the green ring. The button finds a ratio that closes: after 4 trips for a start up to 0.7, after more for a start nearer the loop wire, where each trip turns the line less.
**A point without field:** start the blue line ever nearer to the axis, and it turns aside ever nearer to the zero. Then weaken the upper loop: the zero moves, and soon there is none on the axis.`,
      scope: String.raw`**Numbers, not line counts.** Counting drawn lines proves nothing. We sum $\mathbf B\cdot d\mathbf a$ over the cells by the midpoint rule; the lines were started at chosen places, so their spacing shows no strength. Each is followed until it leaves the picture. Because the loops are tilted against each other, most lines do not close; we left out those that wind round a wire many times, also some that start at the imagined charge. The loops have radii of 5 and 3 cm and carry 10 and 8 A. If the surface cuts a wire, the sum is rough although the flux is zero.
**The winding line.** For a start at 0.6 loop radii each trip turns the line by 0.2542 of a turn if the straight wire carries 0.3 of the loop’s current, 0.8475 if it carries as much. A straight wire without end is an idealisation. A finite number of trips cannot show that a line never closes; the fixed angle does. Franklin, Griffiths and Schroeter call such a line a “slinky” and also find lines that spiral into a wire.
**The zero.** The picture gives zeros on the axis only. Pairs of loops can have rings of zeros off it.
**Magnetic charges.** None is confirmed; early candidates were not seen again. The Particle Data Group lists fewer than about $10^{-29}$ per nucleon in bulk matter, and a flux below $2\times10^{-14}$ per cm² s sr from the NOvA detector for masses above $5\times10^8$ GeV and speeds of 0.0006 to 0.001 $c$. Such limits hold for the masses, speeds and charges each search could see. The charge in the picture is invented.`,
      viz: fluxViz,
    },
    {
      num: '7.12', kind: 'Law', name: 'Ampère’s law',
      deps: ['em-7.7', 'em-6.2', 'pma-10.50'], see: ['em-7.11', 'rca-10.10'], tags: ['circulation', 'winding number', 'displacement current'], credit: 'Named after Ampère; stated round a curve and point by point in Maxwell’s Treatise, 1873; first author not traced',
      refs: ['Griffiths §5.3 (syllabus guide; not read for this page)', 'Feynman II ch. 13 (syllabus guide; not read for this page)', 'Maxwell, Treatise vol. II (1873), Arts. 498 and 607', 'Kitano, Why the controversy over displacement currents never ends? (arXiv:2311.15877)', 'Hnizdo 2003, comment on the field of a finite wire (arXiv:physics/0303103)'],
      links: { maxwell: MAXWELL, steady: KITANO, piece: HNIZDO },
      statement: String.raw`Let the current be **steady**, so that charge gathers nowhere: $\nabla\cdot\mathbf J=0$. Let $C$ be a closed curve that meets no wire, and $S$ any surface with $C$ as its rim. Then
$$\oint_C\mathbf B\cdot d\boldsymbol\ell=\mu_0\int_S\mathbf J\cdot d\mathbf a=\mu_0I.$$
Crossings count with a sign, by the right-hand rule. For long straight wires with currents $I_k$ and a flat curve that goes round wire $k$ a net number of times $w_k$,
$$\oint_C\mathbf B\cdot d\boldsymbol\ell=\mu_0\sum_kw_kI_k.$$
If charge gathers somewhere, the changing electric field must be added, and the right-hand side becomes
$$\mu_0\Big(I+\varepsilon_0\frac{d}{dt}\int_S\mathbf E\cdot d\mathbf a\Big).$$`,
      idea: String.raw`**One long wire.** Its field is $\mu_0I/2\pi r$ and circles it. A small step along the curve that turns by the angle $d\varphi$ about the wire adds $\mu_0I\,d\varphi/2\pi$, whatever the distance: the farther the step, the longer it is and the weaker the field. All the way round, the angle adds up to $2\pi$ times the winding number, and to zero if the wire stays outside. Fields add, so many wires follow. For other steady currents, take the curl of the Biot–Savart integral and use Stokes’ theorem.
**Why steady?** Two surfaces with the same rim close up to a bag. If they are to catch the same current, no current may end inside the bag. A lone piece of wire breaks this: charge piles up at its ends. A circle of radius $r$ round the middle of a piece of length $2l$ gives
$$\oint\mathbf B\cdot d\boldsymbol\ell=\mu_0I\frac{l}{\sqrt{r^2+l^2}},$$
less than $\mu_0I$. The electric field of the growing charges supplies the difference.`,
      caption: String.raw`**A loop among wires:** set the two currents, then slide wire B through the loop. The sum stays put until B crosses the curve, and then it jumps. Drag the points to bend the loop: nothing changes unless you cross a wire. Take the figure of eight and “twice round” and read the counts. With “once round”, give A +6 and B −6, and put B inside: the sum is zero, the field on the loop is not.
**A lone piece of wire:** the sum falls short of $\mu_0I$. Bulge the surface past the upper end: the wire no longer passes through it, yet orange and pink together stay the same. Then close the circuit: the full $\mu_0I$ returns.`,
      scope: String.raw`**What it does not say.** A zero sum does not mean zero field. And the law is true for every steady current, but it gives $\mathbf B$ only where symmetry makes the field constant along a known curve (7.13).
**How it is computed.** The first picture adds $\mathbf B\cdot d\boldsymbol\ell$ along the drawn curve, from the field of both wires; the count of turns uses only the shape of the curve. The wires are long, thin and in vacuum.
**The piece.** It carries a constant current, so the charges at its ends grow evenly. In that case the Biot–Savart sum gives the magnetic field exactly, and the electric field is that of the charges at that moment. The closed circuit in the picture is a rectangle whose return wire is 6 circle radii away; it is drawn nearer. For long pieces the cross wires lie outside the picture.
**Who wrote it first?** Maxwell’s Treatise of 1873 states the law both ways: round a closed curve (Arts. 498 and 607), and point by point, as three equations for the components of the current (Art. 607). Kitano dates Ampère’s law to 1820, without a source. We have not seen this form in a work of Ampère, whose own law was about forces between currents, and we did not trace who wrote it first. The term with the electric field is now credited to Maxwell; how to speak about it is still argued over, as Kitano’s paper shows.`,
      viz: ampereViz,
    },
  ],
};
