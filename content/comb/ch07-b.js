// Combinatorics, chapter 7, part b: 7.5, 7.6, 7.7 and 7.12. Views in ch07b.viz.js, models in ch07b.model.shared.js, tables in ch07b.data.shared.js.
import { schenstedViz, ulamViz, involutionViz, rskViz } from './ch07b.viz.js';

const AIGNER = 'Aigner ch. 8 (syllabus guide; not read for this page)', SCHENSTED = 'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/B5098D9BC8B226C575402B971852C05E/S0008414X00013146a.pdf/longest-increasing-and-decreasing-subsequences.pdf', SURVEY = 'https://math.mit.edu/~rstan/papers/ids.pdf', PATIENCE = 'https://www.stat.berkeley.edu/~aldous/Papers/me86.pdf', KNUTH = 'https://msp.org/pjm/1970/34-3/pjm-v34-n3-p09-p.pdf', SCHUTZ = 'https://journals.msp.org/mscand/article/download/2644/2643';

export default {
  collection: 'comb', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Schensted: longest increasing subsequence = first row',
      deps: ['comb-7.3', 'comb-1.3'], see: ['algo-7.6', 'comb-7.6', 'comb-7.12'], tags: ['increasing subsequences', 'Young tableaux', 'Robinson–Schensted'], credit: 'Schensted, 1961 (first row and first column); Greene, 1974 (all rows)',
      refs: [AIGNER, 'Schensted 1961, Canad. J. Math. 13, 179', 'Stanley 2006, Increasing and decreasing subsequences and their variants', 'Aldous & Diaconis 1999, Bull. AMS 36, 413', 'Greene 1974, Adv. Math. 14 (not read; statement from Stanley’s survey)'],
      links: { schensted: SCHENSTED, survey: SURVEY, 'patience sorting': PATIENCE },
      statement: String.raw`Let $w$ be a word of $n$ different numbers and $P$ its insertion tableau (7.3), of shape $\lambda=(\lambda_1,\lambda_2,\dots)$. A **rising chain** is a subsequence of $w$ that increases from left to right; a falling chain decreases. Then

- the longest rising chain has $\lambda_1$ letters, the length of row 1;
- the longest falling chain has as many letters as $P$ has rows.

**Greene’s theorem** says what the other rows mean. For every $k$,
$$\lambda_1+\dots+\lambda_k=C_k,$$
where $C_k$ is the largest number of letters that $k$ rising chains can cover together.
Columns do the same for falling chains. Only the *lengths* agree. Row 1 itself is often no chain of $w$, and $\lambda_2$ alone is not the longest chain left after one is removed.`,
      idea: String.raw`Watch one place $j$ of row 1. The letters that ever stand there get smaller and smaller, because each pushes out a larger one. A rising chain can therefore use at most one letter from each place, so it has at most $\lambda_1$ letters.
In the other direction, when a letter arrives in place $j>1$, a smaller letter stands in place $j-1$ at that moment, and it came earlier in the word. Remember it. Start from any letter in the last place and follow these memories back: this gives a rising chain with one letter from every place. So the bound is reached. The letters at the end of row 1 may have arrived much later, which is why they need not form a chain. Reading the word backwards turns $P$ on its diagonal (Schensted), and this gives the rows.
For Greene’s theorem, one can change the word by small swaps that keep $P$ and also keep the number covered by $k$ chains. In this way $w$ becomes the word that lists the rows of $P$ from the bottom up. There the first $k$ rows are $k$ rising chains; and since every column is a falling chain, no $k$ chains can cover more. The step with the swaps is not carried out here.`,
      caption: String.raw`**The first row:** go back to the first letter and read on, one letter at a time. The piles show who stood in each place of row 1; the blue chain takes one letter from each. Then try 2 3 1: row 1 is “1 3”, but 3 comes before 1. Type words of your own. **The other rows:** two chains cover all of 2 3 6 1 4 5. Switch to “longest first”: the longest chain, 2 3 4 5, leaves 6 and 1, which fall, so only five letters are covered. Let the chains fall and the columns take over. **All permutations:** each cell counts the permutations with these two lengths. Tap a cell or move the sliders to see its shapes. With 3 and 3 chosen, raise $n$ from 9 to 10 and the cell 3, 3 turns red: ten letters do not fit into 3 rows of 3.`,
      scope: String.raw`The two lengths and Greene’s theorem were checked here for all permutations of up to 6 letters, against searches that never use a tableau. That illustrates the theorems; it does not prove them.
**How often is row 1 a chain?** For 5 of the 6 permutations of 3 letters, 17 of 24, 72 of 120, 363 of 720, 2,133 of 5,040: a shrinking share. The smallest failure is 2 3 1. A longest chain is usually not the only one; the page shows one of them.
**How often does “longest first” fail?** With two chains and the luckiest choice of the first one, never up to 5 letters. For 6 letters it fails for exactly two permutations: 2 3 6 1 4 5 and 4 1 2 5 6 3.
**Counting.** Pairs of tableaux of one shape match the permutations (7.3), so a shape with $f$ standard tableaux stands for $f^2$ of them. The empty red cells are the Erdős–Szekeres theorem (1.3): if no chain rises beyond $p$ and none falls beyond $q$ letters, the shape fits into $q$ rows of $p$ cells, and $n\le pq$. At $n=pq$ only the full rectangle is left. Schensted’s own example can be set here: $n=25$, rising 21, falling 3, with $21{,}000^2+31{,}350^2=1{,}423{,}822{,}500$ permutations.
**Repeated letters.** The numbers must differ here. With repeats, rows stand for chains that never fall and columns for chains that strictly fall (Schensted, part II); 7.12 uses this. Fast ways to find a longest chain are the subject of algo-7.6.`,
      viz: schenstedViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'Ulam’s problem: increasing subsequences of random permutations',
      deps: ['comb-7.5'], see: ['prob-6.5.2', 'algo-7.6'], tags: ['random permutations', 'limit shape', 'Tracy–Widom', 'patience sorting'], credit: 'Ulam, 1961 (the question); Vershik & Kerov, 1977, and Logan & Shepp, 1977 (limit shape); Baik, Deift & Johansson, 1999 (fluctuations)',
      refs: [AIGNER, 'Baik, Deift & Johansson 1999, J. AMS 12 (read as arXiv math/9810105)', 'Aldous & Diaconis 1999, Bull. AMS 36, 413', 'Stanley 2006, Increasing and decreasing subsequences and their variants', 'Bornemann 2023, arXiv 2301.02022 (expansion of mean and variance)', 'Bornemann 2010, arXiv 0904.1581 (numbers of the Tracy–Widom law)', 'Logan & Shepp 1977; Vershik & Kerov 1977; Ulam 1961; Hammersley 1972; Odlyzko & Rains (not read; known from the papers above)'],
      links: { fluctuations: 'https://arxiv.org/pdf/math/9810105', 'patience sorting': PATIENCE, survey: SURVEY, 'finite sizes': 'https://arxiv.org/pdf/2301.02022', 'Tracy–Widom numbers': 'https://arxiv.org/pdf/0904.1581' },
      statement: String.raw`Choose one of the $n!$ permutations of $n$ letters, **all equally likely**. Let $L_n$ be the length of its longest rising chain, which is the first row of its tableau (7.5). Then the average satisfies
$$\frac{\mathbb E(L_n)}{\sqrt n}\longrightarrow 2 .$$
The whole tableau, scaled by $1/\sqrt n$, settles onto one curve:
$$\begin{aligned}y&=\tfrac2\pi(\sin t-t\cos t),\\x&=y+2\cos t,\quad 0\le t\le\pi.\end{aligned}$$
Around its centre $L_n$ varies only on the scale $n^{1/6}$:
$$\frac{L_n-2\sqrt n}{n^{1/6}}\longrightarrow F_2 ,$$
in distribution. $F_2$ is the **Tracy–Widom law**, with mean −1.7711 and variance 0.8132. It is not a normal curve.`,
      idea: String.raw`**Why $\sqrt n$?** By Erdős–Szekeres (1.3) the longest rising and the longest falling chain have a product of at least $n$. Their averages are equal, because reading backwards exchanges them, so the average of $L_n$ is at least $\sqrt n$.
**Why a curve?** A shape $\lambda$ comes up with probability $(f^\lambda)^2/n!$. The hook formula (7.2) makes this small unless the hooks have a small product. For large $n$ nearly all the weight lies on shapes close to the best one, and finding that one is a problem of the calculus of variations. Its answer is the curve, which meets the axes at 2.
**Why is the 2 a separate step?** The curve speaks about areas. A few very long rows would hardly change it, so it gives only “at least 2”. The proof that the first row is not longer is a further argument.
**Why so slow?** The mean of $F_2$ is negative. The average falls short of $2\sqrt n$ by about $1.77\,n^{1/6}$, so the ratio misses 2 by about $1.77\,n^{-1/3}$: ten times more accuracy costs a thousand times more letters. The proof of the last limit uses heavy tools and is not given here.`,
      caption: String.raw`**One big permutation:** raise $n$ to 100,000 and watch the steps melt into the curve. The middle picture enlarges what is left between them; its scale changes with the gap. The first row stays short of 2: the average there is 1.963. Then let late letters tend to be larger. Now the orders are not equally likely, and both the 2 and the curve are lost. **Many of them:** bars are lengths that occurred, green dots the limit law for each whole number. At $n=10$ the law is much too wide; at 100,000 it fits well. Change the power: only near 1/6 do the purple rings stay level. At 0.250 the black dots alone look almost level, so small cases mislead. **A game of patience:** deal the pack card by card. The number of piles is $L_{52}$. Then allow any pile and deal the same pack again.`,
      scope: String.raw`**Who showed what.** Hammersley (1972) proved that the limit of $\mathbb E(L_n)/\sqrt n$ exists. Logan and Shepp, and independently Vershik and Kerov, found the curve and “at least 2” in 1977; Vershik and Kerov also gave “at most 2”. So Baik, Deift and Johansson describe it; the existence proof is prob-6.5.2.
**The numbers here.** Every dot on the right of the first view is a permutation of its own, not a longer piece of the last one. The purple average is Bornemann’s expansion with six terms: $2\sqrt n$, $\tfrac12$, and four more with powers of $n$ from $\tfrac16$ down to $-\tfrac56$. It rests on three hypotheses named in that paper; at $n=52$ it gives 11.56638 against the exact 11.56637. For $n\le52$ the shares are exact sums over all shapes. For $n$ = 100 and 1,000 there are 2,000 seeded permutations, for 10,000 there are 1,000, and for 100,000 only 300, so those bars are ragged.
**Whole numbers.** $L_n$ is a whole number, so its law is a staircase. The green dot at $l$ is $F_2$ at $l$ minus $F_2$ at $l-1$; this alone moves the average up by 1/2.
**The far dots.** Purple: simulations by Odlyzko and Rains, as printed in table 2 of Aldous and Diaconis. The last, $n=10^{10}$, rests on 4,000 permutations. That paper prints the constant of the mean as 1.711; the value is 1.771.
**Lean.** There each letter gets the bonus (place)/$n$ on top of a random number between 0 and 1. In the first draw the ratio at $n$ = 100,000 is 2.80. Nothing is proved about this case here.
**Patience.** The two authors played 10,000 games by computer: 8 to 18 piles, most often 11. They call about 5% the chance of 9 or fewer; the exact value is 5.42%.`,
      viz: ulamViz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'Standard tableaux and involutions',
      deps: ['comb-7.3', 'comb-2.11'], see: ['comb-7.5', 'comb-7.12'], tags: ['involutions', 'standard tableaux', 'Robinson–Schensted'], credit: 'Schützenberger, 1963; Knuth, 1970 (for matrices)',
      refs: [AIGNER, 'Schützenberger 1963, Math. Scand. 12, 117', 'Knuth 1970, Pacific J. Math. 34, 709', 'Viennot 2018, The Art of Bijective Combinatorics III, slides of ch. 1a (shadow lines)'],
      links: { schützenberger: SCHUTZ, knuth: KNUTH, 'shadow lines': 'https://www.imsc.res.in/~viennot/wa_files/cours_imsc18_ch1a.pdf' },
      statement: String.raw`Let the permutation $w$ of $1,\dots,n$ have the tableaux $P$ and $Q$ (7.3). Then
$$P=Q\iff w=w^{-1},$$
that is, $w$ is an **involution**: done twice, it moves nothing. So each standard tableau belongs to exactly one involution. With $f^\lambda$ for the number of standard tableaux of shape $\lambda$,
$$\sum_{|\lambda|=n}f^\lambda=a_n,$$
the number of involutions of $n$ letters. For $n=1,2,\dots,8$ it is 1, 2, 4, 10, 26, 76, 232, 764. Moreover, the number of **fixed points** of $w$ is the number of **columns of odd length** of $P$.`,
      idea: String.raw`**First part.** The inverse of $w$ has the same two tableaux, exchanged (7.3). An involution is its own inverse, so $P=Q$. Conversely, if $P=Q$, then $w$ and its inverse have the same pair. The pair determines the permutation, so they are equal.
**Second part.** Draw $w$ as points $(i,w(i))$ and let light shine from the lower left. The edge of all the shadows is a falling staircase through some of the points; take these away and repeat. There is one line for each cell of row 1, and the inner corners of the lines are the points that build row 2 in the same way (Viennot).
For an involution the picture is its own mirror image, and so is every line. A staircase that is its own mirror image crosses the diagonal exactly once: either in a point, which is a fixed point, or in an inner corner, which is a fixed point of the next row. Hence, for each row,
$$\begin{aligned}\text{cells}=\;&\text{fixed points of this row}\\&+\text{fixed points of the next.}\end{aligned}$$
Solving from the bottom up, the fixed points of $w$ number $\lambda_1-\lambda_2+\lambda_3-\cdots$. A column of odd length adds 1 to this sum, a column of even length adds 0. Knuth proves the statement for matrices by this induction.`,
      caption: String.raw`**One permutation:** draw involutions and compare the two tableaux; the gold columns are as many as the gold points. Then draw any permutation, or type one: red marks where $P$ and $Q$ part. The smallest cases already show the rule: 1 2 gives two columns of length 1, and 2 1 one column of length 2. **Why odd columns:** go down row by row. Gold and teal cells count how the lines cross the diagonal; teal cells of one row are as many as the gold cells of the next. **Count them all:** each block is a shape, its height the number of its tableaux. Then sort by all columns instead: the stacks miss the gold lines.`,
      scope: String.raw`All statements of this lesson were checked here for every permutation of up to 7 letters. For $n\le8$ the page feeds in every involution as you look; for 9 and 10 it uses the formula for involutions with $r$ fixed points: choose them, then pair the rest, in $1\cdot3\cdot5\cdots(n-r-1)$ ways (2.11).
**Three things to keep apart.** The sum of $f^\lambda$ counts involutions; the sum of $(f^\lambda)^2$ counts all permutations (7.4). The identity permutation is an involution too. And the rule speaks of odd *columns*, not rows, for each single involution. In total, flipping all shapes shows that just as many tableaux have $r$ odd rows.
**In the picture of the lines,** the gold and teal cells are counts. They do not mark particular cells of the tableau.
**An equal number is not enough.** A permutation that is no involution can have as many fixed points as odd columns by chance; the theorem says nothing about it.
**For matrices** (7.12): a square matrix of whole numbers that is symmetric gives $P=Q$, and the number of odd columns is the sum of its diagonal (Knuth, theorem 4). Involutions are the case of permutation matrices. Schützenberger’s paper was read here only in part: the two statements, on pages 126 and 127.`,
      viz: involutionViz,
    },
    {
      num: '7.12', kind: 'Theorem', name: 'Cauchy identity and the RSK correspondence',
      deps: ['comb-7.11', 'comb-7.3'], see: ['comb-6.11', 'comb-7.5', 'comb-7.7'], tags: ['RSK', 'Schur polynomials', 'generating functions'], credit: 'Knuth, 1970 (the correspondence); the identities are quoted there from Littlewood',
      refs: [AIGNER, 'Knuth 1970, Pacific J. Math. 34, 709', 'Littlewood 1936 and 1940 (not read; known from Knuth)'],
      links: { knuth: KNUTH },
      statement: String.raw`Let $A=(a_{ij})$ be an $m\times n$ matrix of whole numbers $\ge0$. Write the pair $(i,j)$ down $a_{ij}$ times, row by row and from left to right. Insert the second numbers into $P$, where $x$ pushes out the first entry **strictly larger** than $x$, and record the first numbers in $Q$. This **RSK correspondence** is a bijection between such matrices and pairs $(P,Q)$ of semistandard tableaux of one shape, $P$ with entries up to $n$ and $Q$ up to $m$. The column sums of $A$ count the entries of $P$, the row sums those of $Q$. Hence the **Cauchy identity** for Schur polynomials (7.11):
$$\prod_{i,j}\frac1{1-x_iy_j}=\sum_\lambda s_\lambda(x)\,s_\lambda(y).$$
The product runs over $i\le m$ and $j\le n$, the sum over all shapes. It is an identity of power series; for numbers it needs $|x_iy_j|<1$ for all $i,j$.`,
      idea: String.raw`**The bijection.** Inside one row of $A$ the inserted numbers never fall. Then each new cell lies strictly to the right of the one before, so equal entries of $Q$ never share a column: $Q$ is semistandard. This also says how to go back: the last new cell holds the largest entry of $Q$, and among equal ones the rightmost. Take it off and push the entry of $P$ in that cell upwards; in each row it replaces the rightmost entry strictly smaller than itself. What falls out of row 1 is the last second number.
**The identity.** Give each matrix the weight
$$\prod_{i,j}(x_iy_j)^{a_{ij}}.$$
Each $a_{ij}$ is chosen freely, so the sum over all matrices is a product of geometric series: the left side. The same weight is a product of the $x_i$ to the row sums and the $y_j$ to the column sums. That is the weight of $Q$ in the $x$ times the weight of $P$ in the $y$. Summed over all pairs of one shape it is $s_\lambda(x)\,s_\lambda(y)$: the right side.`,
      caption: String.raw`**Matrix to tableaux:** type a matrix or tap its entries, then undo pairs and read them again. Compare the sums at the edge with how often each number stands in $P$ and $Q$. Now read each row from right to left: with 1 0 2 / 0 2 0 / 1 1 0 the number 1 comes twice in a column of $Q$. **Both sides, cut at a degree:** the two sums agree at every cut, and both fall short of the product; raise $D$ and the missing part shrinks. Then raise $x_1$ and $y_1$ until $x_1y_1$ reaches 1. **Count with ones:** set all $x_i=y_j=1$ and every matrix counts once. Allow only 0 and 1: now $Q$ needs the flipped shape.`,
      scope: String.raw`**Conventions.** $P$ carries the column sums and $Q$ the row sums, as in Knuth’s paper; other books exchange them. Knuth’s printed example, a 6 × 7 matrix with sum 15, gives here the two tableaux of that paper. Turning the matrix on its diagonal exchanges $P$ and $Q$. The bijection of comb-6.11 is a relative that inserts into falling rows.
**A cut sum is not the product.** In the second view two $x$ and two $y$ are used, so only shapes with at most two rows appear. For $x=(0.5,\,0.4)$ and $y=(0.6,\,0.3)$ the product is 2.51297. Up to degree 3 the sum is 2.40891, up to degree 8 it is 2.51257. All values are nonnegative there; the sum then converges exactly when each $x_iy_j$ is below 1. The left sum is multiplied out from the geometric series, the right one built from tableaux, separately.
**The count.** With all variables 1 and degree $d$, the matrices with $mn$ entries and sum $d$ number $\binom{mn+d-1}{d}$: for 2 × 2 they are 1, 4, 10, 20, 35, 56, 84.
**The second identity.** For matrices of 0 and 1 Knuth gives a second correspondence, with
$$\prod_{i,j}(1+x_iy_j)=\sum_\lambda s_\lambda(x)\,s_{\lambda'}(y),$$
where $\lambda'$ is $\lambda$ flipped on its diagonal. Here only its numbers are shown, not its insertion rule. Knuth takes both identities from Littlewood and calls the correspondences a constructive proof of them. The page reads at most 6 rows, 7 columns and a sum of 20.`,
      viz: rskViz,
    },
  ],
};
