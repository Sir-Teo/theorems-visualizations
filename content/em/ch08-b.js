// Electromagnetism, chapter 8, part b: 8.4 bound currents, 8.5 uniformly magnetised sphere, 8.6 H and Ampère's law in matter, 8.8 boundary conditions. Views in ch08b.viz.js, models in ch08b.model.shared.js.
import { boundViz, sphereViz, ampereViz, boundaryViz } from './ch08b.viz.js';

const HM = 'https://web.mit.edu/6.013_book/www/chapter9/', FITZ = 'https://farside.ph.utexas.edu/teaching/jk1/Electromagnetism/', DERBY = 'https://arxiv.org/pdf/0909.3880', PROZOROV = 'https://arxiv.org/pdf/1712.06037', KIRTLEY = 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/b0be7bc0996b1a78e25504a32819cb6f_MIT6_061S11_ch6.pdf';

export default {
  collection: 'em', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Theorem', name: 'Bound currents: K_b = M × n̂ and J_b = ∇ × M',
      deps: ['em-8.1', 'pma-10.50'], see: ['em-5.4', 'em-7.12', 'em-7.16', 'vcalc-3.7'], tags: ['bound current', 'magnetisation', 'curl', 'surface current'],
      refs: ['Griffiths §6.2 (syllabus guide; not read for this page)', 'Fitzpatrick, Electromagnetism (University of Texas lecture notes), sections on magnetization and on boundary conditions', 'Haus & Melcher, Electromagnetic Fields and Energy §9.3 (the picture with magnetic charge)', 'Derby & Olbert 2009, Cylindrical magnets and ideal solenoids'],
      links: { 'curl of M': FITZ + 'node56.html', 'surface current': FITZ + 'node59.html', 'magnetic charge': HM + '9.3.html', 'measured magnets': DERBY },
      statement: String.raw`A body occupies a bounded region. Its magnetisation $\mathbf M$ (dipole moment per volume, in A/m) is smooth inside and up to the surface, and zero outside. $\hat{\mathbf n}$ is the outward normal. Then the body gives the same field $\mathbf B$ as these currents in empty space:
$$\begin{aligned}\text{inside:}\quad\mathbf J_b&=\nabla\times\mathbf M,\\ \text{surface:}\quad\mathbf K_b&=\mathbf M\times\hat{\mathbf n}.\end{aligned}$$
They are called **bound currents**, in A/m² and A/m. For any surface $S$ whose edge $\partial S$ does not run along the surface of the body, the bound current through $S$, inside and surface part together, is
$$I_b=\oint_{\partial S}\mathbf M\cdot d\mathbf l.$$
If the edge stays outside the body, $I_b=0$: what goes one way comes back.
If $\mathbf M$ is **uniform**, $\mathbf J_b=0$ and only the surface part is left.`,
      idea: String.raw`Think of matter as many small loops of current. A loop that lies wholly inside $S$ crosses it twice, once each way, and adds nothing. Only a loop **threaded by the edge** crosses once. Let there be $N$ loops per volume, each of area $a$ and current $I$. A piece $d\mathbf l$ of the edge along the loops’ axes threads $Na\,dl$ of them, so it adds $NIa\,dl=\mathbf M\cdot d\mathbf l$. That is the circulation law. For a small $S$ inside the body, Stokes’ theorem turns it into $\nabla\times\mathbf M$. For a thin rectangle across the surface only the inner side counts, and it gives $\mathbf M\times\hat{\mathbf n}$.

The equality of the fields follows from the potential of a dipole, $\mathbf A=\frac{\mu_0}{4\pi}\int\mathbf M\times\nabla'\frac1{|\mathbf r-\mathbf r'|}\,d^3r'$. Integrate by parts: the volume term has $\nabla'\times\mathbf M$ in the place of $\mathbf J$, the surface term has $\mathbf M\times\hat{\mathbf n}$.

Uneven is not enough. If $\mathbf M$ grows only **along itself**, its curl is zero, and nothing is left inside.`,
      caption: String.raw`**Cancel the neighbours:** start with uniform $\mathbf M$. Switch on “show only what is left over”: the walls between cells carry nothing, the edge carries everything. Now raise the unevenness. Current appears between the cells, and the sum along the cut still ends at zero. Take more cells: the steps close in on $-M$. Then choose “weaker to all edges” at 100%: the current moves away from the edge into the plate. **Count the current:** each pair of dots is one loop cut by the slice. The rectangle counts them. One slice is ragged; the mean of many agrees with $\oint\mathbf M\cdot d\mathbf l$. Compare “uniform” with “grows to the right”. “Grows upwards” is uneven too, but the count stays near zero as long as both upright sides are inside. Push the right side out of the block: the surface current comes in.`,
      scope: String.raw`Both pictures are models. The plate has $M$ of at most 1 MA/m (10 kA per cm of thickness), about that of a strong small magnet: a cylinder 12.7 mm long measured by Derby and Olbert has $M=1.09$ MA/m, so 13.9 kA run round it. The block is a toy with loops of 1 A and at most 3 A/cm; the loops are placed at random, the error is one standard error of the mean, and $\mathbf M$ is averaged over the width of a loop before it is added up along the edge.

No charge travels across the body: a bound current is the average of currents that stay in atoms. Electron spin counts as well; it gives a moment without any small loop that one could draw. $\mathbf M$ itself is an average (8.1), so the formulas say nothing about the field between atoms. The same body can also be described by magnetic charge, $-\nabla\cdot\mathbf M$ inside and $\mathbf M\cdot\hat{\mathbf n}$ on the surface; that gives $\mathbf H$ (8.6). Fitzpatrick states $\nabla\times\mathbf M$ and the current sheet at a boundary; the proof and the count of loops here are our own outline.`,
      viz: boundViz,
    },
    {
      num: '8.5', kind: 'Model', name: 'Uniformly magnetized sphere',
      deps: ['em-8.4', 'em-5.5'], see: ['em-7.17', 'em-7.16', 'em-7.13'], tags: ['magnetised sphere', 'demagnetising factor', 'dipole field', 'ellipsoid'],
      refs: ['Griffiths §6.2 (syllabus guide; not read for this page)', 'Fitzpatrick, Electromagnetism (University of Texas lecture notes), section on the uniformly magnetized sphere', 'Haus & Melcher §9.3 (the twin with electric polarisation)', 'Prozorov & Kogan 2018, Effective demagnetizing factors, arXiv:1712.06037'],
      links: { sphere: FITZ + 'node61.html', twin: HM + '9.3.html', 'other shapes': PROZOROV },
      statement: String.raw`A sphere of radius $R$ has uniform magnetisation $\mathbf M$, and there are no other sources. Its only bound current runs round the axis on the surface,
$$K_b=M\sin\theta,$$
with $\theta$ the angle from the axis. **Inside**, the field is uniform:
$$\begin{aligned}\mathbf B&=\tfrac23\,\mu_0\mathbf M,\\ \mathbf H&=\frac{\mathbf B}{\mu_0}-\mathbf M=-\tfrac13\,\mathbf M.\end{aligned}$$
So $\mathbf B$ points along $\mathbf M$ and $\mathbf H$ against it. **Outside**, right down to the surface, the field is that of a point dipole at the centre,
$$\begin{aligned}\mathbf B&=\frac{\mu_0}{4\pi}\,\frac{3(\mathbf m\cdot\hat{\mathbf r})\hat{\mathbf r}-\mathbf m}{r^3},\\ \mathbf m&=\tfrac43\pi R^3\,\mathbf M.\end{aligned}$$`,
      idea: String.raw`Cut the magnet into thin discs across $\mathbf M$. By 8.4 each disc of thickness $dz$ acts as a ring that carries $M\,dz$. On a sphere a strip of width $R\,d\theta$ has height $dz=R\sin\theta\,d\theta$, and this is where the $\sin\theta$ comes from. Add up the rings.

To see that the sum is exact, guess and check. Take the uniform field inside and the dipole outside. Both solve the equations of empty space. At the surface the normal part must agree: $\tfrac23\mu_0M\cos\theta$ on both sides. The part along the surface must jump by $\mu_0K_b$. Outside it is $+\tfrac13\mu_0M\sin\theta$ and inside $-\tfrac23\mu_0M\sin\theta$, counted in the direction of growing $\theta$. The difference is $\mu_0M\sin\theta$. The solution is unique, so the guess is right.

This luck holds for **ellipsoids** too: along an axis of the ellipsoid $\mathbf H=-N\mathbf M$ inside, with a number $N$ that depends only on the shape ($\tfrac13$ for a sphere). In a cylinder with uniform $\mathbf M$ the inner field is not uniform.`,
      caption: String.raw`**Build it from rings:** start with 6 rings and add more. The blue curve settles on the green one, inside and outside. Look at the lines, then switch from $B\div\mu_0$ to $H$: the picture outside stays, inside the lines turn round. Read along the axis: $B$ passes the pole without a jump, $H$ jumps. Read along the equator: the green curves of the exact sphere show the reverse, $H$ without a jump and $B$ falling by $M$, because of the surface current. The rings only approach this: between two rings $B$ is continuous, but with more rings its fall gets steeper and the misfit at the surface narrower. **Change the shape:** make the body long. $H$ inside fades and $B$ nears $\mu_0M$. Make it flat: at 0.1, $H$ is already $-0.86\,M$ and $B$ down to $0.14\,\mu_0M$. For an ever flatter plate $H$ tends to $-M$ and $B$ to zero. As long as it is an ellipsoid, the inside curves are flat. Cut the ends off square and they bend.`,
      scope: String.raw`$\mathbf M$ is given and stays uniform. In a real magnet it may give way to the reversed $\mathbf H$ inside, and then the current is no longer $M\sin\theta$. For scale: with $M$ = 1 MA/m the field inside the sphere is $B$ = 0.84 T and at the equator just outside 0.42 T the other way.

The rings carry the current of a disc each, placed at half its thickness; field strengths near a ring are far above the average, and the curve is cut off where it leaves the chart. All bodies in the second picture have the volume of the sphere and are magnetised along their length; the map uses 40 rings, the curve 1,500 or the exact formula of the cylinder. In an ellipsoid the lines of $H$ inside follow the exact formula. They are chosen apart from those outside, so compare strengths by the shade, not by how close the lines are. That only ellipsoids have a uniform inner field is stated by Prozorov and Kogan. The same sphere with polarisation in place of magnetisation is lesson 5.5: there $\mathbf E$ plays the part of $\mathbf H$. For the difference between loops and poles see 7.17.`,
      viz: sphereViz,
    },
    {
      num: '8.6', kind: 'Definition', name: 'The H field and Ampère’s law in matter',
      deps: ['em-8.4', 'em-7.12'], see: ['em-8.5', 'em-5.6', 'em-7.13'], tags: ['H field', 'Ampère’s law', 'free current', 'permanent magnet'],
      refs: ['Griffiths §6.3 (syllabus guide; not read for this page)', 'Haus & Melcher §9.4 (when free current fixes H)', 'Fitzpatrick, Electromagnetism (University of Texas lecture notes), section on magnetization', 'Derby & Olbert 2009, Cylindrical magnets and ideal solenoids'],
      links: { 'when free current is enough': HM + '9.4.html', definition: FITZ + 'node56.html', cylinder: DERBY },
      statement: String.raw`For steady currents define
$$\mathbf H=\frac{\mathbf B}{\mu_0}-\mathbf M,$$
in A/m. Then, for every closed curve $C$,
$$\begin{aligned}\oint_C\mathbf H\cdot d\mathbf l&=I_{\text{free}},\\ \oint_C\frac{\mathbf B}{\mu_0}\cdot d\mathbf l&=I_{\text{free}}+I_b.\end{aligned}$$
$I_{\text{free}}$ is the current we send through wires, $I_b$ the bound current of 8.4, each counted through a surface with edge $C$. At a point, $\nabla\times\mathbf H=\mathbf J_{\text{free}}$.
This does **not** make $\mathbf H$ the field of the free currents. It has sources of its own wherever $\mathbf M$ begins or ends:
$$\nabla\cdot\mathbf H=-\nabla\cdot\mathbf M.$$
A magnet with no free current at all has $\mathbf H\neq0$.`,
      idea: String.raw`Ampère’s law (7.12) counts all current: $\nabla\times\mathbf B/\mu_0=\mathbf J_{\text{free}}+\nabla\times\mathbf M$. Move the last term to the left and the bound part is gone. That is useful because we control the free current and seldom know the bound one.

But a curl is only half of what fixes a field. The other half comes from $\nabla\cdot\mathbf B=0$. If $\mathbf M$ ends on a surface, as at the ends of a bar, $\mathbf H$ starts or stops there as if charge sat on it. So round a closed loop the sum of $\mathbf H$ may be zero while $\mathbf H$ is not: it runs with you on one part and against you on the other.

Free current alone gives $\mathbf H$ only if symmetry makes $\nabla\cdot\mathbf M$ vanish, surface included, as in a closed ring with $\mathbf M$ running round it. Cut the ring, and the symmetry is gone.`,
      caption: String.raw`**A magnet and a wire:** the loop starts across the upper face of the magnet. Follow the two sums: that of $H$ ends at zero, that of $B\div\mu_0$ at the bound current. Drag the loop, or use the sliders, until it takes in the wire as well. Then set the wire to zero: $H$ is still there, in the magnet and round it, but every loop adds up to zero. Centre the loop on the magnet and make it large enough for all of it: the bound current out and back cancels. Switch to $B\div\mu_0$ to see the faces that carry it. **Cut a ring magnet:** close the gap. With no current in the winding $H$ is zero, although the ring is fully magnetised. Open the gap a little: $H$ is strong in the gap and points the other way in the metal, and the loop still adds up to zero. Now send current through the winding, with and without a gap.`,
      scope: String.raw`Both magnets are endless into the page, so the pictures are flat and the fields have exact formulas. $\mathbf M$ is fixed at 100 kA/m and does not react to the wire; in real material it does (8.7). The bar is magnetised across its length. The winding is an even sheet of current that also crosses the gap. The line sums are integrated along the loop and compared with the current counted from the drawing; if the loop touches a face or a corner of the bar the field is singular there, and the last digit may be off.

A real, short magnet does the same. For a uniformly magnetised cylinder, the exact field on the axis gives in the middle $H=-0.804\,M$, $-0.293\,M$, $-0.106\,M$ and $-0.019\,M$ for a length of 0.2, 1, 2 and 5 diameters. Haus and Melcher say that besides Ampère’s law one must use the continuity of flux, and name the toroid as a case where symmetry is enough. For changing fields the displacement current must be added. $\mathbf B$ is the averaged field; which of the two is “the” magnetic field is a matter of names.`,
      viz: ampereViz,
    },
    {
      num: '8.8', kind: 'Theorem', name: 'Boundary conditions for B and H',
      deps: ['em-8.6', 'em-7.16'], see: ['em-5.8', 'em-2.13', 'em-8.5'], tags: ['boundary conditions', 'refraction of field lines', 'permeability', 'iron'],
      refs: ['Griffiths §6.3 (syllabus guide; not read for this page)', 'Haus & Melcher §9.6', 'Kirtley, MIT 6.061 ch. 6, section 3.5', 'Fitzpatrick, Electromagnetism (University of Texas lecture notes), section on boundary conditions'],
      links: { 'two outcomes': HM + '9.6.html', 'engineers’ rule': KIRTLEY, conditions: FITZ + 'node59.html' },
      statement: String.raw`Two media meet at a smooth surface with free surface current $\mathbf K_f$. $\hat{\mathbf n}$ is the unit normal from side 1 to side 2. For steady fields that have a limit on each side,
$$\begin{aligned}B_{2}^{\perp}&=B_{1}^{\perp},\\ \mathbf H_2^{\parallel}-\mathbf H_1^{\parallel}&=\mathbf K_f\times\hat{\mathbf n}.\end{aligned}$$
Now let both media be linear and isotropic, $\mathbf B=\mu\mathbf H$, let $\mathbf K_f=0$ and let the field have a part across the surface. If it makes the angles $\theta_1$ and $\theta_2$ with the normal, then
$$\frac{\tan\theta_2}{\tan\theta_1}=\frac{\mu_2}{\mu_1}.$$
A line that leaves iron for air bends **towards** the normal. A line that enters iron bends **away** from it.`,
      idea: String.raw`A flat box across the surface: no flux is lost, so $B^\perp$ is the same on both sides. A thin rectangle across it: $\oint\mathbf H\cdot d\mathbf l$ counts free current only, so $\mathbf H^\parallel$ is the same on both sides unless a free current runs in the surface. Bound current does run there; it is why $\mathbf B^\parallel$ jumps.

Divide $B^\parallel=\mu H^\parallel$ by $B^\perp$: this gives $\tan\theta=\mu H^\parallel/B^\perp$, and only $\mu$ differs.

If $\mu_1\gg\mu_2$, then $\theta_2$ is small **for a fixed** $\theta_1$. That is the rule “lines leave iron at right angles”. But the closer $\theta_1$ is to 90°, the larger $\mu_1/\mu_2$ must be. With $\mu_1/\mu_2\to\infty$ two things can happen: $\theta_2\to0$, or $\theta_1\to90°$. Haus and Melcher put it so: which of the two holds depends on how the field is excited.`,
      caption: String.raw`**Cross the surface:** a line in iron, 10° above the surface, comes out almost exactly along the normal. Lower $\mu_r$ below to 10 and to 2: it leans over. Back at 1,000, make the angle smaller: at 0.1° the line still comes out within 30° of the normal, at 0.01° it does not. Go back to 0.1° and put a free current of 500 A/m in the surface: the angle above falls from about 30° to about 12°, so the rule for the angles fails, while $B$ across the surface is the same on both sides. Set the current back to 0. To go from air into iron, set the lower side to 1, the upper to 1,000 and the angle to about 45°: in the iron the line lies almost flat along the surface. **Round an iron ball:** in a field from outside, raise $\mu_r$. The gold curve sinks towards zero, except near the equator. Then put the source inside: the gold curve no longer moves at all. The lines leave at every angle, however good the iron.`,
      scope: String.raw`The first two equations hold for any material, also for a permanent magnet. The rule for the angles needs $\mathbf B=\mu\mathbf H$; iron follows that only roughly (8.7), and its $\mu_r$ here is a number you choose. It says nothing if the field runs exactly along the surface: then there is no part across it, and $\mathbf B$ is parallel on both sides.

In the first picture the larger of the two $B$ is 1 T, counted without the surface current; the lines are drawn as if both fields were uniform. The ball is exact. In a uniform field $\tan\theta_{\text{out}}=\tan\theta/\mu_r$ with $\theta$ the place on the surface, counted from the pole; at the equator itself the field runs along the surface. For $\mu_r$ above 10 the picture with the coil shows inside only lines that close there; those that come out run crowded along the axis and under the surface. For a small coil at the centre $\tan\theta_{\text{out}}=\tfrac12\tan\theta$ for every $\mu_r$. The formulas are our own solution of the two conditions; Haus and Melcher treat the same coil in a ball. Kirtley’s notes give the short rule, that the field must be perpendicular to very permeable material. It is sound where the source lies outside, away from places where the field grazes the surface.`,
      viz: boundaryViz,
    },
  ],
};
