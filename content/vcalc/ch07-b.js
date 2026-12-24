// Vector Calculus, chapter 7, part b: 7.5 regions with holes, 7.6 circulation round a puncture, 7.7 Cauchy's theorem via Green. Views in ch07b.viz.js, models in ch07b.model.shared.js, outlines in ch07b.data.shared.js.
import { holesViz, punctureViz, cauchyViz } from './ch07b.viz.js';

const OSX = 'https://openstax.org/books/calculus-volume-3/pages/6-4-greens-theorem', CAUCHY46 = 'https://archive.org/download/oeuvresdaugusti110caucrich/oeuvresdaugusti110caucrich_djvu.txt', REVIEW = 'https://arxiv.org/pdf/2311.16649', EARTH = 'https://www.naturalearthdata.com/about/terms-of-use/', RAW = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';

export default {
  collection: 'vcalc', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Green’s theorem for regions with holes',
      deps: ['vcalc-7.1', 'vcalc-5.8'], see: ['vcalc-5.6', 'rca-10.35'], tags: ['Green’s theorem', 'orientation', 'holes'],
      refs: ['Marsden–Tromba §8.1 (syllabus guide; not read for this page)', 'OpenStax, Calculus Volume 3, §6.4 (the extended form of Green’s theorem)', 'Cauchy 1846, Comptes rendus 23, 251 (Œuvres, series 1, vol. 10, pp. 70–74): theorem I, adding over the parts of a region', 'Natural Earth, 1:50 million, countries and lakes (public domain)'],
      links: { 'extended form': OSX, 'Cauchy, 1846': CAUCHY46, 'map data': EARTH, countries: `${RAW}ne_50m_admin_0_countries.geojson`, lakes: `${RAW}ne_50m_lakes.geojson` },
      statement: String.raw`Let $D$ be a compact plane region. Its outer edge is a piecewise $C^1$ simple closed curve $C_0$. Inside it lie finitely many holes with edges $C_1,\dots,C_k$ of the same kind, none touching or enclosing another. Let $P$ and $Q$ have continuous first derivatives on an open set that contains $D$. With every curve run **counterclockwise**,
$$\begin{aligned}&\oint_{C_0}\!P\,dx+Q\,dy\\&\quad-\sum_{j=1}^{k}\oint_{C_j}\!P\,dx+Q\,dy\\&=\iint_D\Bigl(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Bigr)dA.\end{aligned}$$
The minus signs say: walk so that **the region is on your left**. Then the edges of the holes run clockwise, and all the walks are simply added.
Inside the holes the field may do anything, or not exist.`,
      idea: String.raw`Cut the region open. One cut joins each hole to the outer edge. Now a single walk goes round everything: along the outer edge, down a cut, once round the hole, back up the cut, and on. The cut region has no hole left, so the plain theorem (7.1) holds for it.
Each cut is walked twice, once in each direction, and the two parts cancel. What remains is the outer edge and the edges of the holes. The walk itself settles the direction: with the region always on the left, it goes round a hole clockwise.
The same argument in other words: divide $D$ into pieces without holes and add. Every inner border is used twice, in opposite directions.`,
      caption: String.raw`**Balance the edges:** the green band marks the left hand of a walker who has the region there. The field blows up at the centres of two vortices (red rings), but both lie in holes, and the sum agrees. Turn round hole 1: its band turns red, and the sum misses the dashed line. Turn it back. Press “Move hole 1 off its vortex”, or drag it: the curl map looks as harmless as before, but the sum is off by 3, the strength of that vortex. Put the holes back, and try the field that is smooth everywhere. **Cut it open:** lead the walker round with the slider. On a pink cut the sum changes, and on the way back it changes the other way. Close the cuts: the pairs cancel exactly. **A country with a hole:** with the field $\tfrac12(-y,x)$ the curl is 1, so the edges give the area. Lesotho lies wholly inside South Africa. Turn its border round and see how much you gain by mistake.`,
      scope: String.raw`The first field is a rotation with curl 1 plus vortices of strength 3 and −1. The disc has radius 2, the holes 0.5 and 0.4 at size 1. At the start the edges give 14.566, −3.785 and +0.497, together 11.278: the area of the region, because the curl is 1. The smooth field is $(-y^3,x^3)$ with curl $3(x^2+y^2)$; there the edges give 75.398, −1.802 and −1.402. The sums along the edges and the area integrals are computed separately, by Gauss quadrature.
Holes that touch each other or the outer edge need new boundary curves; here they are stopped before that. One vortex centre inside $D$ is enough to break the theorem, however small the bad spot looks.
Outlines: Natural Earth at 1:50 million, corners rounded to 0.0001°, on an equal-area map stretched so that shapes are right in the middle latitude. The edges are straight between the corners of this map. Finer coastlines give other areas, so these are the areas of the drawings, not official figures. South Africa is shown without its small islands (about 240 km² in these data). Lake Victoria has more islands than the four drawn at this scale. Borders are as in the source.`,
      viz: holesViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Circulation around a puncture is the same for every loop',
      deps: ['vcalc-7.5', 'vcalc-5.7'], see: ['vcalc-5.6', 'fluid-6.12', 'fluid-4.16', 'mfd-7.1', 'rca-10.40'], tags: ['circulation', 'winding number', 'puncture', 'vortex'],
      refs: ['Marsden–Tromba §8.3 (syllabus guide; not read for this page)', 'OpenStax, Calculus Volume 3, §6.4 (a loop of any shape against a small circle)', 'Cauchy 1846, Comptes rendus 23, 251 (Œuvres, series 1, vol. 10, pp. 72–73): theorems II and III'],
      links: { 'loop against small circle': OSX, 'Cauchy, 1846': CAUCHY46 },
      credit: 'Cauchy, 1846 (theorems II and III)',
      statement: String.raw`Take the plane, or a disc, without one point $p$. Let $F$ be a $C^1$ field there with curl 0. Then there is **one number** $\Gamma$ such that
$$\oint_C F\cdot dr=\Gamma$$
for every piecewise $C^1$ simple closed curve $C$ that goes once counterclockwise round $p$. For simple closed curves that do not enclose $p$ the integral is 0. For any closed curve that avoids $p$,
$$\oint_C F\cdot dr=n(C,p)\,\Gamma,$$
where $n(C,p)$ is the **winding number**: how often $C$ goes round $p$, counterclockwise minus clockwise.
The field decides the value of $\Gamma$, and it may be 0. $F$ has a potential on the punctured region exactly when $\Gamma=0$.`,
      idea: String.raw`If one loop lies inside the other, the ring between them is a region with one hole. The curl is 0 on it, so 7.5 says that outer minus inner is 0.
Two loops may also **cross**. Then no ring lies between them, and many short proofs stop here. The way out is a third loop: a circle round $p$ so small that it lies inside both. Each loop makes a ring with this circle. So each has the value of the small circle, and the two are equal.
The picture seen from $p$ makes it plain. For the vortex $(-y,x)/r^2$ the step $F\cdot dr$ is just the change of the direction angle. A loop that goes round $p$ passes through all 360°, whatever its distance does. A loop beside $p$ turns back.`,
      caption: String.raw`**One loop, any shape:** drag the points, or use the buttons, and move the walker to 100%. For the vortex the sum ends on the green line: 2π for each time round. Push the loop sideways with the arrows until it has left the point: the end jumps to 0. Take the loop once round the point again and choose the source and the dipole. They have the same puncture, but the sum returns to 0. Two vortices add up, each with its own winding number: try the figure eight. **Two loops that cross:** first one inside the other, then crossing. Add the small circle, and enlarge it until it no longer fits. The second picture shows the same loops as seen from the point. **A vortex with a core:** now the curl is not 0 near the centre. The small circle reads less, and the curl between the circles makes up the difference. Set the core to 0: all circles agree.`,
      scope: String.raw`The loop must avoid the point. If it runs through it, the integral has no value in the usual sense. For the vortex and a unit circle through the point, leaving out 0.001 radian on each side gives 3.1406, and the limit is π, half of 2π.
A puncture does not cause circulation, it only makes it possible. The source $(x,y)/r^2$ and the dipole $(x^2-y^2,2xy)/r^4$ have curl 0 and give 0 on every loop. With several points, a loop gives $\sum n_j\Gamma_j$; here the right-hand vortex has strength −π.
**Real vortices have cores.** The pure $1/r$ field is a limit, not a measured wind. The core mode uses the Lamb–Oseen formula, a textbook model (fluid-6.12): a circle of radius $r$ reads $\Gamma(1-e^{-r^2/r_c^2})$, which is 63.2% at the core radius $r_c$, 98.2% at $2r_c$ and 99.99% at $3r_c$. So “the same for every loop” holds only outside the core, and there closely, not exactly.
In 1846 Cauchy stated that deforming the curve leaves the integral of an exact differential unchanged, as long as it stays finite and continuous on the curves passed (theorem II), and that singular points inside contribute one by one (theorem III).`,
      viz: punctureViz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'Cauchy’s integral theorem via Green',
      deps: ['vcalc-7.1', 'rca-11.2', 'rca-10.9'], see: ['rca-10.13', 'rca-10.14', 'rca-10.17', 'rca-10.42', 'vcalc-7.6'], tags: ['Cauchy’s theorem', 'Cauchy–Riemann equations', 'complex integral'],
      refs: ['Marsden–Tromba §8.1 (syllabus guide; not read for this page)', 'A historical review of the Cauchy–Riemann equations and the Cauchy theorem, arXiv:2311.16649 (§§4–6 and the chronology)', 'Cufí & Verdera, A general form of Green formula and Cauchy integral theorem, arXiv:1306.6832 (introduction)', 'Cauchy 1846, Comptes rendus 23, 251 (Œuvres, series 1, vol. 10, pp. 70–74)'],
      links: { history: REVIEW, 'general form': 'https://arxiv.org/pdf/1306.6832', 'Cauchy, 1846': CAUCHY46 },
      credit: 'Cauchy, 1825 (the theorem, by another route)',
      statement: String.raw`Let $f=u+iv$ be holomorphic on an open set that contains a compact region $D$ and its edge $C$, a piecewise $C^1$ simple closed curve. Suppose also that $f'$ is **continuous**. Then
$$\oint_C f(z)\,dz=0.$$
Proof. With $dz=dx+i\,dy$, Green’s theorem (7.1) turns the real and the imaginary part into area integrals:
$$\begin{aligned}&\oint_C u\,dx-v\,dy\\&\quad=\iint_D\Bigl(-\frac{\partial v}{\partial x}-\frac{\partial u}{\partial y}\Bigr)dA,\\&\oint_C v\,dx+u\,dy\\&\quad=\iint_D\Bigl(\frac{\partial u}{\partial x}-\frac{\partial v}{\partial y}\Bigr)dA.\end{aligned}$$
Both integrands vanish, because $u_x=v_y$ and $u_y=-v_x$: these are the Cauchy–Riemann equations.`,
      idea: String.raw`The proof shows more. For every $C^1$ function $f$, holomorphic or not, and $C$ run counterclockwise,
$$\oint_C f\,dz=2i\iint_D\frac{\partial f}{\partial\bar z}\,dA,$$
with $\dfrac{\partial f}{\partial\bar z}=\tfrac12\Bigl(\dfrac{\partial f}{\partial x}+i\,\dfrac{\partial f}{\partial y}\Bigr)$.
This derivative is 0 exactly where the Cauchy–Riemann equations hold. So a loop integral measures how far $f$ is from holomorphic, added up over the inside. For $f=\bar z$ the derivative is 1 everywhere and the integral is $2i$ times the area.
Contributions can also cancel. That is why one loop with value 0 proves nothing. If a continuous $f$ gives 0 on **all** loops in a region, small ones included, then it is holomorphic there: that is Morera’s theorem (rca-10.17).`,
      caption: String.raw`**Two area integrals:** for $z^2$ look at the first term, then the second: the colours are swapped. Together they cancel at every point. Try $e^z$. Then take $\bar z$: the imaginary part has 2 everywhere, and the loop gives $2i$ times the area. For $1/z$ the pole lies inside the loop, and the theorem says nothing. **Add up the steps:** each step $f\,dz$ is a small arrow in the plane of values. Move the walker to 100%. For $z^2$ the path closes, however you drag the points. For $z^2+s\bar z$ it leaves a gap; bring $s$ to 0 and the gap shrinks in proportion. **Small squares:** take the circle round 0 and $|z|^2$. The big loop gives 0, but almost no small square does. Move the loop aside and the zero is gone.`,
      scope: String.raw`Green’s theorem needs continuous partial derivatives. So this proof needs $f'$ continuous; it does not prove the theorem for every function that is merely differentiable. Goursat removed that assumption in 1900 (rca-10.13). Only afterwards does one learn that $f'$ is always continuous, so that fact cannot be used here.
**A modern route.** Cauchy published the theorem in 1825 with a variational argument, not with Green’s theorem. In 1846 he had the plane formula and used it for exact differentials, but he did not draw this conclusion from it. The review linked here also describes a letter from Gauss to Bessel of 1811 that states the claim without a proof (letter and Goursat’s papers not read here).
The loops may cross themselves. Then the area counts with the winding number: the two halves of a figure eight run in opposite directions, and for $\bar z$ equal halves cancel. For $1/z$ the value is $2\pi i$ times the winding number round 0. For $1/z^2$ it is 0 although the pole is inside, so the theorem cannot be turned round for a single loop. $|z|^2$ has a complex derivative only at 0 and is holomorphic nowhere.
Loops are polygons with 192 sides. Loop integrals and area integrals are computed separately and agree to more digits than are shown. “Gives 0” means below $10^{-9}$.`,
      viz: cauchyViz,
    },
  ],
};
