// Stochastic Processes, chapter 8, part c: 8.9, 8.10 and 8.11. Views in ch08c.viz.js, models in ch08c.model.shared.js, data in ch08c.data.shared.js.
import { coverViz, treeViz, wilsonViz } from './ch08c.viz.js';

const LPW = 'https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf', LP = 'https://rdlyons.pages.iu.edu/prbtree/book.pdf', AF = 'https://www.stat.berkeley.edu/~aldous/RWG/book.pdf', NIF = 'https://arxiv.org/pdf/2206.12378';
const WIEN = 'https://www.wienerlinien.at/open-data', TERMS = 'https://digitales.wien.gv.at/ogd-nutzungsbedingungen/', CC = 'https://creativecommons.org/licenses/by/4.0/';

export default {
  collection: 'stoch', chapter: 8,
  items: [
    {
      num: '8.9', kind: 'Theorem', name: 'Hitting times on trees',
      deps: ['stoch-8.4', 'stoch-2.3'], see: ['stoch-4.9', 'stoch-3.5'], tags: ['hitting time', 'trees', 'bridges'], credit: 'Standard; the books read here name no discoverer',
      refs: ['LPW §10.4', 'LPW 2nd ed., (10.24) and Examples 10.17–10.18, pp. 135–136', 'Aldous & Fill, Lemma 5.1 and (5.1)–(5.4), pp. 159–160'],
      links: { 'Levin and Peres': LPW, 'Aldous and Fill': AF, 'Vienna open data': WIEN, 'terms of use': TERMS, 'licence CC BY 4.0': CC },
      statement: String.raw`A walker on a finite connected graph moves at each step to a neighbour chosen uniformly at random. Let $vx$ be a **bridge**: an edge whose removal cuts the graph in two. Let $m$ be the number of edges on $v$’s side, **not counting** $vx$ itself. Then the mean number of steps from $v$ until the first visit to $x$ is
$$\mathbf E_v\tau_x=2m+1 .$$
What lies ahead, on $x$’s side, does not matter.

In a **tree** every edge is a bridge, so every mean hitting time is a sum of such odd numbers along the path. For a tree or any other graph, the two directions of a bridge add up to
$$\mathbf E_v\tau_x+\mathbf E_x\tau_v=2|E| ,$$
twice the number of all edges.`,
      idea: String.raw`The walk from $v$ to $x$ never enters what lies beyond $x$. So cut that away: keep $v$’s side and let $x$ hang on it as a leaf. This small graph has $m+1$ edges.

In its long run every edge is used equally often in each direction, because the walk is reversible and $\pi(u)P(u,w)$ is the same number $\frac1{2(m+1)}$ for every directed edge. The leaf $x$ has $\pi(x)=\frac1{2(m+1)}$, so a round trip from $x$ back to $x$ takes $2(m+1)$ steps on average. Its first step is forced: $x\to v$. Take it off:
$$\mathbf E_v\tau_x=2(m+1)-1=2m+1 .$$

The same argument says more. In one round trip each directed edge is used **once on average**. So on the way from $v$ to $x$ every edge behind is walked twice on average, once out and once back, and the crossing itself adds 1. That is what the $2m$ counts, edge by edge.

**Along a path** the times add up, since a walker in a tree must pass every vertex between. In a binary tree of depth $k$ a leaf reaches the root in $2^{k+2}-(3k+4)$ steps, but from the root a given leaf takes $(k-1)2^{k+2}-(k-4)$: for $k=3$, 19 against 65.`,
      caption: String.raw`**One crossing:** tap a section of the tree, or use the buttons. Start with 1 walk: some sections behind are used many times, others never. With 10,000 walks every number comes close to 2. Turn round, and the other side counts. The chart shows how lopsided the times are. **Every crossing:** each section gives two points, one a direction, and all lie on the line $2m+1$. Now add a section that closes a loop. The sections on the loop leave the line, some above and some below; those that are still bridges stay on it, with the new section counted. **A long journey:** the U-Bahn network of Vienna has loops, but its outer arms consist of bridges. Move the slider: towards the centre the sections cost 1, 3, 5, … steps, together $k^2$ for $k$ sections. On the way out nearly the whole network is behind, and each section costs about 200. The two bars of a section are the rule and always add up to 210; the dots are walks, and on the way out their errors are wide.`,
      scope: String.raw`**The convention.** Counted without the crossed edge the rule is $2m+1$; counted with it, it reads $2m-1$, as in the book of Levin and Peres. A walker with nothing behind needs exactly 1 step.

**Where it fails.** On an edge that lies on a loop, “behind” has no meaning, since the walker can also go round. The two directions then add up to less than $2|E|$: to $2|E|R$, where $R<1$ is the effective resistance between the two ends with a unit resistor on every edge (8.4). One direction can still take *longer* than before the loop was closed.

**With conductances.** If the walker prefers edges in proportion to conductances $c$ and there are no loops from a vertex to itself, then
$$\mathbf E_v\tau_x=\frac{2C}{c(vx)}+1 ,$$
where $C$ is the sum of the conductances behind. Only unit conductances are drawn here.

**A mean, not a typical value.** The first step already crosses with probability 1 over the number of neighbours of $v$. The gold bars in the first view and the dots with error bars are simulations with fixed seeds, and the errors given in words are standard errors; the green values come from linear equations and from the exact law. A simulation illustrates the rule. The argument above proves it.

**Vienna.** 99 stations and 105 sections of the lines U1, U2, U3, U4 and U6; 66 of the sections are bridges. Real passengers do not walk at random: this is only a real network to test the rule on. Datenquelle: Wiener Linien / Stadt Wien – data.wien.gv.at, licence CC BY 4.0, snapshot of 23 December 2026. We changed the data: stations with the same name are merged, one direction of each line is used, and Lina-Loos-Platz, which has no position in the source, is placed midway between its neighbours.`,
      viz: treeViz,
    },
    {
      num: '8.10', kind: 'Theorem', name: 'Matthews’ bound on the cover time',
      deps: ['stoch-8.4', 'stoch-2.3'], see: ['algo-12.6', 'algo-1.14', 'stoch-3.5'], tags: ['cover time', 'hitting time', 'harmonic numbers', 'torus'], credit: 'Matthews, 1988; limit law on the square torus: conjectured by Aldous, 1989, proved by Dembo, Peres, Rosen & Zeitouni (published 2004)',
      refs: ['LPW §11.2', 'LPW 2nd ed., Theorem 11.2, Proposition 11.4 and Examples 11.1 and 11.3, pp. 150–151; Figure 11.1, p. 154; notes, p. 159', 'Aldous & Fill, Theorem 2.26, p. 46; p. 14; Open Problem 6.35', 'Lyons & Peres, Theorem 2.22, p. 49', 'Dembo, Peres, Rosen & Zeitouni, arXiv:math/0107191, Theorem 1.1', 'Nunes, Iacobelli & Figueiredo 2022, arXiv:2206.12378, p. 4', 'Matthews 1988; Aldous 1989 (not read; known from the texts above)'],
      links: { 'Levin and Peres': LPW, 'Aldous and Fill': AF, 'Lyons and Peres': LP, 'the torus': 'https://arxiv.org/pdf/math/0107191', 'preprint with the average': NIF },
      statement: String.raw`The **cover time** is the number of steps until a Markov chain has visited every state. Let $t_{\rm cov}$ be its mean from the **worst** starting state, and let $t_{\rm hit}$ be the **largest** mean hitting time $\mathbf E_a\tau_b$ over all pairs of states. Write
$$H_k=1+\frac12+\frac13+\dots+\frac1k .$$
For every irreducible chain on $n$ states, $1<n<\infty$,
$$t_{\rm cov}\le t_{\rm hit}\,H_{n-1}.$$

From below: take any set $A$ of at least two states, and let $t^A$ be the **smallest** $\mathbf E_a\tau_b$ with $a\neq b$ in $A$. Then
$$t_{\rm cov}\ge t^A\,H_{|A|-1}.$$
Use the set that gives most. Neither bound needs reversibility.`,
      idea: String.raw`Start at $x$ and write the other $n-1$ states as a list in **random order**, drawn independently of the walk. Let $T_k$ be the time by which the first $k$ on the list have all been seen. Then $T_{n-1}$ is the cover time, and we add up the extra times $T_k-T_{k-1}$.

There is extra time at place $k$ only if the $k$-th state is seen **last** among the first $k$. The list was shuffled, so each of the $k$ is equally likely to be last: the chance is exactly $1/k$, whatever the chain.

If it happens, the walk stands at time $T_{k-1}$ on some state (another one of the list, or $x$ if $k=1$) and must still reach the $k$-th. That takes at most $t_{\rm hit}$ on average. Hence
$$\mathbf E(T_k-T_{k-1})\le\frac{t_{\rm hit}}{k}.$$
Sum over $k$. For the lower bound start in $A$, put only the other states of $A$ on the list and replace “at most $t_{\rm hit}$” by “at least $t^A$”.

**When is it sharp?** If all hitting times are equal, the two bounds meet. In the complete graph every one is $n-1$, so $t_{\rm cov}=(n-1)H_{n-1}$. That is the coupon collector. On a ring, the next new vertex is always close by. The mean is $n(n-1)/2$, the largest hitting time $\lfloor n^2/4\rfloor$, and the bound is too large by a factor that grows like $\log n$.`,
      caption: String.raw`**Eight graphs:** the numbers in the circles say when one walk first came to each vertex. Tap a vertex, or press the button, to start elsewhere: on the path a start inside is worse than one at the end, 61 steps against 49. On the right the blue dot is exact and must lie inside its orange range. “All joined” has no range at all. Now switch to the *average* hitting time: five of the eight red marks fall below the truth. Where all are joined the mark hits it exactly. **Why the bound holds:** press “new walk” a few times and watch which places on the list bring extra time. The drawing shows the same walk, with the start in gold. The blue bars in the last chart are exact and never rise above the upper orange line; where all are joined they reach it at every $k$. **A large screen:** let it run. Most cells are seen early; a few late islands take up the rest of the walk. The small dots in the colour of the text are our means, with errors smaller than the dots. They come down slowly towards the green limit. A single walk (gold) can lie above the purple bound, because the bound is about the mean.`,
      scope: String.raw`**Largest, not average.** With the average hitting time in place of the largest the upper bound is false, as the eight graphs show: 61 steps against 54.45 on the path, 131.3 against 100.9 for five joined vertices with a tail. (Average here: over all ordered pairs of different vertices.) A preprint of 2022, linked below, states the bound with the mean hitting time. Often one sees $H_n$ instead of $H_{n-1}$; that is true but weaker.

**The complete graph** here has no edge from a vertex to itself. With such loops, as in the example of Levin and Peres, the mean becomes $nH_{n-1}$.

**Not always good.** For five joined vertices with a tail, the plain remark $t_{\rm cov}\ge t_{\rm hit}$ (129) beats Matthews’ lower bound (33) by far, and the truth is 131.3. For the one-way ring everything takes 7 steps, and the upper bound says 18.15.

**Exact values** were computed from linear equations over all pairs (set already seen, present place). That works up to a dozen or so vertices, since the number of sets doubles with each one. Aldous and Fill pose as an open problem whether $t_{\rm cov}$ can be computed in polynomial time without randomness; Ding, Lee and Peres (2012, as reported by Levin and Peres) estimate it up to a constant factor.

**The limit law** is about an $n\times n$ square with opposite sides joined: the cover time divided by $(n\ln n)^2$ tends to $4/\pi$ in probability. The upper half follows from bounds of the Matthews kind; the lower half was the hard part. It must not be used for an open square with edges. Convergence is slow: our mean is still 13% above the limit formula at $n=20$ and 9% at $n=40$ (standard errors below 1%). At $n=320$, 2,000 walks give 2.5% with a standard error of 0.3%. The run printed by Levin and Peres for $n=75$ took 145,404 steps; the formula gives 133,504. For a screen of $512\times512$ it gives 12,989,307. The purple curve is computed exactly for each $n$. These finite sizes prove nothing about the limit.`,
      viz: coverViz,
    },
    {
      num: '8.11', kind: 'Algorithm', name: 'Wilson’s algorithm for uniform spanning trees',
      deps: ['stoch-2.8', 'circ-2.12'], see: ['stoch-8.10', 'stoch-4.14', 'algo-10.12'], tags: ['spanning trees', 'loop-erased random walk', 'sampling', 'effective resistance'], credit: 'Wilson, 1996; first-arrival method: Aldous and Broder; tree sums in wire networks: Kirchhoff, 1847',
      refs: ['LPW §11.4 (syllabus guide; the algorithm is not found there)', 'Lyons & Peres, Theorem 4.1, pp. 98–101', 'Aldous & Fill, Corollaries 9.12–9.13 and Proposition 9.14, pp. 319–320; p. 333', 'arXiv:2006.13679, Appendix A.2, Proposition 9 and Lemma 10', 'Nunes, Iacobelli & Figueiredo 2022, arXiv:2206.12378, Lemma 8', 'Kirchhoff 1847, Annalen der Physik und Chemie 72, pp. 497–498 (statement only)', 'Wilson 1996; Aldous 1990; Broder 1989 (not read; known from the texts above)'],
      links: { 'Lyons and Peres': LP, 'Aldous and Fill': AF, 'running time': 'https://arxiv.org/pdf/2006.13679', 'running time, another form': NIF, 'Vienna open data': WIEN, 'terms of use': TERMS, 'licence CC BY 4.0': CC },
      statement: String.raw`Let $G$ be a finite connected graph without loops at a vertex. A **spanning tree** is a set of edges that joins all vertices and contains no closed path.

(a) Choose a root. It is the first tree.
(b) From any vertex not yet in the tree, walk at random until the tree is hit. Whenever the walk comes back to a vertex of its present path, **erase the loop** just closed.
(c) Add the path that is left. Repeat until all vertices are in.

**Theorem.** The result is each spanning tree with the same probability, whatever the root and the order of the starting points.

If the walk follows conductances $c(e)$, a tree $T$ comes up with probability proportional to $\prod_{e\in T}c(e)$. Then
$$P(e\in T)=c(e)\,R(e),$$
where $R(e)$ is the effective resistance between the ends of $e$.`,
      idea: String.raw`**Piles of arrows.** Put on every vertex except the root an endless pile of arrows, each pointing to a random neighbour. The top arrows form a picture. If it contains a closed circle of arrows, throw that circle away; new arrows appear beneath. When no circle is left, the top arrows lead every vertex to the root: a spanning tree.

Wilson’s walk does just this. It follows top arrows, and erasing a loop is throwing a circle away. The key point: **in whatever order** one removes circles, the same circles go in the end and the same tree remains. So the order of starting points cannot matter.

Now take any tree $T$ and any collection of circles thrown away before it. Their probability is a product: one factor for the arrows thrown away, one for the arrows of $T$. So the tree is independent of the circles, and its probability is proportional to the product of its arrows, $\prod c(e)/c(v)$ with one $c(v)$ for every vertex except the root. The $c(v)$ are the same for all trees. What remains is $\prod_{e\in T}c(e)$.

**The chance of an edge** follows from counting. By Kirchhoff’s tree formula (circ-2.12) the resistance between the ends of $e$ is a ratio: weight of the forests of two trees that separate these ends, over the weight of all spanning trees. Adding $e$ turns each such forest into a tree through $e$, and multiplies the weight by $c(e)$. Every tree has $n-1$ edges, so
$$\sum_e c(e)R(e)=n-1 .$$
An edge with $c(e)R(e)=1$ is in every tree: it is a bridge.`,
      caption: String.raw`**Grow a tree:** every vertex has a pile of arrows that say where to go next. Press “one step” or “run”. The gold path loses a loop whenever it meets itself; when it hits the tree it turns green. Erasing a loop throws away the arrows used on it. The purple square on a vertex and its number count them; where many vertices leave no room for numbers, a stronger colour means more. Both sides use the same piles of arrows but begin at different vertices. Halfway they look quite different. At the end the trees agree, and so does the number of arrows thrown away at each vertex. Then give each side its own piles. **All trees, counted:** every spanning tree of a small graph is drawn. Compare four ways of drawing one. “Edges in random order” looks fair, and with 5,000 draws the test often misses that it is not. Take 20,000 and new random numbers a few times: now it is caught most of the time, not always. On the square with a diagonal the flaw shows sooner. The red lines are exact. **The chance of an edge:** the sections in the colour of the text are bridges, certain to be in every tree. Raise the conductance of the chosen section: it moves up along the green line. Lower it, and trees avoid it. The sum of all chances stays 98.`,
      scope: String.raw`**Loops are erased in the order in which they appear**, also the shortest kind, a step along an edge and straight back. Erasing the longest loop first is another method, and the theorem does not cover it.

**A test cannot prove fairness.** The $\chi^2$ test compares the counts with equal shares. A small p speaks against equal chances; a large one only fails to find a difference. Uniformity rests on the proof. The four methods: Wilson’s; Aldous and Broder’s, which walks until all vertices are seen and keeps the edge of each first arrival (also exactly uniform for unit conductances); adding edges in random order while skipping those that close a circle; and growing from one vertex by a random edge that leads out. The last two are **not** uniform here. With all four vertices joined, the random order gives each of the 4 stars chance $1/15$ and each of the 12 paths $11/180$, instead of $1/16$. These laws are computed exactly, not simulated.

**How long it takes.** For a fixed root $r$ the mean number of steps is
$$\sum_v c(v)\,R(v,r),$$
where $c(v)$ is the sum of the conductances at $v$, for unit edges the number of neighbours. It depends on the root, though the law of the tree does not: on the square with a diagonal it is 4 from an end of the diagonal. Texts say “mean hitting time” with different weights, so look for the definition. The first-arrival method takes one cover time (8.10), never less on average than the farthest hitting time from its start.

**Kirchhoff** wrote in 1847 about currents in wires. In the pages read for this lesson, sums over the wires left *out* of a tree appear as denominators; counting trees by a determinant is a later form.

**Vienna.** 99 stations, 105 sections, each taken as one unit resistor; 66 are bridges, so only 39 are ever uncertain, and with unit conductances there are 298,360 spanning trees. This says nothing about the real power supply or traffic. Datenquelle: Wiener Linien / Stadt Wien – data.wien.gv.at, licence CC BY 4.0, snapshot of 23 December 2026, changed as described in 8.9. The green band is $\pm2$ standard errors for each section on its own; sections of one tree are not independent. A few of the 39 points outside it are to be expected.`,
      viz: wilsonViz,
    },
  ],
};
