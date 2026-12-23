// Combinatorics, chapter 7, part c: 7.8–7.11 and 7.13. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { basesViz, reduceViz, newtonViz, schurViz, jacobiTrudiViz } from './ch07c.viz.js';

const KNUTH = 'https://msp.org/pjm/1970/34-3/pjm-v34-n3-p09-p.pdf', BLUM = 'https://arxiv.org/pdf/1301.7116', STEM = 'https://www.combinatorics.org/ojs/index.php/eljc/article/download/v9i1n5/pdf', MUIR = 'https://archive.org/download/theoryofdetermin01muiruoft/theoryofdetermin01muiruoft_djvu.txt', KRATT = 'https://arxiv.org/pdf/1503.05930';
const AIGNER = 'Aigner ch. 8 (syllabus guide; not read for this page)';

export default {
  collection: 'comb', chapter: 7,
  items: [
    {
      num: '7.8', kind: 'Definition', name: 'Symmetric polynomials and their bases',
      deps: ['comb-1.16'], see: ['comb-6.2', 'comb-4.1', 'comb-7.9', 'comb-7.11'], tags: ['symmetric functions', 'partitions', 'change of basis'],
      refs: [AIGNER, 'Knuth 1970, §7, p. 726 (only for the Schur polynomials)', 'Blum-Smith & Coskey, arXiv:1301.7116, pp. 1–7'],
      links: { 'Knuth 1970': KNUTH, 'symmetric polynomials and their history': BLUM },
      statement: String.raw`A polynomial in $x_1,\dots,x_n$ is **symmetric** if no exchange of variables changes it. For a partition $\lambda=(\lambda_1\ge\lambda_2\ge\cdots)$ of $d$ there are five standard ones of degree $d$:

- $m_\lambda$, **monomial**: the sum of all different rearrangements of $x_1^{\lambda_1}x_2^{\lambda_2}\cdots$ (0 if $\lambda$ has more than $n$ parts);
- $e_\lambda=e_{\lambda_1}e_{\lambda_2}\cdots$, **elementary**: $e_k$ sums the products of $k$ different variables;
- $h_\lambda=h_{\lambda_1}h_{\lambda_2}\cdots$, **complete**: $h_k$ sums all monomials of degree $k$;
- $p_\lambda=p_{\lambda_1}p_{\lambda_2}\cdots$, **power sums**: $p_k=x_1^k+\cdots+x_n^k$;
- $s_\lambda$, **Schur**: see 7.11.

The $m_\lambda$ with at most $n$ parts are a basis of the symmetric polynomials of degree $d$. **If $n\ge d$**, each of the other four families is a basis too. For $m,e,h,s$ whole-number coefficients stay whole. For $p$ one must allow fractions:
$$e_2=\tfrac12\,(p_1^2-p_2).$$`,
      idea: String.raw`Collect the monomials of a symmetric polynomial into classes of rearrangements. All members of a class carry one coefficient, so the polynomial is a sum of $m_\lambda$, in one way only. That gives the dimension: the number of partitions of $d$ with at most $n$ parts.

Now write another family on the $m$'s and look at the square table. For $s$, with partitions listed from $(d)$ down to $(1,\dots,1)$, everything below the diagonal is 0 and the diagonal is 1. For $e$ the same holds after conjugating the row labels (6.2). So these tables have determinant $\pm1$, and their inverses contain whole numbers only. For $h$, the determinant formula of 7.13 writes each $s_\lambda$ in whole numbers on the $h$'s, so they too are a basis over the whole numbers.

For $p$ the table is triangular as well, but the diagonal entry of $p_\lambda$ is the number of ways to permute equal parts of $\lambda$. In degree 3 the diagonal is $1,1,6$ and in degree 4 it is $1,1,2,2,24$. The determinants 6 and 96 are not 0, so there is a basis over the fractions, but not over the whole numbers.`,
      caption: String.raw`**Exchange the variables:** each disc is a monomial in three variables, the corners are the pure powers. An exchange of two variables is a mirror: discs change places across the dashed line, and the purple arrow follows the chosen one. The polynomial is symmetric if the triangle looks the same afterwards. Then add 1 to one coefficient: red rings appear. The gold rings show which discs must agree. “Cyclic only” survives the turn $x_1\to x_2\to x_3\to x_1$ but not a single exchange. Give $m$ a partition with more than three parts, or $e$ one with a part above 3: nothing is left. **One polynomial, five families:** choose a polynomial, or mix two. Each row is the same polynomial, written on one family; the shapes above the columns are the partitions, an empty cell is 0. Purple cells are fractions; with whole-number input they occur only in the row $p$. **Transition tables:** lower $n$ below $d$. Columns die, the rank falls under the number of rows, and a relation appears.`,
      scope: String.raw`**Symmetric is not the same as basis.** In three variables all products of degree 4 are still symmetric, but five products live in a space of dimension 4. For instance $e_4=0$ there. The middle view therefore assumes at least $d$ variables. With fewer variables the products of $e_1,\dots,e_n$ alone still form a basis; this is the theorem of 7.9.

**What is proved here.** The argument for $m$ is complete. The triangular shape of the tables is visible for each degree up to 5, computed exactly by multiplying out; the tables prove nothing about higher degrees. Knuth (1970, p. 726) defines the sum over tableaux; Blum-Smith and Coskey define the elementary polynomials and the power sums. No source with the full list of five was read for this page. The standard books by Macdonald and by Stanley were not at hand; the tables were computed instead and checked by a second program.

**Order.** Partitions are listed from $(d)$ to $(1,\dots,1)$, and $m_{21}$ is short for $m_{(2,1)}$. Another order moves rows and columns and can change the sign of the determinant, not its size.

**Fractions.** The trouble with $p$ comes from dividing. Over a field where $2=0$ the formula for $e_2$ has no meaning, and the power sums are no basis in degree 2.`,
      viz: basesViz,
    },
    {
      num: '7.9', kind: 'Theorem', name: 'Fundamental theorem of symmetric polynomials',
      deps: ['comb-7.8'], see: ['comb-7.10', 'comb-7.13', 'ladr-4.12', 'pma-8.8'], tags: ['symmetric functions', 'algorithm', 'lexicographic order'],
      credit: 'Waring, 1770 (the key construction); Gauss, 1815 (the order of terms and the proof that it ends); apparently used, or at least intuited, earlier by Newton',
      refs: [AIGNER, 'Blum-Smith & Coskey, arXiv:1301.7116, Theorem 1 and §3', 'Gauss, second proof of the fundamental theorem of algebra, §§3–5 (read in English translation)', 'Waring, Meditationes algebraicae, 1770 (only the preface read; the construction is known from Blum-Smith & Coskey)'],
      links: { 'statement, proof and history': BLUM, 'Gauss in translation': 'http://www.paultaylor.eu/misc/gauss.html' },
      statement: String.raw`Let $e_1,\dots,e_n$ be the elementary symmetric polynomials in $x_1,\dots,x_n$. **Every symmetric polynomial $f$ in these variables is a polynomial in $e_1,\dots,e_n$, and in exactly one way.** If $f$ has whole-number coefficients, so has the answer; the same holds over every commutative ring.

The answer is found by **reduction**. Compare monomials by the exponent of $x_1$, then of $x_2$, and so on (lexicographic order). If the first term of $f$ is $c\,x_1^{a_1}\cdots x_n^{a_n}$, then symmetry forces $a_1\ge\cdots\ge a_n$, and we replace $f$ by
$$f-c\,e_1^{a_1-a_2}e_2^{a_2-a_3}\cdots e_n^{a_n}.$$
Repeat until nothing is left.`,
      idea: String.raw`**Why the exponents fall.** If $a_2>a_1$, exchanging $x_1$ and $x_2$ gives a monomial of $f$ that comes earlier. That cannot be.

**Why the step works.** The first term of a product is the product of the first terms, and $e_k$ starts with $x_1x_2\cdots x_k$. So $e_1^{a_1-a_2}\cdots e_n^{a_n}$ starts with exactly $x_1^{a_1}\cdots x_n^{a_n}$, with coefficient 1. After the subtraction that monomial is gone and the new first one comes later in the order.

**Why it ends.** Only finitely many monomials have a given degree, and the first one keeps falling. It is *not* the number of terms that falls: for $x^3+y^3+z^3$ it runs 3, 7, 1, 0.

**Why only one way.** Different products $e_1^{b_1}\cdots e_n^{b_n}$ have different first monomials, since $b_i=a_i-a_{i+1}$ can be read off. In a sum of different products the earliest of these cannot cancel. So no nonzero polynomial in the $e$'s is 0.

No step divides, which is why any commutative ring will do.`,
      caption: String.raw`**The reduction, step by step:** each band is what is left, sorted with the first monomial at the left; “420” means $x^4y^2$. Gold is the term that goes next, green the product taken away. Press “next step” and watch gold move right, while the purple bars may grow. Type your own polynomial with whole-number coefficients, all terms of one degree up to 6. The button “not symmetric” loads $x^2y+y^2z+z^2x$: the page names the offending exchange, and if you go on, the rule asks for a negative power. **Use it on a cubic:** choose $t^3-e_1t^2+e_2t-e_3$. The value of a symmetric function of its roots comes from the coefficients alone. For the squared differences, find coefficients that give exactly 0 (try 3, 3, 1).`,
      scope: String.raw`**Symmetry is needed.** $x^2y+y^2z+z^2x$ is unchanged when the letters move round in a circle, yet exchanging $x$ and $y$ changes it, and it is no polynomial in $e_1,e_2,e_3$. All neighbouring exchanges must be tested; together they generate every rearrangement.

**What the theorem does not give.** It finds values of symmetric functions of the roots, not the roots. It does not lead to a formula for equations of degree 5.

**The picture.** For a symmetric polynomial one column stands for a monomial and all its rearrangements; the bars count every term. For one that is not symmetric at most nine monomials are drawn (seven with four variables), among them the offending pair and those that led most recently. Coefficients of six digits or more (five for negative ones) are rounded and shortened, as in 3e6. The page asks for terms of one degree because each degree can be reduced alone.

**The cubic.** Whole-number coefficients, exact arithmetic for the answer; the real roots in the graph are computed numerically and only illustrate. The curve is cut at the frame. The sign rule for the squared differences holds for cubics with real coefficients.

**History.** Blum-Smith and Coskey write that the theorem “appears to have been understood, or at least intuited and used, by Newton, as early as 1665”. They add that Tignol credits Waring (1770), but that Waring neither names the lexicographic order nor argues that the process ends. Gauss does both, and also proves uniqueness.`,
      viz: reduceViz,
    },
    {
      num: '7.10', kind: 'Theorem', name: 'Newton’s identities',
      deps: ['comb-7.8'], see: ['comb-7.9', 'comb-4.1', 'nla-3.5', 'nla-3.8'], tags: ['symmetric functions', 'power sums', 'recurrence', 'rounding'],
      credit: 'Girard, 1629 (the first four sums); Newton, in the Universal Arithmetick (the general rule; English edition 1720)',
      refs: [AIGNER, 'Blum-Smith & Coskey, arXiv:1301.7116, footnote 2', 'Newton, Universal Arithmetick, London 1720, on the sums of powers of the roots (read as scanned text)', 'Girard, Invention nouvelle en l’algèbre, 1629 (not read; known from MacTutor)', 'Rehman & Ipsen, arXiv:1104.3769, §2.1'],
      links: { 'the identities': BLUM, 'Newton 1720': 'https://archive.org/download/b30538579/b30538579_djvu.txt', 'Girard at MacTutor': 'https://mathshistory.st-andrews.ac.uk/Biographies/Girard_Albert/', 'Leverrier’s method and rounding': 'https://arxiv.org/pdf/1104.3769' },
      statement: String.raw`Let $x_1,\dots,x_n$ be the roots, counted with multiplicity, of
$$\begin{aligned}x^n-e_1x^{n-1}+e_2x^{n-2}&\\-\cdots+(-1)^ne_n,&\end{aligned}$$
and let $p_k=x_1^k+\cdots+x_n^k$. For $1\le k\le n$
$$\begin{aligned}p_k-e_1p_{k-1}+e_2p_{k-2}-\cdots&\\+(-1)^{k-1}e_{k-1}p_1&\\+(-1)^k\,k\,e_k&=0.\end{aligned}$$
For $k>n$ there is **no term $k\,e_k$**, and
$$\begin{aligned}p_k-e_1p_{k-1}+\cdots&\\+(-1)^ne_np_{k-n}&=0.\end{aligned}$$
These hold in every commutative ring. Read forwards they give all power sums from the coefficients. Read backwards they give $e_k$ from $p_1,\dots,p_k$, but only where one can **divide** by $2,\dots,k$.`,
      idea: String.raw`**For $k\ge n$:** put a root $x_i$ into the polynomial, multiply by $x_i^{k-n}$ and add over all roots. (For $k=n$ the last sum is $(-1)^ne_n$ added $n$ times: that is where the factor comes from.)

**For $k<n$:** a term of $e_jp_{k-j}$ multiplies $j$ different variables by a power $x_i^{k-j}$. Either $x_i$ is new, or it is one of the $j$. Call the two parts $A_j$ and $B_j$. In $B_j$ the variable $x_i$ ends up with power $k-j+1$, beside $j-1$ others: these are exactly the terms of $A_{j-1}$, so $B_j=A_{j-1}$. In the sum with changing signs they cancel in neighbouring pairs, and only $A_{k-1}$ is left over. It holds each product of $k$ different variables $k$ times, once for each choice of $x_i$. The last term $k\,e_k$ removes them.

For $k>n$ the rule is a linear recurrence whose own polynomial is the given one.`,
      caption: String.raw`**Move the roots:** drag a root, or use the sliders. The arrows are the terms of identity $k$, laid end to end (the first one is drawn thick); they always return to the green ring, so they close a polygon. Take the factor on the last term as 1 and a red gap opens. Raise $k$ above $n$: the last term is gone, and the path still closes. Newton’s own example has the sums 1, 39, −89, 723 for $k=1,\dots,4$. **Back to the coefficients:** the same identities, solved for $e_k$, in rounded arithmetic. The view opens with 30 roots and 8 digits: red leaves the true curve at $k=27$, and the error plot shows that it was drifting long before. Green multiplies out the factors with the same rounding. Lower $N$ or keep more digits, and red goes back to the curve. For one root $N$ and the rest 0, every coefficient after the first should be 0; near $N=40$ some come out enormous.`,
      scope: String.raw`**Signs.** This page fixes $x^n-e_1x^{n-1}+e_2x^{n-2}-\cdots$. Newton writes the coefficients “under their signs changed”, which gives a rule with plus signs only. Newton’s example is $x^4-x^3-19x^2+49x-30=0$ with roots 1, 2, 3, −5.

**Exact.** In the first view roots lie on a grid of quarters, and the sum is taken in whole complex numbers after scaling. “0” there means 0. It is a check for these roots; the argument above covers all.

**Rounded.** The backward route is known as Leverrier’s method. Rehman and Ipsen take the matrix of all ones, size 40, whose coefficients after the first are 0; for the coefficients number 22 to 40 they report computed values from $10^{18}$ to $10^{47}$. (Our run rounds differently: in doubles the first wrong one is $e_{25}$.) They stress that these coefficients are **well conditioned**: the fault lies in the method, not in the problem. (Wilkinson’s polynomial, nla-3.5, is another matter: there the roots themselves are sensitive.) Our run rounds the exact power sums once and then every operation; other orders of adding give other wrong digits. In doubles the last coefficient for the roots 1 to 15 is off by about $3\times10^{-10}$ of its size, for 1 to 20 by about $5\times10^{-8}$.

**Division.** Where $2=0$, the roots 1, 1 and 0, 0 have the same power sums. So there $p_1,\dots,p_n$ do not fix the roots. Over a field in which $2,\dots,n$ are not 0 they do, up to order.

**History.** Girard gave the first four sums through the coefficients; hence “Newton–Girard”. Newton gave the rule without end. Newton was read in a machine-read scan of the English edition, whose digits are partly damaged; the numbers here are recomputed.`,
      viz: newtonViz,
    },
    {
      num: '7.11', kind: 'Definition', name: 'Schur polynomials',
      deps: ['comb-7.1', 'comb-7.8'], see: ['comb-7.13', 'comb-7.10', 'comb-3.9', 'comb-6.11'], tags: ['symmetric functions', 'semistandard tableaux', 'involution', 'determinants'],
      credit: 'Quotients of alternants: Cauchy, 1812, and Jacobi, 1841; Schur, 1901 (their role as characters of matrix groups)',
      refs: [AIGNER, 'Knuth 1970, §7, p. 726', 'Stembridge 2002, Electronic J. Combin. 9, N5', 'Muir, Theory of Determinants, vol. 1, pp. 308–311 and 338–341 (for Cauchy and Jacobi, whose papers were not read)', 'Schur 1901, dissertation (parts, in a damaged scan)', 'Bender & Knuth 1972 (not read; the exchange is taken from Stembridge)'],
      links: { 'Knuth 1970': KNUTH, 'Stembridge 2002': STEM, 'Muir’s history': MUIR, 'Schur 1901': 'https://archive.org/download/bereineklassevo00schugoog/bereineklassevo00schugoog_djvu.txt' },
      statement: String.raw`A **semistandard tableau** fills the diagram of a partition $\lambda$ with numbers from $1,\dots,n$ so that rows never fall from left to right and columns rise strictly from top to bottom. A tableau $T$ gives the monomial $x^T$ in which $x_i$ appears once for each entry $i$. The **Schur polynomial** is
$$s_\lambda(x_1,\dots,x_n)=\sum_T x^T.$$
It is symmetric. It is 0 if $\lambda$ has more than $n$ rows. Filling up $\lambda$ with zeros to $n$ parts, one also has
$$s_\lambda=\frac{\det\bigl(x_i^{\lambda_j+n-j}\bigr)_{i,j=1}^n}{\det\bigl(x_i^{\,n-j}\bigr)_{i,j=1}^n},$$
as polynomials: the division leaves no remainder. For $n=3$,
$$s_{21}=m_{21}+2\,m_{111}.$$`,
      idea: String.raw`**Why the sum is symmetric.** It is enough to exchange $x_k$ and $x_{k+1}$. Renaming entries would ruin the rows. Instead, call an entry $k$ *free* if no $k+1$ stands in its column, and an entry $k+1$ free if no $k$ does. In each row the free ones are neighbours: first $a$ times $k$, then $b$ times $k+1$. Replace them by $b$ times $k$ and $a$ times $k+1$. The result is again semistandard. The entries that are not free come in pairs, one of each. So the numbers of $k$ and $k+1$ are exchanged, and doing it twice changes nothing. Each monomial therefore occurs as often as its partner.

**Why the quotient is a polynomial.** Exchanging two variables exchanges two rows of the numerator, so it changes sign. Hence it is 0 when $x_i=x_j$ and can be divided by $x_i-x_j$. The denominator is the product of all $x_i-x_j$ with $i<j$. The quotient of two sign-changing polynomials is symmetric. That it is *this* tableau sum needs a further argument, which is not given here; we checked it as an identity of polynomials for every shape with up to 6 cells and $n=2,3,4$.`,
      caption: String.raw`**Add up the tableaux:** choose a filling; gold marks its monomial at the right. A row at the right holds all rearrangements of one monomial, and all its numbers agree. For 2+1, let entries repeat down a column and rows turn red: the strict rule carries the symmetry. (For a single column the sum happens to stay symmetric.) Take $n$ below the number of rows and nothing can be filled. **Exchange $k$ and $k+1$:** ringed cells are free. Go to the partner and back. Some tableaux are their own partners. **A quotient of determinants:** the two curves cross 0 together wherever $x_1$ meets $x_2$ or $x_3$. Put $x_1=x_2$: the quotient reads 0/0, while the tableau sum has a value.`,
      scope: String.raw`**The set is symmetric, single tableaux are not.** Different $k$ give different pairings. For $n=3$ and $\lambda=(2,1)$ the two tableaux with one 1, one 2 and one 3 are their own partners for $k=1$.

**The quotient** is an identity between polynomials. At a point where two variables agree it says nothing; the curve at the right is drawn from the tableau sum. The point on it is computed as a quotient, in exact fractions, on a grid of quarters.

**Count.** The product formula in the first view multiplies $(n+j-i)/\text{hook}$ over the cells in row $i$ and column $j$; compare 7.2, which counts standard tableaux.

**The broken rule.** Allowing repeats down columns happens to leave the sum symmetric for shapes with one row or one column, and for some others in few variables. It fails for $(2,1)$ with $n=2$.

**Names and credit.** The objects are older than the name. Following Muir, Cauchy studied alternating functions in a memoir read on 30 November 1812, and Jacobi treated their quotients in 1841. Schur (1901) met these polynomials as characters of groups of matrices, building on Frobenius. Knuth credits Littlewood with proving, by group theory, that the tableau sum is this symmetric function.`,
      viz: schurViz,
    },
    {
      num: '7.13', kind: 'Theorem', name: 'Jacobi–Trudi identity',
      deps: ['comb-7.11', 'comb-3.10'], see: ['comb-3.9', 'comb-3.11', 'ladr-9.46'], tags: ['symmetric functions', 'determinants', 'lattice paths', 'involution'],
      credit: 'Jacobi, 1841 (the determinant of complete symmetric polynomials, for a quotient of alternants); proof by paths after Lindström, 1973, and Gessel & Viennot, 1980s',
      refs: [AIGNER, 'Knuth 1970, §7, p. 726', 'Krattenthaler, Lattice path enumeration, arXiv:1503.05930, §10.13', 'Muir, Theory of Determinants, vol. 1, pp. 339–342 (on Jacobi 1841, not read itself)', 'Lindström 1973; Gessel & Viennot (not read; known from Krattenthaler)'],
      links: { 'Knuth 1970': KNUTH, 'lattice paths': KRATT, 'Muir on Jacobi': MUIR },
      statement: String.raw`Let $\lambda=(\lambda_1\ge\cdots\ge\lambda_r)$, let $h_k$ be the complete symmetric polynomials in $x_1,\dots,x_n$, with $h_0=1$ and $h_k=0$ for $k<0$. Then
$$s_\lambda=\det\bigl(h_{\lambda_i-i+j}\bigr)_{i,j=1}^{r}.$$
The diagonal holds $h_{\lambda_1},\dots,h_{\lambda_r}$, and the index grows by 1 with each step to the right. The smallest case with two rows of different length is
$$\begin{aligned}s_{21}&=\det\begin{pmatrix}h_2&h_3\\h_0&h_1\end{pmatrix}\\&=h_2h_1-h_3.\end{aligned}$$
With the conjugate partition $\lambda'$ there is a second form,
$$s_\lambda=\det\bigl(e_{\lambda'_i-i+j}\bigr)_{i,j=1}^{\lambda_1}.$$`,
      idea: String.raw`**Paths carry the $h$'s.** Walk on a grid, right or up, from height 1 to height $n$. A step to the right at height $y$ has weight $x_y$. All walks with $k$ steps to the right together weigh $h_k$. Put sources at $A_j=(-j,1)$ and sinks at $B_i=(\lambda_i-i,n)$. From $A_j$ to $B_i$ there are $\lambda_i-i+j$ steps to the right, which is the index in the matrix.

**Expand the determinant.** Each term is a family: every source goes to some sink, with the sign of the permutation. If two paths meet, exchange their parts after the first meeting point, chosen by the rule on the page. The same steps are used, so the weight stays. The permutation changes by one exchange, so the sign turns. The union of the paths is the same, so the rule finds the same point again and leads back. Such families cancel in pairs (compare 3.10, where paths are only counted).

**What survives.** Families without a common point must join $A_i$ to $B_i$, with sign $+$. Write the heights of the steps to the right of path $i$ into row $i$. A row never falls. Two neighbouring paths avoid each other exactly when each entry is larger than the one above it. So the survivors are the semistandard tableaux.`,
      caption: String.raw`**Families of paths:** the small squares are all families; partners stand side by side, + and −. Move the step slider through the rule: which path, which point, exchange. The right-hand board copies the heights into rows; a thick bar marks an entry that is not larger than the one above it, a dashed cell has nothing above it because its row is too long. Then press “next family without a meeting” and read a tableau. For (2, 1) with three heights, 28 families leave 8. With three rows and only two heights nothing survives, and the Schur polynomial is 0. **The determinant in numbers:** each bar is one term of the determinant. Change the variables: the total stays on the gold dot. Set all to 1 to count tableaux. Turn the index round and, for a shape with unequal rows, the identity breaks. With equal rows, as in 2+2, that only transposes the matrix, and the determinant stays.`,
      scope: String.raw`**Meeting means sharing a point.** Paths that only touch count too. The sources stand one step apart so that touching corresponds to an entry that is not larger than the one above.

**One term is no set of tableaux.** Only the whole sum is. The numbers of families are exact counts from a complete list, for three rows and up to four heights. They illustrate the proof, which holds for every shape.

**The swap rule** is one of several that work: take the first source, in the order $A_1,A_2,\dots$, whose path meets another, then the first shared point on it, then the first other source through that point. Krattenthaler takes the largest pair and the last common point, and exchanges the parts *before* it.

**The second form** follows in the same spirit from paths for the $e$'s; it is not proved here. It was checked in numbers for each shape on the page and as polynomials for shapes with up to 6 cells and at most 4 columns. In the second view there are three variables, on a grid of quarters, in exact fractions.

**Names.** Knuth calls the first form the Jacobi–Trudi identity and the second the Naegelsbach–Kostka identity, and says that both can also be proved through the correspondences of that paper. By Muir’s account (pp. 339–342) Jacobi (1841) expressed the quotient of alternants as a coefficient in a product with $1/f$, whose expansion yields the $h$'s. The last result of that memoir is that the quotient equals the determinant of the $h$'s, with $h_0=1$ and $h$ of a negative index equal to 0. No source for the shares of Trudi, Naegelsbach and Kostka was read, so none is described here. Krattenthaler reports that Lindström’s lemma of 1973, from matroid theory, had an earlier form in probability by Karlin and McGregor (1959), and was found again in the 1980s in several fields; Gessel and Viennot applied it to tableaux.`,
      viz: jacobiTrudiViz,
    },
  ],
};
