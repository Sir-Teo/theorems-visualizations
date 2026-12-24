// Numerical linear algebra, chapter 7, part b: 7.5–7.7. Views in ch07b.viz.js, models in ch07b.model.shared.js.
import { gmresViz, polynomialViz, anyCurveViz } from './ch07b.viz.js';

const ZOU = 'https://arxiv.org/pdf/2110.04017', VDV = 'https://dspace.library.uu.nl/bitstream/handle/1874/1861/ithistory.pdf?sequence=1', TPL = 'https://www.netlib.org/templates/templates.pdf', EMB = 'https://personal.math.vt.edu/embree/39961.pdf', DES = 'https://arxiv.org/pdf/2209.01231', MSB = 'https://arxiv.org/pdf/2211.00953', NRT = 'https://doi.org/10.1137/0613049', DU = 'https://arxiv.org/pdf/1604.06923';
const GPS = 'https://cu-numpde.github.io/fall22/_downloads/89519b904a425b8eb17694760fabba14/GreenbaumPtakStrakos-AnyNonincreasingConvergenceCurvePossibleGMRES-1996.pdf';

export default {
  collection: 'nla', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Algorithm', name: 'GMRES',
      deps: ['nla-7.3', 'nla-2.10'], see: ['nla-7.6'], tags: ['krylov', 'least squares', 'residual'], credit: 'Yousef Saad and Martin H. Schultz, report 1983, paper 1986',
      refs: ['Trefethen–Bau Lec. 35 (syllabus guide; not read for this page)', 'Saad & Schultz 1986, SIAM J. Sci. Stat. Comput. 7, 856–869 (not read; known from Zou and from Saad and van der Vorst)', 'Zou, GMRES algorithms over 35 years (arXiv 2110.04017v2)', 'Saad & van der Vorst 2000, Iterative solution of linear systems in the 20th century', 'Barrett et al., Templates, §2.3.4', 'Embree 2003, The Tortoise and the Hare Restart GMRES (the triangular example)'],
      links: { survey: ZOU, history: VDV, templates: TPL, example: EMB },
      statement: String.raw`Let $A$ be an $n\times n$ matrix and $b\neq0$. Start from $x_0=0$. Step $k$ of **GMRES** (*generalized minimal residual*) takes the vector $x_k$ of the Krylov space $\mathcal K_k=\spn\{b,Ab,\dots,A^{k-1}b\}$ with the smallest **residual** $\|b-Ax\|_2$.
Arnoldi’s method (7.3) gives an orthonormal basis $Q_k$ of $\mathcal K_k$ and a small $(k+1)\times k$ Hessenberg matrix $\tilde H_k$ with $AQ_k=Q_{k+1}\tilde H_k$. With $\beta=\|b\|$ the task becomes
$$\min_y\ \|\beta e_1-\tilde H_k\,y\|,\qquad x_k=Q_k\,y.$$
The residual **never rises**. In exact arithmetic and for **nonsingular** $A$ it is 0 after at most $n$ steps.`,
      idea: String.raw`Any $x$ in the space is $Q_ky$, and then
$$\begin{aligned}b-Ax&=\beta q_1-AQ_ky\\&=Q_{k+1}(\beta e_1-\tilde H_k\,y).\end{aligned}$$
The columns of $Q_{k+1}$ are orthonormal, so they keep lengths: a problem with $n$ rows has become one with $k+1$ rows. One plane rotation per step makes $\tilde H_k$ triangular. The product of the sines then gives the residual,
$$\|r_k\|=\beta\,|s_1s_2\cdots s_k|,$$
before $x_k$ is formed.
The spaces are nested, so the best vector of the last step is still allowed in the next: no rise. A step may gain nothing.
If the corner entry $h_{k+1,k}$ becomes 0, the space stops growing. For nonsingular $A$ it then contains the solution. For singular $A$ it may not.
A related method asks that the first $k$ entries of the small residual vanish (Galerkin, FOM). For the matrix that swaps two coordinates and $b=e_1$, its first equation is $0\cdot y=1$, which has no solution; GMRES just waits one step.`,
      caption: String.raw`**Beat the small problem:** drag the gold point, or use the sliders, and try to leave less than the solver. You cannot. The length you leave is the same in the small problem and in the full space. For the cyclic shift the best choice is $y=0$: two steps gain nothing.
**Step by step:** raise $k$ and watch $H$ gain one column per step. The cyclic shift stays flat for five steps and is solved at the sixth. Under *residual against error* the first step lowers the residual and raises the error. In the *singular* case the residual stays at 1 for ever, although a solution exists.
**400 unknowns:** a square grid with 20 × 20 inner points, each tied to its neighbours. Move $k$ and compare the two right-hand sides. From one point the solution spreads by one neighbour per step.`,
      scope: String.raw`Here $x_0=0$. For another start put $r_0=b-Ax_0$ in place of $b$ and search in $x_0+\mathcal K_k$.
Every step stores one more vector and compares the new one with all old ones. That cost is why GMRES is often restarted (7.8).
“At most $n$ steps” belongs to exact arithmetic. On the grid with $b=1$ everywhere our run falls to about $10^{-13}$ of the start by step 44 and stays there. The page recomputes $b-Ax_k$ for every value shown. Lengths on the grid map are tinted by their square root, so that small values stay visible.
Zou’s survey and Saad and van der Vorst name earlier methods with the same iterates in exact arithmetic, but with worse numerical behaviour, among them ORTHODIR, ORTHOMIN, GCR and a method of Axelsson. The triangular example is Embree’s, used there for restarting.`,
      viz: gmresViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'GMRES convergence and polynomial approximation',
      deps: ['nla-7.5'], see: ['nla-7.7', 'nla-5.5'], tags: ['krylov', 'polynomial approximation', 'normal matrices'],
      refs: ['Trefethen–Bau Lec. 35 (syllabus guide; not read for this page)', 'Nachtigal, Reddy & Trefethen 1992, How Fast are Nonsymmetric Matrix Iterations?, Theorems 2 and 3', 'Embree, How Descriptive are GMRES Convergence Bounds? (arXiv 2209.01231; first version 1999), abstract and pp. 1–3', 'Carson, Liesen & Strakoš, Towards understanding CG and GMRES through examples (arXiv 2211.00953), §3'],
      links: { 'three rival bounds': DES, 'examples': MSB, '1992 paper': NRT },
      statement: String.raw`Let $\mathcal P_k$ be the polynomials $p$ of degree at most $k$ with $p(0)=1$. In exact arithmetic the residuals of GMRES (7.5) satisfy
$$\|r_k\|=\min_{p\in\mathcal P_k}\|p(A)\,r_0\|.$$
If $A=V\Lambda V^{-1}$ is **diagonalisable** with eigenvalues $\lambda_i$, then
$$\frac{\|r_k\|}{\|r_0\|}\le\kappa(V)\min_{p\in\mathcal P_k}\max_i|p(\lambda_i)|,$$
where $\kappa(V)=\|V\|\,\|V^{-1}\|$. If $A$ is **normal**, that is, if it has an orthonormal basis of eigenvectors, then $\kappa(V)=1$ is possible, and for **each** $k$ some $r_0$ (perhaps complex) reaches the bound.
If all $\lambda_i$ lie in a disc with centre $c$ and radius $r<|c|$, the minimum is at most $(r/|c|)^k$.`,
      idea: String.raw`A vector of the Krylov space is a polynomial in $A$ times $r_0$. So the residual $r_0-Ax$ is $p(A)r_0$ with $p(z)=1-z\,q(z)$, and $p(0)=1$. GMRES chooses the best $p$ for its own $r_0$.
In the eigenbasis $p(A)$ multiplies the part along each eigenvector by $p(\lambda_i)$. So $p$ should be small on the eigenvalues, but it is pinned to 1 at the point 0. That is easy if the eigenvalues sit close together and far from 0, compared with their spread: $p(z)=(1-z/c)^k$ gives the disc rule. It is hard if they lie all around 0, for a polynomial cannot be small on a whole circle and 1 at its centre.
With $k$ at least the number of **distinct** eigenvalues, $p$ can vanish at all of them, and the bound is 0 wherever they lie (none of them being 0).
The factor $\kappa(V)$ pays for eigenvectors that are not at right angles. It can be so large that the bound says nothing.`,
      caption: String.raw`**16 on a ring:** move $k$ at $r=0.5$. Then set $k=4$ and raise $r$ through $c$. The red bound rises smoothly to 1 and stays there. The start *all ones* still gains something. Choose *worst for this k*: the blue curve now touches the red one at your step, and at the other steps it lies on or below it.
**Move them yourself:** drag the eigenvalues, or choose one by number and use its two sliders. Compare *far from 0* with *on both sides of 0*: there the bound improves only at every second step. *Around 0* is the slowest of the three.
**Not normal:** the eigenvalues stay at 1 to 2 while entries $s$ grow above the diagonal. At $s=0$ the blue curve keeps under the red one. At $s=2$ with alternating signs it hardly falls before step 8. The purple guarantee stays true and becomes useless.`,
      scope: String.raw`The best polynomial is computed here by Lawson’s reweighting. It gives a lower and an upper value; the page stops when they agree within 0.2% and shows the upper one. On a whole circle around $c$ the bound is exactly $(r/c)^k$ for $r<c$. For 16 points it is very close to it at small $k$ and lies below it near $k=16$. Shares below $10^{-13}$ are lost in rounding, so the page does not print them.
That the bound is reached for normal matrices was open for Nachtigal, Reddy and Trefethen in 1992; Carson, Liesen and Strakoš cite the later proofs. A different $r_0$ is needed for each $k$.
Being normal does not make GMRES fast. The cyclic shift in 7.5 is orthogonal, has condition number 1, and gains nothing for $n-1$ steps when $b=e_1$.
For matrices that are not normal, Embree compares three rival tools: eigenvalues with $\kappa(V)$, the field of values, and pseudospectra. In Embree’s six examples each succeeds in some cases and fails in others. The gold line is of the third kind: it bounds the points that can become eigenvalues when $A$ changes by just enough to become singular.
$\kappa(V)$ is taken for eigenvectors of length 1; another scaling could lower it somewhat. If $A$ has no full set of eigenvectors, the second formula does not apply.`,
      viz: polynomialViz,
    },
    {
      num: '7.7', kind: 'Paradox', name: 'Any GMRES convergence curve is possible',
      deps: ['nla-7.6', 'nla-5.5'], see: ['nla-7.5'], tags: ['krylov', 'nonnormal matrices', 'eigenvalues'], credit: 'Anne Greenbaum, Vlastimil Pták and Zdeněk Strakoš, 1996',
      refs: ['Golub–Van Loan ch. 11 (syllabus guide; not read for this page)', 'Greenbaum, Pták & Strakoš 1996, Any nonincreasing convergence curve is possible for GMRES, Theorem 2.1 and eqs. (3)–(10)', 'Du, Any admissible harmonic Ritz value set is possible for prescribed GMRES residual norms (arXiv 1604.06923), introduction', 'Greenbaum & Strakoš 1994 (not read; known from the 1996 paper)', 'Carson, Liesen & Strakoš (arXiv 2211.00953), §3'],
      links: { '1996 paper': GPS, 'later results': DU, examples: MSB },
      statement: String.raw`Eigenvalues bound GMRES for normal matrices (7.6). For general matrices they alone promise nothing.
Take any numbers $f_0\ge f_1\ge\dots\ge f_{n-1}>0$ and any $n$ **nonzero** complex numbers $\lambda_1,\dots,\lambda_n$, repeated or not. Then there are an $n\times n$ matrix $A$ with exactly these eigenvalues and a vector $b$ with $\|b\|=f_0$ such that GMRES (7.5), started at $x_0=0$ and run in exact arithmetic, has
$$\|r_k\|=f_k,\qquad k=0,1,\dots,n-1,$$
and $r_n=0$. So the same curve goes with *every* nonzero spectrum, and the same spectrum with *every* nonincreasing curve.`,
      idea: String.raw`Choose what each step takes away: with $f_n=0$ put
$$g_k=\sqrt{f_{k-1}^2-f_k^2}.$$
Take any orthonormal $v_1,\dots,v_n$ and $b=\sum g_kv_k$. Let $A$ send $b$ to $v_1$, then $v_1$ to $v_2$, and so on up to $v_{n-1}$. Then $A\mathcal K_k$ is the span of $v_1,\dots,v_k$. The least residual is the part of $b$ beyond $v_k$. Its squared length is $g_{k+1}^2+\dots+g_n^2=f_k^2$.
The vectors $b,v_1,\dots,v_{n-1}$ are a basis, because $g_n=f_{n-1}>0$. One thing is still free: where $A$ sends $v_{n-1}$. In this basis $A$ is a **companion matrix**, and its last column can hold the coefficients of any polynomial, so any eigenvalues. Nonzero ones are needed because $A$ must not lose the direction $b$.
For $n=3$, $f=(1,\,0.6,\,0.2)$, eigenvalues 1, 2, 3:
$$\begin{gathered}b\approx(0.8,\ 0.566,\ 0.2),\\A\approx\begin{pmatrix}0&-6.2&22.54\\1&9.394&-30.57\\0&1.2&-3.394\end{pmatrix}.\end{gathered}$$`,
      caption: String.raw`**Draw the curve:** drag the gold points, or choose a step and set its residual; the others give way so that nothing rises. Then change the six eigenvalues. The matrix changes, and the run still hits your points. The red limit tells what a normal matrix with these eigenvalues could do at worst.
**Same matrix, other b:** the random part is at 100% at first. The bars show what each step takes from $|b|^2$; they add up to 1. Lower the random part step by step. For the ring around 0 and the opening curve (*late fall*), 1% is small enough to bring the 30 curves close to the made one. For 1, 2, …, 6 they first move away from it, and only some 0.00001% brings them back: a tiny change of $b$ can change the whole run.
**Same eigenvalues, nearer to normal:** the matrix is turned into triangular form, which changes no residual. The gold diagonal holds the eigenvalues. Lower the part above it. At 0% the matrix is normal and the run keeps to the red limit. On the way down the curve need not fall evenly.`,
      scope: String.raw`The page builds $A$ and $b$ from your curve and then really runs GMRES on them. It uses $n=6$, unit vectors for $v_k$ and real matrices, so complex eigenvalues come in conjugate pairs; the theorem allows more. The *ring around 0* has the six values $\cos t\pm i\sin t$ with $t=30°,90°,150°$. Values below $10^{-4}$ lie under the chart.
The matrices are special. With the first curve and the eigenvalues 1 to 1.5, the condition number of $A$ is about 33,000. The theorem does not say that eigenvalues are useless in practice, only that they are not enough when $A$ is not normal.
A computer finds the eigenvalues of these matrices with errors. With all six equal to 1 it returned values off by about 0.006 here: a sixfold eigenvalue enlarges rounding (5.5). This is no fault of the theorem.
Greenbaum and Strakoš had shown before that any curve GMRES can produce at all occurs with any nonzero spectrum; the 1996 paper adds that every nonincreasing curve can be produced. Later authors fixed further data as well, such as Ritz values (Duintjer Tebbens and Meurant, 2012) and harmonic Ritz values (Du, 2016).`,
      viz: anyCurveViz,
    },
  ],
};
