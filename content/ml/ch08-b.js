// Machine learning, chapter 8, part b: 8.1c, 8.1d, 8.1e and 8.1f. Views in ch08b.viz.js, models in ch08b.model.shared.js, SPECT data in ch08b.data.shared.js.
import { hardViz, dnfViz, liftViz, trapViz } from './ch08b.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf', AL88 = 'https://link.springer.com/content/pdf/10.1007/BF00116829.pdf', BEL = 'https://www.learningtheory.org/colt2000/papers/BenDavidEironLong.pdf', KSS = 'https://www.cis.upenn.edu/~mkearns/papers/agnostic.pdf', FGRW = 'https://arxiv.org/pdf/1012.0729', SPECT = 'https://archive.ics.uci.edu/dataset/95/spect+heart';
const THESIS = 'https://www.cis.upenn.edu/~mkearns/papers/thesis.pdf', KLPV = 'https://www.cis.upenn.edu/~mkearns/papers/klpv-ml.pdf', SHARAN = 'https://vatsalsharan.github.io/lecture_notes/lec9_final.pdf', PV = 'https://api.crossref.org/works/10.1145/48014.63140';
const KV = 'https://www.cis.upenn.edu/~mkearns/papers/crypto.pdf', RSA = 'https://people.csail.mit.edu/rivest/Rsapaper.pdf', DLS = 'https://arxiv.org/pdf/1311.2272', ABX = 'https://www.bennyapplebaum.sites.tau.ac.il/_files/ugd/f706bf_a4373a3662a546d1bbb2ea611b470fec.pdf', DSS = 'https://arxiv.org/pdf/1404.3378', TIEGEL = 'https://proceedings.mlr.press/v195/tiegel23a/tiegel23a.pdf', BLANC = 'https://arxiv.org/pdf/2507.13222';

export default {
  collection: 'ml', chapter: 8,
  items: [
    {
      num: '8.1c', kind: 'Theorem', name: 'Agnostic ERM for rectangles and conjunctions is NP-hard',
      deps: ['ml-8.1a', 'ml-8.1b'], see: ['graph-2.1.1c', 'ml-2.1b'], tags: ['NP-hardness', 'agnostic learning', 'conjunctions'],
      credit: 'Exact hardness: D. Angluin and P. Laird, 1988 (conjunctions of positive literals); M. Kearns and M. Li, 1993 (all conjunctions). Hardness of approximation: S. Ben-David, N. Eiron and P. M. Long, 2003, whom the book credits for the whole result',
      refs: ['UML §8.2.2–8.2.3 and Exercises 8.1–8.2', 'Angluin & Laird 1988, Theorem 4, pp. 356–358', 'Ben-David, Eiron & Long (COLT 2000 version), Theorems 3–8 and §7', 'Kearns, Schapire & Sellie 1994, Theorems 2–3', 'Feldman, Guruswami, Raghavendra & Wu 2009, Theorem 1.1 and related work', 'Kearns & Li 1993, Höffgen, Simon & Van Horn, Dobkin, Gunopulos & Maass (not read; known from Ben-David, Eiron & Long and from Feldman et al.)', 'UCI SPECT Heart (data)'],
      links: { 'the book, authors’ copy': BOOK, 'Angluin and Laird': AL88, 'Ben-David, Eiron and Long': BEL, 'Kearns, Schapire and Sellie': KSS, 'Feldman, Guruswami, Raghavendra and Wu': FGRW, 'SPECT data (CC BY 4.0)': SPECT }, verify: true,
      statement: String.raw`**The problem.** Input: a number $n$, a sample $S$ of $m$ labelled points of $\{0,1\}^n$, and a number $k$. Question: does some conjunction of literals make at most $k$ mistakes on $S$?

**Theorem.** This problem is NP-hard. On $\{0,1\}^n$ an axis-aligned box is exactly a conjunction, so the same holds for boxes in $\R^n$. Hence, **unless P = NP**, no algorithm with running time polynomial in both $m$ and $n$ finds an agnostic ERM (a hypothesis with fewest mistakes) on *every* sample. Unless P = NP, it is also impossible in polynomial time to guarantee $767/770+\eps$ of the best possible number of agreements.

This is a statement about the worst case as $n$ grows. For each fixed $n$, ERM over boxes is polynomial in $m$.`,
      idea: String.raw`**Where the realizable rule breaks.** The one-pass rules of 8.1a and 8.1b keep everything that the positive examples allow. If the labels come from a box, the result is consistent, hence an ERM. One flipped label outside the box drags the tight box over it, together with all the negatives in between. The rule still misses no positive, but it is no longer sure to have the fewest mistakes.

**Why it is hard.** Angluin and Laird reduce vertex cover. A graph on $n$ vertices gives one positive example per vertex $i$ (0 at $i$, 1 elsewhere) and $n+1$ copies of a negative example per edge (0 at both ends). A conjunction of positive literals over a vertex set $T$ misses exactly the $|T|$ vertex examples in $T$, and accepts the copies of each edge that $T$ does not cover. So it has at most $c\le n$ mistakes exactly when $T$ is a vertex cover of size at most $c$. On the Grötzsch graph (11 vertices, 20 edges), a search over all $2^{11}$ such conjunctions finds 6 mistakes, the size of its smallest vertex cover.

**Why fixed $n$ is easy.** A best box can be shrunk until each side touches a data point, so it is one of at most $(m(m+1)/2)^n$ boxes. That is a polynomial in $m$ of degree $2n$. Conjunctions in fixed dimension are even fewer: $3^n+1$.`,
      caption: String.raw`**Noise in the plane:** with no labels flipped, the tightest box (orange) has no mistakes. Raise the noise: some flipped labels lie outside the dashed box, and the orange box swallows them. The green box is an exact minimiser, found by the $O(m^3)$ sweep of 2.1b; on the right, both counts against the noise. A step is one point tested; the sweep counts the column pairs times $m$.

**Real data (SPECT):** each row is one patient (80 in all) and each column one feature; normal patients lie above the solid line, and filled cells are features equal to 1. The two columns on the right give the diagnosis and your conjunction’s verdict. Build a conjunction that says “normal”: choose a feature and a condition, or click a column head. Press **one pass**: it keeps ¬F17 ∧ ¬F18 and calls 30 patients normal wrongly. Press **exact minimiser**: 15 mistakes. In the bars the solid part counts patients called normal wrongly, the hatched part normal patients missed.

**Cost against dimension:** all conjunctions of the first $n$ features grow as $3^n$. Branch and bound completes far fewer on this data set, yet its worst case stays exponential. On the right, box counts at fixed $n$ are straight lines in $m$: polynomials of degree $2n$.`,
      scope: String.raw`**Which hardness.** Exact ERM: Angluin and Laird for conjunctions of positive literals, Kearns and Li for all conjunctions (Höffgen, Simon and Van Horn for halfspaces). Ben-David, Eiron and Long prove hardness of *approximately maximising agreements*, with the thresholds $770/767$ for conjunctions and boxes and $418/415$ for balls and halfspaces; the book’s remark about a factor $c$ refers to the *number of mistakes*, which those authors treat separately. All of these assume P ≠ NP. Kearns, Schapire and Sellie show, assuming RP ≠ NP, that conjunctions cannot be learned agnostically *by conjunctions* to a small error; Feldman, Guruswami, Raghavendra and Wu, that even an output halfspace cannot reach $1/2+\eps$ agreement when a conjunction reaches $1-\eps$.

**Proper, not prediction.** These results limit learners that must output a conjunction or a halfspace. With any output, no hardness of agnostic learning of conjunctions is known from P ≠ NP alone; the known results use average-case assumptions (Daniely and Shalev-Shwartz) or, for halfspaces, worst-case lattice problems (8.1f). Kalai and others learn conjunctions agnostically, with other outputs, in time $2^{\tilde O(\sqrt n)}$ (known from Feldman et al.).

**Worst case only.** NP-hard means that no fast algorithm is *known* to work on all samples. Branch and bound solves this sample at once. The 2-D sweep is exact; the box counts are counts, not times.

**Data:** SPECT Heart, training file, UCI Machine Learning Repository, doi 10.24432/C5P304, by K. J. Cios, L. A. Kurgan and L. S. Goodenday, 2001, CC BY 4.0. The 22 features are binary summaries of heart images; the label is the cardiologists’ diagnosis. No patient is named, and nothing here is medical advice.`,
      viz: hardViz,
    },
    {
      num: '8.1d', kind: 'Theorem', name: 'Properly learning 3-term DNF is hard unless RP = NP',
      deps: ['ml-8.1b'], see: ['cplx-5.2', 'graph-5.1.1a'], tags: ['3-term DNF', 'graph colouring', 'proper learning'],
      credit: 'L. Pitt and L. G. Valiant, 1988 (not read; known from Kearns’s thesis, Kearns, Li, Pitt and Valiant, the book and the Crossref abstract)',
      refs: ['UML §8.2.4 and Exercise 8.4', 'Kearns 1989 (thesis), PDF pp. 34–37', 'Kearns, Li, Pitt & Valiant, §5, Corollary 17', 'Sharan 2021, CSCI699 lecture 9', 'Pitt & Valiant 1988 (not read; publisher’s page refused access; abstract read on Crossref)'],
      links: { 'the book, authors’ copy': BOOK, 'Kearns’s thesis': THESIS, 'Kearns, Li, Pitt and Valiant': KLPV, 'lecture notes (Sharan)': SHARAN, 'Pitt and Valiant, abstract': PV }, verify: true,
      statement: String.raw`A **3-term DNF** over $x_1,\dots,x_n$ is $T_1\vee T_2\vee T_3$, each $T_k$ a conjunction of literals. A learner is **proper** if it always outputs such a formula.

**Theorem.** Unless RP = NP, no algorithm, randomised or not, properly PAC-learns 3-term DNF in time polynomial in $n$, $1/\eps$ and $1/\delta$, even when the labels come from a 3-term DNF.

**The encoding.** A graph $G$ on vertices $1,\dots,n$ gives a sample $U_G$: each vertex $i$ a positive example $v(i)$, 0 at $i$ and 1 elsewhere; each edge $\{i,j\}$ a negative example $e(i,j)$, 0 at $i$ and $j$. Then
$$\begin{aligned}&G\text{ is 3-colourable}\iff\text{some}\\&\text{3-term DNF labels }U_G\text{ right.}\end{aligned}$$`,
      idea: String.raw`**Colouring to formula.** Let $T_c$ be the conjunction of $x_j$ over all vertices $j$ **not** of colour $c$. A vertex $i$ of colour $c$ has $v(i)=1$ at all those $j$, so $v(i)$ passes $T_c$. An edge $\{i,j\}$ has two colours if the colouring is proper; every term then asks for $x_i$ or $x_j$, which $e(i,j)$ sets to 0.

**Formula to colouring.** Take any consistent formula, with negations allowed. Give vertex $i$ the colour of a term that $v(i)$ passes. If both ends of an edge passed one term $T$, then $T$ could contain neither $x_i$ (since $v(i)$ is 0 there) nor $\neg x_i$ (since $v(j)$ is 1 there). But $e(i,j)$ differs from $v(j)$ only at $i$, so it would pass $T$ too: a contradiction.

**Why RP.** Suppose a learner did it. Run it on the uniform distribution over $U_G$ with $\eps=1/(2|U_G|)$ and $\delta=1/3$, stop it after its time bound, and check the output on **every** example. Error below $\eps$ means no mistake at all. Answer yes only if all examples are right. A non-colourable graph is never accepted, whatever the learner does; a colourable one is accepted with probability at least $2/3$. That is a one-sided randomised algorithm for an NP-complete problem: 3-colouring would be in RP (8.2).`,
      caption: String.raw`**Colouring → formula:** here you set the colouring and the terms follow. Click a vertex (or choose it and press the button) to give it the next colour; the three term rows of the table change with it. Move **examples checked** to go through the examples one by one: vertex examples above the dashed line, edge examples below. Give two neighbours one colour: the edge example between them passes a term and turns red. In K4 − e, recolour vertex 1 like vertex 2: exactly one example, (0,0,1,1), is caught.

**Formula → colouring:** here you write the terms and the colouring follows. Choose a term and a vertex $j$, then the literal of $x_j$ in that term (gold cell): a full cell is $x_j$, a hatched one $\neg x_j$. The vertices take the colour of the first term their example passes; a vertex whose example passes none stays grey, and an edge turns red only when both its ends have one colour. Whenever the formula is consistent, the colouring read off is proper; when it is not, nothing is promised.

**Try every colouring:** choose K4, W5 or myciel3. Every colouring is tried; the wheel W5, K4 and the Grötzsch graph myciel3 have no proper 3-colouring, so no 3-term DNF fits their examples. The triangle, K4 − e and C5 have proper colourings; their number stands at the top right.`,
      scope: String.raw`**What is hard.** Only *proper* learning, where the output must itself be a 3-term DNF. The same class is learned in polynomial time with a 3-CNF as output (8.1e). The theorem assumes RP ≠ NP, which is open. If 3-colouring had a fast one-sided randomised algorithm, then RP = NP, and the theorem would say nothing.

**More terms.** Pitt and Valiant already show hardness for 2 terms (abstract: “disjunctions of two monomials”), by a generalised colouring problem; one term (a conjunction) is easy (8.1b). For outputs with more terms the secondary sources state different strengths: Kearns’s thesis gives $2k-3$ terms for $k\ge6$, Kearns, Li, Pitt and Valiant $2k-5$ terms for $k\ge4$. The primary paper was not read.

**Pointers.** The book says that the technique is given in its Exercise 3; that exercise reduces $k$-colouring to intersections of halfspaces, a related but different construction. The decoding of non-monotone formulas follows Sharan’s notes. A search over all 3-term DNFs with any literals confirmed the equivalence on all graphs with 4 vertices and on the triangle, C5 and W5 (our own computation). The graphs are small examples; the theorem is about $n$ growing.`,
      viz: dnfViz,
    },
    {
      num: '8.1e', kind: 'Algorithm', name: 'Learning 3-term DNF improperly via conjunctions',
      deps: ['ml-8.1d', 'ml-8.1b', 'ml-3.4a'], see: ['logic-2.5', 'ml-2.3'], tags: ['improper learning', '3-CNF', 'feature lifting'],
      credit: 'k-CNF learnable: L. G. Valiant, 1984; k-term DNF learned through k-CNF: L. Pitt and L. G. Valiant, 1988 (both not read; known from Kearns, Li, Pitt and Valiant, Theorem 13, and Kearns’s thesis)',
      refs: ['UML §8.3', 'Kearns, Li, Pitt & Valiant, Theorem 13, p. 13', 'Kearns 1989 (thesis), PDF p. 34', 'Valiant 1984; Pitt & Valiant 1988 (not read)'],
      links: { 'the book, authors’ copy': BOOK, 'Kearns, Li, Pitt and Valiant': KLPV, 'Kearns’s thesis': THESIS }, verify: true,
      statement: String.raw`**Fact.** Distributing OR over AND,
$$\begin{aligned}&A_1\vee A_2\vee A_3=\\&\textstyle\bigwedge_{u\in A_1,v\in A_2,w\in A_3}(u\vee v\vee w).\end{aligned}$$
**Algorithm.** Lift each $x\in\{0,1\}^n$ to $\psi(x)\in\{0,1\}^N$, one coordinate per clause of 1 to 3 literals on distinct variables:
$$N=2n+4\tbinom n2+8\tbinom n3.$$
Run the elimination rule of 8.1b on the lifted examples: each positive example deletes every clause it makes false. Output the AND of the clauses left.

**Guarantee.** If a 3-term DNF labels the data, the output is consistent. It costs $O(N)=O(n^3)$ steps per example and per prediction, and with
$$m\ge\frac{N\ln2+\ln(1/\delta)}{\eps}$$
examples its error is at most $\eps$ with probability at least $1-\delta$ (2.3). The output is a 3-CNF, not always a 3-term DNF.`,
      idea: String.raw`**Why it is consistent.** The clauses of the target’s expansion are true on every positive example, so no positive example deletes them. The output is their AND together with other clauses, hence it says “no” wherever the target does. Every positive training example satisfies all clauses that survive it. So the only possible mistakes are false negatives, and there are none on the sample.

**Why the hardness of 8.1d does not apply.** The hard problem is to find a *3-term DNF*. Here the class is larger: all conjunctions of clauses. That class is easy to search, and it contains the target. The learner is **improper** (3.4a), and its output still predicts in $O(N)$ steps, as Definition 8.1 requires.

**The price is data.** The finite-class bound (2.3) needs $\ln|H|$. For 3-term DNF, $|H|\le3^{3n}$; for conjunctions of $N$ clauses, $|H|\le2^N$. So the improper learner may need about $N\ln2/(3n\ln3)$ times more examples: for $n=14$, 22,932 against 492 at $\eps=0.1$, $\delta=0.05$. Both numbers are upper bounds.`,
      caption: String.raw`**Lift and eliminate** ($n=14$, target $(x_1\wedge\neg x_2)\vee(x_3\wedge x_4\wedge\neg x_5)\vee(\neg x_6\wedge x_7)$): each cell is a clause. Raise $m$: positive examples delete clauses (grey). The 12 green cells, the clauses of the target’s expansion, are never deleted. When only they are left, the output equals the target. Errors are measured on test points the learner has not seen.

**An honest test:** each square of the picture is one input $x\in\{0,1\}^n$; its column is set by the first half of the bits, its row by the rest. Set $n=8$. Only 256 points exist, and 1000 training draws cover nearly all of them (gold). The learner is right on every point it has seen, so the dashed score, taken on all test points, looks good early. Raise $n$ to 14 or 16: few test points have been seen, and both scores agree.

**Price in examples and time:** move $\eps$ and $\delta$. Left: sample sizes that are enough by 2.3, proper and improper, and the book’s printed formula; dots are one run on uniform points: the number of examples from which no unseen test point was wrong, the same for every $\eps$ and $\delta$. Right: steps at those sizes.`,
      scope: String.raw`**Counting clauses.** The book lifts to $(2n)^3$ coordinates, one per ordered triple of literals, with repeats and tautologies: 21,952 for $n=14$. Distinct clauses of 1 to 3 literals number 3682, and 3304 of them contain no $x$ together with $\neg x$; this page uses those 3304, since a tautology is never deleted and says nothing. A 3-term DNF whose terms have 3 literals each expands into $3^3=27$ clauses; this target, with terms of 2, 3 and 2 literals, expands into 12.

**The bounds.** The book prints $n^3\log(1/\delta)/\eps$ for the lifted learner. With the book’s own count, conjunctions over $(2n)^3$ coordinates, the finite-class bound is about $((2n)^3\ln3+\ln(1/\delta))/\eps$, which is larger than the printed form unless $\delta$ is tiny (below about $1.5\cdot10^{-4}$). With this page’s smaller class, conjunctions of the $N$ non-tautological clauses with $|H|\le2^N$, the bound is $(N\ln2+\ln(1/\delta))/\eps$; for every $\delta$ on the slider it is smaller than the printed form (22,932 against 82,203 at $n=14$, $\eps=0.1$, $\delta=0.05$). In both, $\ln(1/\delta)$ is added, not multiplied. All bounds here are upper bounds that hold for every distribution and every target. The run drawn is one target under the uniform distribution: with $n=14$ and seeds 1 to 40, no unseen test point (of 1000) was wrong from somewhere between 161 and 443 examples on, far below 22,932.

**The test.** Test points are 2000 uniform draws; the score counts only those not among the training points. The book writes “3-DNF formulae” in this section where it means 3-term DNF. The step counts are those of the algorithm: $N$ clause evaluations for each positive example. This page’s code skips clauses already deleted, which gives the same result.`,
      viz: liftViz,
    },
    {
      num: '8.1f', kind: 'Theorem', name: 'Hardness of learning from trapdoor one-way functions',
      deps: ['ml-8.1'], see: ['crypto-6.1', 'alg-7.5'], tags: ['cryptographic hardness', 'RSA', 'improper learning'],
      credit: 'M. Kearns and L. G. Valiant, 1988 report, 1994 journal paper; earlier, for circuits from any one-way function: O. Goldreich, S. Goldwasser and S. Micali, 1986 (not read; known from Kearns and Valiant)',
      refs: ['UML §8.4', 'Kearns & Valiant 1994, §1, RSA and Theorem 1 (PDF pp. 16–17), §5.1, §7', 'Rivest, Shamir & Adleman 1978, §VIII', 'Daniely, Linial & Shalev-Shwartz 2014, §1', 'Daniely & Shalev-Shwartz 2016, §1', 'Applebaum, Barak & Xiao 2008, abstract', 'Tiegel 2023, abstract', 'Blanc, Koch, Strassle & Tan 2025 (arXiv preprint), abstract', 'Alexi, Chor, Goldreich & Schnorr; Goldreich, Goldwasser & Micali 1986 (not read; known from Kearns and Valiant)'],
      links: { 'the book, authors’ copy': BOOK, 'Kearns and Valiant': KV, 'RSA paper': RSA, 'Daniely, Linial and Shalev-Shwartz': DLS, 'Daniely and Shalev-Shwartz': DSS, 'Applebaum, Barak and Xiao': ABX, Tiegel: TIEGEL, 'Blanc, Koch, Strassle and Tan': BLANC }, verify: true,
      statement: String.raw`**The assumption (RSA).** Let $N=pq$, $p,q$ primes of $l$ bits, $e$ prime to $(p-1)(q-1)$. No probabilistic algorithm, given $N$, $e$ and $x^e\bmod N$, finds $x$ in time polynomial in $l$ for a non-negligible share of $x$, for every such $N$ and $e$ as $l$ grows. It is unproved, and not known to follow from P ≠ NP.

**Theorem (Kearns and Valiant).** Under this assumption no polynomial-time algorithm, with any kind of output, predicts the low bit of $x$ from $N$, $e$, $c=x^e\bmod N$ and its successive squares $c^2,c^4,\dots$ with probability at least $1/2+1/\mathrm{poly}(l)$ over random $x$. Anyone who knows $N$ and $e$ can make such examples, and the low bit is a small formula of them. Hence small Boolean formulas, finite automata and constant-depth threshold circuits are not even weakly learnable in polynomial time.`,
      idea: String.raw`**The general sketch (the book).** Let $f$ be easy to compute, hard to invert, and easy to invert with a short secret key. Anyone with the public way of computing $f$ can make labelled examples $(f(x),x)$ for free. The inverses, one per key, form a class of at most $2^{\mathrm{poly}}$ functions, so few examples suffice in principle (2.3). A fast learner would therefore invert $f$ without the key, which contradicts the assumption.

**Kearns and Valiant’s sharper form.** A learner that guesses the low bit of $x$ slightly better than chance would, by a theorem of Alexi, Chor, Goldreich and Schnorr, invert RSA. The squares are added to each example because with them the key acts simply: $c^d$ is the product of the squares chosen by the bits of $d$. So the hard functions are simple ones, not just any polynomial-size circuits. Goldreich, Goldwasser and Micali had shown earlier that any one-way function makes polynomial-size circuits unlearnable; the trapdoor gives the small class and the simple form.

**A toy proves nothing.** The page uses the RSA paper’s own example, $N=2773=47\cdot59$, $e=17$, $d=157$. It is no secret: 46 trial divisions find the factor 47.`,
      caption: String.raw`**Pairs made forward:** raise $m$: pairs $(x,c)$ appear, coloured by the low bit of $x$, using only $N$ and $e$. No pattern is visible. Move $x$: the panel on the right lists $c$ and its squares, the example in Kearns and Valiant’s form, which also contains $N$ and $e$. Multiplying the green squares, chosen by the bits of $d=157$, gives back $x$.

**Learners against chance:** three learners are trained on the $m$ pairs and judged on the other inputs. The grey band is where a guesser that flips a fair coin lands: $1/2$ plus or minus two standard errors for that many fresh inputs. Below 100 fresh inputs there is no test. The learners stay close to the band; the key gives 1.000. Press **new pairs** for another split of the inputs.

**Why the toy falls:** on the left, trial division against the work of encrypting and decrypting as the primes grow. On the right, a learner that simply stores the pairs and says 0 on the others: at $m=2668$ it knows the whole function.`,
      scope: String.raw`**What is assumed.** The RSA assumption is a conjecture. UML notes that P ≠ NP is not known to suffice for cryptography, though most of cryptography needs it. Applebaum, Barak and Xiao show that, unless the polynomial hierarchy collapses, a wide class of reductions (Karp, truth-table and a restricted kind of non-adaptive reductions) cannot base hardness of improper learning on P ≠ NP. Other bases exist: average-case assumptions on random constraint problems (Daniely, Linial and Shalev-Shwartz, who call theirs “fairly strong”; Daniely and Shalev-Shwartz for DNF), and worst-case lattice problems for agnostic halfspaces (Tiegel). Blanc, Koch, Strassle and Tan (arXiv preprint, July 2025) prove NP-hardness only for learners that use few examples; with more examples their class is learnable.

**What is proved here.** Nothing: the learners on this page are a handful of simple rules on a toy. They fail, but other rules succeed: a table of all 2668 pairs, or factoring. The inputs are split without repetition, and odd and even $x$ are exactly balanced (1334 each), so a rule that bets on the training majority would always be at or below $1/2$ on the rest; that is an effect of the split, not of RSA, and such a rule is left out. The rule “low bit of $c$ or its flip” is pulled the same way. On all 2668 inputs the low bit of $c$ is right for 1284 (0.481) and its flip for 1384 (0.519), but the training pairs choose between them, and the rest lacks their surplus; at $m=100$ it fell below the band in 67 of 200 splits. A fixed small $N$ says nothing about growing $l$. The theorem is about every polynomial-time learner as $l$ grows.

**Work.** Encryption with $e=17$ takes 5 multiplications; decryption with $d=157$ takes 11. Trial division up to the smaller prime takes at least $2^{l-1}$ divisions for $l$-bit primes; faster factoring methods exist and are not drawn.`,
      viz: trapViz,
    },
  ],
};
