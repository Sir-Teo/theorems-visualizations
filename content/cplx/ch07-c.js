// Computational complexity, chapter 7, part c: 7.8, 7.9, 7.10 and 7.11. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { todaViz, halvingViz, matchingViz, lineViz } from './ch07c.viz.js';

const FORTNOW = 'https://theoryofcomputing.org/articles/v005a007/v005a007.pdf', AB = 'https://theory.cs.princeton.edu/complexity/book.pdf', BDH = 'https://people.csail.mit.edu/shaih/pubs/01perm.pdf';
const AMC13 = 'https://arxiv.org/abs/1306.5726', AMC16 = 'https://www.ijcai.org/Proceedings/16/Papers/503.pdf', README = 'https://raw.githubusercontent.com/meelgroup/approxmc/master/README.md';
const JS89 = 'https://people.eecs.berkeley.edu/~sinclair/perm.pdf', J5 = 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter5.pdf', J2 = 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter2.pdf', NV = 'https://arxiv.org/abs/2012.03367';
const GS = 'http://people.csail.mit.edu/madhu/papers/1992/gemmell.pdf', CPS = 'https://pages.cs.wisc.edu/~jyc/papers/permanent.pdf', PATENT = 'https://patents.google.com/patent/US4633470A/en';

export default {
  collection: 'cplx', chapter: 7,
  items: [
    {
      num: '7.8', kind: 'Theorem', name: 'Toda’s theorem: PH ⊆ P^#P',
      deps: ['cplx-7.6', 'cplx-7.7', 'cplx-3.5'], see: ['cplx-5.4', 'cplx-3.11'], tags: ['counting', 'polynomial hierarchy', 'parity'],
      credit: 'Seinosuke Toda, 1989 (conference) and 1991 (journal)',
      refs: ['Arora–Barak ch. 17 (syllabus guide); read here: web draft of 2007, ch. 9, Lemmas 9.18 and 9.19', 'Fortnow 2009, A simple proof of Toda’s theorem', 'Ben-Dor & Halevi 1995, §6.2', 'Toda 1991 (not read; known from Fortnow and from Arora and Barak)', 'Papadimitriou & Zachos 1983 (not read; known from Fortnow)'],
      links: { 'Fortnow’s proof (CC BY)': FORTNOW, 'Arora and Barak, web draft': AB, 'Ben-Dor and Halevi': BDH },
      statement: String.raw`**PH** is the class of decision problems that a fixed number of alternating quantifiers over short strings can express (3.5). **P$^{\#\mathrm P}$** holds the decision problems that a deterministic polynomial-time machine solves when it may ask for values of a $\#$P function.

**Theorem.** $\mathrm{PH}\subseteq\mathrm P^{\#\mathrm P}$. One question is enough.

The proof has two steps. **Randomised, two-sided error:**
$$\mathrm{PH}\subseteq\mathrm{BPP}^{\oplus\mathrm P}.$$
**Deterministic, exact:**
$$\mathrm{PP}^{\oplus\mathrm P}\subseteq\mathrm P^{\#\mathrm P}.$$
Here $\oplus$P asks whether a number of witnesses is odd (7.7). BPP allows wrong “yes” and wrong “no” answers, each with chance at most $1/3$; PP only asks for a majority.`,
      idea: String.raw`**A quantifier becomes a parity.** To test $\exists z\,\psi(z)$, let $z$ have $n$ bits. Draw random parity constraints and count the $z$ that satisfy $\psi$ and the first $k$ of them, for each $k$. If no $z$ exists, all counts are 0. If some exist, then by Valiant and Vazirani (7.6) some $k\le n+1$ leaves exactly one with chance at least $3/16$. So this single test errs on one side only: an odd count is a proof, and “all even” may be a miss. “For all” is the negation, with the error on the other side; nested, both kinds occur.

**Parities combine.** With counts $N_1,N_2,\dots$ the number
$$1+\prod_i(1+N_i)$$
is odd exactly when some $N_i$ is odd. It again counts witnesses. “Not” adds one, and a parity of parities is a parity. So a formula with several quantifiers turns, level by level, into one parity question about the random string $r$.

**First amplify, then go outwards.** The same string serves every outer value $x$ at once. The inner test must therefore be right for *all* $x$ together. Repeat it until its error is far below one over the number of $x$, and only then replace the next quantifier.

**Fold in the randomness.** Let $F(r)$ be the witness count for the string $r$ of $q$ bits. We want the number $K$ of $r$ with $F(r)$ odd. Adding the $F(r)$ mixes everything up, since an odd number may be 3 or 7. Toda’s polynomial repairs this:
$$g(m)=4m^3+3m^4$$
sends the remainders $0,-1$ modulo $2^j$ to $0,-1$ modulo $2^{2j}$. Apply it $\lceil\log_2(q+1)\rceil$ times. Then each term is $0$ or $-1$ modulo $2^{q+1}$, and
$$\sum_r g(\cdots g(F(r)))\equiv-K .$$
As $0\le K\le2^q$, this one sum gives $K$. The polynomial has no negative terms, so the sum is itself a $\#$P function.`,
      caption: String.raw`**Quantifiers become parities:** here $x$ and $y$ have two bits each, and $\varphi$ is a table that you can change. The **true formula** is $(x_1\vee y_1)\wedge(x_2\vee\neg y_1\vee y_2)$: row 11 has no 0. In panel 1 the red cells spoil a row; purple marks show which of them pass the random tests. If all three counts are even, the row *looks* all true. Panel 2 looks for such a row in the same way. Panel 3 shows the answer for each of the 4,096 strings; the words mark which colour is which answer. Click one, or use the slider. Then take the **false formula** $(x_1\wedge y_1)\oplus(x_2\wedge y_2)$, false for $y=00$ in every row. Still, 2,208 strings say “true”.

**How many trials:** each cell is an error in per cent. Keep the false formula and raise only the outer trials to 6. It gets *worse*, from 54% to 80% wrong, because more searching finds more rows that slipped through the inner test. With 4 inner trials as well, the error is 18%. For the true formula both kinds of trials help.

**Many parities, one count:** four strings have 3, 4, 7 and 6 witnesses, so $K=2$. Their plain sum leaves 4 modulo 8. Raise the rounds: with $3m^2-2m^3$, which keeps $0$ and $1$, two rounds are needed. The table beside it lists every possible remainder. Toda’s polynomial needs one round, whatever the counts are: modulo 8 an odd $m$ gives $4+3\equiv-1$ and an even $m$ gives $0$. That is more than its lemma promises.`,
      scope: String.raw`**What it says and what not.** It is an upper bound: one exact count is at least as useful as any fixed number of alternations. It does not say that PH equals $\mathrm P^{\#\mathrm P}$. If $\mathrm P^{\mathrm{NP}}$ were equal to $\mathrm P^{\#\mathrm P}$, the hierarchy would collapse. “One question” is not one short computation: the count runs over all random strings.

**Two-sided error.** With one leading “exists” and an exact inner test, a false formula is never accepted. Once an inner test can miss, false formulas are accepted too, as the second formula shows. The 2007 web draft of Arora and Barak gives probability 0 for false formulas in its Lemma 9.18; that does not hold in general.

**The toy.** One trial is two random parity tests, six bits, and looks at the counts after 0, 1 and 2 of them. The exact worst case for two-bit strings is a miss with chance $5/8$, when all four strings are present. All chances here are computed exactly over all random strings, not sampled. The page illustrates the proof on two quantifiers; it proves nothing for growing sizes. In the real proof the sizes stay polynomial because the number of quantifiers is fixed.

**Two polynomials.** Fortnow’s $3m^2-2m^3$ keeps $0$ and $1$ but has a negative term; the proof then uses differences of $\#$P functions. Do not mix the two conventions.`,
      viz: todaViz,
    },
    {
      num: '7.9', kind: 'Theorem', name: 'Approximate counting with an NP oracle (Stockmeyer)',
      deps: ['cplx-7.1', 'cplx-6.4'], see: ['cplx-5.4', 'stoch-7.10'], tags: ['approximate counting', 'hashing', 'NP oracle'],
      credit: 'L. Stockmeyer, 1983; M. Jerrum, L. Valiant & V. Vazirani, 1986 (randomised, NP oracle); S. Chakraborty, K. Meel & M. Vardi, 2013 and 2016 (ApproxMC)',
      refs: ['Arora–Barak ch. 17 (syllabus guide); read here: web draft of 2007, ch. 9', 'Chakraborty, Meel & Vardi 2013', 'Chakraborty, Meel & Vardi 2016, Theorems 4–5', 'ApproxMC, README', 'Stockmeyer 1983/1985, Jerrum, Valiant & Vazirani 1986, Karp & Luby (not read; known from Chakraborty, Meel and Vardi)'],
      links: { 'ApproxMC, 2013': AMC13, 'ApproxMC, 2016': AMC16, 'the tool': README, 'Arora and Barak, web draft': AB },
      statement: String.raw`Let $f$ be a $\#$P function: $f(w)=|S|$, where $S$ is the set of short certificates of $w$, each easy to check. Call $c$ an estimate within the factor $1+\eps$ if
$$\frac{|S|}{1+\eps}\le c\le(1+\eps)\,|S| .$$
**Theorem.** (a) A *randomised* algorithm with an **NP** oracle finds such a $c$ with probability at least $1-\delta$. Its time is polynomial in the input length, $1/\eps$ and $\log(1/\delta)$ (Jerrum, Valiant and Vazirani); a failure can be too high or too low.
(b) A *deterministic* polynomial-time algorithm with a **$\Sigma_2$** oracle finds one for every $\eps$ that is one over a polynomial (Stockmeyer).

So approximate counting lies inside the polynomial hierarchy, while exact counting is at least as hard as all of it (7.8).`,
      idea: String.raw`**Halve until you can count.** Draw a random parity test: a string $z$ passes if the sum of some randomly chosen bits is even (or odd, by a coin). Each test keeps about half of $S$. After $m$ tests the cell of survivors has size $n_m$ with mean
$$\mu=|S|/2^m .$$
Two different strings pass independently, so the variance of $n_m$ is at most $\mu$ too. Chebyshev’s inequality gives
$$P\bigl(|n_m-\mu|\ge a\mu\bigr)\le\frac1{a^2\mu}.$$
A cell with a large mean is close to it. So stop at the first cell with at most $T$ members and answer
$$c=n_m\,2^m ,$$
with $T$ of order $1/\eps^2$. The chances of stopping too early at the large levels add up like $1+\frac12+\frac14+\dots$, so they stay small.

**Where NP comes in.** “Does this cell have at least $j$ members?” has a short proof: list them. As $T$ is small, an NP oracle can count the cell.

**The median.** One run fails with some constant chance below $1/2$. The median of many runs is bad only if half of them are, and that chance falls exponentially. The *mean* would be spoilt by one wild run.

**Why not look for the last occupied cell?** The size of a small cell is mostly chance. Stopping when the fixed cell empties uses exactly the noisy end of the chain.

**With yes/no answers only.** Suppose an oracle only separates “at least $2K$” from “at most $K$”. Ask it about $t$ independent copies, a set of size $|S|^t$. A factor 2 there is a factor $2^{1/t}$ for $|S|$.`,
      caption: String.raw`**Halve until countable:** each small square is a string of 14 bits; the blue ones are the 1,000 members of $S$ (drawn larger when few are left). Raise $m$: the blue squares thin out by half each time, and the dots on the right follow the dashed average. At $m=6$ there are 16 left, the first cell below the threshold: $16\times64=1{,}024$. Go on to $m=14$ and see how the dots leave the line. Press **new random tests** and **go to the first small cell** a few times. Then choose the models of $(x_1\vee x_2\vee x_3)\wedge(x_3\vee x_{14})$, a set with structure: 11,264 strings.

**Two rules, 900 runs:** with random strings again and size 1,000, the last-occupied rule (answer $2^m$ for the largest $m$ whose cell still has a member) is within a factor 1.8 in 25% of the runs, and within a factor 2 in 49%. The threshold rule reaches 98% within 1.8, and all 100 medians of 9 do. Now set the threshold to 1, with the factor at 1.8: only 22% of the runs and 58% of the medians are good enough. For the formula the last-occupied rule reaches 43% within 1.8, because two powers of 2 lie that close to 11,264 and only one that close to 1,000.

**Only yes/no answers:** the gap (grey) is where the oracle may say anything. The yellow bar shows which sizes fit the answers. Switch the habit, then add copies: the bar shrinks around the true size. The lower panel shows all numbers of copies at once.`,
      scope: String.raw`**Three results, not one.** Stockmeyer’s theorem is deterministic with a stronger oracle; Jerrum, Valiant and Vazirani use randomness and NP; ApproxMC is a program that puts a SAT solver in the oracle’s place. The estimate is *multiplicative*, so it must tell zero from non-zero, which is already NP-hard.

**A tempting rule that fails.** “The largest $k$ for which *some* bucket is occupied” says nothing: some bucket is always occupied. The view tests the sensible reading, one fixed bucket.

**Published constants.** For $\eps=0.8$, $\delta=0.2$ the 2013 version takes cells of 1 to 52 solutions and 137 repetitions. The 2016 version uses a threshold of about 73 and 67 repetitions, with a number of solver calls that grows like the logarithm of the number of variables instead of linearly. For formulas in DNF both the hashing method and an older method of Karp and Luby need no oracle. The tool’s README shows $11\times2^{16}=720{,}896$ for $(x_1\vee x_2\vee x_3)\wedge(x_3\vee x_{20})$ over 20 variables. That happens to be the exact number; the output is an estimate.

**The view** uses threshold 24, one after another nested tests, and drops empty cells from the medians; they count as misses for single runs. Halving goes on until the cell is empty, also past the 20 tests of the chart. The percentages are for 900 seeded runs on these sets, not guarantees. It counts by looking at all strings, which the algorithm must not do.`,
      viz: halvingViz,
    },
    {
      num: '7.10', kind: 'Algorithm', name: 'Approximating the permanent by Markov chain Monte Carlo',
      deps: ['cplx-7.3'], see: ['stoch-7.10', 'comb-3.6', 'cplx-7.9'], tags: ['permanent', 'Markov chains', 'perfect matchings'],
      credit: 'A. Broder, 1986 (the chain); M. Jerrum & A. Sinclair, 1989 (dense graphs); M. Jerrum, A. Sinclair & E. Vigoda, 2004 (all nonnegative matrices)',
      refs: ['Arora–Barak ch. 17 (syllabus guide; not read for this page)', 'Jerrum & Sinclair 1989', 'Jerrum, Counting, Sampling and Integrating, ch. 5', 'Newman & Vardi 2020, Table 4', 'Broder 1986 and the note withdrawing the proof (not read; known from Jerrum and Sinclair)', 'Jerrum, Sinclair & Vigoda 2004 (not read; known from Jerrum’s book and from Newman and Vardi)', 'Chen, Vigoda & Yang, preprint, August 2026 (known from the abstract only)', 'Chen, Guo, Vigoda & Yang, preprint, September 2026 (known from the abstract only)'],
      links: { 'Jerrum and Sinclair': JS89, 'Jerrum’s book, chapter 5': J5, 'Newman and Vardi': NV, 'limits for general graphs (2017)': 'https://arxiv.org/abs/1712.07504', 'general graphs, preprint of October 2026': 'https://arxiv.org/abs/2610.26803', 'Chen, Vigoda and Yang, August 2026': 'https://arxiv.org/abs/2608.26599', 'Chen, Guo, Vigoda and Yang, September 2026': 'https://arxiv.org/abs/2609.20717' },
      statement: String.raw`For a 0–1 matrix $A$ of size $n\times n$, $\operatorname{per}A$ is the number of perfect matchings of the bipartite graph with an edge $ij$ where $a_{ij}=1$.

**Theorem** (Jerrum, Sinclair and Vigoda). A randomised algorithm gives, for every matrix with **nonnegative** entries and every $\eps>0$, a number within the factor $1+\eps$ of $\operatorname{per}A$ with probability at least $3/4$ (two-sided error). Its time is polynomial in the input length and $1/\eps$. No oracle is used.

**The chain.** States: perfect matchings, and *near-perfect* ones, with one free vertex (a hole) on each side. With chance $1/2$ do nothing. Otherwise draw an edge $e$. If the matching is perfect and contains $e$, remove $e$. If both ends of $e$ are holes, add $e$. If exactly one is, add $e$ and drop the matching edge at its other end.`,
      idea: String.raw`**The limit is uniform.** Every move can be undone by a move that is drawn with the same chance. So after many steps all states are equally likely. How many steps are enough is the hard part.

**From sampling to counting.** Let $m_k$ be the number of matchings with $k$ edges; $m_0=1$ and $m_1$ is the number of edges. Then
$$m_n=\prod_{k=1}^n\frac{m_k}{m_{k-1}} .$$
Run a chain on all matchings with weight $\lambda^k$. The times spent at sizes $k$ and $k-1$ are in the ratio $\lambda\,m_k/m_{k-1}$. The $m_k$ are log-concave: the ratios fall. So $\lambda=m_{k-2}/m_{k-1}$, known from the stage before, is a sound choice for stage $k$.

**When perfect matchings are too rare.** All this needs $m_{n-1}/m_n$ to be at most a polynomial. Jerrum and Sinclair prove rapid mixing if every vertex has at least $n/2$ neighbours. A chain of $k$ hexagons breaks the condition: it has one perfect matching, but $2^k$ near-perfect ones with holes at the two ends.

**Weights by holes.** Give a near-perfect matching with holes $u,v$ the weight
$$w(u,v)=\frac{\#\text{ perfect}}{\#\text{ with holes }u,v}.$$
Then each pair of holes that occurs weighs as much as all perfect matchings together. There are at most $n^2$ pairs, so the perfect ones have at least $1/(n^2+1)$ of the weight. The numbers $w$ are not known in advance. The algorithm starts with the complete graph, where they are easy, and corrects them while it fades out the missing edges.`,
      caption: String.raw`**The walk:** blue edges form the matching, red rings are the holes. It starts at a perfect matching. Press **one step more** or move the slider. In $K_{4,4}$ the limit is 24 perfect matchings among 120 states, 20%. After 100 steps the *law* of the position is already within 0.006 of its limit, but the *share* in one walk is still rough. Now take three hexagons: only 1 state in 93 is perfect. Weights by holes raise this to 1 in 53. On $K_{4,4}$ they lower the share, to 1 in 17: they buy a guarantee for all graphs, not a gain on each.

**A count from ratios:** each bar is an exact number $m_k$, each dot an estimate, multiplied up from the left. With 1,000 steps per ratio only 9 of 24 runs on $K_{4,4}$ are within a factor 1.5 of 24; with 30,000 all are. On three hexagons with 100 steps no run even sees a perfect matching: the red rings stand apart at the left. Dots at the ends “≤0.1” and “≥10” are pulled in from further out.

**Hexagon chains:** press the button to see other matchings that leave both ends free. The square shows all hole pairs; the marked cell holds $2^k$ matchings. Raise $k$ to 8: the uniform chain is at the perfect matching 1 time in 4,026, the weighted one 1 time in 318.`,
      scope: String.raw`**Who proved what.** Andrei Broder proposed the chain in 1986 and claimed rapid mixing for dense graphs. Milena Mihail found an error, and Broder withdrew the proof. Jerrum and Sinclair proved the dense case in 1989 with another method, bounds on the flow through every part of the chain. They add that a minimum degree only slightly below $n/2$ already allows an exponentially large ratio of near-perfect to perfect matchings. The 2004 theorem needs no such condition. Negative entries are excluded: there the terms can cancel.

**Polynomial, not practical.** In the $O(n^7\log^4n)$ version of 2008, Newman and Vardi count about $1.6\times10^{11}$ prescribed steps per phase for $n=4$, where the chain has just 408 states. They call it “clearly computationally infeasible”. Two preprints of 2026 claim less for 0–1 matrices: $O(n^6\log^5n)$ (Chen, Vigoda and Yang, August) and $n^3$ up to logarithms (Chen, Guo, Vigoda and Yang, September). We read only their abstracts and have not checked them.

**General graphs.** For graphs that are not bipartite the question was open for long; weights by holes alone cannot settle it (Štefankovič, Vigoda and Wilmes, 2017). In September 2026 OpenAI released a solution, and a preprint by Liu and Meng of October 2026 gives a simplified proof. We found no peer-reviewed version and have not checked them.

**The view.** Weights in the view are the ideal ones, computed by listing all matchings, which the real algorithm cannot do. It uses the 1986 moves and accepts a move with chance $\min(1,w'/w)$; the 2004 chain has slightly different moves. Few runs on small graphs show how the method works, not how fast it mixes in general.`,
      viz: matchingViz,
    },
    {
      num: '7.11', kind: 'Theorem', name: 'Random self-reducibility of the permanent',
      deps: ['cplx-7.3', 'cplx-5.5'], see: ['cplx-6.11', 'cplx-7.10'], tags: ['permanent', 'average-case hardness', 'error correction'],
      credit: 'R. Lipton, 1991; P. Gemmell & M. Sudan, 1992 (correcting many errors); J.-Y. Cai, A. Pavan & D. Sivakumar, 1999',
      refs: ['Arora–Barak ch. 8 (syllabus guide; not read for this page)', 'Jerrum, Counting, Sampling and Integrating, ch. 2, Theorem 2.7', 'Gemmell & Sudan 1992', 'Cai, Pavan & Sivakumar 1999, Theorem 1 (pp. 1–3 read)', 'US patent 4,633,470, Welch & Berlekamp, filed 1983', 'Lipton 1991 (not read; known from Jerrum)'],
      links: { 'Jerrum’s book, chapter 2': J2, 'Gemmell and Sudan': GS, 'Cai, Pavan and Sivakumar': CPS, 'Welch and Berlekamp, patent': PATENT },
      statement: String.raw`Let $p\ge n+2$ be prime, and let a program give $\operatorname{per}M$ modulo $p$ correctly for all but a fraction $\delta$ of the $n\times n$ matrices $M$ over GF($p$). Take **any** matrix $A$. Draw $R$ uniformly, ask the program about
$$A+tR,\qquad t=1,\dots,n+1,$$
and let $q$ be the polynomial of degree at most $n$ through the answers. Then
$$\begin{aligned}&P\bigl(q(0)=\operatorname{per}A\bigr)\\&\qquad\ge1-(n+1)\,\delta .\end{aligned}$$
**Corollary** (Lipton). Suppose a polynomial-time algorithm is right on all but a fraction $\frac1{3(n+1)}$ of the matrices, for every $n$ and prime $p$. Then every $\#$P problem has a randomised polynomial-time algorithm with small two-sided error.`,
      idea: String.raw`**The permanent on a line is a polynomial.** Each product in $\operatorname{per}(A+tR)$ takes one entry from each row, and each entry has degree 1 in $t$. So
$$h(t)=\operatorname{per}(A+tR)$$
has degree at most $n$. Its $n+1$ values at $t=1,\dots,n+1$ determine it, and $h(0)=\operatorname{per}A$.

**Each question looks random.** For a fixed $t\ne0$ the map $R\mapsto A+tR$ is one-to-one. So each single matrix $A+tR$ is uniform, whatever $A$ is, and hits a wrong answer with chance $\delta$. The $n+1$ matrices together are *not* independent, but the union bound does not need that. The point $t=0$ is $A$ itself and is never asked.

**From one prime to whole numbers.** For a 0–1 matrix $\operatorname{per}A\le n!$. Repeat with $n$ different primes, each at least $n+2$; their product exceeds $n!$, so the remainders fix the number (Chinese remainder theorem). Such primes can be taken of size $O(n\log n)$, so trial division finds them quickly and the arithmetic stays cheap. For each prime repeat and take the majority first, so that all $n$ are right together. As the 0–1 permanent is $\#$P-complete (7.3), the corollary follows.

**Correcting wrong answers.** Ask at $m$ points and allow up to $k$ wrong values, with $2k+n<m$. Two polynomials of degree $n$ cannot both be that close to the answers $y_i$. To find the right one, look for a polynomial $W$ of degree $k$ with leading coefficient 1, and $N$ of degree at most $k+n$, with
$$N(t_i)=y_i\,W(t_i)\quad\text{for all }i .$$
These are linear equations. The answer is $h=N/W$, and $W$ is zero at the wrong points (Berlekamp and Welch).`,
      caption: String.raw`**Four points on a line:** here $n=3$. The program is wrong on *every* matrix with entries 0 and 1, so also on $A$. Asked directly it says 7 instead of 3. Yet the four matrices on the line look random, the answers 3, 2, 6, 10 are right, and the polynomial $3+8t+2t^2+t^3$ gives 3 at $t=0$. A ring is the polynomial, the grey bar behind it the true permanent. Move $t$ to see each matrix. Use only 2 or 3 answers: too few for degree 3; rings leave their bars and the value at 0 is wrong. Go back to 4 answers, then choose “about 1 matrix in 10” and press **another direction R** several times; for about a third of the directions a wrong answer lands on the line.

**Repair wrong answers:** all ten points $t\ne0$ are used. Up to 3 wrong answers are found, wherever they lie; the locator is zero there. With 4 random ones the answers are rejected here. Now choose **placed to mislead**: with 4 wrong answers, another cubic fits 7 of the 10 points, and the decoder returns the wrong permanent.

**How often it works:** move the share $\delta$ of bad matrices. Four answers follow the proof’s bound from above; correction with 28 points holds almost perfectly up to $\delta=7/29$. If one entry decides which matrices are bad, the errors on a line are not independent: see the bars.`,
      scope: String.raw`**What “right on most, so right on all” needs.** Uniform matrices over a *large enough field*, a corrector that may toss coins, and a small chance of error for each input. It says nothing about random 0–1 matrices: Jerrum lists their difficulty as an open problem, since there is no room for a line. It is also a statement about hardness only if $\#$P problems are hard. In characteristic 2 the permanent equals the determinant and is easy.

**Better thresholds.** Correction along a *curve* instead of a line lets the program be wrong on nearly half of the matrices, $\frac12-\frac1{\mathrm{poly}(n)}$ (Gemmell and Sudan). Cai, Pavan and Sivakumar use list decoding: a deterministic polynomial-time algorithm that is right on just a fraction $1/n^k$ of the matrices, for all $n$ and all primes $p\ge9n^{2k+2}$, would already give $\mathrm P^{\#\mathrm P}=\mathrm{BPP}$.

**A slip in a source.** The worked example of Gemmell and Sudan over GF(17) prints $3x^4+12x^3+9x^2+11x+4$; we get $3x^4+12x^3+8x^2+13x+4$. This page uses its own example.

**The view.** The faulty programs are ours: a fixed rule decides which matrices get a wrong answer. In the last mode $p=29$, 500 directions $R$ are drawn for each $\delta$, for the matrix $A$ of the first mode. “Correct” means at most 12 of 28 answers are wrong; beyond that the decoder rejects or misleads.`,
      viz: lineViz,
    },
  ],
};
