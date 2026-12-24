// Electromagnetism, chapter 8: Magnetic fields in matter (8.1, 8.2, 8.3, 8.7). Views in ch08.viz.js, models in ch08a.model.shared.js, measured numbers in ch08.data.shared.js.
import { leanViz, linearViz, orbitViz, windowViz } from './ch08.viz.js';

const HM = 'https://web.mit.edu/6.013_book/www/chapter9/', SP696 = 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nbsspecialpublication696.pdf', DERBY = 'https://arxiv.org/pdf/0909.3880', VV = 'https://www.nobelprize.org/uploads/2018/06/vleck-lecture.pdf', CURIE = 'https://archive.org/details/oeuvresdepierrec00curi';

export default {
  collection: 'em', chapter: 8, title: 'Magnetic fields in matter',
  summary: String.raw`Matter in a magnetic field becomes a magnet itself: weakly against the field, weakly along it, or strongly and with a memory. Its moment per volume, the magnetisation $\mathbf M$, acts like currents bound to the material. Setting those apart gives the field $\mathbf H$, whose circulation counts free current only. In many materials $\mathbf M$ is proportional to $\mathbf H$; in iron it is not, and domains, saturation and hysteresis appear. The chapter then uses these laws: how field lines cross a surface, how an air gap rules a magnetic circuit, how a bar magnet compares with a coil, and how matter can float, shield a room or, as a superconductor, push the field out.`,
  items: [
    {
      num: '8.1', kind: 'Definition', name: 'Magnetization',
      deps: ['em-7.17'], see: ['em-5.3', 'em-7.18'], tags: ['magnetic moment', 'averaging', 'current loops'],
      refs: ['Griffiths §6.1 (syllabus guide; not read for this page)', 'Haus & Melcher, Electromagnetic Fields and Energy, §9.1', 'Goldfarb & Fickett 1985, Units for Magnetic Properties, NBS Special Publication 696', 'Derby & Olbert 2009, Cylindrical magnets and ideal solenoids, arXiv:0909.3880, Table II'],
      links: { definition: HM + '9.1.html', units: SP696, 'six magnets': DERBY },
      statement: String.raw`The **magnetization** (also spelt magnetisation) $\mathbf M$ is the magnetic dipole moment per unit volume. If a small volume $\Delta V$ holds the moments $\mathbf m_1,\mathbf m_2,\dots$, then
$$\mathbf M=\frac1{\Delta V}\sum_i\mathbf m_i .$$
For $N$ equal, parallel moments $\mathbf m$ per unit volume this is $\mathbf M=N\mathbf m$. The unit is ampere per metre.
$\mathbf M$ is an **average**, so it needs a window. The window must hold many atoms and still be small against the distance over which $\mathbf M$ changes. If both hold, its exact size does not matter. If no size does both, a smooth $\mathbf M$ has no clear meaning there.`,
      idea: String.raw`Slide a tiny window over a row of atoms. It sees a strong current loop, then a gap. A larger window cuts through loops only along its rim, while their number grows with its area. So the ripple dies out. Where places are filled at random, the average is less steady: with $n$ places it typically strays by a share of about $1/\sqrt n$. Make the window too large and it blurs what you wanted to see.

**The loops are not unique.** Currents in a crystal can be sorted into loops in more than one way. On a chessboard of wires, count a loop on every dark square. Or count opposite loops on the light squares and one loop round the rim. Each wire carries the same current. The moment per cell is $+\tfrac12$ in one count and $-\tfrac12$ in the other. The moment of the **whole** piece, rim included, is the same. So $\mathbf M$ inside goes with an account of what happens at the edge.`,
      caption: String.raw`**Average in a window:** drag the gold window, or use its sliders. Start small: the average leaps between loop and gap. Enlarge it: the purple band closes round the plan. Widen the view to 40 nm: the loops melt into a smooth shade. Then let $M$ repeat after 3 nm, or empty half of the places, and look for the useful range again.
**One current, many counts:** move the slider from 100% to 0%. The loops on the left change, the wires on the right do not. At 50% the cells cancel and the rim holds everything.
**Six real magnets:** choose the line so that it meets as many as you can. Five magnets share one $M$ to within 10%. Then choose magnet 6: it has the size of magnet 1.`,
      scope: String.raw`**The sheet is invented.** Cells of 0.25 nm, one layer thick, with on average one Bohr magneton in each. One per cell gives 594 kA/m. The averages are exact areas of loops inside a square window. “Within 10%” is our choice, and so is the test of sliding the window by up to 0.5 nm.
**Our own remarks.** The advice on the window and the example of the chessboard are ours; we found no open source for either. Real atoms carry spin moments too, which are not currents running round a wire.
**Real magnets.** Derby and Olbert found each moment by fitting readings of a small magnetometer along the axis. The divisions by the volume are ours, for perfect cylinders. They do not say why the sixth is weaker; a mean value also cannot show whether $M$ is even inside.
**Units.** Older tables use the cgs system. There 1 emu/cm³ is 1000 A/m. The name “emu” is not a unit in itself, as the guide of the US National Bureau of Standards notes.`,
      viz: windowViz,
    },
    {
      num: '8.2', kind: 'Phenomenon', name: 'Diamagnetism',
      deps: ['em-8.1', 'mech-9.13'], see: ['em-7.20', 'em-7.2', 'thermo-6.10'], tags: ['Larmor precession', 'induced moment', 'Bohr–van Leeuwen theorem', 'susceptibility'], credit: 'Classical no-go theorem: Bohr, 1911; van Leeuwen, 1919',
      refs: ['Griffiths §6.1 and Feynman II ch. 34 (syllabus guide; not read for this page)', 'Van Vleck 1977, Quantum mechanics: the key to understanding magnetism (Nobel lecture)', 'P. Curie 1895, in Œuvres de Pierre Curie (1908)', 'Essén & Fiolhais 2012, arXiv:1109.1968 (introduction and section on the theorem)', 'arXiv:2104.03201 (value for water)', 'arXiv:1904.09741 (value for graphite)', 'Haus & Melcher, Table 9.4.1', 'Langevin 1905; van Leeuwen’s thesis 1919 (not read; known from Van Vleck)'],
      links: { 'Van Vleck': VV, 'Curie’s works': CURIE, 'against the theorem': 'https://arxiv.org/pdf/1109.1968', water: 'https://arxiv.org/pdf/2104.03201', graphite: 'https://arxiv.org/pdf/1904.09741', 'table of χ': HM + '9.4.html', units: SP696 },
      statement: String.raw`A **diamagnetic** material gets a weak magnetisation against the applied field: its susceptibility $\chi=M/H$ is negative.
**Orbit model.** An electron (charge $-e$, mass $m$) runs on a circle of radius $r$ across a field $B$ that is switched on. If $r$ stays fixed, its moment along $\mathbf B$ changes by
$$\Delta m=-\frac{e^2r^2}{4m}B,$$
whichever way it runs. For $n$ atoms per volume with orbits in all directions this gives, in SI units per volume,
$$\chi=-\frac{\mu_0ne^2}{6m}\sum\langle r^2\rangle .$$
The model gives the right **size** for many materials. It is **not a derivation** from classical physics: classical charges in thermal equilibrium show no magnetism at all (Bohr, van Leeuwen). Quantum rules must hold the orbit.`,
      idea: String.raw`A growing $\mathbf B$ is circled by an electric field. It speeds up the electron that runs one way and slows down the other. The angular momentum about the nucleus changes by exactly $eBr^2/2$, with $r$ the present radius. Both changes give a moment against $\mathbf B$. This is Larmor’s turning (mech-9.13) seen as a current. In an atom whose moments cancel, only the changes remain.

**Why free electrons fail.** In a box each electron runs a small circle against the field. Add these up and you expect a large effect. But electrons near the wall bounce along it and drift round the box the other way. In thermal equilibrium the two cancel. The reason is short: a magnetic field does no work, so it does not enter the energy, and the classical law for equilibrium depends on energy alone. All directions of motion stay equally common at each place, and the mean moment is zero.`,
      caption: String.raw`**Switch on a field:** watch the two moments, one up and one down, both move down. Choose a negative field: both move up. Then leave out the electric field: the orbits deform. The two changes are now small and of opposite sign, and almost nothing of the common shift is left.
**Free electrons in a box:** raise the field. More electrons run whole circles, and the orange curve dips. Its lowest point is near 3.6. In stronger fields it comes back: still more circles, but each is smaller. The pink curve mirrors it all the way.
**Measured matter:** move your distance to the green point: the formula then gives the measured value. Compare green with pink for each substance, and bismuth with molten bismuth. Change the system of units: the number changes, the distance does not.`,
      scope: String.raw`**Scale.** The field on screen is absurdly strong. For an orbit with the radius of Bohr’s atom, 1 T changes the moment by 2.1 millionths. The first mode solves Newton’s equation for a charge about a fixed nucleus. “Law” there means the first-order formula; the small gap at strong field is real, because the orbit shrinks a little.
**The box** has perfect round walls and electrons that ignore each other. We add up 57,600 evenly spread starting states. That illustrates the theorem and does not prove it.
**A dispute.** Essén and Fiolhais argue that the theorem leaves out the magnetic field of the charges themselves, so that it holds only “under assumptions that do not necessarily hold”. They keep a classical diamagnetism possible. Van Vleck takes the theorem as the reason why magnetism needs quantum theory; as far as we know most physicists do.
**Langevin.** Van Vleck remarks that the theory of 1905 for *paramagnets* gave each atom a moment of fixed size, and so quantised without noticing. For the diamagnetic formula he notes only that the orbits must keep their size.
**Measured values.** Water: $-9.032\times10^{-6}$ at 20 °C, cited in arXiv:2104.03201; $-8.8$ and $-9.06\times10^{-6}$ are also in use. Curie’s value for water, 0.79 millionths per gram (cgs), is about 10% larger. Bismuth is Curie’s, and is given against his scale. It falls with warming by 0.115% per degree, and on melting it drops 20 or 25 times: his text and his summary disagree, his numbers give about 25. The reprint of 1908 gives the molten value as 0.38; his six samples (0.030 to 0.042) show that 0.038 is meant, and we use that. The atoms are the same before and after, so orbits held at single atoms cannot explain solid bismuth. The value for graphite is a typical one, for a field across the layers; the formula for all directions is only a rough guide there. Densities are standard values added by us. In copper the free electrons add effects of their own.`,
      viz: orbitViz,
    },
    {
      num: '8.3', kind: 'Phenomenon', name: 'Paramagnetism',
      deps: ['em-8.1', 'em-7.18'], see: ['thermo-5.2', 'thermo-6.10', 'em-5.2'], tags: ['Curie’s law', 'thermal agitation', 'susceptibility', 'oxygen'], credit: 'Measured law: Pierre Curie, 1895; theory: Langevin, 1905',
      refs: ['Feynman II ch. 35 (syllabus guide; not read for this page)', 'P. Curie 1895, in Œuvres de Pierre Curie (1908), pp. 275–278', 'de Haas, Wiersma & Capel 1929, The determination of the susceptibility of erbium sulphate at low temperatures, Proc. KNAW 32, pp. 739–744', 'Van Vleck 1977, Nobel lecture', 'Langevin 1905 (not read; known from Van Vleck)'],
      links: { 'Curie’s works': CURIE, 'erbium sulphate': 'https://dwc.knaw.nl/DL/publications/PU00015767.pdf', 'Van Vleck': VV },
      statement: String.raw`A **paramagnetic** material has atoms or molecules with moments of their own. In a field they lean towards it, and heat keeps mixing them up. Let $N$ moments per volume, each of fixed size $m$, be free to point anywhere, without acting on each other, at temperature $T$. In equilibrium
$$\begin{aligned}M&=Nm\,L(x),\quad x=\tfrac{mB}{kT},\\ L(x)&=\coth x-\frac1x .\end{aligned}$$
For $x\ll1$ this is a straight line, $L\approx x/3$. The susceptibility is then positive and falls as $1/T$ (**Curie’s law**):
$$\chi=\frac{\mu_0Nm^2}{3kT}=\frac CT .$$
With quantum rules $m^2$ becomes $g^2J(J+1)\mu_B^2$, where $\mu_B$ is the Bohr magneton (thermo-6.10). Moments that act on each other often follow $C/(T+\Delta)$ instead.`,
      idea: String.raw`The torque alone does not line a moment up (7.18): it swings or precesses. Collisions do the rest. They let a moment lose energy to its surroundings and win it back. At temperature $T$ a direction with energy $-mB\cos\theta$ is as common as $e^{x\cos\theta}$. Its average is $L(x)$.

**The lean is small.** For a moment of one Bohr magneton, $x$ is 0.0022 at 1 T and 300 K. For oxygen, with 2.83, it is 0.0063, and the mean $\cos\theta$ is 0.0021. Every direction is still nearly as common as any other. A thousand moments could not show it: chance alone moves their mean by 0.018. A gram of oxygen has about $2\times10^{22}$ molecules, and there chance is far too small to see.

**The slope weighs the moment.** $C$ contains $m^2$. So a balance, a magnet and a thermometer tell how large the moment of one molecule is.`,
      caption: String.raw`**Kicked moments:** each dot is the tip of one moment. The field comes on after 1.5 units of time. Raise the temperature to 300 K: the lean sinks below the noise. Then cool to 2 K at 10 T: the straight-line law now asks for more than is possible.
**Oxygen and a salt:** move the offset. For oxygen zero is good. For the salt, zero leaves a trend at the cold end, and 1.9 K removes it. Read the moment from the slope.
**The salt in a growing field:** the moment grows in proportion to the field, but each temperature has its own line. Plot it against $B_0/T$, then against $B_0/(T+1.9\,\mathrm K)$: the four lines become one.`,
      scope: String.raw`**The gas is a model.** Its moments have the size of oxygen’s but may point anywhere, as in Langevin’s theory; a real spin 1 has three allowed values along the field. They never freeze or touch. Each step offers a random turn and accepts it by the rule of Metropolis; time has no physical scale.
**Oxygen.** Curie’s second series, in glass bulbs under pressure. He took $33700/T$ as the law and wrote that it holds “probably” to better than 1%. He feared errors in the temperature, up to 14 degrees; so the slightly better offset of +7.6 K proves nothing. A straight line in $T$ misses by 7.6%, ten times more than $C/T$. The value at 249 °C is printed as 61.2, but the table’s own difference column needs 66.2. The moment comes out 4.5% above the value for spin 1. Part of this may be Curie’s scale: he took water as 0.79, today it is 0.72 (cgs, per gram).
**The salt.** Powder of erbium sulphate with water, 0.244 g, at the Leiden laboratory. The authors chose 1.9 K; our fit gives 2.0 K. They warn that forces were small and errors largest at the warm end. They found 9.0 Bohr magnetons, less than the 9.58 of a free ion; neighbours in the crystal act on the ion, and we do not compute that here. They saw no saturation “with certainty”. For a free ion we expect a loss of about 3% at the strongest point; the readings are not good enough to show or exclude it. Fields are the listed $H$ times $\mu_0$.
**Beyond this page.** In many metals weak paramagnetism has another cause, and there $\chi$ hardly depends on temperature. We give this without a source.`,
      viz: leanViz,
    },
    {
      num: '8.7', kind: 'Model', name: 'Linear magnetic media',
      deps: ['em-8.6'], see: ['em-5.7', 'em-8.2', 'em-8.3'], tags: ['susceptibility', 'permeability', 'saturation', 'soft iron'],
      refs: ['Griffiths §6.4 (syllabus guide; not read for this page)', 'Haus & Melcher, Electromagnetic Fields and Energy, §9.4 with Table 9.4.1', 'Franklin & Clark 1899, A Normal Curve of Magnetization of Iron, Physical Review 8, pp. 304–309', 'P. Curie 1895, in Œuvres (1908) (bismuth)', 'Goldfarb & Fickett 1985, NBS SP 696 (units)'],
      links: { 'table of χ': HM + '9.4.html', 'iron wire 1899': 'https://zenodo.org/records/1794305', 'Curie’s works': CURIE, units: SP696 },
      statement: String.raw`In a **linear** magnetic medium the magnetisation is proportional to the field $\mathbf H$ at the same place. If the medium is also the same in all directions,
$$\begin{aligned}\mathbf M&=\chi\mathbf H,\\ \mathbf B&=\mu_0(1+\chi)\mathbf H=\mu_0\mu_r\mathbf H .\end{aligned}$$
$\chi$ is the **volume susceptibility**, a pure number in SI units. $\mu_r=1+\chi$ is the relative permeability. $\chi$ is negative for diamagnetic and positive for paramagnetic matter.
This is a model of a material, not a law of nature. It needs fields that are not too strong, a fixed temperature, and **no memory** of earlier fields. Most weakly magnetic matter obeys it closely. Iron does not: its $M$ is large, bends over (**saturation**) and depends on its past.`,
      idea: String.raw`For weak matter the reason is in 8.2 and 8.3. The induced moment is proportional to $B$, and a lean is proportional to $B$ as long as $mB\ll kT$. Since $\chi$ is tiny, $B$ and $\mu_0H$ are nearly the same.

**What linearity buys.** If $\chi$ is the same everywhere, then $\nabla\times\mathbf M=\chi\nabla\times\mathbf H$. For steady currents this is $\chi\mathbf J_{\rm free}$. So bound current flows inside such a medium only where free current flows; the rest sits on surfaces.

**Why iron breaks it.** Neighbouring moments hold each other parallel in domains (8.9). A small field needs only to shift the order between domains, so $M$ rises steeply. When nearly all moments point along the field, nothing is left to gain. In this wire $M$ reaches 1.16 million A/m at the last reading. The listed platinum would have 1.0 A/m there.`,
      caption: String.raw`**Three samples:** each panel has its own scale; read the axes. Move $H$: in the weak samples the dashed line through your point always lies on the line of the material. In iron it turns, because no line through zero follows the curve. Then use one scale for all: the weak samples lie flat on zero.
**One iron wire, one number?** Look for the $\mu_r$ that meets most of the readings. Then change how the wire was treated. At $H$ = 51 A/m the same wire had $B$ = 0.013 T when plain, 0.032 T when shaken, and 0.394 T with the alternating field.`,
      scope: String.raw`**Weak samples.** The lines are drawn from one listed number each; they are not measured curves. Haus and Melcher give no temperature, pressure or field for their table. Bismuth is Curie’s value at 20 °C, turned into SI per volume with a density of 9.78 g/cm³. In crystals $\chi$ can depend on direction, and then it is a matrix.
**Iron.** W. S. Franklin and S. S. Clark measured one annealed wire in 1899. “Plain” is the ordinary curve, from a neutral state. For “alternating field” a second, alternating field was slowly taken to zero at each step while the steady one stayed on. That curve has almost no memory, but its $B/H$ is not the usual permeability. Its first value, 11,600, rests on a field given with one digit (0.01 oersted). Between readings we interpolate. One digit of the reading at 407 A/m is damaged in the scan.
**No single value for iron.** On the plain curve $B/(\mu_0H)$ starts near 200, peaks at 1,136 and falls to 401. The table of Haus and Melcher lists 5,500 for dynamo sheet and 1.4 million for iron crystals; those are in effect highest values. A figure for “iron” means little without its grade, treatment and field.`,
      viz: linearViz,
    },
  ],
};
