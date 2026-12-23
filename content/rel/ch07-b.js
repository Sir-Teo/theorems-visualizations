import { geodesicViz, properTimeViz, normalViz, deviationViz } from './ch07b.viz.js';

const CARROLL = 'https://arxiv.org/pdf/gr-qc/9712019', BLAU = 'http://www.blau.itp.unibe.ch/newlecturesGR.pdf', TONG = 'https://davidtong.org/pdfs/teaching/general-relativity/gr.pdf';
export default {
  collection: 'rel', chapter: 7,
  items: [
    {
      num: '7.6', kind: 'Theorem', name: 'Geodesic equation',
      deps: ['rel-7.5', 'mech-5.4', 'dg-9.2'], see: ['rel-6.3', 'rel-7.7'], tags: ['geodesics', 'affine parameter', 'null curves'], credit: 'Christoffel, 1869 (the symbols; paper not read)',
      refs: ['Carroll ch. 3 (read in the 1997 lecture notes)', 'Schutz §6.4 (not read)', 'Blau, Lecture Notes on General Relativity, §2.7 (other parameters)'], links: { carroll: CARROLL, blau: BLAU },
      statement: String.raw`Let $g$ be a smooth metric and $\Gamma$ its Christoffel symbols. A curve $x^\mu(\lambda)$ with tangent $u^\mu=dx^\mu/d\lambda$ is a **geodesic** if it carries its own tangent along by parallel transport: $u^\nu\nabla_\nu u^\mu=0$. In any coordinates this reads
$$\frac{d^2x^\mu}{d\lambda^2}+\Gamma^\mu{}_{\alpha\beta}\frac{dx^\alpha}{d\lambda}\frac{dx^\beta}{d\lambda}=0.$$
(a) Through each event, for each tangent there, runs exactly one such curve, at least for a while.
(b) The square $g(u,u)$ is constant along it. So a clock’s path never turns into a light ray, nor the reverse.
(c) The equation fixes $\lambda$ up to $\lambda\to a\lambda+b$, $a\ne0$: such parameters are called **affine**. With any other parameter $s$, and dots for $d/ds$, the same curve obeys
$$\ddot x^\mu+\Gamma^\mu{}_{\alpha\beta}\,\dot x^\alpha\dot x^\beta=\kappa(s)\,\dot x^\mu.$$`,
      idea: String.raw`(a) is the theorem on ordinary differential equations: place and tangent at the start fix the solution. (b) holds because parallel transport with this $\Gamma$ keeps every inner product, and the tangent is transported along itself. For (c) put $\lambda=\lambda(s)$ into the equation. The chain rule adds one term, and it points along the curve: $\kappa=\lambda''/\lambda'$. It vanishes just when $\lambda$ is $as+b$.
For a clock, proper time $\tau$ is affine, and $g(u,u)=1$. Along light no proper time passes, so $\tau$ cannot mark its path; an affine parameter still exists.
“Shortest path” is no definition. A great circle followed past half a turn is a geodesic and not the shortest way, and in spacetime a free clock’s path is not shortest at all (7.7).
The constant length is a good **alarm** for a computer’s errors, not a proof. A clock pushed sideways by an engine also has a tangent of length 1.`,
      caption: String.raw`**Walk on a surface:** the walker starts with the wheel turned a little. The gold arrow is the path’s own; the wide green-blue one is the first arrow, carried by a separate calculation. They part, so the curve is no geodesic. Now set the wheel to 0: they stay together, whatever the surface and direction. On the sphere you then get a great circle.
**Orbit a mass:** the orbit does not close. Lengthen the step of the calculation and watch the purple gauge rise. Go back to a small step and turn on the engine: the purple gauge stays quiet, though the red distance grows; at $L=3.6$ a push of 0.0005 or more even makes the clock fall in.
**Light, and which clock:** compare the three parameters. The curve never changes. With $t$ the dots crowd near the mass and something is left over, all of it along the tangent. Lower the speed below 1 to replace light by a clock.`,
      scope: String.raw`Signature $(+,-,-,-)$, $G=c=1$; lengths and times are in units of the mass $M$ (1.48 km for the Sun). The surfaces lie in ordinary space and keep their positive metric; there the equation says that the acceleration has no part along the surface, and the steering is the geodesic curvature.
The orbit starts at $r=10M$, across the radius, in the plane $\theta=90^\circ$ of Schwarzschild’s metric, and is followed for $800M$ of proper time by the classical Runge–Kutta method. The green curve uses a step of $0.05M$; halving that step moves its end by less than $10^{-6}M$. The engine’s push is at right angles to the motion, with constant strength as felt on board; it leaves the energy as well as the length unchanged, and shows in $L$. A path that falls in is followed to $r=3M$.
Rays start 14M to the left of the mass; speed is measured by an observer hovering there. All drawings use the coordinate $r$, which is not a distance along a ruler. For a massive body without spin the geodesic is the path of a small test body; its own gravity and radiation are left out.`,
      viz: geodesicViz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'Timelike geodesics extremize proper time',
      deps: ['rel-7.6', 'rel-6.12'], see: ['rel-3.3', 'rel-7.11'], tags: ['proper time', 'conjugate points', 'twin paradox'], credit: 'For three clocks round a mass: Sokołowski, 2012; for a tunnel through the Earth: Wheeler’s thought experiment, clocks compared by Gomes, 2026; for a closed universe: Barrow & Levin, 2001 (not read; known from Gomes)',
      refs: ['Carroll ch. 3 (read in the 1997 lecture notes)', 'Schutz §7.1 (not read)', 'Sokołowski 2012, arXiv:1203.0748', 'Sokołowski & Golda 2014, arXiv:1402.3976', 'Sokołowski & Golda 2019, arXiv:1901.03533, §2', 'Gomes 2026, arXiv:2609.04231', 'Wald, General Relativity, ch. 9 (not read; cited by Gomes and by Sokołowski & Golda)', 'Barrow & Levin 2001, The twin paradox in compact spaces, Phys. Rev. A 63, 044104 (not read; known from Gomes)'],
      links: { carroll: CARROLL, threeClocks: 'https://arxiv.org/pdf/1203.0748', conjugatePoints: 'https://arxiv.org/pdf/1402.3976', radialMaximal: 'https://arxiv.org/pdf/1901.03533', tunnel: 'https://arxiv.org/pdf/2609.04231' },
      statement: String.raw`Fix two events $A$ and $B$. Among the timelike curves between them, the proper time
$$\tau=\int\sqrt{g_{\mu\nu}\,\dot x^\mu\dot x^\nu}\,d\lambda$$
is **stationary** (small changes of the path alter it only in second order) if and only if the curve is a geodesic, in whatever parameter. Stationary is less than maximal:
(a) If no point after $A$, up to and including $B$, is conjugate to $A$, the geodesic is a strict **local maximum**.
(b) If a conjugate point lies strictly between, it is **no** local maximum: some nearby clocks read more.
(c) A local maximum need not be the longest of all.
It is never a minimum. A point is *conjugate* to $A$ if geodesics that leave $A$ at a slight angle come together there again, to first order.`,
      idea: String.raw`Vary the path by a small $\xi$ that vanishes at both ends. The first-order change of $\tau$ is an integral of $\xi$ against the left side of the geodesic equation, so it is zero for all $\xi$ only on a geodesic. The second-order change weighs two things: a bend costs time because it needs speed, and may win time because curvature lets it use better places. On a short stretch the cost wins. When neighbours have had time to meet again, the gain catches up.
Orbits tilted against each other cross after **half** a turn. So half a turn is the first conjugate point of a circular orbit round a mass, and one full turn is well beyond it. Bends within the plane alone would miss this: there the first conjugate point comes at
$$\frac{360^\circ}{\sqrt{1-6M/r_0}},$$
569° for $r_0=10M$.
There is no minimum because a path that zigzags at almost the speed of light uses almost no proper time.`,
      caption: String.raw`**Hover, orbit, throw:** move through the trip. The three clocks part and meet at one place. The thrown one reads most. The orbiting one, just as free, reads **least**, less than the hovering clock with its engine on.
**Bend the orbit:** the bent path takes the same trip time. Start with 135° of orbit: any slight bend loses. At 180° a slight tilt costs next to nothing; at 270° it gains. Now bend within the plane: at 270° every slight bend loses again. Only past 569° do these gain too.
**A closed universe:** space closes on itself and spacetime is flat. The clock that goes once round is a true local maximum: every wiggle lowers it. Yet the clock at home reads more.`,
      scope: String.raw`Signature $(+,-,-,-)$, $G=c=1$. The clocks move in Schwarzschild’s field; $r_0$ starts at $7M$ because circular orbits below $6M$ are unstable. For $r_0=8M$ our ratio thrown/hovering is 1.04797; Table 1 of the paper prints 1.04849, but its own formulas give our value, and its four other rows agree with ours to about 0.00002.
That a radial throw is the longest of **all** paths, inside the region the static coordinates cover, is proved in §2 of the 2019 paper; its authors call the proof in the arXiv version of 2014 incomplete. We do not prove it here.
The first and third modes show different failures. The orbit is not even a local maximum. In the closed universe nothing is curved, no conjugate points exist, and only the global claim fails.
**Earth, computed and not measured:** for a uniform ball without spin or air, to first order in $1/c^2$, one grazing orbit lasts 5061 s. A clock on the ground gains 1.76 µs on the orbiting one, and just as much on one that falls through a tunnel and back. A clock thrown up to $r$ = 14 200 km gains a further 1.14 µs.
The case of weak gravity and a thrown ball is in 6.12.`,
      viz: properTimeViz,
    },
    {
      num: '7.10', kind: 'Theorem', name: 'Locally inertial coordinates',
      deps: ['rel-7.3', 'rel-6.4', 'rel-7.8', 'mfd-9.7'], see: ['rel-7.6', 'rel-7.11'], tags: ['normal coordinates', 'curvature', 'equivalence principle'], credit: 'Riemann, lecture of 1854',
      refs: ['Carroll ch. 2 (read in the 1997 lecture notes)', 'Schutz §6.2 (not read)', 'Riemann 1854, English by Clifford, §II', 'Müller, Schubert & van de Ven 1997, equation (6)', 'Gibbons & Solodukhin 2007, equation (4)', 'Blau, Lecture Notes on General Relativity (count of components)'],
      links: { carroll: CARROLL, riemann: 'https://www.emis.de/classics/Riemann/WKCGeom.pdf', expansion: 'https://arxiv.org/pdf/gr-qc/9712092', spacetime: 'https://arxiv.org/pdf/hep-th/0703098', blau: BLAU },
      statement: String.raw`Let $g$ be a smooth metric and $p$ an event. Choose an orthonormal frame at $p$ and give the coordinates $x^a$ to the event reached by the geodesic that leaves $p$ with tangent $x^a$, after unit affine parameter. Near $p$ these **normal coordinates** are a chart, and in them
$$g_{mn}(p)=\eta_{mn},\ \ \Gamma^m{}_{ab}(p)=0,$$
$$\begin{aligned}g_{mn}(x)=\eta_{mn}&-\tfrac13R_{manb}(p)x^ax^b\\&+O(|x|^3).\end{aligned}$$
So the laws of special relativity hold at $p$ up to errors of **second** order in the distance, and the size of these errors is set by the curvature at $p$. No choice of coordinates removes them if the curvature is not zero there.`,
      idea: String.raw`In these coordinates every geodesic through $p$ is a straight line $x^a=\lambda n^a$. Put it into the geodesic equation: $\Gamma^m{}_{ab}(p)\,n^an^b=0$ for every $n$. Since $\Gamma$ is symmetric below, it vanishes at $p$, and with it all first derivatives of $g$.
For the next order, look at neighbouring straight lines from $p$. Their gap obeys the equation of geodesic deviation (7.11), so it grows like $\lambda-\tfrac16K\lambda^3$ on a surface. Square it and divide by $\lambda^2$: the metric across is $1-\tfrac13K\lambda^2$. That is where the third comes from.
A count shows what must survive. In four dimensions $g$ has 100 second derivatives at a point, a change of coordinates offers 80 numbers to cancel them, and 20 remain: the number of independent components of the Riemann tensor. Lesson 6.4 builds coordinates that make $\Gamma$ vanish. New here is the size of what is left.`,
      caption: String.raw`**Zoom in on a surface:** shrink the distance. In normal coordinates the metric’s error falls twice as steeply on the log–log chart as in the ring’s own angles. On the right, the average of both sides runs into $-K/3$. Move the place: the curvature $K$ is positive on the outer side, so the limit $-K/3$ is negative there. On the inner side it is the other way round. On top both are zero and the square term vanishes.
**Spacetime near a mass:** the left table is measured by sending out neighbouring geodesics, the right one comes from the curvature alone. Shrink $q$ and they agree. Going “mixed” or “outward”, turn the averaging off: they still agree in the end, but more slowly. In time or sideways the two opposite points are mirror images, so averaging changes nothing and the switch is gone.
**How big a laboratory?** Change size and duration; each line marks a departure a hundred times smaller than the line outside it. Outside the red zone one inertial frame will do. Then go to the horizon of a hole of ten Suns.`,
      scope: String.raw`Signature $(+,-,-,-)$, with $R^r{}_{smn}=\partial_m\Gamma^r{}_{ns}-\dots$ and its index lowered by the same metric. Some books write $+\tfrac13R_{mabn}$; the order of the indices differs and the meaning is the same. Surfaces keep their positive metric.
**“Inertial” does not mean “not curved”.** At $p$ the first derivatives of the metric vanish; the curvature does not.
The ring has radii 2 and 1, and we walk along its short circle. The next term of the series is of third order, so a reading on one side only approaches the limit slowly; averaging opposite points removes that term. At the outer and inner circle even the ring’s angles have no slope, by symmetry.
The tables are for the frame of an observer hovering at $r$ in Schwarzschild’s field ($G=c=1$).
**Laboratory.** We take the largest curvature component, $2GM/(r^3c^2)$, times a third of the square of the size or of $c$ times the duration, whichever is larger. At the Earth’s surface the component is $3.43\times10^{-23}$ per m². It is an estimate for a falling laboratory; the third-order term and factors for direction are left out. A departure of 1% as the limit is our choice. For the horizon we use a frame that falls straight in.`,
      viz: normalViz,
    },
    {
      num: '7.11', kind: 'Theorem', name: 'Geodesic deviation equation',
      deps: ['rel-7.8', 'rel-7.6', 'rel-6.5', 'mfd-11.2'], see: ['rel-7.7', 'rel-7.10'], tags: ['tides', 'curvature', 'gravity gradient'], credit: 'Surfaces: Jacobi; any dimension: Levi-Civita and Synge, 1926–27; as a way to measure curvature: Pirani, 1956',
      refs: ['Carroll ch. 3 (read in the 1997 lecture notes)', 'Schutz §6.5 (not read)', 'Baez & Bunn, equation (6)', 'Tong, General Relativity, equations (3.37)–(3.38)', 'Rosi et al. 2015', 'Bouman et al. 2016', 'Puetzfeld & Obukhov 2019', 'Levi-Civita, The Absolute Differential Calculus, 1926 (scan)', 'Levi-Civita 1926, Synge 1926–27 and Pirani 1956 (papers not read; known from Puetzfeld & Obukhov)'],
      links: { carroll: CARROLL, derivation: 'https://arxiv.org/pdf/gr-qc/0103044', sphere: TONG, atoms: 'https://arxiv.org/pdf/1501.01500', satellite: 'https://www.nature.com/articles/srep21050', history: 'https://arxiv.org/pdf/1901.06258', book: 'https://archive.org/details/dli.ernet.15374', gm: 'https://ssd.jpl.nasa.gov/astro_par.html', radii: 'https://ssd.jpl.nasa.gov/planets/phys_par.html' },
      statement: String.raw`Take a family of geodesics with tangent $u$, and let $\xi$ join each point of one to the point of its neighbour with the same affine parameter. To first order in the gap,
$$\frac{D^2\xi^a}{d\tau^2}=-R^a{}_{bcd}\,u^b\xi^cu^d.$$
On a surface with Gauss curvature $K$, for unit speed and a gap across the path, this is $\xi''=-K\xi$: paths that start parallel close up where $K>0$, part where $K<0$, and keep their gap where $K=0$.
For free bodies that fall straight in or out in the empty space round a spherical mass, the accelerations per unit gap are exactly
$$\frac{GM}{r^3}\,(+2,\,-1,\,-1):$$
**stretched** along the radius, **squeezed** across it. In empty space the three always add up to zero.`,
      idea: String.raw`Moving along the path and moving to the neighbour can be done in either order, so $D\xi/d\tau=\nabla_\xi u$. Differentiate once more and swap the two derivatives. The curve’s own acceleration is zero, and all that is left is the price of the swap, which is what the Riemann tensor measures.
One freely falling body shows no gravity: a falling frame hides it. Two bodies do, by their **gap**. No choice of coordinates removes this, because $R^a{}_{bcd}$ is a tensor.
The sum of the three pulls is minus the Ricci component $R_{ab}u^au^b$. It is zero in empty space, so a stretch must be paid for by squeezes. Inside matter it is not. In the middle of a uniform ball all three directions are squeezed alike, with
$$-\tfrac43\pi G\rho\ \text{ each}.$$`,
      caption: String.raw`**Two neighbours:** walk the pair forward on the sphere: they start parallel and meet at the pole. The cylinder looks curved, but its neighbours keep their gap. On the saddle they part. Widen the gap there: the equation is only the first-order truth.
**Stretch and squeeze:** move from outside the planet to inside. Outside the sum is zero; inside, everything is squeezed. Beside a black hole compare falling in with orbiting: the pattern $+2,-1,-1$ is gone, the sum is still zero.
**Real numbers:** choose a place, a gap and a time. The green bars are measured in a laboratory, the blue ones calculated.`,
      scope: String.raw`The equation has the same form in signatures $(+,-,-,-)$ and $(-,+,+,+)$, with $R^a{}_{bcd}=\partial_c\Gamma^a{}_{db}-\dots$. It holds for small gaps and small relative speeds.
**Two neighbours.** We follow both geodesics separately and measure the straight line between them. On the sphere that line shrinks exactly like $\cos s$, whatever the gap; on the saddle it does not.
**Falling and hovering.** Bodies that hover do not follow geodesics, so the theorem does not speak of their gap. An observer who hovers does find the same curvature components, in units $GM/r^3$, as one who falls straight in.
**Planet.** Uniform density and Newton’s gravity; the real Earth is denser in the middle. **Orbit.** The values are $2+q$, $-1$ and $-(1+q)$ with $q=3M/(r-3M)$, in units $M/r^3$: at $6M$ they are $+3,-1,-2$.
**Measured.** Rosi and colleagues dropped three clouds of rubidium atoms about 0.31 m apart, beside 516 kg of tungsten alloy. They found gradients of $(-4.112\pm0.008)$ and $(0.223\pm0.003)\times10^{-6}$ s⁻². We read from their figure that they count acceleration downward, so the first pair is stretched and the second slightly squeezed. Nearby metal shapes both numbers; they are not the Earth’s own gradient. The change between the pairs, 13 990 ± 30 eötvös per metre, fits their simulation, 13 970. They call this change “curvature” of the field; the curvature of spacetime is the gradient itself, divided by $c^2$.
**Calculated.** The values for the ground and for 255 km come from JPL’s mass and radii for a round Earth. The satellite GOCE measured such gradients from 2009 to 2013. From a comparison with a global gravity model, its authors put the error of their processed grids at 255 km at about 0.0005 eötvös or less. The instrument itself has high accuracy only in a band of frequencies (5 to 100 mHz), and only for four of the six gradients. We did not obtain the grids and show none of its values. In orbit the directions turn with time, which “what the gap does” ignores.`,
      viz: deviationViz,
    },
  ],
};
