// UML chapter 8, part a: 8.1, 8.1a, 8.1b, 8.2. Views in ch08.viz.js, models in ch08a.model.shared.js, Zoo data in ch08.data.shared.js.
import { boxViz, costViz, literalViz, rpViz } from './ch08.viz.js';

const BOOK = 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/understanding-machine-learning-theory-algorithms.pdf', KLPV = 'https://www.cis.upenn.edu/~mkearns/papers/klpv-ml.pdf', THESIS = 'https://www.cis.upenn.edu/~mkearns/papers/thesis.pdf', ZOO = 'https://archive.ics.uci.edu/dataset/111/zoo', DANIELY = 'https://arxiv.org/pdf/1505.05800', AB = 'https://theory.cs.princeton.edu/complexity/book.pdf', CONRAD = 'https://kconrad.math.uconn.edu/blurbs/ugradnumthy/millerrabin.pdf', AKS = 'https://www.cse.iitk.ac.in/users/manindra/algebra/primality_v6.pdf';

export default {
  collection: 'ml', chapter: 8, title: 'The Runtime of Learning',
  summary: String.raw`Sample complexity is not the whole story: a learner should also run in time polynomial in the natural parameters, and its output must be cheap to evaluate. For axis-aligned rectangles and Boolean conjunctions one pass over the examples finds a rule without mistakes whenever one exists. With wrong labels, finding the best rule of these classes is NP-hard as the dimension grows. Properly learning 3-term DNF formulas is hard even without wrong labels, unless RP = NP — yet the same class is learned efficiently by an improper learner that works with conjunctions in a larger space. Under cryptographic assumptions some classes are learnable from few examples but not in polynomial time.`,
  items: [
    {
      num: '8.1', kind: 'Definition', name: 'Computational complexity of a learning algorithm',
      deps: ['ml-3.4'], see: ['ml-4.6', 'ml-2.3', 'toc-12.2'], tags: ['runtime', 'efficient learning', 'sample complexity'], credit: 'Shalev-Shwartz & Ben-David, 2014 (this form); efficient PAC learning: Leslie Valiant, 1984 (as credited there)',
      refs: ['UML §8.1.1', 'UML §8.1–8.2.1 and §8.6, pp. 101–104 and 110 of the authors’ PDF', 'Daniely 2016, §1 (the same two conditions)', 'Valiant 1984 (not read; known from UML §8.6)'],
      links: { 'the book (authors’ PDF)': BOOK, 'Daniely 2016': DANIELY },
      statement: String.raw`Count abstract operations, up to a constant factor. A learner $A$ **solves** a task $(Z,\mathcal H,\ell)$ in time $O(f)$ if there is a constant $c$ such that for every distribution $\mathcal D$ on $Z$ and all $\varepsilon,\delta\in(0,1)$:
(a) $A$ stops after at most $c\,f(\varepsilon,\delta)$ operations;
(b) its answer $h_A$ labels one new point in at most $c\,f(\varepsilon,\delta)$ operations;
(c) with probability at least $1-\delta$,
$$L_{\mathcal D}(h_A)\le\min_{h\in\mathcal H}L_{\mathcal D}(h)+\varepsilon.$$
For a **sequence** of tasks $(Z_n,\mathcal H_n,\ell_n)$ the runtime is $O(g)$ if task $n$ is solved in time $O(f_n)$ with $f_n(\varepsilon,\delta)=g(n,\varepsilon,\delta)$. $A$ is **efficient** for the sequence if $g$ is at most a constant times a polynomial in $n$, $1/\varepsilon$ and $1/\delta$. The answer $h_A$ need not lie in $\mathcal H$.`,
      idea: String.raw`**Why not measure time against the number of examples?** A learner given far more examples than it needs can ignore the rest. More data does not make the task harder. So time is measured against what makes the task hard: the dimension $n$, the accuracy $1/\varepsilon$ and the confidence $1/\delta$.
**Why limit the answer too?** Otherwise a learner could cheat. It stores the sample, says "done", and does all the searching when the first new point arrives. Condition (b) stops that.
**The sequence decides.** Trying every rule costs about $|\mathcal H_n|\cdot m$ operations for $m$ examples. If $\mathcal H_n$ has $n$ rules, this is polynomial. If it has $2^n$ rules, $m$ still grows only like $\ln|\mathcal H_n|=n\ln2$, but the count is exponential. **Few examples do not mean little work.**
**How to see the difference.** Double $n$. A polynomial count like $n^k$ grows by the fixed factor $2^k$. An exponential count is multiplied by a factor that itself grows with $n$. On axes with powers in both directions, $n^k$ is a straight line and an exponential bends upwards; with powers only on the vertical axis, it is the exponential that is straight.
**One slow algorithm proves nothing about the task.** The search here is slow, and one pass solves the same task quickly.`,
      caption: String.raw`**Count and compare:** two learners get the same examples. Raise $n$ and compare the two doubling factors in the text. Raise the budget exponent $k$: the red curve passes every such budget, only later. Then let $1/\varepsilon$ grow for a fixed $n$: now the search is a straight line too. Try boxes, starting at $n=1$, and raise $n$: the red line gets steeper until it leaves the chart. **How many rules?** Every curve is the same method, "try every rule". Switch from $n$ rules to $2^n$ rules: at $n=60$ and $1/\varepsilon=10$ the examples grow from 1557 to 9056, about 6 times; the operations grow from 93,420 to about $10^{22}$. **Work put off:** "search" means: try every rule. Compare the teal bars of the two "store now" learners: equal. Now compare their purple bars. Set $1/\varepsilon=10$ and $k=4$ and lower $n$ to 7 or less: all four learners stay inside the budget. For a large $1/\varepsilon$ this budget can be too small at every $n$: it does not grow with $1/\varepsilon$, as the definition would allow.`,
      scope: String.raw`**What is counted.** One operation is one look at a label or a literal, or one comparison of a coordinate. The curves are the largest counts possible for the stated number of examples; the rings are counts from real seeded runs with about half of the examples positive, done only for small counts (up to 100,000 for one pass, about 630,000 for the search). Drawing the examples is not counted. Constants do not matter for the definition, so no seconds are shown.
**The number of examples** is what a theorem says is enough, not what is needed: with $\delta=0.05$,
$$\begin{aligned}&\lceil(\ln|\mathcal H|+\ln\tfrac1\delta)/\varepsilon\rceil&&\text{(conjunctions)},\\&\lceil2n\ln(2n/\delta)/\varepsilon\rceil&&\text{(tight box)},\\&\lceil2\ln(2|\mathcal H|/\delta)/\varepsilon^2\rceil&&\text{(any labels)}.\end{aligned}$$
The first two need labels that some rule of the class really makes. So the first and third view check conditions (a) and (b) for such distributions only. The definition asks for every $\mathcal D$. With arbitrary labels, finding the best rule of these classes is NP-hard as $n$ grows, so an efficient learner that must answer with a rule of the class is not to be expected (8.1c). A learner that may answer with any rule is another matter: for it, hardness is known only under further assumptions. In the search over boxes, the smallest box without mistakes wins, so it gives the same answer as one pass.
**Postponing work is not forbidden.** "Store now, one pass later" is a silly but efficient learner: both of its bars are polynomial.
**Polynomial is a coarse test.** $n^{100}$ is polynomial and useless. A finite picture cannot prove that a curve is or is not polynomial; here the formulas do.`,
      viz: costViz,
    },
    {
      num: '8.1a', kind: 'Algorithm', name: 'Efficient ERM for axis-aligned rectangles (realizable)', verify: true,
      deps: ['ml-8.1', 'ml-6.6b'], see: ['ml-2.3', 'ml-2.1c'], tags: ['ERM', 'rectangles', 'realizable case'], credit: 'Textbook algorithm; this form: Shalev-Shwartz & Ben-David, 2014',
      refs: ['UML §8.2.2', 'UML §8.2.2 and equation (8.1), pp. 104–105 of the authors’ PDF'],
      links: { 'the book (authors’ PDF)': BOOK },
      statement: String.raw`Let $\mathcal H_n$ hold the rules that say 1 exactly inside a box
$$\begin{gathered}[a_1,b_1]\times\dots\times[a_n,b_n]\subset\mathbb R^n,\\a_i\le b_i.\end{gathered}$$
Let $S$ be $m$ labelled examples with at least one positive, and suppose **some box labels all of $S$ correctly**. Then the box with
$$\begin{aligned}a_i&=\min\{x_i:(x,1)\in S\},\\b_i&=\max\{x_i:(x,1)\in S\}\end{aligned}$$
makes no mistake on $S$, so it is an empirical risk minimizer. One pass finds it. With $m_+$ positive examples it takes
$$m+2n\,m_+\ \le\ m(2n+1)$$
operations: one look at each label and two comparisons for each coordinate of a positive example. That is $O(nm)$.`,
      idea: String.raw`**Positive examples are safe by construction.** Each lies between the smallest and the largest value in every coordinate.
**Negative examples are safe because of the promise.** Let $R$ be a box that fits all labels. $R$ contains every positive example, so in each coordinate it contains their smallest and largest value. Hence the tight box lies inside $R$. No negative example is in $R$, so none is in the tight box.
The second step uses the promise, and only that step. One wrong label can destroy it: a point far outside that is called positive must be inside the tight box, and it drags a side across many negatives.
**Why it is cheap.** The coordinates do not have to be tried together. Each side is found on its own, so $n$ coordinates cost $n$ times as much, not a power with $n$ in the exponent.
**From here to learning.** By the usual argument with one strip along each of the $2n$ sides, $m\ge2n\ln(2n/\delta)/\varepsilon$ examples give risk at most $\varepsilon$ with probability at least $1-\delta$. This number is polynomial, and one label costs at most $2n$ comparisons. So this is an efficient learner for labels made by a box (when no positive example turns up, it may answer with a one-point box).`,
      caption: String.raw`**One pass:** read the examples one after another. The box only ever grows, and never leaves the dashed one. On the right each side moves towards its hidden place in jumps, and more and more rarely. Drag a corner of the hidden box: other labels, same rule. **Break the promise:** one point far outside is wrongly called positive. The blue box must swallow it; compare its bar with the green one. Press "undo all flips": now some box fits, and the blue one makes no mistake. Then flip a positive example in the middle of the box instead: often one pass is then as good as the search. Last, press "no positive example". **More dimensions:** every column is one coordinate. Raise $n$ and watch the count: the gold dot climbs a straight line. Each orange dot shows a coordinate in which a negative example falls out.`,
      scope: String.raw`**No positive example.** Then the smallest and largest value do not exist, and the book’s class has no empty box, since it asks for $a_i\le b_i$. The rule above says nothing. Any box that avoids all examples will do, for instance a single unseen point.
**With wrong labels** the tight box is in general not the best box; whether it still is depends on which label is wrong. The best box in the second view comes from an exact search over all boxes with sides at examples. In the plane that is quick. When the dimension grows together with the sample, finding the best box is NP-hard (8.1c). For any fixed dimension it stays polynomial.
**The examples are made up:** 120 seeded points spread evenly over the square, 40 of them in the second view, and in the third view half of the examples placed inside a hidden box. That half is needed for a fair count: with evenly spread points a box of side 1/2 would catch a share $2^{-n}$ of them, the positives would vanish as $n$ grows, and the pass would look cheaper than $O(nm)$.
**No training mistake is not no risk.** The box is too small almost always; how much too small is the subject of the sample bound, not of this lesson.
**Comparing numbers** counts as one operation, however many digits they have.`,
      viz: boxViz,
    },
    {
      num: '8.1b', kind: 'Algorithm', name: 'Efficient ERM for Boolean conjunctions (realizable)', verify: true,
      deps: ['ml-8.1'], see: ['ml-2.3', 'ml-7.7'], tags: ['ERM', 'conjunctions', 'positive examples'], credit: 'Leslie Valiant, 1984 (algorithm L; as reported by Kearns, Li, Pitt & Valiant)',
      refs: ['UML §8.2.3', 'UML §8.2.3, p. 106 of the authors’ PDF', 'Kearns, Li, Pitt & Valiant, Recent results on Boolean concept learning, §2 and Theorem 11', 'Kearns, thesis (credit to Valiant)', 'Forsyth 1990, Zoo data, UCI, DOI 10.24432/C5R59V', 'Valiant 1984 (not read; known from the two texts above)'],
      links: { 'the book (authors’ PDF)': BOOK, 'Kearns, Li, Pitt & Valiant': KLPV, 'Kearns’ thesis': THESIS, 'Zoo data (CC BY 4.0)': ZOO },
      statement: String.raw`Points are $x\in\{0,1\}^n$. A **literal** is $x_i$ or $\neg x_i$. A conjunction says 1 where all its literals hold; the empty one says 1 everywhere. Start with all $2n$ literals:
$$h_0=x_1\wedge\neg x_1\wedge\dots\wedge x_n\wedge\neg x_n,$$
which says 0 everywhere. For each **positive** example, cross out the literals it violates. Skip the negative ones. Let $h$ be what is left.
(a) $h$ says 1 to every positive example.
(b) Every conjunction that does so contains only literals of $h$; so where $h$ says 1, it says 1 too.
(c) If some conjunction labels all $m$ examples correctly, then so does $h$.
The order of the examples does not matter. The runtime is $O(mn)$. The class has $3^n+1$ members.`,
      idea: String.raw`**What crossing out means.** A literal that is false for a positive example cannot be part of the truth. So nothing is lost that a fitting rule could need.
**Why no negative is wrongly accepted.** Let $c$ be a conjunction that fits all labels. Its literals hold at every positive example, so none of them is ever crossed out: $h$ contains all of $c$, perhaps with more. More literals mean fewer yeses. A negative example is refused by $c$, hence by $h$.
**The converse is a test.** Suppose $h$ says 1 to a negative example. By (b), every conjunction that accepts all positives also accepts this point. So **no** conjunction fits. One pass answers "is there a fitting conjunction?".
**Order.** A literal survives exactly if it holds at every positive example, and "every" has no order.
**Count.** After the first positive example at most one of $x_i,\neg x_i$ is left. So at most $2n+n(m_+-1)$ literals are looked at, for $m_+\ge1$ positive examples.
**A picture.** The positives span a smallest subcube of $\{0,1\}^n$. That is where $h$ says 1. It is the tight box of 8.1a, for corners of a cube.`,
      caption: String.raw`**Real animals:** the first mammal, the aardvark, has just removed half of the 30 literals. Press "to the next deletion": the text names who crosses out what, and blue is what is left. Read to the end, then choose another order: the staircase changes, its last step does not. Now try reptiles: the newt gets a wrong yes, so no conjunction fits. **Your own examples:** tap a point to label it 1, then 0, then to clear it, or use the slider and the buttons. Look for a set of labels with only one fitting conjunction. Then load the one that nothing fits and find the four points that force it. **One wrong label:** one bar per animal. Press "the worst one" and see which literals it destroys. Then compare the purple bars with the teal ones: a missing positive does little harm here, a false one a lot.`,
      scope: String.raw`**The data.** Zoo, compiled by R. S. Forsyth in 1990 and published by the UCI repository under CC BY 4.0: 101 rows, 15 yes/no attributes. We left out the number of legs, numbered the two frogs, and call the row "girl" human. The labels follow the file. The 101 rows have only 53 different attribute patterns.
**What comes out.** For mammals one pass keeps milk, backbone, breathes, not feathers, not venomous. It looks at 333 literals in the order of the file, where the bound gives 630. "Milk" alone would fit too: $h$ is the most cautious fitting rule, not the shortest and not a definition of a mammal. In other animals its extra literals could be wrong; the platypus, for one, is not venomous in this file.
**Reptiles and insects** have no fitting conjunction. An exact search over all conjunctions finds nothing better than the one-pass result there (1 and 2 mistakes). So broken realizability does not always hurt. In the third view it does: one conjunction with a single mistake is known, and one pass often makes dozens.
**No positive example** is no problem here, unlike in 8.1a: all literals stay and $h$ says 0 everywhere.
**Beyond.** With wrong labels, finding a conjunction with the fewest mistakes is NP-hard as $n$ grows (8.1c). Kearns, Li, Pitt and Valiant also explain the algorithm with animals, on an invented example of lions.`,
      viz: literalViz,
    },
    {
      num: '8.2', kind: 'Definition', name: 'The complexity class RP',
      deps: ['ml-8.1'], see: ['cplx-5.2', 'nt-3.12', 'cplx-5.4', 'nt-3.11'], tags: ['randomized algorithms', 'one-sided error', 'primality'], credit: 'John Gill, 1977 (as credited by Arora & Barak); primality test: Gary Miller, Michael Rabin',
      refs: ['UML §8.7', 'UML Definition 8.2 and its footnote, pp. 112–113 of the authors’ PDF', 'Arora & Barak, web draft 2007, §7.3–7.4.1', 'Conrad, The Miller–Rabin test, §1–2 and §5', 'Agrawal, Kayal & Saxena, PRIMES is in P, introduction', 'Gill 1977 and Rabin 1980 (not read; known from Arora & Barak and from Conrad)'],
      links: { 'the book (authors’ PDF)': BOOK, 'Arora & Barak (draft)': AB, 'Conrad’s notes': CONRAD, 'Agrawal, Kayal & Saxena': AKS },
      statement: String.raw`A decision problem is in **RP** (randomized polynomial time) if some algorithm that may toss coins stops after polynomially many steps on **every** input and, depending on the true answer,
$$\begin{aligned}\text{NO:}&\ \ \Pr[\text{says YES}]=0,\\\text{YES:}&\ \ \Pr[\text{says YES}]\ge\tfrac12.\end{aligned}$$
The chance is over the coins, for each fixed input. So a YES is always right, and a NO may be wrong.
Run it $k$ times with **independent** coins and say YES if any run did. For a YES-instance,
$$\Pr[\text{all }k\text{ runs say NO}]\le2^{-k},$$
and a NO-instance is still never accepted. Hence any constant strictly between 0 and 1 in place of $\tfrac12$ gives the same class. One has
$$\mathrm P\subseteq\mathrm{RP}\subseteq\mathrm{NP}.$$`,
      idea: String.raw`**Example: "is this odd number composite?"** Write $n-1=2^sd$ with $d$ odd. Draw a base $a$ from $1,\dots,n-1$ and look at $a^d,a^{2d},\dots,a^{2^{s-1}d}$ modulo $n$. If $n$ is prime, the list starts with 1 or contains $-1$. If neither happens, $a$ is a **witness**: $n$ is certainly composite.
A prime has no witness. For an odd composite $n$ at least $\tfrac34$ of the bases are witnesses. This is a theorem of Monier and Rabin; we do not prove it here. So the Miller–Rabin test puts "composite" in RP, and "prime" in the mirror class coRP.
**Repeat.** All $k$ runs must fail at once. For independent runs with success chance $p$ that is $(1-p)^k$. To push it below a target $t$ you need about $\ln(1/t)/p$ runs at most, whatever constant $p>0$ you start with.
**Why RP lies in NP.** A run that says YES is a proof: its coins can be checked later.
**Why learning theory needs it.** A learner uses random examples and may fail with probability $\delta$. Take a fast *proper* learner, one that must answer with a rule of the class. Run it on examples drawn from a given finite sample, with $\varepsilon$ so small that a single mistake would be too much, and say YES only if its answer fits the whole sample. A YES is then always right, and a NO may be wrong: an algorithm of this kind. An answer from outside the class would prove nothing about the class. That is why the hardness result for 3-term DNF (8.1d) says "unless RP = NP", not "unless P = NP".`,
      caption: String.raw`**Draw and check:** each row is one experiment with up to $k$ draws of a base $a$. It stops with YES at the first proof; if all $k$ draws fail, it says NO. Lower $k$ to 1 for 12,403 and count the NOs, all wrong; then raise it. Press 7919, a prime: no draw ever accuses it. Go back to 8911 and change to Fermat’s test: it never accuses a prime either, but here only 1 draw in 5 helps. **Every odd number:** each dot is one composite. With Miller–Rabin none lies under the orange line, and only 9 touches it. With Fermat some fall under 1/2. **Repeat and decide:** start with "one YES is enough" and move $p$: every $p$ above 0 goes down in the end, only at another speed. Set $p$ to 0.40 and decide by "more than half YES". Compare $k=1,3,9,39$: the chance of a miss is 0.60, 0.65, 0.73, 0.90, so in the long run more runs make it worse. At even $k$ a tie counts as NO, so the curve zigzags. Then use the same draw each time.`,
      scope: String.raw`**What the error means.** $4^{-k}$ bounds the chance that a *given* composite survives $k$ draws. It is not the chance that a number which survived is composite. That also depends on how common primes are among the numbers you test (Conrad gives the correction).
**The counts** are exact for every $n$ shown: a closed formula, checked against testing each base. The base is drawn from $1,\dots,n-1$, where 1 and $n-1$ are never witnesses. If they are left out, the share is always above 3/4. The 16 rows and 400 experiments use seeded pseudo-random draws (we picked a typical set for the start); their share can be 0 while the true chance is not.
**Fermat’s test** asks only whether $a^{n-1}\not\equiv1$. For primes it is never wrong. But for some composites, the Carmichael numbers, only bases sharing a factor with $n$ help. The page shows shares down to 18% below 20,001. This finite list alone neither proves nor refutes that some constant floor holds for all $n$.
**Conventions.** The book uses 1/2, Arora and Barak use 2/3; repetition makes them equal. "More than half" is the right rule for two-sided error (BPP), and needs $p>\tfrac12$.
**Known and open.** Primality no longer needs coins: Agrawal, Kayal and Saxena gave a deterministic polynomial-time algorithm. Miller’s earlier deterministic test relied on the generalized Riemann hypothesis; Rabin’s version uses coins instead. Whether P = RP, and whether RP = NP, is open; NP is widely believed to be larger. RP lies in BPP, while BPP ⊆ NP is not known.`,
      viz: rpViz,
    },
  ],
};
