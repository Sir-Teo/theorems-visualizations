// Topology, chapter 7, part c: 7.9–7.12. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { baireViz, categoryViz, gdeltaViz, limitViz } from './ch07c.viz.js';

const BAIRE = 'https://archive.org/download/surlesfonctions00bairgoog/surlesfonctions00bairgoog_djvu.txt', HAUS = 'https://archive.org/download/grundzgedermen00hausuoft/grundzgedermen00hausuoft_djvu.txt', DST = 'https://math.mcgill.ca/atserunyan/Teaching_notes/dst_lectures.pdf', MORGAN = 'https://msp.org/pjm/1978/78-2/pjm-v78-n2-p12-s.pdf', CHOICE = 'https://cmuc.karlin.mff.cuni.cz/pdf/cmuc9904/herkerem.pdf', GREEN = 'https://people.maths.ox.ac.uk/greenbj/papers/baire-category.pdf';
const MUNKRES = 'Munkres §48 (syllabus guide; not read for this page)';

export default {
  collection: 'top', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Theorem', name: 'Baire category theorem',
      deps: ['top-7.1', 'top-4.9'], see: ['rca-5.6', 'fa-2.2', 'top-7.10', 'top-7.11', 'top-4.14'], tags: ['Baire category', 'completeness', 'nested sets'],
      credit: 'Baire, 1899 (a segment of the line); Osgood, 1896–97 (the line, independently); Hausdorff, 1914 (complete metric spaces)',
      refs: [MUNKRES, 'Tserunyan, Descriptive Set Theory notes, Proposition 6.11 and Theorem 6.12', 'Baire’s thesis, 1899, §59, p. 65', 'Hausdorff, Grundzüge der Mengenlehre, 1914, pp. 327–328', 'Morgan, Pacific J. Math. 78 (1978), remark on credit', 'Herrlich & Keremedis, CMUC 40 (1999), Theorems 1 and 2 (known results they cite)', 'Blair, 1977, and Goldblatt, 1985 (not read; known from Herrlich & Keremedis)', 'Osgood, 1896 and 1897 (not read; known from Morgan)'],
      links: { 'the theorem and its proof': DST, 'Baire 1899': BAIRE, 'Hausdorff 1914': HAUS, 'who proved it first': MORGAN, 'how much choice it needs': CHOICE },
      statement: String.raw`Let $X$ be a space of one of these two kinds:

- $X$ has a **complete metric** that gives its topology;
- $X$ is **locally compact and Hausdorff**.

If $U_1,U_2,U_3,\dots$ are open and dense in $X$, then
$$U_1\cap U_2\cap U_3\cap\cdots$$
is dense in $X$.

The same in terms of what is taken away. Call a set **nowhere dense** if its closure contains no nonempty open set. Take countably many nowhere dense sets out of $X$. Then every nonempty open set $W$ still has a point left.

Either condition is enough. The space $\Q$ meets neither, and there the conclusion is false.`,
      idea: String.raw`Let $W$ be open and not empty, and let $E_1,E_2,\dots$ be the closures of the sets to be removed.

**One step.** $E_1$ contains no open set, so some point of $W$ is outside it. $E_1$ is closed, so a whole small ball round that point is outside too. Take a closed ball $B_1$ inside it. Now repeat within $B_1$: find a closed ball $B_2\subset B_1$ that misses $E_2$, and so on, with radii going to 0.

**All steps at once.** The centres form a Cauchy sequence, because from $B_n$ on they all stay in $B_n$. In a complete space they have a limit $x$. Every $B_n$ is closed, so $x$ lies in all of them. Hence $x$ is in $W$ and in none of the $E_n$.

If $X$ is locally compact and Hausdorff, choose instead closed sets $B_n$ that are compact and have interior points. Nested nonempty compact sets have a common point (4.9), and radii are not needed.

The balls exist at every finite step in any metric space. Completeness is used only once: to make sure that the point they close in on is really there.`,
      caption: String.raw`**Remove sets from the plane:** press the buttons in any order. Each set is laid straight through the centre of the present ball, where it does most harm. The frame shows that ball magnified. The green ball inside it misses the set; the next frame is this green ball, enlarged until it fills the frame (dashed lines). Lines and circles look straight after a while; the dust keeps its holes at every scale. “A closed disc” breaks the rule: it has interior points and swallows the ball. **Remove every fraction from a line:** the fractions $0,1,\tfrac12,\tfrac13,\tfrac23,\dots$ stand in one list, one per row. Raise the number removed. The green interval avoids each fraction in turn and shrinks to the purple line. Then change the space to “only the fractions”. The steps are the same, but the purple line is now a hole, and nothing survives.`,
      scope: String.raw`**What the picture shows.** Finitely many steps, computed with exact distance formulas and ordinary rounding. They show how a step works. That all steps together leave a point is what the proof adds. The balls are the roomiest ones a search finds, made 15% smaller; any smaller ball would do. In the line the longer side of the interval is kept, cut by a twentieth at each end. The dust is drawn to the size of a few pixels.

**Baire is not the same as complete.** The open interval $(0,1)$ with its usual distance is not complete, yet the theorem holds in it: every open part of a space with this property has it too. And a compact Hausdorff space need not have a metric at all.

**Countably many.** The line is a union of uncountably many single points, so the word cannot be dropped. “Nowhere dense” cannot be weakened to “without interior” either: the fractions and the irrational numbers are two sets without interior, and together they fill the line.

**History.** Baire proved the case of a segment of the line in the thesis of 1899. Morgan reports that Osgood found it independently at about the same time (papers of 1896 and 1897), that W. H. Young therefore proposed the name Baire–Osgood theorem, and that the method of nested intervals goes back at least to Hankel (1870). Hausdorff has the theorem for complete metric spaces in 1914.

**Choice.** The ball is chosen again and again. In general this needs the axiom of dependent choice. As Herrlich and Keremedis report, Blair (1977) and Goldblatt (1985) showed that the axiom is equivalent to the theorem for a class of spaces (Čech-complete) that contains all complete metric ones. In the plane no such axiom is needed: take the first suitable ball in a fixed list of balls with rational centre and radius.`,
      viz: baireViz,
    },
    {
      num: '7.10', kind: 'Definition', name: 'Baire spaces; meagre and residual sets',
      deps: ['top-7.9'], see: ['rca-5.7', 'fa-2.1', 'pma-2.44', 'top-7.12'], tags: ['Baire category', 'length', 'Cantor set'],
      credit: 'Baire, 1899 (sets of the first and second category)',
      refs: [MUNKRES, 'Tserunyan, Descriptive Set Theory notes, §§6.B–6.D', 'Baire’s thesis, 1899, §59, pp. 65–66'],
      links: { 'definitions and equivalences': DST, 'Baire 1899': BAIRE },
      statement: String.raw`Let $X$ be a topological space. A set is

- **nowhere dense** if its closure contains no nonempty open set;
- **meagre** if it is a union of countably many nowhere dense sets;
- **residual** if its complement is meagre. Equivalently, it contains the intersection of countably many dense open sets.

$X$ is a **Baire space** if the intersection of any countably many dense open sets is dense. Equivalently, no nonempty open set is meagre. By 7.9, complete metric spaces and locally compact Hausdorff spaces are Baire spaces.

In a nonempty Baire space no set is both meagre and residual. A set may be neither.

**This is not size as length.** The interval $[0,1]$ splits into a meagre set of length 1 and a residual set of length 0.`,
      idea: String.raw`**Why “small” is a fair word.** A subset of a meagre set is meagre, and so is a union of countably many meagre sets. If two residual sets are given, their intersection is residual. In a Baire space a residual set is dense, so it is never empty. To show that an object with some property exists, one can show that the property holds on a residual set.

**Why length can disagree.** Number the fractions in $[0,1]$ as $q_1,q_2,\dots$ and put round $q_k$ an open interval of length $\varepsilon/(k(k+1))$. These lengths add up to exactly $\varepsilon$. The union $G_\varepsilon$ is open, and it is dense because it contains all fractions. So $G_\varepsilon$ is residual with length at most $\varepsilon$. Intersect $G_1,G_{1/2},G_{1/3},\dots$: still residual, and the length is 0. The complement is meagre and has length 1.

**The other way round.** Remove from $[0,1]$ the middle open interval of length $\tfrac14$, then from the two parts middle intervals of length $\tfrac1{16}$, and so on, $2^{k-1}$ intervals of length $4^{-k}$ at step $k$. What is left is closed and contains no interval, but has length $\tfrac12$. With shorter gaps the length comes as near to 1 as one likes.`,
      caption: String.raw`**Two ways to be small:** choose a set. The rows show the pieces it is made of, at the true scale of $[0,1]$; the green row puts them together. A strip is as dark as the share of it that is covered, and pale as soon as it is touched; single points are drawn as thin lines. On the map, across is length and up is category. All corners are taken: compare “union of fat Cantor sets” (meagre, length 1) with “what that union leaves” (residual, length 0). “The interval from 0 to ½” is neither. **Dense, open and short:** set the total length $\varepsilon$, then move the window and make it as narrow as you can. There is always a fraction in it (gold: the first one of the list), so there is always an interval of the open set, though often a tiny one. Raise the number of intervals: the covered length never reaches the red line.`,
      scope: String.raw`**Second category.** Baire called a set of the second category if it is not of the first, that is, not meagre. That is weaker than residual: the interval $[0,\tfrac12]$ is of the second category in $[0,1]$ but not residual.

**The space matters.** In a space that is not Baire the words can lose their meaning. In $\Q$ every single point is nowhere dense, so $\Q$ itself is meagre, and every subset is meagre and residual at once. Also, $\{0\}$ is nowhere dense in the line but not in the space $\{0\}$.

**Neither notion wins.** Baire already stressed in 1899 that a set of the first category can have as many points as the whole line and be dense in it. Category needs only the topology and is unchanged by any homeomorphism. Length needs a measure, and a homeomorphism of the line can carry a set of length 0 to one of positive length.

**The picture.** Every row is a finite stage. The Cantor-type sets are drawn to stage 9 and the thin open set with at most 5,000 intervals, so what is drawn of a set without interior still consists of short intervals. The bounds “≥” and “≤” in the rows follow from the lengths of the gaps. With the rule $\varepsilon/2^k$ and $\varepsilon=0.5$ the first 900 intervals cover 0.3125, less than $\varepsilon$, because half of the interval round 0 and half of the one round 1 lie outside $[0,1]$; overlaps take away less than a millionth. The window is moved inwards where it would stick out of $[0,1]$.`,
      viz: categoryViz,
    },
    {
      num: '7.11', kind: 'Proposition', name: 'ℚ is not a Gδ subset of ℝ',
      deps: ['top-7.9'], see: ['top-7.10', 'top-7.12', 'top-4.14', 'rca-5.7'], tags: ['G-delta', 'Baire category', 'countable sets'],
      credit: 'Volterra, 1881 (common points of continuity; known from Baire); Hausdorff, 1914 (the consequence stated for the rational numbers)',
      refs: [MUNKRES, 'Tserunyan, Descriptive Set Theory notes, Corollary 6.13', 'Baire’s thesis, 1899, §60, p. 66', 'Hausdorff, Grundzüge der Mengenlehre, 1914, pp. 383–384', 'Volterra, 1881 (not read; known from Baire)'],
      links: { 'the corollary': DST, 'Baire 1899, on Volterra’s theorem': BAIRE, 'Hausdorff 1914': HAUS },
      statement: String.raw`A set is a **$G_\delta$** if it is an intersection of countably many open sets. **The set $\Q$ of rational numbers is not a $G_\delta$ in $\R$.** However one chooses open sets $U_1,U_2,\dots$ that all contain $\Q$, some irrational number lies in every one of them.

More generally: let $X$ be a nonempty complete metric space in which no single point is open. Then no countable *dense* subset of $X$ is a $G_\delta$.

Countable alone is not enough. The integers are a $G_\delta$:
$$\Z=\bigcap_{n\ge1}\ \bigcup_{m\in\Z}\Bigl(m-\tfrac1{2^n},\,m+\tfrac1{2^n}\Bigr).$$

**Consequence.** No function from $\R$ to $\R$ is continuous at every rational number and at no other.`,
      idea: String.raw`Suppose $\Q=U_1\cap U_2\cap\cdots$ with open $U_n$. List the rational numbers as $q_1,q_2,\dots$

1. Each $U_n$ contains $\Q$, so it is dense.

2. Take the one point $q_n$ out of $U_n$. The set $U_n\setminus\{q_n\}$ is still open, and still dense, because no single point of $\R$ is an open set.

3. By Baire’s theorem the intersection of all $U_n\setminus\{q_n\}$ is dense. But a point of it is in every $U_n$, so it should be rational, and it is none of the $q_n$. So the intersection is empty. That is a contradiction.

The picture runs the same proof forwards: nested closed intervals $J_n\subset U_n$, with $q_n\notin J_n$, close in on a point that spoils the plan.

**Why it matters for functions.** For any $f:\R\to\R$ let $C_k$ be the set of points with an open interval round them on which $f$ varies by less than $1/k$. Each $C_k$ is open, and $f$ is continuous exactly on $C_1\cap C_2\cap\cdots$. So the points of continuity always form a $G_\delta$. The rationals do not.`,
      caption: String.raw`**The argument, step by step:** the gold bar is the interval from the step before. Somewhere in it lies a member of the set (blue dot), hence a piece of the open set $U_n$, shown enlarged below. The green part keeps clear of the dot and of the member struck out (red cross). Press “next step” and watch the lengths in the table fall. Then choose “the integers”: $U_n$ soon has no point in the interval, and the argument stops. Shrink the sets faster, or move the first interval: for the fractions it never stops. **Try to cut out the set:** $U_1,U_2,\dots$ are drawn one below the other. Follow √2 − 1 or √10 − 3: they leave by $U_3$ at the latest, as hoped. The point found by the argument stays in all of them, however fast the sets shrink.`,
      scope: String.raw`**The sets drawn.** The page uses $U_n$ = all points within $s^n/q^3$ of a member $p/q$, with $s$ = ½, ¼ or 1/10. The theorem speaks of *all* choices of open sets; the picture shows three. The argument works in the same way for every choice.

**How exact.** The interval ends are exact fractions with up to thousands of digits; only the drawing is rounded. The dot is the member of the set with the least denominator inside the interval. Seven steps are shown; the proof needs all of them. In the second view members with denominators up to 60 are drawn. The lengths printed for the two sets of fractions are upper bounds for the whole open sets.

**When a point has left.** To be outside $U_n$ a point must miss infinitely many intervals, and a computer cannot try them all. For $\sqrt2-1$ and $\sqrt{10}-3$ a short proof helps. If $d$ is not a square, $dq^2-m^2$ is a whole number other than 0, so $|\sqrt d-m/q|\ge 1/\bigl(q^2(\sqrt d+m/q)\bigr)$. For $m/q$ within 1 of $\sqrt d$ this is at least $s^n/q^3$ as soon as $q\ge s^n(2\sqrt d+1)$. The page tests the few smaller $q$.

**The point found.** With the point built for the fractions with denominator 1, 2, 4, 8, … nothing is claimed about whether it is rational: it is only certain that it is not one of those.

**Dense, not countable, is what counts.** The integers and the set $\{0,1,\tfrac12,\tfrac13,\dots\}$ are countable and closed, and every closed set of a metric space is a $G_\delta$.

**The space counts too.** Inside $\Q$ itself, $\Q$ is open, so it is a $G_\delta$ there. Completeness of $\R$ carries the result.

**The other way round it works.** The irrational numbers are a $G_\delta$: remove one rational number at a time. And there is a function that is continuous exactly at the irrational numbers: value $1/q$ at $p/q$ and 0 elsewhere (7.12). Hausdorff states both facts in 1914.

**An older root.** Baire’s thesis credits Volterra (1881) with this theorem: take countably many functions on an interval, each with a dense set of points of continuity. Then every subinterval has points where all of them are continuous. Apply it to the function just named and one that is continuous exactly at the rational numbers: they would need a common point, and there is none.`,
      viz: gdeltaViz,
    },
    {
      num: '7.12', kind: 'Theorem', name: 'Pointwise limits of continuous functions are continuous on a residual set',
      deps: ['top-7.9', 'top-7.10'], see: ['top-7.11', 'top-2.22', 'pma-7.12', 'fa-2.5'], tags: ['Baire category', 'pointwise convergence', 'continuity'],
      credit: 'Baire, 1899 (functions on the line and on perfect sets)',
      refs: [MUNKRES, 'Baire’s thesis, 1899, §§31, 55, 57–60', 'Hausdorff, Grundzüge der Mengenlehre, 1914, pp. 383–384'],
      links: { 'Baire 1899': BAIRE, 'Hausdorff 1914': HAUS, 'category theorem and definitions': DST },
      statement: String.raw`Let $X$ be a topological space and $(Y,d)$ a metric space. Let $f_1,f_2,\dots:X\to Y$ be **continuous**, and suppose that $f_n(x)\to f(x)$ for every $x\in X$. Then the points where $f$ is not continuous form a **meagre** set.

If $X$ is a Baire space, for example a complete metric space, then the points where $f$ is continuous form a **dense $G_\delta$**. In particular, if $X$ is also not empty, there is at least one such point.

So the function that is 1 at the rational numbers and 0 at the others is **not** a pointwise limit of continuous functions on $\R$: it is continuous nowhere.`,
      idea: String.raw`For $\varepsilon>0$ collect the points where the sequence has settled within $\varepsilon$ from number $N$ on:
$$\begin{aligned}A_N(\varepsilon)=\{x:\ &d(f_n(x),f_m(x))\le\varepsilon\\&\text{for all }n,m\ge N\}.\end{aligned}$$

**These sets are closed,** because the $f_n$ are continuous, **and together they cover $X$,** because the sequence converges at every point.

**Inside $A_N(\varepsilon)$ the limit is tame.** Let $m\to\infty$: there $d(f_N(x),f(x))\le\varepsilon$. Near an interior point the continuous $f_N$ hardly varies, so $f$ varies by at most $2\varepsilon$ plus as little as we like.

**What is left is meagre.** A point where $f$ is not continuous lies, for some $\varepsilon=1/k$, in no interior of any $A_N(1/k)$. But it lies in some $A_N(1/k)$. So it belongs to that set minus its interior, which is closed and contains no open set. There are countably many pairs $(k,N)$, so all bad points together are a meagre set. In a Baire space the rest is dense, and it is a $G_\delta$ as in 7.11.

Baire notes an application: a derivative $f'$ is the limit of the continuous functions $n\,(f(x+\tfrac1n)-f(x))$. So a derivative is continuous on a residual set.`,
      caption: String.raw`**Where is the limit continuous?** The blue tents are continuous and have height $1/q$ over $p/q$, for $q\le n$; raise $n$ and they narrow to the red and black dots, the limit. Look near √2 − 1 and reduce δ: the variation of the limit falls to 0. Near 2/5 it stops at 0.2. Lower ε: more red points, but always finitely many. The powers $x^n$ jump at 1 only. **The argument:** row $N$ is the set $A_N(\varepsilon)$. Raise $N$: the interiors (blue) grow, and what $A_N$ has besides them is single points (red). On the right the purple curve shows the largest disagreement. It is at or below ε exactly on the set. At the holes its value is 0, so these points belong to the set too: red dots on the axis where they stand alone. **A limit out of reach:** aim at 1 on the fractions, 0 elsewhere. Narrow tents settle at √2 − 1 and at 2/5, but at the stubborn point they come back again and again. Single points do reach the aim, but those functions are not continuous. The picture shows one failure; that no choice of continuous functions can succeed is the theorem.`,
      scope: String.raw`**Continuity of the $f_n$ carries the result.** Functions that are 1 at finitely many fractions and 0 elsewhere converge to a function without any point of continuity.

**Necessary, not sufficient.** A dense set of continuity points does not make $f$ a limit of continuous functions. Let $f$ be 1 at the end points of the gaps of the Cantor set and 0 elsewhere. It is continuous off the Cantor set, but restricted to the Cantor set it has no point of continuity. Baire’s exact condition on the line is that $f$, restricted to any perfect set (closed, not empty, without isolated points), has a point of continuity there. The function 1 on $\Q$, 0 elsewhere, comes out only after two limits:
$$\lim_{m\to\infty}\,\lim_{k\to\infty}\,\cos(m!\,\pi x)^{2k}.$$

**Uniform convergence** gives more: then the limit is continuous everywhere (2.22).

**The pictures.** The tent over $p/q$ has half-width $1/(2n^3)$; for $n\ge2$ no two tents meet. The function $1/q$ at $p/q$, 0 elsewhere, is often called Thomae’s function; Hausdorff has it in 1914. The purple curve is computed at 601 points with denominators up to 60; the sets themselves come from exact formulas. The stubborn point is built like the point in 7.11: a chain of fractions with denominators 2, 17, 1,171, 5,486,118, …, each closer to the next than half the half-width that its tent has when it first appears. That some point like it exists for *every* choice of continuous functions is the theorem, not the picture.

**History.** Baire’s proof is for functions on the line and on perfect sets. The form for general spaces is modern.`,
      viz: limitViz,
    },
  ],
};
