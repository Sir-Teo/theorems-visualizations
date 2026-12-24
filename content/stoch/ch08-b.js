// Stochastic processes, chapter 8, part b: 8.5, 8.6, 8.7 and 8.8. Views in ch08b.viz.js, models in ch08b.model.shared.js, tables computed for these pages in ch08b.data.shared.js.
import { cutsViz, planeViz, spaceViz, treesViz } from './ch08b.viz.js';

const LPW = 'https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf', LP = 'https://rdlyons.pages.iu.edu/prbtree/book.pdf', DS = 'https://math.dartmouth.edu/~doyle/docs/walks/walks.pdf', NW = 'https://doi.org/10.1017/S0305004100033879', CSERTI = 'https://arxiv.org/pdf/cond-mat/9909120';

export default {
  collection: 'stoch', chapter: 8,
  items: [
    {
      num: '8.5', kind: 'Theorem', name: 'Nash-Williams inequality',
      deps: ['stoch-8.3', 'circ-2.13'], see: ['circ-3.10', 'stoch-8.6', 'stoch-8.8'], tags: ['electrical networks', 'cut-sets', 'effective resistance'], credit: 'Crispin Nash-Williams, 1959',
      refs: ['LPW §9.4', 'LPW §21.2', 'LPW §9.5 (corner to corner of a grid)', 'Lyons & Peres, Probability on Trees and Networks, §2.5 and Exercises 2.82–2.84 with their comments', 'Nash-Williams, Random walk and electric currents in networks, 1959 (abstract only; the rest known from Lyons & Peres)', 'Doyle & Snell, Random Walks and Electric Networks, preface'],
      links: { 'Markov Chains and Mixing Times': LPW, 'Probability on Trees and Networks': LP, 'Nash-Williams 1959, abstract': NW, 'Random Walks and Electric Networks': DS },
      statement: String.raw`Let $a$ and $z$ be two vertices of a finite connected network whose wires $e$ have conductances $c(e)>0$. The **effective resistance** $R(a\leftrightarrow z)$ is the voltage that drives one unit of current from $a$ to $z$. A **cut-set** is a set of wires that every path from $a$ to $z$ must use. If $\Pi_1,\dots,\Pi_K$ are cut-sets and no wire lies in two of them, then
$$R(a\leftrightarrow z)\;\ge\;\sum_{k=1}^{K}\frac1{\sum_{e\in\Pi_k}c(e)}.$$

**Infinite networks.** Let every vertex have finitely many wires. If disjoint finite cut-sets $\Pi_1,\Pi_2,\dots$ separate $a$ from infinity and
$$\sum_k\frac1{\sum_{e\in\Pi_k}c(e)}=\infty,$$
then the walk is recurrent. The converse is false: a finite sum decides nothing.`,
      idea: String.raw`Send the unit current $i$ from $a$ to $z$. By Thomson’s principle its energy $\sum_e i(e)^2/c(e)$ equals $R(a\leftrightarrow z)$. The whole unit must cross every cut, so $\sum_{e\in\Pi}|i(e)|\ge1$. The Cauchy–Schwarz inequality then gives
$$\sum_{e\in\Pi}\frac{i(e)^2}{c(e)}\;\ge\;\frac1{\sum_{e\in\Pi}c(e)}.$$
Add this over the cuts. No wire is counted twice, because the cuts are disjoint. That is the proof.

**A second view.** Let the cuts lie one behind another. Join all vertices between two neighbouring cuts into one. By Rayleigh’s law this cannot raise the resistance, and what is left is a chain of bundles, whose resistance is exactly the sum.

**When is it exact?** The voltage must drop equally along all wires of a cut, no current may cross a cut backwards, and every wire with current must lie in some cut. In general no choice of cuts does this. It works if wires may first be *split* into pieces: cut the network at each voltage that occurs at a vertex. Then all pieces of a cut have the same voltage drop, and the sum is exactly $R$. For infinite networks Nash-Williams proved a converse of this kind, with split wires.`,
      caption: String.raw`**Choose the cut-sets:** the page opens with the three L-shaped cuts used in the book of Levin and Peres. Paint a fourth cut with wires that are still grey: click them, or use the buttons. An unfinished cut leaks: a red path shows how. A wire taken from another cut breaks that cut. Then press “Cuts by distance”: six cuts reach 1.833 of 1.857. Try to do better. On the 3 × 3 grid the same recipe is exact. In the bridge the middle wire carries no current when all wires are equal, so two cuts give everything. Now move the conductance of the upper left wires away from 1 and look at the gap. **Split a wire:** the direct wire lies in every cut, so without a split only one cut fits. Move the place of the split: the curve touches $R$ at one point, where the wire has the voltage of $m$. The red line shows what goes wrong if the whole wire is used in both cuts. **Larger grids:** raise $n$. The teal bound falls behind the black curve, and the right-hand chart shows where the loss arises.`,
      scope: String.raw`**What it gives.** Only a lower bound. The upper bound in the third view is the energy of another flow, built from Pólya’s urn; its energy $2(H_n-1)$ is our own sum, with $H_n=1+\frac12+\dots+\frac1n$. The book states $\frac12\ln n\le R\le2\ln n$.

**How far off?** For the $n\times n$ grid the cuts by distance give $H_{n-1}$. At $n=100$ this is 5.177, against $R=5.941$. From our table $R$ grows by about $\frac4\pi\ln n$, so the share reached would sink slowly towards about 0.79. That is a numerical estimate, not a theorem. For the 4 × 4 grid we tried all families of cuts that lie one behind another: none gives more than $\frac{11}6\approx1.833$.

**A finite sum.** The 1–3 tree of lesson 8.8 has disjoint cut-sets whose sums all stay below a fixed number, and yet its walk is recurrent.

**Credit.** Doyle and Snell write that Nash-Williams seems to have been the first to apply Rayleigh’s method to random walks. They add that Royden had used it earlier for an equivalent problem.`,
      viz: cutsViz,
    },
    {
      num: '8.6', kind: 'Theorem', name: 'Recurrence of the planar lattice via resistance',
      deps: ['stoch-8.5', 'stoch-3.5'], see: ['circ-2.15', 'circ-2.13', 'stoch-8.7'], tags: ['random walk', 'recurrence', 'effective resistance'], credit: 'Pólya, 1921 (the theorem); Nash-Williams, 1959 (the cut-set criterion)',
      refs: ['LPW §21.2', 'Lyons & Peres, Probability on Trees and Networks, §2.5 and Exercises 2.99, 4.51, 4.52', 'Cserti, Application of the lattice Green’s function for calculating the resistance of an infinite network of resistors, arXiv:cond-mat/9909120', 'Pólya 1921 (not read for this page; known from Lyons & Peres)'],
      links: { 'Markov Chains and Mixing Times': LPW, 'Probability on Trees and Networks': LP, 'resistances of infinite lattices': CSERTI },
      statement: String.raw`Take the square lattice $\mathbb Z^2$ with a wire of 1 ohm between neighbours. Let $R_n$ be the resistance from the origin to the edge of the box $|x|,|y|\le n$, with the whole edge joined to one earth. Then
$$R_n\ge\sum_{k=0}^{n-1}\frac1{4(2k+1)}\to\infty .$$
The **escape chance**, that is the chance that the simple random walk from the origin reaches the edge before it comes back, is
$$\frac1{4R_n}\to0 .$$
So the walk returns with probability one: it is **recurrent**. The true growth is
$$R_n\sim\frac1{2\pi}\ln n .$$
The walk stays recurrent if wires are removed or if any resistances are raised.`,
      idea: String.raw`**The cuts.** Between the box of half-width $k$ and the next one there are $4(2k+1)$ wires: $2k+1$ on each of the four sides. These sets are disjoint, and each separates the origin from everything farther out. The Nash-Williams inequality (8.5) adds up their reciprocals. The sum behaves like $\frac18\ln n$ and has no limit.

**From resistance to the walk.** By 8.3 the escape chance is $1/(c(0)R_n)$, and the origin has $c(0)=4$. A walk that never returned would escape from every box, so its chance is at most $1/(4R_n)$ for every $n$. That leaves 0.

**Why this proof is strong.** Removing a wire makes every cut that held it smaller, so the bound only rises. Rayleigh’s law (circ-2.13) says the same of $R_n$ itself. Counting returns, as in 3.5, needs the exact lattice and shows nothing of the kind directly.

**Two constants.** The bound has $\frac18=0.125$ where the truth has $\frac1{2\pi}\approx0.159$. Most of the gap, about 0.029 of 0.034, comes from the wires that lie within a square ring. They belong to no cut, yet they carry current and cost energy. The rest comes from the current being uneven over a square cut: the wires near the middle of a side carry more than those near a corner.`,
      caption: String.raw`**Boxes and cuts:** make the box larger. Each orange ring of wires is one cut; blue dots shrink as the voltage falls. The blue curve is the true resistance, the orange one is what the cuts prove. Remove wires: both rise. Press “Remove other wires” for another pattern; with many gaps the origin may be shut in altogether; then $R$ is infinite and its curve stops. **How slowly:** the gold dot is an experiment with 2,000 walks. Even at $n=100$ about one walk in four gets to the edge first. On the right, ask for a smaller escape chance and read how large the box must be. For 5% it is about $10^{13}$, for 1% about $10^{67}$. **Other wires:** let the conductance grow with distance. For $s\le0$ the cut sum has no limit. For every $s>0$ it stops, and there a flow of finite energy shows that the walk really is transient.`,
      scope: String.raw`**What the pictures show.** The theorem is proved by the cuts, not by a curve. A finite chart cannot show that something grows for ever.

**Numbers.** We solved the network equations for boxes up to $n=200$, where $R_n=1.1127$ and the escape chance is 22.5%. The difference $R_n-\frac{\ln n}{2\pi}$ settles at 0.2694. This constant is read from our table and belongs to the square box. The sizes such as $10^{13}$ continue that law far beyond the table. They describe an ideal endless lattice.

**Another resistance.** Between two *points* at distance $r$ the resistance grows like $\frac1\pi\ln r$, twice as fast, since the current must spread out and gather again. To the point $(n,n)$ it is exactly
$$\frac2\pi\sum_{k=1}^{n}\frac1{2k-1}.$$

**Certain, but not soon.** The return is certain. Its mean time is infinite, because the walk has no stationary law with total mass one: every vertex would need the same weight.

**Other conductances.** In the third view a wire that joins box $k-1$ to box $k$, or lies in the edge of box $k$, has conductance $k^s$. The upper bound is the energy of the flow that spreads evenly over all directions, as in 8.7.`,
      viz: planeViz,
    },
    {
      num: '8.7', kind: 'Theorem', name: 'Transience of ℤ³ via finite-energy flows',
      deps: ['stoch-8.3', 'circ-3.10'], see: ['stoch-3.5', 'stoch-8.6', 'stoch-8.5'], tags: ['random walk', 'transience', 'flows', 'energy'], credit: 'Terry Lyons, 1983 (criterion and flow, after Royden, 1952); by Lyons & Peres the flow occurs already in Mori, 1954; Pólya, 1921 (the theorem); Watson, 1939 (first exact value)',
      refs: ['LPW §21.2', 'Lyons & Peres, Probability on Trees and Networks, §2.5, Theorem 2.11', 'Cserti, arXiv:cond-mat/9909120, Eqs (36)–(39)', 'OEIS A086231 and A086230 (Watson’s integral and the return probability)', 'T. Lyons 1983, Royden 1952, Mori 1954, Watson 1939 (not read; known from the two books and from Cserti)'],
      links: { 'Markov Chains and Mixing Times': LPW, 'Probability on Trees and Networks': LP, 'resistances of infinite lattices': CSERTI, 'expected number of visits': 'https://oeis.org/A086231', 'return probability': 'https://oeis.org/A086230' },
      statement: String.raw`A **unit flow** from a vertex $a$ to infinity gives every wire a signed current $\theta(e)$, so that one unit leaves $a$ and at every other vertex as much flows in as out. Its **energy** is
$$\mathcal E(\theta)=\sum_e r(e)\,\theta(e)^2 ,$$
where $r(e)=1/c(e)$ is the resistance of the wire.

**Criterion.** On a connected network the walk is transient if and only if some unit flow from a vertex to infinity has finite energy. Every such flow gives the upper bound
$$R(a\leftrightarrow\infty)\le\mathcal E(\theta),$$
and only the unit current flow gives equality.

**Consequence.** The simple random walk on $\mathbb Z^3$ is transient. With wires of 1 ohm, $R(0\leftrightarrow\infty)=0.252731\ldots$, and the walk returns to its start with probability $0.340537\ldots$`,
      idea: String.raw`**The flow.** Across the middle of each wire set a unit square, at right angles to it. Give the wire the share of the sky that this square covers, seen from the origin, with the sign “outwards”. Around a vertex $x\ne0$ the six squares form a cube. Almost every ray from the origin that enters the cube also leaves it, so inflow equals outflow. The cube around the origin covers the whole sky: the strength is 1.

**Its energy.** At distance $n$ a square covers a share of order $1/n^2$. There are about $n^2$ wires at that distance, so they add about
$$n^2\cdot\Bigl(\frac1{n^2}\Bigr)^2=\frac1{n^2},$$
and the sum over $n$ is finite. In the plane the share is of order $1/n$, there are about $n$ wires, and $n\cdot\frac1{n^2}=\frac1n$ gives a sum without limit.

**Why energy decides.** Cut the network off at a large box. Thomson’s principle (circ-3.10) says that the resistance to its edge is the *least* energy of a unit flow. So a flow of finite energy keeps all these resistances below one number, and by 8.3 the escape chance $1/(c(0)R)$ stays above zero. Conversely, if the resistances stay bounded, the unit currents of growing boxes tend to a unit flow of finite energy.

**More networks for nothing.** A flow on $\mathbb Z^3$ is also a flow on any network that contains it. So extra wires cannot make the walk recurrent. This covers $\mathbb Z^d$ for every $d\ge3$.`,
      caption: String.raw`**The flow at one node:** move the node. The blue patch on the sphere is the piece of sky through which the flow enters the cube; the orange faces cover the same piece on the way out. The bars add up to zero. Set the node to $(0,0,0)$ to see the source. The thin lines are lines of sight from the origin to the corners of the faces through which the flow enters. Drag the picture to turn it. **Energy, space against plane:** raise $N$. On the right both axes are logarithmic, and the two slopes, about $-2$ and $-1$, decide everything. Now send a small share straight along the axes: the energy of this flow is infinite in space too. The walk has not changed; only the flow is a poor one. **A slab between the two:** a slab with 31 layers looks like space at first. Look far out, and its cuts behave like those of the plane.`,
      scope: String.raw`**Upper bound only.** The radial flow is not the electric current. Its energy is about 0.2541, extended from our sums up to $N=80$, against the exact 0.252731. In the plane the infinite energy of this *one* flow proves nothing. Recurrence there needs *every* flow to fail, and 8.6 supplies that.

**Fair comparison.** To compare with the resistance to the edge of a box, wires lying in the edge are left out: both their ends are earthed. The purple dots are our solutions of the network equations up to $n=30$.

**The exact value.** The expected number of visits to the origin, the start included, is
$$\begin{aligned}m=\frac{\sqrt6}{32\pi^3}\,&\Gamma\bigl(\tfrac1{24}\bigr)\Gamma\bigl(\tfrac5{24}\bigr)\\&\times\Gamma\bigl(\tfrac7{24}\bigr)\Gamma\bigl(\tfrac{11}{24}\bigr)\end{aligned}$$
that is $1.516386\ldots$ Then $R=m/6$ and the return probability is $1-1/m$. We quote this formula; it is not derived here.

**Three different resistances.** From a vertex to infinity: 0.2527 ohm. Between two vertices far apart: twice that, 0.5055 ohm. Between neighbours: $\frac13$ ohm.

**Cuts in space.** The boxes give $R\ge\sum\frac1{6(2k+1)^2}=\frac{\pi^2}{48}\approx0.2056$. This is true, but it does not show transience. In the slab view all curves are such lower bounds, not the resistance itself.`,
      viz: spaceViz,
    },
    {
      num: '8.8', kind: 'Theorem', name: 'Random walks on trees: recurrence and transience',
      deps: ['stoch-8.5'], see: ['stoch-8.7', 'stoch-3.6', 'stoch-8.3'], tags: ['trees', 'recurrence', 'branching number'], credit: 'Russell Lyons, 1990 (branching number and biased walks)',
      refs: ['LPW §21.2', 'LPW §9.4, Example 9.8', 'Lyons & Peres, Probability on Trees and Networks, Examples 1.2 and 1.4, Theorem 3.5, Exercises 2.83–2.84 and 3.4–3.5', 'R. Lyons 1990, Random walks and percolation on trees (not read; known from the book of Lyons & Peres)'],
      links: { 'Markov Chains and Mixing Times': LPW, 'Probability on Trees and Networks': LP },
      statement: String.raw`Let $T$ be an infinite tree in which every vertex has finitely many neighbours, with wires of 1 ohm and root $o$. Let $T_n$ be the set of vertices at distance $n$ from $o$.

(a) **Trees built by levels.** If all vertices of a level have the same number of children, then
$$R(o\leftrightarrow T_M)=\sum_{n=1}^{M}\frac1{|T_n|},$$
and the simple random walk is transient if and only if $\sum_n1/|T_n|<\infty$.

(b) **Any tree.** If $\sum_n1/|T_n|=\infty$, the walk is recurrent. The converse is false. The **1–3 tree** has $|T_n|=2^n$, and its walk is recurrent.

(c) **A pull towards the root.** Let a step to the parent have weight $\lambda>0$, against 1 for each child. There is a value $\operatorname{br}T$ with $1\le\operatorname{br}T\le\infty$, the **branching number**, such that this walk is transient for $\lambda<\operatorname{br}T$ and recurrent for $\lambda>\operatorname{br}T$.`,
      idea: String.raw`**(a)** In such a tree all vertices of a level have the same voltage. Join them: nothing changes, and level $n$ becomes $|T_n|$ equal wires side by side. Bundles in a row add up. For the first statement of (b), the levels are disjoint cut-sets, so 8.5 applies.

**The 1–3 tree.** The root has two children. In each later level the left half of the vertices have one child each, the right half three. The level doubles each time. Yet a vertex that is not on the right edge has only finitely many forks below it. So there are only *countably* many ways to go to infinity.

The unit current, if there were one of finite energy, would never flow back towards the root, so it would share out one unit among these rays. Countably many shares add up to 1, so some single ray has a share $p>0$. Every wire on that ray then carries at least $p$, and the energy is at least $p^2+p^2+\dots=\infty$. No flow of finite energy exists, and the walk is recurrent (8.7).

**(c)** Now a wire at distance $n$ has conductance $\lambda^{-n}$. The branching number asks how large $\lambda$ can be while a flow with $0\le\theta(e)\le\lambda^{-n}$ on every such wire still gets through to infinity. If every vertex has $b$ children, $\operatorname{br}T=b$. The 1–3 tree doubles at every level and still has $\operatorname{br}T=1$. If the numbers of children grow without limit, $\operatorname{br}T$ can be infinite: with $n+1$ children at every vertex of level $n$, level $n$ has $n!$ vertices, the resistance is $\sum_{n\ge1}\lambda^n/n!=e^\lambda-1$, and the walk is transient for every $\lambda$. We do not prove (c) here.`,
      caption: String.raw`**Trees built by levels:** the tree at the start gets new branches only at levels 1, 2, 4, 8 and so on. Its levels grow like a power of $n$, not exponentially, and still $R$ stays below 1: transient. Choose 2 children: now $R$ grows for ever, very slowly. Then take the line with bushes: dead ends lower the chance to get far, but $R=M$ stays. **Fast growth, yet recurrent:** both trees have the same number of vertices at each level. Look for the best way to send a unit flow down the 1–3 tree: the energy (gold) never falls below the true resistance (blue). **A pull towards the root:** at $\lambda=1.5$ the binary tree is still transient and the 1–3 tree is not. Find the two critical values.`,
      scope: String.raw`**What a curve can show.** To level 22, with 4,194,304 vertices, the 1–3 tree has only reached $R=2.017$. The chart does not show that $R$ goes on for ever; the argument with rays does.

**Growth does not decide.** Exponential growth is not enough: the 1–3 tree. It is not needed either: with 3 children at levels 1, 2, 4, 8, … the level sizes grow only like a power of $n$ and the walk is transient. For the simple walk, $\operatorname{br}T>1$ is enough for transience, but not necessary: this second tree has $\operatorname{br}T=1$.

**At the critical value** $\lambda=\operatorname{br}T$ the theorem is silent, and both can happen. The binary tree at $\lambda=2$ and the 1–3 tree at $\lambda=1$ are recurrent; the tree in our first view, with 3 children, is transient at $\lambda=1$.

**Dead ends.** Finite bushes on a line never make the walk transient, whatever their size, because no current can flow into a dead end.

**Conventions.** Some texts put the weight on the step *away* from the root; then $\lambda$ becomes $1/\lambda$. The simulated walks move only between levels. That is exact for trees built by levels, because the level of the walk is itself a Markov chain.`,
      viz: treesViz,
    },
  ],
};
