// Electromagnetism, chapter 7, part e: 7.17-7.20. Views in ch07e.viz.js, models in ch07e.model.shared.js, constants and measured points in ch07e.data.shared.js.
import { dipoleViz, larmorViz, multipoleViz, torqueViz } from './ch07e.viz.js';

const OCW = 'https://ocw.mit.edu/courses/8-07-electromagnetism-ii-fall-2012/', LN10 = OCW + 'bd0f46dff196aa1597e1b05415519b79_MIT8_07F12_ln10.pdf', LN11 = OCW + '4c8c6cd312d191f598cde03893a5f614_MIT8_07F12_ln11.pdf';
const KMD = 'http://kirkmcd.princeton.edu/examples/', CODATA = 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt', SIM = 'https://arxiv.org/pdf/2408.14530', REVIEW = 'https://arxiv.org/pdf/1609.09311';

export default {
  collection: 'em', chapter: 7,
  items: [
    {
      num: '7.17', kind: 'Definition', name: 'Magnetic dipole moment',
      deps: ['em-7.14', 'em-4.1'], see: ['em-2.14', 'em-4.8', 'geol-3.11'], tags: ['magnetic moment', 'current loop', 'dipole field', 'geomagnetism'],
      refs: ['Griffiths §5.4 (syllabus guide; not read for this page)', 'MIT 8.07 Lecture Notes 10 and 11 (Fall 2012)', 'P. J. Mohr 2025, Magnetic moments in the Poynting theorem, Maxwell equations, Dirac equation, and QED, arXiv:2501.02022 (introduction)', 'IGRF-14 coefficients (IAGA)', 'Particle Data Group 2024, review of magnetic monopoles'],
      links: { 'lecture notes 10': LN10, 'lecture notes 11': LN11, 'loop or poles': 'https://arxiv.org/pdf/2501.02022', 'searches for poles': 'https://pdg.lbl.gov/2024/reviews/rpp2024-rev-mag-monopole-searches.pdf', 'Earth’s field': 'https://www.ngdc.noaa.gov/IAGA/vmod/coeffs/igrf14coeffs.txt' },
      statement: String.raw`Let a steady current of density $\mathbf J$ fill a bounded region. Its **magnetic dipole moment** is
$$\mathbf m=\tfrac12\int\mathbf r\times\mathbf J\,d^3x.$$
For a thin loop carrying the current $I$ this is $\mathbf m=I\mathbf a$, where $\mathbf a$ is its vector area; the right hand gives the direction. It does not depend on the choice of origin. If $\mathbf m\ne0$, the field far away approaches that of an ideal dipole,
$$\mathbf B=\frac{\mu_0}{4\pi}\,\frac{3(\mathbf m\cdot\hat{\mathbf r})\hat{\mathbf r}-\mathbf m}{r^3}.$$
A pair of opposite magnetic poles with the same moment has the same far field, but **not** the same field inside. Over any ball that contains the whole source,
$$\begin{aligned}\text{currents:}\quad\textstyle\int\mathbf B\,d^3x&=+\tfrac23\,\mu_0\mathbf m,\\ \text{poles:}\quad\textstyle\int\mathbf B\,d^3x&=-\tfrac13\,\mu_0\mathbf m.\end{aligned}$$`,
      idea: String.raw`Move the origin by $\mathbf d$. The moment changes by $-\tfrac12\mathbf d\times\int\mathbf J\,d^3x$, and that integral is zero when a steady current stays inside a bounded region: whatever flows one way flows back.
Shrink a loop and raise its current so that $I\pi R^2$ stays fixed. From outside, all that remains is $\mathbf m$. Inside, the current gets stronger and the loop smaller, and the field there never fades away. Through a loop the field runs **with** the moment. Between two poles it runs from north to south, **against** the moment.
Why the numbers 2/3 and −1/3? For the loop, the integral over a ball turns into an integral of $\mathbf A$ over its surface. For the poles it turns into one of the scalar potential. On a sphere outside the source only the dipole part survives, so the size of the ball drops out. In the limit of a point both sources keep these amounts at one point, $\tfrac23\mu_0\mathbf m\,\delta^3(\mathbf r)$ and $-\tfrac13\mu_0\mathbf m\,\delta^3(\mathbf r)$. They differ by $\mu_0\mathbf m\,\delta^3(\mathbf r)$.`,
      caption: String.raw`**Shrink the loop:** each blue line carries the same flux number as the dashed green line it belongs to. Make the loop smaller and the pairs close up, while the current it needs climbs. Then move the test point: far out, twice the distance leaves a quarter of the difference.
**Look inside:** compare the arrows in the middle of the two pictures. Grow the ball. As soon as it holds the whole source, the sums stop at +2/3 and −1/3. Shrink the loop and the plateau starts earlier, at the same height.
**The Earth as a dipole:** go back through the years, then move outward: the pink part fades faster than the teal one.`,
      scope: String.raw`**The approach.** At a fixed moment, a loop of radius $R$ has on its axis 0.854 of the dipole field at $3R$, 0.943 at $5R$ and 0.985 at $10R$. In its own plane it has 1.141, 1.047 and 1.011 of it. The fields are computed from complete elliptic integrals.
**Reading the lines.** Lines are chosen by equal flux numbers of the ideal dipole; their density in a flat cut does not show the strength of the field. The two poles are drawn one loop diameter apart. That is our choice, and it makes both plateaus start at the same radius.
**Loop or poles?** No search has confirmed an isolated magnetic pole (Particle Data Group, 2024); the pair is a model. Peter Mohr writes in a preprint (2025, revised 2026) that the loop is the preferred model of the electron’s moment, because with quantum electrodynamics it gives the right hyperfine structure. The same introduction adds that a pair of poles can give it as well.
**Earth.** The moment and the tilt are computed by us from the first three coefficients of IGRF-14, a model fitted to observations: $8.32\times10^{22}$ A m² in 1900 and $7.69\times10^{22}$ in 2025, 7.6% less. The share of “the rest” uses all its coefficients. Before 2000 the model stops at degree 10, which leaves out little: in 2025 the higher degrees typically add about 33 nT at the surface. The picture outside the Earth leaves out the field of currents in space. A decline over 125 years does not say what comes next. We did not trace who first defined the moment of a current.`,
      viz: dipoleViz,
    },
    {
      num: '7.18', kind: 'Theorem', name: 'Torque and force on a magnetic dipole',
      deps: ['em-7.17', 'em-7.6'], see: ['em-1.12', 'qm-1.13', 'mech-10.10'], tags: ['torque', 'field gradient', 'Stern–Gerlach', 'precession'], credit: 'Experiment with silver atoms: Gerlach & Stern, 1922',
      refs: ['Griffiths §6.1 (syllabus guide; not read for this page)', 'McDonald 2014/2018, Forces on Magnetic Dipoles', 'Mostafaeipour et al. 2024, arXiv:2408.14530', 'Schmidt-Böcking et al. 2016, arXiv:1609.09311', 'Gerlach & Stern 1922, Z. Phys. 9 (not read; known from the two papers above)'],
      links: { forces: KMD + 'neutron.pdf', simulation: SIM, review: REVIEW, constants: CODATA, 'hidden momentum': KMD + 'penfield.pdf' },
      statement: String.raw`A small current loop with moment $\mathbf m$ rests in an outside field $\mathbf B$ that changes little across the loop. The torque about its place and the force are
$$\begin{aligned}\boldsymbol\tau&=\mathbf m\times\mathbf B,\\ \mathbf F&=\nabla(\mathbf m\cdot\mathbf B),\end{aligned}$$
where $\mathbf m$ is **held fixed** while the gradient is taken. A uniform field therefore turns a dipole and does not pull it. In a uniform field the torque formula is exact for a plane loop of any size.
If the field itself makes the moment, $\mathbf m=\alpha\mathbf B$, the force is half of what the same formula gives when $\mathbf m$ is allowed to change:
$$\mathbf F=\tfrac12\nabla(\mathbf m\cdot\mathbf B)=\tfrac\alpha2\nabla B^2.$$
The torque alone does **not** line the moment up with the field. A moment without spin swings, one with much spin precesses. Friction is needed to settle.`,
      idea: String.raw`Add up $I\,d\mathbf l\times\mathbf B$ round the loop. If $\mathbf B$ is the same everywhere, the sum of $d\mathbf l$ is zero and so is the force; the pushes on opposite sides form a couple, $\mathbf m\times\mathbf B$. If $\mathbf B$ changes from side to side, the pushes no longer cancel. To first order in the size of the loop they leave $\nabla(\mathbf m\cdot\mathbf B)$, using $\nabla\cdot\mathbf B=0$.
An induced moment feels, at each moment, the force on a fixed moment of that size: $\alpha B$ times the slope of $B$. That is the slope of $\tfrac12\alpha B^2$, not of $\alpha B^2$.
The torque is always across the field, so it cannot change the part of the angular momentum along $\mathbf B$. Without friction the energy of the turning body stays constant too. A coil let go at an angle must come back to that angle.`,
      caption: String.raw`**The torque turns it:** the coil is let go with some spin: its tip goes round $\mathbf B$ in small arcs and never lines up. Add friction and it spirals in; more spin makes that slower. Now set spin and friction to zero: it swings to and fro through the field, so from above its tip draws a straight line. Friction alone lets it settle.
**A gradient pulls it:** move the small loop along the axis, then turn it by 90° and by 180°. Make it larger: the dots leave the formula. Add the second coil and look at 2.5 cm, midway: there is no force. Then choose the induced moment: always toward the strong field, and half the dashed pink curve.
**Silver atoms, 1922:** move the beam nearer to the sharp pole and the peaks part. That distance was never reported; 0.22 mm was chosen with the 1922 pattern in view, so the good match there is no test. Let the moments point anywhere, try the wider slit, and switch the magnet off.`,
      scope: String.raw`**First two modes.** Computed for invented bodies: a coil with $m$ = 0.01 A m² and moment of inertia $10^{-7}$ kg m², and a source coil of radius 5 cm with 1000 ampere turns. The induced moment is set to equal the fixed one at the centre of the coil and points along the field, as in soft iron; for a diamagnetic body $\alpha<0$ and the force is reversed. “Spin” is angular momentum along the moment.
**Where the force law changes.** $(\mathbf m\cdot\nabla)\mathbf B$ equals $\nabla(\mathbf m\cdot\mathbf B)$ only where $\nabla\times\mathbf B=0$. For a pair of poles the law differs inside magnets; McDonald reports that neutron experiments decide for the current loop. In an electric field a loop also holds a small “hidden” momentum, which is not treated here.
**Silver.** Four gradients, measured by Stern and Gerlach, were read by us off a figure of the simulation by Mostafaeipour and colleagues; between them we interpolate. The magnet is 3.5 cm long. The speeds follow from the reported oven temperature of 1323 K, with a root-mean-square of 639 m/s. The gradient is held constant along each path and the slits are treated as straight edges, so this is an estimate. The distance of the beam from the pole is not known: the simulation chose 0.22 mm, so that its field came near the reported 1.65 T and its pattern looked like the one of 1922. The match at that setting is therefore no independent test: between 0.15 and 0.40 mm our model puts the peaks 0.28 to 0.16 mm apart. The peaks lie closer together than twice the shift at 639 m/s, because fast atoms bend less and land close together. This is not a precision test of the Bohr magneton.
**A disagreement.** The review by Schmidt-Böcking and colleagues gives the width of the last slit as 0.3–0.4 mm, the simulation paper as 0.03–0.04 mm. Only the second is compatible with the reported trace of 0.10 mm without field. The first looks like a misprint; that is our reading.
**What it meant then.** Nobody read the result as electron spin in 1922. The review says that Bohr had predicted two beams and that Sommerfeld, whose position is unclear, probably expected three. The result was taken to confirm Bohr.`,
      viz: torqueViz,
    },
    {
      num: '7.19', kind: 'Theorem', name: 'Magnetic multipoles start at the dipole',
      deps: ['em-7.17', 'em-7.11'], see: ['em-4.1', 'em-4.3', 'em-4.5'], tags: ['multipole expansion', 'vector potential', 'quadrupole', 'monopole'],
      refs: ['Griffiths §5.4 (syllabus guide; not read for this page)', 'MIT 8.07 Lecture Notes 10 and 11 (Fall 2012)'],
      links: { 'lecture notes 10': LN10, 'lecture notes 11': LN11 },
      statement: String.raw`Let a steady current $I$ flow in a closed loop, and let $r$ be larger than the distance from the origin to any point of the wire. Then
$$\begin{aligned}\mathbf A(\mathbf r)&=\frac{\mu_0I}{4\pi}\sum_{n=0}^{\infty}\frac{\mathbf T_n}{r^{n+1}},\\ \mathbf T_n&=\oint r'^{\,n}P_n(\cos\gamma)\,d\mathbf l',\end{aligned}$$
where $\gamma$ is the angle between $\mathbf r$ and the point $\mathbf r'$ of the wire and $P_n$ are the Legendre polynomials.
**The first term is always zero**, because $\oint d\mathbf l'=0$. The second is the dipole term
$$\mathbf A_1=\frac{\mu_0}{4\pi}\frac{\mathbf m\times\hat{\mathbf r}}{r^2}.$$
The rest falls at least as fast as $1/r^3$. So the dipole leads far away **if** $\mathbf m\ne0$. If $\mathbf m=0$, a higher term leads. The first term that is not zero is the only one that is the same for every origin.`,
      idea: String.raw`Write $1/|\mathbf r-\mathbf r'|$ as a power series in $r'/r$; the coefficients are the $P_n$. Integrate along the wire term by term. Term zero adds up the steps of a closed walk. That is zero for every bounded steady current: with $\nabla\cdot\mathbf J=0$ nothing piles up, so $\int\mathbf J\,d^3x=0$. It is the counterpart of having no magnetic charge.
How good is the dipole form? Relative to it, the next term is smaller by one power of $r$. For a loop that looks the same after half a turn about the origin, such as a circle about its centre, that term is zero, and the error falls by **two** powers.
In a plane loop the next term only records where the loop sits: it is $\mathbf m$ times the distance from the origin to the centre of the enclosed area. Put the origin there and it is gone. A loop shaped like an 8 has no such centre, because its two halves cancel.`,
      caption: String.raw`**Bend a loop:** drag the points or press a shape. The first bar stays at zero. Compare the bean with the circle: the red line falls by one power, then by two. In the figure eight the dipole bar is gone and the dipole form misses everything. Then cut a piece out of the wire: the first bar appears.
**Two opposite loops:** move the distance outward. The field falls with power −4 for ever. Now change the lower current to −98 A. Close by, nothing changes; far away the small leftover dipole takes over and the power goes to −3.
**Move the origin:** slide it and watch the second moment change while $m$ stays. Press the button, and the dipole form gets much better. With the figure eight nothing changes.`,
      scope: String.raw`**Conditions.** The series converges outside the smallest sphere about the origin that holds the whole wire, and it needs a steady current in a bounded region. An endless straight wire is no such case. The cut wire is not a steady current: charge would gather at its ends, and the static formula for $\mathbf A$ no longer describes the field.
**What is computed.** The wire is a smooth curve through eight points, taken as 128 straight pieces; $\mathbf A$ is summed over them directly and compared with the terms. Sizes are root-mean-square values over 24 directions in the plane of the loop, so one lucky direction cannot hide an error. The error lines start beyond the farthest point of the wire. On the axis of a circular loop the error of the dipole form is −5.7% at five radii and −1.5% at ten, close to $-\tfrac32(R/r)^2$.
**Plane loops only.** That one choice of origin removes the whole quadrupole term holds for loops in a plane. A loop bent out of its plane can keep a quadrupole about every origin.
**Two loops.** Each has a radius of 5 cm. The value of the power is the slope of the field on the axis, $d\ln B/d\ln r$.
We did not trace who first wrote the expansion for currents.`,
      viz: multipoleViz,
    },
    {
      num: '7.20', kind: 'Phenomenon', name: 'Larmor precession of a magnetic moment',
      deps: ['em-7.18', 'mech-10.10'], see: ['mech-9.13', 'qm-7.12', 'imaging-6.3'], tags: ['Larmor frequency', 'gyromagnetic ratio', 'spin', 'precession'], credit: 'Larmor, 1897 (for orbits)',
      refs: ['Griffiths §6.1 (syllabus guide; not read for this page)', 'Larmor 1897, in Mathematical and Physical Papers II (1929), pp. 140–149', 'CODATA 2022 recommended values'],
      links: { Larmor: 'https://archive.org/download/mathematicalphys0002jose/mathematicalphys0002jose_djvu.txt', constants: CODATA },
      statement: String.raw`Let a body have an angular momentum $\mathbf S$ and a moment $\mathbf m=\gamma\mathbf S$ with a fixed **gyromagnetic ratio** $\gamma$. If the torque $\mathbf m\times\mathbf B$ of a uniform field is the only one, then
$$\frac{d\mathbf S}{dt}=\gamma\,\mathbf S\times\mathbf B.$$
So $\mathbf S$ and $\mathbf m$ turn about $\mathbf B$ at the rate
$$\omega=|\gamma|B$$
and keep their angle to it. The rate depends neither on that angle nor on the size of $\mathbf S$. Seen from the tip of $\mathbf B$ the turning is clockwise for $\gamma>0$ and anticlockwise for $\gamma<0$. Lining up needs damping. For charge $q$ and mass $M$, with $\gamma=gq/2M$, the rate is $g/2$ times the cyclotron rate $|q|B/M$.`,
      idea: String.raw`The change of $\mathbf S$ is at right angles to both $\mathbf S$ and $\mathbf B$. So neither the length of $\mathbf S$ nor its part along $\mathbf B$ can change: its tip runs on a circle.
Double the spin at a fixed $\gamma$. The moment doubles, so the torque doubles; but there is twice as much angular momentum to turn, and the rate stays. A spun-up **magnet** is different: its moment comes from the material and stays the same. Then the rate is $mB/S$, and *less* spin gives a *faster* precession, as for a top under gravity.
The factor of two: a charge on an orbit has $\mathbf m=(q/2M)\mathbf L$, so $g=1$, and its moment turns at half the cyclotron rate. The spin of the electron has $g=2.0023$ and turns slightly faster than the electron itself would go round.`,
      caption: String.raw`**Rate and field:** move the field over seven powers of ten; the gold point stays on its line. Change the starting angle: the frequency does not notice. Choose the neutron and it turns the other way. Then add damping.
**Change the spin:** slow the spin down. The blue moment keeps its rate, the red one speeds up. Then change the field: both follow it.
**The factor of two:** compare the two clocks for an orbit and for the electron’s spin.`,
      scope: String.raw`**Numbers.** Computed from the CODATA 2022 moments: 42.577 MHz for a proton in 1 T, 127.73 MHz in 3 T and 2.129 kHz in 50 μT, about the strength of the Earth’s field. An electron makes 28.025 GHz in 1 T. For a proton in water the table gives 42.576 MHz: the electrons around it shield it a little. The helium-3 value is for the shielded nucleus. Carbon-13, fluorine-19 and phosphorus-31 are missing, because the table does not list them.
**Orbits and spins.** In December 1897 Larmor showed that a weak field makes a system of charges turn as a whole at half the cyclotron rate, to first order in the field. The charges must all have one ratio of charge to mass, and may act on each other or be drawn to fixed centres on the axis of the field. That is a theorem about orbits (Mechanics 9.13), not the equation above. We did not trace who first wrote that equation for a spin, nor who first drove a precession with radio waves.
**Classical picture.** For a quantum spin the *mean* value follows the same equation in a uniform field. The damping is one simple form with a chosen strength, after Landau and Lifshitz: it changes the angle and leaves the rate alone. Damping in real matter depends on the material.
**A real top.** The rule $mB/S$ holds for fast spin only. With little spin a real magnet nods and swings; the first mode of 7.18 computes that. Speeds are taken as small against that of light. The slow motion on screen is slowed by a power of ten, printed below it, so pictures of two particles cannot be compared by eye.`,
      viz: larmorViz,
    },
  ],
};
