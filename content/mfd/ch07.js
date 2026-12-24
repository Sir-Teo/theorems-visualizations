// Smooth manifolds, chapter 7: de Rham cohomology (7.1–7.4; the other lessons in ch07-b.js and ch07-c.js). Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { classesViz, raysViz, angleViz, homotopyViz } from './ch07.viz.js';

const MEIN = 'https://www.math.toronto.edu/mein/teaching/LectureNotes/Man.pdf', SJAM = 'https://pi.math.cornell.edu/~sjamaar/manifolds/manifold.pdf', LEE = 'Lee SM Ch. 17 (syllabus guide; not read for this page)';

export default {
  collection: 'mfd', chapter: 7,
  title: 'De Rham cohomology',
  summary: String.raw`A form is closed if its derivative is zero, and exact if it is itself a derivative. Every exact form is closed. The closed forms that are not exact are what this chapter counts. On a star-shaped region there are none in positive degree. On the plane without a point the angle form is one, and its integral round a loop counts turns. De Rham cohomology sorts closed forms into classes that differ by exact forms. The classes do not change under homotopy, and the Mayer–Vietoris sequence computes them from overlapping pieces, for spheres, tori and products. On a connected, closed, oriented manifold the top degree has just one dimension, measured by the integral. That defines the degree of a map as a whole number, and with it Gauss’s linking integral for two curves in space. De Rham’s theorem closes the circle: integrals over cycles identify these classes with the real cohomology that topology builds without any calculus.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'De Rham cohomology groups',
      deps: ['mfd-6.9', 'pma-10.34'], see: ['mfd-6.4', 'mfd-6.17', 'mfd-6.19'], tags: ['cohomology', 'closed form', 'period'],
      refs: [LEE, 'Sjamaar, Manifolds and Differential Forms, §10.1, pp.130–131', 'G. de Rham, thesis, Paris 1931, §22, p.62', 'H. Poincaré, Analysis Situs, §7, pp.33–34, in J. Stillwell’s translation'],
      links: { 'Sjamaar’s notes': SJAM, 'de Rham’s thesis': 'https://www.numdam.org/item/THESE_1931__129__1_0.pdf', 'Poincaré, Papers on Topology': 'https://www.maths.ed.ac.uk/~v1ranick/papers/poincare2009.pdf' },
      statement: String.raw`A $p$-form $\omega$ on a smooth manifold $M$ is **closed** if $d\omega=0$ and **exact** if $\omega=d\eta$ for some $(p-1)$-form $\eta$. Since $d\circ d=0$, exact forms are closed. The **de Rham cohomology group** is the quotient of real vector spaces
$$H^p(M)=\frac{\{\text{closed }p\text{-forms}\}}{\{\text{exact }p\text{-forms}\}}.$$
Two closed forms are in the same class if they differ by an exact form. The **period** of a closed form over a closed oriented $p$-dimensional surface $Z$ in $M$ is $\int_Z\omega$. It depends only on the class.
For the plane without two points $P_1,P_2$ the two periods round the points decide everything:
$$[\omega]\longmapsto\frac1{2\pi}\Bigl(\oint_{P_1}\!\omega,\ \oint_{P_2}\!\omega\Bigr)$$
is an isomorphism $H^1\cong\R^2$.`,
      idea: String.raw`**Why exact forms have no periods.** By Stokes’s theorem (6.17) $\int_Zd\eta=\int_{\partial Z}\eta=0$, because $Z$ has no boundary. The same theorem lets the loop move: if two loops together bound a piece of $M$, a closed form has the same integral over both. That is why the radius of a circle does not matter until it reaches a hole.

**Every pair occurs.** Let $A_i$ be the angle form about $P_i$. Then $aA_1+bA_2$ is closed and has periods $2\pi a$ and $2\pi b$.

**Equal periods mean the same class.** Let the closed form $\omega$ have both periods 0. Turn the plane so that the holes do not lie one above the other, and cut it along the vertical rays going up from them. From a base point below both holes go first sideways, then straight up or down, and let $f$ be the integral of $\omega$ along this path. No path meets a cut. Green’s theorem on rectangles gives $df=\omega$ off the cuts. Across a cut $f$ jumps by the period round that hole, which is 0. So $f$ is smooth on the whole domain, and $\omega=df$.

**In degree 0** nothing is exact, and a closed function is constant on each connected piece. So $\dim H^0(M)$ is the number of pieces.`,
      caption: String.raw`**A form and its periods:** the holes have weights $a=2$ and $b=-3$. Raise the radius: the integral stays at 2 until the circle reaches the second hole, then drops to −1. Move the exact part $c$: the arrows and the colours of the circle change, the steps do not. Drag the gold centre, or press “next centre”. Then set $e$ above 0: the form is no longer closed, the steps become curves, and there is no class. **Sort nine forms:** each card is a form on the same domain. Pick two cards. A walk goes once round $P_1$ and home, then once round $P_2$ and home. If both curves meet after each lap, the forms are in one class. Predict first, then measure all nine. One card is not closed: change the radius of the laps and watch its curve.`,
      scope: String.raw`The proof above is for 1-forms on the plane with holes. For 1-forms on any connected manifold the same follows from mfd-6.4: a form is exact exactly when its integral round every closed path is 0. In higher degrees, that zero periods over all cycles imply exactness is de Rham’s theorem, lesson 7.12, and is not obvious.
Periods need a closed form and a closed surface. For a form that is not closed the integral depends on the loop itself. The second view says “not exact” because a period differs from 0, which is a proof.
**Words.** De Rham wrote “homologue à zéro” where we say exact, and stated in 1931 that such a form has integral 0 over every closed field of integration. Poincaré had already used “periods” for integrals over closed manifolds, and tied their greatest number to the Betti number (Poincaré’s $P_m-1$ is the modern $b_m$), without a proof.
All forms are our own examples. The integrals are computed numerically along the drawn loops.`,
      viz: classesViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Poincaré lemma',
      deps: ['mfd-7.1', 'pma-10.39'], see: ['vcalc-5.6', 'pma-10.33'], tags: ['Poincaré lemma', 'star-shaped set', 'vector potential'], credit: 'named after Poincaré; some authors credit Volterra',
      refs: [LEE, 'Meinrenken, §4.10, Theorem 4.25 and Corollary 4.26, pp.36–37 (stated for a ball)', 'Sjamaar, §10.1, Theorems 10.15, 10.17 and 10.21, pp.131–134', 'É. Cartan, Leçons sur les invariants intégraux, 1922, §76, pp.71–73', 'A. Lesfari, arXiv:1905.13347, pp.1–2', 'N. Mazzari, blog post of 2016 on H. Samelson’s article of 2001', 'Volterra 1889 and Samelson 2001 (not read; known from the two entries before)'],
      links: { 'Meinrenken’s notes': MEIN, 'Sjamaar’s notes': SJAM, 'Cartan 1922 (scanned text)': 'https://archive.org/download/leonssurlesinv00cartuoft/leonssurlesinv00cartuoft_djvu.txt', 'Lesfari on the name': 'https://arxiv.org/pdf/1905.13347', 'Mazzari on Volterra': 'https://nimath.github.io/blog/volterra' },
      statement: String.raw`An open set $U\subset\R^n$ is **star-shaped about** $c$ if it contains the segment from $c$ to each of its points. On such a set **every closed $p$-form with $p\ge1$ is exact**. So $H^p(U)=0$ for $p\ge1$.
A form $\eta$ with $d\eta=\omega$ is found by integrating along the rays from $c$. With $c=0$, for a 1-form $\omega=\sum f_i\,dx_i$,
$$g(x)=\sum_ix_i\int_0^1f_i(tx)\,dt,$$
and for a 2-form in space, written as a field $B$ with $\operatorname{div}B=0$,
$$\begin{aligned}A(x)&=\int_0^1t\,B(tx)\times x\,dt,\\\operatorname{curl}A&=B.\end{aligned}$$
The same conclusion holds on every contractible manifold, one that can be shrunk smoothly to a point within itself.`,
      idea: String.raw`**The operator.** Let $h\omega$ be the integral of $\omega$ along the rays:
$$\begin{aligned}(h\omega)_x&(v_2,\dots,v_p)\\&=\int_0^1t^{p-1}\omega_{tx}(x,v_2,\dots,v_p)\,dt.\end{aligned}$$
For $p\ge1$ it satisfies
$$d(h\omega)+h(d\omega)=\omega.$$
If $\omega$ is closed, the second term is 0 and $\eta=h\omega$ works. This is a case of the homotopy formula of 7.4: the homotopy $(t,x)\mapsto tx$ joins the identity to a constant map.

**In the plane** it says: compare $g$ at two near points. Their rays and the short step between them bound a thin triangle. A closed form has integral 0 round it, provided the triangle lies in the domain. So the difference of $g$ is the integral over the step.

**A hole.** If a point is missing, the rays from any centre cannot pass it. The construction stops, but the conclusion may survive. The form $d(1/r^2)$ is exact on the plane without 0, whatever the rays do. The angle form is not, because its period is $2\pi$. The hole matters only for forms that feel it.`,
      caption: String.raw`**Rays in the plane:** on the slit plane with centre (1, 0) the integral of the angle form is the angle itself, up to ±π at the slit. Press “next centre”: a grey part appears that no ray reaches. Now take the plane without a point. The two sides of the orange line differ by $2\pi$. Choose $d(1/r^2)$: the jump is gone, though the point is still missing. On the horseshoe no centre sees everything; bend the rays, and all of it is reached. The form $x\,dy$ is not closed: there $\nabla g\ne\omega$. **Rays in space:** the blue arrows are the field $A$ built from $B$. Widen the cap. By Stokes the flux of $B$ must equal the circulation of $A$. For the point source it does, almost to the end. At 180° the rim is gone, but the flux is $4\pi$: no field $A$ exists on all of space without the source.`,
      scope: String.raw`**Degree 0** is excluded: a constant is closed and not exact. **Star-shaped and contractible are sufficient, not necessary.** The space $\R^3$ without a point is not contractible, yet every closed 1-form on it is exact, because each loop can be shrunk there. Its closed 2-form of the point source is not exact. In general, on $\R^n$ without a point, $n\ge2$, closed forms of all degrees except 0 and $n-1$ are exact. Sjamaar’s notes print this without proof and leave degree 1 open in the wording, but what they say on p. 131 settles it for $n\ge3$.
The rays need a centre that sees everything; the lemma for convex sets is pma-10.39.
**The name is disputed.** Lesfari argues that this is really Volterra’s theorem and leaves the question to historians. A blog summary by Mazzari of an article by Samelson says that Volterra had both directions on star-shaped domains, about a decade before Poincaré. We read neither Volterra nor Samelson. Cartan’s book of 1922 states the converse of $d\circ d=0$ with no condition on the domain; the proof there integrates one variable after another from fixed values, which works on a box.
Plane integrals along rays are exact formulas; those in space are computed numerically.`,
      viz: raysViz,
    },
    {
      num: '7.3', kind: 'Proposition', name: 'The angle form on the punctured plane',
      deps: ['mfd-7.1', 'mfd-6.4', 'mfd-7.2'], see: ['vcalc-5.7', 'rca-10.10'], tags: ['winding number', 'angle form', 'tides'],
      refs: [LEE, 'Sjamaar, §4.3, Corollary 4.14 (p.57) and formula (4.13) (p.58); Example 10.13, p.130', 'Toitū Te Whenua Land Information New Zealand, NZ Tide Constituents 2025, and its page on tides'],
      links: { 'Sjamaar’s notes': SJAM, 'tide constants (LINZ)': 'https://www.linz.govt.nz/products-services/data/types-linz-data/sea-level-data/tide-constituents', 'tides around New Zealand (LINZ)': 'https://www.linz.govt.nz/guidance/marine-information/tides/tides-around-new-zealand', 'licence of the tide data': 'https://www.linz.govt.nz/copyright' },
      statement: String.raw`On the plane without the origin the **angle form** is
$$d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}.$$
It is closed. For every piecewise smooth closed curve $\gamma$ that avoids 0,
$$\int_\gamma d\theta=2\pi\,w(\gamma),$$
where the **winding number** $w(\gamma)$ is a whole number: the turns of $\gamma$ about 0, anticlockwise ones counted positive. It can be 0, even for a curve that runs round the origin and back. For the unit circle it is 1. So $d\theta$ is not exact, in spite of its name: no smooth angle function exists on the whole punctured plane.
Every closed 1-form there is $c\,d\theta+df$ for one number $c$ and some function $f$. Hence $H^1(\R^2\setminus0)\cong\R$, spanned by the class of $d\theta$.`,
      idea: String.raw`**A whole number.** Cut $\gamma$ into short pieces. On each piece a smooth angle exists, and $\int d\theta$ is its change. Add up: the total is an angle at the end minus one at the start, for the same point. Two angles of one point differ by whole turns.

**Not exact.** An exact form has integral 0 round every closed curve (mfd-6.4). One curve with integral $2\pi$ is enough to exclude it. A curve with integral 0 proves nothing.

**Nothing else.** Let $\omega$ be closed with period $2\pi c$ round the unit circle, and put $\beta=\omega-c\,d\theta$. On the plane slit along the negative axis the Poincaré lemma (7.2) gives $\beta=df$. The values of $f$ on the two sides of the slit differ by a constant, since $\beta$ is smooth across it. This constant is the period of $\beta$, which is 0. So $f$ extends over the slit.

**A tide as a loop.** The main lunar tide M2 has a period of 12.42 hours. Its phase lag at a place says how late high water comes there, as an angle. Along a ring of gauges round an island the lags are an angle on a loop, and must add up to whole turns.`,
      caption: String.raw`**Draw a loop:** the first loop runs once round each of two overlapping circles, in opposite directions. The hole lies inside both, and the integral is 0. Move the hole to the next place: +1. Try the other loops, or draw one with a finger or the mouse; it is closed for you. **Two holes:** the word $a\,b\,a^{-1}b^{-1}$ goes round each hole once forwards and once backwards. Both integrals are 0, and the count returns to its start, yet nothing cancels. Compare $a\,b\,b^{-1}a^{-1}$. **The tide:** blue gauges stand above mean level, red ones below. Move the hour: high water travels anticlockwise. The lags add up to one full turn. Use fewer gauges: the answer lasts surprisingly long. For both islands only one choice on offer fails: every 5th gauge, starting with number 5. There one step of 152.7° is taken the wrong way. Several other choices come out right although a step is almost 180°.`,
      scope: String.raw`With one hole, winding number 0 also means that the loop can be shrunk to a point. With two holes it does not, as the second view shows; periods of 1-forms see only how often each hole is circled. That a simple closed curve round 0 has $w=\pm1$ is true, but not proved here.
**The tide.** Measured: the M2 constants, from records that span about 3 to 22 years. Assumed: between neighbouring gauges the phase moves the shorter way round. With all 19 gauges the largest step is 67.6°, and the assumption is safe unless the true phase swings by more than half a turn between two of them. We chose gauges on or near the open coast and left out those deep in harbours and rivers; Moturiki, Whitianga, Opua and Freshwater Basin still lie in bays or a fiord. One harbour gauge that we left out, Ben Gunn between Whangaroa and Opononi, would keep the sum at 360° and lower the largest step to 55.6°. The rings of the single islands use Mana and one step of 142° through Cook Strait: weak evidence. LINZ says the tidal bulge takes about 13 hours for the round trip; one turn of the phase is exactly one M2 period. The winding number does not locate a point without tide on land.
This work is based on/includes Toitū Te Whenua Land Information New Zealand data which are licensed by Toitū Te Whenua Land Information New Zealand for re-use under the Creative Commons Attribution 4.0 International licence. The rings use 20 of its 56 stations. We corrected one misprinted latitude (Nelson). Coastline: Natural Earth.`,
      viz: angleViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Homotopy invariance of de Rham cohomology',
      deps: ['mfd-7.1', 'top-8.11'], see: ['mfd-3.10', 'mfd-7.2', 'mfd-7.3'], tags: ['homotopy', 'homotopy operator', 'pullback'],
      refs: [LEE, 'Meinrenken, §4.10, Theorem 4.25, p.36', 'Sjamaar, §10.1, pp.128–131'],
      links: { 'Meinrenken’s notes': MEIN, 'Sjamaar’s notes': SJAM },
      statement: String.raw`Let $F:[0,1]\times N\to M$ be smooth, a **smooth homotopy** from $F_0$ to $F_1$. For a form $\omega$ on $M$ let
$$h\omega=\int_0^1\iota_{\partial_s}(F^*\omega)\,ds,$$
the integral of $\omega$ along the tracks $s\mapsto F(s,x)$. Then
$$F_1^*\omega-F_0^*\omega=d(h\omega)+h(d\omega).$$
If $\omega$ is closed, the two pullbacks differ by the exact form $d(h\omega)$. So homotopic maps give **the same map** $H^p(M)\to H^p(N)$.
A smooth map $f:M\to N$ is a **homotopy equivalence** if some smooth $g:N\to M$ makes $g\circ f$ and $f\circ g$ homotopic to the identities. Then $f^*:H^p(N)\to H^p(M)$ is an isomorphism for every $p$.`,
      idea: String.raw`**The formula.** Split $F^*\omega=\alpha_s+ds\wedge\beta_s$ with forms $\alpha_s,\beta_s$ on $N$. Then $\alpha_s=F_s^*\omega$, and $h\omega=\int_0^1\beta_s\,ds$. Take $d$ and keep the part with $ds$:
$$\iota_{\partial_s}F^*(d\omega)=\partial_s\alpha_s-d\beta_s.$$
Integrate over $s$: the left side becomes $h(d\omega)$, the right side $\alpha_1-\alpha_0-d(h\omega)$.

**For a loop and a 1-form** $h\omega$ is a function on the circle: the integral along the track of each point. For the angle form it is the angle that the track sweeps, seen from the hole. A function on the circle comes back to its start, so its change integrates to 0 and the period stays.

**Equivalences.** Pullbacks compose: $f^*g^*=(g\circ f)^*$ is the identity on classes, and so is $g^*f^*$. Example: the circle in the plane without 0. The map $x\mapsto x/|x|$ goes back, and $(1-s)x+s\,x/|x|$ never meets 0. So both have the same cohomology, of dimension 1 in degree 1. A contractible manifold has that of a point, which is the Poincaré lemma again.`,
      caption: String.raw`**The operator $h$:** the gold track sweeps an angle; that is $h\omega$ at $t$. The dashed derivative of $h\omega$ lies on the blue difference, computed separately. Change the stage and the exact part. Set $e$ above 0: now $h(d\omega)$ is needed too. Set $e$ back to 0 and choose “slide across the hole”. At stage 0.45 there is a sharp peak, at 0.50 no value, and from 0.51 on $h\omega$ jumps by $2\pi$ and the period is 0. “Squeeze onto the circle” moves along rays: with $c=0$ nothing at all changes in $h\omega$. **The whole strip at once:** each row is one stage, each colour a direction seen from the hole. Where all colours meet, the loop hits the hole and the integral steps by one turn. Set both winding numbers to 1, the turn to 150° and the shift to 1: two hits cancel.`,
      scope: String.raw`The homotopy must stay inside $M$. Crossing the hole in one family does not show that every family must cross it. What shows it is that the periods differ. In the other direction, for loops in the plane without one point, equal winding numbers do imply a homotopy; this is a fact about that space, not part of the theorem. In general equal cohomology does not make two manifolds homotopy equivalent.
We ask for smooth homotopies. Continuous ones between smooth maps can be replaced by smooth ones, by the approximation theorem mfd-3.10; that step is not shown.
The sign and the order of the terms depend on the convention; here $[0,1]$ is the first factor, and the contraction comes first.
Cohomology with **compact supports** is not invariant in this way: $\R^n$ is contractible, but its compactly supported cohomology in degree $n$ has dimension 1.
All loops are our own examples. In the second view the homotopy is a straight line between the two loops, $(1-s)F_0+sF_1$; the integral at each stage is counted from the hits and, for the loop shown, computed directly.`,
      viz: homotopyViz,
    },
  ],
};
