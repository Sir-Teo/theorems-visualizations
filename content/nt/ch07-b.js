import { squaresViz, circleViz, commonViz } from './ch07b.viz.js';

const HERMITE = 'https://archive.org/download/oeuvresdecharles01hermuoft/oeuvresdecharles01hermuoft_djvu.txt';
const GOLDSTEIN = 'https://arxiv.org/pdf/1910.13139';
const GAUSS = 'https://archive.org/download/werkecarlf02gausrich/werkecarlf02gausrich_djvu.txt';
const CEN = 'https://arxiv.org/pdf/2610.21730';
const BRV = 'https://arxiv.org/pdf/1601.01948';

export default {
  collection: 'nt', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Two and four squares from Minkowski’s theorem',
      deps: ['nt-7.4', 'nt-4.3'], see: ['nt-5.2', 'nt-5.3', 'nt-5.6', 'nt-5.16'], tags: ['geometry of numbers', 'two squares', 'four squares', 'lattices'],
      credit: 'Two squares: claimed by Fermat, proved by Euler. Four squares: Lagrange, 1770. The same proof of four squares, in terms of a quadratic form: Hermite, 1853, before Minkowski’s theorem',
      refs: ['Hardy–Wright §24.2 (syllabus guide; not read for this page)', 'Hermite 1853, Comptes rendus 37, in Œuvres I, 288–289, and the longer version from Crelle’s Journal 47, Œuvres I, 234–236', 'Goldstein 2019, arXiv 1910.13139, p. 10', 'Barvinok, Lattice notes, section 8', 'Sam, Lagrange’s four square theorem via convex geometry', 'Davenport 1947, Math. Gazette 31, 206–210 (only the footnotes shown on the publisher’s page)', 'Grace 1927, J. London Math. Soc. 2, 3–8 (not read; known from Davenport’s footnote)'],
      links: { hermite: HERMITE, goldstein: GOLDSTEIN, barvinok: 'https://websites.umich.edu/~barvinok/latticenotes669.pdf', sam: 'https://math.ucsd.edu/~ssam/notes/lagrange-4sq.pdf', davenport: 'https://doi.org/10.2307/3608159', grace: 'https://doi.org/10.1112/jlms/s1-2.1.3' },
      statement: String.raw`**Two squares.** Let $p$ be a prime with $p=2$ or $p\equiv1\pmod 4$. Then some $u$ has $u^2\equiv-1\pmod p$ (4.3). The whole-number points $(a,b)$ with $a\equiv ub\pmod p$ form a lattice of index $p$, and the **open** disc $a^2+b^2<2p$ holds a nonzero one, because
$$\pi\cdot 2p>4p.$$
That point satisfies $a^2+b^2=p$.

**Four squares.** For **every** prime $p$ there are $a,b$ with $a^2+b^2+1\equiv0\pmod p$. The points $(x,y,z,w)\in\Z^4$ with
$$\begin{aligned}x&\equiv az+bw,\\ y&\equiv bz-aw\pmod p\end{aligned}$$
form a lattice of index $p^2$. The open ball of radius $\sqrt{2p}$ holds a nonzero one, because
$$\tfrac{\pi^2}{2}(2p)^2=2\pi^2p^2>16p^2.$$

That point satisfies $x^2+y^2+z^2+w^2=p$. It follows that every positive whole number is a sum of four squares, zeros allowed.`,
      idea: String.raw`**The lattice makes every norm a multiple of $p$.** In the plane $a^2+b^2\equiv(u^2+1)b^2\equiv0$. In four dimensions the cross terms cancel and
$$\begin{aligned}&x^2+y^2+z^2+w^2\\&\equiv(a^2+b^2+1)(z^2+w^2)\equiv0.\end{aligned}$$

**The ball makes it small.** Minkowski’s theorem (7.4) gives a nonzero lattice point in an open, convex, symmetric body whose volume is more than $2^d$ times the index. Its norm is a multiple of $p$, more than 0 and less than $2p$. Only $p$ itself is left.

**Why $a$ and $b$ exist.** For odd $p$ the squares $a^2$ take $(p+1)/2$ values mod $p$, and so do the numbers $-1-b^2$. Together that is $p+1$ values in $p$ places, so two agree. For $p=2$ take $a=1$, $b=0$.

**How much room is there?** In the plane, plenty: $R^2>\frac4\pi p=1.273p$ is enough. In four dimensions $R^2$ must exceed $\frac{4\sqrt2}{\pi}p=1.8006p$, close below the limit $2p$. Hermite, who had no Minkowski, worked with the matching quadratic form and used a bound of their own for the least value of a quadratic form: $(4/3)^{3/2}p=1.54p$, which leaves more room.

**From primes to all numbers.** A product of two sums of four squares is one too (Euler’s identity, 5.6).

A bonus in the plane: with $(a,b)$ the lattice also contains $(-b,a)$, and the square on these two has area $p$, the index. So the slanted lattice was a turned **square grid** all along.`,
      caption: String.raw`**Two squares:** drag the gold point over the lattice, or press the button. Its a² + b², printed below the picture, is always a multiple of p. Shrink R² to 1.2 p: the points of norm p are still there, but the theorem no longer promises them. Raise it to 2.1 p: now norm 2p fits too, and the conclusion is lost.

**Four squares:** set R² back to 2 p. A flat picture cannot show a four-dimensional ball. Each cell stands for one choice of the last two coordinates; its number tells the norm of the shortest lattice vector above it, in units of p. Where the cells are small, only 1 and 2 are printed, or the colours alone show them: green for p, orange for 2p. Outside the circle no vector can lie in the ball. Compare the narrow green strip at the right with the wide one for two squares.

**Other numbers:** the slider starts at 45. No root exists, so the proof says nothing, and still 45 = 6² + 3². Then try 50, and 21. Change to four squares: only the multiples of 4 stay silent.`,
      scope: String.raw`**The disc must be open.** On its edge, at norm exactly $2p$, there are lattice points too; the picture shows them.

**For other $n$.** Nothing in the argument uses that $n$ is prime. It needs a root. A root $u$ of $u^2\equiv-1\pmod n$ exists exactly when $n$ is a sum of two squares **without a common factor**: from $n=a^2+b^2$ with $a,b$ coprime one gets $u\equiv a/b$, and the lattice gives the way back. So 45 and 9 have no root although they are sums. For four squares $a^2+b^2\equiv-1\pmod n$ can be solved exactly when 4 does not divide $n$. Hermite’s version already treated all these $n$; for $4\mid n$ divide by 4 and double the squares. We checked the four-square rule for $n\le300$; the page itself runs to 100.

**Existence only.** Minkowski’s theorem finds nothing. The points shown were found by going through the lattice.

**Who did it.** Hermite printed the matching quadratic form, in four variables, in the Comptes rendus of 1853, with a bound for its least value and no lattice; in today’s words the form describes this lattice. A longer version appeared in volume 47 of Crelle’s Journal, dated 1854 by Goldstein. Some notes give the proof to Davenport. A footnote to Davenport’s own lecture of 1947 credits Hermite, adds that Hermite could not appeal to Minkowski’s theorem, and calls a proof by Grace (1927) somewhat similar. We found no evidence that Minkowski gave this proof. We read Hermite in a scanned text with many reading errors.

Other proofs are in lessons 5.2, 5.3 and 5.6.`,
      viz: squaresViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Gauss’s circle problem',
      deps: ['nt-7.1', 'nt-5.5'], see: ['nt-5.4'], tags: ['circle problem', 'lattice points', 'error term', 'open problem'],
      credit: 'Gauss, 1834–1837 (printed after their death); Sierpiński, 1906; Hardy and Landau, about 1915; Huxley, 2003',
      refs: ['Hardy–Wright §18.7 (syllabus guide; not read for this page)', 'Gauss, De nexu inter multitudinem classium…, Werke II, 269–280', 'Cen, Gao, Zhang & Zhang 2026, arXiv 2610.21730, pp. 1–3 (preprint; also our source for the older bounds)', 'Li & Yang 2023, arXiv 2308.14859 (preprint)', 'Hu 2026, arXiv 2612.02554 (preprint)', 'Lamzouri 2026, arXiv 2605.21476, pp. 1–4 (preprint; our source for Hardy’s lower bounds)', 'Bourgain & Watt 2017, arXiv 1709.04340 (withdrawn)', 'Huxley 2003, Proc. London Math. Soc. 87, 591–609 (not read; known from the preprints above)', 'Sierpiński 1906, Prace Mat.-Fiz. 17, 77–118 (not read; known from the preprints above and MacTutor)'],
      links: { gauss: GAUSS, bounds: CEN, liyang: 'https://arxiv.org/pdf/2308.14859', hu: 'https://arxiv.org/pdf/2612.02554', lower: 'https://arxiv.org/pdf/2605.21476', withdrawn: 'https://arxiv.org/abs/1709.04340', huxley: 'https://doi.org/10.1112/S0024611503014485', sierpinski: 'https://mathshistory.st-andrews.ac.uk/Biographies/Sierpinski/', check: 'https://oeis.org/A000328' },
      statement: String.raw`Let $N(r)$ be the number of whole-number points $(x,y)$ with $x^2+y^2\le r^2$, for real $r\ge0$. Then
$$N(r)=\pi r^2+E(r),$$
$$\abs{E(r)}\le\sqrt2\,\pi r+\tfrac{\pi}{2}.$$

So the count follows the area, and the error is at most of the order of the circle’s length. In truth it is smaller: $E(r)/r\to0$.

**The problem:** find the least $\theta$ such that for every $\eps>0$ there is a constant $C_\eps$ with $\abs{E(r)}\le C_\eps\,r^{\theta+\eps}$ for all $r\ge1$. What is proved in print is
$$\frac12\le\theta\le\frac{131}{208}=0.6298\ldots$$
The conjecture is $\theta=\frac12$. It is **open**. Many papers write the exponent for $r^2$ instead of $r$; it is then half as large, 131/416.`,
      idea: String.raw`**The easy bound.** Put a unit square round each counted point. Their total area is exactly $N(r)$. No point of a square is farther than $\sqrt2/2$ from its middle. So the squares lie inside the circle of radius $r+\sqrt2/2$, and (for $r\ge\sqrt2/2$) they cover the circle of radius $r-\sqrt2/2$. Compare the areas:
$$\begin{aligned}\pi\bigl(r-\tfrac{\sqrt2}2\bigr)^2&\le N(r)\\&\le\pi\bigl(r+\tfrac{\sqrt2}2\bigr)^2.\end{aligned}$$
Gauss argued with the squares that the curve cuts: a closed curve of length $l$ meets at most $4+4l$ unit squares. For our circle, $l=2\pi r$, this gives $4+8\pi r$.

**Why the truth is smaller.** The bound treats all cut squares as errors of one sign. But some stick out and others fall short, and they largely cancel. If the signs were like coin tosses, some $r$ random terms would leave about $\sqrt r$. That is a picture, not a proof: the upper bounds since 1906 come from hard estimates of how evenly the squares are cut, which are **not proved here**.

**Why not less than $\frac12$.** Hardy showed that $E(r)$ is again and again below $-c\,\sqrt r\,(\log r)^{1/4}$ for some $c>0$. So $E(r)/\sqrt r$ is unbounded. This proves $\theta\ge\frac12$, not $\theta>\frac12$: a power of the logarithm is weaker than every $r^\eps$.`,
      caption: String.raw`**Count in a disc:** press “go to the next jump” several times. Between jumps the count stands still while the area grows, so E slides down; at a jump several points arrive together. Then show the proved bounds: E is a thin thread between them.

**Which power tames it?** Set κ to 1: the picture shrinks towards 0. Set it to 0.5: it stays nearly level, but its edges creep outward. Set it to 0.6: does it shrink? Nobody has proved that it must. The gold line shows your κ beside the known bounds. In that chart the open stretch from 0.50 to 0.61 is drawn eight times smaller; Gauss’s exponent 1 lies far above the top.

**Fit a slope:** a window from 10 to 30 times that gives 0.771. Start at 300 with 10 times: 0.567. Same numbers, another “exponent”. Now fit the largest error so far instead.`,
      scope: String.raw`**State of the question on 23 December 2026.** The best bound published in a journal is Huxley’s 131/208 (2003). Three later preprints claim less: 0.62897 (Li and Yang, 2023), 209/335 = 0.62388 (Cen, Gao, Zhang and Zhang, October 2026) and 590/949 = 0.62171 (Hu, December 2026). We found no refereed version and no independent check of any of them, and we did not check the proofs. Hu states that an AI system generated the main spacing argument, and takes responsibility for the claims. A claim of 517/824 by Bourgain and Watt (2017), still quoted on many pages, was withdrawn on 16 July 2023 because of gaps. The table of older bounds is taken from the introduction of Cen and others, not from the originals.

**What the pictures can say.** All counts are exact and use every real radius up to 1,000, or whole radii up to 3,000; they agree with the table OEIS A000328, used only as a check. A finite range proves nothing about $\theta$. A fitted slope mixes the exponent with constants, logarithms and the choice of radii. Looking at whole $r$ only also misses the lowest values, which are reached just before a jump.

**How the line is fitted.** “Largest error so far” takes every real radius into account, but the line is fitted to its values at radii spaced evenly in $\log r$. Fitted at every $r^2$ instead, the slope for $r$ from 100 to 1,000 is 0.611, not 0.624.

**The typical size** is a different and easier question. The mean square of $E$ over long stretches grows like a constant times $r$; the teal lines are its root, about $1.6\sqrt r$, smoothed over neighbouring radii. That does not control the largest values.

**Gauss.** The first part of the paper (1834) says the proof is easy and leaves it out; the second part (1837) gives the rule for cut squares. Gauss does not write out the case of the circle. The version with $\sqrt2/2$ is a modern form. All 28 counts in Gauss’s table, for $r^2$ from 100 to 100,000, are right. For one circle alone, see 5.5.`,
      viz: circleViz,
    },
    {
      num: '7.14', kind: 'Theorem', name: 'Simultaneous approximation',
      deps: ['nt-7.4'], see: ['nt-6.7', 'comb-1.2'], tags: ['Diophantine approximation', 'pigeonhole principle', 'LLL algorithm', 'lattices'],
      credit: 'Dirichlet, 1842 (boxes; a dual form); Kronecker, 1884, and Minkowski, 1896, for a common denominator; Lenstra, Lenstra & Lovász, 1982 (algorithm)',
      refs: ['Hardy–Wright §11.12 (syllabus guide; not read for this page)', 'Beresnevich, Ramírez & Velani 2016, arXiv 1601.01948, section 4', 'Dirichlet 1842, Werke I, 635–638', 'Minkowski, Geometrie der Zahlen, section 38, pp. 108–109', 'A. K. Lenstra, H. W. Lenstra & Lovász 1982, Math. Ann. 261, 515–534, section 1', 'Basalov 2019, arXiv 1804.05385', 'Briggs 2002, arXiv math/0211143', 'Kronecker 1884, Perron 1921, Cassels 1955 (not read; known from the sources above)'],
      links: { survey: BRV, dirichlet: 'https://archive.org/download/werkehrsgaufvera01lejeuoft/werkehrsgaufvera01lejeuoft_djvu.txt', minkowski: 'https://archive.org/stream/geometriederzahl00minkrich/geometriederzahl00minkrich_djvu.txt', lll: 'https://www.math.leidenuniv.nl/~hwl/PUBLICATIONS/1982f/art.pdf', constant: 'https://arxiv.org/pdf/1804.05385', pairs: 'https://arxiv.org/pdf/math/0211143' },
      statement: String.raw`Write $\norm{x}$ for the distance from $x$ to the nearest whole number. For all real $\alpha_1,\dots,\alpha_n$ and every whole $N\ge1$ there is a $q$ with $1\le q\le N$ and
$$\max_i\norm{q\alpha_i}<N^{-1/n}.$$
If at least one $\alpha_i$ is irrational, then infinitely many $q$ have, with whole $p_i$,
$$\max_i\abs{\alpha_i-\frac{p_i}{q}}<\frac1{q^{1+1/n}}.$$
For two numbers: $q\alpha$ and $q\beta$ miss whole numbers by less than $q^{-1/2}$, and the **fractions** miss by less than $q^{-3/2}$. For one number alone the last bound is $q^{-2}$: sharing one denominator costs accuracy.

**Finding $q$.** For **rational** $\alpha_i$ and $0<\eps<1$ the LLL algorithm finds, in polynomial time, $q$ and $p_i$ with
$$\begin{aligned}&\abs{q\alpha_i-p_i}\le\eps,\\&1\le q\le 2^{n(n+1)/4}\,\eps^{-n}.\end{aligned}$$

It need not find the least $q$.`,
      idea: String.raw`**Boxes** (for $N=T^2$ and two numbers). Cut the unit square into $T^2$ boxes. Drop the $T^2+1$ points of fractional parts of $(l\alpha,l\beta)$, $l=0,\dots,T^2$. Two of them, $l<l'$, share a box. For $q=l'-l$ both $q\alpha$ and $q\beta$ are nearer than $1/T$ to whole numbers.

**Minkowski** (every $N$). The points $(q\alpha-p_1,\;q\beta-p_2,\;q)$ form a lattice of determinant 1 in space. The open box
$$\begin{aligned}&\abs{x},\abs{y}<N^{-1/2},\\&\abs{q}<N+1\end{aligned}$$
has volume $8(N+1)/N>8$. By 7.4 it holds a nonzero lattice point. If $q$ were 0, then $p_1,p_2$ would be whole numbers of size below 1, so 0 as well. So $1\le\abs q\le N$. The left picture is this box seen along the $q$-axis.

**Infinitely many.** If $\alpha$ is irrational, no error $\norm{q\alpha}$ is 0. After finitely many $q$ take $N$ so large that $N^{-1/2}$ is below all their errors: a new $q$ must come.

**LLL** starts from the lattice basis $(1,0,0)$, $(0,1,0)$, $(-\alpha,-\beta,c)$ with $c=2^{-3/2}\eps^3$. It subtracts whole multiples and exchanges neighbours until the basis is reduced. Then the first vector has length at most $2^{1/2}c^{1/3}=\eps$. So both errors are at most $\eps$, and $qc\le\eps$ bounds $q$.`,
      caption: String.raw`**One denominator:** move N. The square shrinks with it; from about N = 40 the picture zooms in at the same rate, and the crowd in it stays about as thick. At least one point is always in the square. Switch on “each number with its own denominator”: those errors fall much faster. Then choose √2 and 2√2, which help each other, and 3/7 and 5/11, which end exactly at q = 77: an error of 0 lies below the end of the chart.

**The proof by boxes:** go back to 1 point and add more until a box holds two. The arrow between them, moved to 0, is the error of q.

**Let LLL find it:** step through the run and watch the first vector sink below ε. At ε = 10⁻² with √2 and √3 it gives 4,109, though 1,463 is enough. Then try π and e: there it finds the least q.`,
      scope: String.raw`**Two different errors.** The charts show the error of $q\alpha$, not of the fraction $p/q$; divide by $q$ to get that.

**Can the exponent be better?** Not for all pairs. Perron (1921) showed that for $\cos\frac{2\pi}7$ and $\cos\frac{4\pi}7$ the larger error stays above $c\,q^{-1/2}$ for one fixed $c>0$. For almost all pairs, in the sense of area, it does fall below $c\,q^{-1/2}$ infinitely often for every $c>0$. Whether $\sqrt2,\sqrt3$ behaves like Perron’s pair is not known to us, and no finite chart can tell: Briggs shows pairs whose true behaviour appears only at very large $q$.

**The best constant is open.** For one number (7.7) it is $1/\sqrt5$ (7.8). For two, the least $C$ that serves all pairs, so that $q\max\norm{q\alpha_i}^2<C+\eps$ infinitely often for every $\eps>0$, lies between $2/7=0.2857$ and $(8/13)^2=0.3787$; many expect 2/7.

**LLL.** In rank 3 its first vector is at most twice as long as the shortest; in rank $m$ the factor is $2^{(m-1)/2}$. The results here are better than promised, as is common. The run uses whole numbers of over 60 digits. Except for 3/7 and 5/11, the numbers are cut after 60 decimals, so the guarantee holds for the cut numbers. The factor $c$ is cut after nine figures, which raises the bound on $q$ by about two parts in a billion. The bound on $q$ holds only when the run is finished.

**The search** covers $q\le1{,}000{,}000$, with rounding errors below $10^{-9}$.

**Names.** Dirichlet’s note of 1842 has the box argument for a sum $x_0+\alpha_1x_1+\dots$, not for a common denominator. Dirichlet adds that the same simple argument works for several such sums at once; the case of a common denominator is not written out. Minkowski credits that form to Kronecker (1884).`,
      viz: commonViz,
    },
  ],
};
