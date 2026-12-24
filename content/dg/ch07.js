// Differential Geometry, chapter 7: lessons 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js.
import { sheetViz, flatViz, minimalViz, areaViz } from './ch07.viz.js';

const LAW = 'https://link.springer.com/content/pdf/10.1007/s00004-011-0087-z.pdf', MAS = 'https://www.jstage.jst.go.jp/article/tmj1949/14/1/14_1_73/_pdf', USH = 'https://cambridge.org/core/services/aop-cambridge-core/content/view/AD09884064CCEE1AFCBBC642481B3E0D/S0004972700021821a.pdf/parameterisation-of-developable-surfaces-by-asymptotic-lines.pdf';
const LAG = 'https://archive.org/download/oeuvresdelagrang01lagr/oeuvresdelagrang01lagr_djvu.txt', SCH = 'https://gdz.sub.uni-goettingen.de/download/pdf/PPN243919689_0013/LOG_0015.pdf', COL = 'https://arxiv.org/pdf/math/0511469', KAR = 'http://virtualmathmuseum.org/docs/MinimalSurfaces.pdf', SUR = 'https://arxiv.org/pdf/1409.1140', DEL = 'http://www.numdam.org/item/JMPA_1841_1_6__309_0.pdf', MWR = 'https://mathworld.wolfram.com/MinimalSurfaceofRevolution.html';
const CARMO = 'do Carmo §3-5 (syllabus guide; not read for this page)', PRESS = (n) => `Pressley Ch. ${n} (syllabus guide; not read for this page)`;

export default {
  collection: 'dg', chapter: 7, title: 'Ruled, minimal and constant-curvature surfaces',
  summary: String.raw`Which surfaces have the simplest curvature? If the Gaussian curvature $K$ is zero, small pieces unroll onto the plane without stretching, and every point of an open dense set has a neighbourhood that is part of a plane, a cylinder, a cone or the tangent lines of a curve. If the mean curvature $H$ is zero, the surface is called minimal: its area does not change to first order under a small push, although it need not be the least. Catenoid and helicoid, the surfaces of Enneper, Scherk and Costa, and soap films in a wire frame belong here; a holomorphic Gauss map gives a recipe for all of them locally, and over the whole plane the only minimal graphs are planes. Among surfaces of revolution, a constant $H$ other than zero gives the sphere, the cylinder and Delaunay’s other shapes, and a constant $K$ gives the sphere, the pseudosphere and their relatives. Throughout, $S=-dN$ and $H=(k_1+k_2)/2$.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Developable surfaces', deps: ['dg-4.9', 'dg-6.7'], see: ['dg-5.4', 'dg-6.12'], tags: ['developable surface', 'ruled surface', 'flat surface'],
      credit: 'L. Euler, 1772, and G. Monge, 1771 (published 1785), independently',
      refs: ['Lawrence 2011, pp. 704–707, with Cajori’s translation of Euler', 'L. Euler, De solidis quorum superficiem in planum explicare licet, E419, 1772 (not read; known from Lawrence)', 'G. Monge, memoirs published 1780 and 1785 (not read; known from Lawrence)', CARMO],
      links: { 'Lawrence, history of developable surfaces': LAW },
      statement: String.raw`A **developable surface** is a ruled surface
$$X(s,t)=\beta(s)+t\,\delta(s)$$
whose tangent plane is the same at all points of each line $s=$ const. Where $X$ is regular, three conditions are equivalent:

(a) the tangent plane does not turn along the lines;

(b) $\det(\beta',\delta,\delta')=0$ for every $s$;

(c) $K=0$.

They follow from
$$K=-\frac{\det(\beta',\delta,\delta')^2}{\left|(\beta'+t\delta')\times\delta\right|^4}.$$
So a ruled surface never has $K>0$, and straight lines alone do not make it flat.

Cylinders, cones without the vertex, and the tangent lines of a space curve (off the curve) are developable. Small pieces of them unroll onto the plane with all lengths kept.`,
      idea: String.raw`**Where the formula comes from.** Along a line, $X_{tt}=0$, so $g=N\cdot X_{tt}=0$ and $K=-f^2/(EG-F^2)$. Here $X_{st}=\delta'$ and $N$ is $X_s\times X_t=(\beta'+t\delta')\times\delta$ divided by its length. Hence $f=\pm\det(\beta',\delta,\delta')/|X_s\times X_t|$, and $EG-F^2=|X_s\times X_t|^2$.

**Why the determinant is a twist.** The normal at place $t$ points along $\beta'\times\delta+t\,\delta'\times\delta$. It keeps its direction exactly when these two vectors are parallel, that is, when $\beta',\delta,\delta'$ lie in one plane. Then neighbouring lines are, to first order, in one plane too.

**Euler’s remark.** In 1772 Euler saw that straight lines are necessary but “this condition alone does not exhaust the requirements of our problem”: any two proximate lines must also lie in the same plane “and therefore meet unless they are parallel”.

**Unrolling.** In the first mode the sheet and its bent form have the same $E,F,G$. For the tangent lines of a curve, take $\beta$ by arc length and $\delta=\beta'$. Then $E=1+t^2\kappa^2$, $F=G=1$: the torsion does not appear. Reduce the torsion to zero with $\kappa$ fixed, and the curve becomes a plane curve and its tangent lines fill a flat sheet. That $K\ne0$ forbids an unrolling follows from Gauss’s theorem that $K$ depends on lengths alone; it is not proved here.`,
      caption: String.raw`**Bend a flat sheet:** move “bend” from 0 to 100. The orange pencil line is straight on the sheet and curved in space, but its length stays the same; only the gap between its ends shrinks. The gold line stays straight in space. Its own curvature is 0, so $K$, the product of the two principal curvatures, is 0 however strongly the sheet bends the other way. At 100 the cylinder and the cone close.

**Lean the lines:** a band of straight lines stands on a circle. Blue parts of the piece can keep their lengths, red parts are stretched or squeezed in the flat picture. Lean them outwards only (sideways 0): the band is a cone, the teal arrows stay parallel, and the piece presses flat with no strain. Lean them sideways: the arrows fan out, $K$ becomes negative, and even the best flattening has wrong lengths (red). At 45° sideways and 0° outwards the band is the hyperboloid $x^2+y^2-z^2=1$, with determinant $-1$ and, in the middle of the gold line, $K=-1$. Then reduce the size of the piece: a small piece is nearly flat, but not flat. On a **helix**, 0° gives the tangent lines (developable) and 90° the principal normals (a helicoid).`,
      scope: String.raw`Surfaces are smooth. For less smooth ones the word “ruled” can fail: Lebesgue described surfaces that keep the length of every curve of finite length of the plane and contain no straight pieces. Crumpled paper has creases and is not covered here.

Unrolling is a local statement. A closed cylinder must be cut first, and a cone needs its vertex removed. Some books define “developable” by the unrolling instead of the lines.

The determinant on screen belongs to these formulas, with $a$ and $b$ the tangents of the angles sideways and outwards. For the circle:
$$\begin{aligned}\beta&=(\cos s,\sin s,0),\\ \delta&=(b\cos s-a\sin s,\\ &\qquad b\sin s+a\cos s,\;1).\end{aligned}$$
For the helix $\beta=(\cos s,\sin s,s/2)$, and $\delta$ is a unit vector turned from the tangent to the principal normal. Another $\delta$ along the same lines, or another speed of $\beta$, changes the determinant but not whether it is 0, and not $K$.

**The flattening is a computation, not a theorem.** “Best” means the best that a search found; a better map may exist. The program looks for the flat map (a polynomial of degree 8 × 6) with the smallest mean square strain, where strain is the relative error of the two principal stretches. A finer polynomial (12 × 9) changed the mean values we tested by less than 4% of themselves; the worst-place value depends more on the corners. The piece shown is 2.1 long and 1.4 high in the parameters $s$ and $t$ for the circle, 2.1 by 0.8 for the helix, at size 100%.

Euler and Monge were not read directly; their parts are taken from Lawrence, who says that Monge read Euler only after writing the first paper.`,
      viz: sheetViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Flat surfaces are planes, cylinders, cones or tangent developables', deps: ['dg-7.1'], see: ['dg-6.9', 'dg-6.5', 'dg-4.9'], tags: ['flat surface', 'asymptotic line', 'planar point'],
      credit: 'Classical for the two pure cases; mixed case: A. V. Pogorelov, 1956, and P. Hartman & L. Nirenberg, 1959 (priority disputed)',
      refs: ['Massey 1962, pp. 73–75', 'Ushakov 1996, pp. 411–419', 'P. Hartman & L. Nirenberg, Amer. J. Math. 81 (1959) 901–920 (not read; known from Massey and Ushakov)', 'A. V. Pogorelov, 1956 (not read; known from Massey and Ushakov)', CARMO, PRESS(8)],
      links: { 'Massey 1962': MAS, 'Ushakov 1996': USH },
      statement: String.raw`The title is the short form of a **local** statement. Let $S$ be a smooth surface with $K=0$ everywhere. Call a point **planar** if both principal curvatures are 0 there.

(a) Through each point that is not planar passes exactly one line of zero normal curvature. It is a straight segment, the tangent plane is constant along it, and it never runs into a planar point: it goes on to the boundary of $S$ or without end.

(b) $S$ has an open and dense set of points, each with a neighbourhood that is a piece of a plane, a cylinder, a cone or the tangent lines of a curve.

It is **not** true that the whole surface is of one type, nor that every point has such a neighbourhood.`,
      idea: String.raw`**Straight lines.** At a point that is not planar, one principal curvature is 0 and the other is $k=2H\ne0$. Follow the zero direction. The normal $N$ does not change along it, and the Codazzi equations (the compatibility conditions of the second derivatives) make the path straight.

**The law of 1/H.** Near such a point write $X=\beta(s)+t\,\delta(s)$ with $|\delta|=1$ and $\beta$ of unit speed, square to the lines. The tangent plane is constant along each line, so $\delta'=c(s)\,\beta'$ and $X_s=(1+ct)\,\beta'$. This gives
$$\frac1{H(s,t)}=\frac{1+c(s)\,t}{H(s,0)}.$$
Along a line, $1/H$ is a linear function of length. Therefore $H$ cannot fall to 0 at a finite distance, which is why a line never runs into the planar points.

**The types.** If $c=0$ for an interval of $s$, the lines are parallel: a cylinder. If $c\ne0$, then $1/H$ would reach 0 at $F=\beta-\delta/c$, and
$$F'=\frac{c'}{c^2}\,\delta.$$
If $c'=0$ on an interval, $F$ stands still: a cone. If $c'\ne0$, $F$ runs along the line itself, so the lines are the tangents of the curve $F$.

**Why only “dense”.** At a value of $s$ where $c$ or $c'$ is 0 but not on a whole interval, the type may change. Such values contain no interval. The edge of the set of planar points contains no open piece of $S$ either, and inside that set the surface is plane.`,
      caption: String.raw`**Three types:** the program does not use the names of the sheets. It takes the second derivatives, follows the direction of zero normal curvature step by step, and looks at $1/H$ along three neighbouring lines. Sheet A: $1/H$ is constant on each line. Sheet B: all the extended lines reach 0 at one red point. Sheet C: the red points lie on a curve, a circle when seen from above, that the lines touch. The third plot matters because the place where $1/H$ would reach 0 decides the type: nowhere, one point for all lines, or a moving point. Drag the gold point or use the sliders. Then move “spoil the flatness” away from 0, which adds a shallow bowl or dome. Now $K\neq0$: the lines of zero normal curvature bend, or do not exist.

**Where the list fails:** on the **triangle with three flaps** put the point on a flap, then in the grey part. Three cylinders with different directions and a piece of plane make one smooth flat surface. The third plot follows $H$ along the teal cut: it is 0 in the plane part and leaves 0 so gently that all derivatives fit. No line enters the grey triangle. For **two cones joined**, the lines aim at a vertex in front on the right and at one behind on the left. Set “left to right” to 0: on the seam all second derivatives vanish, $H$ is 0, and the test has no answer.`,
      scope: String.raw`“Smooth” means derivatives of all orders here; Massey’s proof of part (a) assumes four continuous derivatives. Part (b) is our deduction from the straight lines; Ushakov (p. 413) states only the split into flat and ruled parts. Massey found that the textbooks of the time passed over surfaces with both planar and other points.

The two joined cones follow an example that Ushakov attributes to Klingenberg; the formula drawn here is our own: $f=Y\,h(X/Y)$ with $h''(q)=e^{-0.3/q}$, multiplied by 0.8, with $X=|x|$ and $Y=1+y$ on the right, $1-y$ on the left. The flaps use the same $h$. Closer than about 0.0004 to a seam the computer’s smallest number is reached and a point is reported as planar though it is not.

Sheet C is made of tangent lines of the helix $(0.5\cos\varphi,\,0.5\sin\varphi,\,0.225\,\varphi)$, moved to the centre $(0.35,1.55)$.

The types on screen are read from numbers at three lines and are examples, not proofs. The formula of each sheet was also checked by hand to have $K=0$.

**A complete** flat surface in space is a cylinder over a plane curve. That is another theorem. Massey wrote that Pogorelov had not published a proof; Ushakov holds that it was already in Pogorelov’s book of 1956 and that Hartman and Nirenberg rediscovered the results.`,
      viz: flatViz,
    },
    {
      num: '7.3', kind: 'Definition', name: 'Minimal surfaces', deps: ['dg-6.7'], see: ['dg-6.6', 'dg-6.14', 'dg-5.5', 'arch-6.4'], tags: ['minimal surface', 'mean curvature', 'principal curvature'],
      credit: 'J.-L. Lagrange, 1762 (the problem and its equation); J. B. Meusnier, 1776 (the curvature form)',
      refs: ['Lagrange, Œuvres 1, pp. 353–356', 'Scherk 1835, p. 185', 'Colding & Minicozzi, survey, pp. 2–3', 'Karcher, About Minimal Surfaces, p. 1', 'arXiv:1409.1140, a survey of geometry up to 1870 (for Meusnier’s dates only)', 'Delaunay 1841 (for the convention of H)', 'J. B. Meusnier’s memoir (not seen; known from these sources)', CARMO, PRESS(12)],
      links: { 'Lagrange, collected works 1': LAG, 'Scherk 1835': SCH, 'Colding and Minicozzi': COL, Karcher: KAR, 'Survey of geometry up to 1870': SUR, 'Delaunay 1841': DEL },
      statement: String.raw`A regular surface is **minimal** if its mean curvature is zero at every point:
$$H=\frac{k_1+k_2}{2}=0.$$
Equivalently, at each point the principal curvatures are equal in size and opposite in sign, $k_2=-k_1$. Hence $K=-k_1^2\le0$: a minimal surface is nowhere bowl-shaped.

For a graph $z=f(x,y)$ the condition is
$$\begin{aligned}(1+f_y^2)f_{xx}-2f_xf_y f_{xy}&\\{}+(1+f_x^2)f_{yy}&=0.\end{aligned}$$

Changing the side of the normal $N$ changes the sign of $H$, so $H=0$ does not depend on the choice of $N$. “Minimal” is a name with a history: it does **not** mean that the area is the least.`,
      idea: String.raw`**H as an average.** Cut the surface at a point by a plane that contains the normal, and turn the plane by an angle $\varphi$ from the $k_1$ direction. The cut has normal curvature $k_1\cos^2\varphi+k_2\sin^2\varphi$ (6.6). Add the value for the direction square to it: the sum is always $k_1+k_2=2H$. So on a minimal surface any two crossing cuts at right angles bend equally and to opposite sides, not only the principal ones.

**The catenoid.** For a surface of revolution with radius $r(z)$ and $N$ pointing away from the axis,
$$\begin{aligned}k_{\text{circle}}&=-\frac{1}{r\sqrt{1+r'^2}},\\ k_{\text{profile}}&=\frac{r''}{(1+r'^2)^{3/2}}.\end{aligned}$$
They cancel when $r\,r''=1+r'^2$, and $r=\cosh z$ solves this. Stretch it to $r=\cosh(z/\lambda)$ and the balance is lost unless $\lambda=1$.

**The helicoid.** The rotation by 180° about any of its straight lines carries the helicoid to itself but turns the normal over. So $H=-H$, that is $H=0$, along every line, and the lines fill the surface. This works for every pitch.

**History.** Lagrange treated the surface of least area with a given edge as an example of a new method and named only the plane as a solution. Scherk credits Meusnier with the statement about the two radii and with the helicoid and the rotated catenary as solutions.`,
      caption: String.raw`**Map of H:** grey is $H=0$, blue negative, red positive. In the plot beside it every point of the surface stands at its pair $(k_1,k_2)$. The opening surface is a catenoid pressed down to 0.60 of its height, and its neck is red. Raise the stretch to 1.00: the colour drains away and all points reach the green line $k_1+k_2=0$. All grey is the point: that is a minimal surface. Go on, and blue appears. Back at 1.00, go through the menu: the first four surfaces are minimal, the sphere and the torus are not. Now stretch each. Enneper’s and Scherk’s surfaces lose $H=0$ at once, like the catenoid; the helicoid keeps it. Put the normal on the other side: blue and red change places, grey stays.

**Two crossing cuts:** the orange and the teal arc bend as the surface does in two directions at right angles. Turn them. Each curvature changes, but half their sum stays on the green line. Compare the catenoid at stretch 1.00, where that line lies at 0, with the sphere. The marks at the gold point are drawn through the surface, so that they stay visible when it is on the far side.`,
      scope: String.raw`**Convention of the chapter:** $S=-dN$ and $H=(k_1+k_2)/2$, as in 6.7 and in Delaunay’s paper of 1841. Colding and Minicozzi use the sum $k_1+k_2$ and the opposite sign for the $k$’s. A non-zero $H$ can be compared only after both choices are known: with $N$ outwards, as in this lesson, a sphere of radius $R$ has $H=-1/R$. In 7.12 $N$ points towards the axis, and the same sphere has $H=+1/R$.

$H$ is computed from the drawn formulas by differences, so “0” means below 0.000001 at the places tested. That the four surfaces are exactly minimal is a calculation, not a result of the map. The pieces shown are bounded parts: for Scherk’s surface $z=\log(\cos y/\cos x)$ the square $|x|,|y|\le1.3$, for Enneper’s the unit disc of parameters.

**Dates disagree.** Lagrange’s memoir appeared in 1762 (Karcher gives 1760). For Meusnier we follow the survey arXiv:1409.1140 with 1776. Karcher writes “by 1765”, but according to the same survey Meusnier was born in 1754. We have not seen Meusnier’s own text. According to Colding and Minicozzi, Euler had already studied the catenoid in 1744, but compared it only with surfaces of a restricted class.`,
      viz: minimalViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Minimal surfaces are critical points of area', deps: ['dg-7.3', 'dg-5.3'], see: ['mech-5.9', 'dg-6.14', 'arch-6.4'], tags: ['first variation', 'second variation', 'stability'],
      credit: 'J.-L. Lagrange, 1762, for graphs',
      refs: ['Colding & Minicozzi, survey, §1, pp. 2–3', 'Lagrange, Œuvres 1, pp. 353–356', 'MathWorld, Minimal Surface of Revolution', CARMO],
      links: { 'Colding and Minicozzi': COL, 'Lagrange, collected works 1': LAG, 'MathWorld, surface of revolution': MWR },
      statement: String.raw`Let $S$ be a compact piece of a regular surface with unit normal $N$, and let $\varphi$ be a smooth function on $S$ that is 0 on the edge. Push each point $p$ to $p+t\varphi(p)N(p)$, and let $A(t)$ be the area. Then
$$A'(0)=-2\int_S H\varphi\,dA.$$
So $A'(0)=0$ for **every** such $\varphi$ exactly when $H=0$ on $S$.

If $H=0$, the second change is
$$A''(0)=\int_S(|\nabla\varphi|^2+2K\varphi^2)\,dA,$$
where $2K=-(k_1^2+k_2^2)\le0$. The surface is called **stable** if this is never negative. One $\varphi$ with $A''(0)<0$ shows that the area is not even a local minimum. One $\varphi$ with $A''(0)>0$ does not show stability.`,
      idea: String.raw`**First change.** Along a principal direction with curvature $k$, pushing by $t\varphi$ multiplies lengths by $1-tk\varphi$. A small patch therefore changes its area by the factor $(1-tk_1\varphi)(1-tk_2\varphi)\approx1-2tH\varphi$; the slope of $\varphi$ enters only with $t^2$. Integrate. If $H\neq0$ at a point inside, choose $\varphi$ as a bump there with the sign of $H$: the first change is not 0.

**Second change.** The exact factor is
$$1-2tH\varphi+t^2\!\left(\tfrac12|\nabla\varphi|^2+K\varphi^2\right)+\dots$$
With $H=0$, a push *costs* area by its slopes and *saves* area where the surface is a saddle ($K<0$).

**Rings.** Take the catenoid $r=\cosh z$ between the rings $z=\pm h$. Scaling it about the centre gives further catenoids. This scaling moves points along $N$ in proportion to $1-z\tanh z$, which is positive up to $|z|=1.19968$ and 0 there. A classical argument (not given here) turns this into a test: with $h$ below 1.19968 every push costs area; above it some push saves area. The best possible ratio of saving to cost passes 1 at the same $h$.

**Least is another question.** Two flat discs in the rings have area $2\pi\cosh^2h$, the film $2\pi(h+\sinh h\cosh h)$. The discs win from $h=0.6392$ on. Between 0.6392 and 1.19968 the film is stable and critical, yet it is not the least.`,
      caption: String.raw`**Press a bump:** choose the place, width and waves of your bump, and push with $t$. The colours show where area is gained or lost. On the catenoid the blue curve is level at $t=0$ for every bump. On the cylinder, the cone and the sphere belt it crosses with the slope that the orange line predicts from $H$ alone. Waves round the axis change how fast it leaves 0, not its level start. The gap between the blue curve and the dashed one is of third order in $t$, not an error.

**Film between rings:** the plot of cost over saving has the line 1 as its border. At the start $A''(0)>0$, so a small push of your kind costs area. But the green best push is already below 1: this film is unstable, and your push does not show it. Set “flat-topped to peaked” to 0 and your push finds the saving. Bring the rings closer than 1.20: now every push lies above 1.

**Film or two discs:** the same film beside the two flat discs in its rings. Bring the rings together. The film becomes stable below 1.20, but it is larger than the discs until half the distance falls below 0.64.`,
      scope: String.raw`$N$ satisfies $S=-dN$ and $H=(k_1+k_2)/2$. Reversing $N$ changes the sign of $H$ and also the meaning of the push, so the law is unchanged. Colding and Minicozzi take the sum $k_1+k_2$ with the opposite sign, so their formula has no factor $-2$. We derived the form above and tested it numerically; we did not find it in this exact form in an open source.

Because $\varphi=0$ on the edge, only surfaces with the same edge are compared. A push that also moves the edge within the surface adds a term along the edge.

The bumps drawn are $\varphi=(1-s^2)^3$, $s$ the distance from the centre of the bump in half-widths, measured in $z$, with waves $(1+0.7\cos q\theta)/1.7$ round the axis. For the film, $\varphi=(\cos\frac{\pi z}{2h}+c\cos\frac{3\pi z}{2h})\cos q\theta$. Areas are integrals over the pushed surface, not sums over the drawn mesh. Lengths are in units of the catenoid’s neck radius; the picture of the film is rescaled so that the rings keep their size.

Real soap films and the measured collapse of the film between rings are the subject of 7.5 and 7.10. That two discs have less area does not mean that a film jumps to them.`,
      viz: areaViz,
    },
  ],
};
