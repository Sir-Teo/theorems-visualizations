// Complexity, chapter 7: 7.5, 7.6 and 7.7. Views in ch07b.viz.js, models in ch07b.model.shared.js.
import { fktViz, isolationViz, parityViz } from './ch07b.viz.js';

const AB = 'https://theory.cs.princeton.edu/complexity/book.pdf', JERRUM = 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter1.pdf', RST = 'https://arxiv.org/abs/math/9911268', KENYON = 'https://arxiv.org/abs/0910.3129', OEIS = 'https://oeis.org/A004003', MVV = 'https://people.eecs.berkeley.edu/~vazirani/pubs/matching.pdf', FORTNOW = 'https://theoryofcomputing.org/articles/v005a007/v005a007.pdf', BDH = 'https://people.csail.mit.edu/shaih/pubs/01perm.pdf';

export default {
  collection: 'cplx', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Algorithm', name: 'FKT: counting perfect matchings of planar graphs',
      deps: ['cplx-7.4', 'graph-4.2.9'], see: ['comb-3.14', 'comb-3.6', 'cplx-5.7', 'graph-4.4.6'], tags: ['counting', 'planar graphs', 'Pfaffian'], credit: 'Kasteleyn, 1961 and 1963; Temperley & Fisher, 1961',
      refs: ['Arora–Barak ch. 17 (syllabus guide; not read for this page)', 'Jerrum, Counting, Sampling and Integrating, ch. 1, Theorems 1.11 and 1.14, Lemma 1.13', 'Robertson, Seymour & Thomas, Permanents, Pfaffian orientations, and even directed circuits, Annals of Math. 150 (1999), 1.1–1.3 and 6.3', 'Kenyon, Lectures on dimers, §3', 'OEIS A004003 (domino tilings of a 2n × 2n square)', 'Kasteleyn 1961, 1963; Temperley & Fisher 1961; Fisher 1961; Little 1975 (not read; known from the works above)'],
      links: { 'Jerrum’s chapter': JERRUM, 'beyond planar graphs': RST, 'Kenyon’s lectures': KENYON, 'tiling numbers': OEIS },
      statement: String.raw`A **perfect matching** of a graph pairs up all its points along edges. Counting them is #P-complete already for bipartite graphs, where the number is a permanent (lessons 7.3 and 7.4). For planar graphs it is easy.

Give every edge an arrow and form the matrix with $a_{ij}=1$, $a_{ji}=-1$ for an arrow $i\to j$, and $0$ where there is no edge.

**Theorem (Kasteleyn).** Let a connected graph be drawn in the plane without crossings. If every *inner* face has an odd number of arrows that run clockwise along its boundary, then the number $m$ of perfect matchings is
$$m=\sqrt{\det A}.$$
**Every planar graph has such arrows**, and they are found in polynomial time. The outer face carries no condition. Separate parts of a graph are treated one by one.`,
      idea: String.raw`**The signs.** For a skew-symmetric matrix the determinant is a square, $\det A=\operatorname{Pf}(A)^2$. The Pfaffian has exactly one term for each perfect matching, and it is $+1$ or $-1$. So everything depends on making all signs equal.

**Two matchings.** Lay one over the other. They share some edges, and the rest forms cycles of even length. Each cycle with an *odd* number of arrows one way round leaves the two signs equal; each cycle with an even number turns them against each other.

**From cycles to faces.** Take a cycle with $c$ clockwise arrows and $v$ points inside. Add up the clockwise arrows of the $f$ faces inside it, all odd, so the sum has the parity of $f$. An inner edge is counted once, for it is clockwise in just one of its two faces. With $e$ inner edges, $f\equiv c+e$. Euler’s formula gives $e=v+f-1$. Hence
$$c+v\ \text{ is odd.}$$
If the cycle comes from two perfect matchings, the points inside are paired among themselves, since no edge may cross the cycle. So $v$ is even and $c$ is odd.

**Finding the arrows.** Orient a spanning tree in any way. The other edges form a tree in the dual graph, rooted at the outer face. Peel its leaves: a leaf is a face with one free edge, and that edge gets the arrow that makes the face odd. Then a determinant takes $O(n^3)$ arithmetic steps on whole numbers of polynomial length.

**Why $K_{3,3}$ fails.** Give the nine entries any signs. Each entry occurs in two of the six terms, so in the product of all six terms the entries cancel. What stays is the product of the signs of the six permutations, which is $-1$. Six equal signs would give $+1$. So the terms never agree, and $\lvert\det\rvert$ is 0 or 4, never 6.`,
      caption: String.raw`**Orient, then count:** the board opens with all arrows set. *One step* starts again from the bare graph; go on pressing and watch faces close one after another. Then change the graph: click a point or an edge to remove it, or a cell to give it a diagonal (or use the slider and *Change this place*). An edge or diagonal needs both its end points. The two counts keep agreeing. With 8 points on a side, cut two opposite corners: the count drops from 12,988,816 to 0, because every edge joins a dark and a light square and two squares of one colour are gone. Restore one corner and remove its neighbour corner instead: 2,436,304.

**Why it works:** each small square is one perfect matching with its sign. Two of them lie on the graph as gold and pink bands; where they differ, the colours take turns round a cycle. Reverse an arrow: one or two faces turn red, every matching that uses this edge changes its sign, and the root of the determinant falls below the count.

**Beyond the plane:** $K_{3,3}$ cannot be drawn without crossings. Try to find signs that give 6. Then take away one edge, or choose the Heawood graph, which is not planar either: there *all plus* already counts correctly.`,
      scope: String.raw`Planarity is **sufficient, not necessary**. For bipartite graphs Little’s theorem gives the exact limit: good signs exist unless the graph contains $K_{3,3}$ in a special sense. Its edges may be replaced by paths with an even number of points, and the rest of the graph must have a perfect matching of its own. The Heawood graph passes this test although it is not planar. Robertson, Seymour and Thomas, and independently McCuaig, showed that good signs can be recognised in polynomial time for bipartite graphs. Jerrum’s book of 2003 calls the question open for general graphs; we did not check later work.

That no signs work for $K_{3,3}$ does not say that its six matchings are hard to count. It says that this *method* fails.

An even number of clockwise arrows on some cycle does no harm if the cycle never arises from two perfect matchings, for instance because an odd number of points lies inside.

On the page the root of the determinant is the Pfaffian, found by elimination modulo two primes. That is exact, since the counts here stay far below half the product of the primes. The second number is found without signs or determinant: pair the first free point in all ways and remember the situations already met. All counts are our own computation; for the full boards they agree with the published numbers of domino tilings (36; 6,728; 12,988,816). For the fullerene, 12,500, we read no published value.

The names: Kenyon calls the method Kasteleyn–Temperley–Fisher. That the discoveries of 1961 were independent is the usual account; we found no primary source for it.`,
      viz: fktViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Valiant–Vazirani isolation lemma',
      deps: ['cplx-5.1', 'toc-13.4', 'prob-2.1.3a'], see: ['cplx-5.2', 'cplx-5.7', 'cplx-6.4', 'algo-5.15', 'algo-12.2'], tags: ['randomised reductions', 'hashing', 'unique solutions'], credit: 'Valiant & Vazirani, 1986; isolating lemma with weights: Mulmuley, Vazirani & Vazirani, 1987',
      refs: ['Arora–Barak ch. 17 (syllabus guide; read for this page: web draft of January 2007, ch. 9, Theorem 9.15, Lemma 9.16 and Remark 9.17)', 'Mulmuley, Vazirani & Vazirani, Matching is as easy as matrix inversion, STOC 1987, Lemma 1 and p. 351', 'Valiant & Vazirani, NP is as easy as detecting unique solutions, 1986 (not read; known from the two works above)'],
      links: { 'Arora and Barak, draft': AB, 'random weights': MVV },
      statement: String.raw`Does it help to know that a formula has *at most one* solution? Not much:

**Theorem (Valiant–Vazirani).** A randomised polynomial-time algorithm turns every formula $\varphi$ in $n$ variables into a formula $\psi$ such that

- if $\varphi$ is unsatisfiable, $\psi$ is always unsatisfiable;
- if $\varphi$ is satisfiable, $\psi$ has **exactly one** solution with probability at least $\frac1{8n}$.

It guesses $k$ uniformly from $2,\dots,n+1$ and adds $k$ random parity constraints: each picks every variable with chance $\frac12$ and asks that the sum of the picked ones be a random bit, modulo 2.

**Core lemma.** Let $S$ be the set of solutions. If $2^{k-2}\le\lvert S\rvert\le2^{k-1}$, exactly one member of $S$ survives with probability at least $\frac18$.

So a polynomial-time algorithm that tells “no solution” from “exactly one” would give NP = RP.`,
      idea: String.raw`**One constraint halves.** A fixed assignment obeys a random constraint with chance $\frac12$. Two different assignments differ in some variable; whether that variable is picked decides whether their sums agree, and the random right-hand side makes the rest uniform. So *both* obey with chance $\frac14$: the survivals are **pairwise independent**. That is all the proof needs.

**Counting survivors.** Put $p=2^{-k}$ and let $N$ be the number of survivors. The number $N-N(N-1)$ is 1 for $N=1$ and at most 0 for every other $N$. Take expectations:
$$\begin{aligned}\Pr[N=1]&\ge\lvert S\rvert p-\lvert S\rvert(\lvert S\rvert-1)p^2\\&\ge t-t^2,\qquad t=\lvert S\rvert p.\end{aligned}$$
In the good range $\frac14\le t\le\frac12$ this is at least $\frac3{16}$, a little better than the $\frac18$ of the lemma.

**The guess.** Nobody knows $\lvert S\rvert$. But one of the $n$ values $2,\dots,n+1$ is good, and the guess hits it with chance $1/n$. The loss is real for this method: with a single solution the exact chance is $\bigl(\frac12-2^{-n-1}\bigr)/n$.

**Back to a formula.** A parity of many variables is written with helper variables for the partial sums. They are determined by the others, so the number of solutions does not change.

**Repeat.** After $t$ rounds at least one $\psi$ has a single solution with chance at least $1-(1-\frac1{8n})^t$. About $8n$ rounds bring this to 63%.`,
      caption: String.raw`**Random parity constraints:** every cell is one assignment, a dot is a solution. Raise $k$ from 0 and watch each constraint strike out about half of the cells. The bars are the exact law of the number of survivors over all possible constraints; the dots test it with 1,000 other draws. Switch *random right-hand sides* off, choose *my own choice*, and raise $k$ to 7: the assignment 000000 can never be struck out. Compare also four solutions that form a subspace (dimension 2) with four of your own that do not: the law depends on the shape of $S$, not only on its size.

**Guess k, and repeat:** the bars show the chance of exactly one survivor for each $k$; gold marks the good range. The blue line is the mean over the guesses, the dashed line what the theorem promises. Raise the number of rounds. With 40 clauses there may be no solution left, and then no number of rounds produces one.

**The other lemma:** draw new weights until two sets tie for the lightest. Lower $W$ and ties become frequent; at $W=1$ all sets of these families tie.`,
      scope: String.raw`**Two results share a name.** The theorem above uses parity constraints. The **isolating lemma** of Mulmuley, Vazirani and Vazirani is another statement: give $n$ elements independent random weights from $1,\dots,2n$; then in *any* non-empty family of sets the lightest set is unique with probability at least $\frac12$. Reason: fix all weights but that of $x$. Only one value of the last weight can make “with $x$” and “without $x$” tie. That has chance at most $\frac1W$ for weights up to $W$, and over all elements at most $\frac nW$. Its authors say that it yields a simpler proof of the theorem of 1986.

The $\frac1{8n}$ includes the guess of $k$, and it bounds the chance of *exactly one* survivor, not of at least one. The error is one-sided. The theorem does not show that unique solutions are NP-hard in the usual, deterministic sense: the reduction is random. Nor does it find the size of $S$.

**What the right-hand sides do.** If they are all 0, two different non-zero assignments still obey independently, so nothing changes when $000000$ is not a solution. But the zero assignment is never struck out: its chance is 1, not $2^{-k}$, and the proof as written does not cover it. Isolation does not suffer in the good range. There the chance of exactly one survivor is then above $\frac12$, since the other solutions all fall with chance at least $1-(\lvert S\rvert-1)2^{-k}$; with random right-hand sides it is at most $\lvert S\rvert2^{-k}\le\frac12$.

The page has $n=6$ and lists all 64 assignments, which the algorithm never does; it only writes the constraints down. The exact laws come from all 2,825 linear subspaces of the 6-bit words. “A round” means one guess of $k$ with new constraints. In all sets we tried the exact chance was well above the promise of $\frac1{48}$; the least was 0.082, for a single solution.`,
      viz: isolationViz,
    },
    {
      num: '7.7', kind: 'Definition', name: '⊕P (parity P)',
      deps: ['cplx-7.1', 'cplx-7.6', 'cplx-5.4'], see: ['cplx-5.2', 'cplx-7.5', 'algo-12.2'], tags: ['counting', 'parity', 'amplification'], credit: 'Papadimitriou & Zachos, 1983 (⊕P with a ⊕P oracle)',
      refs: ['Arora–Barak ch. 17 (syllabus guide; read for this page: web draft of January 2007, ch. 9, Definitions 9.13–9.14 and pp. 180–182)', 'Fortnow, A simple proof of Toda’s theorem, Theory of Computing 5 (2009), Theorem 3.2 and Lemma 3.4', 'Ben-Dor & Halevi, Zero-one permanent is #P-complete, a simpler proof, p. 2', 'Papadimitriou & Zachos 1983 (not read; known from Fortnow)'],
      links: { 'Arora and Barak, draft': AB, 'Fortnow’s article': FORTNOW, 'permanent modulo k': BDH },
      statement: String.raw`A language $L$ is in $\oplus\mathrm P$ (“parity P”) if some nondeterministic polynomial-time machine has, on input $x$, an **odd number of accepting paths exactly when** $x\in L$. It is the last binary digit of a #P function, a decision problem.

$\oplus$SAT asks whether a formula has an odd number of satisfying assignments. It is complete for $\oplus\mathrm P$ under many-one reductions, because the reduction from machines to formulas keeps the number of solutions.

Counts can be calculated with. Write $\#A$ for the number of models of $A$. For formulas in separate variables one can build
$$\begin{aligned}\#(A\cdot B)&=\#A\cdot\#B,\\ \#(A+B)&=\#A+\#B,\end{aligned}$$
and $A+1$ has one model more than $A$. In terms of “odd”:
$$\begin{aligned}\text{and:}&\ A\cdot B\\\text{not:}&\ A+1\\\text{or:}&\ (A+1)(B+1)+1.\end{aligned}$$`,
      idea: String.raw`**One path, one bit.** Add or remove a single solution and the parity always turns over. The bit “is there any solution?” changes only between 0 and 1 solutions. Neither bit gives the other: 2 solutions are even but not none.

**The rules.** $A\cdot B$ means “$A$ on its variables and $B$ on others”: every pair of models is a model. $A+B$ uses a new selector variable: at 0 it asks for $A$, at 1 for $B$, and variables that one side does not use must be held at 0. A product is odd only if all factors are odd, and adding 1 swaps odd and even. So $\oplus\mathrm P$ is closed under “not”, “and”, “or”. With many tries,
$$1+\prod_{i}(1+\#A_i)$$
is odd exactly if some $\#A_i$ is odd, and the formula is only about as long as all $A_i$ together. Counts 2, 3, 4 give $1+3\cdot4\cdot5=61$, odd; 2, 4, 6 give $1+3\cdot5\cdot7=106$, even. More is true: a $\oplus\mathrm P$ machine that may ask a $\oplus\mathrm P$ oracle is no stronger than $\oplus\mathrm P$ (Papadimitriou and Zachos).

**With Valiant–Vazirani.** Lesson 7.6 turns a satisfiable formula into one with an odd count with chance at least $\frac1{8n}$, and an unsatisfiable one never. A majority vote over many tries could then nearly always say “no”, for the chance may be far below one half. The right rule is “accept if *any* try is odd”. After $t$ tries it errs with chance at most $(1-\frac1{8n})^t$, and only on satisfiable formulas; $t$ of the order of $n$ is enough. By the “or” rule all tries fit into *one* parity question. So a polynomial-time algorithm for $\oplus$SAT would give NP = RP.`,
      caption: String.raw`**One path, one bit:** the row in the middle holds the 16 assignments of a formula; the picture opens after four changes by hand. Above it, a gate + gives 1 if exactly one of its two inputs is 1, so the root says “odd”; below it, a gate ∨ gives 1 if at least one input is. Click an assignment, or use the slider and *Switch this path*: the upper root turns every time, the lower one hardly ever. Type another formula with & | ! ^ and brackets. Then add a variable that the formula ignores: every solution doubles, and the parity bit is 0 for good.

**Combine formulas:** each cell is one model of the built formula, and cells are tied in pairs. A cell left over means odd. Set the models of A and B and compare the count with the table of parities. *A + B* is not “or”.

**What repetition can do:** the squares are the tries of one series, the bars count how many of 1,000 other series are accepted. At the start a try answers “odd” with chance $p=0.2$ if there are solutions, and never if there are none. Raise the tries: “one odd answer is enough” succeeds. Choose “more than half are odd”: the more tries, the worse. Now go back to “one odd answer” and set $q=0.05$. With 50 tries even an input without solutions is accepted 92 times in 100, because errors on that side pile up too. “Share above $(p+q)/2$” repairs that, as long as $p>q$.`,
      scope: String.raw`**How hard is ⊕P?** “Parity is easier than counting” and “parity is as hard as NP” both say too much. If $\oplus\mathrm P=\mathrm P$, then NP = RP, by the randomised route above. That it would give P = NP is not known (Arora and Barak, p. 180). Toda’s theorem (7.8) starts from the same route.

**Some parities are easy.** Modulo 2 the signs $+1$ and $-1$ are the same. So the permanent equals the determinant modulo 2, and the parity of the number of perfect matchings of a bipartite graph is found by elimination, although the number itself is #P-complete to compute. For every fixed modulus that is not a power of two the permanent is NP-hard under randomised reductions (a result of Valiant and Vazirani, as cited by Ben-Dor and Halevi).

**Repetition** needs a difference between $p$ and $q$ that is known and not too small. If $p=q$, no rule can tell the inputs apart. If the difference is $g$, the number of tries grows like $1/g^2$ in general. When $q=0$ and $p$ is small, about $1.1/p$ tries reach the level $\frac23$ ($1/p$ tries give at least 63%), and a few times $1/p$ make the error small. The numbers $p$ and $q$ on the page are free; only $q=0$ and $p\ge\frac1{8n}$ come from the theorem. The tries must use fresh random bits.

In the draft of Arora and Barak the number of tries for one step of Toda’s theorem is printed as proportional to $\log n$ (p. 182). With a success chance of $\frac1{8n}$ it must be proportional to $n$; the argument is otherwise unchanged, and the number stays polynomial.

The trees have 16 leaves, a real computation has exponentially many. The pictures count by listing, which is no algorithm for ⊕SAT.`,
      viz: parityViz,
    },
  ],
};
