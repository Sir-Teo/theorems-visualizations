import { domainViz, loopViz, circuitViz, magnetViz } from './ch08c.viz.js';

const VIROT = 'https://arxiv.org/pdf/1202.6162', FESN = 'https://arxiv.org/pdf/2106.08791', GLL = 'https://arxiv.org/pdf/cond-mat/0604668', DURIN = 'https://arxiv.org/pdf/cond-mat/0404512', VLECK = 'https://www.nobelprize.org/uploads/2018/06/vleck-lecture.pdf';
const BARK = 'https://archive.org/details/per_physikalische-zeitschrift_physikalische-zeitschrift_1919-09-01_17', HEFMAG = 'https://zenodo.org/records/5910893', STEINMETZ = 'https://archive.org/details/per_transactions-american-institute-of-electrical_1892-01_9_1', EWING = 'https://zenodo.org/records/2291949/files/article.pdf', S355 = 'https://arxiv.org/pdf/2611.05109';
const WIRE = 'https://zenodo.org/records/1794305', KIRTLEY = 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/b0be7bc0996b1a78e25504a32819cb6f_MIT6_061S11_ch6.pdf', HM97 = 'https://web.mit.edu/6.013_book/www/chapter9/9.7.html', HM94 = 'https://web.mit.edu/6.013_book/www/chapter9/9.4.html';
const DERBY = 'https://arxiv.org/pdf/0909.3880', SHULMAN = 'https://arxiv.org/pdf/2207.09911';

export default {
  collection: 'em', chapter: 8,
  items: [
    {
      num: '8.9', kind: 'Phenomenon', name: 'Ferromagnetism and domains',
      deps: ['em-8.1'], see: ['stoch-7.4', 'em-7.18'], tags: ['ferromagnetism', 'domains', 'stray field', 'Barkhausen noise'], credit: 'Weiss, 1907 (molecular field); Barkhausen, 1919 (jumps heard, found with Tuczek two years earlier); Bloch, 1932 (walls); Landau & Lifshitz, 1935 (domain structure)',
      refs: ['Griffiths §6.4 (syllabus guide; not read for this page)', 'Feynman II ch. 36 (syllabus guide; not read for this page)', 'Virot, Favre, Hayn & Kuz’min, Theory of magnetic domains in uniaxial thin films, arXiv:1202.6162', 'Domains in Fe₃Sn₂ lamellae, arXiv:2106.08791, Fig. 2', 'Giuliani, Lebowitz & Lieb, arXiv:cond-mat/0604668', 'Barkhausen 1919, Phys. Z. 20, 401', 'Durin & Zapperi, The Barkhausen effect, arXiv:cond-mat/0404512', 'Van Vleck, Nobel lecture 1977', 'Weiss 1907, Bloch 1932, Landau & Lifshitz 1935 and Kittel 1949 (not read; known from the papers above)'],
      links: { 'stripes in a plate': VIROT, 'measured widths': FESN, 'no uniform ground state': GLL, 'Barkhausen 1919': BARK, 'Barkhausen effect, review': DURIN, 'Van Vleck': VLECK },
      statement: String.raw`In a **ferromagnet**, neighbouring moments pull each other parallel, strongly enough to line up without any outer field. Yet a piece of iron need not act as a magnet: it is divided into **domains**, each magnetised in its own direction. They come from a balance. A **wall** between two domains costs an energy $\sigma$ per area. A single domain costs more **stray-field** energy, because its field fills the space outside.
For a plate of thickness $h$, magnetised across with $\pm M$ in stripes of width $d$, the energy per area of plate is
$$\frac Ea\approx0.136\,\mu_0M^2d+\frac{\sigma h}{d}.$$
It is least at
$$d=\sqrt{\frac{\sigma h}{0.136\,\mu_0M^2}},$$
if wall thickness $\ll d\ll h$. An outer field lets the domains along it grow, mostly because walls move, and they move in **jumps**.`,
      idea: String.raw`**Why parallel?** Not by their magnetic fields: Van Vleck recalls that Weiss’s “molecular field” of 1907 had to be of order 1000 times the magnetisation, while dipoles give about $4\pi/3$ in the same (Gaussian) units. In 1928 Heisenberg explained it by the quantum **exchange** energy between electrons.
**Why domains?** Coupling between neighbours alone does not make them. It only charges for walls, so its lowest state has none, and domains that form after a random start keep growing. The stray field changes this. Moments that stand side by side and parallel repel, weakly but at every distance. In a flat grid with a repulsion that falls as $1/r^3$, Giuliani, Lebowitz and Lieb prove that the uniform state is never the lowest one, however strong the coupling. That stripes are the lowest is a conjecture.
**The square root.** Narrow stripes need many walls; wide ones let the field reach far out. The first cost falls as $1/d$, the second grows as $d$. The sum is least where the two are equal.
**Jumps.** Flaws hold a wall back until the field is strong enough; then it slides to the next hold. Each slide is a small, sudden change of flux.`,
      caption: String.raw`**With and without stray field:** both grids start from the same random moments. Move the sweeps forward. With coupling alone the domains go on growing, until one is left or two broad bands stay. With the stray field the growth stops or becomes very slow. A larger $g$ gives finer domains.
**The balance in a plate:** move the gold width to the lowest point of the black curve. Then go from a plate of 200 nm to one of 800 nm: the best width about doubles. Raise the wall energy until the green line meets the measured points.
**Magnetise it:** raise the field. Gold regions grow beside the blue ones, and the curve climbs in steps. Compare weak with strong pinning, and listen. With medium or strong pinning a few moments that pointed up turn down for a while, although the field rises (purple): the stray field of others that have turned up pushes them.`,
      scope: String.raw`**The grid is a model, not iron.** It has 64 × 64 moments, up or down only, with joined edges, as in a thin film magnetised across. Its energies are the coupling $J$ per neighbour pair and $g/r^3$ for every pair; heat acts with $kT=0.6J$. The runs were made beforehand. “Width” is worked out from the number of unlike neighbours, as if the walls ran in all directions alike; when only a small spot is left it can exceed the grid. Runs without any wall are left out of the mean. After 2,000 sweeps, seven of ten runs with coupling alone had one domain left and three had two bands. The ramp starts from a pattern without heat, and flaws are random fields on each moment with a spread of 0.3, 0.6 or 1 $J$.
**The plate** uses the exact field energy of a square wave on both faces; the square-root law leaves out how the faces act on each other. We read the 14 measured points off a figure, to about ±10 nm in the period (two stripes). They follow the root law well. Its size is another matter: with the authors’ constants for Fe₃Sn₂ the textbook wall energy $4\sqrt{AK}$ is 2.6 mJ/m², and the law then gives about 55% of the measured width. A wall energy of 8.4 mJ/m² fits, but that is our fit. The law also assumes that the moments strictly stand across the plate; here the ratio $2K/\mu_0M^2$ is only 0.15.
**What Barkhausen heard.** Barkhausen wrote that “molecular magnets” flip in jumps. That walls cause the noise was shown by Williams and Shockley in 1949, according to Durin and Zapperi. It does not come from whole domains flipping at once.`,
      viz: domainViz,
    },
    {
      num: '8.10', kind: 'Phenomenon', name: 'Hysteresis',
      deps: ['em-8.9', 'em-8.6'], see: ['em-8.11'], tags: ['hysteresis', 'remanence', 'coercive field', 'iron losses'], credit: 'Ewing, 1885–1890 (loops, and the idea of interacting molecular magnets); Steinmetz, 1892 (the exponent 1.6)',
      refs: ['Griffiths §6.4 (syllabus guide; not read for this page)', 'Feynman II ch. 36 (syllabus guide; not read for this page)', 'M. Pasquale (INRIM), EMPIR 19ENG06 HEFMAG, loops of electrical steel, Zenodo 5910893, CC BY 4.0', 'Steinmetz 1892, On the Law of Hysteresis, Trans. AIEE 9, no. 1', 'Ewing 1890, Phil. Mag. 30, 205 (first two pages)', 'Comparison of hysteresis models for S355 steel, arXiv:2611.05109', 'Haus & Melcher, Electromagnetic Fields and Energy §9.4'],
      links: { 'steel loops (data)': HEFMAG, 'Steinmetz 1892': STEINMETZ, 'Ewing 1890': EWING, 'models for S355 steel': S355, 'table of magnets': HM94 },
      statement: String.raw`In a ferromagnet $M$ depends on the past, not only on the present $H$. Cycle $H$ between two limits; once the material has settled, $M$ runs round a closed **loop**. At $H=0$ a **remanent** magnetisation is left, and a reversed **coercive field** is needed to bring $M$ to zero.
In each closed cycle the field does the work, per volume,
$$w=\oint H\,dB=\mu_0\oint H\,dM.$$
This is the **area of the loop**. The material ends as it began, so this energy has left as heat.
How the area grows with the peak field $B_m$ is a matter of measurement. In 1892 Steinmetz fitted
$$w=\eta\,B_m^{1.6}.$$
The exponent is a fit, not a law of nature.`,
      idea: String.raw`**Why area is work.** To raise $B$ by $dB$ in a volume, the source of the current must supply $H\,dB$ per volume. While $H$ falls, part of it comes back. If the way back were the way out, all of it would. The lag makes the way back different, and the area between the two is missing.
**Why there is a lag.** In the domain model no friction is put in. A moment turns only when it has become unstable, and then others follow in a jump. In a jump the energy drops at once, and the drop becomes heat. Backwards the jump happens at another field. Ewing argued in 1890 that magnets acting on one another are enough to explain hysteresis “without any notion of friction”.
**A test, not a definition.** The model adds up the heat flip by flip, and separately the work $H\,dM$. For a closed loop the two agree. Whenever the pattern does not return, as often in a first cycle, they do not: the difference stays in the pattern.`,
      caption: String.raw`**Loops of real steel:** follow the cycle. The red curve falls where the steel gives energy back and ends at the area of the loop. Take out the lag: now everything comes back. Put it back and compare the two steels.
**Steinmetz’s fit:** start with 1.6, then take the best exponent. Try 2 and 1 and watch the misses line up on a curve. Then change the measurements: the best exponent changes too.
**Cycle the domain model:** at the opening setting the first cycle does not close, and work and heat differ. Raise the number of the cycle until the pattern repeats. With a largest field of 1.2 and pinning of 0.6 it has not settled even after six cycles. With a largest field of 3 already the first cycle closes: nearly every moment has turned, and nothing recalls the start. With a very small field the loop is thin and far from full magnetisation.`,
      scope: String.raw`**The steel loops** are measurements by M. Pasquale at INRIM (HEFMAG project), licence CC BY 4.0; we kept every 20th point. They were taken at 50 Hz, so the area is the **total** loss: eddy currents (chapter 9) add to the hysteresis of slow cycles. The files give the polarisation $J=\mu_0M$; $\oint H\,dJ=\oint H\,dB$ over a closed cycle. The loop without lag is made up: the middle line between the two branches.
**Steinmetz.** The table is computed from Ewing’s measurements; one of its ten losses is hard to read (3990 or 3996). With $B$ in gauss and heat in erg/cm³ Steinmetz took $\eta=0.002$ for this iron. The coefficient belongs to the iron: for Steinmetz’s own series at 205 Hz it is 0.002434. A free fit gives 1.55 for the table and 1.61 for that series. Two steels of today at 50 Hz give 1.81 (motor steel, 0.5 to 1.5 T) and 2.65 (transformer steel, 1.5 to 1.8 T, close to saturation), from three points each; one paper gives 1.45 for the structural steel S355. A power law without its range of $B$ says little.
**The domain model** is not a model of iron. It has no heat motion and no time, so a slow and a fast cycle give the same loop. Real loops depend on frequency and temperature. Smooth formulas for loops exist, such as that of Jiles and Atherton; the paper on S355 steel calls it “merely postulated”.
**Hard and soft.** Coercive fields span a wide range: about 50 A/m for the motor steel here, 4,000 A/m for a carbon steel and 143,000 A/m for the ferrite Ferroxdur 2 (table of Haus and Melcher).`,
      viz: loopViz,
    },
    {
      num: '8.11', kind: 'Model', name: 'Magnetic circuits and electromagnets',
      deps: ['em-8.7', 'em-7.13'], see: ['em-8.10', 'em-7.16'], tags: ['reluctance', 'air gap', 'saturation', 'electromagnet'],
      refs: ['Feynman II ch. 36 (syllabus guide; not read for this page)', 'Kirtley, MIT 6.061 notes ch. 6, Magnetic Circuits', 'Haus & Melcher, Electromagnetic Fields and Energy §9.7', 'Franklin & Clark 1899, A Normal Curve of Magnetization of Iron, Phys. Rev. 8, 304 (Tables I and III)', 'Steinmetz 1892, Trans. AIEE 9, no. 1 (the word reluctance)'],
      links: { 'magnetic circuits': KIRTLEY, 'analogy with circuits': HM97, 'iron curves of 1899': WIRE, 'Steinmetz 1892': STEINMETZ },
      statement: String.raw`An iron ring with middle line $l$ and section $A$ carries $N$ turns with current $I$ and has a gap of width $g$. **Assume** that all flux stays in the iron and crosses the gap straight. Then the flux $\Phi=BA$ is the same all round, and Ampère’s law for $H$ gives
$$NI=H(B)\,(l-g)+\frac{B\,g}{\mu_0}.$$
If the iron has a constant $\mu_r$, this looks like Ohm’s law:
$$NI=\Phi\left(\frac{l-g}{\mu_0\mu_rA}+\frac{g}{\mu_0A}\right).$$
The brackets hold the **reluctances** of iron and gap. A gap of 1 mm counts as much as $\mu_r$ millimetres of iron. Two faces attract each other with the force
$$F=\frac{B^2A}{2\mu_0}.$$`,
      idea: String.raw`**The analogy.** Ampère’s law plays the part of Kirchhoff’s voltage law, and the conservation of flux that of the current law. It has limits. Iron has no fixed $\mu_r$: it saturates. And a steady flux uses up no energy; only the current heats the wire.
**How to solve it.** Iron ties $B$ to $H$ by its measured curve. Winding and gap tie them by a straight line, which starts at $H=NI/(l-g)$ and gets flatter as the gap widens. The ring works where line and curve cross.
**Why a small gap matters so much.** Iron with $\mu_r=1000$ needs one thousandth of the $H$ that air needs for the same $B$. So the gap soon takes nearly all the ampere-turns.
**Lifting and holding.** The pull goes with $B^2$. When the keeper touches, the gap is nearly gone and $B$ is large. So a current that holds a load easily may fail to lift it across one millimetre.
**The bulge.** Near the edge of a gap the field spreads out. The gap then passes more flux than $BA$, and its true reluctance is smaller.`,
      caption: String.raw`**A ring with a gap:** widen the gap from 1 to 2 mm at 500 A: the field falls by 43%. Go back to 1 mm and take iron away instead: down to 30% of the section the loss is smaller than that, at 20% it is larger, because the thin iron saturates. Set the gap to zero: the iron alone decides.
**The field bulges out:** count the flux farther and farther from the edge. The pink curve keeps rising, so there is no single “fringing number”. Then widen the gap.
**Hold or lift:** bring the keeper closer until it rises. Read the last line: how many ampere-turns lift it from there, and how few hold it.`,
      scope: String.raw`**The example.** Middle line 0.5 m, square pole faces of 2 cm. Thinner iron keeps its full pole faces. Everything on the ring and the lifting magnet is computed; we found no open measurement of such a ring.
**The iron** is soft annealed wire measured by Franklin and Clark in 1899. “First magnetisation” starts from the neutral state (their Table III). “Alternating field at each step” is their Table I: such a field was slowly reduced to zero while $H$ stayed on, which gives a much larger $B$ (8.7 shows both curves). The iron has no memory in this model, although real iron has: a keeper can stick after the current is cut. Between the points we draw straight lines.
**“A millimetre of gap matters more than most of the iron”** holds for this ring at 500 A down to about 30% of the iron. It is no general rule.
**Bulging field.** The second picture is exact for two long, thick blocks of very permeable iron (a flat problem solved by a conformal map); both edges are treated as if alone, and the corners of the face are estimated. The gap field in the *middle* hardly changes; it is the flux that grows. The switch in the first picture uses the rule of thumb $(a+g)^2$ for a face of side $a$. By our map this equals counting the flux out to about 1.1 gap widths.
**Lifting** leaves the bulge out, counts the keeper’s own weight in the load, and takes 0.02 mm as “touching”, for rough faces. This choice sets the holding force: a better contact holds more.`,
      viz: circuitViz,
    },
    {
      num: '8.12', kind: 'Model', name: 'Bar magnet versus solenoid',
      deps: ['em-8.6', 'em-8.5'], see: ['em-7.13', 'em-8.4', 'em-7.17'], tags: ['bar magnet', 'solenoid', 'B and H', 'permanent magnets'],
      refs: ['Griffiths §6.3 (syllabus guide; not read for this page)', 'Derby & Olbert 2009, Cylindrical magnets and ideal solenoids, arXiv:0909.3880', 'Shulman 2022, Magnetic field of a permanent magnet, arXiv:2207.09911'],
      links: { 'exact field, falling magnets': DERBY, 'measured faces': SHULMAN },
      statement: String.raw`A cylinder of radius $a$ and length $L$ has the uniform magnetisation $\mathbf M$ along its axis. A coil of the same shape, wound so closely that its current is an even sheet, carries $nI=M$ amperes on each metre of length. Then
$$\mathbf B_{\text{magnet}}=\mathbf B_{\text{coil}}\quad\text{everywhere},$$
inside and outside. With no other sources the two differ in $\mathbf H$, and only inside:
$$\mathbf H_{\text{magnet}}=\frac{\mathbf B}{\mu_0}-\mathbf M,\qquad\mathbf H_{\text{coil}}=\frac{\mathbf B}{\mu_0}.$$
On the axis, at the distance $z$ from the centre,
$$\begin{aligned}\frac{B}{\mu_0M}=\frac12\Bigl[&\frac{z+L/2}{\sqrt{a^2+(z+L/2)^2}}\\&-\frac{z-L/2}{\sqrt{a^2+(z-L/2)^2}}\Bigr].\end{aligned}$$`,
      idea: String.raw`**The same B.** A uniform $\mathbf M$ acts like the bound current $\mathbf M\times\hat{\mathbf n}$ on the surface (8.4): $M$ amperes per metre round the side, nothing on the flat faces. That is exactly the sheet of the coil. The Biot–Savart law does not ask what carries the current.
**A different H.** There is no free current, so $\oint\mathbf H\cdot d\boldsymbol\ell=0$ round every loop. A loop along the axis and back outside gains outside; so inside, $\mathbf H$ must on the whole run backwards. Seen another way, $\nabla\cdot\mathbf H=-\nabla\cdot\mathbf M$ puts sources on the N face and sinks on the S face, and lines of $\mathbf H$ start and end there. Lines of $\mathbf B$ pass straight through: inside the magnet they run from S to N.
**Half on the face.** At the end of a very long magnet $B=\mu_0M/2$ on the axis: put two such ends together, and each gives half of the full field.
**A real coil** has separate turns. Close to them the field is lumpy. The lumps fade fast with distance; what is left comes from the ends and falls to about a quarter when the turns are doubled.`,
      caption: String.raw`**B and H of a magnet:** switch between the lines of B and of H. Outside nothing changes; inside, the lines of H turn round and end on the faces. Then change the object to the coil: H now equals B/µ₀. Go back to the bar magnet and make it a flat disc of length/diameter 0.2: at its centre H reaches four fifths of −M, and B is only a fifth of µ₀M.
**Wind the twin coil:** start with 1 turn and add more. The red halo shrinks to the wires. Move the gold wrapping outwards: fewer turns are enough.
**Real magnets:** compare the measured point with the curve, then change the remanence. Step through the falling magnets.`,
      scope: String.raw`**Conditions.** $\mathbf M$ is uniform and stays fixed whatever $\mathbf H$ is. Good neodymium magnets come close to this; soft iron does not. Outside, the agreement needs the same shape and an even current sheet with $nI=M$.
**How it is computed.** The field is the exact formula with complete elliptic integrals, in the form of Derby and Olbert; we checked it against a direct sum over rings. Lines of $\mathbf B$ and $\mathbf H$ are followed through this field. Neighbouring lines in the cut enclose equal flux round the axis, so they crowd away from the axis even where the field is even. The line on the axis is extra.
**Shapes.** For length/diameter 0.2, 1, 2 and 5 the field at the centre is 0.196, 0.707, 0.894 and 0.981 of $\mu_0M$, and on the face 0.186, 0.447, 0.485 and 0.498.
**Measured faces.** Shulman measured 0.60 ± 0.01 T close to a stack of 22.8 mm diameter and 30 mm length with a stated remanence of 1.3 T; the formula gives 0.602 T. A stack of 10 mm by 27 mm at 1.15 T gave 0.55 T, against 0.531 T. The remanence is an input here, so this tests one number, not the whole field.
**Falling magnets.** Derby and Olbert dropped six magnets through a copper tube, which brakes them by induction (chapter 9). We show their measured average speeds and those they computed from the moment of each magnet; the largest gaps are 5% and 7%. The moments came from readings of the field with a small magnetometer. The factory value was not used, so this is a test of field and braking together.`,
      viz: magnetViz,
    },
  ],
};
