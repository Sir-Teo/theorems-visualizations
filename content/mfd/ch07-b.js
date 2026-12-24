// Smooth manifolds, chapter 7: 7.5, 7.6, 7.7 and 7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js.
import { mayerViz, betti2Viz, topViz, kunnethViz } from './ch07b.viz.js';

const MEIN = 'https://www.math.toronto.edu/mein/teaching/LectureNotes/Man.pdf', UCI = 'https://www.math.uci.edu/~jviaclov/courses/250AB_2021.pdf', HATCHER = 'https://pi.math.cornell.edu/~hatcher/AT/AT.pdf', VIET = 'https://mathshistory.st-andrews.ac.uk/Biographies/Vietoris/', PETRUNIN = 'https://anton-petrunin.github.io/528/tex/smooth-mnflds.pdf';
const LEE = 'Lee SM Ch. 17 (syllabus guide; not read for this page)';

export default {
  collection: 'mfd', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Mayer–Vietoris sequence',
      deps: ['mfd-7.4', 'top-13.7', 'mfd-1.10'], see: ['mfd-6.9', 'mfd-6.19', 'top-6.6'], tags: ['de Rham cohomology', 'exact sequence', 'partition of unity'], credit: 'Mayer, 1929; Vietoris, 1930 (for the homology of complexes)',
      refs: [LEE, 'Meinrenken, Theorem 6.7, p. 43', 'Viaclovsky, 250AB lecture notes, Lecture 12, (12.5)–(12.6) and Remark 12.1, p. 42', 'MacTutor, Leopold Vietoris (for the history)', 'Mayer 1929 and Vietoris 1930, Monatshefte (not read; known from MacTutor)'],
      links: { 'Meinrenken’s notes': MEIN, 'Viaclovsky’s notes': UCI, 'Vietoris at MacTutor': VIET },
      statement: String.raw`Let a manifold $M$ be the union of two open sets $U$ and $V$. A sequence of linear maps is **exact** if at each place the *image* of the map coming in equals the *kernel* of the map going out. There is a long exact sequence
$$\begin{aligned}\cdots&\to H^k(M)\\&\to H^k(U)\oplus H^k(V)\\&\to H^k(U\cap V)\\&\xrightarrow{\ \delta\ }H^{k+1}(M)\to\cdots\end{aligned}$$
The first map restricts a class to $U$ and to $V$. The second takes the difference on the overlap, here always $U$ minus $V$. The **connecting map** $\delta$ is made with smooth weights $\chi_U+\chi_V=1$, where $\chi_U$ vanishes near the edge of $U$ and $\chi_V$ near the edge of $V$. For a closed form $\gamma$ on the overlap
$$\delta\gamma=\begin{cases}d(\chi_V\gamma)&\text{on }U,\\-d(\chi_U\gamma)&\text{on }V.\end{cases}$$
So the cohomology of $M$ can be worked out from smaller pieces.`,
      idea: String.raw`**Short sequence first.** A form on $M$ is the same as a form on $U$ and a form on $V$ that agree on the overlap. And every form $\gamma$ on the overlap is a difference: $\chi_V\gamma$ can be continued by 0 to all of $U$, because $\chi_V$ dies out before $U$ leaves $V$. In the same way $-\chi_U\gamma$ lives on $V$. Their difference is $(\chi_V+\chi_U)\gamma=\gamma$.

**The zig-zag.** Let $\gamma$ be closed. The forms $\chi_V\gamma$ on $U$ and $-\chi_U\gamma$ on $V$ need not be closed. But their derivatives agree on the overlap, since the difference is $d\gamma=0$. So they fit together to one closed form on $M$. That is $\delta\gamma$.

**When is it exact?** Suppose $\delta\gamma=d\beta$ on all of $M$. Then $\chi_V\gamma-\beta$ is closed on $U$, and $-\chi_U\gamma-\beta$ is closed on $V$, and their difference is $\gamma$. So the kernel of $\delta$ is exactly what comes from the two pieces. The other places are checked in the same way. Another choice of weights changes $\delta\gamma$ only by an exact form.

**The circle.** Two arcs meet in *two* short arcs. A locally constant $\gamma$ has a value $a$ on the right one and $b$ on the left one. Going round counter-clockwise, $\chi_V$ falls from 1 to 0 on the right and rises from 0 to 1 on the left. So
$$\int_{S^1}\delta\gamma=b-a .$$
Constants on $U$ and $V$ give exactly the pairs with $a=b$. What is left is one dimension: $H^1(S^1)=\R$.`,
      caption: String.raw`**A form from a function:** γ is 1 on the right overlap and 0 on the left. The two functions in the middle picture differ by γ on each overlap (open circles: the arc ends there), so they have the same slope there. That slope is the green form. Its integral is −1. Set the values to 3 and −2: it becomes −5. Give both the same value: 0. Now change the width and the share used: the form changes its shape, the integral stays. Last, multiply by the weight of U on U: the product jumps.

**Read the whole sequence:** each square is one dimension. In every group the green squares are killed by the next map and the gold ones go on. Change the number of strips and count the holes. Then compare torus and Klein bottle: *the same pieces and overlaps*, but another gluing. On the torus try the classes (1, 0) and (1, 1). On the Klein bottle every pair comes from the pieces, so nothing is left for $H^2$.`,
      scope: String.raw`$U$ and $V$ must be open. The dimensions of the pieces alone do not settle the answer: one must know the ranks of the maps. Torus and Klein bottle show it.

Signs depend on conventions. Here the difference is $U$ minus $V$, and the circle runs counter-clockwise. The other order turns δ into −δ. For closed γ the two weights satisfy $d(\chi_U\gamma)=-d(\chi_V\gamma)$ on the overlap. So exchanging them *after* taking $d$ again gives a smooth form, namely $-\delta\gamma$. What fails is the step before: $\chi_U\gamma$ itself cannot be continued by 0 to $U$.

In the second mode we chose the covers. The ranks are computed exactly from whole-number matrices; the entries of these matrices are ours, from orienting the loops in the overlaps. The strips are thought of as flat and untwisted.

**History.** Vietoris posed the problem in lectures in Vienna. Mayer solved it for Betti numbers in 1929, Vietoris for the groups in 1930. These papers concern the homology of complexes, not differential forms. We know them only from the biography linked here.`,
      viz: mayerViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Cohomology of spheres and tori',
      deps: ['mfd-7.5', 'mfd-7.4'], see: ['mfd-6.4', 'mfd-6.19', 'mfd-7.10'], tags: ['de Rham cohomology', 'Betti numbers', 'sphere', 'torus'],
      refs: [LEE, 'Meinrenken, Example 6.8, p. 44 (spheres)', 'Hatcher, Algebraic Topology, Example 3.16 (tori, with integer coefficients)'],
      links: { 'Meinrenken’s notes': MEIN, 'Hatcher’s book': HATCHER },
      statement: String.raw`Write $b_k(M)$ for the dimension of $H^k(M)$, the $k$-th **Betti number**.

**Spheres.** For $n\ge1$, $H^k(S^n)=\R$ for $k=0$ and $k=n$, and $H^k(S^n)=0$ for all other $k$. Generators are the constant 1 and the area form.

**Tori.** For $T^n=S^1\times\dots\times S^1$ with angles $\theta_1,\dots,\theta_n$
$$b_k(T^n)=\binom nk .$$
A basis is given by the closed forms
$$d\theta_I=d\theta_{i_1}\wedge\dots\wedge d\theta_{i_k}$$
with $i_1<\dots<i_k$.
Let $T_J$ be the subtorus on which the angles with index in $J$ run and the others stand still. For sets of $k$ indices
$$\int_{T_J}d\theta_I=\begin{cases}(2\pi)^k&I=J,\\0&I\ne J.\end{cases}$$
In spite of its name, $d\theta_i$ is closed but **not exact**.`,
      idea: String.raw`**Spheres.** Cover $S^n$, $n\ge2$, by two caps, each a little more than a half. Each cap can be shrunk to a point; the overlap is a belt that can be shrunk to $S^{n-1}$. The belt is connected. So the difference map on constants already reaches all of $H^0$ of the belt, and $H^1(S^n)=0$. For $k\ge2$ the caps contribute nothing, and exactness leaves
$$H^k(S^n)\cong H^{k-1}(S^{n-1}).$$
Start from the circle of lesson 7.5 and climb.

**Tori.** Cover the last circle by two arcs $U$ and $V$. Then $M\times U$ and $M\times V$ have the cohomology of $M$, and the overlap has two copies of it. The difference map sends $(\alpha,\beta)$ to $(\alpha-\beta,\alpha-\beta)$. Its rank is $b_k(M)$, and $b_k(M)$ dimensions are left over. Hence
$$b_k(M\times S^1)=b_k(M)+b_{k-1}(M).$$
This is Pascal’s rule, so the numbers are binomial.

**Why the forms are a basis.** An exact form has integral 0 over every closed subtorus, by Stokes. The table of integrals is $(2\pi)^k$ times the identity. So a combination $\sum c_I\,d\theta_I$ that is exact has all $c_I=0$. There are $\binom nk$ of these forms, as many as the dimension.`,
      caption: String.raw`**Build the table:** choose $n$, press *Next degree k*, or tap a cell. For tori the arrows show the two parents: forms without the new angle, and forms with it. The other panel integrates every generator $d\theta_I$ over every subtorus $T_J$; 12 means the indices 1 and 2. Bend the subtori: the integrals do not move, because bending changes neither the class nor the way the torus is wrapped. For spheres there is one parent, on the diagonal, and the slices of the area form add up to its integral.

**Loops on a torus:** the form is $a\,d\theta_1+b\,d\theta_2$. Its integral counts the level lines that the loop crosses, with sign. Bend the loop, or add an exact part: the number stays. Set $p=q=1$: with $a=1$, $b=-1$ this loop gives 0, though the form is not exact. The green cells are all such windings. Only $a=b=0$ makes every cell green. Tap a cell to run that loop.`,
      scope: String.raw`$S^0$ is an exception: two points, so $H^0(S^0)=\R^2$. The total dimension is 2 for a sphere and $2^n$ for a torus. The table of Betti numbers does not determine a manifold in general.

One loop with integral 0 proves nothing; on $T^2$ both basic loops are needed. The orientation of $T_J$ is the product orientation, in increasing order of the indices.

**On the page** each row of the table is computed from the row above by the step just proved, not from the binomial formula. The integrals over bent subtori come from sums over a grid, with determinants for the wedge products. The rule used is exact for these particular bends, up to rounding. The areas of the spheres are built up by adding slices; the closed formula
$$\operatorname{vol}(S^n)=\frac{2\pi^{(n+1)/2}}{\Gamma\!\left(\frac{n+1}2\right)}$$
gives the same numbers: 6.283, 12.566, 19.739, 26.319, 31.006.

The page of Meinrenken’s notes has a misprint, $H^1(S^1)=0$; the group is $\R$.`,
      viz: betti2Viz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'Top cohomology of a closed oriented manifold is ℝ',
      deps: ['mfd-7.5', 'mfd-6.17', 'mfd-1.10'], see: ['mfd-6.13', 'mfd-6.15', 'mfd-6.19', 'mfd-7.6'], tags: ['de Rham cohomology', 'orientation', 'volume form'], credit: 'Moser, 1965 (equal volumes are related by a diffeomorphism)',
      refs: [LEE, 'Meinrenken, Corollary 9.4, p. 50', 'Hatcher, Algebraic Topology, Theorem 3.26 (other coefficients)', 'Petrunin, Moser’s trick, Theorem 0.1, pp. 3–4', 'Moser, On the volume elements on a manifold, Trans. AMS 120 (1965), 286–294 (not read; the proof was read in Petrunin’s notes)'],
      links: { 'Meinrenken’s notes': MEIN, 'Hatcher’s book': HATCHER, 'Moser’s trick': PETRUNIN },
      statement: String.raw`Let $M$ be a **connected**, compact, oriented manifold of dimension $n$ without boundary. Then integration is an isomorphism
$$H^n(M)\to\R,\qquad[\omega]\mapsto\int_M\omega .$$
So two forms of top degree differ by an exact form **if and only if** they have the same integral.

Each condition matters. With $c$ components the answer is $\R^c$. If $M$ is connected but not compact, or not orientable, $H^n(M)=0$.

**Moser’s theorem** says more for *volume forms*, those that vanish nowhere. If $\omega_0$ and $\omega_1$ are volume forms on such an $M$ with equal integral, there is a diffeomorphism $\varphi$, reached from the identity by a flow, with
$$\varphi^*\omega_1=\omega_0 .$$`,
      idea: String.raw`**One chart.** Let $f\,dx\wedge dy$ have compact support in a square and integral 0. Put $g(x)=\int f\,dy$ and $G(x)=\int_{-\infty}^xg$. Take a bump $\chi(y)$ with integral 1 and set
$$\begin{aligned}\eta&=G(x)\chi(y)\,dy-A\,dx,\\A&=\int_{-\infty}^y\bigl(f-g\chi\bigr)\,dy' .\end{aligned}$$
Then $d\eta=f\,dx\wedge dy$. Beyond the support $A=0$, and $G$ ends at the total integral, which is 0. So η has compact support too. In higher dimensions the same step removes one variable after another.

**Carry a bump.** Two bumps with equal integral in one chart therefore differ by an exact form. On a connected manifold any two points are joined by a chain of overlapping oriented charts. So all bumps of integral 1 have *one* class $[\beta]$.

**Every form.** A partition of unity cuts ω into finitely many pieces, each in one chart. Each piece is cohomologous to its integral times β. So $[\omega]=\bigl(\int_M\omega\bigr)[\beta]$. And $[\beta]\ne0$, since exact forms have integral 0 by Stokes.

**Without a condition.** On a non-orientable manifold some chain of charts returns with reversed orientation, so $[\beta]=-[\beta]=0$. On an open one the bump can be pushed out of every compact part.

**Moser’s flow.** Let $\omega_1-\omega_0=d\eta$ and $\omega_t=(1-t)\omega_0+t\omega_1$. This is a volume form for all $t$, so one can solve $\iota_{v_t}\omega_t=-\eta$ for a vector field $v_t$. By Cartan’s formula its flow satisfies $\frac d{dt}\varphi_t^*\omega_t=0$.`,
      caption: String.raw`**Cancel two bumps:** left the form, right the size of the primitive built by the recipe above. With sizes 100 and 60 a stripe runs out of the chart. Set the red bump to 100: the stripe ends, and the primitive stays inside. Drag the bumps; it still does.

**Carry a bump round:** on the *torus* it comes back unchanged. Choose the *Klein bottle* and carry it once round (1.00): it returns negative. On the *open cylinder* it disappears towards the end. With *two tori* one bump never reaches the other torus.

**Flow one volume into another:** the colour is the second density, $1+az$, against the ordinary area. Raise the time from 0 to 100. Every circle moves until the second mass to its south equals its old area, so in the plot the points move only sideways. Then set the total to 70 or 130: the flow pushes mass over the north pole or tears a hole there.`,
      scope: String.raw`Real coefficients only. With coefficients in $\Z_2$ a closed connected non-orientable $n$-manifold does have a non-zero top homology group (Hatcher, Theorem 3.26).

Moser’s theorem needs volume forms. Two top forms with equal integral that change sign differ by an exact form, but a diffeomorphism between them need not exist: the zeros may not match. The flow of the third mode is an example with symmetry about the axis, where one can also solve for the final height:
$$c\Bigl(\varphi+1+\tfrac a2(\varphi^2-1)\Bigr)=z+1 .$$
The page does not use this formula. It integrates the flow step by step, and measures the mass by adding thin bands. For $a=0.8$ and equal totals the equator goes to 0.351.

With unequal totals we take the primitive that is regular at the south pole; then all the trouble sits at the north pole. Another choice moves it, but no choice removes it.

The recipe for the primitive is one of many: adding any closed 1-form with compact support in the chart gives another. The picture shows its size, by a square-root scale. The printed notes we used have a sign slip in the flow equation; with $\omega_1-\omega_0=d\eta$ the minus sign above is needed.`,
      viz: topViz,
    },
    {
      num: '7.10', kind: 'Theorem', name: 'Künneth formula for de Rham cohomology',
      deps: ['mfd-7.5', 'mfd-7.4'], see: ['mfd-6.6', 'mfd-7.6', 'mfd-7.7'], tags: ['de Rham cohomology', 'products', 'finiteness'],
      refs: [LEE, 'Meinrenken, Theorem 11.1, p. 55', 'Viaclovsky, 250AB lecture notes, §27.1, pp. 91–93', 'Hatcher, Algebraic Topology, exercise 10 to §3.2 (integer coefficients)'],
      links: { 'Meinrenken’s notes': MEIN, 'Viaclovsky’s notes': UCI, 'Hatcher’s book': HATCHER },
      statement: String.raw`Let $M$ and $N$ be manifolds and $\pi_1,\pi_2$ the projections of $M\times N$. Closed forms α on $M$ and β on $N$ give the closed form $\pi_1^*\alpha\wedge\pi_2^*\beta$ on the product. If **at least one factor has a finite good cover** (every compact manifold has one), this gives an isomorphism
$$\begin{aligned}&\bigoplus_{i+j=k}H^i(M)\otimes H^j(N)\\&\qquad\cong H^k(M\times N).\end{aligned}$$
So if $M$ and $N$ have finite Betti numbers, then
$$\begin{aligned}&b_k(M\times N)\\&\quad=\sum_{i+j=k}b_i(M)\,b_j(N).\end{aligned}$$
**Example.** Let σ be the area form of $S^2$ and θ the angle of $S^1$. The classes of $S^2\times S^1$ are
$$\begin{array}{c|cc}\text{class}&\text{degree}&\text{integral}\\\hline1&0&1\\d\theta&1&2\pi\\\sigma&2&4\pi\\\sigma\wedge d\theta&3&8\pi^2\end{array}$$
each integrated over the matching point, circle, sphere, or the whole.`,
      idea: String.raw`A **good cover** is a cover by open sets in which every non-empty intersection looks like $\R^n$.

**The map makes sense.** If $\alpha=d\mu$ then, since β is closed, $\alpha\wedge\beta=d(\mu\wedge\beta)$. So the class of the product depends only on the classes of the factors.

**One piece.** For $M=\R^n$ both sides are $H^k(N)$, by homotopy invariance.

**Glue.** Let $M=U\cup V$, and suppose the formula holds for $U$, $V$ and $U\cap V$. The Mayer–Vietoris sequence of $M$ stays exact when it is tensored with $H(N)$, as we work with vector spaces. The products map it to the sequence of $M\times N=(U\times N)\cup(V\times N)$, up to signs. Two of any three neighbouring maps are isomorphisms. The *five lemma* then says that the map for $M$ is one too: if of five neighbouring vertical maps the outer four are isomorphisms, so is the middle one.

**Count.** Add the sets of the good cover one at a time. This ends because the cover is finite, and here the condition enters.

**Without it.** Take the whole numbers $\Z$ as a manifold of dimension 0, a countable set of points. Then $H^0(\Z)$ is all functions on $\Z$, and $H^0(\Z\times\Z)$ is all tables $F(m,n)$. A finite sum $\sum_ia_i(m)b_i(n)$ with $r$ terms is a table of rank at most $r$. The table with 1 for $m=n$ and 0 elsewhere contains identity matrices of every size. No finite sum gives it.`,
      caption: String.raw`**Multiply two spaces:** headers are generators ($d\theta_{12}$ is short for $d\theta_1\wedge d\theta_2$), and the number in a cell is the degree of the product. Press *Next degree*, or tap a cell: the other panel counts the gold cells. $S^2\times S^1$ gives 1, 1, 1, 1, while $S^3$ alone has only 1, 0, 0, 1: these two manifolds are different.

**Integrate on S² × S¹:** the picture is a cut through a thick shell whose inner and outer spheres are joined. Take the loop along S¹ and go round 0, 1 and 2 times. Take the sphere and bend it. Add an exact part: the green curve changes on the way, but not its end. The small sphere bounds a ball, and gives 0.

**Where it fails:** each allowed product $a(m)b(n)$ removes one unit of rank. For “1 if m = n” enlarge the window: the need grows with it. For “1 if m + n even” two products are enough at any size. Then let the second space have only 3 points: 3 products always suffice.`,
      scope: String.raw`The finiteness condition can be weakened: it is standard that finite-dimensional cohomology of one factor in the degrees concerned is enough. Compact manifolds satisfy both. The map itself exists always. Viaclovsky’s Theorem 27.1 is printed without any condition; the last mode shows that one is needed. Hatcher’s exercise 10 makes the same point for integer coefficients.

The theorem says that every *class* is a sum of products, not that every closed form is one. For infinite tables the sum must be finite; infinite sums do not belong to the tensor product.

**Order and sign.** Exchanging factors of degrees $p$ and $q$ gives the sign $(-1)^{pq}$. For $d\theta_1\wedge d\theta_2$ it is −1; for $\sigma\wedge d\theta$ it is +1. The integrals hold for the product orientation.

Different spaces can have the same Betti numbers, so equal numbers do not prove two manifolds equal. With integer coefficients there are further terms.

**On the page** $\Sigma_2$ is the closed surface with two holes and $\R^2\setminus2$ the plane without two points. Their Betti numbers, 1, 4, 1 and 1, 2, are put in, not computed. The integrals are sums over the drawn cycles, and spheres are drawn with symmetry about the axis. The ranks are exact for windows up to 20; that they go on growing for “m = n” and “m ≥ n” is proved by triangular matrices with 1 on the diagonal.`,
      viz: kunnethViz,
    },
  ],
};
