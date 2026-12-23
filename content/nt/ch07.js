// Number Theory, chapter 7: 7.1 to 7.4 (geometry of numbers). Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { foldViz, latticeViz, minkowskiViz, pickViz } from './ch07.viz.js';

const PICK = 'https://archive.org/download/sitzungsberichte4748deut/sitzungsberichte4748deut_djvu.txt', BECK = 'https://matthbeck.github.io/papers/ccd.pdf', REZNICK = 'https://arxiv.org/pdf/math/0606227', BLICH = 'https://archive.org/download/jstor-1988585/1988585.pdf', MINK = 'https://archive.org/stream/geometriederzahl00minkrich/geometriederzahl00minkrich_djvu.txt', BARV = 'https://websites.umich.edu/~barvinok/latticenotes669.pdf', SAM = 'https://math.ucsd.edu/~ssam/notes/lagrange-4sq.pdf', LLL = 'https://www.math.leidenuniv.nl/~hwl/PUBLICATIONS/1982f/art.pdf', BRV = 'https://arxiv.org/pdf/1601.01948', MACT = 'https://mathshistory.st-andrews.ac.uk/Biographies/Pick/';

export default {
  collection: 'nt', chapter: 7,
  title: 'Diophantine approximation and the geometry of numbers',
  summary: String.raw`Lattices let geometry prove arithmetic. Pick’s theorem finds an area by counting grid points. Folding a set into one cell gives Blichfeldt’s lemma and Minkowski’s theorem: a large enough convex body, symmetric about the origin, must contain another lattice point. Sums of two and four squares follow. Gauss’s circle problem asks how well area predicts a count. Then the question turns to fractions $p/q$ near a given number. Dirichlet’s theorem finds infinitely many within $1/q^2$ of every irrational number, and has a version for several numbers at once; Hurwitz gives the best constant for all. Bounded partial quotients mark the numbers that resist, and Markov’s theorem orders the most resistant. Liouville and Roth limit how closely fractions approach algebraic numbers, and Khinchin decides what happens for almost every number.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Lattices and fundamental parallelograms',
      deps: ['ladr-9.43'], see: ['xtal-1.1', 'xtal-1.2', 'nt-6.1'], tags: ['lattice', 'determinant', 'sublattice', 'basis'],
      refs: ['Hardy–Wright §3.5 (syllabus guide; not read for this page)', 'Hardy–Wright §24.1 (syllabus guide; not read for this page)', 'Sam, Lagrange’s four square theorem via convex geometry, p. 2', 'Lenstra, Lenstra & Lovász 1982, §1', 'Pick 1899, p. 311 and §3'],
      links: { definitions: SAM, determinant: LLL, 'Pick 1899': PICK },
      statement: String.raw`Let $b_1,\dots,b_n$ be linearly independent vectors in $\R^n$. The **lattice** with this basis is the set of all their whole-number combinations:
$$\begin{aligned}L=\{\,&k_1b_1+\dots+k_nb_n:\\&k_1,\dots,k_n\in\Z\,\}.\end{aligned}$$
In the plane, $u$ and $v$ span a **fundamental parallelogram**, or cell, of area $|\det(u,v)|$.
Let $u,v$ be points of $L$, and let $M$ be the whole-number matrix that writes them in a given basis of $L$. Then $u,v$ is again a basis of $L$ exactly when
$$\det M=1\quad\text{or}\quad\det M=-1.$$
So every basis of $L$ gives a cell of the same area. This area is a property of the lattice; it is written $\det L$. If $|\det M|=m>1$, then $u,v$ span only a **sublattice**: its cell is $m$ times as large, and it holds one point of $L$ in $m$.`,
      idea: String.raw`If $u,v$ is a basis too, the old basis can be written in the new one, again with whole numbers. So $M$ and $M^{-1}$ are both whole. Their determinants are whole numbers with product 1, and that leaves only $1$ and $-1$. For the other direction, the inverse of a $2\times2$ matrix is
$$\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix},$$
which is whole when $ad-bc=\pm1$.
Suppose now that $|\det M|=m$. Slide any point of $L$ by steps $u$ and $v$ into the half-open cell of $u,v$. Two points of $L$ land on the same place exactly when they differ by a point of the sublattice. So the points of $L$ in the half-open cell stand for the classes, and there are $m$ of them.
How many sublattices of $\Z^2$ have cell area $m$? Each one has exactly one basis of the form $(a,0),(b,d)$ with $ad=m$ and $0\le b<a$. For each divisor $a$ of $m$ there are $a$ choices of $b$, so the number is the sum of the divisors of $m$.`,
      caption: String.raw`**Change the basis:** drag the tips of $u$ and $v$, or use the buttons. Adding one vector to the other, or swapping them, changes the cell but not its area, and every point stays reached. The picture zooms out when the vectors grow. Press *start again* and then *double u*: half of the points are missed, the cell holds a second point, and the way back needs halves. Drag on, and watch one colour appear for each class. The lattice may be square, leaning or triangular; the whole numbers behave alike.
**Same area, same lattice?** Choose a cell area. The tiles show all lattices of grid points with that area. Click a tile, or use the sliders, and compare two of them. Equal area is necessary for equal lattices, not sufficient.
**When it is no lattice:** here are the whole-number combinations of 1 and one more number, on a line. Raise $N$. For $\sqrt2$ the gaps shrink for ever. For a fraction $p/q$ in lowest terms they stop at $1/q$.`,
      scope: String.raw`**What is needed.** In the plane the two vectors must not lie on one line. $1$ and $\sqrt2$ on a line are two vectors in one dimension, too many: their combinations are dense, not a lattice. An equivalent definition: a lattice in $\R^n$ is a discrete subgroup that spans $\R^n$.
**What the pictures show.** All tests use whole numbers, so “reached” and “same lattice” are exact. A finite picture cannot show that the gaps for $\sqrt2$ go to 0. The proof is short: among the $2N+1$ places of the list, taken round a circle of length 1, two are at most $1/(2N+1)$ apart; and no two agree, because $\sqrt2$ is irrational. The distance is itself such a combination, so the combinations come as close to 0 as you like without reaching it.
**Words.** “Fundamental parallelogram” depends on the basis; only its area does not. A cell with corners in $L$ is fundamental exactly when it contains no other point of $L$, edges included. Crystallographers choose cells to show symmetry; see the linked lesson.
**History.** In 1899 Georg Pick named Gauss as the one since whom parallelogram lattices had been used in number theory. We read no older source.`,
      viz: latticeViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Pick’s theorem',
      deps: ['nt-7.1'], see: ['comb-4.18', 'nt-6.1', 'cg-1.5'], tags: ['lattice points', 'area', 'polygon', 'Reeve tetrahedron'], credit: 'Georg Pick, 1899',
      refs: ['Hardy–Wright ch. 3 (syllabus guide; not read for this page)', 'Pick 1899, Sitzungsber. Lotos Prag 47, 311–319', 'Beck & Robins, Computing the Continuous Discretely, §2.6, notes to ch. 2, Example 3.22', 'Reznick 2006, Clean lattice tetrahedra, p. 1', 'Reeve 1957, Proc. London Math. Soc. (3) 7, 378 (not read; known from Reznick and from Beck & Robins)'],
      links: { 'Pick 1899': PICK, 'Beck and Robins': BECK, 'empty tetrahedra': REZNICK, biography: MACT },
      statement: String.raw`Take a polygon whose corners are grid points, that is, points of $\Z^2$. Let it be **simple**: its edge neither crosses nor touches itself. It need not be convex. Let $I$ be the number of grid points inside and $B$ the number on the edge, corners included. Then its area is
$$A=I+\frac B2-1.$$
If one connected region has $h$ holes, also with corners at grid points, and no two of the boundary curves touch, then
$$A=I+\frac B2-1+h,$$
where $B$ also counts the points on the edges of the holes. For any other plane lattice $L$ the same holds with area measured in cells: multiply the right-hand side by $\det L$.`,
      idea: String.raw`Call $I+B/2-1$ the *point count* of a polygon. The main step is that **it adds up**, just as area does. Cut a polygon in two along a path of grid points, with $d$ of them strictly between its ends. These $d$ points were inside before; now each is an edge point of both parts. The two ends are counted twice. So
$$\begin{aligned}I&=I_1+I_2+d,\\B&=B_1+B_2-2d-2,\end{aligned}$$
and the point counts of the parts add up to that of the whole.
It remains to check simple pieces. A grid rectangle can be checked directly. Its diagonal cuts it into two triangles that are turned copies of each other, so each has half the point count and half the area. Any triangle can be completed to a rectangle by such right triangles, and perhaps a smaller rectangle; so it follows by subtraction. Every simple polygon can be cut into triangles.
A triangle with no grid points but its corners has $I=0$, $B=3$, hence area $1/2$.
Filling a hole gives the rule $+h$: subtract the area of the hole, $I'+B'/2-1$, and count again.`,
      caption: String.raw`**Draw and count:** drag the corners, or choose one with the slider and move it with the arrows. The two results agree for every simple polygon, also with bays. Add holes: each hole adds 1. Then start from *crossing itself*. The theorem does not cover this figure, and its count gives 4.5, while the figure covers 4 and the shoelace sum is 0.
**Cut it up:** start from a simple polygon again, yours or a given one, and go through its cuts. The table compares two parts with the piece they came from. The edge count $B$ never adds up: the ends of the cut are counted twice, and so is each grid point between them. The inside count $I$ adds up only when no grid point lies between the ends. The last two rows always add up. At the end only empty triangles are left. Their number is $2I+B-2$, twice the area.
**In space:** raise the height $r$. The volume grows, but the tetrahedron never gains a grid point. Then double its size: now the count depends on $r$.`,
      scope: String.raw`**Refused cases.** If a hole touches the edge or another hole, $B$ must be counted differently. Pick handles this by counting such a point once for each sector of the figure that meets there. This page does not, and says so.
**No such rule in space.** Reeve’s tetrahedron with corners $(0,0,0)$, $(1,0,0)$, $(0,1,0)$, $(1,1,r)$ has volume $r/6$ and always 4 grid points, all on the boundary. So no formula in these two counts alone gives the volume. It does not mean that counting fails in space: counts in enlarged copies do give the volume (see the lesson on Ehrhart polynomials). Reznick reports that lattice tetrahedra with $k\ge1$ inner points have volume bounded in terms of $k$ (Hensley, 1983). The drawing squeezes the vertical axis to fit.
**Pick’s own form.** Pick took half a cell as the unit of area, so that the rule has no fractions: twice the inner points plus the edge points minus 2. Pick worked with any parallelogram lattice, and treated holes and separate pieces in the same paper. The area formula had, “wie es scheint” (as it seems), gone unnoticed until then. We read the paper in a machine-made transcript with some damaged formulas; those were derived again.
**The person.** Pick was a professor in Prague. After the Nazi occupation Pick was excluded from the Czech Academy, was sent to Theresienstadt on 13 July 1942 and died there on 26 July 1942.`,
      viz: pickViz,
    },
    {
      num: '7.3', kind: 'Lemma', name: 'Blichfeldt’s lemma',
      deps: ['nt-7.1', 'rca-2.20'], see: ['comb-1.2'], tags: ['geometry of numbers', 'pigeonhole principle', 'measure'], credit: 'Hans Blichfeldt, 1914; the folding proof by Birkhoff',
      refs: ['Hardy–Wright ch. 24 (syllabus guide; not read for this page)', 'Blichfeldt 1914, Trans. AMS 15, 227–235', 'Barvinok, Lattice notes, Lemma 6.1 and Problem 6.2'],
      links: { 'Blichfeldt 1914': BLICH, 'lecture notes': BARV },
      statement: String.raw`Let $L$ be a lattice in $\R^n$ with cell volume $\det L$, and let $X\subset\R^n$ be a measurable set with
$$\operatorname{vol}X>\det L.$$
Then $X$ contains two different points $x,y$ whose difference $x-y$ is a point of $L$.
More generally, if $m$ is a whole number and $\operatorname{vol}X>m\det L$, there are $m+1$ different points of $X$ whose differences all lie in $L$.
If $X$ is **compact** (closed and bounded), then $\operatorname{vol}X\ge\det L$ is enough for two points. Without compactness it is not: the half-open cell has volume exactly $\det L$ and contains no such pair.
$X$ need not be convex, symmetric or in one piece.`,
      idea: String.raw`Cut $X$ along the cells of the lattice. Move each piece, by a lattice vector, into one and the same half-open cell. Moving changes no volume. If no two pieces shared a point, together they would have at most the volume of the cell. But their volume is larger. So some place of the cell is covered twice. The two points of $X$ that landed there are different, because they came from different cells, and they differ by a lattice vector. This is the pigeonhole principle for volume.
For $m+1$ points: if every place were covered at most $m$ times, the pieces would have volume at most $m\det L$.
For compact $X$ of volume exactly $\det L$: enlarge $X$ slightly, by factors that shrink to 1. Each enlarged set has a pair whose difference is a nonzero lattice vector. The sets stay in a bounded region, so only finitely many vectors occur, and one of them occurs infinitely often. A limit of those pairs lies in $X$ and has that same difference.`,
      caption: String.raw`**Fold the blob:** the left picture cuts the blob, the middle one stacks the pieces, the right one measures the layers. Pull the eight handles; the area stays as set. The picture rescales when you let go. At area 1.05, try to find a shape without overlap. You cannot. Then set 0.6 and try other random blobs: some overlap, some do not. Above area 2 there are three points on one place.
**Let it grow:** the grey shapes are copies moved by lattice vectors. Two points with lattice difference exist exactly when the blob meets a copy. Press *grow until it meets a copy*, then try another blob. All 300 random blobs meet one before area 1.
**Area exactly 1:** choose which edges belong to the unit cell and move the gold place. With all edges there are pairs, on the edge. With two edges left off, or none kept, there are none.`,
      scope: String.raw`**What it does not say.** The blob need not contain a lattice point: only a *difference* is a lattice vector. The condition is sufficient, not necessary; most random blobs here overlap at areas near 0.6.
**What is needed.** The set must have a volume, that is, be measurable. In the folding, each cell keeps only two of its edges, so that touching pieces do not count as overlap.
**How it is computed.** Blobs are polygons with 64 corners. Whether two copies overlap is decided by whether their outlines cross. The layers are measured on 400 exact cross-sections, so areas are good to about 0.01. In the last view the counts are whole-number tests on a grid of twentieths. The 300 blobs come from one seeded recipe; they illustrate the lemma and prove nothing.
**Who proved what.** In 1914 Blichfeldt proved a statement about moving a body: a region of volume $V$ can be shifted so that it holds, inside or as near as we please to its boundary, more than $V/W$ points, if there is one point to each box of volume $W$. The points may lie anywhere in their boxes, so it is more general than lattices. Blichfeldt’s own proof averages over large boxes. The elegant folding proof is printed in the same paper as “furnished the author by Professor Birkhoff”. Blichfeldt used the principle to derive Minkowski’s theorem.`,
      viz: foldViz,
    },
    {
      num: '7.4', kind: 'Theorem', name: 'Minkowski’s convex body theorem',
      deps: ['nt-7.3'], see: ['nt-7.1', 'comb-1.2'], tags: ['geometry of numbers', 'convex body', 'lattice points'], credit: 'Hermann Minkowski, 1896',
      refs: ['Hardy–Wright §3.9 (syllabus guide; not read for this page)', 'Hardy–Wright §3.10 (syllabus guide; not read for this page)', 'Minkowski, Geometrie der Zahlen, 1896 (complete edition 1910), §30 and §32', 'Barvinok, Lattice notes, Theorem 6.4 and Problem 6.5', 'Blichfeldt 1914, §§9–10', 'Beresnevich, Ramírez & Velani 2016, Theorem 4.2'],
      links: { 'Minkowski’s book': MINK, 'lecture notes': BARV, 'Blichfeldt 1914': BLICH, 'another proof': BRV },
      statement: String.raw`Let $L$ be a lattice in $\R^n$, spanned by $n$ independent vectors. Let $K\subset\R^n$ be **convex** and **symmetric about the origin**: if $x$ is in $K$, so is $-x$. If
$$\operatorname{vol}K>2^n\det L,$$
then $K$ contains a point of $L$ other than the origin. If $K$ is also **compact**, then $\operatorname{vol}K\ge2^n\det L$ is enough.
In the plane the limit is $4\det L$, four cells. It cannot be lowered: the open square $-1<x,y<1$ has area exactly 4 and contains no other point of $\Z^2$. Each condition matters. Without symmetry, or without convexity, a body of large area can avoid every nonzero lattice point.`,
      idea: String.raw`Shrink $K$ to half its size. The volume of $\tfrac12K$ is $2^{-n}\operatorname{vol}K>\det L$. By Blichfeldt’s lemma (7.3) there are two different points $x,y$ in $\tfrac12K$ with $x-y$ in $L$. In the picture: put a copy of $\tfrac12K$ on every lattice point; the copies have too much area to fit side by side.
Now use each condition once. The points $2x$ and $2y$ are in $K$. **Symmetry:** $-2y$ is in $K$. **Convexity:** the midpoint of $2x$ and $-2y$ is in $K$. That midpoint is
$$\tfrac12\bigl(2x+(-2y)\bigr)=x-y,$$
a lattice point, and not the origin, because $x\ne y$.
For a compact body of volume exactly $2^n\det L$, use the compact form of the lemma: $\tfrac12K$ is compact too, with volume exactly $\det L$.`,
      caption: String.raw`**Stretch and turn:** drag the gold handle at the tip of the body, or use the sliders. The curve on the right gives, for each turn, the area at which the growing body meets its first lattice point. It never passes 4. Take the square on the square lattice with stretch 1, turn 0 and area 4: it is empty without its edge and has 8 points with it. The lattice’s own tile reaches 4 on every lattice at stretch 1 and turn 0.
**Why it works:** set the area above 4 and move through the four steps. Then lower the area until the copies come apart: the proof no longer starts. At area exactly 4 the edge matters. Take the square again, with stretch 1 and turn 0: the copies only touch. With the edge they share a point and the proof runs; without it they share none.
**Drop a condition:** widen the box $0<y<1$. It is convex, and its area can grow without end, but it is symmetric about no grid point. Then drop convexity: narrow slits behind the grid points are enough. In both cases the page shows the step of the proof that fails.`,
      scope: String.raw`**One direction only.** A small body may contain lattice points; a thin ellipse along $(1,0)$ does. And the theorem says that a point exists, not where it is.
**Off-centre bodies.** The box is symmetric, but about its own centre, which is not a lattice point. That does not count. A disc is a weak example here: an open disc that holds no point of $\Z^2$ at all has area at most $\pi/2$, far below 4.
**Sharp for the class, not for each shape.** For discs the theorem gives a nonzero lattice vector with $|v|^2\le(4/\pi)\det L\approx1.273\det L$. The best constant is $2/\sqrt3\approx1.155$, reached by the triangular lattice; Blichfeldt credits this case to Hermite. So a disc never gets beyond $2\pi/\sqrt3\approx3.63$ cells. In contrast, twice the tile of points nearest to the origin always has area exactly $4\det L$ and no nonzero lattice point in its interior.
**Unbounded sets** are covered as well: cut a symmetric convex set of infinite area to a large box first.
**The pictures** compute with decimals; a point counts as “on the edge” within one part in $10^{12}$. They illustrate the theorem and prove nothing.
**History.** Minkowski’s book gives both forms: volume $2^n$ puts at least two further lattice points inside or on the boundary, a larger volume puts them inside. A footnote there says that a related result was announced earlier, in a letter to Hermite in 1891. Minkowski also shows that a body of volume $2^n$ with no other lattice point inside has at least $2^{n+1}-2$ on its boundary: 6 in the plane. A second proof, with residue classes, is attributed to Mordell.`,
      viz: minkowskiViz,
    },
  ],
};
