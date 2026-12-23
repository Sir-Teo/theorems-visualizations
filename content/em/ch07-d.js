// Electromagnetism, chapter 7, part d: lessons 7.13–7.16 (Ampère's law with symmetry, vector potential, Coulomb gauge, surface current).
import { symmetryViz, potentialViz, coulombViz, sheetViz } from './ch07d.viz.js';

const RAILGUN = 'http://kirkmcd.princeton.edu/examples/railgun.pdf', CODATA = 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt', OCW10 = 'https://ocw.mit.edu/courses/8-07-electromagnetism-ii-fall-2012/bd0f46dff196aa1597e1b05415519b79_MIT8_07F12_ln10.pdf';

export default {
  collection: 'em', chapter: 7,
  items: [
    {
      num: '7.13', kind: 'Method', name: 'Ampère’s law with symmetry',
      deps: ['em-7.12'], see: ['em-1.16', 'em-6.1'], tags: ['solenoid', 'toroid', 'symmetry', 'Ampère’s law'],
      refs: ['Griffiths §5.3', 'Purcell ch. 6', 'Simpson, Lane, Immer & Youngquist 2001 (NASA), field of a loop', 'CODATA 2022'],
      links: { loop: 'https://ntrs.nasa.gov/api/citations/20010038494/downloads/20010038494.pdf', constants: CODATA },
      statement: String.raw`Ampère’s law gives one number: the sum of $\mathbf B\cdot d\mathbf l$ round a closed curve. It gives $\mathbf B$ itself only if symmetry tells you beforehand where $\mathbf B$ points and where it is constant, and if a curve fits that pattern. For steady current $I$:
- **Endless coil**, wound closely and evenly with $n$ turns per metre, with no net current along it:
$$B=\begin{cases}\mu_0nI&\text{inside}\\0&\text{outside.}\end{cases}$$
- **Closed ring (toroid)** of $N$ close, even turns, with no net current round the ring, at distance $r$ from the axis of the ring:
$$B=\begin{cases}\dfrac{\mu_0NI}{2\pi r}&\text{inside}\\0&\text{outside.}\end{cases}$$
The law holds for every steady current. These two results do not: a coil of finite length only comes close to the first.`,
      idea: String.raw`Slide an endless coil along its axis, turn it about the axis, or reflect it in a plane across the axis: the current stays the same. A mirror reverses the part of $\mathbf B$ that lies in the mirror plane, so that part must be zero. Hence $\mathbf B$ runs along the axis and depends only on the distance from it. A rectangle wholly outside encloses no net current, so the outside field is the same everywhere; far away it is zero. A rectangle across the wall, of length $\ell$, then gives $B\ell=\mu_0n\ell I$.

A finite coil has lost the first symmetry. The outside and the two ends of the rectangle now add something, and the axis gets less. For a coil of length $L$ and radius $R$, treated as an even sheet of current, the field on the axis is
$$\begin{aligned}\text{middle:}\quad&\mu_0nI\,\frac{L}{\sqrt{L^2+4R^2}},\\ \text{end:}\quad&\frac{\mu_0nI}2\,\frac{L}{\sqrt{L^2+R^2}}.\end{aligned}$$
The end tends to **one half**: an endless coil is two half-endless ones, and each gives half.`,
      caption: String.raw`**The four sides:** move the rectangle to the end of the coil. The sides still add up to the current through the rectangle; only the shortcut goes wrong, by about half. Then shorten the coil: the shortcut fails in the middle too, and by well over half once the coil is much shorter than the rectangle. **How long is long enough:** lengthen the coil. The middle approaches $\mu_0nI$ and the ends one half. For long coils, what is missing in the middle and what leaks outside both shrink about as $2(R/L)^2$. **Bend it into a ring:** move the circle in and out. With a single winding a weak field stays outside, since the wire also travels once round the ring. Take 80 turns and wind half of them back: nearly all of it goes. Then take fewer turns: the field leaks out through the gaps between them, though the circulation outside stays zero.`,
      scope: String.raw`All pictures use a current of 1 A. The straight coil is a stack of separate round loops, summed with the exact formula for a loop; field lines are drawn at equal steps of flux, and heights are stretched for long coils. A real helix also carries $I$ along its axis, which adds a field of about $\mu_0I/2\pi r$ outside. The ring is summed along the wire itself (ring radius 5 cm, tube radius 1.5 cm). These are calculations, not measurements: we found no open table of a measured coil. The wires are taken as thin; near the turns of the ring, where thickness matters, the curves are left out. An iron core changes everything (chapter 8). Griffiths and Purcell are named as guides; they were not consulted.`,
      viz: symmetryViz,
    },
    {
      num: '7.14', kind: 'Definition', name: 'Magnetic vector potential',
      deps: ['em-7.11', 'pma-10.43', 'vcalc-9.2'], see: ['qm-6.7', 'qm-6.6', 'vcalc-5.7', 'fluid-1.7'], tags: ['vector potential', 'gauge', 'flux', 'circulation'],
      refs: ['Griffiths §5.4', 'Feynman II ch. 15', 'McDonald 2025, What is the vector potential of a uniform magnetic field?', 'McDonald 2017, Capacitor-driven railgun, appendix A (history)'],
      links: { uniform: 'http://kirkmcd.princeton.edu/examples/uniform_B.pdf', history: RAILGUN },
      statement: String.raw`A **vector potential** of $\mathbf B$ is a field $\mathbf A$ with
$$\mathbf B=\nabla\times\mathbf A,$$
in tesla metres. A smooth $\mathbf B$ has one in an open region if its flux through every closed surface in that region is zero. By Stokes’ theorem, for a surface $S$ in the region with edge $\partial S$,
$$\oint_{\partial S}\mathbf A\cdot d\mathbf l=\int_S\mathbf B\cdot d\mathbf S.$$
$\mathbf A$ is not unique. For any smooth function $\chi$ the **gauge change**
$$\mathbf A'=\mathbf A+\nabla\chi$$
leaves $\mathbf B$ and every circulation unchanged. Round a long coil of radius $R$ with flux $\Phi$, one choice for $r\ge R$ is
$$A_\varphi=\frac{\Phi}{2\pi r},$$
although $\mathbf B=0$ there.`,
      idea: String.raw`The divergence of a curl is zero, so $\nabla\cdot\mathbf B=0$ is what makes $\mathbf A$ possible. The curl of a gradient is zero too, so $\mathbf A$ is never fixed completely. What cannot be changed is the total along a closed loop: a gradient adds nothing there.

This decides what happens outside a coil. A loop round it catches the whole flux $\Phi$, so $\mathbf A$ must add up to $\Phi$ along the loop. You may push $\mathbf A$ to one side, but you cannot remove it all the way round. A loop that goes round $n$ times collects $n\Phi$.

For straight wires along $z$, $\mathbf A$ can point along $z$ as well, and $\mathbf B$ runs along the lines $A_z=$ constant. The difference of $A_z$ between two points is the flux between them, per metre of depth.`,
      caption: String.raw`**Round a long coil:** drag the loop off the coil: the circulation falls to zero, though the arrows do not. Put it round the coil again and use the gauge slider: the curve piles up at the top, its area stays. **In a uniform field:** slide from $\mathbf A$ along $y$ only to $\mathbf A$ along $x$ only. The arrows look quite different; the flux is the same, and so it is wherever you put the loop. **Lines of $\mathbf B$ from $\mathbf A$:** move P and Q. Both ways of counting the flux agree. Put them on one line and the net flux is zero. Reverse the right-hand current and watch the lines join.`,
      scope: String.raw`The coil is endless, so its outside field is exactly zero; for a real one see 7.13. Its field is 0.1 T and its radius 1 cm, which gives $\Phi$ = 31.4 µWb and, in the round gauge, $A$ = 250 µT·m at 2 cm. The gauge that crowds $\mathbf A$ to the top is our own example: a smooth $\chi$, faded out towards the axis. The family in a uniform field, $\mathbf A=\bigl(-sBy,\,(1-s)Bx,\,0\bigr)$, follows McDonald. Two potentials of the same $\mathbf B$ always differ by a field without curl; it is a gradient if every loop in the region can be shrunk to a point. The wires have cores of 3 mm radius with an even current. In quantum mechanics the circulation round a coil has effects of its own (qm-6.7). McDonald writes that Neumann (1845) is often credited with $\mathbf A$, though he appears not to have written it as a quantity of its own, and finds it in Maxwell’s paper of 1856 as Faraday’s “electro-tonic state”. We read McDonald, not those papers. Griffiths and Feynman are named as guides; they were not consulted.`,
      viz: potentialViz,
    },
    {
      num: '7.15', kind: 'Theorem', name: 'Coulomb gauge: Poisson’s equation for A',
      deps: ['em-7.14', 'em-2.9', 'em-6.2'], see: ['em-2.7', 'em-7.13', 'fluid-1.7', 'fluid-3.5'], tags: ['Coulomb gauge', 'Poisson equation', 'Biot–Savart', 'steady current'],
      refs: ['Griffiths §5.4', 'MIT 8.07 Lecture Notes 10 (2012)', 'Hnizdo 2003, comment on the field of a finite wire', 'McDonald 2017, Capacitor-driven railgun, appendix A (history)'],
      links: { notes: OCW10, finite: 'https://arxiv.org/pdf/physics/0303103', history: RAILGUN },
      statement: String.raw`Let the current density $\mathbf J$ be smooth, zero outside a bounded region, and **steady**: $\nabla\cdot\mathbf J=0$. Put
$$\mathbf A(\mathbf r)=\frac{\mu_0}{4\pi}\int\frac{\mathbf J(\mathbf r')}{|\mathbf r-\mathbf r'|}\,d^3r'.$$
Then
$$\nabla\cdot\mathbf A=0,\qquad\nabla^2\mathbf A=-\mu_0\mathbf J,$$
and $\nabla\times\mathbf A$ is the field of Biot and Savart. The first equation is the **Coulomb gauge**. The second is three separate Poisson equations, one for each **Cartesian** component: $A_x$ comes from $J_x$ just as the potential $V$ comes from charge. This is the only $\mathbf A$ with these two properties that vanishes at infinity.`,
      idea: String.raw`Each component is a Coulomb integral, so Poisson’s equation is that of 2.9, for any $\mathbf J$, steady or not. Taking the curl under the integral turns $1/|\mathbf r-\mathbf r'|$ into the factor of Biot and Savart. For the divergence, move the derivative onto $\mathbf J$ by parts:
$$\nabla\cdot\mathbf A=\frac{\mu_0}{4\pi}\int\frac{\nabla'\cdot\mathbf J}{|\mathbf r-\mathbf r'|}\,d^3r'.$$
It vanishes when the current is steady. The identity $\nabla\times(\nabla\times\mathbf A)=\nabla(\nabla\cdot\mathbf A)-\nabla^2\mathbf A$ then gives
$$\nabla\times\mathbf B=\mu_0\mathbf J+\nabla(\nabla\cdot\mathbf A).$$
So Ampère’s law needs the last term to vanish. If two such $\mathbf A$ existed, each component of their difference would solve Laplace’s equation and vanish at infinity, so it would be zero everywhere.`,
      caption: String.raw`**Draw a closed current:** pick a place with the gold point or the sliders and add whirls. Each is a hill of a stream function, so whatever you draw is closed. Compare the map of one component with the current along the same axis: a thick line surrounds current in the positive direction, a thin one current in the negative direction. In the plot the curl of $\mathbf A$ meets the Biot–Savart sum, and the divergence stays at zero. **A current with ends:** at 0% the strip just stops; widen the circle and the circulation falls short of 10 A. Lead the current back and the gap closes. **Round components:** move along the ray. $A_x$ obeys the rule. $A_\varphi$ is the same number there, but fails it. Near the axis its pink curve runs off the top of the chart: the extra term $A_\varphi/r^2$ grows without limit there.`,
      scope: String.raw`The statement is for a current that ends within a bounded region; for an endless straight wire the integral diverges and one uses $-(\mu_0I/2\pi)\ln(r/r_0)$ instead. The first two pictures use a flat sheet of current, with $\mathbf K\,dA$ in place of $\mathbf J\,d^3r'$, read 1 cm above it. Each whirl carries 10 A. The integral is a sum over cells of 0.5 cm; the curl and divergence come from differences on the same grid, which cause most of the small gap. With open ends charge must pile up, so the current is not steady; in the full laws the changing electric field makes up the difference (10.1). In the last picture the coil is endless with 1 A/mm² in its wall, and $\mathbf A$ comes from Ampère’s law; the extra term is $(\nabla^2\mathbf A)_\varphi=\nabla^2A_\varphi-A_\varphi/r^2$. The MIT notes give the integral; the proof here is our own outline. The gauge is not Coulomb’s own: the name points to his formula, which $V$ follows in this gauge even when charges move. McDonald finds the condition $\nabla\cdot\mathbf A=0$ first in Maxwell’s paper of 1856, which we did not read. Griffiths is named as a guide and was not consulted.`,
      viz: coulombViz,
    },
    {
      num: '7.16', kind: 'Theorem', name: 'Boundary conditions at a surface current',
      deps: ['em-7.11', 'em-7.12'], see: ['em-2.13', 'em-3.3', 'em-7.13'], tags: ['surface current', 'boundary conditions', 'magnetic pressure', 'field lines'],
      refs: ['Griffiths §5.4', 'Derivation made for this page from 7.11 and 7.12', 'CODATA 2022'],
      links: { constants: CODATA },
      statement: String.raw`A smooth surface carries a steady current of surface density $\mathbf K$ (amperes per metre of width). Let $\hat{\mathbf n}$ be the unit normal from side 1 to side 2, and let $\mathbf B$ have a limit on each side. At every point away from an edge,
$$\mathbf B_2-\mathbf B_1=\mu_0\,\mathbf K\times\hat{\mathbf n}.$$
So
- the part of $\mathbf B$ **across** the surface is continuous;
- the part **along $\mathbf K$** is continuous;
- the part in the surface and **perpendicular to $\mathbf K$** jumps by $\mu_0K$.

If the sheet is the limit of a thin layer, the push on it per area is that of the **mean** field:
$$\mathbf f=\mathbf K\times\tfrac12(\mathbf B_1+\mathbf B_2).$$`,
      idea: String.raw`Put a flat box across the surface. No field line starts or ends in it (7.11), so as it gets thinner the flux in must equal the flux out: the part across is continuous. Now put a flat rectangle across the surface. Its short sides shrink away and its long sides differ by $\mu_0$ times the current through it (7.12). Turned to face the current, it catches $K$ per metre; turned along the current, it catches none.

Other currents, further away, give a field that is smooth at the surface, so they add nothing to the jump. Inside a thin layer the field runs from $\mathbf B_1$ to $\mathbf B_2$ in proportion to the current already passed. Its average, weighted by the current, is therefore half-way, however that current is spread.

Example: with $\mathbf K$ out of the page and $\hat{\mathbf n}$ upwards, $\mathbf K\times\hat{\mathbf n}$ points left.`,
      caption: String.raw`**Build it from wires:** start with 10 wires and add more. The total stays 100 A. Close to a few wires the field is lumpy; with many it turns into two nearly flat levels close to the sheet, and a jump. **Squeeze a slab:** make it thinner. The slope inside becomes a step, but its height and the total push do not change. Set the outside field to zero: the push vanishes. **Tilt the field:** the lines kink where they cross the sheet, because only the part along it jumps. Now turn the current in the sheet: at 0° and 180° it runs along your line of sight and the kink is largest. At 90° it runs along $x$ and the kink is gone; the jump now shows only from above.`,
      scope: String.raw`This is our own derivation from the two laws; no separate source was read for it, and Griffiths is named only as a guide and was not consulted. It fails at an edge of the sheet and at any distance comparable with the gap between real wires. For wires a distance $d$ apart, the lumps at height $h$ are about $\pm2e^{-2\pi h/d}$ of the field: ±9% at $h=d/2$, ±0.4% at $h=d$. The row of wires is 20 cm wide, so the difference between the two sides shrinks with distance: over the middle of the row it is 3% below $\mu_0K$ at 0.5 cm and 19% below at 3 cm. The jump in the theorem is the limit at the sheet itself. The wires are round with one fifth of $d$ as thickness. The slab and the tilted sheet are taken as endless; the outside field is uniform and in the last picture 500 µT strong. The push includes the outside field only through the mean, since the sheet’s own field averages to zero in it. At the surface of a magnet the same rule holds with the current inside the material included (chapter 8).`,
      viz: sheetViz,
    },
  ],
};
