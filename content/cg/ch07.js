// Computational Geometry, chapter 7: 7.1 and 7.3–7.5 (7.2 is an alias of num-4.2). Views in ch07.viz.js, models in ch07a.model.shared.js.
// Convention of the chapter: degree p (or n for a single curve), order p + 1, parameter t in [0, 1], control points from P_0.
import { motionViz, cascadeViz, hullViz, divideViz } from './ch07.viz.js';

const BD = 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/1984/CSD-84-205.pdf', FAROUKI = 'https://faculty.engineering.ucdavis.edu/farouki/wp-content/uploads/sites/41/2013/02/Bernstein-polynomial-basis.pdf', PBRT = 'https://pbr-book.org/4ed/Shapes/Curves', BASICS = 'https://ftp1.cs.wisc.edu/Approx/bsplbasic.pdf';

export default {
  collection: 'cg', chapter: 7,
  title: 'Curves and surfaces',
  summary: String.raw`Smooth shapes are designed with control points: a Bézier curve blends them with Bernstein polynomials, is evaluated stably by repeated linear interpolation, and stays inside their convex hull. Subdividing a curve gives control polygons that converge to it; B-splines join pieces with built-in continuity, rational curves represent conics exactly, and tensor products and subdivision schemes extend the ideas to surfaces. The chapter tests the limits of each promise as well: a smooth formula can draw a cusp, a negative weight can push the curve out of the hull, equal handles say nothing about curvature, and one control point of a patch moves nearly all of it.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Parametric curves and continuity',
      deps: ['pma-5.16'], see: ['dg-1.1', 'dg-1.3', 'dg-1.4'], tags: ['parametrisation', 'geometric continuity', 'cusp'],
      credit: 'Barsky & DeRose, 1984 (geometric continuity in the form used here)',
      refs: ['Barsky & DeRose 1984, Geometric Continuity of Parametric Curves, UCB/CSD 84/205, pp. 1–15', 'Shene, CS3621 notes, Continuity Issues', 'PBRT 4e §6.7 (syllabus guide; this topic is not there)'],
      links: { 'Barsky and DeRose 1984': BD, 'Shene, course notes': 'https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/curves/continuity.html' },
      statement: String.raw`A **parametric curve** is a map $r:[a,b]\to\R^2$ (or $\R^3$); $r'(t)$ is its velocity. The map is **regular** if $r'(t)\ne0$ for every $t$.
A regular change of clock $u(t)$, smooth, onto and with $u'>0$, gives
$$r(t)=q(u(t)),\quad r'=u'\,q'(u).$$
The set of points and the unit tangent stay; the speed changes.
Two regular pieces that meet at a point join with **$C^n$ continuity** if there their first $n$ derivatives agree. They join with **$G^n$ continuity** if this holds after both have been given their **arc length** as parameter. For regular pieces $C^n$ implies $G^n$, but not the reverse. $C^n$ belongs to the motion, $G^n$ to the road.`,
      idea: String.raw`The chain rule does all the work. It multiplies the velocity by the positive number $u'$, so the direction stays. Over time the speed adds up to
$$\int\abs{r'}\,dt=\int\abs{q'}\,du,$$
the length, whatever the clock. Curvature survives as well: the extra term $u''q'$ in $r''$ is parallel to the velocity and drops out of the cross product.
**Why regularity matters.** Let $r'(0)=0$ and let the $m$-th derivative $c$ be the first that is not zero at 0. By Taylor’s formula the velocity near 0 is about
$$\frac{t^{m-1}}{(m-1)!}\,c .$$
If $m$ is even, its direction flips at $t=0$: the curve arrives and leaves on the same side, a **cusp**. If $m$ is odd, the direction goes on as before: no cusp and no corner. The curvature may still jump or blow up; for $(t^3,t^4)$ it grows without bound near 0. So regularity guarantees a tangent that turns continuously. Its loss only removes the guarantee.
**Why $C^n$ gives $G^n$ for regular pieces.** Arc length and its inverse are built from $r'$ with $r'\ne0$, so equal derivatives in $t$ give equal derivatives in arc length. With $r'=0$ this step fails.`,
      caption: String.raw`**Same road, other clock:** press *run once* or move the point yourself. The gold dots mark equal times. Change $a$ and they crowd where the clock is slow, while the area under the speed curve stays the same. The green and grey arrows always lie on one line. At $a=1$ the clock stops at the end of the run, at $a=-1$ at its start. Then choose constant speed.
**A cusp from smooth formulas:** bring $b$ down to 0 and move the point through the middle of the run. The velocity shrinks to nothing and comes back reversed. On the right the curve of velocities passes exactly through zero. With $b$ a little above or below 0 it misses, and the curve turns very sharply but smoothly.
**Two pieces meet:** in the plots a jump at the dashed line breaks order 1, a kink breaks order 2. The circle whose second half starts from rest is only $C^0$, yet perfectly round. Now take the corner and let both pieces stop at the joint: the motion is $C^2$ and the corner is still there.`,
      scope: String.raw`**The definitions** follow Barsky and DeRose. They treat regular pieces, changes of clock that keep the sense of travel, and joints that the curve does not pass a second time. For pieces that stand still at the joint, our labels $C^n$ only compare derivatives; that is the case the theorem leaves out.
**The examples.** $(t^3,t^2)$ is theirs; the term $bt$ is our addition. For $b\ne0$ the radius of curvature at $t=0$ is $b^2/2$, so a cusp is a single exceptional value between a hump and a loop. The circle is modelled on an example in Shene’s notes, where a semicircle is drawn with a zero velocity in the middle. The page tests continuity only up to order 2.
**Curvature needs its sign.** The parabolas $y=-x^2$ and $y=x^2$, joined at 0, have curvature of the same size on both sides. But it changes sign, so the joint is $G^1$ and not $G^2$.
**What smooth means to the eye** is another question. A curvature jump can be hard to see on a line and easy to see in a reflection. The lesson 7.7 comes back to it.`,
      viz: motionViz,
    },
    {
      num: '7.3', kind: 'Algorithm', name: 'Bézier curves and de Casteljau’s algorithm',
      deps: ['cg-7.2', 'cg-1.1'], see: ['num-1.11', 'num-1.4'], tags: ['bézier curve', 'de casteljau', 'numerical stability'],
      credit: 'Paul de Casteljau, 1959 (internal at Citroën); Pierre Bézier, 1960s; Forrest, 1972 (the control-point form of Bézier’s curves)',
      refs: ['Farouki, The Bernstein polynomial basis: a centennial retrospective (lecture slides), slides 14–19 and 27–35', 'Müller 2024, A tour d’horizon of de Casteljau’s work, CAGD 113, 102366, pp. 1–9', 'Beccari, Hormann, Rabut & Wang 2025, editorial, CAGD 119, 102431, pp. 1–3', 'Forrest 1972, The Computer Journal 15(1), 71–79 (not read; known from Farouki and Müller)', 'PBRT 4e §6.7'],
      links: { 'Farouki, slides': FAROUKI, 'Müller 2024': 'https://arxiv.org/pdf/2408.13125', 'editorial 2025': 'https://cris.unibo.it/retrieve/bb078320-33fa-4f7f-b175-14d2f4cff26c/2025-03-07_Editorial_SI_PdC.pdf', PBRT },
      statement: String.raw`The **Bézier curve** of degree $n$ with control points $P_0,\dots,P_n$ is
$$r(t)=\sum_{i=0}^nP_i\,b_i(t),\quad 0\le t\le1,$$
$$b_i(t)=\binom ni(1-t)^{n-i}t^i .$$
**De Casteljau’s algorithm** finds $r(t)$ by linear interpolation alone. Put $P_i^{0}=P_i$ and, for $k=1,\dots,n$,
$$P_i^{k}=(1-t)\,P_i^{k-1}+t\,P_{i+1}^{k-1}.$$
Then $P_0^{n}=r(t)$, after $n(n+1)/2$ interpolations. The last two points give the velocity:
$$r'(t)=n\,\bigl(P_1^{n-1}-P_0^{n-1}\bigr).$$
**Stability.** Change each coefficient of a polynomial by a relative error of at most $\eps$. For $0\le t\le1$ the guaranteed bound for the change of its value is never larger in the Bernstein form than in powers of $t$.`,
      idea: String.raw`**Why the cascade works.** A path from $P_i$ down to the end chooses $1-t$ or $t$ at each of $n$ steps, with $i$ steps of kind $t$. There are $\binom ni$ such paths, so $P_i$ arrives with the share $b_i(t)$. The rule uses only affine combinations (1.1), so moving or turning the points moves or turns the curve with them.
**Bézier’s own form** starts at $P_0$ and adds shortened arrows,
$$r(t)=P_0+\sum_{i=1}^n a_i\,f_i(t),$$
with $a_i=P_i-P_{i-1}$. Collect the terms of each $P_i$: the two forms agree if
$$f_i=b_i+b_{i+1}+\dots+b_n,$$
which is what Forrest showed in 1972.
**Why Bernstein is safer.** With coefficients $c_i$ in a basis $\phi_i$, the change is at most $\eps\sum_i\abs{c_i\phi_i(t)}$. Each power $t^k$ is a sum of Bernstein polynomials with factors that are not negative, so the triangle inequality gives
$$\sum_i\abs{c_ib_i(t)}\le\sum_k\abs{a_kt^k}.$$
In powers, huge terms of both signs must cancel.`,
      caption: String.raw`**The cascade:** drag the points and move $t$, or sweep it once. Every segment is cut at the same share $t$, and the green one lies on the tangent. The bars show how much each point counts at this $t$. Raise the degree: each point still acts on the whole open curve.
**Bézier’s arrows:** the same curve, built from the first point and shortened arrows. The thick chain and the cascade end at the same place.
**What rounding does:** the polynomial has the roots $k/n$, $k=1,\dots,n$. At degree 20, near $t=0.75$, the powers of $t$ give values that jump about, and about one in five has the wrong sign. De Casteljau’s rule follows the true curve. The orange line starts from the *rounded* powers and converts them: the lost digits do not come back. Now lower the degree to 5: in the close-up all lines agree.`,
      scope: String.raw`**Computed here.** Both coefficient lists are rounded once from exact fractions, and all errors are found with exact arithmetic. At $t=0.525$ and degree 20 the true value is $3.898732\times10^{-15}$. Horner’s rule gives $3.936428\times10^{-15}$, de Casteljau’s rule agrees in all seven digits. The error plot has about 250 values of $t$. They lie at equal distances from the roots, so every root gives the same kind of dip, and only $t=1$ is itself a root. Errors below $10^{-30}$, zero among them, are left out.
**What stability does not say.** The theorem is about errors in given coefficients, on $[0,1]$, and it compares bounds, not every single error. The advantage exists only if the Bernstein coefficients (the control points) are what you have. The method is slower: about $n^2/2$ interpolations against $n$ steps for Horner’s rule. No basis of non-negative functions on $[0,1]$ is better than Bernstein’s for every polynomial (Farouki); this is not proved here.
**Who and when.** De Casteljau joined Citroën in 1958 and described the triangular scheme, first for $t=\tfrac12$, in an internal report. Citroën deposited it with the patent office early in 1959: Müller says March, the editorial of 2025 says February. The deposit was a dated proof, not a patent. The firm showed the method in 1971 without naming its author. Boehm found the work in 1975 and named it in print in 1977 and 1981. At Citroën the control points were called *pôles*.
Bézier reached the same curves at Renault by the construction shown here and published it from 1966 on. Whether Bézier knew of the work at Citroën is disputed. The editorial says Bézier was unaware of it; Müller says Bézier knew of the approach in outline, from people who had changed firms, but not its exact theory. We read neither the report of 1959 nor Bézier’s papers.`,
      viz: cascadeViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Convex hull property of Bézier curves',
      deps: ['cg-7.3', 'cg-2.1'], see: ['cg-6.7'], tags: ['convex hull', 'bounding box', 'culling'],
      refs: ['Farouki, The Bernstein polynomial basis: a centennial retrospective (lecture slides), slides 17 and 24–25', 'PBRT 4e §6.7', 'de Boor, B(asic)-Spline Basics, p. 32 (hull and crossings for splines)'],
      links: { 'Farouki, slides': FAROUKI, PBRT, 'de Boor, basics': BASICS },
      statement: String.raw`For $0\le t\le1$ every point of a Bézier curve lies in the convex hull of its control points $P_0,\dots,P_n$.
The same holds for a **rational** Bézier curve
$$r(t)=\frac{\sum_iw_iP_i\,b_i(t)}{\sum_iw_i\,b_i(t)}$$
if all weights $w_i$ are at least 0 and the denominator is positive on $[0,1]$. It fails in general if a weight is negative, if $t$ leaves $[0,1]$, or if other blending functions with negative values are used.
**Use.** A region that misses the hull, or any box around the control points, misses the curve. The reverse is false: meeting the hull or the box proves nothing.`,
      idea: String.raw`The share of $P_i$ in the curve point is
$$s_i(t)=\frac{w_ib_i(t)}{\sum_jw_jb_j(t)}.$$
The shares always add up to 1: for equal weights this is the binomial formula for $\bigl((1-t)+t\bigr)^n$. On $[0,1]$ each $b_i(t)$ is at least 0, so with non-negative weights no share is negative. A sum of points with such shares is a **convex combination**, and the hull is the set of all of them (2.1). De Casteljau’s rule shows the same thing: for $0\le t\le1$ each interpolation stays on a segment between two points of the hull.
Only the *sign* of the shares enters. A negative share pushes away from its point, and then nothing holds the curve back. It need not leave, though: the condition is sufficient, not necessary.
The **exact box** of a curve comes from its end points and the places where $x'(t)=0$ or $y'(t)=0$. For a cubic these are two quadratic equations.`,
      caption: String.raw`**Try to leave the hull:** drag the points as you like. The curve stays in, and no share drops below zero. Then let $t$ run past 0 and 1, or take Catmull–Rom shares, whose curve runs from $P_1$ to $P_2$. Shares become negative and the curve can go outside, drawn in red.
**A negative weight:** at $w=\sqrt2/2$ the three points give a quarter of the unit circle. Change only the sign of $w$ and you get the rest of the circle, far outside the triangle. At $w=0$ the middle point has no share and the curve is a straight segment.
**Boxes for a quick no:** move the window. It is placed where the control-point box is met and the curve is not. Look for places where only the exact box says no, and for places where nothing does. The bars count over a grid of window positions how often each test must let the window through; the last bar is the truth.`,
      scope: String.raw`**The hull is a bound, not a fit.** The curve starts at $P_0$ and ends at $P_n$, and in general it does not reach the other control points. If $P_0$ and $P_n$ lie inside the hull of the others, it may not touch the border at all.
**The boxes.** The exact box lies in the box of the control points; the hull lies in both control-point boxes. The turned box, along the chord $P_0P_n$, is the idea PBRT uses before it tests a ray against a curve: for many curves it is much tighter, though not for all. The percentages depend on the points, on the window and on the frame; they come from 704 window centres in the picture.
**Catmull–Rom** here means one piece with uniform knots, drawn from four points.
**More than the hull.** A straight line crosses a Bézier curve no more often than it crosses the control polygon (de Boor gives this for splines). The control polygon therefore limits the wiggles too. A spline of degree $p$ has a stronger local form: each piece lies in the hull of only $p+1$ neighbouring control points (7.6).
In exact arithmetic the theorem has no exceptions. A computer rounds, so programs widen their boxes a little.`,
      viz: hullViz,
    },
    {
      num: '7.5', kind: 'Algorithm', name: 'Subdivision of Bézier curves',
      deps: ['cg-7.3'], see: ['cg-7.4'], tags: ['subdivision', 'control polygon', 'intersection'],
      credit: 'Nairn, Peters & Lutterkort, 1999 (sharp distance bound)',
      refs: ['Farouki, The Bernstein polynomial basis: a centennial retrospective (lecture slides), slides 18–19', 'Shi 2026, arXiv:2510.17300v2, Theorem 4 (quotes the bound of Nairn, Peters & Lutterkort 1999, which was not read)', 'PBRT 4e §6.7', 'de Boor, B(asic)-Spline Basics, pp. 24–25', 'Floater 2025, Knot insertion and binary subdivision of splines, pp. 1–2'],
      links: { 'Farouki, slides': FAROUKI, 'the bound, quoted by Shi': 'https://arxiv.org/pdf/2510.17300', PBRT, 'de Boor, basics': BASICS, 'Floater 2025': 'https://www.mn.uio.no/math/english/people/aca/michaelf/papers/spline_sub.pdf' },
      statement: String.raw`Run de Casteljau’s algorithm (7.3) at a parameter $\tau$ in $(0,1)$. The two outer edges of its triangle are the control points of the two parts of the curve:
$$P_0^0,P_0^1,\dots,P_0^n\ \text{ for }[0,\tau],$$
$$P_0^n,P_1^{n-1},\dots,P_n^0\ \text{ for }[\tau,1].$$
Let $\ell(t)$ run along the control polygon with $\ell(i/n)=P_i$, and let $M$ be the largest length of a second difference $P_{i-1}-2P_i+P_{i+1}$. For $n\ge2$ and $0\le t\le1$
$$\abs{r(t)-\ell(t)}\le N(n)\,M,$$
$$N(n)=\frac{\lfloor n/2\rfloor\,\lceil n/2\rceil}{2n}.$$
Each round of halving divides this *bound* by at least 4, so the polygons converge to the curve.`,
      idea: String.raw`**The two parts.** Along the left edge each step shortens the differences: first differences of the new points are $\tau$ times, second differences $\tau^2$ times an average of old ones. On the right the factor is $1-\tau$. So one round multiplies $M$ by at most
$$\max(\tau,1-\tau)^2,$$
and this is smallest, $\tfrac14$, for halves.
**The bound.** $r-\ell$ depends linearly on the second differences, because it is zero for evenly spaced points on a line. Take one second difference equal to 1 and the others 0. The polygon is then a convex function $f$ of $t$, and the curve is the average of $f$ over a binomial distribution with mean at $t$. By Jensen’s inequality it lies above $f$. So all these parts have one sign, and the worst case is that all second differences equal the same vector. Then $P_i=\tfrac12i^2\,c$, and at $t=i/n$
$$r-\ell=\frac{i\,(n-i)}{2n}\,c .$$
On each leg this difference is convex, so its largest value is at a vertex, and the middle vertex gives $N(n)$.
**Crossings.** If the boxes of two pieces do not meet, the pieces cannot cross (7.4). Halve the others and test again.`,
      caption: String.raw`**Cut again and again:** at one round the grey cascade gives the two new polygons, which meet at the cut. Add rounds. On the right the measured distance falls, and never exceeds the red bound. With halves the bound falls by 4 or more each time. The measured distance usually has a smaller ratio at first, which then comes close to 4. Move the cut away from the middle and the fall is slower.
**How far off is the polygon?** The ties join points with the same $t$. Drag the points or change the degree: the longest tie never exceeds the bound. Press the button and it reaches it; at degree 2 it always does.
**Where do two curves cross?** Add rounds of halving. Pieces whose boxes meet no box of the other curve are given up. The kept pairs close in on the crossings, while the dashed line shows how many pairs there would be without the test. Pull the curves apart until the box tests prove that they do not meet.`,
      scope: String.raw`**Four is for the bound.** For the points $(0,0),(1,3),(3,-1),(4,2)$ the largest distances are 1.8332, 0.5238, 0.1391, 0.0358: the ratios are 3.50, 3.76 and 3.89. The bound is divided by exactly 4 each time. For halves the ratio of the distances always tends to 4 as well, unless the polygon is already the curve: $r''$ is continuous, so on short pieces it is nearly constant, the case where the bound is reached. In early rounds the ratio can differ from 4.
**Which distance.** $N(n)M$ compares points of equal parameter, so it also limits the distance to the nearest point of the polygon, which is smaller. For $n=2,\dots,7$, $N=\tfrac14,\tfrac13,\tfrac12,\tfrac35,\tfrac34,\tfrac67$. We found the bound in a paper of 2026 that quotes Nairn, Peters and Lutterkort; the short proof given here is ours.
**Crossings.** Box tests can prove that curves do *not* meet. Kept pairs prove nothing. The green points come from Newton’s method, started in every pair left after eight rounds, and count only if the curves cross there at a clear angle. Where curves touch or run together, many pairs stay in every round. The page does not count such places as crossings. It reports the pairs left there after round 8, as far as they form groups apart from every crossing found.
**In use.** PBRT finds where a ray meets a cubic in this way: it halves, tests boxes, and at a depth fixed beforehand replaces each piece by a straight segment. It stores 7 points for two halves, because they share one. For uniform B-splines the matching method doubles every coefficient and then averages neighbours; Floater traces it to Lane and Riesenfeld (1980, not read), who proposed it for drawing. De Boor shows convergence for splines in general, with the square of the largest knot spacing.`,
      viz: divideViz,
    },
  ],
};
