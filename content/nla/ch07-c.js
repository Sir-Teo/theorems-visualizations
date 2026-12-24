// Numerical linear algebra, chapter 7, part c: 7.8, 7.9 and 7.10. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { restartViz, bicgViz, iramViz } from './ch07c.viz.js';

const EMB = 'https://personal.math.vt.edu/embree/39961.pdf', VL = 'https://arxiv.org/pdf/0907.3573', ZOU = 'https://arxiv.org/pdf/2110.04017', VDV = 'https://dspace.library.uu.nl/bitstream/handle/1874/1861/ithistory.pdf?sequence=1', NRT = 'https://doi.org/10.1137/0613049';

export default {
  collection: 'nla', chapter: 7,
  items: [
    {
      num: '7.8', kind: 'Method', name: 'Restarted GMRES',
      deps: ['nla-7.5'], see: ['nla-5.4', 'nla-6.2'], tags: ['GMRES', 'restart', 'counterexamples'], credit: 'Saad & Schultz, 1986; tortoise and hare examples: Mark Embree, 2003',
      refs: ['Golub–Van Loan ch. 11 (syllabus guide; not read for this page)', 'Embree 2003, The Tortoise and the Hare Restart GMRES, SIAM Review 45, 259', 'Vecharynski & Langou, Any decreasing cycle-convergence curve is possible for restarted GMRES', 'Nachtigal, Reddy & Trefethen 1992, How Fast are Nonsymmetric Matrix Iterations?, eq. (6.1)', 'Zou, GMRES algorithms over 35 years', 'Baker & Jessup 2002 (conference abstract)', 'Saad & Schultz 1986 (not read; known from Zou)'],
      links: { 'tortoise and hare': EMB, 'any decreasing curve': VL, 'survey of GMRES': ZOU, 'bound with proof references': NRT, 'why restarts can be slow': 'https://coloradoconference.github.io/2002/abs/baker.html' },
      statement: String.raw`To solve $Ax=b$, GMRES stores one more basis vector at every step. **GMRES(m)** stops after $m$ steps, takes the point reached, $x_m$, as a new start, throws the basis away and begins again. It never holds more than $m+1$ basis vectors.

(a) The size of the residual $r=b-Ax$ still never rises. But the guarantee of an end after at most $n$ steps is lost: the run can stand still for ever.
(b) If one whole cycle makes no progress, no later cycle does.
(c) **A guarantee.** Let $A$ be real and let its symmetric part $M=\frac12(A+A^{\mathsf T})$ be positive definite, with smallest eigenvalue $\lambda$. Then for every $m\ge1$ and every start
$$\begin{aligned}&\norm{r_k}^2\le q^k\,\norm{r_0}^2,\\&q=1-\bigl(\lambda/\norm A_2\bigr)^2<1.\end{aligned}$$
(d) A larger $m$ is not always better. There are systems that GMRES(1) solves in three steps while GMRES(2) seems never to finish.`,
      idea: String.raw`**Why it is done.** Step $j$ must make a new vector perpendicular to all $j$ old ones. That costs about $4nj$ operations, so $k$ steps without restart cost about $2nk^2$, and all vectors stay in memory.

**What is lost.** Inside a cycle every step uses the best polynomial for the whole cycle. After a restart the method no longer knows which directions it has already searched. The product of several short best polynomials is not the best long one, and a good short step can lead to a point from which the next steps are poor. That is why the order of $m=1,2,3,\dots$ can turn round.

**Why (b).** A cycle depends only on the residual it starts from. If that does not change, the next cycle is an exact copy.

**Why (c).** One step along $r$ gives $\min_\alpha\norm{r-\alpha Ar}^2=\norm r^2-\frac{(r^{\mathsf T}Ar)^2}{\norm{Ar}^2}$. Here $r^{\mathsf T}Ar=r^{\mathsf T}Mr\ge\lambda\norm r^2$ and $\norm{Ar}\le\norm A_2\norm r$. So a single step already gains the factor $q$, and a cycle of $m$ steps does at least as well as $m$ single ones.`,
      caption: String.raw`**A windy plate:** 400 unknowns on a grid; the wind β makes the matrix nonsymmetric. With $m=20$ the restarted run needs twice as many products as the run without restart. Now lower $m$ to 3: it gets cheaper, not dearer. Look at the grey dots for all lengths. Set the wind to 0: now short restarts are bad, as one would expect ($m=3$: 537 products). Set β back to 20 and count all arithmetic: GMRES(3) now beats the run without restart. The map shows what is left of $b$; move the moment.

**Embree’s 3 × 3 systems:** the map colours every start. GMRES(2) is stuck at 0.376 of the start, while GMRES(1) is done after three steps. Drag the start, or use the sliders; switch the map to $m=1$, which has its own bad starts. Then raise $s$ to 0.55: the symmetric part becomes positive definite, and the red is gone for both. The second system has the wilder map for $m=1$; set $s$ back to 0 to see it.`,
      scope: String.raw`**The plate** is $-\Delta u+\beta(u_x+u_y)=1$ with $u=0$ on the edge, central differences on 20 × 20 points, zero start, stop at $10^{-8}$. Its symmetric part is positive definite for every β, so (c) applies. But guaranteed is not fast: for $\beta=20$ the bound promises $10^{-8}$ only after about 1.2 million products, and GMRES(1) needs 174. The counts for $m$ belong to this $b$ and this grid. A product costs $2\,\mathrm{nnz}-n$ operations; “all arithmetic” adds the inner products and vector updates. The residual at a restart is formed from the stored basis, so it needs no extra product.

**The small systems** are Embree’s. GMRES(3) is GMRES without restart here, and it always ends in three steps. For GMRES(2) in the first system Embree gives strong numerical evidence that it never converges, not a proof. The colours show 60 products, not infinity. In the $m=1$ map of the second system the outcome depends delicately on the start; Embree describes such borders as looking fractal. Embree credits earlier sightings of the effect to de Sturler, to Walker and Watson, and to Eiermann, Ernst and Schneider.

Condition (c) is sufficient, not necessary: at $s=0$ it fails in both systems, and yet GMRES(1) solves both from Embree’s starts.

**No rule from eigenvalues.** Vecharynski and Langou show: for $q$ cycles with $qm<n$, any strictly decreasing list of residuals at the ends of the cycles is possible, with any nonzero eigenvalues. Baker and Jessup report one cause of slowness: residuals at the ends of cycles often alternate in direction, so keeping a little information across the restart helps.`,
      viz: restartViz,
    },
    {
      num: '7.9', kind: 'Algorithm', name: 'Biorthogonalization methods (BiCG, BiCGSTAB)',
      deps: ['nla-7.5'], see: ['nla-7.8', 'nla-5.4'], tags: ['BiCG', 'BiCGSTAB', 'short recurrences', 'breakdown'], credit: 'Lanczos, 1950/1952; Fletcher, 1976 (BiCG as a solver); van der Vorst, 1992 (BiCGSTAB)',
      refs: ['Trefethen–Bau Lec. 39 (syllabus guide; not read for this page)', 'Saad & van der Vorst 2000, Iterative solution of linear systems in the 20th century', 'Gutknecht 1997, Lanczos-type solvers, Acta Numerica 6', 'Nachtigal, Reddy & Trefethen 1992, How Fast are Nonsymmetric Matrix Iterations?', 'Sleijpen & Fokkema 1993, BiCGstab(l), ETNA 1, 11', 'Fletcher 1976; van der Vorst 1992; Faber & Manteuffel 1984; Voevodin 1983 (not read; known from the papers above)'],
      links: { 'history of the methods': VDV, 'Lanczos-type solvers': 'https://www.research-collection.ethz.ch/server/api/core/bitstreams/ffeff8d5-8ef3-4e92-b7e6-33d53c6ac774/content', 'which method wins': NRT, 'BiCGstab(l)': 'https://etna.ricam.oeaw.ac.at/vol.1.1993/pp11-32.dir/pp11-32.pdf' },
      statement: String.raw`Solve $Ax=b$, $A$ real, with a few vectors only. **BiCG** carries a second, *shadow* residual $\tilde r$. Start with $p_0=r_0$, $\tilde p_0=\tilde r_0=s_0$, and repeat, with $\rho_k=\tilde r_k^{\mathsf T}r_k$:
$$\begin{aligned}\alpha&=\rho_k/\,\tilde p_k^{\mathsf T}Ap_k,\\r_{k+1}&=r_k-\alpha Ap_k,\\\tilde r_{k+1}&=\tilde r_k-\alpha A^{\mathsf T}\tilde p_k,\\p_{k+1}&=r_{k+1}+\tfrac{\rho_{k+1}}{\rho_k}\,p_k\end{aligned}$$
and the same for $\tilde p$. As long as no divisor is 0, in exact arithmetic
$$\tilde r_i^{\mathsf T}r_j=0\qquad(i\ne j).$$
**BiCGSTAB** avoids $A^{\mathsf T}$. Its residual is the BiCG residual, multiplied by one factor $I-\omega_jA$ per step; each $\omega_j$ makes the new residual as short as this one factor can.

Both cost two products per step. Neither ever beats GMRES: after $k$ steps
$$\begin{aligned}\norm{r_k^{\rm BiCG}}&\ge\norm{r_k^{\rm GMRES}},\\\norm{r_k^{\rm BiCGSTAB}}&\ge\norm{r_{2k}^{\rm GMRES}}.\end{aligned}$$`,
      idea: String.raw`GMRES must remember every old direction to stay perpendicular to all of them. BiCG gives this up. It makes $r_k$ perpendicular to a *different* space, the one grown from $s_0$ with $A^{\mathsf T}$. Because $A$ on one side can be moved to $A^{\mathsf T}$ on the other, one correction per family is enough: all older products are zero by themselves. For symmetric $A$ and $s_0=r_0$ the families are the same, and BiCG is the conjugate gradient method.

The price: perpendicular to the wrong space means that nothing is minimised. The residual may jump, and $\tilde p^{\mathsf T}Ap$ or $\tilde r^{\mathsf T}r$ can come close to 0 and spoil a step. The lower bounds hold because each method picks its residual from the same set in which GMRES takes the smallest.

The factor of BiCGSTAB acts on an eigenvalue $z$ as $1-\omega z$. For real data ω is real, so the factor shrinks exactly the inside of a circle through 0 with its centre $1/\omega$ on the real axis. Eigenvalues near the imaginary axis can only just get inside, and only if ω is tiny.

Why not both short and optimal? Faber and Manteuffel showed in 1984 that this is possible only for a narrow class of matrices, essentially shifted and rotated Hermitian ones.`,
      caption: String.raw`**The race:** a plate with wind, 400 unknowns (900 for the strongest wind), random $b$. The right plot divides each residual by the smallest one possible in the same space: no curve goes below 1. Count steps instead of products: BiCGSTAB now looks quicker than GMRES, but one of its steps costs two products. Count all arithmetic: GMRES becomes the dearest. Go back to products and take the wind (500, 0): now BiCGSTAB is much the worst. Try other right-hand sides.

**Two families:** each square is the angle between two vectors. On the left only the diagonal is strong, on the right much more. Set the wind to 0 and both become diagonal. Then take β = 20 and 40 steps: rounding fills the left table too.

**Near the imaginary axis:** the shaded map shows one smoothing factor. At $d=0.05$ it does almost nothing, and BiCGSTAB needs far more products than BiCG. Raise $d$ to 2 and the circle closes round the eigenvalues. Now set $d=0$: both methods divide by zero in the first step. A random shadow vector saves BiCG but not BiCGSTAB.`,
      scope: String.raw`**The race.** Central differences for $-\Delta u+\beta\cdot\nabla u$, stop at $10^{-8}$. The numbers depend on $b$, and for the strongest wind also on rounding. “BiCGSTAB smooths BiCG” is often true and not a law; it goes up at some steps too. Which method wins depends on the matrix: Nachtigal, Reddy and Trefethen built examples in which each of three methods (GMRES, CGS and one based on $A^{\mathsf T}A$) wins or loses by large factors.

**All arithmetic** counts products, inner products and vector updates as written in this page’s program. GMRES pays about $2nk^2$ for keeping its basis perpendicular. Restarts limit this (lesson 7.8), with their own risks.

**The small matrix** has five blocks $\begin{pmatrix}d&t\\-t&d\end{pmatrix}$, $t=1,\dots,5$, and $b$ all ones. For $d=0$ every real $v$ has $v^{\mathsf T}Av=0$. With $s_0=r_0$ this is the first divisor. With another shadow vector BiCG gets through here, but $\omega_1=0$ all the same. The page stops a run only at an exact zero; in practice a small divisor is already harmful. For this matrix the program uses $v^{\mathsf T}Av=d\,\norm v^2$, so that rounding does not hide the zero. In the residual plot a value of exactly 0 is drawn at $10^{-17}$, on the lower edge.

Remedies: look-ahead steps for BiCG; factors of higher degree, whose roots can be complex, for BiCGSTAB. The latter is BiCGstab(l) of Sleijpen and Fokkema, who show a flow problem of 125,000 unknowns where BiCGSTAB does worse than BiCG. CGS, by Sonneveld (journal version 1989), is a third method, not shown.`,
      viz: bicgViz,
    },
    {
      num: '7.10', kind: 'Algorithm', name: 'Implicitly restarted Arnoldi',
      deps: ['nla-7.4', 'nla-6.9'], see: ['nla-7.8', 'nla-6.7'], tags: ['Arnoldi', 'eigenvalues', 'polynomial filter', 'QR shifts'], credit: 'D. C. Sorensen, 1990/1992',
      refs: ['Golub–Van Loan ch. 10 (syllabus guide; not read for this page)', 'Sorensen 1992, Implicit application of polynomial filters in a k-step Arnoldi method, SIAM J. Matrix Anal. Appl. 13 (the 1990 report was read in parts)', 'Beattie, Embree & Rossi 2004, Convergence of restarted Krylov subspaces to invariant subspaces, SIAM J. Matrix Anal. Appl. 25, 1074', 'Lehoucq, On the convergence of an implicitly restarted Arnoldi method (abstract)', 'Embree 2009, The Arnoldi Eigenvalue Iteration with Exact Shifts Can Fail (only the title was read)', 'Matrix Market: BRUSSEL (K. Meerbergen, A. Spence) and MVMRWK (G. W. Stewart)'],
      links: { 'Sorensen’s report': 'https://ntrs.nasa.gov/api/citations/19930004220/downloads/19930004220.pdf', 'convergence theory': 'https://personal.math.vt.edu/embree/39860.pdf', 'as simultaneous iteration': 'https://www.osti.gov/servlets/purl/9021', 'the reaction model': 'https://math.nist.gov/MatrixMarket/data/NEP/brussel/brussel.html', 'the test matrix RDB200': 'https://sparse.tamu.edu/Bai/rdb200', 'the random walk': 'https://math.nist.gov/MatrixMarket/data/NEP/mvmrwk/mvmrwk.html' },
      statement: String.raw`Find $k$ wanted eigenvalues of $A$, for example the rightmost ones, with never more than $m>k$ basis vectors.
(a) **Build.** Run $m$ steps of Arnoldi from $v_1$: $AV_m=V_mH_m+f\,e_m^{\mathsf T}$.
(b) **Sort.** Compute the $m$ eigenvalues of $H_m$, the Ritz values. Keep the $k$ best; call the other $p=m-k$ values $\mu_1,\dots,\mu_p$.
(c) **Filter.** Do $p$ QR steps on $H_m$ with these shifts, turn the basis with them, and keep the first $k$ columns.
(d) **Extend** by $p$ new products to $m$ vectors, and go on at (b).

Step (c) needs no product with $A$. What is left is exactly a $k$-step Arnoldi factorisation for the new start
$$\begin{aligned}v_1^+&=\frac{\psi(A)v_1}{\norm{\psi(A)v_1}},\\\psi(z)&=\prod_{j=1}^{p}(z-\mu_j).\end{aligned}$$
Each round thus multiplies the part of the start along an eigenvector by $\psi(\lambda)$. For a real matrix a conjugate pair is kept or dropped as a whole.`,
      idea: String.raw`Arnoldi finds the ends of the spectrum first, whether they are wanted or not, and its basis grows without limit. A restart from the best vector alone would lose most of the work.

One QR step with shift μ replaces the start by $(A-\mu I)v_1$, up to its length: that is the shifted QR iteration of chapter 6, seen from the first column. After $p$ steps the start has been multiplied by ψ. This polynomial is zero at the unwanted Ritz values and small near them, so the unwanted part of the start fades, and the $k$ kept vectors stay a proper Arnoldi basis. In a build of length $m$ only the last $p$ steps need new products.

What a start does not contain cannot be magnified. If $v_1$ has no part along a wanted eigenvector, exact arithmetic never finds that value. And from a repeated eigenvalue with several eigenvectors the space sees one direction only, so it shows up once.`,
      caption: String.raw`**A chemical plate:** rings are true eigenvalues, green dots the four values kept, crosses the next shifts. Press “next restart” about ten times. The filter damps the left side, but false values enter the wanted list and the residual jumps up; from the ninth restart on the four green dots sit in their rings. Set $m$ to 20, then to 6, and go to the last restart: that run does not finish. Set $m$ to 40, choose the square plate and go to the last restart: a double eigenvalue is found only once, and the next one on the left takes the place of its twin.

**A walk on a triangle:** the first wanted vector is the steady state of the walk. Set the restarts back to 0, press “next restart” a few times and watch the curve of the filter dip at the crosses. Ask for the six largest in size: −1 comes in, because the walk changes between even and odd places. Go back to the five rightmost. Start with total mass 0 and go to the last restart: rounding alone brings the value 1 back. Remove the rounding and go to the last restart again: the run ends with small residuals and without the value 1.`,
      scope: String.raw`**The size.** These matrices have 200 and 136 rows, small enough to check against the true values; a full solution would take an instant. The method is meant for sizes where that is impossible. The gold curves are fair warning: here the restarted runs need more products than one long run. What they save is memory.

**The plate** is the linearised Brusselator, a model of a chemical reaction with diffusion, on 10 × 10 inner points. The parameters are those of the test matrix RDB200 ($B=5.45$, $C=2$, $D_u=0.004$, $D_v=0.008$, side 0.5). The square plate is that matrix, up to the order of the unknowns. The long plate, with one side doubled, is our variant. The true values come from an exact formula with sine waves. The square plate has double values because its two axes can be exchanged.

**The walk** follows Stewart’s generator MVMRWK: places $i+j\le15$; go down a level with probability $(i+j)/15$, else up, and split equally between the places there. We build it from this rule. The stored file RW136 has two kinds of index errors and other eigenvalues, so it is not used. Its eigenvalues are real, but complex pairs of Ritz values appear on the way. For a pair the page draws the real part of the vector, the same for both, and in the filter plot it sets the dots at the real part.

**The runs** stop when each wanted value has a residual below $10^{-10}$ of its size, or after 60 restarts. Nothing is locked in between. Residuals do not fall steadily: when a new value enters the wanted list, they jump. A small residual shows that a value is near an eigenvalue only if $A$ is not too far from normal, and it never shows that none was missed. The gold curve follows the Ritz values nearest to the true ones, which a user would not know.

**Theory.** Shifts chosen as here have “proved extremely successful in practice” (Beattie, Embree and Rossi), but there is no proof for all matrices: the title of a later paper by Embree says that the method can fail. The method is the core of the package ARPACK.`,
      viz: iramViz,
    },
  ],
};
