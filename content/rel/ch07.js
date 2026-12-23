import { chartsViz, metricViz, christoffelViz, covariantViz, holonomyViz } from './ch07.viz.js';

const CARROLL = 'https://arxiv.org/pdf/gr-qc/9712019';
const TONG = 'https://davidtong.org/pdfs/teaching/general-relativity/gr.pdf';
const BLAU = 'http://www.blau.itp.unibe.ch/newlecturesGR.pdf';
const RIEMANN = 'https://www.emis.de/classics/Riemann/WKCGeom.pdf';

export default {
  collection: 'rel', chapter: 7, title: 'Curved spacetime',
  summary: String.raw`Coordinates are labels, and gravity must not depend on labels. This chapter builds the tools that make this precise: manifolds and charts, the metric that turns labels into clock readings and ruler lengths, the connection that corrects derivatives, and parallel transport. Vectors carried round a loop come home turned; that turning is curvature. Free fall becomes the straightest path, curvature becomes tides, and symmetries become conserved quantities. We keep the signature $(+,-,-,-)$ of the earlier chapters; surfaces drawn as illustrations have the ordinary positive metric.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Manifolds and coordinate charts',
      deps: ['pma-9.24', 'mfd-1.1'], see: ['mfd-1.3', 'dg-5.7', 'rel-3.7', 'rel-6.4'], tags: ['manifold', 'chart', 'coordinate singularity', 'Hausdorff'], credit: 'Riemann, 1854 (extended manifolds with measure relations); Weyl, 1913, and Whitney, 1936 (charts and atlases, see mfd 1.1)',
      refs: ['Carroll ch. 2', 'Schutz §6.1 (not read)', 'Tong, General Relativity, §2.1', 'Riemann 1854, tr. Clifford', 'Blau, Lecture Notes on General Relativity, §27.2 (time of Painlevé and Gullstrand)'],
      links: { carroll: CARROLL, tong: TONG, riemann: RIEMANN, blau: BLAU },
      statement: String.raw`An $n$-dimensional **smooth manifold** is a space of points that near every point looks like a piece of $\R^n$. A **chart** $\varphi$ maps an open set $U$ one-to-one onto an open set of $\R^n$, continuously in both directions: it gives each point of $U$ its $n$ coordinates. The charts together cover the space, and where two of them overlap, the change of coordinates
$$\varphi_\beta\circ\varphi_\alpha^{-1}$$
is smooth, with a smooth inverse. All charts that fit are allowed.
Two conditions concern the whole space. It is **Hausdorff**: any two different points lie in two open sets that do not overlap. And its topology has a **countable basis**.
Spacetime is such a manifold with $n=4$. Its points are events. No chart is preferred, and a chart may end where spacetime does not.`,
      idea: String.raw`A chart can fail for two reasons, and only one is about the space. In Schwarzschild’s coordinates a body falling into a black hole approaches $r=2M$ as $t$ grows without limit. Its own clock passes that place after a finite time. The time $T$ of Painlevé (1921) and Gullstrand (1922), which is $t$ plus a function of $r$ alone, labels the whole fall. So the place was never missing from spacetime, only from the chart. At $r=0$ it is different: the curvature itself grows without limit, and no change of labels can repair that.
One chart is often too few. A sphere is compact. A single chart would map it onto a set in the plane that is both compact and open, and no such set exists except the empty one. Two charts do. But one may be enough even for a space with a hole: a ring in the plane is a chart of the whole cylinder.
The Hausdorff condition is separate from all this. A line with two zeros has perfect charts, and yet a row of events has two limits.`,
      caption: String.raw`**Falling through $r=2M$:** move the falling clock. In chart 1 the body climbs along the red line, and past 9.3 on its clock it has no place there. Light sent inward bends upward too and never meets the line. In chart 2 both cross, and the purple curve has no jump. Then change the mass: small holes tear, large ones hardly pull at $r=2M$.
**Two charts for the sky:** move along the route. At 0° chart 1 loses the point, at ±180° chart 2 does. Let the route miss the poles, and both charts keep it all the way.
**A space that splits:** make both sets as short as you can. They still meet. On the ordinary line they come apart.`,
      scope: String.raw`Units $G=c=1$; $M$ is the mass as a length, 1477 m for one Sun. The faller starts from rest far away and is followed from $r=8M$, where all clocks are set to zero; we computed its path exactly. The light rays shown are the two radial ones.
**“Nothing happens” has a limit.** The tidal stretch at $r=2M$ is finite, but its size depends on the mass: for 10 Suns about $10^8$ m/s² per metre, far too much for a body; for 4 million Suns 0.00064. Locally nothing marks the place. That no signal from inside gets out is a fact about the whole spacetime, not about the chart.
The formula with $t$ and $r$ can also be used for $0<r<2M$, but that is a second chart, not a continuation of the first. In the pictures of the split line the two points are pulled apart; in the space itself no distance separates them. The conditions differ a little between books: Tong’s definition names Hausdorff only, and most textbooks add the countable basis. We assume that no physical spacetime branches; the definition builds this in and does not prove it.`,
      viz: chartsViz,
    },
    {
      num: '7.2', kind: 'Definition', name: 'Metric tensor and line element',
      deps: ['rel-7.1', 'rel-3.12', 'mfd-8.10'], see: ['rel-3.3', 'rel-6.11', 'rel-6.12', 'dg-5.7'], tags: ['metric', 'line element', 'proper time', 'signature'], credit: 'Riemann, 1854 (line element); Einstein & Grossmann, 1913 (gravity as a metric field)',
      refs: ['Carroll ch. 2', 'Schutz §6.2 (not read)', 'Tong, General Relativity, §3.1', 'Riemann 1854, tr. Clifford', 'Blau, Lecture Notes on General Relativity, §27.2 (third chart)', 'Sauer, Marcel Grossmann and his contribution to the general theory of relativity'],
      links: { carroll: CARROLL, tong: TONG, riemann: RIEMANN, blau: BLAU, sauer: 'https://arxiv.org/pdf/1312.4068' },
      statement: String.raw`A **metric** assigns to each event a symmetric, non-degenerate form on the vectors there. In a chart it has components $g_{\mu\nu}=g_{\nu\mu}$, with an inverse matrix, and defines the **line element**
$$ds^2=g_{\mu\nu}\,dx^\mu dx^\nu.$$
In new coordinates $x'$ the components are
$$g'_{\alpha\beta}=\frac{\partial x^\mu}{\partial x'^\alpha}\frac{\partial x^\nu}{\partial x'^\beta}\,g_{\mu\nu},$$
which leaves $ds^2$ unchanged. In spacetime one sign is plus and three are minus, in every basis (Sylvester). With $c=1$, a clock moving along a curve with $ds^2>0$ shows
$$\tau=\int\!\sqrt{ds^2},$$
and a curve with $ds^2<0$ has ruler length $\int\!\sqrt{-ds^2}$. Neither depends on the chart or on how the curve is parametrised. Along light $ds^2=0$.`,
      idea: String.raw`Coordinates only name events. The metric says what a small step between two names is worth. If the names change, the steps $dx^\mu$ change, and the components must change so that the value stays. The three charts here show it for a radial step outside a mass $M$, with $f=1-2M/r$:
$$\begin{aligned}ds^2&=f\,dt^2-\frac{dr^2}{f}\\&=f\,dv^2-2\,dv\,dr\\&=f\,dT^2-2\sqrt{\tfrac{2M}r}\,dT\,dr-dr^2.\end{aligned}$$
The first has no mixed term, the second no $dr^2$ term. The times differ by functions of $r$: put $dv=dt+dr/f$ into the second line and the first comes back.
So a coordinate difference is not a measurement. A step $dr$ at rest has length $dr/\sqrt f$, and a clock at rest shows $\sqrt f\,dt$. Flat space is the case where some chart turns $ds^2$ into plus or minus squares of the coordinate steps everywhere, as Riemann said for lengths in 1854.`,
      caption: String.raw`**One path, three charts:** the coloured blocks differ from chart to chart and end at the same height. Now keep Schwarzschild’s components in every chart: the totals fall apart. End the path at $r=3M$ in a time of $2M$: no clock can go that fast. At $4M$ in a time of $12M$ only the last instant is as fast as light, and a reading still exists.
**Coordinates and rulers:** count the rulers over the orange step. Start at $r=2M$: one ruler there covers very little of $r$, yet the total stays finite.
**A curve on a sphere:** the orange coins are all equal. Each chart draws them differently, and the metric knows by how much.`,
      scope: String.raw`Signature $(+,-,-,-)$ in spacetime; many books, Carroll’s and Tong’s among them, use the opposite signs, which changes the sign of $ds^2$ and of all $g_{\mu\nu}$, but no clock reading or length. The sphere has the ordinary positive metric.
The default path, $r$ from $10M$ to $8M$ at a steady rate while $t$ grows by $10M$, needs an engine: it is not free fall. All three integrals give 8.5163$M$. The integrals are computed numerically, each with its own components. The second chart is named after Eddington and Finkelstein, the third after Painlevé (1921) and Gullstrand (1922).
“Rulers at rest” means $t$ constant, outside $r=2M$. The curved line on which they lie is Flamm’s surface: its shape in the picture has no meaning beyond the lengths along it. In spacetime the metric is not a distance in the everyday sense: it can be zero between different events, and for clocks the triangle inequality is reversed (3.3).`,
      viz: metricViz,
    },
    {
      num: '7.3', kind: 'Definition', name: 'Christoffel symbols',
      deps: ['rel-7.2', 'dg-8.1'], see: ['rel-6.4', 'rel-6.6', 'rel-3.7', 'mech-9.2'], tags: ['Christoffel symbols', 'connection', 'accelerated frame', 'polar coordinates'], credit: 'Christoffel, 1869 (the symbols); Levi-Civita, 1917 (parallel transport, see 7.5); Weyl, Hessenberg and others (link with the covariant derivative, after Iurato)',
      refs: ['Carroll ch. 3', 'Schutz §5.4 (not read)', 'Tong, General Relativity, §3.2', 'Christoffel 1869, Crelle 70, 46–70 (not read; known from MacTutor and a library catalogue)', 'Voss 1880, Math. Ann. 16, p. 129 (read only as a damaged text scan)', 'Iurato, On the history of Levi-Civita’s parallel transport'],
      links: { carroll: CARROLL, tong: TONG, christoffel: 'https://mathshistory.st-andrews.ac.uk/Biographies/Christoffel/', voss: 'https://archive.org/details/sim_mathematische-annalen_1880_16', history: 'https://arxiv.org/pdf/1608.04986' },
      statement: String.raw`For a metric $g_{\mu\nu}$ with inverse $g^{\rho\sigma}$ the **Christoffel symbols** in a chart are
$$\begin{aligned}\Gamma^\rho_{\mu\nu}=\tfrac12\,g^{\rho\sigma}\big(&\partial_\mu g_{\sigma\nu}+\partial_\nu g_{\sigma\mu}\\&-\partial_\sigma g_{\mu\nu}\big).\end{aligned}$$
They are the coefficients of the only connection that keeps the metric constant and has no torsion, which here means $\Gamma^\rho_{\mu\nu}=\Gamma^\rho_{\nu\mu}$. A body on which nothing pushes moves so that
$$\ddot x^\rho+\Gamma^\rho_{\mu\nu}\,\dot x^\mu\dot x^\nu=0,$$
with dots for derivatives with respect to its own time.
The symbols are **not a tensor**. In new coordinates $x'$ the tensor rule gains a term
$$\frac{\partial x'^\lambda}{\partial x^\rho}\,\frac{\partial^2x^\rho}{\partial x'^\mu\,\partial x'^\nu},$$
so they can vanish at a point in one chart and not in another.`,
      idea: String.raw`Take a straight line in the plane and describe it by $r$ and $\varphi$. The distance $r$ first shrinks, then grows, so $\ddot r$ is not zero, though nothing pushes. The formula gives $\Gamma^r_{\varphi\varphi}=-r$ and $\Gamma^\varphi_{r\varphi}=1/r$, and
$$\begin{aligned}\ddot r-r\dot\varphi^2&=0,\\ \ddot\varphi+\tfrac2r\,\dot r\dot\varphi&=0.\end{aligned}$$
The extra terms are what the turning directions of the grid contribute. The sum is the true acceleration.
An accelerated frame is the same story with time. With $x$ counted from a floor that needs the push $a$, $c=1$ and $ds^2=(1+ax)^2dt^2-dx^2$, one symbol is $\Gamma^x_{tt}=a(1+ax)$. A body that is let go has $\ddot x=-\Gamma^x_{tt}\dot t^2$: it “falls”, in a spacetime without any gravity. For a body held at rest the symbol alone is left, and that is its weight.
A tensor that vanishes in one chart vanishes in all, because its rule has no extra term. The symbols fail this test, so by themselves they say nothing about curvature.`,
      caption: String.raw`**A straight line, polar:** move along the path. Blue and orange arrows are equal and opposite. Add a real push: a green arrow is left, and it always points up.
**Accelerated frame:** the straight line on the left is the curved fall in the middle. Hold the body instead: its second derivative is zero, and a scale under it shows $a$.
**Where do they vanish?** On the plane, compare straight and polar coordinates. On the sphere, move the point to the equator, or choose centred coordinates and press the button. Zero or not, the curvature stays what it is.`,
      scope: String.raw`Both wrong readings are common. Symbols that do not vanish do not mean curvature: the polar plane and the accelerated frame are flat. Symbols that vanish at a point do not mean flatness: at any single event of any spacetime a chart exists that makes them vanish (6.4). Only vanishing on a whole region does.
The symmetry in the lower indices belongs to coordinate bases and to a connection without torsion. The difference of two connections is a tensor, and so is the torsion.
The accelerated chart covers only the part of flat spacetime with $X>|T|$; the free body leaves that part after a finite own time (3.7). Speeds and heights there are chosen for visibility: for $a$ = 9.8 m/s² the unit $c^2/a$ is about one light-year. The coloured maps show the root of the sum of squares of all eight symbols. Its size depends on the units of the coordinates; only zero or not zero can be compared. The sphere “centred” uses the stereographic chart around the green point.
Christoffel worked on the question when two quadratic forms are the same in different coordinates. Voss wrote in 1880 that Christoffel and Lipschitz treated such forms almost at the same time, from very different points of view and in different generality.`,
      viz: christoffelViz,
    },
    {
      num: '7.4', kind: 'Definition', name: 'Covariant derivative',
      deps: ['rel-7.3', 'mfd-9.1'], see: ['rel-3.6', 'rel-6.1', 'mech-9.2'], tags: ['covariant derivative', 'four-acceleration', 'tensor', 'black hole'], credit: 'Christoffel, 1869 (at least implicitly); Ricci & Levi-Civita, about 1900',
      refs: ['Carroll ch. 3', 'Schutz §6.3 (not read)', 'Sauer, Marcel Grossmann and his contribution to the general theory of relativity', 'Ricci & Levi-Civita, Math. Ann. 54 (not read; known from Sauer)'],
      links: { carroll: CARROLL, history: 'https://arxiv.org/pdf/1312.4068', christoffel: 'https://mathshistory.st-andrews.ac.uk/Biographies/Christoffel/' },
      statement: String.raw`Let $V$ be a smooth vector field with components $V^\nu$ in a chart, and $\Gamma$ the symbols of 7.3. Its **covariant derivative** is
$$\nabla_\mu V^\nu=\partial_\mu V^\nu+\Gamma^\nu_{\mu\lambda}V^\lambda.$$
Neither term on the right is a tensor. Their sum is: in new coordinates its components change by the tensor rule. For a direction $X$ the vector
$$\nabla_XV=X^\mu(\nabla_\mu V^\nu)\,\partial_\nu$$
is therefore the same arrow in every chart, though its components are not the same numbers.
For the unit tangent $u$ of a clock’s path the **four-acceleration** is $a=\nabla_uu$. Its size $\sqrt{-g(a,a)}$ is the acceleration that the clock feels, and it is zero in free fall.`,
      idea: String.raw`To differentiate a vector field we subtract vectors at neighbouring points. The partial derivative subtracts components. But the basis vectors of the chart also turn and stretch from point to point, and each chart does this in its own way. The $\Gamma$ term is exactly the change of the basis: $\nabla_\mu\partial_\lambda=\Gamma^\nu_{\mu\lambda}\partial_\nu$. In a change of chart $\partial_\mu V^\nu$ gains a term with second derivatives, $\Gamma$ gains the opposite one, and they cancel.
A clock that hovers at fixed $r$ near a mass $M$ has constant components, $u^t=1/\sqrt f$ with $f=1-2M/r$. Its partial derivative is zero. Still
$$a^r=\Gamma^r_{tt}\,(u^t)^2=\frac M{r^2},\quad |a|=\frac{M/r^2}{\sqrt f}.$$
That is the push of the engine. A clock in free fall is the mirror image: its components change all the time, and the $\Gamma$ part cancels the change exactly.`,
      caption: String.raw`**A wind on a globe:** the blue arrow is the partial derivative, the orange one the $\Gamma$ part. Change the chart: both change, and their sum, the green arrow, stays. Then, with latitude and longitude, travel due east (0°) in the steady east wind: the components do not change at all, yet the wind turns.
**A clock near a black hole:** hovering, compare the two charts: other bars, same felt acceleration. Go down toward $r=2M$ and it leaves Newton’s curve. Then let the clock fall: blue and orange cancel, and nothing is felt.`,
      scope: String.raw`On the globe, radius 1, the green arrow can also be found without charts: differentiate the wind as a vector in space and keep the part along the ground. We used this to check the charts. It works for a surface in ordinary space. Spacetime is not given as a surface in anything, so there the formula with $\Gamma$ is the definition.
The latitude–longitude chart does not contain the poles; the sliders stop at 70°. Arrows on the small globe are cut to a fixed length when they are long; the enlarged panel is to scale. The three charts share one scale, except where one chart’s arrows would then be too small to see.
Near the hole, signature $(+,-,-,-)$ and $G=c=1$. The arrows in the spacetime picture show directions, not sizes. The chart $T,r$ is that of Painlevé and Gullstrand, as in 7.1. Accelerations are in units of $c^2/M$ with $M$ as a length: $6.1\times10^{13}$ m/s² for one Sun, and less in proportion for larger masses. At $r=10M$ hovering takes 0.0112, at $3M$ 0.192. At the Earth’s equator the correction $1/\sqrt f$ to Newton’s 9.80 m/s² is only $7\times10^{-10}$ of it. No engine can hover at $r=2M$.
Sauer reports that Grossmann in 1913 called this operation *Erweiterung*, “expansion”, citing Christoffel. Ricci and Levi-Civita had spoken of covariant and contravariant systems.`,
      viz: covariantViz,
    },
    {
      num: '7.5', kind: 'Definition', name: 'Parallel transport and holonomy',
      deps: ['rel-7.4', 'dg-10.4'], see: ['mech-9.10', 'dg-5.7'], tags: ['parallel transport', 'holonomy', 'Foucault pendulum', 'cone'], credit: 'Levi-Civita, 1917; Schouten (title page 1918, issue dated February 1919)',
      refs: ['Carroll ch. 3', 'Schutz §6.4 (not read)', 'Iurato, On the history of Levi-Civita’s parallel transport', 'Levi-Civita 1917, Schouten, Radon and Hessenberg (not read; known from Iurato)'],
      links: { carroll: CARROLL, history: 'https://arxiv.org/pdf/1608.04986' },
      statement: String.raw`A vector $V$ is **parallel transported** along a curve $x^\mu(\lambda)$ if its covariant derivative along the curve is zero:
$$\frac{dV^\nu}{d\lambda}+\Gamma^\nu_{\mu\rho}\,\frac{dx^\mu}{d\lambda}\,V^\rho=0.$$
Lengths and angles between transported vectors stay the same, but the result depends on the path. The map of vectors that a closed curve produces is its **holonomy**.
**On an oriented surface** with positive metric and Gaussian curvature $K$, let a piecewise smooth simple loop bound a disc $D$ of the surface, on its left. Then the holonomy is a rotation by
$$\alpha=\int_DK\,dA\quad(\text{mod }360°),$$
positive in the direction of travel. Only for constant $K$ is this curvature times area. In spacetime the holonomy is a Lorentz transformation, not a single angle.`,
      idea: String.raw`Choose unit vectors $e_1,e_2$ at right angles, varying smoothly over the disc. This is possible because a disc has no hole. Along the loop $\nabla e_1=\omega\,e_2$ for some one-form $\omega$ that measures how the frame turns. A transported vector must turn against the frame by $-\omega$, so in all by $-\oint\omega$. By Stokes this is $-\int_Dd\omega$, and $d\omega=-K\,dA$ is one of the definitions of $K$. That is the proof.
On a sphere either side of the loop will do. The two areas add up to $4\pi$ and count with opposite signs, so the angles differ by whole turns.
A cone shows why the disc matters. It is flat: cut open, it lies in the plane, and arrows carried along stay parallel. A loop that does not go round the tip changes nothing. A loop round the tip crosses the cut, where the missing wedge is closed: the vector turns by the angle of the wedge, though it met no curvature anywhere. Round the tip off, and the cap contains exactly that much curvature.`,
      caption: String.raw`**Round a loop:** set the sphere to 60°: the vector comes home reversed. On the hill, make the loop larger: the turn grows, then falls back to nearly nothing, because the foot of the hill has negative curvature. The red line, area times curvature at the top, soon fails. Round a mass, the turn grows toward $r=2M$.
**A cone:** watch the arrows on the flat sheet, then take the loop off the tip.
**Foucault’s pendulum:** try 30°, where a day brings half a turn, then the equator and a pole. The green and grey curves always add up to 360°.`,
      scope: String.raw`Loops here are circles, and the turn is found by carrying the vector step by step and compared with the curvature added up separately. The hill is $1.2\,e^{-\rho^2/2}$ high, $\rho$ being the distance from its axis.
**Space round a mass** is the equatorial plane at constant $t$ outside $r=2M$. Its surface is a funnel, drawn from straight above: all arrows have the same length, and look shorter where the funnel is steep. The circle $r$ turns a vector by $360°(1-\sqrt{1-2M/r})$: 66.1° at $6M$. That is a property of space alone. A gyroscope in orbit moves in time as well, and its turn obeys a different formula (lesson 9.12). This circle bounds no disc in the region shown, so only differences between two circles are tested there.
**Pendulum:** small, slow swings along a line, without the slow turning that an elliptical swing adds. The plane turns by $360°\sin\lambda$ in a sidereal day of 23.93 h, clockwise from above in the north. The solid angle round the pole, $360°(1-\sin\lambda)$, is the rest of the whole turn: do not mix the two. We computed these angles; none is a measurement. Foucault’s experiment of 1851 is described in lesson 9.10 of the mechanics course.
**History,** after Iurato: Levi-Civita’s memoir was presented in December 1916 and printed in 1917. In Iurato’s reading it was meant to simplify the computation of Riemann’s curvature, and the link to the covariant derivative came from others, Weyl and Hessenberg among them. Schouten claimed an independent notion written down since 1915; Iurato finds no dated evidence for that. Radon explained the transport with a Foucault pendulum carried over a surface.`,
      viz: holonomyViz,
    },
  ],
};
