// Manifolds, chapter 7, part c: 7.8, 7.9, 7.12. Views in ch07c.viz.js, models in ch07c.model.shared.js, data in ch07c.data.shared.js.
import { degreeViz, linkingViz, deRhamViz } from './ch07c.viz.js';

const MEIN = 'https://www.math.toronto.edu/mein/teaching/LectureNotes/Man.pdf', UCI = 'https://www.math.uci.edu/~jviaclov/courses/250AB_2021.pdf', QU = 'https://arxiv.org/pdf/2106.12655';

export default {
  collection: 'mfd', chapter: 7,
  items: [
    {
      num: '7.8', kind: 'Definition', name: 'Degree of a smooth map',
      deps: ['mfd-7.7', 'top-13.10', 'mfd-3.8'], see: ['mfd-3.13', 'mfd-6.16', 'rca-10.43'], tags: ['degree', 'orientation', 'proper map', 'regular value'], credit: 'Idea of the degree: L. E. J. Brouwer (as MacTutor reports; the papers of 1911–12 were not read for this page)',
      refs: ['Lee SM Ch. 17 (syllabus guide; not read for this page)', 'Viaclovsky, 250AB lecture notes, Definition 18.4 and Propositions 18.9–18.10, pp. 59–61', 'Meinrenken, lecture notes on manifolds, Theorem 10.2 and Example 10.4, pp. 53–54', 'Hatcher, Algebraic Topology, Proposition 2.33 and the note after it, p. 137'],
      links: { 'definition by integrals': UCI, 'signed count, complex examples': MEIN, 'maps of every degree': 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf', 'Brouwer (MacTutor)': 'https://mathshistory.st-andrews.ac.uk/Biographies/Brouwer/' },
      statement: String.raw`Let $M$, $N$ be oriented manifolds of the same dimension $n$, with $N$ connected. Let $f\colon M\to N$ be smooth and **proper**: preimages of compact sets are compact. (If $M$ is compact, this always holds.) There is one number $\deg f$ with
$$\int_M f^*\omega=\deg f\int_N\omega$$
for every $n$-form $\omega$ on $N$ with compact support. It is a whole number. If $w$ is a **regular value**, that is, if $df_z$ is invertible at every $z$ with $f(z)=w$, then
$$\deg f=\sum_{f(z)=w}\sgn\det df_z .$$
The sum is finite. A sign is $+1$ where $f$ keeps the orientation and $-1$ where it reverses it. A value that is not hit at all is regular and gives 0. Maps joined by a proper homotopy have the same degree.`,
      idea: String.raw`**One number.** Two forms on $N$ with the same integral differ by $d\eta$, with $\eta$ of compact support (7.7). Then $f^*\omega$ changes by $d(f^*\eta)$, and since $f$ is proper, $f^*\eta$ has compact support too. By Stokes its integral is 0. So only the number $\int_N\omega$ matters.

**A whole number.** Choose $\omega$ as a small bump round a regular value $w$, with integral 1. Regular values exist, by Sard’s theorem. Only finitely many points $z_i$ lie over $w$, and near each one $f$ is a change of coordinates. The bump comes back as one small bump round each $z_i$, with integral $+1$ or $-1$ according to orientation. Add them up. The first view does this before your eyes: gather $\omega$ round $w$, up to 40 times, and the green curve turns into steps of height $\pm1$.

**Here** $f(z)=\prod_i(z-a_i)\prod_j\overline{(z-b_j)}$ with $p$ plain and $q$ barred factors. Put $f(\infty)=\infty$. In the coordinate $1/z$ this is smooth at infinity too, so $f$ is a smooth map of the sphere. Slide all zeros to 0: this is a homotopy to $z^p\bar z^q$, which turns the plane round $p-q$ times. So the degree is $p-q$.`,
      caption: String.raw`**Wrap the sphere:** widen the sector. Its image is drawn lifted a little more as the angle grows, so that the layers can be seen. Blue sheets keep the orientation, red ones reverse it. The green curve adds up $f^*\omega$ over the sector, for a form $\omega$ of total $4\pi$. At “gather” 1 and $w=0$ this is the signed round area of the image. At 360° it is a whole number of $4\pi$. Now raise “gather” to 40: half of ω always lies in the gold ring, the ring closes round $w$, and the curve comes close to a staircase, with a step of +1 or −1 for each point sent to $w$. Move $w$, change the zeros: the way there changes, the end does not. Only the number of factors changes it.

**Count over one point:** drag $w$, or use its sliders. Where it crosses the purple curve, two points with opposite signs are born or die. The orange count jumps by 2, the green one stays. With as many barred factors as plain ones the degree is 0, and some values are not hit at all.

**Without properness:** lower $t$ to 0. The second root runs off to infinity and the degree falls from 2 to 1. Then choose the squashed plane and move $|w|$ past the edge of the disc.`,
      scope: String.raw`**The hypotheses matter.** Without signs the count is only constant mod 2 (3.13); that is also all that is left if $M$ or $N$ cannot be oriented. Critical values may not be used. If $N$ is not connected, the number can differ from piece to piece. A map that misses a point has degree 0, but not conversely: on the circle $\theta\mapsto4\sin\theta$ hits every point, since $4>\pi$, and has degree 0.

**Homotopy.** Each map $(1-t)z+tz^2$ is proper, yet the degree jumps at $t=0$. The homotopy as a whole, a map of $(z,t)$, is not proper: the roots $-(1-t)/t$ all lie over 0 and leave every bounded set.

**Every whole number occurs** as a degree of a sphere $S^n$ to itself, $n\ge1$. For $S^2$ take $z^k$, $\bar z^k$ or a constant. The simple rule “same latitude, $k$ times the longitude” has degree $k$ as well, but for $|k|\ge2$ it is continuous and not smooth at the poles.

**The form in the first view**, on the target plane with coordinate $u=u_1+iu_2$, is
$$\omega=\frac{4\lambda^2}{(1+\lambda^2|u-w|^2)^2}\,du_1\wedge du_2,$$
with $\lambda$ the number at “gather”. Its integral is $4\pi$ for every $w$ and $\lambda$. Only for $w=0$, $\lambda=1$ is it the area form of the round sphere drawn there.

**Computed here.** The integrals are sums over 14,400 cells, cut finer where $\omega$ is dense. In 300 random settings, with $\lambda$ from 1 to 40, the total missed $p-q$ by less than 0.001. The points over $w$ come from Newton’s method with 1,024 starts, the counts along the line from 45,000 small triangles. So the curves may be off by a step’s width close to a fold.

Hopf’s theorem, that the degree classifies maps into a sphere up to homotopy, is not used and was not checked here.`,
      viz: degreeViz,
    },
    {
      num: '7.9', kind: 'Definition', name: 'Gauss linking integral',
      deps: ['mfd-7.8'], see: ['mfd-7.12', 'em-7.12', 'rca-10.10'], tags: ['linking number', 'Gauss map', 'space curves', 'orbits'], credit: 'C. F. Gauss, note dated 22 January 1833, printed in Werke 5',
      refs: ['Lee SM Ch. 17 (syllabus guide; not read for this page)', 'Gauss, Werke 5 (second printing, 1877), p. 605, with the editor’s remark on p. 638; Werke 6, pp. 111–112 and 215 (read as machine text)', 'Qu & James 2021, Fast Linking Numbers for Topology Verification of Loopy Structures, equations (1)–(4); they credit the formula for segments to Arai, Berger, and Van Oosterom & Strackee (not read)', 'Encyclopedia of Mathematics, Linking coefficient', 'Orbit elements: NASA/JPL Small-Body Database, retrieved 24 December 2026; JPL Solar System Dynamics, Approximate positions of the planets'],
      links: { 'Gauss’s page (1877)': 'https://archive.org/download/Werkecarlf05gausrich/page/leaf617.jpg', 'Gauss, Werke 6': 'https://archive.org/download/werkecarlf06gausrich/werkecarlf06gausrich_djvu.txt', 'formula for polygons': QU, 'linking coefficient': 'https://encyclopediaofmath.org/wiki/Linking_coefficient', 'NASA/JPL Small-Body Database': 'https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1&full-prec=1', 'JPL planet elements': 'https://ssd.jpl.nasa.gov/planets/approx_pos.html' },
      statement: String.raw`Let $r_1(s)$ and $r_2(t)$ be two smooth closed curves in space that do not meet. Their **linking number** is
$$\begin{aligned}&\operatorname{lk}(r_1,r_2)=\\&\frac1{4\pi}\oint\!\!\oint\frac{(r_1-r_2)\cdot(dr_1\times dr_2)}{|r_1-r_2|^3}.\end{aligned}$$
(a) It is a whole number.
(b) It does not change when the curves are moved or bent, as long as they never touch each other.
(c) It is the same if the curves change places, and changes sign if one of them is run backwards.

For a flat curve $r_1$ without self-crossings it counts how often $r_2$ passes through the enclosed disc: $+1$ for each passage along the right-hand normal, $-1$ for each one against it. For closed polygons the integral over each pair of edges has an exact formula, and the sum over all pairs is a whole number too.`,
      idea: String.raw`Look from the second curve to the first: the pair $(s,t)$ gives a direction,
$$F(s,t)=\frac{r_1(s)-r_2(t)}{|r_1(s)-r_2(t)|}.$$
This is a smooth map from the torus of all pairs to the unit sphere. The integrand is, up to sign, the area form of the sphere pulled back by $F$: the area that the direction sweeps out. So the integral is $4\pi$ times a degree (7.8), and $\operatorname{lk}=-\deg F$. That is (a). While the curves move without touching, $F$ changes by a homotopy, which gives (b). If they touch, $F$ is not defined, and the number may jump.

For (c), swap the curves: both $r_1-r_2$ and the vector product change sign, so the product does not. Reversing one curve reverses one differential.

For two straight edges the direction sweeps out a four-sided patch of the sphere. Its signed area is given by two arctangents. No piece is a whole number; only the sum over the closed curves is.`,
      caption: String.raw`**Pull one through:** each small square is one pair of short pieces. Move the orange curve: the pattern shifts and strengthens, the sum stays, and it jumps only where the curves touch. Run the curve backwards: all signs change. Take the curve that goes round twice: pushed to about $x=-2$, its strands come in one after the other. Then choose three ellipses, at $x=0$: every number is 0, and yet they hold together.

**Orbits:** choose two bodies, or click in the table. Gauss’s test needs only the line in which the two orbit planes meet. Compare the distances from the Sun at its two ends: if the order changes, the orbits are linked. Try Ceres and Pallas, then Ceres and Juno.

**As printed:** the red frame shows the last bracket on the page of 1877. Tilt a pair of linked rings: with that sign the result depends on the tilt.`,
      scope: String.raw`**What it does not see.** Linking number 0 does not mean “not linked”. For the three ellipses at $x=0$, the Borromean rings, all pairs have 0. When two strands cross each other once and transversally, the number changes by exactly 1. The two rings touch in two places at $x=0$, so there it jumps by 2.

**Two ways to compute.** The view adds exact values for polygons with 48 or 96 edges. A plain sum over sample points is only near a whole number and gets poor when the curves come close: with 48 × 48 points at $x=1.9$ it gives −0.9881.

**Gauss’s page.** It states the integral as $4m\pi$, with $m$ the number of windings, says that exchanging the lines changes nothing, and gives no proof. The editor sketches one on p. 638. The last bracket is printed $(z-z')$; it must be $(z'-z)$. We do not know whether the slip is in the manuscript or in the first printing. Gauss’s order $r'-r$ makes $m$ the negative of our number.

**Orbits.** In a paper on the zodiacs of the planets (Werke 6, pp. 111–112) Gauss describes orbits that hold each other “like chain rings”. A report reprinted there says that Olbers suspected this of Ceres and Pallas. With today’s elements the two are not linked: at the nodes Ceres is at 2.58 and 2.94 au, Pallas at 2.40 and 2.88 au. That this work led to the formula of 1833 is a guess, not shown by these pages. Linked orbits say nothing about collisions.

The orbits are Kepler ellipses, exact only for one date: 9 June 2026 (JD 2,461,200.5) for the asteroids, 20 January 1968 (JD 2,439,875.5) for Halley’s comet, the year 2000 for Mars and the Earth (here the Earth–Moon barycentre). Halley’s orbit runs out to 35 au, far beyond the picture. Elements: NASA/JPL, rounded here; the linking numbers are our own.`,
      viz: linkingViz,
    },
    {
      num: '7.12', kind: 'Theorem', name: 'De Rham theorem',
      deps: ['mfd-7.5', 'top-14.1', 'mfd-6.17'], see: ['mfd-7.9', 'mfd-6.4', 'mfd-6.19'], tags: ['periods', 'homology', 'closed form', 'exact form'], credit: 'Stated by Élie Cartan, 1928; proved by Georges de Rham, thesis, Paris 1931',
      refs: ['Lee SM Ch. 18 (syllabus guide; not read for this page)', 'De Rham 1931, Sur l’analysis situs des variétés à n dimensions, Introduction and §26, pp. 2 and 71–73', 'Meinrenken, lecture notes on manifolds', 'Eckmann, obituary of Georges de Rham, translated by N. Ching, pp. 3–5', 'Sullivan 1976, Cartan–de Rham homotopy theory, with a reprint of Cartan’s note of 1928', 'Crane, Discrete Differential Geometry, §8.2 (forms on a triangle mesh); Dodziuk, A characterization of Whitney forms'],
      links: { 'de Rham’s thesis (Numdam)': 'https://www.numdam.org/item/THESE_1931__129__1_0.pdf', 'modern proof': MEIN, 'Eckmann on de Rham': 'https://arxiv.org/pdf/1611.03806', 'Cartan’s note, reprinted': 'https://www.numdam.org/item/AST_1976__32-33__227_0.pdf', 'forms on meshes': 'https://www.cs.cmu.edu/~kmcrane/Projects/DDG/paper.pdf', 'Whitney forms': 'https://arxiv.org/pdf/2207.10037' },
      statement: String.raw`Let $M$ be a smooth manifold. A **cycle** is a smooth chain without boundary, such as a closed loop. Two cycles are **homologous** if their difference bounds. The **period** of a closed $p$-form $\omega$ on a $p$-cycle $c$ is $\int_c\omega$. By Stokes it depends only on the class of $\omega$ modulo exact forms and on the class of $c$. So there is a map
$$\begin{aligned}H^p_{\mathrm{dR}}(M)&\to\operatorname{Hom}(H_p(M),\R),\\ [\omega]&\mapsto\Bigl([c]\mapsto\int_c\omega\Bigr).\end{aligned}$$
**Theorem.** This map is an isomorphism for every $p$. In the words of periods:
(a) A closed form whose periods are all 0 is exact.
(b) On cycles $c_1,\dots,c_k$ with no homology relation between them, any $k$ real numbers are the periods of some closed form.`,
      idea: String.raw`**Why it should be so.** On a ball both sides are trivial in degrees $p\ge1$: closed forms are exact (Poincaré lemma, 7.2) and cycles bound. Cover $M$ by such pieces. Both sides have a Mayer–Vietoris sequence (7.5), and integration carries one into the other. If the map is an isomorphism for $U$, $V$ and $U\cap V$, the five lemma gives it for $U\cup V$. Adding pieces one at a time proves the theorem when finitely many are enough, as for compact $M$. The general case needs a further argument for infinite unions.

**On the surface in the view** $H_1$ has rank 4. The loops $a_1,a_2$ go round the holes, $b_1,b_2$ round the outer tubes. Four closed forms are ready to hand. $\alpha_i$ is the angle form round the axis of hole $i$, divided by $2\pi$. $\beta_i$ counts linking with a closed curve inside ring $i$: it is the integrand of 7.9, with that curve already integrated out. Their periods form the unit matrix. So some mixture of the four reaches any four periods, and by (a) every closed 1-form is such a mixture plus an exact form.`,
      caption: String.raw`**Push a loop:** each step moves the loop across one triangle. It may break into pieces, but the class stays, and so do the four periods. The form $x\,dy$ is not closed, and its integral wanders. Try the outer rim, which is $a_1+a_2$, and the waist.

**Choose the periods:** set four numbers; the arrows show a closed form that has them. Change $k$: this adds $k\,dh$, the differential of a fixed bumpy function $h$ on the surface. An exact form has period 0 on every loop, so the arrows move and the periods do not. Now take the loops $a_1$, $a_2$, rim, $b_1$. They are not independent, the matrix is singular, and most choices cannot be reached. Which can?

**Look for a function:** start at the gold corner and add up ω along the edges. Where two ways disagree, the edge is red. The plot shows the sum once round each loop. Set all four periods to 0: every red edge goes (turn the block to look behind), and ω is $dg$ for the function $g$ shown in green.`,
      scope: String.raw`**Real numbers only.** Torsion is lost. On the Klein bottle some loop is not a boundary while twice that loop is; every closed form has period 0 on it, and $H^1_{\mathrm{dR}}$ is only $\R$. A loop with all periods 0 need not shrink to a point: the waist is an example. Under the isomorphism the wedge product becomes the cup product of topology; this is not shown here.

**One surface is no proof.** The view illustrates the theorem on 198 corners, 600 edges and 400 triangles. A form is stored as one number per edge, its integral. For closed forms these are the edge integrals of true forms, constant on each triangle (Whitney forms); only their parts along the edges match from triangle to triangle, so the arrows jump. What means something is that the matrix is invertible. Its entries depend on the loops and forms chosen. It is not the period matrix of complex curves.

**History.** De Rham’s thesis says that Cartan had stated the theorems explicitly and that it gives a full proof (p. 2; Cartan’s note is of 1928). It treats closed manifolds that can be cut into polyhedra, compares forms with cycles directly, and has no cohomology groups. Its condition for (b) is the one given above: no homology between the cycles. The version for all manifolds is later.

Reports differ on when de Rham first announced the result: Eckmann says 1928, Sullivan 1929; the thesis cites a note in volume 188 of the Comptes rendus, which points to 1929.`,
      viz: deRhamViz,
    },
  ],
};
