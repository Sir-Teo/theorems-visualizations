// Fluid Dynamics, chapter 7: 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js. 7.5 to 7.10: later parts.
import { creepingViz, dragViz, returnViz, leastViz } from './ch07.viz.js';

const PURCELL = 'https://hedberg.ccnysites.cuny.edu/PHYS351/FALL-2024/docs/Purcell_life_at_low_reynolds_number_1977.pdf', OXFORD = 'https://www.maths.ox.ac.uk/system/files/attachments/B5.3%20Viscous%20Flow.pdf', VEYSEY = 'https://arxiv.org/pdf/physics/0609138', STOKES = 'https://www3.nd.edu/~powers/ame.60635/stokes1851.pdf', MILLIKAN = 'https://authors.library.caltech.edu/records/vjcht-tqp02/files/MILpr23b.pdf', FENG = 'https://arxiv.org/pdf/2610.00334', KORTEWEG = 'https://zenodo.org/records/1431165/files/article.pdf', RAYLEIGH = 'https://zenodo.org/records/2246661/files/article.pdf';
const GUIDE = ' (syllabus guide; not read for this page)';

export default {
  collection: 'fluid', chapter: 7,
  title: 'Very viscous flow',
  summary: String.raw`When the Reynolds number is small, inertia drops out near a body and the Stokes equations are left. They are linear, and the clock does not appear in them. That gives Stokes’ drag on a small sphere, flows that run backwards when their walls do, a principle of least dissipation, and swimmers that go nowhere if they only open and close. The same equations make endless eddies in sharp corners, and they fail in an instructive way for a cylinder in an open stream. In thin layers they become lubrication theory, which carries bearings, draws ideal streamlines in a Hele-Shaw cell, and leads to Darcy’s law for flow through sand.`,
  items: [
    {
      num: '7.1', kind: 'Model', name: 'Stokes equations (creeping flow)',
      deps: ['fluid-6.4', 'fluid-6.5'], see: ['fluid-6.11', 'pde-1.1'], tags: ['Stokes flow', 'low Reynolds number', 'linearity'], credit: 'George Gabriel Stokes, 1851',
      refs: [`Kundu §9.6${GUIDE}`, `Acheson ch. 7${GUIDE}`, 'Purcell 1977, Life at low Reynolds number', 'Oxford B5.3 Viscous Flow, lecture notes', 'Veysey & Goldenfeld 2007 (where the approximation fails)'],
      links: { 'Purcell 1977': PURCELL, 'lecture notes': OXFORD, 'limits of the approximation': VEYSEY },
      statement: String.raw`A Newtonian fluid of constant density $\rho$ and viscosity $\mu$ moves with typical speed $U$ past a body or through a space of size $L$. Suppose that **two** numbers are small:
$$\mathrm{Re}=\frac{\rho UL}{\mu}\ll1,\qquad N=\frac{\rho L^2\omega}{\mu}\ll1,$$
where $\omega$ is the rate at which the walls or forces change. Then, at distances $r$ with $\mathrm{Re}\,r/L\ll1$, velocity $\mathbf u$ and pressure $p$ obey to leading order
$$\mu\nabla^2\mathbf u=\nabla p-\mathbf f,\qquad\nabla\cdot\mathbf u=0,$$
with $\mathbf f$ the body force per volume. These equations are **linear** and contain no time derivative. The flow at any instant is fixed by the velocity of the boundary at that instant.`,
      idea: String.raw`Divide the Navier–Stokes equations by $\mu U/L^2$. The term $\rho(\mathbf u\cdot\nabla)\mathbf u$ then carries the factor $\mathrm{Re}$ and the term $\rho\,\partial_t\mathbf u$ the factor $N$. The pressure stays, because it adjusts itself to the viscous stress and is of size $\mu U/L$, not $\rho U^2$.
Linear means that solutions add: the flow made by two moving walls is the sum of the flows made by each. Inertia multiplies velocity by velocity, and that spoils the sum.
Small $\mathrm{Re}$ is not enough far from a body in an open stream. The disturbance made by a sphere fades only as $1/r$. Viscous force needs two more derivatives and falls as $1/r^3$. Inertia, carried by the stream itself, needs one and falls as $1/r^2$. So their ratio grows as $\mathrm{Re}\,r$, however small $\mathrm{Re}$ is.
Purcell’s talk gives the scale: a swimming person has $\mathrm{Re}\approx10^4$, a guppy $10^2$, a micro-organism of 1 µm swimming at 30 µm/s in water $3\cdot10^{-5}$.`,
      caption: String.raw`**Walk away from a sphere:** both forces are computed from the Stokes flow. Increase the distance and watch orange, where inertia is larger, come into the picture. Now lower the Reynolds number: the purple border moves outward, and the plot of both forces shows that it does not disappear. **Add two flows:** the box is solved with inertia. Red shows by how much the flow of both walls differs from the sum of the two separate flows. Set the Reynolds number to 0 and it vanishes. Then stop the left wall and raise the number again: the eddy leaves the middle of the box, and the mirror symmetry is lost. **Shake a wall:** raise $N$ and the fluid no longer follows the wall, although $(\mathbf u\cdot\nabla)\mathbf u$ is exactly zero here.`,
      scope: String.raw`The sphere’s Reynolds number uses its radius. The first picture tests the approximation from inside: it takes the Stokes flow and asks how large the neglected term would be. It does not compute the true flow far away; for that see 7.7. We use a sphere and not a cylinder, because a cylinder in an open stream has no Stokes solution at all. The streamlines are mirror images fore and aft, which holds exactly only at $\mathrm{Re}=0$. At 54.7° and 125.3° from downstream the leading part of the inertia cancels, so the border has deep notches there.
The box is square. Its walls slide with speed $16s^2(1-s)^2$, which is zero in the corners, and its Reynolds number uses the full wall speed and the side. We solve the steady equations on 32 × 32 cells; with 64 × 64 cells the largest miss at $\mathrm{Re}=50$ is still 4.9%. Real flow at higher numbers may become unsteady or three-dimensional.
In the shaken gap the start is left out and the regular cycle is shown.`,
      viz: creepingViz,
    },
    {
      num: '7.2', kind: 'Law', name: 'Stokes drag on a sphere',
      deps: ['fluid-7.1'], see: ['mech-1.13', 'fluid-6.5', 'thermo-7.8'], tags: ['drag', 'Stokes’ law', 'terminal speed', 'slip'], credit: 'George Gabriel Stokes, read 1850, printed 1851',
      refs: [`Kundu §9.6${GUIDE}`, `Acheson ch. 7${GUIDE}`, 'Stokes 1851, sections 42–45', 'Millikan 1923, Phys. Rev. 22, 1–23 (oil drops, slip)', 'Feng 2026, arXiv 2610.00334 (preprint; quotes the fit of Schiller & Naumann 1933, not read)', 'Oxford B5.3 Viscous Flow, lecture notes'],
      links: { 'Stokes 1851': STOKES, 'Millikan 1923': MILLIKAN, 'drag at finite Reynolds number': FENG, 'lecture notes': OXFORD },
      statement: String.raw`A rigid sphere of radius $a$ moves at steady velocity $U$ through a Newtonian fluid of viscosity $\mu$ that is at rest far away and sticks to the surface. If $\mathrm{Re}\ll1$, the drag is
$$F=6\pi\mu aU .$$
One third of it, $2\pi\mu aU$, is pressure; two thirds, $4\pi\mu aU$, is friction. Drag grows with the **radius**, not with the area. With $\mathrm{Re}_d=2\rho aU/\mu$, built on the diameter, the drag coefficient is
$$C_D=\frac{F}{\tfrac12\rho U^2\,\pi a^2}=\frac{24}{\mathrm{Re}_d}.$$
A ball of density $\rho_s$ falling in fluid of density $\rho_f$ ends at the speed where weight less buoyancy equals drag:
$$U=\frac29\,\frac{(\rho_s-\rho_f)\,g\,a^2}{\mu}.$$`,
      idea: String.raw`Without inertia the density of the fluid cannot enter the drag, and the only force that can be made from $\mu$, $a$ and $U$ is $\mu aU$. The number $6\pi$ needs the solution. On a lone rigid sphere the pressure is highest in front and the friction largest at the sides. Together they pull with the same force $3\mu U/2a$ on every bit of the surface, always straight back. Times the area $4\pi a^2$, that is $6\pi\mu aU$.
Weight grows as $a^3$ and drag as $aU$, so the final speed grows as $a^2$: twice the radius, four times the speed.
Stokes used the law for clouds. For a droplet one thousandth of an inch across he found 1.593 inches per second, and concluded that clouds seem to float because of “the internal friction of air”. His value for the friction of air was too low; with modern values the droplet falls at 0.76 inches per second.`,
      caption: String.raw`**Balls in honey:** the green marks are Stokes’ prediction. Change the radius, and your ball keeps falling about four times as fast as the one half its size. Now make the ball 10 mm and the liquid thin, 1 Pa·s: inertia counts and the factor drops. **Where the force acts:** the upper half shows pressure and viscous stress apart, the lower half their sum. Switch to a clean bubble and back. Then put a wall around the ball: at 10 radii it still adds 29% to the drag. **Too small, too large:** move the drop from 10 µm to 500 µm, then down to 0.01 µm. The law fails on both sides, in opposite directions.`,
      scope: String.raw`**The window.** For water drops in air at 1 atm the speed is within 10% of the law from about 0.6 to 36 µm radius. Below, the air slips; above, its inertia counts. Drops are treated as rigid spheres, which larger raindrops are not.
**The curves.** Beyond $\mathrm{Re}_d\approx0.5$ the drag follows an empirical fit, $1+0.15\,\mathrm{Re}_d^{0.687}$ times Stokes. Other fits differ by a few per cent; none is a law. The sudden fall of the drag at much higher speed belongs to lesson 8.8.
**Millikan’s drops.** The 50 oil drops of his Table IV fell in air of low pressure. Only the ratio of free path to radius matters, so we plot each at the radius that has this ratio at 1 atm (free path 0.066 µm); the drops themselves were larger. His fit for the drag, Stokes’ value divided by $1+\mathrm{Kn}\,(0.864+0.29\,e^{-1.25/\mathrm{Kn}})$ with $\mathrm{Kn}$ = free path ÷ radius, was made to such data. It agrees with these to 0.8% (root mean square).
**Chosen numbers.** Steel 7,800 and honey 1,420 kg/m³; 10 Pa·s is a typical choice, but honey varies by large factors with warmth and water. The jar shows a deep and wide tank, and the balls have already reached their final speed. Balls under about 2 mm are drawn larger than true. The round wall is exact only for the moment when the ball is at its centre. A bubble stays “clean” only if nothing collects on its skin; Stokes already warned that such a film pushes the drag back towards the rigid value.`,
      viz: dragViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Kinematic reversibility of Stokes flow',
      deps: ['fluid-7.1'], see: ['thermo-5.13', 'fluid-6.7', 'thermo-7.6'], tags: ['reversibility', 'Couette flow', 'diffusion', 'unmixing'],
      refs: [`Acheson ch. 7${GUIDE}`, 'Purcell 1977, Life at low Reynolds number', 'Oxford B5.3 Viscous Flow, lecture notes', 'Simon Fraser University, lecture demonstration “Unmixing”', 'University of Maryland, lecture demonstration F4-12'],
      links: { 'Purcell 1977': PURCELL, 'lecture notes': OXFORD, 'unmixing (SFU)': 'https://www.sfu.ca/physics/demos/demos-experiments/unmixing-surrey.html', 'unmixing (Maryland)': 'https://lecdem.physics.umd.edu/f/f4/1012-f4-12.html' },
      statement: String.raw`Let $(\mathbf u,p)$ be a Stokes flow with given velocities on the whole boundary and no body force. If every boundary velocity is reversed, the flow is
$$(-\mathbf u,\,-p),$$
and every streamline is run backwards.
Now let the walls go through a series of positions and then back through **the same positions in reverse order**, at any speeds. Then every particle carried by the fluid returns to its starting point. This needs a Newtonian fluid, no inertia, walls with prescribed motion, and no diffusion.
For a long cell whose outer cylinder, of radius $b$, stands still while the inner one, of radius $a$, makes $n$ turns, the ring of fluid at radius $r$ makes
$$n\,\frac{1/r^2-1/b^2}{1/a^2-1/b^2}\ \text{turns.}$$`,
      idea: String.raw`The equations are linear, so $-\mathbf u$ solves them when $\mathbf u$ does. They contain no time, so the flow at each instant depends only on where the walls are and how fast they move. Double the wall speed and all particles move twice as fast through the same places. How far a particle has gone depends on the path of the walls, not on the clock. Retrace the path and the particle retraces its own. Purcell put it so: “If I change quickly or slowly, the pattern of motion is exactly the same.”
Reversible is not the same as unmixed by magic. A stretched thread of dye has been stretched, not mixed, and it still holds the plan of its return. Diffusion destroys that plan. In four turns a blob at mid-gap becomes a thread 44 times longer and 44 times thinner, so a small random step across it moves a dye particle to a ring that turns by another amount. For an even shear that reaches strain $S$ in time $T$ and goes back, the spread along the stream is
$$\sigma^2=4DT\left(1+\tfrac13S^2\right),$$
while fluid at rest gives $4DT$.`,
      caption: String.raw`**Dye that spreads:** four turns forward, four back. Without diffusion the blob comes home. Switch diffusion on again and raise it: the dye returns as a streak. **Fluid with inertia:** at first the line of dye lags behind the green one and is not home when the wall stops, but it gets there as the fluid comes to rest. Lower the viscosity to that of water, $10^{-6}$ m²/s: the point enters the red field, where the flow breaks up into rolls. Turn slowly, 300 s each way, and it leaves the field again. **Two walls, two orders:** both walls end where they began. Let the inner wall go back first and the dye does not come home. Put the inner wall in the centre, and it does.`,
      scope: String.raw`**What spoils the return.** Diffusion; rolls, end walls and other motion in which inertia acts nonlinearly; a fluid that remembers its past; and looking before the fluid is at rest. Inertia **alone** does not spoil it between ideal concentric cylinders: as long as the flow stays circular its equation is linear, and all displacements add up to zero once the fluid has stopped. The threshold 71.7 for $\Omega a(b-a)/\nu$ comes from our own stability calculation for $a/b=0.6$ and steady turning; starting and stopping may shift it. The return is a property of the flow, not of heat or entropy (thermo-5.13).
**What is computed.** Cell with $a=30$ mm and $b=50$ mm, seen from above, without ends. In the first and third experiment the fluid is taken as so thick that inertia plays no part. The 700 bits of dye move with the exact flow plus random steps. The formula for even shear uses the strain at mid-gap; the blob is wide, so its points differ a little. The off-centre cell uses the exact Stokes flow between two circles; every bit of dye is followed in 40 steps per wall movement or finer.
**In the lecture room.** One guide advises no more than five turns, another says that the dye “almost returns to its original state”. Equations that run backwards do not promise a return in practice: in a thin cell a retreating blob has an unstable edge.`,
      viz: returnViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Helmholtz minimum-dissipation theorem',
      deps: ['fluid-7.1', 'fluid-6.9'], see: ['em-6.9', 'circ-3.10', 'fluid-6.7'], tags: ['dissipation', 'variational principle', 'uniqueness', 'drag bounds'], credit: 'Hermann von Helmholtz, 1869 (as dated by Rayleigh); D. J. Korteweg, 1883; Lord Rayleigh, 1913',
      refs: [`Acheson ch. 7${GUIDE}`, 'Korteweg 1883, Phil. Mag. 16, 112–118', 'Rayleigh 1913, Phil. Mag. 26, 776–786', 'Helmholtz, Verhandlungen des naturhistorisch-medizinischen Vereins zu Heidelberg V, 1–7 (not read; known from Korteweg and Rayleigh)'],
      links: { 'Korteweg 1883': KORTEWEG, 'Rayleigh 1913': RAYLEIGH },
      statement: String.raw`Take a bounded region with fluid of constant viscosity $\mu$. The velocity is given on its **whole** boundary, inlets and outlets included, and body forces, if any, are the gradient of a single-valued potential. For a velocity field $\mathbf u$ with strain rate $e_{ij}=\tfrac12(\partial_iu_j+\partial_ju_i)$, the heat made per second is
$$\Phi[\mathbf u]=\int 2\mu\,e_{ij}e_{ij}\,dV .$$
Let $\mathbf u_0$ be the Stokes flow. If $\mathbf v$ is any smooth field with $\nabla\cdot\mathbf v=0$ that is zero on the boundary, then
$$\Phi[\mathbf u_0+\mathbf v]=\Phi[\mathbf u_0]+\Phi[\mathbf v].$$
So among all divergence-free fields with these boundary values the Stokes flow makes the least heat, and it is the only one that does.`,
      idea: String.raw`Expand the square. The mixed term, integrated by parts, becomes
$$-2\int\mathbf v\cdot\mu\nabla^2\mathbf u_0\,dV=-2\int\mathbf v\cdot\nabla p\,dV .$$
A field without sources that vanishes at the edge does no work against a pressure, so this is zero. What is left, $\Phi[\mathbf v]$, cannot be negative. It is zero only for a rigid motion, and a rigid motion that vanishes on the boundary is no motion.
Rayleigh noticed that slowness is not needed. It is enough that $\nabla^2\mathbf u_0$ is the gradient of a single-valued function. Steady flow between flat plates is therefore least at any speed.
**A use.** A body dragged at speed $U$ makes heat at the rate $FU$. Suppose it fits inside a larger body dragged the same way. Take the Stokes flow round the larger one and let the fluid in the gap move along rigidly. That is a competitor for the smaller body and costs nothing extra in the gap. So the smaller body never has the larger drag.`,
      caption: String.raw`**Try to beat Stokes:** mix three disturbances. The total is always 12 plus the heat of your addition alone, and the curve has its lowest point at zero. Orange fades in some places, but the sum never falls. Press “nothing added”, then break a rule: with 10% less flow, or with walls that slip, you get below 12. **Drag without solving:** change length and width. The unknown drag of a box is caught between two ellipsoids whose drag is known. Choose the ellipsoid itself to see a case in which the answer is known. **Flow with inertia:** raise the Reynolds number. The real flow moves away from the least value.`,
      scope: String.raw`**Not a law of nature about economy.** The theorem compares flows with the same boundary velocity. With a given pressure difference instead of a given flow, no motion at all would make less heat. At finite Reynolds number a flow with the same moving walls makes at least as much heat as the Stokes flow, and more if it differs. Compare em-6.9 for electric currents.
**The channel** has height 1, mean speed 1 and viscosity 1; one period of length 1 is shown. Inlet and outlet are kept by asking for a periodic addition that carries no net flow. The value 12 is exact. The dots are sums over the strain rates of the whole flow.
**The bounds** are our own use of the theorem, for bodies that do not turn, in unbounded fluid, where the disturbance fades fast enough for the proof to hold. They use the classical formula for the drag of an ellipsoid, integrated here. For a cube of side $s$ they are $3\pi\approx9.42$ and $3\sqrt3\,\pi\approx16.32$ times $\mu Us$. The outer ellipsoid touches the box at its eight corners, which lie outside the two sections drawn.
**The box with inertia** is that of 7.1, on 32 × 32 cells, with only the top wall moving.
**History.** Korteweg calls his own proof somewhat less general than Helmholtz’s, but it gives the excess in a simple form. Rayleigh dates Helmholtz’s work to 1869.`,
      viz: leastViz,
    },
  ],
};
