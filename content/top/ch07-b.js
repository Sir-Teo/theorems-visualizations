// Topology, chapter 7, part b: 7.5–7.8 and 7.16. Views in ch07b.viz.js, models in ch07b.model.shared.js.
import { netViz, nestViz, modesViz, ascoliViz, addressViz } from './ch07b.viz.js';

const HAUS = 'https://archive.org/download/grundzgedermen00hausuoft/grundzgedermen00hausuoft_djvu.txt', G45 = 'https://faculty.etsu.edu/gardnerr/5357/notes/Munkres-45.pdf', VERSH = 'https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf', DST = 'https://math.mcgill.ca/atserunyan/Teaching_notes/dst_lectures.pdf', NOTESK = 'https://ocw.mit.edu/courses/18-901-introduction-to-topology-fall-2004/bdcbc277a4da063b13550baf12206a6f_notes_k.pdf', MEDV = 'https://dialnet.unirioja.es/descarga/articulo/62098.pdf', ALEX = 'https://gdz.sub.uni-goettingen.de/download/pdf/PPN235181684_0096/LOG_0036.pdf';
const GUIDE = (n) => `Munkres §${n} (syllabus guide; not read for this page)`;

export default {
  collection: 'top', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Definition', name: 'Totally bounded spaces',
      deps: ['pma-2.15'], see: ['top-4.16', 'rca-4.4', 'top-7.6'], tags: ['total boundedness', 'nets', 'covering numbers'], credit: 'Hausdorff, 1914 (the word and the use)',
      refs: [GUIDE(45), 'Hausdorff 1914, Grundzüge der Mengenlehre, pp. 311–313', 'Gardner, notes on compactness in metric spaces, Example 45.1', 'Vershynin, High-Dimensional Probability, 2nd ed., §4.2'],
      links: { hausdorff: HAUS, 'lecture notes': G45, 'covering numbers': VERSH },
      statement: String.raw`A metric space $(X,d)$ is **totally bounded** if for every $\eps>0$ finitely many balls of radius $\eps$ cover it. The centres then form a finite **$\eps$-net**: every point is within $\eps$ of one of them. On this page balls are closed and centres lie in the set. Let $N(\eps)$ be the least size of an $\eps$-net, and $P(\eps)$ the largest number of points that are pairwise more than $\eps$ apart. Then
$$P(2\eps)\le N(\eps)\le P(\eps).$$
Totally bounded implies bounded. In $\R^n$ with the usual distance the two are the same. In general they are not: in $\ell^2$ the unit vectors $e_1,e_2,\dots$ are all $\sqrt2$ apart, so the closed unit ball is bounded, but not totally bounded.`,
      idea: String.raw`**The greedy net.** Take any point. While some point is farther than $\eps$ from all chosen ones, choose it too. If this stops, the chosen points are an $\eps$-net, and they are pairwise more than $\eps$ apart. So the net has at most $P(\eps)$ points. It need not be the smallest.
**The other half.** A closed $\eps$-ball cannot hold two points that are more than $2\eps$ apart. So $P(2\eps)$ such points need as many balls.
**Why the plane is safe.** Around points that are more than $\eps$ apart, the balls of radius $\eps/2$ are disjoint. They all fit into a slightly larger bounded set, whose area is finite. For the unit ball of $\R^n$ this gives
$$\eps^{-n}\le N(\eps)\le(2/\eps+1)^n.$$
The number is finite for each $n$, but it grows with $n$ like a power.
**Why $\ell^2$ fails.** A ball of radius $\eps<\tfrac12\sqrt2$ holds at most one of the $e_k$. There are endlessly many. If the vectors shrink, as $e_k/k$ do, a small ball about 0 holds all but finitely many of them.`,
      caption: String.raw`**Cover a plane set:** make $\eps$ smaller. The number of balls grows, but it is finite each time. Try *another order*: the greedy number changes a little. Then place the centres yourself, by tapping or with the button, and try to beat the greedy rule. On the circle line the least number is known, and the greedy net often misses it. In the plot the filled sets climb about twice as steeply as the line.
**Many dimensions:** a table of distances. Row $k$ belongs to the ball about point $k$, and the blue cells are the points in it. Two unit vectors are always $\sqrt2\approx1.41$ apart. So every ball holds its own centre only, until $\eps$ passes $\sqrt2$, and the count rises with each new dimension. Switch to 0 and the shrinking vectors: the row of 0 is blue from some column on, and the count stops growing. It does so for every $\eps$, later for a smaller one.
**The same line, other rulers:** the strip under the curve shows the balls side by side, dark and light by turns. Widen the window. With $\min(|x-y|,1)$ the line is bounded, but the count still grows. With the squeezed distance it stops.`,
      scope: String.raw`**Conventions change the numbers.** One closed ball of radius ½ covers $[0,1]$; with open balls one needs two. Whether a space is totally bounded does not depend on this choice.
**It is a property of the metric, not of the topology.** All three distances on the line give the same open sets. The squeezed one is $|g(x)-g(y)|$ with $g(x)=x/(1+|x|)$. The number of balls shown there is the least one.
**Shrinking vectors.** The set is 0 and all $e_k/k$. A vector longer than $\eps$ is farther than $\eps$ from every other point of the set, so it needs its own ball. The ball about 0 holds the rest. So this count is also the least one. The table prints distances to two places where there is room.
**The nets are honest covers.** The greedy rule runs over 121 × 121 grid points (1,200 points on the circle line) in random order, and the holes between them are then closed by a test of all corners that an uncovered region could have. So the whole set is covered, up to rounding. Each count is one run. The dots in the plot are one such run at 13 radii. A finite number of radii proves nothing about all $\eps$; the area argument does.
**Why a table:** in the plane at most three points can be at equal distances from each other. So the page shows the distances and not the places.
Hausdorff's 1914 book introduces the word *total beschränkt* and has the example with distances $\sqrt2$. The area bounds are in Vershynin's book.`,
      viz: netViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Compact iff complete and totally bounded',
      deps: ['top-7.5', 'top-4.16'], see: ['pma-3.11', 'pma-2.40', 'fa-1.22'], tags: ['compactness', 'completeness', 'Cauchy sequences'], credit: 'Hausdorff, 1914 (for compactness in the sense of accumulation points)',
      refs: [GUIDE(45), 'Hausdorff 1914, Grundzüge der Mengenlehre, p. 315, Theorem V', 'Gardner, notes on compactness in metric spaces, Theorem 45.1'],
      links: { hausdorff: HAUS, 'lecture notes': G45 },
      statement: String.raw`A metric space $(X,d)$ is compact if and only if it is **complete** (every Cauchy sequence has a limit in $X$) and **totally bounded** (7.5).
Neither condition is enough alone:
- $\mathbb Q\cap[0,1]$ is totally bounded, but not complete.
- $\R$ is complete, but not totally bounded.
- The closed unit ball of $\ell^2$ is complete, closed and bounded, but not totally bounded.
So "closed and bounded" means compact in $\R^n$, but not in every metric space.`,
      idea: String.raw`In a metric space, compact is the same as: every sequence has a convergent subsequence (4.16).
**Compact ⇒ both.** The balls of radius $\eps$ about all points cover $X$, so finitely many do. And a Cauchy sequence with a convergent subsequence converges.
**Both ⇒ compact.** Take any sequence. Finitely many balls of radius $\tfrac12$ cover $X$, so one of them holds endlessly many terms. Call these terms $S_1$. Finitely many balls of radius $\tfrac14$ cover $X$, so one holds endlessly many terms of $S_1$; call these $S_2$. Go on with $\tfrac18,\tfrac1{16},\dots$ Now pick $x_{n_1}$ from $S_1$, then a later term $x_{n_2}$ from $S_2$, and so on. From the $k$-th pick on, all picks lie in one ball of radius $2^{-k}$, so
$$d(x_{n_j},x_{n_k})\le 2\cdot2^{-k}\qquad(j\ge k).$$
The picks are Cauchy, and completeness gives the limit.
The proof uses each condition once. Without finite nets the first choice may be impossible. Without completeness the choice works, but the limit may be missing.`,
      caption: String.raw`**Choose half after half:** the interval is covered by two halves, then the chosen half by its halves. A half of length $2^{-k}$ is a ball of radius $2^{-k-1}$. Press the buttons; each row enlarges the chosen half. The green dot is the *pick*: the first term in that half that comes later in the sequence than the pick before it. In $\mathbb Q\cap[0,1]$ go towards $\sqrt2-1$. Then press *start again* and go towards ⅓: the first choice loses its limit, the second does not. In the sequence that takes $1/n$ and $1-1/n$ by turns, go left and then right. That half holds only finitely many terms, and the page says so.
**How much one ball holds:** raise the number of terms. In $[0,1]$ the fullest ball fills up. In $\R$ and in the ball of $\ell^2$ it does not (for $\ell^2$ as long as $r<1$).`,
      scope: String.raw`**Metric spaces only.** Completeness and total boundedness speak about a metric. Each can be lost when the metric is replaced by another with the same open sets; the two together cannot, since compactness is topological.
**The picture shows at most ten halves.** Ten halves decide nothing: every half still holds fractions and irrationals. The limit belongs to the endless choice, which is stated in words. That $\sqrt2-1$ is irrational is a proof, not a picture. The number $\sqrt2$ itself is rounded to about 16 digits here.
The fractions are listed as $p/q$ with $q=1,2,3,\dots$ and $p=0,\dots,q$, with repeats. The sequence "$n\sqrt2$ without its whole part" comes back to every half endlessly often; this known fact is used, not proved.
In $\ell^2$ a ball of radius $r<1$ holds at most $1/(1-r^2)$ of the $e_n$: $k$ of them fit best about their mean, at distance $\sqrt{1-1/k}$.
**The word has changed.** For Hausdorff in 1914 *kompakt* meant that every infinite subset has an accumulation point. Hausdorff's Theorem V says that all totally bounded sets are compact in this sense exactly if every Cauchy sequence converges.`,
      viz: nestViz,
    },
    {
      num: '7.7', kind: 'Definition', name: 'Pointwise, compact and uniform convergence; compact-open topology',
      deps: ['top-2.8', 'top-7.3'], see: ['pma-7.1', 'pma-7.7', 'pma-7.8', 'rca-10.27'], tags: ['function spaces', 'uniform convergence', 'compact-open topology'],
      refs: [GUIDE(46), 'MIT 18.901, Notes K (definition of compactly generated spaces, and which spaces are)'],
      links: { 'compactly generated spaces': NOTESK },
      statement: String.raw`Let $X$ be a space, $(Y,d)$ a metric space and $f_n,f:X\to Y$. Then $f_n\to f$
- **pointwise** if $f_n(x)\to f(x)$ for each $x\in X$;
- **compactly** if $\sup_{x\in K}d(f_n(x),f(x))\to0$ for each compact $K\subset X$;
- **uniformly** if $\sup_{x\in X}d(f_n(x),f(x))\to0$.
Uniform implies compact, and compact implies pointwise. If $X$ is compact, the last two agree. **The domain is part of the question.**
On the set $C(X,Y)$ of continuous maps, the **compact-open topology** is generated by the sets
$$S(K,U)=\{f:f(K)\subset U\},$$
with $K\subset X$ compact and $U\subset Y$ open. For metric $Y$, convergence in it is compact convergence.`,
      idea: String.raw`**Waiting times.** Fix $\eps$ and let $N(x)$ be the first index from which $f_n(x)$ stays within $\eps$ of the limit. Pointwise: $N(x)$ is finite for each $x$. Compactly: $N$ is bounded on each compact set. Uniformly: $N$ is bounded on all of $X$. (Each for every $\eps$.)
**Compact-open is compact convergence, for metric $Y$.** Let $f$ be continuous.
(a) If $f\in S(K,U)$, the compact set $f(K)$ has a positive distance $\eps$ to the outside of $U$. Every $g$ closer than $\eps$ to $f$ on $K$ is in $S(K,U)$. (If $U=Y$ there is nothing to show.)
(b) Given $K$ and $\eps$, cut $K$ into finitely many compact pieces $K_i$ on which $f$ stays inside a ball $U_i$ of radius $\eps/2$. If $g$ lies in every $S(K_i,U_i)$, then $g(x)$ and $f(x)$ lie in the same $U_i$, so they are closer than $\eps$.
Hence the choice among metrics with the same open sets in $Y$ does not matter for compact convergence. For uniform convergence it can.`,
      caption: String.raw`**Test a sequence:** choose a sequence and a domain. Raise $n$ and watch the gold dot, the largest value on $K$. For $x^n$ on $[0,1)$ make the gap between $K$ and 1 smaller: the green time grows, but it exists for every $K$. For $[0,1]$ no time is enough. For $n\,x\,e^{-nx}$ the top is $1/e$ for every $n$; the only question is whether 0 belongs to the domain. The table lists the answers.
**Compact sets and open sets:** each box is one condition $S(K_i,U_i)$, with height $\eps$. Use enough boxes for $f$. Then change the wave in $g$: while $g$ stays in all boxes, the curve of $|g-f|$ stays below $\eps$ on $K$. Outside $K$ the function $g$ may do anything.`,
      scope: String.raw`**Limits of continuous functions.** A uniform limit is continuous. A compact limit is continuous if $X$ is *compactly generated*: a set is open as soon as it meets every compact $C$ in a set open in $C$. The reason is short: on each $C$ the limit is uniform, so preimages of open sets are open in each $C$. Locally compact spaces and first-countable spaces are compactly generated (stated in Notes K), so all metric spaces are. A pointwise limit can jump, as $x^n$ on $[0,1]$ shows.
The page draws parts of unbounded domains. The table's answers rest on exact formulas, not on the drawn part: the largest value of $x^n$ on $[0,b]$ is $b^n$, that of $n\,x\,e^{-nx}$ is $1/e$ at $x=1/n$. For $[0.2,\infty)$ with $n\ge5$ the largest value sits at 0.2.
"Yes" for uniform convergence on $[0,10]$ holds because the bump has left this domain for $n\ge11$. The bump is a triangle of height 1 and half-width 1 about $x=n$.
In the second mode $f$, $K$ and $g$ are our own examples. The boxes are checked at 61 points each. The largest distance on $K$ is exact, since the added wave reaches its full height inside $K$. Being in all boxes is enough for closeness, not necessary. We found no open text with the full proof of the compact-open statement, so the argument is given above.`,
      viz: modesViz,
    },
    {
      num: '7.8', kind: 'Theorem', name: 'Ascoli’s theorem',
      deps: ['top-7.6', 'top-7.7'], see: ['pma-7.25', 'pma-7.22', 'ode-2.9', 'fa-2.3'], tags: ['equicontinuity', 'function spaces', 'compactness'], credit: 'Ascoli, 1883–84 and 1888; Arzelà, 1889 and 1895',
      refs: [GUIDE(47), 'Gardner, notes on compactness in metric spaces, Theorems 45.4 and 47.1', 'Medvedev 1992, on Ascoli’s and Arzelà’s conditions, Llull 15, 85–127', 'Ascoli 1883–84 and Arzelà 1889, 1895 (not read; known from Medvedev)'],
      links: { 'lecture notes': G45, 'history (Spanish)': MEDV },
      statement: String.raw`A family $F\subset C(X,Y)$, with $(Y,d)$ metric, is **equicontinuous** if for each $x_0\in X$ and $\eps>0$ one neighbourhood $U$ of $x_0$ serves all members: $d(f(x),f(x_0))<\eps$ for all $x\in U$, $f\in F$.
**Theorem.** Let $X$ be any space and give $C(X,Y)$ the topology of compact convergence (7.7).
(a) If $F$ is equicontinuous and each set $F_a=\{f(a):f\in F\}$ has compact closure in $Y$, then $F$ lies in a compact subspace of $C(X,Y)$.
(b) The converse holds if $X$ is locally compact Hausdorff.
**Classical case.** If $X$ is compact and $Y=\R^n$, then $F$ has compact closure for the uniform metric if and only if $F$ is equicontinuous and bounded at each point.`,
      idea: String.raw`**The classical case, by 7.6.** $C(X,\R^n)$ is complete, so the closure of $F$ is compact exactly if $F$ is totally bounded.
Take $\eps>0$. By equicontinuity and compactness, finitely many open sets cover $X$ on each of which every $f\in F$ varies by less than $\eps$. Choose one reading point in each. The readings of $f$ are finitely many vectors in a bounded set, so finitely many windows of diameter $\eps$ catch them all. Two members with all readings in the same windows differ by less than $3\eps$ everywhere. Hence finitely many classes, each of small diameter: $F$ is totally bounded.
For a sequence, one class holds endlessly many terms. Repeat with smaller windows inside this class and take one pick at each level, as in 7.6.
**Conversely,** a finite $\eps$-net of continuous functions has one common neighbourhood for all its members, and every $f\in F$ is close to one of them. So $F$ is equicontinuous.
Part (a) in general replaces "finitely many windows" by a product of the compact sets $\overline{F_a}$ and uses Tychonoff's theorem. That proof is not given here.`,
      caption: String.raw`**Extract a subsequence:** the family has 8,000 members on show. The page reads each at equally spaced points and keeps the fullest class. Raise the level: windows get lower, readings closer, and the picks close in on each other, below the dashed promise. Then switch on *no slope limit*. The readings still agree, but fast waves pass between them, and the distances stay large.
**Three ways to lose it:** move the second member away from the first. $x^n$ gets too steep at 1. The constants run away. The bumps satisfy both conditions, but the domain is not compact.
**How large such a family is:** make $\eps$ smaller or the slope limit larger. The green band is the ball about one zigzag; every other zigzag leaves it. Every further step doubles the number of zigzags, and each needs its own ball. The number stays finite.`,
      scope: String.raw`**"Bounded" is not always enough.** In (a) the values must have compact closure. In $\R^n$ this means bounded. In $\ell^2$ the constant functions $f_n=e_n$ are equicontinuous and bounded, and no two are closer than $\sqrt2$.
**On a non-compact domain** one gets compact convergence, not uniform convergence. The bumps show it.
**The pictures.** The sequence is $\tfrac12\sin2\pi(x+n\sqrt2)+A_n\sin2\pi nx$. With slope limit $M$ we take $A_n=\min(\tfrac12,(M-\pi)/2\pi n)$; without a limit $A_n=\tfrac12$. The promise $2\times$ window height holds because the spacing $h$ of the readings is chosen with $Mh\le$ window height. "Fullest class" refers to the first 8,000 members only; the proof needs a class with endlessly many. Distances are measured at 8,192 points, so a true distance can be slightly larger. Without a slope limit any two members with numbers $n\ne m$, both at least 2, are at least ½ apart: their difference has mean square at least ¼.
In the third mode the family is all $f$ on $[0,1]$ with $f(0)=0$ and slopes at most $M$. Two zigzags part at some step and are then $2M/m$ apart.
**Who proved what?** The usual account gives sufficiency to Ascoli and necessity to Arzelà. Medvedev, with Schoenflies and Bourbaki, holds that Ascoli proved both, and that Arzelà gave another, clearer proof. Medvedev worked from Ascoli's article of 1888, not from the memoir of 1883–84. The short credit "Arzelà & Ascoli, 1884" at 7.25 of Rudin's *Principles* joins two dates: 1884 belongs to Ascoli's memoir, and Arzelà's papers are later. We have not read the originals.`,
      viz: ascoliViz,
    },
    {
      num: '7.16', kind: 'Theorem', name: 'Every compact metric space is a continuous image of the Cantor set',
      deps: ['top-2.11', 'top-7.6'], see: ['top-3.15', 'top-6.11', 'pma-2.44'], tags: ['Cantor set', 'compact metric spaces', 'addresses'], credit: 'Alexandroff, 1927; Hausdorff, 1927 (the usual co-credit)',
      refs: [GUIDE(45), 'Alexandroff 1927, Über stetige Abbildungen kompakter Räume, p. 567', 'Tserunyan, Introduction to Descriptive Set Theory, Theorem 3.8', 'Hausdorff 1927, Mengenlehre (not read; the co-credit is the usual one)'],
      links: { alexandroff: ALEX, 'lecture notes': DST },
      statement: String.raw`Let $X$ be a **nonempty** compact metric space and $C$ the Cantor set. Then there is a continuous map of $C$ **onto** $X$.
For the unit square there is a formula. A point of $C$ is an endless string of digits 0 and 1, its address (2.11). Send
$$\begin{aligned}(b_1,b_2,b_3,\dots)&\mapsto(x,y),\\ x=\sum_{i\ge1}\frac{b_{2i-1}}{2^i},&\quad y=\sum_{i\ge1}\frac{b_{2i}}{2^i}.\end{aligned}$$
If two addresses agree in the first $k$ digits, no coordinate of the images differs by more than $2^{-\lfloor k/2\rfloor}$.
The map need not be one-to-one. Conversely, every continuous image of $C$ in a metric space is compact.`,
      idea: String.raw`**Continuous.** Two points of $C$ closer than $3^{-k}$ agree in the first $k$ digits (2.11). So near in $C$ means near in the square.
**Onto.** Every number in $[0,1]$ has a binary expansion. Interleave the digits of $x$ and $y$.
**Any closed set $K\ne\emptyset$ in the square.** Keep the addresses whose cells all meet $K$. They form a closed subset $A$ of $C$, and its image is $K$. Now send all of $C$ onto $A$: follow the wanted address, and where the wanted half does not meet $K$, take the other half. The first $k$ digits of the result depend only on the first $k$ digits given, so this is continuous, and points of $A$ stay fixed.
**Any compact metric $X$.** By 7.6 it is totally bounded: finitely many nonempty closed sets of diameter at most 1 cover it, each of these is covered by finitely many nonempty closed pieces of diameter at most ½, and so on. Strings of pieces are the addresses. A nested string of nonempty compact pieces with diameters tending to 0 meets in one point. At each stage repeat pieces, until every piece of the stage before is cut into the same number of them, and this number is a power of 2. Then the choices are written with digits 0 and 1, and every string of digits names a piece.`,
      caption: String.raw`**Onto the square:** the bars show $C$ after 0, 1, 2, … steps, and each piece carries its digits where there is room. Same colour, same first digits. Raise $k$ to see the pieces halve on both sides. Move $a$ and $b$ by the handles or the sliders. The green frame is the smallest shown piece that holds both. In the plot every pair lies on or below the green steps. Hollow gold dots are other addresses of the image of $a$: up to four points of $C$ go to one point.
**Onto a set you draw:** paint cells by dragging, or with the pen sliders and the button. The upper strip is $C$, coloured by the cells that the addresses want. Grey parts want a cell that misses the set. The lower strip shows where each part is sent. Walk along $C$: the image jumps, and yet the map is continuous, because $C$ has a gap at every jump. Last, erase all: into the empty set there is no map.`,
      scope: String.raw`**Compactness cannot be dropped,** since continuous images of compact sets are compact (4.4): the open square is not an image of $C$. The map is a statement about existence; many others would do.
**Connectedness is not a matter of $C$.** The square is connected and $C$ has no connected piece larger than a point. A continuous map can glue pieces together, but not tear them.
**What is drawn.** Addresses here have 12 digits, followed by zeros, so the images have finite binary coordinates. Such a coordinate strictly between 0 and 1 has two expansions; this gives 1, 2 or 4 addresses. Points with only one address are not on show, except the corner $(0,0)$. Pieces of $C$ thinner than one pixel are drawn one pixel wide. In the second mode the gaps of $C$ are drawn narrower than in the middle-thirds set, so that the 64 pieces can be seen. The addresses are the same, and only they matter there. A drawn set is a union of closed cells out of 16 × 16; after 8 digits all cells inside it are allowed, so for these sets the construction is complete. Cells that only touch the set along an edge are left out; the image is still all of the set.
In terms of ordinary distances, the image distance is at most a constant times the power $\ln2/(2\ln3)\approx0.315$ of the distance in $C$. If one fills the gaps of $C$ by straight segments, one gets a curve that fills the square (7.4).
Tserunyan's notes prove the theorem by another road: $X$ sits in the cube $[0,1]^{\mathbb N}$, $C$ maps onto the cube, and $C$ can be pulled back onto any closed part of itself. Alexandroff states that the compact metric spaces are exactly the continuous images of the Cantor set; there *eindeutig* means single-valued, not one-to-one.`,
      viz: addressViz,
    },
  ],
};
