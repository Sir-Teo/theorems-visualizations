import { dirichletViz, hurwitzViz, badlyViz, markovViz } from './ch07c.viz.js';

const BRV = 'https://arxiv.org/pdf/1601.01948';
const SPR = 'https://arxiv.org/pdf/1702.05061';
const HURWITZ = 'https://gdz.sub.uni-goettingen.de/de/id/PPN235181684_0039';
const BOREL = 'https://www.numdam.org/item/JMPA_1903_5_9__329_0.pdf';
const MARKOFF = 'https://gdz.p.sub.uni-goettingen.de/iiif/image/gdz:PPN235181684_0015:00000393/full/700,/0/default.jpg';
const VERY = 'https://arxiv.org/pdf/2602.09700';
const MOREIRA = 'https://arxiv.org/pdf/1612.05782';
const GAUSSCANTOR = 'https://arxiv.org/pdf/2106.06572';

export default {
  collection: 'nt', chapter: 7,
  items: [
    {
      num: '7.7', kind: 'Theorem', name: 'Dirichlet’s approximation theorem',
      deps: ['comb-1.2', 'nt-6.4'], see: ['nt-6.7', 'nt-7.14', 'music-7.10'], tags: ['Diophantine approximation', 'pigeonhole principle', 'irrational numbers'], credit: 'Dirichlet, 1842, by the box principle; the statement for one number was known earlier from continued fractions',
      refs: ['Hardy–Wright §11.3 (syllabus guide; not read for this page)', 'Beresnevich, Ramírez & Velani 2016, Theorems 1.1 and 1.2', 'Matheus, Moreira, Pollicott & Vytnova 2022, p. 1', 'Springborn 2019, §2', 'Borel 1903, p. 331', 'Dirichlet 1842, Werke I, 635–638'],
      links: { dirichlet: 'https://archive.org/download/werkehrsgaufvera01lejeuoft/werkehrsgaufvera01lejeuoft_djvu.txt', survey: BRV, history: SPR, borel: BOREL, spectra: GAUSSCANTOR },
      statement: String.raw`(a) Let $\alpha$ be any real number and $N\ge1$ a whole number. Then there are whole numbers $p$ and $q$ with
$$1\le q\le N,\;\;|q\alpha-p|<\tfrac1N.$$
So $p/q$ misses $\alpha$ by less than $1/(qN)$.
(b) Let $\alpha$ be **irrational**. Then infinitely many reduced fractions $p/q$ satisfy
$$\left|\alpha-\frac pq\right|<\frac1{q^2}.$$
(c) If $\alpha=a/b$ is rational, in lowest terms, only finitely many reduced fractions do: apart from $a/b$ itself they all have $q<b$.

Part (a) promises **some** $q$ up to $N$. It does not promise $q=N$, and it does not say which.`,
      idea: String.raw`Cut $[0,1)$ into $N$ boxes $[i/N,(i+1)/N)$, each with its left end and without its right end. Put in the fractional parts of $0\alpha,1\alpha,\dots,N\alpha$. These are $N+1$ points, so by the box principle (comb-1.2) two of them, $i\alpha$ and $j\alpha$ with $i<j$, share a box. They differ by less than $1/N$. Take $q=j-i$, and for $p$ the difference of the whole parts.

The point 0 is needed. The $N$ points $\alpha,\dots,N\alpha$ may lie in $N$ different boxes.

**From (a) to (b).** Since $q\le N$, (a) gives $|\alpha-p/q|<1/(qN)\le1/q^2$; divide out a common factor and it stays true. An irrational $\alpha$ is never hit exactly. So choose a larger $N$ with $1/N$ below all the distances $|q\alpha-p|$ found so far: the next fraction must be new.
(c) If $p/q\ne a/b$, the difference is $|aq-bp|/(bq)\ge1/(bq)$. This is below $1/q^2$ only if $q<b$.

**A little more.** Add the point 1 to the $N+1$ points. The $N+2$ points cut $[0,1]$ into $N+1$ pieces, and the shortest is at most $1/(N+1)$. So $|q\alpha-p|\le1/(N+1)$ for some $q\le N$. The number $\alpha=1/(N+1)$ shows that nothing smaller will do.`,
      caption: String.raw`**A shared box:** the circle has length 1. Change N and find the green box with two points; the difference of their numbers is q. Then switch off the point 0·α, with the golden ratio and N = 10: every point has a box of its own. Try 1/(N + 1), the hardest number.
**Nothing is missed:** each bar is the stretch of numbers that one fraction serves. With c = 1 the bottom strip is green throughout. Make c smaller until red appears. This happens just below c = N/(N + 1); for N = 4 you can stop exactly at 0.800, where the intervals only touch.
**Under 1/q²:** up to q = 20 the golden ratio and 34/21 give the same count. Move the largest denominator on, past 34: for 34/21 the counting has stopped, for the golden ratio it goes on. For π and 355/113 no picture here can tell the difference: after 355/113 the next fraction for π has q = 33,102.`,
      scope: String.raw`Mind the two forms: with $1\le q\le N$ the bound is a strict $<1/N$. With $1\le q<N$ it is only $\le1/N$, and $\alpha=1/N$ reaches it.

In (b) the word **reduced** matters. If fractions such as 2/4 were allowed, a rational number would have infinitely many solutions too, all copies of itself.

The fractions under the curve are not all convergents. That is certain only below $1/(2q^2)$ (6.7); 19/6 for π is an example that is not one.

The picture under $1/q^2$ shows finitely many denominators and proves nothing about infinity; the box argument does. For irrational numbers it uses ordinary floating-point arithmetic, which is safe up to the denominators offered. Rational numbers and all touching intervals are decided in whole numbers.

**Name and date.** Dirichlet’s note was read to the Berlin Academy on 14 April 1842. It says itself that the case of one number was long known from continued fractions. What the note adds is a version for sums with several given numbers, proved with boxes (7.14).

The constant 1 in (b) can be made smaller: see 7.8.`,
      viz: dirichletViz,
    },
    {
      num: '7.8', kind: 'Theorem', name: 'Hurwitz’s theorem',
      deps: ['nt-6.7', 'nt-7.7'], see: ['mech-13.7', 'nt-6.5'], tags: ['Diophantine approximation', 'golden ratio', 'convergents', 'best constant'], credit: 'Hurwitz, 1891; the same constants for quadratic forms: Korkine & Zolotareff, Markoff, 1870s; three in a row: Borel, 1903',
      refs: ['Hardy–Wright §11.8 (syllabus guide; not read for this page)', 'Hurwitz 1891, Math. Ann. 39, pp. 279 and 284', 'Borel 1903, J. Math. Pures Appl., §11, p. 344', 'Markoff 1879, Math. Ann. 15, p. 381', 'Adhin, Bakhtawar & Kraaikamp 2026 (preprint)', 'Vahlen 1895; Korkine & Zolotareff (not read; known from the last two)'],
      links: { hurwitz: HURWITZ, borel: BOREL, markoff: MARKOFF, recent: 'https://arxiv.org/pdf/2607.04421', springborn: SPR },
      statement: String.raw`(a) For every irrational $x$ there are infinitely many fractions $p/q$ with
$$\left|x-\frac pq\right|<\frac1{\sqrt5\,q^2}.$$
(b) The constant cannot be lowered for all $x$ at once. For the golden ratio $\varphi=\frac{1+\sqrt5}2$ and any $c<1/\sqrt5$, only **finitely many** fractions satisfy $|\varphi-p/q|<c/q^2$.
(c) Of any three consecutive convergents of $x$, at least one satisfies (a). (Borel)

The same limit holds for every number **equivalent** to $\varphi$: its partial quotients are all 1 from some place on. For every other irrational, $\sqrt5$ may be replaced by $\sqrt8$.`,
      idea: String.raw`Write $\Theta=q^2|x-p/q|$. Two neighbouring convergents $p/q$, $p'/q'$ lie on opposite sides of $x$, at distance $1/(qq')$ from each other (6.5, 6.6). Suppose both have $\Theta\ge1/\sqrt5$. Then
$$\frac1{qq'}\ge\frac1{\sqrt5}\left(\frac1{q^2}+\frac1{q'^2}\right).$$
With $t=q'/q$ this says $t+1/t\le\sqrt5$, so $t<\varphi$; equality is impossible because $t$ is rational. If the **third** one, $q''\ge q'+q$, is no better, then $q''/q'<\varphi$ as well. But
$$\frac{q''}{q'}\ge1+\frac1t>1+\frac1\varphi=\varphi.$$
This contradiction proves (c), and (c) gives (a).

**For (b)** use $\varphi'=(1-\sqrt5)/2$. The whole number $p^2-pq-q^2$ is never 0, so
$$q^2\left|\varphi-\tfrac pq\right|\cdot\left|\tfrac pq-\varphi'\right|\ge1.$$
When $p/q$ is near $\varphi$ the second factor is near $\sqrt5$. So $\Theta$ cannot stay below any $c<1/\sqrt5$.

**Exactly:** for $F_{n+1}/F_n$, with $F_1=F_2=1$,
$$\Theta=\frac{1-(-1)^n\varphi^{-2n}}{\sqrt5}.$$
The values **alternate**: above $1/\sqrt5$ for odd $n$, below for even $n$.`,
      caption: String.raw`**The golden ratio:** the dots jump from side to side of $1/\sqrt5$ and close in on it. Lower the constant by δ; the first picture zooms in as δ shrinks. A blue dot between the two lines fails the lowered constant. In the second picture the dots above the red line are finitely many, however small δ is. The green ones among them are the fractions under the lowered constant; the orange ones lie on the other side of $1/\sqrt5$.
**Three in a row:** choose a place in the list, then raise or lower the number, or tap a bar. Try to get three orange dots side by side.
**Other numbers:** count the convergents under $1/\sqrt5$, then choose $1/\sqrt8$. For the golden ratio the count is zero, while for π it keeps rising. With 1/3, √2 stops as well.`,
      scope: String.raw`The theorem does **not** say that every convergent is under $1/\sqrt5$, nor that the golden ratio has no fraction under it: it has infinitely many. For a number equivalent to $\varphi$ only a constant **smaller** than $1/\sqrt5$ fails.

Fractions with $\Theta<1/2$ are always convergents (6.7), so the counts here leave out nothing.

With $1/2$ in place of $1/\sqrt5$, one of any **two** neighbours is enough (Vahlen, 1895). The argument above shows it: $t+1/t>2$ unless $t=1$. For $t=1$ both values would have to be exactly $1/2$, and then $x$ would be rational.

The golden ratio’s side is decided by the parity of $n$. A computer’s rounded numbers would show noise after about 18 steps. For the other numbers we compared the values with calculations to 600 digits. Among the first 329 convergents, 208 of π and 213 of ∛2 lie under $1/\sqrt5$. Such counts illustrate the theorem and prove nothing about infinity.

**Credit.** Hurwitz improved a constant √3 that comes from Hermite’s method. Markoff’s paper of 1879 already reports the matching sharp bound for quadratic forms, from Korkine and Zolotareff, and Hurwitz says that the finer statements follow easily from Markoff’s work.

A preprint of 2026 counts, for algebraic numbers of degree 3 or more, infinitely many fractions even under the constant 1/3 (Cao, Erazo & Moreira; see 7.9 and 7.10).

The golden ratio returns as the most robust rotation number in 13.7 of mechanics.`,
      viz: hurwitzViz,
    },
    {
      num: '7.9', kind: 'Theorem', name: 'Badly approximable numbers have bounded partial quotients',
      deps: ['nt-6.7', 'nt-6.8'], see: ['nt-7.8', 'nt-6.13', 'nt-6.14', 'mech-13.7'], tags: ['Diophantine approximation', 'continued fractions', 'badly approximable', 'open problem'], credit: 'classical; sets of measure 0 and dimension 1: see Beresnevich, Ramírez & Velani 2016',
      refs: ['Hardy–Wright §11.10 (syllabus guide; not read for this page)', 'Beresnevich, Ramírez & Velani 2016, §1.3', 'Cao, Erazo & Moreira 2026 (preprint), §1.1', 'Lagarias & Shallit 1997, abstract', 'OpenAI 2026, preprint on π, introduction'],
      links: { survey: BRV, open: VERY, transformations: 'https://www.numdam.org/item/JTNB_1997__9_2_267_0.pdf', pi: 'https://raw.githubusercontent.com/openai/math/3344da59991ed94f9ba711217b29c1d760badfa6/preprints/The-irrationality-exponent-of-pi-is-2-September-24-2026/paper.pdf', withdrawn: 'https://arxiv.org/abs/2310.12703' },
      statement: String.raw`An irrational number $x=[a_0;a_1,a_2,\dots]$ is **badly approximable** if some constant $c>0$ satisfies
$$\left|x-\frac pq\right|\ge\frac c{q^2}\quad\text{for all }\frac pq.$$
**Theorem.** This holds exactly when the partial quotients are **bounded**: some $M$ has $a_n\le M$ for all $n\ge1$.

The reason is a bound from both sides for every convergent $p_n/q_n$:
$$\frac1{a_{n+1}\!+\!2}<q_n^2\Big|x-\frac{p_n}{q_n}\Big|<\frac1{a_{n+1}}.$$
A large quotient means a very good fraction just before it. By Lagrange’s theorem (6.8) every quadratic irrational is badly approximable. The number $e$ is not.`,
      idea: String.raw`Write $\Theta_n=q_n^2|x-p_n/q_n|$. The recurrence for the denominators gives an exact formula:
$$\begin{aligned}\frac1{\Theta_n}={}&a_{n+1}\\&+[0;a_{n+2},a_{n+3},\dots]\\&+[0;a_n,\dots,a_1].\end{aligned}$$
The first bracket lies strictly between 0 and 1; the second between 0 and 1, both ends possible. If $a_1=1$ and $n=1$ the second is 1, and then the first is still below 1, so the sum stays below $a_{n+1}+2$.

If all quotients are at most $M$, every convergent has q² × error above $1/(M+2)$. A reduced fraction that is not a convergent has at least $1/2$ (6.7), and a fraction that is not reduced is worse than its reduced form. So $c=1/(M+2)$ works. If the quotients are unbounded, the upper bound $1/a_{n+1}$ comes as near to 0 as we like, and no $c$ can work.

**The worst case.** Let $M$ be the largest quotient that returns for ever. The two brackets are largest for the pattern $1,M,1,M,\dots$; call that value $t$. From $t=1/(1+1/(M+t))$ we get $t^2+Mt=M$, so
$$M+2t=\sqrt{M^2+4M}.$$
So the limit constant, the lower limit of q² × error, lies between $1/\sqrt{M^2+4M}$ and $1/M$. The block $M,1$ reaches the lower end.`,
      caption: String.raw`**The smallest so far:** each spike in the first picture is a quotient, and each new record pulls the line in the second one down. Read on for π past 431 terms: a quotient of 20,776 appears. Choose another number to bring its line forward. Compare √2, where nothing happens after the second convergent, and e, which sinks slowly.
**One quotient, one error:** move through the convergents. Every dot lies between the two curves. In the second picture, the two bars that are added to the quotient have a total length between 0 and 2.
**Build the worst number:** change the block that repeats for ever. Its largest quotient is 3. Bring the gold dot down to the green curve while the largest quotient stays 3.`,
      scope: String.raw`**What is open.** No real algebraic number of degree 3 or more is known to have bounded quotients, and none is known to have unbounded ones; most expect unbounded. A preprint of February 2026 still states this. For π the question is not settled either. The preprint of September 2026 that claims the exponent 2 for π says that this is a different question. A claim about cubic numbers of 2023 was withdrawn. A list of 550 quotients always has a largest entry, so it cannot decide.

**Bounded is not periodic.** Numbers with bounded quotients form an uncountable set. It has length (measure) 0, yet Hausdorff dimension 1. Quadratic irrationals are only a countable part of it.

**Two constants.** The smallest value over all $q$ and the lower limit differ: for √2 they are 0.34315 (at 3/2) and 0.35355, for the golden ratio 0.38197 (at 2/1) and 0.44721. The first view shows the smallest value so far, the third the limit.

The exponent 2 does not make a number badly approximable: $e$ has exponent 2 and unbounded quotients (6.13).

Changing $x$ to $(ax+b)/(cx+d)$, with whole numbers and $ad-bc\ne0$, keeps the quotients bounded (Lagarias & Shallit).

The quotients of π and ∛2 were computed for this page in whole numbers: only terms on which a lower and an upper bound with 1,200 digits agree are used. The lower end $1/\sqrt{M^2+4M}$ is derived above; we found no printed source to cite.`,
      viz: badlyViz,
    },
    {
      num: '7.10', kind: 'Theorem', name: 'Markov’s theorem and the Lagrange spectrum',
      deps: ['nt-7.8', 'nt-7.9'], see: ['nt-6.8', 'nt-6.9'], tags: ['Markov numbers', 'Lagrange spectrum', 'quadratic forms', 'open problem'], credit: 'Markoff, 1879–1880; Hall, 1947; Freiman, 1975; uniqueness question: Frobenius, 1913',
      refs: ['Hardy–Wright ch. 11 (syllabus guide; not read for this page)', 'Springborn 2019, §2', 'Moreira 2018, §1', 'Matheus, Moreira, Pollicott & Vytnova 2022, pp. 1–3', 'Erazo et al. 2024, abstract', 'Risager 2026, introduction (preprint)', 'MathWorld, Markov Number, 22 December 2026', 'Frobenius 1913, Markoff 1880, Hall 1947, Freiman 1975, Zagier 1982 (not read; known from the sources above)'],
      links: { springborn: SPR, markoff: MARKOFF, spectra: MOREIRA, dimension: GAUSSCANTOR, near3: 'https://arxiv.org/pdf/2411.06933', degree3: VERY, counting: 'https://arxiv.org/pdf/2610.36069', check: 'https://arxiv.org/pdf/2611.01007', heffern: 'https://hexagonmath.org/2612.01100v1', chen: 'https://hexagonmath.org/2610.00281v2', doan: 'https://hexagonmath.org/2612.00839v5', tang: 'https://hexagonmath.org/2612.05259v3', heights: 'https://math.mit.edu/~drew/alpoge-anon-claude', status: 'https://mathworld.wolfram.com/MarkovNumber.html' },
      statement: String.raw`For an irrational $x$ let $L(x)$ be the largest limit value of $1/(q^2|x-p/q|)$ as $q$ grows, with $p$ the whole number nearest to $qx$. It is at least $\sqrt5$ (7.8), and finite when $x$ is badly approximable (7.9). All finite values together form the **Lagrange spectrum**.

A **Markov number** $m$ is the largest entry of a solution of
$$x^2+y^2+z^2=3xyz$$
in positive whole numbers.

**Markov’s theorem.** The values of $L$ **below 3** are exactly
$$L=\sqrt{9-\frac4{m^2}},$$
where $m$ is a Markov number.

For $m=1,2,5,13,29$ these are $\sqrt5$, $\sqrt8$, $\frac{\sqrt{221}}5$, $\frac{\sqrt{1{,}517}}{13}$, $\frac{\sqrt{7{,}565}}{29}$. They crowd toward 3, and only there.`,
      idea: String.raw`**The tree.** Fix $y$ and $z$. The equation is quadratic in $x$, and its two roots add up to $3yz$. So $x\to3yz-x$ gives another solution in whole numbers. Replacing the largest entry makes the triple smaller, down to $(1,1,1)$. Replacing one of the others makes it larger. Every solution is reached from $(1,1,1)$ in this way.

**From a triple to a number.** Take $(x,y,m)$ with $m$ largest and a whole number $k$ with $ky\equiv x\pmod m$. Then $m$ divides $k^2+1$. The quadratic form
$$\begin{aligned}&mX^2+(3m-2k)XY\\&\quad+\left(\tfrac{k^2+1}m-3k\right)Y^2\end{aligned}$$
has discriminant $9m^2-4$. For its roots $X/Y$ the value is $L=\sqrt{9m^2-4}/m$. Their continued fractions repeat a block of 1s and 2s.

**The other direction**, that nothing else lies below 3, is the hard part and is not proved here. In terms of quotients: a 3 that keeps returning already gives $L>3$, so only 1s and 2s are left. Then the order of the 1s and 2s must be extremely even.

For a repeating number $L$ is the largest value of
$$a_{n+1}+[0;a_{n+2},\dots]+[0;a_n,\dots]$$
round the ring, an exact calculation with whole numbers.`,
      caption: String.raw`**Climb the tree:** replace the smallest or the middle entry to go up, the largest to go back. The gold dot slides along the green line: each value lies about $2/(3m^2)$ below 3.
**The number behind a value:** the ring is the repeating block for $m=5$. Press “next Markov number” for others. Swap one bead, or tap it: in the rings from $m=5$ on, every single swap pushes the largest bar past 3. The one-bead rings of $m=1$ and $m=2$ only turn into each other. Look for a ring that stays below 3 and is not in Markov’s list; the theorem says that there is none.
**The whole spectrum:** each dot is one repeating number; longer blocks lie higher in their row. Allow longer blocks. Below 3 only a few values are added, close to 3. Above 3 they fill in quickly. Narrow the window around 3.`,
      scope: String.raw`Some authors use $1/L$, a constant as in 7.8. Here $L$ is large when approximation is easy.

**Not a theorem: one number, one triple.** Frobenius raised the question in 1913 whether the largest entry fixes the triple. If it does not, one value of $L$ belongs to several families of numbers. It is proved for prime powers and some other cases. In our list of all 152 triples up to $10^{12}$ no largest entry repeats.

**State on 23 December 2026, all in unrefereed preprints:** Tan and Zhang report a check up to $10^{500{,}000}$, conditional on a computation whose temporary data were deleted. Heffern claims a reproducible computer-assisted proof for the first $2.627\times10^{33}$ Markov numbers, and Chen that almost all Markov numbers are unique. Doan, and Tang and co-authors, claim uniqueness for all **sufficiently large** ones, using height theorems by Alpöge and collaborators. Lean proofs of those theorems were released on 12 December; Sutherland’s page reports that they pass the checks, and adds that whether they say what is intended is a separate question.

**Who has checked them?** The preprints’ own pages say how much a human has checked and understood: for Heffern all parts, for Doan and for Chen some parts, for Tang and co-authors no part. The last two texts are marked as mainly AI-generated, the first two as a mix of human and AI writing. Tang and co-authors add that they claim no mathematical contribution, credit or priority. None of this covers every Markov number: MathWorld still calls the general conjecture open.

**Beyond 3.** 3 is a limit from below, and the spectrum goes on. It has gaps, such as the one from √12 to √13, whose ends belong to it. The part below a value $t$ has Hausdorff dimension 0 up to $t=3$, a positive one for every $t$ above 3, and 1 from 3.334384… on. Hall’s result of 1947 gives every number from 6 on. Freiman found in 1975 where the unbroken ray begins: at 4.527829….

The **Markov spectrum**, made from quadratic forms, agrees with this one below 3 and on the ray, but contains more in between, even arbitrarily near 3.

**The third view is a sample.** It uses repeating blocks only: quotients 1 and 2 up to length 12, up to 3 to length 8, up to 4 to length 6, up to 5 to length 5. An empty place there need not be a gap, and a dense row of dots need not be an interval.

The number of triples with largest entry up to $x$ is about $0.1807\,(\ln3x)^2$. For $10^{12}$ this gives 149.

An algebraic number of degree 3 or more has $L\ge3$, as Cao, Erazo and Moreira note.`,
      viz: markovViz,
    },
  ],
};
