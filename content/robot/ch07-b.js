// Robotics, chapter 7, part b: 7.6 to 7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js, benchmark map in ch07b.data.shared.js.
import { fieldViz, navigationViz, obstacleViz, searchViz, visibleViz } from './ch07b.viz.js';

const MR = 'https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf', LAVALLE = 'https://lavalle.pl/planning/book.pdf', MEMO = 'https://archive.org/download/DTIC_ADA093934/DTIC_ADA093934.pdf';

export default {
  collection: 'robot', chapter: 7,
  items: [
    {
      num: '7.6', kind: 'Definition', name: 'Configuration-space obstacles',
      deps: ['robot-1.3'], see: ['cg-3.8'], tags: ['configuration space', 'collision', 'torus'],
      credit: 'the name and the general method: T. Lozano-Pérez, 1980 (the memo itself names S. Udupa, 1977, and earlier work)',
      refs: ['Lynch–Park §10.2', 'Lozano-Pérez 1980, Spatial Planning: A Configuration Space Approach, MIT AI Memo 605'],
      links: { 'Modern Robotics, §10.2': MR, 'AI Memo 605': MEMO },
      statement: String.raw`A configuration $q$ fixes the place of every point of the robot. Let $A(q)$ be the space the robot fills at $q$, and $B$ an obstacle, both closed sets. The **configuration-space obstacle** is the set of forbidden configurations,
$$CB=\{\,q : A(q)\cap B\neq\varnothing\,\}.$$
What is left is the free space. The robot becomes a **point**, and planning a motion means joining two points by a curve that stays free. For an arm with two joints that turn freely, the configurations $(\theta_1,\theta_2)$ form a torus. A round post of radius $r$, at distance $R$ and direction $\varphi$ from the base, is met by a thin first link of length $l_1$ exactly when
$$|\theta_1-\varphi|\le\alpha,$$
whatever $\theta_2$ is. If $R>r$ and $l_1^2\ge R^2-r^2$, then $\alpha=\arcsin(r/R)$.`,
      idea: String.raw`Link 1 does not care about the elbow, so what it forbids is an upright strip: a ring round the tube of the torus. For link 2, hold $\theta_1$ still. The elbow then stands at a known place $E$, at distance $d$ from the post, and the same formula holds with $E$ as the pivot and $d$ for $R$. So each $\theta_1$ forbids one interval of $\theta_2$, with ends known exactly. Side by side, these intervals make the slanted band.
If the link is too short to reach the line that touches the post, its tip decides, and the cosine rule gives
$$\cos\alpha=\frac{l^2+R^2-r^2}{2\,l\,R}.$$
Beyond $R=l+r$ nothing is forbidden. A post of no thickness would leave only curves.
**Cutting:** one closed ring round the tube does not part a torus, because one can go round the other way. Two such rings do part it. If a joint has stops, the way round is gone, and a single strip is enough.`,
      caption: String.raw`**The arm and its map:** drag the hand, or move the two angles. The gold point enters a shaded region exactly when a link touches a post. Move post A outwards. Beyond 1.5 m link 1 no longer reaches it, and the upright strip is gone; only the slanted band of link 2 is left. Its shape in the map is never a disc. **Cut the torus:** two thin posts near the base part the free space in two. The second picture tests only the middles of cells. With 24 cells along each angle it finds one piece: at the short cross-marks it steps from one free middle to the next, straight through a post. With 48 cells it is right, and with 96 it is wrong again. Then take one post, and switch the stops on and off. Make the posts thicker: the error goes away.`,
      scope: String.raw`The links are thin lines of 1.3 m and 1.0 m that may cross each other; real links of half-width $w$ act like posts of radius $r+w$. The joints turn freely unless the stops at ±150° are switched on. Touching counts as collision.
**What is exact.** At each $\theta_1$ the ends of the forbidden intervals come from the formula. To count pieces, the page looks at 1,080 values of $\theta_1$, at the middle of every strip and at the middles of the cells, and counts every piece it meets, however small. Looking at 12,000 values gives the same numbers for every setting offered. With two posts and the stops on, a tiny fourth piece in one corner shrinks as the posts grow and is gone at 0.15 m. In the cell picture only cell middles are tested, at $-180^\circ+(k+\frac12)\,360^\circ/N$ (with stops, 300° in place of 360° and $-150^\circ$ in place of $-180^\circ$). Other sampling points give other wrong answers: with samples on the cell edges, 48 cells find one piece and 96 find two. So a finer grid is not always a better one, and two free neighbours do not make the step between them free. Steps are checked in between at least every quarter degree. Lines on the map are drawn at least about two pixels wide, so a thin post looks thicker than it is.
**In general.** For arms, Lynch and Park say, these sets are rarely written down exactly. For a polygon that only slides, the set is the obstacle minus the robot (cg-3.8), with the robot mirrored. That does not hold for an arm.
The formulas for the two links were worked out for this page and checked against a direct distance test.`,
      viz: obstacleViz,
    },
    {
      num: '7.7', kind: 'Algorithm', name: 'Grid search with A*',
      deps: ['robot-7.6', 'algo-9.12'], see: ['algo-9.9'], tags: ['graph search', 'heuristics', 'grids'],
      credit: 'P. E. Hart, N. J. Nilsson & B. Raphael, 1968; correction 1972',
      refs: ['Lynch–Park §10.4', 'Hart, Nilsson & Raphael 1968, IEEE Trans. SSC 4, 100', 'Hart, Nilsson & Raphael 1972, SIGART Newsletter 37, 28', 'Dechter & Pearl 1985, J. ACM 32, 505 (abstract and parts read)', 'Stern et al. 2019, Multi-Agent Pathfinding: Definitions, Variants, and Benchmarks, SoCS, 151 (cited at the request of the data page; not read)'],
      links: { 'the 1968 paper': 'https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf', 'the 1972 correction': 'https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/correctionastar.htm', 'Dechter & Pearl': 'https://ics.uci.edu/~dechter/publications/r0.pdf', 'Modern Robotics, §10.4': MR, 'benchmark maps (ODC-By 1.0)': 'https://movingai.com/benchmarks/mapf.html', 'licence of the maps': 'https://opendatacommons.org/licenses/by/1-0/' },
      statement: String.raw`Cut the configuration space into cells and join neighbouring free cells, each step with a cost of at least some fixed $\delta>0$. **A\*** always expands the open cell with the least
$$f=g+h,$$
where $g$ is the cost of the best way found so far and $h$ a guess of the cost still to come. It stops when the goal itself is chosen.
- If $h$ is **never too large**, and closed cells may be opened again, the path is a cheapest path **on this grid**.
- If $h$ is also **consistent**, $h(u)\le c(u,v)+h(v)$ for every step and $h=0$ at the goal, then no closed cell ever needs to be opened again.

Nothing is promised about the space between the cells.`,
      idea: String.raw`Suppose a cheapest path of cost $C$ exists. Until the search is over, some cell of that path waits in the queue with its true $g$. Its $f$ is at most $C$, because $h$ is not too large. A worse arrival at the goal has $f>C$, so it cannot be chosen first.
Opening again matters. In the small network, the guess at $a$ is honest but much lower than the guess at $b$. So $a$ is closed too early, at cost 3. The way over $b$ costs only 2, and it is refused. A consistent guess never falls by more than a step costs, so $f$ never goes down along a path, and this cannot happen.
A narrow gap is a different matter. A cell counts as free if its middle is free. If no middle lies in the gap, the search never hears of it. When a gap is at least as wide as a cell, some middle must lie in it. When it is narrower, luck decides.`,
      caption: String.raw`**Search the rooms:** compare the five guesses. The octile distance is the exact way left on an empty floor. The Manhattan distance forgets the diagonal steps, so it can be too large: few cells, and here a longer path. Drag s and t, or step through the problems. **Fool the search:** the table grows line by line as places are opened. The guess is never too large, yet the path costs 7, not 6. Let closed nodes be opened again, or set the guess at a to 4. **Lose the narrow way:** an arm must pass a post, and the elbow stop leaves a gap of about 6°. With 24 cells per turn the search goes the long way round. Raise the number: some coarse grids find the gap, a finer one of 56 misses it. Last, let the guess forget that the shoulder goes round.`,
      scope: String.raw`**Rooms.** The map "room-32-32-4" and its problems are artificial. They come from the benchmarks of Nathan Sturtevant's Moving AI Lab, shipped here under the Open Data Commons Attribution License 1.0 (both linked below). It has 682 free cells. A diagonal step costs $\sqrt2$ and may not pass a blocked corner. Other rules give other lengths. Twelve problems are offered, picked so that the guesses differ. Over 360 problems from three scenario files, our search found every published length. It expanded on average 350 cells with no guess, 131 with the straight line, 116 with the octile distance and 72 with the Manhattan distance; about one Manhattan path in 15 was too long, by up to 5.7%. The lengths are fixed, but the counts depend on which of several cells with equal $f$ comes first: here the one with larger $g$. In a second program of ours, where rounding errors decide some of the ties, the last two averages were 117 and 74.
**"A\* expands the fewest cells"** needs care. Hart, Nilsson and Raphael noted in 1972, crediting Ron Colman, that their proof had not used consistency. Dechter and Pearl showed in 1985 that among all methods with the same promise A\* is not the best if $h$ is only never too large, and that then no method is. With a consistent $h$ it is, apart from ties.
**Grids.** The shortest path on a grid is not the shortest in the plane (7.8). The number of cells grows as $k^n$: with 100 per joint, a million for three joints and 100 million million for seven.
The search starts and ends at the middles of the cells that hold start and goal. The arm is the one of 7.6 with one post of radius 0.2 m, 1.7 m from the base. Its shoulder turns freely. Along each step the arm is tested at least every degree. In the chart, "joint travel" adds the cell steps, a diagonal one counting $\sqrt2$.`,
      viz: searchViz,
    },
    {
      num: '7.8', kind: 'Method', name: 'Visibility graphs and shortest paths among polygons',
      deps: ['robot-7.6', 'algo-9.8'], see: ['cg-3.9', 'cg-3.8'], tags: ['shortest path', 'visibility graph', 'polyhedra'],
      credit: 'nodes near the corners of obstacles: N. J. Nilsson, 1969 (the robot Shakey); T. Lozano-Pérez & M. A. Wesley, 1979',
      refs: ['Lynch–Park §10.3', 'LaValle 2006, Planning Algorithms, §6.2.4 and §7.7', 'Nilsson 1969, A Mobile Automaton', 'Canny 1988, Some Algebraic and Geometric Computations in PSPACE (introduction)', 'Lozano-Pérez & Wesley 1979, Commun. ACM 22 (not read; known from LaValle)', 'Canny & Reif 1987 (not read; known from Canny 1988 and LaValle)'],
      links: { 'LaValle, Planning Algorithms': LAVALLE, 'Nilsson 1969': 'https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/mobileautomaton.pdf', 'Canny 1988': 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/1988/CSD-88-439.pdf', 'Modern Robotics': MR },
      statement: String.raw`A point robot moves in the plane among polygons. It may **touch** them but not enter. Take as nodes the start, the goal and all corners. Join two nodes if the straight segment between them enters no polygon. If any path exists, a shortest one runs along these segments and bends only at corners. So Dijkstra's algorithm or A\* on this **visibility graph** finds the exact shortest length.
Both conditions count.
- If touching is forbidden, there may be no shortest path at all: one can always shave a little more off.
- In **space**, among solid boxes, shortest paths bend at points inside the edges, and joining the corners is not enough.`,
      idea: String.raw`Think of a thread pulled tight. Where it bends in the open, or halfway along a wall, a small short cut makes it shorter. Only a corner that sticks out can hold a bend. Between bends the thread is straight, so it is a line of sight.
A grid with exact steps does not lead to the same length. It knows only a few directions, and a line between two of them has to zigzag. With 8 directions the zigzag costs up to
$$\frac{1}{\cos 22.5^\circ}-1=8.2\,\%$$
in open ground, and **smaller cells do not help**, because every step still points the same way.
Over a box the thread also pulls tight. Fold the front, the top and the back out flat and it becomes one straight line. That line crosses the edges wherever it likes, as a rule not at a corner. In the plane there are finitely many candidate bends. In space each edge offers infinitely many.`,
      caption: String.raw`**Hug the corners:** move the blocks, s and t. The green path always bends at corners. Compare a grid of 8 directions at spacing 0.5, 0.25 and 0.1: for the blocks as first placed the excess settles at 5.5% and does not go to zero. More directions help, finer cells hardly. Drag the lowest left block over s to see that no path is left. **Why space is different:** move the two crossings to shorten your thread, then pull it tight. In the flat picture it is now one straight line. The best path through box corners is much longer. Raise the box: above about 2.3 m the way round a side wins.`,
      scope: String.raw`**Not a safe path for a robot.** It has no clearance at all. In practice one first grows the obstacles by the size of the robot (7.6, cg-3.8). Blocks that just touch each other still let a point through.
**The grid check.** Every grid step is tested exactly against the polygons. Start and goal lie on every grid. With the blocks as first placed, a finer grid of 0.025 still gives +5.50% for 8 directions, +0.76% for 16 and +0.29% for 32. The worst values in open ground are 41.4%, 8.2%, 2.7% and 1.3% for 4, 8, 16 and 32 directions. Between blocks a coarse grid can do worse, or find nothing.
**Cost.** A turning ray builds the graph for $n$ corners in $O(n^2\log n)$ steps, and LaValle credits a method in $O(n\log n+m)$, for $m$ lines of sight, to Ghosh and Mount. That is not the limit of the problem: he also describes a wave-front method that finds shortest paths in the plane in $O(n\log n)$.
**Space.** Among polyhedra the problem is NP-hard (Canny and Reif) and lies in PSPACE (Canny); good approximations can be found in polynomial time. The box is 1 m by 4 m and stands on a floor. For every height offered, routes that leave the top over a side were also tried by a numerical search; none beat both routes shown.
**Credit.** Nilsson's 1969 text on Shakey places nodes near the corners of obstacles, on a grid of cells, and already searches with A\*. LaValle traces the method to it; the usual citation is Lozano-Pérez and Wesley.`,
      viz: visibleViz,
    },
    {
      num: '7.9', kind: 'Method', name: 'Virtual potential fields and local minima',
      deps: ['robot-7.6', 'vcalc-2.7'], tags: ['potential field', 'local minimum', 'saddle'],
      credit: 'O. Khatib, 1986 (dated there to 1978–1980; first version with J.-F. Le Maitre, 1978)',
      refs: ['Lynch–Park §10.6', 'Khatib 1986, Int. J. Robotics Research 5(1), 90', 'Koren & Borenstein 1991, IEEE ICRA, 1398', 'Khatib & Le Maitre 1978; Andrews & Hogan 1983 (not read; known from the two papers above)'],
      links: { 'Khatib 1986': 'https://khatib.stanford.edu/publications/pdfs/Khatib_1986_IJRR.pdf', 'Koren & Borenstein 1991': 'https://ykoren.engin.umich.edu/wp-content/uploads/sites/122/2014/05/4-Potential-Field-Methods-and-Their-Inherent-Limitations-for-Mobile-Robot-Navigation.19853.pdf', 'Modern Robotics, §10.6': MR },
      statement: String.raw`Let the robot roll down a potential $U$ made of a pull and a push. The goal $x_d$ pulls:
$$U_{\text{att}}=\tfrac12k_p\,|x-x_d|^2.$$
An obstacle at shortest distance $\rho$ pushes, but only within its reach $\rho_0$:
$$U_{\text{rep}}=\tfrac{\eta}2\Bigl(\frac1\rho-\frac1{\rho_0}\Bigr)^{\!2}.$$
The force is $-\nabla U$, and it needs only what is near. As $\rho\to0$ the push grows without limit, so a robot that rolls downhill never touches.
But the sum can have **false minima**, where push and pull cancel and the robot stops short of the goal. In front of one solid obstacle they always cancel somewhere on the middle line. Whether that point is a **saddle** or a **minimum** decides what happens.`,
      idea: String.raw`Look sideways at the balance point. Behind one round post the centre of the post is at distance $r$ and the goal, on the far side, at the greater distance $d$. The pull bends the potential up sideways by $k_p$. The push spreads out from the centre, and at balance it bends it down by $k_pd/r$. Together:
$$U_{yy}=k_p\Bigl(1-\frac dr\Bigr)<0.$$
So the point is a saddle, like the top of a pass. Only a robot aimed exactly at it stops there.
In front of a **flat** wall the push points straight back and adds no sideways bend. Then $U_{yy}=k_p>0$, a hollow, and it collects robots from all around. No U shape is needed for a trap. A pocket only makes the way out longer.
In a gap two pushes add up. If the gap is narrow, they build a hill across an opening through which the robot would fit.`,
      caption: String.raw`**A round post:** of 41 robots only the one on the middle line stops, whatever the radius. The curve on the right shows why: a ridge. **A flat wall:** the ridge becomes a hollow, and at half-width 1 m every robot is caught. Narrow the wall until some get past. **The pocket** catches many as well, at its back wall. **The gap:** at 0.3 m the robot is refused, at 0.4 m it passes. Then strengthen the push: the open gap shuts again. Change the strength and the reach with the wall in place: the trap moves, but it stays.`,
      scope: String.raw`This robot is a point that rolls slowly, straight down the slope, without momentum. Khatib's law adds damping to a robot with mass, which may overshoot. $k_p=1$ N/m, the goal is at (3, 0), the starts are at $x=-2.5$ m. All counts and distances depend on these values and on $\eta$ (in J m²) and $\rho_0$; so do the 0.3 and 0.4 m of the gap. Each post of a gap also has its own saddle in front; at a gap of 0.20 m two of the 41 robots happen to be aimed exactly at these. A wall or a pocket counts as one body with one shortest distance; the two posts push separately. The rule for the round post is for one post, with the goal on the far side and out of its reach, and nothing else near.
**What the method was for.** Khatib wrote it for fast avoidance at the lowest level of control and said in 1986 (p. 90) that it is not meant to replace high-level functions or to solve planning problems. A trap is a fault of the method as a planner, not a refutation of that use.
Koren and Borenstein, who had used such fields on fast mobile robots, listed four problems in 1991: traps, no passage between close obstacles, oscillation near obstacles, and oscillation in narrow passages. The first two are shown here. The last two come from their analysis of a moving, delayed robot and cannot appear in this picture. They also mention parallel work by Andrews and Hogan (1983).`,
      viz: fieldViz,
    },
    {
      num: '7.10', kind: 'Theorem', name: 'Navigation functions',
      deps: ['robot-7.9'], see: ['vcalc-2.7'], tags: ['navigation function', 'critical points', 'sphere world'],
      credit: 'D. E. Koditschek & E. Rimon, 1990; E. Rimon & D. E. Koditschek, 1992',
      refs: ['Lynch–Park §10.6', 'Koditschek & Rimon 1990, Adv. Appl. Math. 11, 412', 'Rimon & Koditschek 1992, IEEE Trans. Robotics and Automation 8, 501', 'Filippidis & Kyriakopoulos 2011, CDC-ECC, 4276 (introduction and bound)'],
      links: { 'Koditschek & Rimon 1990': 'https://repository.upenn.edu/bitstreams/5f94b73c-62f5-4d92-86df-0b1871541bac/download', 'Rimon & Koditschek 1992': 'https://repository.upenn.edu/bitstreams/bf72ae28-bd59-44bc-926d-6006443e91a9/download', 'tuning the exponent': 'https://skoge.folk.ntnu.no/prost/proceedings/cdc-ecc-2011/data/papers/1743.pdf', 'Modern Robotics, §10.6': MR },
      statement: String.raw`A **sphere world** is a closed ball of radius $\rho_0$ with $M$ round holes: open balls with centres $q_j$ and radii $\rho_j$, whose closures are disjoint and lie strictly inside. Let the goal $q_d$ be an interior point of the free space, and put
$$\gamma=|q-q_d|^2,$$
$$\beta=\beta_0\,\beta_1\cdots\beta_M,$$
$$\beta_0=\rho_0^2-|q|^2,$$
$$\beta_j=|q-q_j|^2-\rho_j^2\quad(j\ge1),$$
$$\varphi=\Bigl(\frac{\gamma^k}{\gamma^k+\beta}\Bigr)^{1/k}.$$
**Theorem** (Koditschek and Rimon). There is a whole number $N$ such that for every whole $k\ge N$ the goal is the **only minimum** of $\varphi$. Here $\varphi$ is 0 at the goal and 1 on every wall, and its critical points are nondegenerate.
Saddles remain, at least one for each hole. For such $k$ the starts that roll onto one of them fill no area: from almost every start the robot arrives.`,
      idea: String.raw`**Why a large exponent helps.** The critical points of $\varphi$ are those of $\psi=k\ln\gamma-\ln\beta$, of the same type. A large $k$ gives the pull of the goal the upper hand in the open, so a critical point can only survive where $\beta$ is small, close to a hole. There the nearby wall is round, and as in 7.9 the potential falls away sideways: a saddle. This is only the outline; the full proof bounds each region in turn and is not given here.
**Why saddles must stay.** The slope points out through every wall. Then, if no critical point is degenerate, counting them in the plane gives a number fixed by the holes:
$$\begin{aligned}&\text{minima}-\text{saddles}\\&\quad+\text{maxima}=1-M.\end{aligned}$$
With one minimum there must be at least $M$ saddles. The few starts that roll exactly onto a saddle never arrive. No smooth field of this kind can do better: that is topology, not poor tuning.`,
      caption: String.raw`**Turn up the exponent:** with five holes and $k=1.5$ there are three false minima. At 2 one is left, and from 2.5 none. The number does not fall steadily: at $k=1$ there were two. The five saddles stay. With two holes the false minimum lasts until about 4.7; with one hole there is none at any $k$ shown, but your robot starts exactly in line with the saddle and stops on it. Move it a little. Move the goal and the start, and watch the sum in the last line. **The price of a large exponent:** the hill is right, but nearly flat. With five holes, the slope at the start falls from 0.018 at $k=2$ to about four billionths at $k=16$.`,
      scope: String.raw`The outer radius is 1, lengths have no unit. The theorem is about whole $k$; the steps between are our extension. A finite picture proves nothing: critical points come from Newton's method with about 800 to 1,300 starts, and more if the sum in the last line does not come out. That sum would show most misses. The first map shows $\psi$, which has the same downhill paths as $\varphi$ and is not flat.
**The number $N$ is not a threshold.** It is large enough, not the least. The 1990 and 1992 papers show that it exists and can be computed. Filippidis and Kyriakopoulos wrote in 2011 that until then such functions had been tuned by hand, and gave better bounds. For the two- and five-hole worlds here, with the goals as first placed, a part of their bound alone already asks for about 22 and 77, while the last false minimum goes at 4.72 and 2.45.
**"Only one minimum" is not "every start arrives".** For a smooth, nondegenerate field, the paper shows that each obstacle brings at least one saddle. The starts that end on saddles form a set of zero area, so a random start misses them. Near them a robot is slow.
**Only balls.** Star-shaped obstacles are handled by a smooth change of coordinates onto a sphere world; other shapes need more. In equation (10) of the 1992 paper the exponent of $|q-q_d|$ in the denominator looks like a misprint by comparison with its equation (6); the form above is that of 1990.`,
      viz: navigationViz,
    },
  ],
};
