// Computational Complexity, chapter 7: lessons 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js.
import { classViz, pathsViz, gadgetViz, detViz } from './ch07.viz.js';

const AB = 'https://theory.cs.princeton.edu/complexity/book.pdf', J2 = 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter2.pdf', NV = 'https://arxiv.org/abs/2012.03367', BANN = 'https://arxiv.org/abs/2506.06716', BDH = 'https://people.csail.mit.edu/shaih/pubs/01perm.pdf', DELL = 'https://arxiv.org/abs/1206.1775', AAR = 'https://arxiv.org/abs/1109.1674';
const TIANHE = 'https://arxiv.org/abs/1606.05836', LM = 'https://arxiv.org/abs/1904.06229', BJ = 'https://arxiv.org/abs/1211.0391', ALPER = 'https://arxiv.org/abs/1505.02205', YABE = 'https://arxiv.org/abs/1504.00151', HI = 'https://arxiv.org/abs/1410.8202', WIKI = 'https://en.wikipedia.org/wiki/Computing_the_permanent';
const CLAUDE = 'https://raw.githubusercontent.com/anthropics/formal-math/918c8e2778/vp-vnp/README.md', OPENAI = 'https://raw.githubusercontent.com/openai/math/main/lean/docs/379.md', ODON = 'https://www.cs.cmu.edu/~odonnell/some_eth_false_exposition.pdf';
const GUIDE = 'Arora–Barak ch. 17 of the published book (syllabus guide; read here as chapter 9 of the authors’ web draft of 8 January 2007)', V79A = 'L. G. Valiant, The complexity of computing the permanent, Theoret. Comput. Sci. 8 (1979) 189–201 (not read; known from Ben-Dor & Halevi and from Arora–Barak)', V79B = 'L. G. Valiant, The complexity of enumeration and reliability problems, SIAM J. Comput. 8 (1979) (not read; known from Arora–Barak and from Bannach et al.)';

export default {
  collection: 'cplx', chapter: 7, title: 'Counting complexity',
  summary: String.raw`How many solutions are there? This question seems much harder than whether there is one. The class #P collects such counting functions. Counting the models of a formula is complete for it, and so is the permanent of a 0/1 matrix, although it is easy to decide whether that permanent is zero. The determinant, which differs only by signs, is fast and counts the perfect matchings of planar graphs. Random parity conditions can single out one solution, and the class ⊕P keeps only the last bit of a count; from these two ideas grows Toda’s theorem: exact counting is at least as powerful as the whole polynomial hierarchy. Approximate counting is much cheaper: random hashing and an NP oracle are enough, and for permanents of non-negative matrices randomness alone. The last lesson shows that a program which is right on most matrices over a large prime field can be used to find the permanent of every matrix.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'The class #P', deps: ['toc-12.11'], see: ['cplx-3.1', 'comb-3.1'], tags: ['counting', '#P', 'satisfiability'],
      credit: 'L. G. Valiant, in two papers of 1979',
      refs: [GUIDE, 'Jerrum, Counting, Sampling and Integrating, ch. 2', 'Newman & Vardi 2020, §2', 'Bannach, Demaine, Gomez & Hecher 2025, introduction', V79A, V79B],
      links: { 'Arora and Barak, draft (chapter 9)': AB, 'Jerrum, chapter 2': J2, 'Newman and Vardi': NV, 'Bannach, Demaine, Gomez and Hecher': BANN },
      statement: String.raw`A function $f$ from strings to whole numbers $0,1,2,\dots$ is in **#P** (“sharp P”) if there are a polynomial $p$ and a polynomial-time checker $M$ with
$$\begin{aligned}f(x)=\#\{\,y\in\{0,1\}^{p(|x|)} :\ &\\ M(x,y)=1\,\}&\end{aligned}$$
for every $x$. The strings $y$ with $M(x,y)=1$ are the **solutions** of $x$. Equivalently, $f(x)$ is the number of accepting paths of a polynomial-time nondeterministic machine on input $x$.

**Example.** #SAT takes a Boolean formula with $n$ variables and returns the number of its **models**, the settings that make it true. It is in #P: $y$ is a setting, and $M$ evaluates the formula.

The members of #P are functions with numbers as values, not yes/no problems. The matching decision problem asks only whether $f(x)>0$, and it lies in NP.

FP is the class of functions computable in polynomial time. If every function in #P is in FP, then P = NP. The converse is not known.`,
      idea: String.raw`**Deciding against counting.** A search may stop at the first model. A count may not: an unchecked setting could still add 1. Checking one by one is only the naive method, though. The second and third modes show that better methods sometimes exist and sometimes are not known.

**Why #P = FP gives P = NP.** Compute $f(x)$ and see whether it is zero.

**Easy to decide, in general hard to count.** A DNF is an “or” of terms, each term an “and” of literals (letters or negated letters). Any term without a letter and its own negation can be made true at once. Counting is as hard as #SAT: if $\varphi$ is a CNF formula with $n$ letters, then $\lnot\varphi$ is a DNF by De Morgan’s rules, and
$$\#\varphi = 2^n-\#(\lnot\varphi).$$
One count and one subtraction solve #SAT. By 7.2, #DNF is therefore #P-complete, under Turing reductions. Cycles are another case: a directed graph can be tested for a cycle in linear time, yet a polynomial-time count of its simple cycles would give P = NP. Replace each edge by a ladder with $2^m$ routes. A simple cycle of length $\ell$ becomes $2^{m\ell}$ cycles, so for $m > n\log_2 n$ the size of the count reveals whether some cycle visits all $n$ vertices.

**Easy to count.** Take one letter per vertex and a clause $(\lnot x_i\vee\lnot x_j)$ per edge. The models are the independent sets: sets of vertices with no edge inside. Go through the vertices in order and keep a table with one row for each choice on the vertices that still have a neighbour to come. On a path one vertex is remembered, so two rows are enough, and the counts are $2,3,5,8,13,21,\dots$, Fibonacci numbers. The rows for the next vertex come from the rows before: leave it out, or put it in where no chosen neighbour forbids it. Extra edges usually make the table grow.`,
      caption: String.raw`**Count a typed formula:** type with letters, & (and), | (or), ! (not), ^ (exclusive or), a hyphen followed by > (implies), and brackets; at most ten different letters. Drag “assignments checked” from 0. The orange mark is the first model, where the yes/no question is settled; the count goes on to the last cell. Try the three examples: with **one model** the first model is the last cell, and with **no model** even the yes/no question needs the whole table (by this method).

**An “or” of terms** is easy to decide and in general hard to count. “Hard” is said of all formulas of this kind together, as the number of letters grows; the small one shown is counted at once. There are 256 settings of eight letters. The outlined term shows a model without any search. Adding the sizes of the terms counts the purple cells more than once. The plot corrects this by inclusion–exclusion (subtract pairs, add triples, …). Add terms and watch the number of sets of terms, $2^m-1$.

**A path with extra edges** is easy to count while few vertices must be remembered. Under the path stands the table itself: one green row for each choice on the gold vertices, with its number of models. Move “vertices done”: the last line tells how the next vertex changes the count. With no extra edges the table keeps 2 rows until the last vertex. Raise “extra edges”: orange arcs force the method to remember more gold vertices, and the green bars grow overall. A single new edge can also shrink them, because it forbids some choices without adding a remembered vertex. The red line is the plain search.`,
      scope: String.raw`**What the picture shows.** Growth of three particular methods on small cases. That is no lower bound: a finite run cannot show that no faster method exists. The table of the third mode depends on the order of the vertices as well as on the graph.

**Not every count is hard.** Spanning trees (a determinant) and perfect matchings of planar graphs can be counted in polynomial time. Nor is it known that every NP-complete problem has a #P-complete count: Jerrum’s lecture notes conjecture that the answer is no. A proof of “no” would need an assumption, because if #P = FP every function in #P is trivially complete.

**Two literals are enough for hardness.** Deciding 2-SAT is easy, but #2-SAT is #P-complete, already for clauses without negations; Bannach and others credit this to Valiant. So the third mode’s general problem, any graph allowed, is hard as well: exchange every letter for its negation.

**Left out.** Conditional running-time bounds for counting that rest on the exponential time hypothesis are not quoted. Disproofs of that hypothesis were claimed in October 2026 (by OpenAI and by Anthropic) and were still under expert review in the sources read; not checked here. #P-completeness does not depend on it.

The random terms and extra edges come from a seeded generator; all counts are exact.`,
      viz: classViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: '#SAT is #P-complete', deps: ['cplx-7.1', 'toc-13.4'], see: ['cplx-4.7', 'cplx-2.1'], tags: ['#P-completeness', 'parsimonious reductions', 'Cook–Levin'],
      credit: 'L. G. Valiant, 1979, with the Cook–Levin construction',
      refs: [GUIDE + ', Definition 9.5 and Theorem 9.7', 'Jerrum, Counting, Sampling and Integrating, ch. 2, pp. 13–19 and Exercise 2.5', 'Ben-Dor & Halevi 1995 (on kinds of reductions)', V79B],
      links: { 'Arora and Barak, draft (chapter 9)': AB, 'Jerrum, chapter 2': J2, 'Ben-Dor and Halevi': BDH },
      statement: String.raw`A function $f$ is **#P-complete** if it is in #P and every $g$ in #P can be computed in polynomial time by a machine that may ask for values of $f$ (a *Turing reduction*).

**Theorem.** #SAT is #P-complete. The reduction is even **parsimonious**, which means that it keeps the count: for every $g$ in #P there is a polynomial-time map $x\mapsto\varphi_x$ into CNF formulas with
$$g(x)=\#\varphi_x,$$
where $\#\varphi$ is the number of satisfying assignments of $\varphi$.
The same holds with exactly three literals in each clause (#3SAT).

The matching is one to one between **accepting** paths of the machine for $g$ and **satisfying** assignments of $\varphi_x$. Rejecting paths and falsifying assignments have no partner. Hence a polynomial-time algorithm for #SAT exists exactly if every function in #P is computable in polynomial time.`,
      idea: String.raw`**The formula writes down a run.** Let the machine take $T$ steps, with at most two options at each. Use letters for “cell $i$ holds symbol $s$ at time $t$”, “the head is at $i$ at time $t$”, “the state is $q$ at time $t$”, and one **choice bit** per step. The clauses say: each cell holds exactly one symbol at each time, and there is one head position and one state; row 0 is the start; row $t+1$ follows from row $t$ and the choice bit; cells away from the head do not change; the last state accepts. This takes polynomially many clauses.

**Why the count is kept.** Row 0 is fixed. If row $t$ and choice bit $t$ are fixed, the clauses force every letter of row $t+1$. So an assignment is known once its choice bits are known, and different runs give different assignments. One detail matters: at a step without a choice the bit must be **set to 0**. If it is left free, the formula is still satisfiable exactly when it should be, but each accepting path gets $2^k$ assignments, $k$ being its number of idle bits. That is good enough for NP-completeness and wrong for counting.

**Down to three literals.** The textbook split replaces $(x_1\vee x_2\vee x_3\vee x_4)$ by $(x_1\vee x_2\vee z)(\lnot z\vee x_3\vee x_4)$. If the left and the right half are both true, then $z$ may be 0 or 1, so 15 models become 24. Add clauses that **define** the new letter,
$$z\leftrightarrow(x_3\vee x_4),$$
namely $(z\vee\lnot x_3)(z\vee\lnot x_4)$, and only one value fits. For longer clauses define $z_i\leftrightarrow(x_{i+2}\vee z_{i+1})$ in the same way; the last one is defined by the last two letters. Shorter clauses are filled up by repeating a literal.`,
      caption: String.raw`**Paths ↔ assignments:** on the left, the tree of all runs of a small machine that marks 1s of its input. On the right, every satisfying assignment of the formula built from it, found by a search that knows nothing about paths; the squares are its choice bits. Lines join an assignment to the run it describes. Pick an assignment and read its letters as a run in the table (␣ is a blank cell). Change the machine and the input; for 00000 there is no accepting path and no satisfying assignment, and the table shows the rejected run. Go back to an input with an accepting path, such as 10110, and switch **off** “set idle choice bits to 0”: each accepting path now has several partners, and the count is wrong.

**Splitting long clauses:** each square is one setting of the $x$, and its number tells how many settings of the $z$ make all short clauses true. The middle panel shows the clause, its replacement and every setting of the $z$. Move the $z$ slider and see which short clauses fail (marked ✗). With the textbook split some models have several partners and others one, so dividing cannot repair the count. The count-keeping split gives exactly one. Filling $(x_1\vee x_2)$ as $(x_1\vee x_2\vee z)(x_1\vee x_2\vee\lnot z)$ doubles the count, evenly.`,
      scope: String.raw`**Two kinds of reduction.** Completeness for #P is normally defined with Turing reductions, as here. Parsimonious maps are a stronger, extra property. Not every #P-complete function can have them unless P = NP. Our argument: whether the permanent of a 0/1 matrix is zero is a matching question, solved in polynomial time; a parsimonious map from #SAT to such permanents would decide SAT.

**Counting is about the chosen solutions.** The count belongs to the checker. Another checker for the same yes/no problem may accept a different number of strings.

**The example.** Five input symbols and six steps. Its machines only move right, which keeps the table small; the construction handles both directions. A finite check illustrates the theorem; the proof is the argument above. It needs the machine’s running time to be bounded by a polynomial that can be computed in advance.

**Sources.** That the reduction can be made to keep counts is in Arora–Barak and Jerrum. The clauses for the three-literal step are ours, checked by listing all settings for $k=4$ to $7$: textbook counts 24, 82, 280 and 956 against the true 15, 31, 63 and 127. toc 13.4 (Cook–Levin) is planned and not written yet, so what is needed from it is explained here.`,
      viz: pathsViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Valiant: the permanent is #P-complete', deps: ['cplx-7.2'], see: ['comb-3.6', 'cplx-6.11'], tags: ['permanent', 'cycle covers', 'gadgets', '#P-completeness'],
      credit: 'L. G. Valiant, 1979; the construction shown is by A. Ben-Dor and S. Halevi, 1995',
      refs: [GUIDE, 'Ben-Dor & Halevi 1995, §§1–5 and appendix A', 'Dell, Husfeldt, Marx, Taslaman & Wahlén 2012, §3', 'Aaronson 2011, introduction', 'Jerrum, ch. 2, Remarks 2.6', V79A, 'V. Zankó 1991 (not read; known from Ben-Dor & Halevi)'],
      links: { 'Ben-Dor and Halevi': BDH, 'Arora and Barak, draft (chapter 9)': AB, 'Dell and others': DELL, 'Aaronson, a proof through linear optics': AAR, 'Jerrum, chapter 2': J2 },
      statement: String.raw`The **permanent** of an $n\times n$ matrix $A=(a_{ij})$ is
$$\operatorname{per}A=\sum_{\sigma}\prod_{i=1}^{n}a_{i\,\sigma(i)},$$
with $\sigma$ running over all permutations of $1,\dots,n$. Read $a_{ij}$ as the weight of an edge $i\to j$. A **cycle cover** is a set of edges with one edge out of and one edge into every node; its weight is the product of its edge weights. Then $\operatorname{per}A$ is the sum of the weights of all cycle covers.

**Theorem (Valiant).** Computing the permanent of matrices with entries 0 and 1 is #P-complete. For matrices of integers (negative ones allowed) it is #P-hard.

**The form shown here (Ben-Dor and Halevi).** A 3-CNF formula $\varphi$ with $n$ variables and $m$ clauses gives, in polynomial time, a matrix $A_\varphi$ of size $n+7m$ with integer entries, some of them negative, and
$$\operatorname{per}A_\varphi=12^m\cdot\#\varphi .$$`,
      idea: String.raw`**The graph.** Each variable has one node, and two closed lines start from it. The true-line runs through all clauses that contain $x$, the false-line through those that contain $\lnot x$. A cycle cover uses exactly one edge out of the node, so it picks one line: a value for $x$.

**The clause gadget.** In each clause, 7 nodes are joined so that the following holds. Suppose the set $S$ of inputs is entered from outside and the set $S'$ of outputs is left. The covers of what remains add up to
$$\begin{cases}12&\text{if } S=S'\ne\varnothing,\\ 0&\text{otherwise.}\end{cases}$$
There are 20 patterns to check, and the second mode shows them all. A line that enters a gadget and does not come out at its own output adds 0, so only covers that follow whole lines matter. A clause without a picked literal contributes 0; a true clause contributes 12, whichever of its literals are true.

**Cancellation, cover by cover.** Single covers are not assignments. Fix the outside edges. The sum over the inner edges is a product of gadget sums: $12^m$ for a satisfying assignment, 0 for everything else. This needs negative entries. With positive entries the wrong covers could not cancel.

**Down to 0 and 1.** (i) Work modulo $Q=2\,N!\,\mu^N+1$, with $N$ the size and $\mu$ the largest absolute entry. Negative entries become positive residues, and the true value is read back from the residue: $P$ itself if $P<Q/2$, else $P-Q$. (ii) Write each entry as a sum of powers of 2 and give each power its own two-edge detour. (iii) Replace a power $2^r$ by $r$ small cells with two routes each. All steps have polynomial size. Membership in #P for 0/1 entries is clear: a cycle cover is a short string that is easy to check.`,
      caption: String.raw`**Cycle covers:** choose a cover and see its cycles in the graph, its entries in the matrix and its bar. Change an entry (row, column, entry, or click the matrix); 0 removes the edge. The sum of all bars is the permanent.

**The clause gadget:** the table has one row per set of inputs and one column per set of outputs; blank patterns are impossible, because the sets differ in size. Choose a pattern: on the right, positive and negative covers either cancel or leave 12. Switch on “make every entry positive” and see the zeros go.

**A whole formula:** write clauses as numbers, with a minus for “not”: 1 2 -3 means $(x_1\vee x_2\vee\lnot x_3)$; at most three clauses over three variables. The assignment picks the thick lines. A dot is a stop, where the line passes through a clause; a clause ($C_1$, $C_2$, …) with a picked stop is true. The bars show the sum of the covers for each assignment, computed from the matrix on the right, not from the formula: either $12^m$ or 0. In the matrix each outlined 7 × 7 square is the component of one clause, the same numbers every time (printed for one or two clauses; with three only the signs are shown). The entries outside the squares are the edges of the lines: from a variable to its first stop, from stop to stop, and back.`,
      scope: String.raw`**The factor belongs to the construction.** It is $12^m$ here. Ben-Dor and Halevi report the constant $4^5$ for Valiant’s own version; the Arora–Barak draft arrives at $4^{3m}$; Dell and others use a gadget of three nodes and get $(-2)^{3m/2}$ when each letter occurs equally often with and without negation.

**Which reduction.** $\operatorname{per}A_\varphi$ is a known multiple of the count, and the last step reads a residue, so the map is many-one but not parsimonious (7.2 says why it could hardly be). Valiant’s original second part asked several questions and combined the answers by the Chinese remainder theorem; Zankó (1991) and Ben-Dor and Halevi need one question.

**The word “complete”.** Values of #P functions are not negative. For signed matrices one therefore says #P-hard.

**Hard to compute exactly.** The reduction does not carry over approximations: for non-negative entries the permanent can be approximated in random polynomial time (7.10). A single question, whether a 0/1 permanent is zero, is a matching problem and easy.

**Where the gadget comes from.** The matrix is copied from the paper, which lists the conditions and says that the matrix meets them, without saying how it was found. Aaronson calls such gadgets “notoriously opaque” and says that they “seem to exist for ‘accidental’ reasons”; that paper gives a different proof by way of linear optics and quantum computing.

**Sizes.** Three clauses over three variables give 24 nodes. The step to 0/1 entries is explained but not drawn: already for one clause and one variable (8 nodes) the modulus $Q$ has 29 bits. All sums are exact. A few examples illustrate the theorem; the proof is the table of 20 patterns and the argument above.`,
      viz: gadgetViz,
    },
    {
      num: '7.4', kind: 'Concept', name: 'Permanent versus determinant', deps: ['cplx-7.3'], see: ['comb-3.6', 'ladr-9.46', 'cplx-5.6'], tags: ['permanent', 'determinant', 'Ryser’s formula', 'arithmetic circuits'],
      credit: 'Formulas: H. J. Ryser, 1963; K. Balasubramanian, 1980, E. Bax and J. Franklin, 1996, and D. Glynn, 2010 (±1 formula). Determinant of size 2ⁿ − 1: B. Grenet',
      refs: ['Arora–Barak ch. 16 (syllabus guide; not read for this page)', 'Björklund 2012, pp. 1–2', 'Wu et al. 2016, Tables I and SVII, supplement (S1)–(S2)', 'Lundow & Markström 2019, introduction and §II.C', 'Alper, Bogart & Velasco 2015, introduction', 'Yabe 2015, abstract', 'Hüttenhain & Ikenmeyer 2014, eq. (1.2)', 'Wikipedia, Computing the permanent (credits of the ±1 formula)', 'Ryser 1963, Glynn 2010, Mignon & Ressayre 2004 and Grenet (not read; known from the sources above)', 'Björklund, Kaski & Williams 2019, Li 2026, Sheshadri 2026 and Ju 2026 (known from their abstracts and introductions only)'],
      links: { 'timings on Tianhe-2 (Wu and others)': TIANHE, 'Lundow and Markström': LM, 'Björklund, below all subsets': BJ, 'Alper, Bogart and Velasco': ALPER, 'Yabe': YABE, 'Hüttenhain and Ikenmeyer': HI, 'the ±1 formula': WIKI, 'Sheshadri, preprint': 'https://arxiv.org/abs/2611.06658', 'Ju, preprint': 'https://arxiv.org/abs/2612.16495', 'claim on circuits: Anthropic': CLAUDE, 'claim on circuits: OpenAI': OPENAI, 'O’Donnell, exposition': ODON },
      statement: String.raw`For an $n\times n$ matrix $A$ compare
$$\begin{aligned}\det A&=\sum_\sigma \operatorname{sgn}(\sigma)\prod_i a_{i\,\sigma(i)},\\ \operatorname{per}A&=\sum_\sigma \prod_i a_{i\,\sigma(i)}.\end{aligned}$$
The $n!$ products are the same; only the signs differ. In characteristic 2, where $1=-1$, the two are equal.

**Determinant.** Gaussian elimination needs about $n^3/3$ multiplications and divisions. For integer entries, with care about the size of intermediate numbers, it runs in polynomial time.

**Permanent.** By 7.3 it is #P-complete for 0/1 matrices. So a polynomial-time algorithm for it exists exactly if #P = FP. Whether that is so is open.

**Ryser’s formula** (1963) sums over sets $S$ of columns instead of permutations:
$$\operatorname{per}A=\sum_{S}(-1)^{n-|S|}\!\prod_{i=1}^n\sum_{j\in S}a_{ij}.$$
It has $2^n-1$ terms, far fewer than $n!$.`,
      idea: String.raw`**Why elimination works for one and not for the other.** Add $t$ times row 1 to row 2. Both sums are linear in row 2, so each changes by $t$ times its value for the matrix with row 1 written twice. In that matrix swap the two equal rows: products pair off. In the determinant the pairs have opposite signs and cancel, so nothing changes. In the permanent they add. So the permanent does not survive the step that makes elimination fast. This rules out one method, not all.

**Between $n!$ and $n^3$.** Change the set $S$ by one column at a time (Gray code), and Ryser’s formula needs $(2^n-1)(n-1)$ multiplications. A second formula,
$$\operatorname{per}A=2^{1-n}\!\!\sum_{\delta}\Bigl(\prod_k\delta_k\Bigr)\prod_j\sum_i\delta_i a_{ij},$$
runs over signs $\delta_i=\pm1$ with $\delta_1=1$ and halves the work; it divides by $2^{n-1}$, so it fails in characteristic 2. For $n=10$, counted by running them: expansion 32,659,200 multiplications, Ryser 9,207, the ±1 formula 4,608, elimination 339 multiplications and divisions.

**A permanent is a determinant of a larger matrix.** Take the sets of columns as nodes and give the step “row $i$ takes column $j$” the weight $a_{ij}$. Paths from $\varnothing$ to the full set are the permutations. Glue the two ends together and put a loop of weight 1 at every other set. A cycle cover is then one path of $n$ steps and loops elsewhere. All these covers have the same sign, $(-1)^{n-1}$. So a matrix of size $2^n-1$ has determinant $(-1)^{n-1}\operatorname{per}A$. How much smaller such a matrix can be is the question of the last two notes below.`,
      caption: String.raw`**One matrix, two sums:** the bars are the $n!$ products; under each stands its permutation (for 4 rows only some are named). Blue bars count plus in both sums, orange bars change sign in the determinant. Edit an entry, then drag $t$: the green line stays level, the purple one slopes. Set every entry of row 1 to 0 and the slope is 0 as well: a special matrix can hide the difference.

**Three methods, and real times:** on the left, exact numbers of multiplications. On the right, seven measured times of one supercomputer node running Ryser’s formula, and three growth laws drawn through the first of them ($n=25$). The laws are dashed because they are extrapolations: only the blue points are measured. The measured points follow doubling, neither $n!$ nor $n^3$. Move $n$ to read off or extrapolate.

**A permanent inside a determinant:** choose a path and see its entries in the large matrix. The determinant equals the permanent up to a sign that depends only on $n$. On the right, $2^n-1$ rows are enough, and at least $n^2/2$ are needed (characteristic 0). The gap between these two proved bounds is wide; for sharper bounds and for claims of late 2026 see the notes.`,
      scope: String.raw`**Measured times.** Wu and others (2016), one node of Tianhe-2, $n=25$ to $31$: each extra row multiplies the time by 1.93 to 2.14. The curves are anchored at $n=25$, so agreement there is built in; the other six points are the test. Their largest run was $n=48$ on about 8,000 nodes, roughly 4,500 s. Lundow and Markström report a $54\times54$ permanent (as of 2019; later records were not searched for). In double precision Ryser’s formula becomes useless soon after $n=30$ on the all-ones matrix. Wu and others found an error of nearly 100% from $n=30$; our own run with Gray code had about 10% at $n=30$. The error depends on the program. Use exact integers or the ±1 formula.

**General matrices only.** For matrices of integers with polynomially many bits, Björklund (2012), Björklund, Kaski and Williams (2019) and Li (2026) save a factor $2^{\Omega(\sqrt n)}$ at best. Whether $(2-c)^n$ is possible is open. For arbitrary entries, Li calls it a prominent open problem whether arithmetic circuits of size less than $2^n$ are enough. For matrices with boundedly many nonzero entries in each row and column, an exposition by R. O’Donnell (30 October 2026) describes a subexponential algorithm claimed by OpenAI; not checked here.

**What is not proved.** The curves show methods, not lower bounds. For general algorithms (Turing machines), no superpolynomial lower bound for the permanent was found in the sources read; its hardness rests on #P ≠ FP.

**Claims about arithmetic circuits** (machines that only add and multiply). In November 2026 Anthropic (Claude) and OpenAI each released AI-written papers with Lean formalisations claiming that such circuits for the permanent need superpolynomial size outside characteristic 2, which would separate Valiant’s classes VP and VNP. Anthropic’s page says that no human mathematician has checked the proof; OpenAI’s page says that its stronger explicit bound is not formalised. A paper of December 2026 (arXiv 2612.01636) still treats the separation as conditional. Not checked here. Neither claim is about P versus NP.

**Size of the determinant.** The bound $n^2/2$ (Mignon and Ressayre, 2004) is about size, not running time. For $n=3$ the smallest size is exactly 7 (characteristic not 2). For $n=4$ it was known in 2015 to lie between 9 and 15; a preprint by Sheshadri (November 2026) claims 15. Yabe improves the bound to $(n-1)^2+1$ over the reals; Ju (preprint, December 2026) claims $\lceil 2(n-2)(n-3)/3\rceil+1$ over the complex numbers for $n\ge4$.

**Larger claims on this size.** Ju also reports AI-generated proofs. One, released by OpenAI, gives a cubic bound for $n\ge1408$. Others, released by Anthropic and by OpenAI, are the circuit claims above, and they bear directly on this question: a determinant has circuits of polynomial size, so if the permanent has none, the size of the determinant must outgrow every polynomial (outside characteristic 2). Not checked here.`,
      viz: detViz,
    },
  ],
};
