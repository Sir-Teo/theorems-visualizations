import { flatViz, ricciViz, bianchiViz, killingViz } from './ch07c.viz.js';

const CARROLL = 'https://arxiv.org/pdf/gr-qc/9712019', TONG = 'https://davidtong.org/pdfs/teaching/general-relativity/gr.pdf', BLAU = 'http://www.blau.itp.unibe.ch/newlecturesGR.pdf', BAEZ = 'https://arxiv.org/pdf/gr-qc/0103044';

export default {
  collection: 'rel', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Theorem', name: 'Flat if and only if the Riemann tensor vanishes',
      deps: ['rel-7.8', 'dg-8.3'], see: ['rel-6.4', 'rel-6.5', 'dg-5.7'], tags: ['flatness', 'Riemann tensor', 'Rindler', 'Milne'], credit: 'Riemann, 1854 (stated); criteria by Christoffel and Lipschitz later',
      refs: ['Carroll ch. 3 (read in the 1997 lecture notes)', 'Schutz §6.5 (not read)', 'Riemann 1854, translated by Clifford'],
      links: { notes: CARROLL, riemann: 'https://www.emis.de/classics/Riemann/WKCGeom.pdf' },
      statement: String.raw`Let $g$ be a smooth metric of any signature, $\nabla$ its Levi-Civita connection and $U$ an open set. The following are equivalent.
(a) The Riemann tensor is zero everywhere in $U$.
(b) Every point of $U$ has a neighbourhood with coordinates $y^a$ in which the components of $g$ are **constant**:
$$\begin{aligned}g&=\eta_{ab}\,dy^a\,dy^b,\\ \eta&=\mathrm{diag}(\pm1,\dots,\pm1).\end{aligned}$$
For spacetime, $\eta=\mathrm{diag}(1,-1,-1,-1)$ and the $y^a$ are the coordinates of an inertial frame. The claim is **local**. It does not say that $U$ is one plane or one Minkowski space. And the whole tensor must vanish: zero Christoffel symbols are not needed, and zero Ricci curvature is not enough.`,
      idea: String.raw`**From (b) to (a).** Constant components have no derivatives, so $\Gamma=0$ in the coordinates $y$ and the Riemann tensor is zero there. A tensor that is zero in one chart is zero in all.
**From (a) to (b).** Build the chart. Choose unit axes $e_a$ at one point and carry them in parallel to all others. Curvature is what makes the result depend on the route, so with zero curvature, in a small region without holes, every point gets one well-defined set of axes. These fields satisfy $\nabla e_a=0$. The connection has no torsion, so $[e_a,e_b]=\nabla_{e_a}e_b-\nabla_{e_b}e_a=0$. Fields that commute are the axes of coordinates: walk $y^1$ along $e_1$, then $y^2$ along $e_2$, and the order does not matter. Carrying keeps lengths and angles, so in these coordinates $g_{ab}=g(e_a,e_b)$ stays what it was at the start.
On a curved surface the same construction can be started, but two routes to one point give two addresses.`,
      caption: String.raw`**Surfaces:** walk round and then down (blue), or down and then round (orange), and copy each step to flat paper with the carried axes. On the sphere the corner gets two addresses. Choose the cone, the cylinder, or the plane in polar coordinates: the two charts agree. On the cone, set the first step to 360°: still no curvature, but the chart does not close.
**Spacetimes:** the same with clocks. For accelerated clocks and for spreading galaxies the two charts agree, though light bends in the given coordinates. Round a mass they do not. Compare the bars for Ricci and Riemann, then lower $M$ to 0.`,
      scope: String.raw`**Local, not global.** A cylinder and a cone without its tip are flat but are not the plane. At the tip of a cone there is no smooth metric, so the theorem says nothing there. An ordinary round torus in space is not flat; the flat torus carries another metric.
**What is drawn.** Surfaces use $dq^2+f(q)^2d\varphi^2$, spacetimes a slice $f(q)^2ds^2-dq^2$ (for the galaxies $dq^2-f(q)^2ds^2$) with signature $(+,-,-,-)$ and $G=c=1$. $f$ is $q/4$ for accelerated clocks (Rindler) and spreading galaxies (Milne), $\sqrt{1-2M/r}$ for the mass, with $r=4$ at the start and $q$ the proper distance, and $\cos(q/8)$ for de Sitter. The slice of time and radius bends nowhere sideways, so carrying axes inside it is the same as in the full spacetime. The routes are exact; the bars are computed for all four dimensions from exact derivatives. The first bar is per length, the others per length squared, so only their zeros should be compared.
**A picture checks one patch.** Agreement of two routes in one slice proves nothing by itself; the theorem needs every component of the tensor.
**History.** Riemann said in 1854 that zero curvature in $n(n-1)/2$ independent surface directions at each point is sufficient. Christoffel’s paper of 1869 was not read here.`,
      viz: flatViz,
    },
    {
      num: '7.12', kind: 'Definition', name: 'Ricci tensor and Ricci scalar',
      deps: ['rel-7.8', 'mfd-10.6'], see: ['rel-6.5', 'rel-6.4'], tags: ['Ricci tensor', 'scalar curvature', 'volume', 'tides'], credit: 'Ricci, 1904; Grossmann possibly found it independently',
      refs: ['Carroll ch. 3 (read in the 1997 lecture notes)', 'Schutz §6.6 (not read)', 'Baez & Bunn, The Meaning of Einstein’s Equation', 'Kwong 2022 (small balls)', 'Sauer 2013 (history)', 'Gray 1974 (not read; known from Kwong)'],
      links: { notes: CARROLL, falling_ball: BAEZ, still_ball: 'https://arxiv.org/pdf/2209.00237', sign: 'https://arxiv.org/pdf/hep-th/0703098', history: 'https://arxiv.org/pdf/1312.4068' },
      statement: String.raw`Contract the Riemann tensor once, then once more with the metric:
$$R_{sn}=R^{r}{}_{srn},\qquad R=g^{sn}R_{sn}.$$
**The tensor and a falling ball.** Take a small ball of free particles round one with velocity $u$, all at rest relative to it at time 0. In its rest frame its volume $V$ obeys
$$\lim_{\text{size}\to0}\frac{\ddot V}{V}\bigg|_{0}=-R_{ab}u^au^b.$$
**The scalar and a ball that lies still.** In a space with a positive metric and $n$ dimensions, the ball of all points within distance $r$ has
$$\frac{\mathrm{Vol}}{\mathrm{Vol}_{\text{flat}}}=1-\tfrac{R\,r^2}{6(n+2)}+O(r^4).$$
On a surface $R=2K$, and $K>0$ on a sphere.`,
      idea: String.raw`Neighbours in free fall obey $\ddot\xi^a=-R^a{}_{bcd}u^b\xi^cu^d$ (7.11). Follow three small edges of the ball: at first each pair of opposite faces accelerates apart at the rate given by one diagonal entry of $-R^a{}_{bcd}u^bu^d$. If nothing moves yet, $\ddot V/V$ is the **sum** of the three, a trace, and that trace is $-R_{ab}u^au^b$. The rest of the Riemann tensor changes the shape and not, at first, the volume.
One ball gives one number. Balls at rest in all possible frames give $R_{ab}u^au^b$ for every $u$, and that fixes the symmetric tensor.
For the still ball, geodesics that leave the centre are pulled together by positive curvature, so the ball is smaller than in flat space. The average over all directions leaves only the scalar.
So far this is geometry. **Einstein’s equation** adds physics: for a fluid at rest round the ball
$$\frac{\ddot V}{V}=-4\pi G\Big(\rho+\tfrac{3p}{c^2}\Big)+\Lambda c^2.$$`,
      caption: String.raw`**Drop a ball:** above a mass it is stretched along the fall and squeezed across. Its volume starts out constant and falls only later. Choose matter instead: $\ddot V/V$ now starts at $-(1+3p/\rho c^2)$ in units of $4\pi G\rho$. Then let the ball already swell at release: the rule fails.
**A ball in motion:** move it through the matter. In dust it is squeezed harder; in vacuum energy it cannot tell.
**A disc that lies still:** bend the surface along $x$ and $y$. Give the bends opposite signs and the disc has more area than a flat one; make one of them zero and it has exactly the flat area.`,
      scope: String.raw`**“Ricci zero” does not mean a constant volume.** Only the second derivative at release vanishes. Above a mass $V/V_0=1-\tfrac12(kt^2)^2+\dots$ with $k=GM/r^3$: the changing shape shrinks the ball at order $t^4$.
**Two statements, two objects.** The falling ball needs $R_{ab}$ and a velocity, the still ball the scalar of a space.
**Conditions.** Size to zero first; free fall; no swelling, shear or turning at release. Galaxies in an expanding universe do not meet them: there the rule holds for a second ball that starts at rest.
**Signs.** The Riemann tensor is $R^r{}_{smn}=\partial_m\Gamma^r{}_{ns}-\partial_n\Gamma^r{}_{ms}+\dots$, as in 7.11. Some books use the opposite sign; if they still contract the first index with the third, $R_{ab}$ and the minus sign in the ball’s law change too. The metric is $(+,-,-,-)$. $R_{ab}$ is the same in the other convention, but the spacetime scalar changes sign: de Sitter space has $R=-12H^2$ here and $+12H^2$ in most books. Surfaces in the last mode have a positive metric.
**What is computed.** The fall above a mass starts from rest and is exact for a very small ball, with $r^3/GM$ taken at release and proper time. The matter is uniform, at rest at release, and keeps $p/\rho$ fixed. “Vacuum energy” is $\Lambda$ written as matter with $p=-\rho c^2$. Discs come from geodesics computed step by step. None of these numbers is a measurement.
**Size.** For water, 1000 kg/m³, $4\pi G\rho$ is $8.4\times10^{-7}$ s⁻².
**History.** Sauer finds the tensor in a paper by Ricci of 1904, and thinks that Grossmann may have found it for himself.`,
      viz: ricciViz,
    },
    {
      num: '7.13', kind: 'Theorem', name: 'Contracted Bianchi identity',
      deps: ['rel-7.12', 'mfd-10.4'], see: ['rel-5.9'], tags: ['Bianchi identity', 'Einstein tensor', 'conservation', 'priority'], credit: 'Uncontracted: Padova after Ricci, 1889; Bianchi, 1902; early form in Voss, 1880',
      refs: ['Carroll ch. 3 (read in the 1997 lecture notes)', 'Schutz §6.6 (not read)', 'Tong, General Relativity', 'Levi-Civita 1917 and 1926', 'Voss 1880 (read only as a damaged text scan)', 'De Haro 2021', 'Wikipedia, Luigi Bianchi (for Voss)', 'Ebner 2006 (polemical; used only for its note on Voss and Schouten’s bibliography)', 'Logunov, Mestvirishvili & Petrov 2004', 'Corry, Renn & Stachel 1997 (not read; known from its critics)', 'Pais, Subtle is the Lord (not read; quoted by Logunov et al.)', 'Padova 1889 and Bianchi 1902 (not read)'],
      links: { notes: CARROLL, lectures: TONG, levi_civita_1917: 'https://arxiv.org/pdf/physics/9906004', levi_civita_1926: 'https://archive.org/details/dli.ernet.15374', voss: 'https://archive.org/details/sim_mathematische-annalen_1880_16', voss_contracted: 'https://en.wikipedia.org/wiki/Luigi_Bianchi', voss_schouten: 'https://arxiv.org/pdf/physics/0610154', noether_hilbert: 'https://arxiv.org/pdf/2103.17160', dispute: 'https://arxiv.org/pdf/physics/0405075' },
      statement: String.raw`For **every** metric with three continuous derivatives, of any signature, with its Levi-Civita connection, the Einstein tensor
$$G_{ab}=R_{ab}-\tfrac12R\,g_{ab}$$
has zero divergence:
$$\nabla^aG_{ab}=0 .$$
No field equation is assumed; this is geometry. The coefficient matters. For any number $c$
$$\begin{aligned}\nabla^a(R_{ab}&-c\,R\,g_{ab})\\&=\big(\tfrac12-c\big)\,\partial_bR ,\end{aligned}$$
which is zero for $c\ne\tfrac12$ only where $R$ has no gradient. In two dimensions $G_{ab}$ itself is zero, so surfaces cannot test the theorem.`,
      idea: String.raw`Start with the full identity
$$\begin{aligned}\nabla_lR_{rsmn}&+\nabla_rR_{slmn}\\&+\nabla_sR_{lrmn}=0 .\end{aligned}$$
To prove it at a point, use coordinates with $\Gamma=0$ there. Then $\nabla$ is an ordinary derivative, each term consists of third derivatives of $g$, and in the cyclic sum they cancel in pairs. A tensor that is zero in one chart is zero in all.
Now contract twice. The metric passes through $\nabla$, two of the three terms become the divergence of Ricci and the third the gradient of $R$: $\;2\nabla^aR_{ab}=\partial_bR$.
**What it means.** Einstein’s equation sets $G_{ab}$ equal to $8\pi G\,T_{ab}/c^4$. The left side has zero divergence whatever the metric, so the source must obey $\nabla^aT_{ab}=0$. And of the ten equations four are tied by the identity: six are independent, which leaves room for the free choice of four coordinates.
It also follows from the invariance of the action under changes of coordinates (Noether’s second theorem).`,
      caption: String.raw`**Test the coefficient:** move $c$. The red squares and the arrows fade everywhere at ½ and nowhere else, and the four lines at the gold point cross zero together. The dots at the right compare forty other points. Then take the mass in vacuum: every $c$ passes, because $R=0$. Type a metric of your own.
**Draw a universe:** drag the gold points or take another curve. The trial law asks for some density and pressure. With $c=\tfrac12$ a growing cube gains exactly the work of its pressure, whatever you drew. With another $c$ energy appears from nowhere.`,
      scope: String.raw`**Not a law of total energy.** $\nabla^aT_{ab}=0$ is a local balance. By itself it gives no conserved total energy of a curved spacetime; for that a symmetry is needed (7.14).
**The test.** Signature $(+,-,-,-)$. All derivatives are exact, by calculating with short Taylor series instead of small differences, so only rounding remains, near $10^{-15}$ of the largest term in the sums, written out in $\Gamma$ and its derivatives; exact zeros are drawn at the bottom edge. The lumpy metric is flat spacetime plus ten waves of size 0.2 with no symmetry built in; the map shows $t=1.2$, $z=0.4$. Your own metric is $A\,dt^2+2B\,dt\,dx-C(dx^2+dy^2+dz^2)$. A finite number of points illustrates the theorem; the proof is above.
**The drawn universe** is spatially flat, with $\ln a$ a cubic in time.
**Who found it.** Levi-Civita wrote in 1926 that Padova stated the full identity without proof in 1889, after a remark by Ricci, that it was then forgotten, and that Bianchi found and proved it in 1902. Sources differ on what Voss had in 1880. Wikipedia says that Voss published the contracted form; a bibliography by Schouten, as quoted by Ebner, says only that Voss found an equation of this type. Our scan is too damaged to decide. In 1917 Levi-Civita derived the contracted form from Bianchi’s.
**Disputed: who knew the identities in 1915?** Pais holds that neither Einstein nor Hilbert did. Logunov, Mestvirishvili and Petrov answer that Hilbert did not know Bianchi’s work but obtained the result himself from the action. De Haro too says that Hilbert derived four such identities by 20 November 1915, with their nature still unclear, and that Noether had them in a manuscript of 1916, now lost and known from letters.
**A different dispute: who first had the field equations?** Corry, Renn and Stachel conclude from Hilbert’s printer’s proofs that these did not yet contain the explicit equations with the term $\tfrac12Rg_{ab}$, and that Einstein’s result may have been crucial for adding it (as reported by their critics; we did not read the paper). De Haro, who credits Hilbert with the four identities, calls the answer of Corry and colleagues the accepted one. Logunov and colleagues reject it: parts of the proofs are missing, and the form printed there leads to the explicit equations by a short calculation. We take no side.`,
      viz: bianchiViz,
    },
    {
      num: '7.14', kind: 'Definition', name: 'Killing vectors and conserved quantities',
      deps: ['rel-7.6', 'mech-7.3', 'dg-9.4', 'mfd-4.8'], see: ['rel-6.11'], tags: ['Killing vector', 'symmetry', 'conservation', 'de Sitter'], credit: 'Killing, 1892 (from secondary sources)',
      refs: ['Carroll ch. 5 (read in the 1997 lecture notes)', 'Schutz §7.4 (not read)', 'Tong, General Relativity', 'Blau, Lecture Notes', 'Killing 1892 (not read; known from a thesis of 2012)'],
      links: { notes: CARROLL, lectures: TONG, count: BLAU, history: 'https://arxiv.org/pdf/1209.5672' },
      statement: String.raw`A vector field $K$ is a **Killing vector** if moving everything along it leaves the metric unchanged:
$$\nabla_aK_b+\nabla_bK_a=0 .$$
If no component of $g$ depends on one coordinate, the field along that coordinate is Killing. On every geodesic with velocity $u$,
$$K_au^a=\text{constant}.$$
Round a mass, with signature $(+,-,-,-)$ and $c=1$, the shift in time and the turn about the axis give
$$\begin{aligned}E&=\Big(1-\frac{2GM}{r}\Big)\frac{dt}{d\tau},\\ L&=r^2\frac{d\varphi}{d\tau}\end{aligned}$$
($L$ is minus the product with $\partial_\varphi$). A connected spacetime of $n$ dimensions has at most $n(n+1)/2$ independent Killing vectors, which is 10 for $n=4$.`,
      idea: String.raw`Along the path, $\frac{d}{d\tau}(K_au^a)=u^bu^a\nabla_bK_a+K_a\,u^b\nabla_bu^a$. The second term is zero because $u$ is carried parallel to itself. In the first, $u^bu^a$ is symmetric and picks out the symmetric part of $\nabla K$, which is zero. With an engine the second term is $K_aa^a$, so the acceleration $a$ shows exactly how the numbers change.
**The bound.** The equation fixes all second derivatives of $K$ through the curvature. So $K$ is known everywhere once $K_a$ ($n$ numbers) and $\nabla_aK_b$ ($n(n-1)/2$ numbers, since it is antisymmetric) are known at one point. Few choices survive: the flow must also leave the curvature and its derivatives unchanged.
**Energy.** A conserved energy needs a Killing vector that points along time. In a universe that expands by a general $a(t)$ there is none. There are shifts in space, so $a\,p$ is constant, and the momentum $p$ of a free particle falls as $1/a$. In de Sitter space there is one: the shift in time for clocks at a fixed distance. Beyond the distance $c/H$ it points along space.`,
      caption: String.raw`**Fall round a mass:** follow $E$ and $L$ along the path. They stay flat while the energy measured by clocks at rest on the way rises and falls. The engine (red) changes both; turn it off, or fire it backward.
**An expanding universe:** in all three, $a$ times momentum is constant. Compare the blue line: constant in de Sitter space, even after the particle crosses the horizon, and not constant in the universe filled with matter.
**Count the symmetries:** ten candidates, one dot each. Green dots at the bottom change nothing. Add a lump, and compare the ring with the shapeless one.`,
      scope: String.raw`**Only for free fall**, and only one number per symmetry. $E$ is the energy per mass as counted from far away, not what a clock on the spot measures; that is $E/\sqrt{1-2GM/(rc^2)}$ for a clock at rest.
**“Energy is not conserved in expanding space”** means: without a symmetry in time there is in general no conserved total. The local balance $\nabla^aT_{ab}=0$ (7.13) still holds. De Sitter space has a conserved energy inside the horizon, but no Killing vector that points along time everywhere.
**Counts.** Flat spacetime and de Sitter 10, a flat universe with general $a(t)$ 6, a single round mass 4, a metric without symmetry 0. Special expansions have more than 6. Seeing no unused coordinate does not prove that there is no symmetry. Our count puts the conditions “curvature and its first derivative unchanged” on the ten numbers at **one** point. That gives an upper bound; it is exact here because as many symmetries are known.
**The runs.** Orbits start at $r=12\,GM/c^2$ and are found from the second-order equations, so the constancy of $E$ and $L$ is a test and not an input. The engine burns for 60 units of $\tau$ along the motion; the mass it loses is left out. Close to the hole, inside about $r=3$, the measured energy grows without limit and leaves the chart. Beyond $c/H$ no clock can stay at a fixed distance.
On a surface of revolution the same theorem is Clairaut’s relation, planned as DG 9.4.
**History.** A thesis of 2012, itself following another history, says that Killing derived the equation from motions that leave the metric unchanged. The usual date, 1892, is from catalogues.`,
      viz: killingViz,
    },
  ],
};
