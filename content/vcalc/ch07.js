// Vector calculus, chapter 7: Green’s theorem (7.1–7.4; the other lessons in ch07-b.js and ch07-c.js). Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { circulationViz, fluxViz, shoelaceViz, planimeterViz } from './ch07.viz.js';

const MT = 'Marsden–Tromba §8.1 (syllabus guide; not read for this page)', OSX = 'https://openstax.org/books/calculus-volume-3/pages/6-4-greens-theorem', CV = 'https://arxiv.org/pdf/1306.6832', HISTORY = 'https://arxiv.org/pdf/2311.16649', RIEMANN = 'https://archive.org/download/bernardrgesamm00riemrich/bernardrgesamm00riemrich_djvu.txt', HENRICI = 'https://archive.org/download/reportofbritisha94oxfo/reportofbritisha94oxfo_djvu.txt', NE = 'https://www.naturalearthdata.com/about/terms-of-use/';

export default {
  collection: 'vcalc', chapter: 7,
  title: 'Green’s theorem',
  summary: String.raw`Walk once round a region with the inside on your left, and add up the work of a plane field. Green’s theorem says that you have found the integral of its curl over the inside. Turned by a right angle, the same statement trades outward flux for divergence. With the right field the walk measures area: this gives the shoelace formula for polygons and explains the planimeter, a wheel on two arms. If the region has holes, their edges must be walked too, and a field with a missing point can have a circulation that no curl explains. For complex functions the theorem becomes Cauchy’s integral theorem. For flows without sources it yields the stream function, and for flows without rotation as well the complex potential. Throughout, the views let you break a condition and see which number changes.`,
  items: [
    {
      num: '7.1', kind: 'Theorem', name: 'Green’s theorem (circulation form)',
      deps: ['vcalc-5.8', 'vcalc-3.7', 'vcalc-4.2', 'pma-10.45'], see: ['mfd-6.18', 'cg-1.5', 'vcalc-5.7'], tags: ['Green’s theorem', 'circulation', 'winding number'],
      credit: 'stated by Cauchy, 1846; first published proof by Riemann, 1851',
      refs: [MT, 'OpenStax, Calculus Volume 3, §6.4', 'B. Riemann, dissertation, 1851, art. 7, pp. 12–13 of the Werke of 1876', 'A.-L. Cauchy, Comptes rendus 23 (3 August 1846), p. 251', 'A historical review of the Cauchy–Riemann equations and the Cauchy theorem, arXiv:2311.16649, §§5–6', 'G. Green, An Essay, 1828, art. 3, retyped in arXiv:0807.0088', 'J. Cufí and J. Verdera, arXiv:1306.6832, pp. 1–3', 'I. Fleischer, arXiv:math/0211393, pp. 1–2'],
      links: { 'OpenStax §6.4': OSX, 'Riemann’s Werke (scanned text)': RIEMANN, 'Cauchy’s Œuvres I.10 (scanned text)': 'https://archive.org/download/oeuvresdaugusti110caucrich/oeuvresdaugusti110caucrich_djvu.txt', 'historical review': HISTORY, 'Green’s Essay': 'https://arxiv.org/pdf/0807.0088', 'Cufí and Verdera': CV, 'Fleischer': 'https://arxiv.org/pdf/math/0211393' },
      statement: String.raw`Let $D$ be a closed, bounded region of the plane whose edge is one piecewise smooth curve $C$ that does not cross itself. Walk along $C$ counterclockwise, so that $D$ is on your left. Let $F=(P,Q)$ have continuous first partial derivatives on an open set that contains $D$ and $C$. Then
$$\begin{aligned}\oint_C &P\,dx+Q\,dy\\&=\iint_D\Bigl(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Bigr)dA.\end{aligned}$$
On the left stands the circulation of $F$ along $C$, on the right the total curl inside.
If $C$ crosses itself, the formula stays true when each point $z$ off the curve is counted with its **winding number** $w(z)$, the number of times $C$ runs round it, counterclockwise turns positive:
$$\oint_C F\cdot dr=\iint w(z)\,\operatorname{curl}F(z)\,dA.$$
Here $F$ must be smooth on the curve and at all points with $w\ne0$.`,
      idea: String.raw`**One term, one strip.** Take only $Q\,dy$, and cut $D$ into thin strips parallel to the $x$-axis. Along the middle of a strip the fundamental theorem gives
$$\int_a^b\frac{\partial Q}{\partial x}\,dx=Q(b)-Q(a).$$
At the right end $b$ the walk goes up by the height $dy$ of the strip, at the left end $a$ it goes down. So the strip’s share of the double integral is what the walk collects at its two ends. The sum over all strips is $\oint Q\,dy$. Upright strips give $\oint P\,dx=-\iint P_y\,dA$ in the same way, with the minus sign because the walk goes to the right along the bottom. Riemann proved the theorem with such strips.

**Crossings.** If a strip meets the curve many times, rises and falls come in some order, not always in turn. The number of falls minus rises met so far from the left is the winding number of the piece of strip that follows.

**What smoothness does.** The first step needs $Q(b)-Q(a)$ to be the integral of a derivative. If $Q$ or $P$ jumps between the ends, the jump is in the walk but in no derivative.`,
      caption: String.raw`**Walk round, fill in:** two totals are found by separate sums, one along the curve, one over the strips inside. Take the first slider back to 0 and raise it. On the way the totals differ; at 100% they meet, up to the thickness of the strips. Change the number of strips. Drag the points or change the field. “Walk the other way” turns both signs; press it again. **A curve that crosses itself:** the numbers show how often the curve runs round each region. In “a loop inside” the inner loop counts twice. In “figure eight” the two halves count with opposite signs. Counting every point once gives the wrong sum, except for the last field, whose curl is 0. **A field that jumps:** it blows to the right above the red line and to the left below. There is no hole, and the curl is 0 wherever it exists, yet the walk collects −2 times the length of the line inside. Now widen the step: the curl appears as a band, and the totals agree again.`,
      scope: String.raw`**Four conditions** carry the theorem: a closed curve, its direction, a field that is smooth on all of the inside, and a region without holes. For holes add their edges (lesson 7.5).
Continuous partial derivatives are convenient, not necessary. Fleischer reviews versions that ask for less. But “continuous field with curl 0 almost everywhere” is too weak: with $P=0$ and $Q=c(x)$, the Cantor staircase, the walk round the unit square gives $c(1)-c(0)=1$, although the curl is 0 at almost every point. Some textbooks print “continuous partial derivatives on $D$” for an open $D$; that says nothing about the edge, so we ask for an open set that contains the edge.
**The name.** Green’s Essay of 1828 has a different theorem, in space, about two functions and their Laplacians. According to the historical review cited here, the plane formula was first stated by Cauchy in 1846, without a proof, and first proved in print by Riemann in 1851, in the form of lesson 7.2 with the inward normal. We read Cauchy’s note and Riemann’s article in scanned text. The general statement with winding numbers is in Cufí and Verdera.
In the views the curves are polygons of 240 edges through ten points. The line integral is exact on every edge for polynomial fields; the strips use the length and the curl on their middle line.`,
      viz: circulationViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Green’s theorem (flux form)',
      deps: ['vcalc-7.1', 'vcalc-3.6'], see: ['vcalc-3.12', 'pma-10.51', 'vcalc-5.8'], tags: ['Green’s theorem', 'flux', 'divergence'],
      credit: 'proved in this form by Riemann, 1851',
      refs: [MT, 'OpenStax, Calculus Volume 3, §6.4', 'B. Riemann, dissertation, 1851, art. 7', 'I. Fleischer, arXiv:math/0211393, pp. 1–2', 'G. George et al., JOANNE, Earth System Science Data 13, 5253–5272 (2021), abstract and §5.3.2'],
      links: { 'OpenStax §6.4': OSX, 'Riemann’s Werke (scanned text)': RIEMANN, 'Fleischer': 'https://arxiv.org/pdf/math/0211393', 'JOANNE (CC BY 4.0)': 'https://essd.copernicus.org/articles/13/5253/2021/essd-13-5253-2021.pdf' },
      statement: String.raw`Let $D$, $C$ and $F=(P,Q)$ be as in Green’s theorem 7.1: $C$ is simple, closed and counterclockwise, and $F$ has continuous first partial derivatives on an open set that contains $D$ and $C$. Let $n$ be the unit normal that points out of $D$, and $s$ the length along $C$. Then
$$\oint_C F\cdot n\,ds=\iint_D\Bigl(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}\Bigr)dA.$$
The flux of $F$ out through the edge equals the total divergence inside. Along a counterclockwise curve $n\,ds=(dy,-dx)$, so the left side is
$$\oint_C P\,dy-Q\,dx.$$`,
      idea: String.raw`**It is 7.1 for a turned field.** Turn $F$ by a right angle to $G=(-Q,P)$. The part of $G$ along the curve is the part of $F$ across it, and the curl of $G$ is $P_x+Q_y$, the divergence of $F$. So the circulation form for $G$ is the flux form for $F$.

**It can also be seen directly, in two steps.** Cut $D$ into tiles.

*Step 1, cancelling.* What leaves one tile through a shared edge enters its neighbour. In the sum over the tiles the two contributions cancel, and only the outer edge is left. This is exact for every continuous field and every tiling. No derivative occurs.

*Step 2, density.* The flux out of a small tile, divided by its area, is close to the divergence at its middle (vcalc-3.6). Replace the flux of each tile by divergence × area. This makes an error, and here the derivatives are needed. For a smooth field the total error shrinks as the tiles do.

**A source point.** The field
$$\frac{m}{2\pi}\,\frac{(x,y)}{x^2+y^2}$$
has divergence 0 everywhere except at 0, where it is not defined. Its flux through every simple loop round 0 is $m$. No tile that contains 0 has a small ratio of flux to area, so step 2 fails for that one tile.`,
      caption: String.raw`**Join the tiles:** raise “tiles joined”. Each edge between two joined tiles loses its arrow, and the blue and the orange totals stay together at every step. The green total, divergence × area, runs a little off. Take more tiles across: the last plot shows how this error falls. For the field $(x-y^2,xy+x)$ there is none, because its divergence is linear. **Move a source:** drag it, or use the sliders. Take $x$ from left to right: the flux is 0, then $m$, then 0 again, while the divergence outside the point never changes. Set $m$ below 0 for a sink. **A ring of wind sondes:** the wind is a model with a known divergence. The outward wind swings by several m/s, and the divergence hides in its small mean, the gold line. Lose one sonde: the plain mean goes wrong, the linear fit does not. Bend the wind, and the fit goes wrong too. Then lose none, set the bend to 0 and give each reading an error.`,
      scope: String.raw`The conditions are those of 7.1. Holes need their own edges (7.5). In the second view the theorem is not contradicted: $F$ has no value at the source, so the region does not satisfy the hypothesis. If the curve crosses itself, count with winding numbers.
Riemann’s article states this form with the normal pointing inwards, hence with a minus sign, for surfaces that may cover the plane several times. As written it asks only for continuous functions, which is too little.
**The ring.** In the EUREC4A field campaign of 2020 near Barbados, aircraft dropped sondes along 85 circles of about 222 km diameter, to find the mean divergence of the wind. The published data set JOANNE does this with a least-squares linear fit to the winds, not with a sum round the circle. That both agree for equal spacing, three or more sondes, is our own remark; the proof is one line, since the mean of $\cos^2$ over the ring is ½. The winds, their bend, the errors and the lost sondes in the view are invented; no measured wind is shown. A mean divergence of 10⁻⁵ per second is a mean outward wind of only 0.555 m/s.
Tiles at the edge are cut by the curve; “middle” means their centre of mass.`,
      viz: fluxViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Area from the boundary (shoelace formula)',
      deps: ['vcalc-7.1'], see: ['cg-1.4', 'geog-3.6', 'cg-1.5'], tags: ['area', 'polygon', 'winding number'],
      credit: 'first printed in 1810, as a theorem of Gauss (after Whitty)',
      refs: [MT, 'OpenStax, Calculus Volume 3, §6.4', 'R. Whitty, Who Invented the Shoelace Formula?, pp. 1–3', 'O. Henrici, Report on Planimeters, British Association, Oxford 1894, p. 500', 'J. Cufí and J. Verdera, arXiv:1306.6832, p. 1', 'US Census Bureau, State Area Measurements, 2010'],
      links: { 'OpenStax §6.4': OSX, 'Whitty on the history': 'https://theoremoftheday.org/GeometryAndTrigonometry/Shoelace/WhoInvented/ShoelaceM500.pdf', 'Henrici 1894 (scanned text)': HENRICI, 'Cufí and Verdera': CV, 'state areas (US Census Bureau)': 'https://www.census.gov/geographies/reference-files/2010/geo/state-area.html', 'outlines: Natural Earth, public domain': NE },
      statement: String.raw`Let a closed polygon have the corners $(x_1,y_1),\dots,(x_n,y_n)$ in this order, and put $(x_{n+1},y_{n+1})=(x_1,y_1)$. Let
$$S=\frac12\sum_{i=1}^n\bigl(x_iy_{i+1}-x_{i+1}y_i\bigr).$$
If the polygon does not cross itself, $S$ is its area when the corners run counterclockwise, and minus its area when they run clockwise. It need not be convex. For every closed polygon, $S$ is the sum over all regions of (winding number) × (area).
For a region $D$ with a piecewise smooth simple edge $C$, run counterclockwise,
$$\begin{aligned}\operatorname{area}(D)&=\tfrac12\oint_Cx\,dy-y\,dx\\&=\oint_Cx\,dy=-\oint_Cy\,dx.\end{aligned}$$`,
      idea: String.raw`**From Green.** Each of the three line integrals belongs to a field with $Q_x-P_y=1$. So 7.1 turns it into $\iint_D1\,dA$. On a straight edge from $(x_i,y_i)$ to $(x_{i+1},y_{i+1})$ the first integral is exactly $\frac12(x_iy_{i+1}-x_{i+1}y_i)$. The formula is therefore exact for polygons.

**Without calculus.** One term is the signed area of the triangle $O,P_i,P_{i+1}$, where $O$ is the origin. A line from $O$ to the walker sweeps these triangles, forwards or backwards. Paper that lies outside the polygon is swept once each way and drops out. What is left is each region as often as the line has gone round it, which is its winding number.

**$O$ does not matter.** Move the origin by $a$. The terms change, but the change of the sum contains $a$ only together with $\sum(P_{i+1}-P_i)$, which is 0 for a closed polygon.

**Coordinates must be plane.** The formula knows nothing of the Earth. Degrees of longitude shrink towards the poles. A map that keeps areas has to come first; then the formula may be applied to it.`,
      caption: String.raw`**Edge by edge:** take “walked round” to 0 and raise it. The gold line from $O$ sweeps the coloured regions, and each edge adds one bar. Move $O$: the bars change, the final sum does not. Drag a corner. Then try the bow-tie: its halves cancel. In the uneven one, −3 is +0.375 − 3.375. In the five-pointed star nothing cancels: the core counts twice. **A real map:** Colorado, with every degree as a square of 111.2 km, comes out 29% too large. Choose the equal-area map: 0.07% above the official figure. For Wyoming the gap stays at 1.09%, which is the coarse outline’s fault, not the formula’s. Then take Iceland and lower the detail. **Far from the origin:** a square of 10 m, 4,500 km to the north, has the computed area 0 in 32-bit numbers. Slide the distance: the possible error grows with it. Where the answer is 0, the error is the whole 100. Subtract the first corner, or take 64 bits.`,
      scope: String.raw`“Lobes count with opposite signs” is true of a bow-tie, not of crossing polygons in general; the winding number is the rule.
**Maps.** The equal-area map is the cylindrical one for the GRS80 ellipsoid, stretched so that shapes are right at the middle latitude. Edges are straight on that map, not on the ground. Outlines: Natural Earth, public domain, at 1 : 50 million (states 1 : 110 million), rounded to 0.0001 degrees, main ring only. The official figures, 269,601 km² for Colorado and 253,335 km² for Wyoming, are the total areas of the US Census Bureau. That the rough middle rule comes even closer for Colorado is luck: for Iceland it is 0.53% off the equal-area map.
**Rounding.** A 32-bit number keeps 24 binary digits. Near $2\cdot10^{12}$ its neighbours are 262,144 apart, so the products lose the area entirely.
**Who found it.** Whitty’s essay, a single secondary source, finds signed areas of crossing polygons in a treatise by A. L. F. Meister dated 1770, but no formula there. The first print it reports is a footnote in Schumacher’s translation of Carnot, 1810, which calls it a theorem of Gauss. Henrici, writing in 1894, credits the general notion of area mainly to Möbius, and reports from Cremona that De Morgan was first, in 1850. We read Whitty and Henrici, not the works they cite.`,
      viz: shoelaceViz,
    },
    {
      num: '7.4', kind: 'Invention', name: 'The planimeter',
      deps: ['vcalc-7.3', 'vcalc-7.1'], see: ['cg-1.4', 'vcalc-5.8'], tags: ['planimeter', 'area', 'measuring instrument'],
      credit: 'polar planimeter: Jakob Amsler, 1854, published 1856',
      refs: [MT, 'O. Henrici, Report on Planimeters, British Association, Oxford 1894, pp. 500–515', 'J. Eggers, A Closer Look at the Compensating Polar Planimeter, College Mathematics Journal 51 (2020), 105–116', 'R. L. Foote, Geometry of the Prytz Planimeter, arXiv:math/9808070, abstract', 'MacTutor, biography of Jakob Amsler', 'J. Amsler’s paper of 1856 (not read; known from Henrici)'],
      links: { 'Henrici 1894 (scanned text)': HENRICI, 'Eggers 2020': 'https://dornsife.usc.edu/sergey-lototsky/wp-content/uploads/sites/211/2024/04/A-Closer-Look-at-the-Compensating-Polar-Planimeter.pdf', 'Foote on the Prytz planimeter': 'https://arxiv.org/pdf/math/9808070', 'Amsler’s life (MacTutor)': 'https://mathshistory.st-andrews.ac.uk/Biographies/Amsler/', 'outline of Iceland: Natural Earth, public domain': NE },
      statement: String.raw`A **polar planimeter** has a pole $O$ fixed to the table, a pole arm of length $a$ from $O$ to an elbow, and a tracer arm of length $\ell$ from the elbow to a tracing point. A small wheel sits on the tracer arm, or behind the elbow, with its axis along the arm. It turns when the arm moves sideways and slips when the arm moves lengthwise. Let $c$ be its distance from the elbow, positive towards the tracing point.
Lead the tracing point once counterclockwise round a region of area $A$, without stretching or folding the arms fully. Let $w$ be the net length that the wheel has rolled. If the pole is **outside** the region,
$$A=\ell\,w.$$
If the pole is **inside**,
$$A=\ell\,w+\pi\,(a^2+\ell^2-2c\ell).$$`,
      idea: String.raw`**The wheel computes a line integral.** Let $N$ be the unit vector across the tracer arm, for each position of the tracing point $T$. In a small step the elbow moves by $dp$ across the arm, and the arm turns by $d\theta$. Then
$$\begin{aligned}N\cdot dT&=dp+\ell\,d\theta,\\dw&=dp+c\,d\theta.\end{aligned}$$
With the pole outside, the arm comes back without a full turn: $\oint d\theta=0$. So $w=\oint N\cdot dT$, whatever $c$ and $a$ are.

**Green’s theorem reads it.** A calculation shows that the field $N$ has the constant curl $1/\ell$ on the whole ring that the tracing point can reach. So $w=A/\ell$.

**Pole inside.** Now the arm makes one full turn, and the field has a hole round the pole where the arms do not reach. There is a circle on which the wheel only slips: the circle of radius $\sqrt{a^2+\ell^2-2c\ell}$, where the plane of the wheel always passes through $O$. Compare the shape with this circle. The strip between them has area $\ell w$, counted negative where the shape lies inside the circle. Add the area of the circle.

**Why not simply the roll so far?** Half-way round, the point has no closed curve behind it. The reading then depends on $c$, on the elbow and on the place.`,
      caption: String.raw`**Trace a shape:** press “run the tour”. The orange total wanders and reaches the green line only when the curve is closed. At 90% it reads 61.84 cm² for a blob of 53.09. Change the wheel’s place, the side of the elbow or the distance of the pole: the path of the wheel and the slip change, the final product does not. Put the pole back at 18 cm: a shorter arm makes the wheel roll further. Trace Iceland, and read its area in km². Last, take an arm of 8 cm and put the pole at 11 cm: the arms no longer reach everywhere. **Pole inside the shape:** arm × roll is now wrong by a fixed amount, the green circle. At 18 cm the wheel even runs backwards. Press “find the circle of no roll”, then make the edge wavy: press again, and the wheel ends at 0 for this shape too. **A crooked wheel:** the axis is 1 degree off. At 18 cm the two readings err in opposite directions, and their mean is nearly right. Then take the blob, the pole at 19.5 cm and a skew of 3: now both read too little, but the mean is still off by only 0.14%.`,
      scope: String.raw`The wheel here has no thickness and slips without friction; a real one touches paper and loses a little. Henrici reports that Maxwell already objected to the slipping. We count a counterclockwise tour as positive; real instruments are usually led clockwise and numbered to suit. Both arms, all shapes and the skew are our own choices; the pole arm is 16 cm throughout. In the last two views the tracer arm is 12 cm.
The error of a skew axis changes sign with the elbow, and the mean of both readings is exactly $\cos(\text{skew})$ times the area. Compensating planimeters, whose arms can be set both ways, use this; Eggers dates them to a patent by Lang in 1893 and to Coradi in 1894.
**History**, mostly after Henrici, who took much from earlier authors: Hermann in Bavaria had an area machine in 1814 and did not publish it; Gonnella in Florence was the first to publish, in 1825; Oppikofer in Switzerland followed in 1826, perhaps independently. These used a wheel on a cone or a disc. Amsler, then a teacher in Schaffhausen, invented the polar planimeter in 1854 and published it in 1856. Miller von Hauenfels had found an instrument on the same principle in 1855. Henrici gives more than 12,000 of Amsler’s polar planimeters sold by 1884.
Not every planimeter is exact: the Prytz planimeter, a rod with a knife edge, gives area only roughly, best for regions that are small beside its length.`,
      viz: planimeterViz,
    },
  ],
};
