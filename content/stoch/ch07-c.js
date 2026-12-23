// Stochastic Processes, chapter 7, part c: 7.7, 7.8 and 7.10. Views in ch07c.viz.js, models in ch07c.model.shared.js, data in ch07c.data.shared.js.
import { annealViz, countViz, couplingViz } from './ch07c.viz.js';

const LPW = 'https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf', BT = 'https://www.mit.edu/~dbertsim/papers/Optimization/Simulated%20annealing.pdf', CENSUS = 'https://www2.census.gov/geo/docs/reference/county_adjacency.txt', EARTH = 'https://www.naturalearthdata.com/about/terms-of-use/';

export default {
  collection: 'stoch', chapter: 7,
  items: [
    {
      num: '7.7', kind: 'Theorem', name: 'Fast mixing for proper colourings (Jerrum)',
      deps: ['stoch-7.3', 'stoch-5.6', 'stoch-5.3'], see: ['stoch-7.10', 'stoch-5.12', 'graph-5.2.4', 'geog-7.8'], tags: ['graph colouring', 'Glauber dynamics', 'coupling', 'mixing time'], credit: 'Jerrum, 1995; the same condition q > 2Δ, for decay of correlations in the Potts antiferromagnet: Salas & Sokal (preprint 1996)',
      refs: ['LPW §14.3', 'LPW 2nd ed., Theorem 14.10 and notes, pp. 206–214', 'Jerrum, Counting, Sampling and Integrating, ch. 4', 'Salas & Sokal, arXiv:cond-mat/9603068 (abstract)', 'Bonamy, Bousquet & Perarnau, arXiv:1811.12650 (abstract, introduction)', 'Chen, Delcourt, Moitra, Perarnau & Postle, arXiv:1810.12980 (abstract, introduction)', 'Carlson & Vigoda, arXiv:2407.04870 (abstract, introduction)', 'Feghali, Johnson & Paulusma, J. Graph Theory 83, 340–358 (not read; known from Bonamy, Bousquet & Perarnau)', 'Jerrum 1995 and Vigoda 1999/2000 (not read; known from the texts above)'],
      links: { 'textbook proof': LPW, 'Jerrum’s lecture notes': 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter4.pdf', 'Salas and Sokal': 'https://arxiv.org/pdf/cond-mat/9603068', 'frozen colourings': 'https://arxiv.org/pdf/1811.12650', 'below 11/6': 'https://arxiv.org/pdf/1810.12980', '1.809 colours per neighbour': 'https://arxiv.org/pdf/2407.04870', 'neighbouring counties': CENSUS, 'map outlines': EARTH },
      statement: String.raw`A graph has $n$ vertices, and none has more than $\Delta$ neighbours. A **proper $q$-colouring** gives neighbours different colours. **Glauber dynamics** picks a vertex uniformly at random and gives it a colour drawn uniformly from those its neighbours do not use. The uniform law on proper colourings is stationary.

If $q>2\Delta$, then for every $0<\eps<1$ and **every starting colouring**, the law of the chain is within total variation distance $\eps$ of uniform after
$$\Bigl\lceil \frac{n}{\alpha}\Bigl(\ln n+\ln\frac1\eps\Bigr)\Bigr\rceil$$
updates, where
$$\alpha=\frac{q-2\Delta}{q-\Delta}.$$
With $q$ and $\Delta$ fixed that is $O(n\log n)$, although the number of colourings usually grows exponentially with $n$.

The condition is **sufficient, not necessary**, and the number is an upper bound.`,
      idea: String.raw`Run two copies $X$ and $Y$ together. Both update the **same** vertex $v$. Each must draw its new colour uniformly from its own free colours, but we may match the two draws so that they agree as often as possible.

Suppose $d_v$ neighbours of $v$ have different colours in the two copies. The two lists of free colours then differ in at most $d_v$ entries, and the longer one has at least $q-\Delta$ entries. So the draws disagree with probability at most $d_v/(q-\Delta)$.

Let $\rho$ be the number of vertices where the copies differ. An update hits each differing vertex with probability $1/n$ and wipes out its difference. Each differing vertex is counted in $d_v$ for at most $\Delta$ neighbours. Together
$$\begin{aligned}\mathbf E\,\rho_{t+1}&\le\rho_t\Bigl(1-\frac1n+\frac{\Delta}{n(q-\Delta)}\Bigr)\\&=\rho_t\Bigl(1-\frac{\alpha}{n}\Bigr),\end{aligned}$$
given the state at time $t$.

For $q>2\Delta$ the factor is below 1. As $\rho_0\le n$,
$$P(\text{not met by }t)\le\mathbf E\,\rho_t\le n\,e^{-\alpha t/n}.$$
By the coupling bound (5.6) the distance from uniform is no larger. Set the right side to $\eps$ and solve for $t$. (The textbook controls pairs with one difference and joins them by path coupling. With this matching the same factor holds for any pair.)`,
      caption: String.raw`**One pair:** two colourings start with a difference at every vertex. Step or run, and watch the stripes go; states on which the copies agree turn pale. A gain is possible: the blue line can rise. Lower $q$ below 17 and the orange bound disappears; the runs go on. On the 5 × 5 grid with 5 colours, start from the frozen colouring: nothing ever moves. **200 pairs:** the share still apart, beside the bound. On the ring of 6 with up to 5 colours the exact distance between the two laws is drawn too: it lies lowest. In the right-hand chart, compare the time measured for each $q$ with the shaded range where the theorem is silent. **Every colouring:** each disc is a whole colouring, its sectors are the vertices, and neighbouring discs differ in one sector. Pick two in different pieces: no coupling could join them. The ring of 5 falls apart although nothing in it is frozen.`,
      scope: String.raw`**Meeting is not mixing.** The time at which these two copies meet belongs to this coupling and this start. It bounds the distance between their laws from above, and the true distance can be much smaller. The 200 runs use fixed seeds and prove nothing; the inequality above does. The number 95 in 100 is itself a little random.

**Below the condition.** With $\Delta+2$ or more colours every colouring can be reached from every other. With $\Delta+1$ there may be **frozen** colourings, where each vertex sees all other colours. In a **connected** graph with $\Delta\ge3$ the $(\Delta+1)$-colourings are the frozen ones plus at most one larger piece (Feghali, Johnson and Paulusma). Without “connected” this fails: four vertices all joined and a fifth one alone have 96 colourings with 4 colours, in 24 pieces of 4, none frozen. Bonamy, Bousquet and Perarnau show that in a connected graph with $\Delta\ge3$ and $n\ge\Delta+2$ the frozen share is at most $(6/7)^{n/(\Delta+1)}$. With fewer colours there may be no proper colouring at all: this map has none with 3.

**Where research stands.** Vigoda (1999) reached $q>\tfrac{11}{6}\Delta$ through another chain, which flips clusters; that gives $O(n\log n)$ for the clusters and, by comparison, $O(n^2)$ for the single-vertex chain shown here. For fixed $\Delta$, later work brings the single-vertex chain to $O(n\log n)$ in the same range (reported by Carlson and Vigoda). In 2018–19 two proofs went below $\tfrac{11}{6}$ by about $10^{-5}$. Carlson and Vigoda (2024, revised 2026) have $q\ge1.809\,\Delta$ for $\Delta\ge125$. That $\Delta+2$ colours are enough is a conjecture, still open.

**Salas and Sokal.** Textbooks count their work as an independent proof of fast mixing for $q>2\Delta$. The preprint itself speaks of correlations that decay exponentially, not of mixing times.

**Another chain, same name.** Some authors propose any of the $q$ colours and refuse a clash. That chain has the same stationary law but another speed.

**The map.** 48 states and the District of Columbia, 112 neighbouring pairs, taken from the county adjacency file of the US Census Bureau. It also counts neighbours at a corner or across water; five such pairs are dotted. Missouri and Tennessee have 8 neighbours. Four colours are enough: 2,188,682,477,568 ways, counted exactly. The theorem asks for 17. Outlines: Natural Earth, public domain, equal-area projection.`,
      viz: couplingViz,
    },
    {
      num: '7.8', kind: 'Algorithm', name: 'Simulated annealing',
      deps: ['stoch-7.2'], see: ['stoch-7.13', 'algo-7.16', 'stoch-5.10'], tags: ['optimisation', 'cooling schedule', 'travelling salesman', 'Metropolis rule'], credit: 'Kirkpatrick, Gelatt & Vecchi, 1983, and Černý, 1985 (the method); Geman & Geman, 1984 (an early convergence proof); Hajek, 1988 (the exact condition)',
      refs: ['Grimmett–Stirzaker §6.14', 'Bertsimas & Tsitsiklis 1993, Statistical Science 8, 10–15', 'Robert & Casella 2011, Statistical Science 26, 102', 'Hajek 1988; Kirkpatrick, Gelatt & Vecchi 1983; Černý 1985 (not read; known from Bertsimas & Tsitsiklis)'],
      links: { 'survey with the theorem': BT, 'history of the method': 'https://arxiv.org/pdf/0808.2902', 'places and outlines': EARTH },
      statement: String.raw`To minimise a cost $J$ on a finite set, propose a random neighbour $y$ of the present state $x$ and accept it with probability
$$\min\bigl(1,\;e^{-(J(y)-J(x))/T(t)}\bigr),$$
else stay. While the **temperature** $T(t)$ is high the walk climbs easily; as it falls, climbs become rare.

**Theorem (Hajek).** Let the neighbour relation be symmetric, let the chain at each fixed $T>0$ be irreducible and aperiodic, and let $T(t)$ never rise. Let $d^*$ be the smallest number such that from **every** state some path leads to a state of least cost without going more than $d^*$ above its start. Then
$$P\bigl(J(x_t)=\min J\bigr)\to1$$
from every start, if and only if $T(t)\to0$ and
$$\sum_{t}e^{-d^*/T(t)}=\infty .$$
For $T(t)=d/\ln(1+t)$ this means exactly $d\ge d^*$.`,
      idea: String.raw`A trap of depth $h$ is left only by a climb of $h$, which at temperature $T$ succeeds with chance of order $e^{-h/T}$ per try. With $T=d/\ln(1+t)$ that is
$$(1+t)^{-h/d}.$$
The sum of these chances is infinite if $h\le d$ and finite if $h>d$. In the first case a chance to leave always comes again. In the second there is a positive chance that it never comes: the walk stays in the trap for ever. The deepest trap decides, and $d^*$ is its depth. This is the reason, not a full proof: one must also show that traps are not re-entered too often.

The guarantee is slow. To cool to $T=d/10$ takes $e^{10}\approx22{,}000$ moves, to $T=d/20$ about 485 million. In practice people use **geometric** cooling, $T\to rT$ with $r<1$. Then the sum converges, so for $d^*>0$ the theorem denies certainty in the limit. But nobody runs for ever: what counts is the chance after the moves one can afford.`,
      caption: String.raw`**Cool slowly enough:** the chance is computed exactly, not simulated. Raise $d$ from 2 to 3 and the blue curve joins the falling green one. Raise hill 2: nothing changes, because $d^*$ is the largest *climb needed*, not the highest hill. Raise hill 6 and $d^*$ grows. Then try geometric cooling: the curve goes flat. **A fixed number of moves:** three schedules spend the same number of moves; the left chart shows their temperatures, the right one where each ends. Hills and start are those of the first view. Move the last temperature: too low and the walk freezes early, too high and it never settles. **A tour of capitals:** play one run (blue), then read how many of 200 runs with your settings end in the shortest tour (red). The four stored curves have fixed settings; compare. Accepting only shorter tours stops near 30%, however long it runs. The logarithmic schedule keeps climbing, but slowly.`,
      scope: String.raw`**What the theorem does not say.** Convergence is *in probability*: at a late time the chain is probably at the bottom. It does not say that it stays there for ever. It says nothing about any finite number of moves. Bertsimas and Tsitsiklis stress that the analysis cannot even show that annealing beats trying every state. $d^*$ is not the highest hill and not the depth of the lowest valley, and for a real problem it is seldom known.

**The landscape** is a path of nine places. A step left or right is proposed with chance ½; at the ends the outward step is refused. Move number $t=1,2,\dots$ uses $T=d/\ln(1+t)$. The first 300 moves are computed one by one, later ones in blocks of one temperature, 48 blocks to a factor of ten, and shorter ones where the temperature would fall by more than 1% inside a block. In our tests against steps of one move, chances above 0.01 were off by at most about 1% of their value, much smaller ones by up to about 6%. The falling schedule of the second view has 40 temperatures, each held equally long.

**The tour.** Fifteen European capitals (Natural Earth, public domain), great-circle distances on a sphere. A move reverses a stretch of the tour. The shortest tour, 10,554 km, was found exactly by dynamic programming (algo-7.16). In 20,000 descents we met 14 other tours that no single move shortens. The deepest of them needs a climb of 142.4 km. If there are no others, $d^*$ is 142.4 km here; in any case it is no less. The four curves rest on 2000 runs a point (1000 beyond 30,000 proposals), about ±2 to 3 points; your own setting on 200 runs, up to ±7.

**The end or the best?** In practice one keeps the best state seen. That is another question than where the chain ends: at a constant 50 km every run of 10,000 proposals met the shortest tour, but 94% ended in it.

**Is cooling needed?** Here a constant 50 km beats the logarithmic schedule but not the geometric one. After 10,000 proposals 94% of the runs end in the shortest tour, against 99.6% (geometric) and 67% (logarithmic); at 30,000 it is 93%, against over 99.9% and 70%. That is one small problem. As for theory, in 1993 Bertsimas and Tsitsiklis saw no convincing argument that a falling temperature beats a constant one.

**In practice.** They sum up experiments by Johnson and colleagues, with geometric cooling, as mixed. On sparse graphs to be split in two, annealing beat repeated runs of the Kernighan–Lin method; on some structured graphs it lost. In colouring graphs it matched a tailored method but took much longer. For tours it beat repeated 2-opt and 3-opt descents but lost regularly to Lin and Kernighan. Fifteen cities are a toy.`,
      viz: annealViz,
    },
    {
      num: '7.10', kind: 'Theorem', name: 'Approximate counting by Markov chain Monte Carlo',
      deps: ['stoch-7.1', 'stoch-5.3', 'stoch-7.7'], see: ['stat-9.1', 'algo-12.1'], tags: ['approximate counting', 'graph colouring', 'FPRAS', 'product of ratios'], credit: 'Jerrum, Valiant & Vazirani, 1986 (sampling and counting); Jerrum, 1995 (colourings)',
      refs: ['LPW §14.4', 'LPW 2nd ed., Theorem 14.14, p. 210', 'Jerrum, Counting, Sampling and Integrating, ch. 3 (§3.2) and ch. 4', 'Jerrum, Valiant & Vazirani 1986 (not read; known from Jerrum’s notes)'],
      links: { 'textbook theorem': LPW, 'sampling and counting': 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter3.pdf', 'colourings': 'https://webspace.maths.qmul.ac.uk/m.jerrum/ETHbook/chapter4.pdf', 'neighbouring counties': CENSUS },
      statement: String.raw`Let $G$ have $n$ vertices, edges $e_1,\dots,e_m$ and largest degree $\Delta$. Let $G_i$ keep only the first $i$ edges, and let $Z_i$ be its number of proper $q$-colourings. Then $Z_0=q^n$ and
$$Z_m=q^n\prod_{i=1}^m r_i,\qquad r_i=\frac{Z_i}{Z_{i-1}}.$$
Here $r_i$ is the chance that a uniform colouring of $G_{i-1}$ gives the two ends of $e_i$ different colours. **A sampler becomes a counter.**

If $q>2\Delta$, take any $0<\eps,\eta\le1$. Estimate each $r_i$ by the share $\hat r_i$ among
$$N=\Bigl\lceil\frac{4m}{(q-\Delta)\,\eps^2\,\eta}\Bigr\rceil$$
independent runs of Glauber dynamics on $G_{i-1}$ (new runs for each $i$), each long enough to be within $\eta/(2mN)$ of uniform. With probability at least $1-\eta$ the estimate $q^n\prod\hat r_i$ lies between $(1-\eps)Z_m$ and $(1+\eps)Z_m$. The total number of updates is polynomial in $n$, $1/\eps$ and $1/\eta$.`,
      idea: String.raw`**No ratio is small.** Take a colouring of $G_{i-1}$ in which the ends $u,w$ of $e_i$ agree. Recolour $u$: at most $\Delta-1$ colours are taken by its neighbours and one is $w$’s, so at least $q-\Delta$ ways remain. Each result comes from only one such colouring. Hence
$$r_i\ge\frac{q-\Delta}{q-\Delta+1},$$
$$\frac{1-r_i}{r_i}\le\frac1{q-\Delta}.$$
**Errors add up mildly.** For exact independent samples the product $W$ of the estimated shares has the right mean, and its relative variance is
$$\begin{aligned}&\prod_i\Bigl(1+\frac{1-r_i}{r_iN}\Bigr)-1\\&\qquad\le e^{\,m/((q-\Delta)N)}-1 .\end{aligned}$$
With the $N$ above the exponent $x$ is at most $\eps^2\eta/4<1$, and there $e^x-1\le2x$. So the relative variance is at most $\eps^2\eta/2$, and by Chebyshev’s inequality the error is beyond $\eps$ with probability at most $\eta/2$.

**Nearly uniform is enough.** There are $mN$ samples. Each can be matched with an exact one, except with probability $\eta/(2mN)$: together at most $\eta/2$ more. By 7.7 it is enough to run
$$\Bigl\lceil\frac n\alpha\Bigl(\ln n+\ln\frac{2mN}{\eta}\Bigr)\Bigr\rceil$$
updates, for every $G_{i-1}$: none has a degree above $\Delta$. One proper colouring of $G$, found greedily since $q>\Delta$, can start all runs.

Compare guessing: one random 7-colouring of the Petersen graph is proper with chance 0.098, one random 17-colouring of the map with 0.0009. Such chances shrink exponentially with the number of edges; the ratios do not.`,
      caption: String.raw`**Edge by edge:** move the last slider and the graph grows. Each blue dot is one share, estimated; green is the exact one. The purple line is the proof’s lower limit for the *exact* share; an estimate can fall below it by chance. The right-hand chart multiplies them up. Take the map: 112 shares, and a count near $10^{57}$ with 17 colours. Set the sweeps to 0: every sample is then the starting colouring. Put them back to 5. **100 repeats:** four times as many samples halve the spread. Now cut the sweeps to 1 and take 1000 samples: the hump is narrow and in the wrong place. **A chain that is stuck:** go back to 5 sweeps. With 3 colours the two finished triangles can never change. The count comes out near 36 or as 0, by the start alone; the truth is 12. More samples only tighten the wrong answer. With 4 colours and 10 sweeps the mean comes close to the exact number.`,
      scope: String.raw`**A guarantee about the method, not a certificate for one run.** With probability up to $\eta$ the answer may be off, and nothing in it says so. The numbers above are safe and large: for the Petersen graph with 7 colours, $\eps=0.05$ and $\eta=0.25$ they ask for 24,000 samples an edge, 688 updates each, about 248 million updates. The view uses far fewer. Its band and its bell curve are first-order formulas for independent exact samples, good while the error is small; the dashed curve of the typical error is exact.

**When does the view call runs too short?** With few samples the estimates are lopsided, and their mean strays easily. So all 100 repeats are pooled edge by edge, and the view speaks only when the product of the pooled shares is more than 4 standard errors off. That points to short runs; it proves nothing, and a smaller shift goes unseen.

**Two errors.** Too few samples scatter the result. Too short runs shift it, and more samples do not remove that. Every sample here is a fresh run from one fixed colouring. Successive states of one chain would not be independent.

**Without $q>2\Delta$** there is no guarantee; it does not follow that the answer is wrong. On the map with 4 colours, 5 sweeps a sample and 100 samples an edge, three runs of ours gave 1.6 to 2.2 times the exact number; exact samples would scatter by about 80%. Two triangles with 3 colours fail for a clear reason: the sampler cannot reach all colourings of a middle graph, although every *finished* picture it shows is a proper colouring.

**Exact counts** were made here. Small graphs: all ways to split the vertices into groups. The map (4 to 20 colours): vertex by vertex, keeping only what the boundary must remember. That is feasible because these graphs are small or narrow. In general no fast exact method is known.

**Other forms.** The textbook fixes the vertices one after another instead of adding edges, and its estimate approximates one over the count. Jerrum’s notes carry out the argument edge by edge for matchings, set the version for colourings as an exercise (3.5) and state the result for connected graphs and $q\ge2\Delta+1$ (Corollary 4.6). The constants and the short proof here are our own working. Jerrum, Valiant and Vazirani showed for a wide class of “self-reducible” problems that efficient approximate counting and efficient almost uniform sampling are equivalent.`,
      viz: countViz,
    },
  ],
};
