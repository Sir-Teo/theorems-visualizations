// Numerical linear algebra, chapter 7: Krylov subspace methods (7.1–7.4; the other lessons in ch07-b.js and ch07-c.js). Views in ch07.viz.js, models in ch07a.model.shared.js.
import { sparseViz, krylovViz, arnoldiViz, ritzViz } from './ch07.viz.js';

const TMR = 'https://etna.ricam.oeaw.ac.at/vol.43.2014-2015/pp188-212.dir/pp188-212.pdf', MSB = 'https://arxiv.org/pdf/2211.00953', ZOU = 'https://arxiv.org/pdf/2110.04017', GUT = 'https://www.research-collection.ethz.ch/server/api/core/bitstreams/ffeff8d5-8ef3-4e92-b7e6-33d53c6ac774/content', VDV = 'https://dspace.library.uu.nl/bitstream/handle/1874/1861/ithistory.pdf?sequence=1', L50 = 'https://nvlpubs.nist.gov/nistpubs/jres/045/4/V45.N04.A01.pdf', ABOUT = 'https://sparse.tamu.edu/about';

export default {
  collection: 'nla', chapter: 7,
  title: 'Krylov subspace methods: Arnoldi and GMRES',
  summary: String.raw`Many large matrices are almost entirely zero, and some are known only as a routine that returns Ax. Both invite methods that use nothing but products with A. Such methods search the Krylov subspace spanned by b, Ab, A²b, …. Whether they beat a good sparse elimination depends on the problem and on the number of steps. The Arnoldi iteration builds an orthonormal basis of the space and a small Hessenberg matrix, whose eigenvalues often settle first on the outer eigenvalues of A. GMRES picks the vector of the space with the smallest residual. For normal matrices its speed is a question about polynomials on the spectrum; for others the eigenvalues alone do not decide it, and every nonincreasing residual curve can occur. Long runs cost memory and orthogonalisation. Restarts and short recurrences save both, at the price of slower, erratic or failing runs in some cases. Restarting with a filter does the same service for eigenvalues.`,
  items: [
    {
      num: '7.1', kind: 'Concept', name: 'Iterative methods and sparse matrices',
      deps: ['nla-1.11'], see: ['nla-4.10', 'nla-4.7'], tags: ['sparse matrix', 'iterative method', 'fill-in'],
      refs: ['Trefethen–Bau Lec. 32 (syllabus guide; not read for this page)', 'Saad & van der Vorst 2000, on the history', 'Gutknecht 1997, p. 296', 'SuiteSparse Matrix Collection: west0479 (A. Westerberg, 1983)'],
      links: { 'iterative solution in the 20th century': VDV, 'Lanczos-type solvers': GUT, 'west0479': 'https://sparse.tamu.edu/HB/west0479', 'licence of the matrices (CC BY 4.0)': ABOUT },
      statement: String.raw`A matrix is **sparse** if so many entries are zero that it pays to store and use only the others. With $\operatorname{nnz}$ nonzero entries and none of the $n$ rows empty, one product $Ax$ costs
$$2\operatorname{nnz}-n$$
operations, against $2n^2-n$ for a full table.
An **iterative method** solves $Ax=b$ through such products. It gives a better and better approximation and is stopped when the residual $b-Ax$ is small enough. It never needs the table, only a routine that returns $Ax$. For a symmetric positive definite $A$, $k$ steps of conjugate gradients cost
$$k\,(2\operatorname{nnz}-n+10n).$$
The fair rival is elimination that also skips zeros. It pays for **fill-in**: zeros that become nonzero on the way. Which one is cheaper depends on the fill and on $k$.`,
      idea: String.raw`**Why zeros pay.** The heat equation on a grid ties each point to its nearest neighbours only. So a row has at most 5 nonzero entries in the plane and 7 in space, however large the grid. On a 100 × 100 grid that is 49,600 of 100 million entries. The full table takes 800 MB, compressed rows 635 kB.

**One product solves nothing.** Elimination on the full table costs millions of times more than one product. That is no argument by itself: we need many products. In the plane, with 10,000 unknowns, conjugate gradients needed 305 steps in our run and about 58 million operations. A sparse Cholesky factorisation with a good order needs about 10 million. Elimination wins.

**In space the balance tips.** With 10,648 points in a cube, fill lifts elimination to 567 million operations. 85 steps cost 20 million.

**What a step can reach.** Multiplying by $A$ passes information from a point to its neighbours. After $k$ steps from zero, the approximation is a combination of $b,Ab,\dots,A^{k-1}b$. It is exactly 0 at every point more than $k-1$ links away from the points where $b$ is not 0.`,
      caption: String.raw`**One matrix:** raise the side to 100 and watch the share of nonzeros fall. Move the row: it has five entries inside the grid, three at the corners. Then switch to the chemical plant, whose rows are irregular. Replace zeros by numbers: at 66% the lists still save room for this matrix, at 67% they do not. **The whole bill:** the planar grid opens with the steps CG needed, and elimination is cheaper. Slide the steps down until iterating wins: now it stops too early. Switch to space and press the button: iterating wins there. **How far steps reach:** raise k and watch the front move by one link per step. The red error can never be below the purple curve. Then go back to k = 5 and add the long wire: the far corner is reached too. Wire the centre to all: two steps reach every point.`,
      scope: String.raw`Operations are counted, not seconds; a computer moves data more slowly than it calculates, and factors can be reused for further right sides. Storage is counted with 8 bytes per value and 4 per index. The fill was measured with one minimum-degree order (SuperLU, through SciPy) and counted for Cholesky. The numbers of steps are for one random right side and a residual of $10^{-8}$ of the start; with all entries of b equal, 187 steps suffice on the 100 × 100 grid instead of 305.
In the pattern a mark can stand for a block of up to 50 × 50 entries, so on large grids lines look thicker than they are. In the third view the temperature is shaded by its square root, and the bound speaks only of methods that start from 0 and use products with A alone. A good preconditioner, not treated here, changes both the count and the reach.
Conjugate gradients appeared in 1952. Saad and van der Vorst write that it took about 25 years to become the usual choice for its class of matrices. In exact arithmetic it ends after at most n steps, but Gutknecht calls it misleading to motivate such methods that way: they are used because far fewer steps can be enough.`,
      viz: sparseViz,
    },
    {
      num: '7.2', kind: 'Definition', name: 'Krylov subspaces',
      deps: ['nla-7.1'], see: ['nla-6.1', 'nla-3.1'], tags: ['Krylov subspace', 'basis', 'conditioning'], credit: 'named after A. N. Krylov (paper of 1931)',
      refs: ['Trefethen–Bau Lec. 32 (syllabus guide; not read for this page)', 'Embree 2003, p. 259 (polynomial form)', 'Lanczos 1950, p. 255, footnote', 'Carson, Liesen & Strakoš 2022, p. 1, footnote', 'Krylov 1931 and Luzin 1931 (not read; known through the three sources above and the Utrecht biography)'],
      links: { 'The Tortoise and the Hare Restart GMRES': 'https://personal.math.vt.edu/embree/39961.pdf', 'Lanczos 1950': L50, 'CG and GMRES through examples': MSB, 'A. N. Krylov, a short biography': 'https://webspace.science.uu.nl/~vorst102/kryl.html' },
      statement: String.raw`For a square matrix $A$ and a vector $b\ne0$, the $k$-th **Krylov subspace** is
$$\begin{aligned}\mathcal K_k(A,b)&=\operatorname{span}\{b,Ab,\dots,A^{k-1}b\}\\&=\{p(A)b:\deg p<k\}.\end{aligned}$$
Its dimension grows by exactly one per step up to a number $d\le n$, the **grade** of $b$, and then stays $d$ for ever. The grade is the least degree of a monic polynomial $p$ with $p(A)b=0$.
If $A$ is nonsingular, then
$$A^{-1}b\in\mathcal K_d(A,b).$$
If $A$ is singular this can fail, even when $Ax=b$ has solutions.
A shift does not change the space: $\mathcal K_k(A+sI,b)=\mathcal K_k(A,b)$.`,
      idea: String.raw`**Why growth stops for good.** Suppose $A^kb$ is a combination of $b,\dots,A^{k-1}b$. Multiply by $A$: the next vector is again such a combination, and so are all later ones.

**Why the solution is inside.** Take the shortest relation $c_0b+c_1Ab+\dots+A^db=0$. If $A$ is nonsingular, $c_0\ne0$; otherwise multiply by $A^{-1}$ and get a shorter relation. Solve for $b$ and multiply by $A^{-1}$: the solution is a combination of $b,\dots,A^{d-1}b$.

**Why the obvious basis is poor.** Powers often favour the dominant eigenvector (nla-6.1), so neighbours become nearly parallel. For the eigenvalues 1, 2, …, 100 and equal weights, $A^{19}b$ is still 55° away from the dominant eigenvector. Yet it is only 1.5° from $A^{18}b$. That is enough: 20 raw vectors have condition number about $10^{14}$. The space is not to blame, only its description. The next lesson builds a good one.`,
      caption: String.raw`**Arrows in space:** change the number of vectors. For the stretch they turn towards axis 1 and the angles shrink; the green dots show that nothing new comes after the third vector. Set $b_1=0$: the space is only a plane. Set b₁ back to 3 and choose the matrix that turns: the arrows keep circling instead of lining up. Now move the shift. The arrows change, but Bb stays in the orange plane. **A basis wears out:** raise k to 20. In 16 digits the computer sees only 19 directions. Take 7 digits, then the 100 values from 1 to 1.1: it goes faster. The cyclic shift is the exception: its raw vectors are perfect. **Is the solution inside?** One vector is not enough at first; add Ab and it is. Now turn b to 0° and move a to 0: solutions exist, but none in the space.`,
      scope: String.raw`The three axes are the eigenvectors of the stretching matrix; the turning matrix has only axis 3 as a real eigenvector. Powers line up with one direction only if a single eigenvalue is largest in size and b has a part along its eigenvector. The shift changes that condition: try the stretch with $s=-2$, where two eigenvalues of B have the same size.
The second view uses 100 × 100 matrices. b has equal entries for the three rows of eigenvalues, and a single entry 1 for the cyclic shift. The number of independent directions seen is the count of singular values above 100 times the rounding unit times the largest; near the limit of the digits, condition and count depend on the software in their last figures.
Krylov's paper of 1931 was about the characteristic polynomial, whose roots give the frequencies of small oscillations, not about linear systems. By the Utrecht biography the sizes in view were about 6. Lanczos wrote in 1950 that A. M. Ostrowski had pointed out parallels with Krylov and Luzin. Lanczos judged from reviews that the methods share only the point of departure, and said that the Russian papers had not been read.`,
      viz: krylovViz,
    },
    {
      num: '7.3', kind: 'Algorithm', name: 'Arnoldi iteration',
      deps: ['nla-7.2', 'nla-2.4'], see: ['nla-2.3'], tags: ['Arnoldi iteration', 'Hessenberg matrix', 'orthogonality'], credit: 'W. E. Arnoldi, 1951',
      refs: ['Trefethen–Bau Lec. 33 (syllabus guide; not read for this page)', 'Meurant 2015, pp. 188–189', 'Zou 2023, pp. 4–9', 'Carson, Liesen & Strakoš 2022, §3.3', 'Arnoldi 1951, Quart. Appl. Math. 9 (not read; known from the reference list of Lanczos 1952)', 'SuiteSparse Matrix Collection: fs_183_6 (A. Curtis, 1983)'],
      links: { 'Ritz values in the Arnoldi process': TMR, 'GMRES algorithms over 35 years': ZOU, 'CG and GMRES through examples': MSB, 'Lanczos 1950, minimized iterations': L50, 'Lanczos 1952': 'https://nvlpubs.nist.gov/nistpubs/jres/049/jresv49n1p33_A1b.pdf', 'fs_183_6': 'https://sparse.tamu.edu/HB/fs_183_6', 'licence of the matrices (CC BY 4.0)': ABOUT },
      statement: String.raw`Start with $q_1=b/\|b\|$. In step $k$ form $w=Aq_k$. For $i=1,\dots,k$ take away its part along $q_i$:
$$h_{ik}=q_i^{*}w,\qquad w\leftarrow w-h_{ik}q_i.$$
What is left has length $h_{k+1,k}=\|w\|$. If it is not 0, set $q_{k+1}=w/h_{k+1,k}$.
In exact arithmetic $q_1,\dots,q_k$ are an orthonormal basis of $\mathcal K_k(A,b)$. With these columns in $Q_k$,
$$AQ_k=Q_{k+1}\tilde H_k .$$
Here $\tilde H_k$ is $(k+1)\times k$ and upper Hessenberg: zero below the first subdiagonal. Its upper square part is $H_k=Q_k^{*}AQ_k$.
The length $h_{k+1,k}$ is 0 exactly when $k$ is the grade of $b$. Then $AQ_k=Q_kH_k$, and every eigenvalue of $H_k$ is one of $A$.`,
      idea: String.raw`**A new direction from the newest vector.** Do not form $A^kb$. Multiply the newest basis vector by $A$ instead: $q_1,\dots,q_k$ and $Aq_k$ span the same space as $b,\dots,A^kb$. Then subtract what is old. Each subtraction shortens $w$ by Pythagoras.

**The relation is only bookkeeping.** Column $k$ says that $Aq_k$ is the sum of the parts taken away and what was left. No entry can stand lower than row $k+1$. This holds in rounded arithmetic too, up to rounding errors, even when the $q$'s are no longer orthogonal.

**A zero is good news.** If nothing is left, $A$ maps the space into itself. The large problem has split off a small one.

**The price.** Each step needs one product, but all old vectors. For $k$ steps orthogonalisation costs about $2nk^2$ operations, and $k+1$ vectors must be kept. On the grid with 10,000 points, 200 steps need 18 million operations for the products and 800 million for the subtractions, and the basis fills 16 MB.`,
      caption: String.raw`**Fill the matrix H:** step on. One entry of H appears per subtraction, and the bars show how much of w is left. Take the 6 × 6 matrix, then the chain that starts at one end: for this symmetric matrix the upper corner stays 0. With the mirror-symmetric start only mirror-symmetric vectors can appear, and the machine stops at 3 of 6. **Does it stay orthogonal?** The matrix fs_183_6 opens with modified Gram–Schmidt. Choose the classical form: at k = 30 the basis is gone. Subtracting twice keeps it. Now take the random matrix and go back to the modified form: up to about k = 25 it loses orthogonality there as fast as the classical one.`,
      scope: String.raw`Here $q^{*}$ is the transpose, with complex conjugation for complex vectors. The step view uses the modified form; a remainder below $10^{-12}$ of the length of $Aq_k$ counts as 0, because rounding seldom gives a clean zero.
How much orthogonality is lost depends on the matrix; two examples prove no rule. fs_183_6 has n = 183 and condition number about $1.7\times10^{11}$ (our calculation; the collection gives the same). As in a test by Carson, Liesen and Strakoš, b is A times a constant vector. We removed 69 stored zeros. The other matrix is 2I plus random numbers of size about 0.05. The exact figures depend on the order of the operations in the computer.
A skew basis need not spoil a solution. For solving systems by GMRES, stability with modified Gram–Schmidt was proved by Paige and co-authors in 2006, after a proof for the Householder form in 1995, as Zou reports.
Arnoldi took up the “minimized iterations” that Lanczos had published in 1950.`,
      viz: arnoldiViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'How Arnoldi locates eigenvalues (Ritz values)',
      deps: ['nla-7.3'], see: ['nla-6.4', 'nla-5.10'], tags: ['Ritz values', 'eigenvalues', 'nonnormal matrices'],
      refs: ['Trefethen–Bau Lec. 34 (syllabus guide; not read for this page)', 'Meurant 2015, pp. 188–189', 'Du 2016, introduction', 'Duintjer Tebbens & Meurant 2012 (not read; known from Meurant and Du)'],
      links: { 'Ritz values in the Arnoldi process': TMR, 'prescribed harmonic Ritz values': 'https://arxiv.org/pdf/1604.06923' },
      statement: String.raw`The **Ritz values** of step $k$ are the eigenvalues of $H_k=Q_k^{*}AQ_k$. Let $k$ be at most the grade of $b$.
(a) Among all monic polynomials $p$ of degree $k$, exactly one makes
$$\|p(A)b\|$$
least: the one whose zeros are the Ritz values, counted with multiplicity.
(b) If $H_ky=\theta y$ with $\|y\|=1$ and $x=Q_ky$, then
$$\|Ax-\theta x\|=h_{k+1,k}\,|y_k|,$$
where $y_k$ is the last entry of $y$.
(c) If $A$ is **normal**, some eigenvalue lies within this residual of $\theta$. For other matrices it can be much farther away.
Often the outer, well separated eigenvalues are found first. That is a tendency, not part of the theorem.`,
      idea: String.raw`**Why (a).** A monic $p$ gives $p(A)b=A^kb-{}$(a vector of $\mathcal K_k$). So the least size is the distance from $A^kb$ to the space. It is reached when $p(A)b$ is perpendicular to the space, $Q_k^{*}p(A)b=0$. By the Arnoldi relation this says $p(H_k)e_1=0$. For a Hessenberg matrix without zeros under the diagonal only the characteristic polynomial does that.

**Why outer values come first.** In a normal matrix $p$ must be small where $b$ has weight. Far from the middle a monic polynomial grows fast, so a zero is worth most near an isolated outer eigenvalue. In a crowd one zero serves many eigenvalues at once, and sits between them.

**Why the residual needs no big vector.** The part of $Ax$ outside the space is $h_{k+1,k}\,y_k\,q_{k+1}$, and nothing else.

**How badly it can go.** For suitable matrices all Ritz values of all steps can be prescribed, whatever the eigenvalues are. We built one with the values 5; then 4, 6; then 3, 5, 7; then 2, 4, 6, 8; and at step 5 the true eigenvalues 1, 1.1, 1.2, 1.3, 1.4.`,
      caption: String.raw`**Watch them land:** slide k up from 1. The isolated value 1.2 turns green first, at k = 12, then both ends of the crowd; the middle stays loose. Watch eigenvalue 1, then 50. Next take the random matrix with a push, whose outlier comes first as well. The cyclic shift breaks the habit: all Ritz values sit at 0 until step 8 finds everything. In the matrix made to order they mislead up to the last step. **The best polynomial:** move a zero either way and the size grows. Put the zeros back to 0.00. With b on four eigenvalues only and degree 4, the size falls to 0. **Small residual, wrong value:** at g = 0 no dot leaves the green half. Raise g to 0.5: most dots turn red.`,
      scope: String.raw`The row of values is a diagonal matrix with 99 equal steps from 0 to 1 and the number 1.2; b has equal entries. The random matrix has 100 × 100 normal random entries of size about 0.1, plus 0.02 in every place. Its outlier is about 2.03, and in our run the error fell to about $5\times10^{-4}$ at step 10 and $2\times10^{-7}$ at step 20. In the last view A has 40 eigenvalues from −1 to 1 on the diagonal and one number g above each.
“Found” means nearer than $10^{-6}$. Only this page can say so, because it knows the eigenvalues; in practice one has the residual. For normal A all Ritz values lie in the convex hull of the eigenvalues; for any A they lie in the field of values, the set of all $x^{*}Ax$ with $\|x\|=1$.
A repeated eigenvalue of a diagonalisable matrix shows up only once in exact arithmetic. The basis is orthogonalised twice here, so that lost orthogonality plays no part. Do not confuse (a) with GMRES: there $p(0)=1$ is asked instead of a leading 1, and the zeros are other numbers, the harmonic Ritz values. That every behaviour of Ritz values is possible was shown by Duintjer Tebbens and Meurant (2012), as Meurant reports; the 5 × 5 example is our own.`,
      viz: ritzViz,
    },
  ],
};
