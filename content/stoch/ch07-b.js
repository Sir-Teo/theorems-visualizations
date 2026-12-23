// Stochastic processes, chapter 7, part b: 7.4, 7.5, 7.6 and 7.9. Views in ch07b.viz.js, models in ch07b.model.shared.js, exact counts and run tables in ch07b.data.shared.js.
import { exactViz, hardViz, isingViz, slowViz } from './ch07b.viz.js';

const LPW = 'https://pages.uoregon.edu/dlevin/MARKOV/mcmt2e.pdf', PW = 'https://www.stat.berkeley.edu/~aldous/206-RWG/RWGpapers/propp_wilson.pdf';

export default {
  collection: 'stoch', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Model', name: 'Ising model and Glauber dynamics',
      deps: ['stoch-7.3'], see: ['stoch-5.3', 'stoch-7.12'], tags: ['Ising model', 'Glauber dynamics', 'phase transition'], credit: 'Glauber, 1963 (the dynamics); Onsager, 1944 (energy of the square lattice); Onsager & Kaufman, announced 1948–49, and Yang, 1952 (magnetisation)',
      refs: ['LPW §3.3', 'LPW §15.1', 'Baxter, Onsager and Kaufman’s calculation of the spontaneous magnetization, arXiv:1103.3347', 'Lubetzky & Sly, Cutoff for the Ising model on the lattice, arXiv:0909.4320', 'Lubetzky & Sly, Critical Ising on the square lattice mixes in polynomial time, arXiv:1001.1613', 'Nightingale & Blöte, The dynamic exponent of the two-dimensional Ising model, arXiv:cond-mat/9601059 (abstract, tables, conclusion)', 'Glauber 1963, Onsager 1944, Kaufman 1949 and Yang 1952 (not read; known from Baxter and from Lubetzky & Sly)'],
      links: { 'Markov Chains and Mixing Times': LPW, 'history of the magnetisation formula': 'https://arxiv.org/pdf/1103.3347', 'mixing above the critical temperature': 'https://arxiv.org/pdf/0909.4320', 'mixing at the critical temperature': 'https://arxiv.org/pdf/1001.1613', 'numerical estimate of the critical exponent': 'https://arxiv.org/pdf/cond-mat/9601059' },
      statement: String.raw`Put a spin $\sigma(v)=\pm1$ on every vertex of a finite graph. The energy counts each edge **once**:
$$H(\sigma)=-\sum_{v\sim w}\sigma(v)\sigma(w).$$
At temperature $T$, with $\beta=1/T$ (units $J=k=1$), the Ising law is
$$\mu(\sigma)=\frac{e^{-\beta H(\sigma)}}{Z}.$$
**Glauber dynamics**, or the heat bath, picks a site at random and draws its spin afresh, given its neighbours. If their spins add up to $S$, the new spin is $+1$ with chance
$$\tfrac12\bigl(1+\tanh(\beta S)\bigr).$$
On any finite graph with $T>0$ this chain is irreducible, aperiodic and reversible, so its law tends to $\mu$ from every start.

On the *infinite* square lattice the mean spin has a critical point:
$$\begin{aligned}T_c&=\frac{2}{\ln(1+\sqrt2)}\approx2.269,\\ M_0&=\Bigl(1-\sinh^{-4}\tfrac2T\Bigr)^{1/8}.\end{aligned}$$
This size $M_0$ of the mean spin holds for $T<T_c$; for $T\ge T_c$ it is 0.`,
      idea: String.raw`There are $2^n$ configurations to weigh, yet one update needs only the neighbours of one site, four on the square lattice. The unknown sum $Z$ cancels, because the rule uses the law of one spin *given* the others. Drawing a coordinate from its conditional law keeps $\mu$ unchanged: this is the Gibbs sampler.

**Finite is not infinite.** Turning all spins over leaves $H$ unchanged. So on a finite torus the mean of the magnetisation $m$ is 0 at *every* temperature, and nothing jumps. We therefore plot $|m|$. Its mean is a smooth curve: on the $4\times4$ torus it is 0.844 at $T_c$, where the infinite lattice has 0.

**When is it fast?** Couple two copies that differ at one site and use the same random numbers. If every vertex has even degree at most $D$ and $\tfrac D2\tanh(2\beta)<1$, the difference dies out faster than it spreads, and
$$t_{\rm mix}(\varepsilon)\le\frac{n\,(\ln n+\ln\frac1\varepsilon)}{1-\frac D2\tanh(2\beta)}$$
single updates. On the square torus this needs $T>3.641$. That is a limit of the easy proof, not of the dynamics: Lubetzky and Sly proved that the chain in continuous time stays fast, with cutoff, all the way down to $T_c$.`,
      caption: String.raw`The view opens at picture 61 of 100, with a chosen number of sweeps between two pictures. Press play to go on, or restart and play to see the run from its beginning. One sweep is $n$ single updates. **A lattice at temperature T:** lower $T$ through 2.27 and watch one colour take over. The small dots are separate runs at 13 temperatures. Compare sides 8 and 64: the larger lattice follows the exact curve more closely, but its round shoulder near $T_c$ remains. Then hold the edges up, and start from random spins. **Test on a small torus:** the green dots are exact. The gold bars should settle on them. Now update all sites at once: the bars settle somewhere else. **Sudden cooling:** random spins are put at $T=1.5$. Restart and play: watch regions grow and count the walls that are left. Set the new temperature above 2.27: the regions stop growing at a limited size, small at $T=3$ and large close to $T_c$.`,
      scope: String.raw`**What the chain is.** It is an algorithm, or a simple model of motion. It is not the real motion of spins in a magnet.

**Units and edges.** $T_c$ holds for $J=k=1$ with each edge counted once; a sum over ordered pairs counts twice and changes $\beta$ by a factor 2. The exact small-lattice values hold for wrapped edges. A held frame picks a sign and is a different model. Below $T_c$ it is also conjectured to mix much faster.

**Runs.** Error bars from ten blocks are rough, and too small when a block is shorter than the memory of the chain. Near $T_c$ on side 64, 1,000 sweeps from “all up” are too few, and the small dots there can lie too high. A calm record proves nothing.

**How slow?** Below $T_c$, with free or wrapped edges, the time is exponential in the *side* of the square. At $T_c$ it is polynomial (proved); the exponent for the relaxation time counted in *sweeps*, about 2.17 in the side, is estimated numerically by Nightingale and Blöte from tori of side up to 15. In single updates add 2.

**Cooling.** The guide $1/\sqrt{\text{time}}$ is drawn for comparison only. In our 16 runs on side 128 at $T=1.5$ the mean excess of walls fell with local powers between −0.43 and −0.49. After 2,000 sweeps, 14 of the 16 still held regions of both signs.

**Exact values.** The formula for $M_0$ is as printed by Baxter. The energy curve is the standard closed form, checked here against a numerical derivative of Onsager’s integral and against tori of side 4, 6 and 8, whose configurations we counted by transfer matrices.`,
      viz: isingViz,
    },
    {
      num: '7.5', kind: 'Phenomenon', name: 'Slow mixing in the ordered phase',
      deps: ['stoch-7.4', 'stoch-5.10'], see: ['stoch-6.8', 'stoch-5.3'], tags: ['mean-field Ising model', 'bottleneck', 'metastability'], credit: 'Griffiths, Weng & Langer, 1966 (an early argument for exponential slowness, not a complete proof); Levin, Luczak & Peres, 2010 (the three regimes); Ding, Lubetzky & Peres, 2009 (the window around β = 1)',
      refs: ['LPW §15.2', 'Levin, Luczak & Peres, Glauber dynamics for the mean-field Ising model, arXiv:0712.0790', 'Ding, Lubetzky & Peres, The mixing time evolution of Glauber dynamics for the mean-field Ising model, arXiv:0806.1906', 'Griffiths, Weng & Langer 1966 (not read; known from Levin, Luczak & Peres)'],
      links: { 'Markov Chains and Mixing Times': LPW, 'three regimes': 'https://arxiv.org/pdf/0712.0790', 'around the critical point': 'https://arxiv.org/pdf/0806.1906' },
      statement: String.raw`In the **mean-field** Ising model each of $n$ spins feels all the others equally:
$$\mu(\sigma)\propto\exp\Bigl(\frac\beta n\sum_{i<j}\sigma_i\sigma_j\Bigr).$$
Run the heat bath on it, one randomly chosen spin at a time. Counted in **single updates**, the mixing time changes its nature at $\beta=1$:

- $\beta<1$: it is close to $\dfrac{n\ln n}{2(1-\beta)}$, with cutoff.
- $\beta=1$: it is of order $n^{3/2}$.
- $\beta>1$ fixed: it is exponential in $n$, of order $n\,e^{rn}$ with a rate $r(\beta)>0$.

For $\beta>1$ the slowness lies only in crossing between the two signs. If the chain is folded at zero, so that a step to negative magnetisation is replaced by its mirror image, it mixes again in order $n\ln n$ updates.`,
      idea: String.raw`The energy depends only on the number $k$ of plus spins, and an update changes $k$ by at most one. So $m=(2k-n)/n$ is itself a small chain, a walk on a line with $n+1$ places, and everything here is computed from it exactly.

**The hill.** Few configurations have $|m|$ near 1, very many have $m$ near 0, but energy prefers large $|m|$. For $\beta>1$ energy wins at a distance: the chance of $m$ has two peaks near $\pm\zeta$, where $\tanh(\beta\zeta)=\zeta$, and a gap between them. To change sign the chain must pass *through* the states near $m=0$, since only one spin changes at a time. Those states have a share of about $e^{-rn}$, so few steps lead out of the negative side: its bottleneck ratio $\Phi$ is exponentially small, and item 5.10 gives $t_{\rm mix}\ge1/(4\Phi)$.

**The rate** is the height of the hill per spin. With $x=\zeta$,
$$\begin{aligned}r&=\tfrac{\beta}{2}x^2-\ln2\\&\quad-\tfrac{1+x}2\ln\tfrac{1+x}2-\tfrac{1-x}2\ln\tfrac{1-x}2.\end{aligned}$$
This gives 0.0241 for $\beta=1.2$ and 0.1152 for $\beta=1.5$.

**The mean time to cross** needs no simulation. If $d_k$ is the chance of a step down from $k$, then stepping from $k$ to $k-1$ takes on average $\frac1{\pi_kd_k}\sum_{j\ge k}\pi_j$ updates; add these up from $n$ to $n/2+1$.`,
      caption: String.raw`**The hill between two signs:** start with $n=40$ and $\beta=1.2$; the run changes sides many times. Raise $n$ to 160 in steps and count again. The steep outer walls then run off the top of the chart. Now set $\beta$ to 1 or less: the hill is gone. **Time against size:** with the logarithmic axis a power law is a straight line. The orange curve ($\beta=1.2$) looks almost straight up to $n=40$; only larger $n$ shows that it bends upwards for ever. The right-hand chart measures this: a power law levels off, an exponential keeps climbing. Switch to even steps of $n$: now the exponential becomes straight. Change the unit of time and see each steepness drop by one. **Quick inside, slow across:** at $\beta=1.5$ the blue curve falls quickly to about ½ and waits there. Half of the chance is still missing on the other side. The green curve belongs to the folded chain, which has no hill to cross.`,
      scope: String.raw`**Which chain.** The chain of $m$ is a projection of the chain on all $2^n$ configurations. Its distances are measured from the start “all up”, where nothing is lost: all configurations with the same number of plus spins stay equally likely.

**Which time.** The chart shows the mean *crossing* time, computed exactly. The theorems are about the *mixing* time and give its order, not its value. For $\beta=1+\delta$ the exponential form needs $\delta^2n\to\infty$; at $\beta=1.05$ the sizes shown here are still too small for it. The bound of 5.10 is a lower bound only, and can lie far below the truth.

**Units.** In sweeps of $n$ updates the critical law is $n^{1/2}$ instead of $n^{3/2}$. The coupling is $\beta/n$ for each *unordered* pair.

**Simulated points** are means of 100 runs, made only where the exact mean is at most 5,000 updates. A run that never changes sides looks settled and is not.

**Not the square lattice.** There a wall between two regions costs energy in proportion to its length. Below $T_c$, with free or wrapped edges, the time is exponential in the *side*, that is in the square root of the number of spins. The book proves the exponential lower bound for large $\beta$. For all $T<T_c$ in two dimensions it derives this bound from a result of Chayes, Chayes and Schonmann (1987), and cites Cesi, Guadagni, Martinelli and Schonmann (1996) for sharp lower and upper bounds.`,
      viz: slowViz,
    },
    {
      num: '7.6', kind: 'Model', name: 'Hard-core model',
      deps: ['stoch-7.3'], see: ['stoch-7.12', 'stoch-5.10'], tags: ['hard-core model', 'independent sets', 'phase transition'], credit: 'Kelly (the threshold on the tree); Weitz, 2006 (counting below the tree threshold); Sly, 2010 (hardness above it); Chen, Liu & Vigoda (fast Glauber dynamics below it)',
      refs: ['LPW §3.3', 'LPW §25.4', 'Sly, Computational transition at the uniqueness threshold, arXiv:1005.5584', 'Sinclair, Srivastava, Štefankovič & Yin, Spatial mixing and the connective constant, arXiv:1410.2595', 'Blanca, Chen, Galvin, Randall & Tetali 2019, Phase coexistence for the hard-core model on ℤ², Comb. Probab. Comput. 28', 'Vera, Vigoda & Yang, Improved bounds on the phase transition for the hard-core model in 2 dimensions, arXiv:1306.0431', 'Chen, Liu & Vigoda, Optimal mixing of Glauber dynamics, arXiv:2011.02075 (abstract)', 'X. Chen, Z. Chen, Yin & Zhang, Rapid mixing at the uniqueness threshold, arXiv:2411.03413 (abstract)', 'Weitz 2006 (not read; known from Sly and from Vera, Vigoda & Yang)', 'Kelly 1985, Stochastic models of computer communication systems, and Kelly 1991, Loss networks (not read; the first known from Sly, the second from Restrepo, Shin, Tetali, Vigoda & Yang)'],
      links: { 'Markov Chains and Mixing Times': LPW, 'tree threshold and hardness': 'https://arxiv.org/pdf/1005.5584', 'lower bound for the grid': 'https://arxiv.org/pdf/1410.2595', 'upper bound for the grid': 'https://academicweb.nd.edu/~dgalvin1/pdf/journal/taxi_J.pdf', 'earlier bounds for the grid': 'https://arxiv.org/pdf/1306.0431', 'credit for the formula on the tree': 'https://arxiv.org/pdf/1105.0914', 'fast dynamics below the threshold': 'https://arxiv.org/pdf/2011.02075', 'dynamics at the threshold': 'https://arxiv.org/pdf/2411.03413' },
      statement: String.raw`Put particles on the vertices of a finite graph so that no two neighbours are both occupied. The **hard-core model** with **fugacity** $\lambda>0$ gives such a configuration $x$ the chance
$$\pi(x)=\frac{\lambda^{|x|}}{Z(\lambda)},$$
where $|x|$ is the number of particles. Glauber dynamics picks a random vertex $w$. If a neighbour of $w$ is occupied, $w$ is left empty. If not, $w$ becomes occupied with chance $\lambda/(1+\lambda)$ and empty otherwise. This chain converges to $\pi$.

On the infinite tree in which every vertex has $D\ge3$ neighbours, a very distant boundary stops mattering at the centre, whatever it is, exactly when
$$\lambda\le\lambda_c(D)=\frac{(D-1)^{D-1}}{(D-2)^{D}}.$$
So $\lambda_c(3)=4$ and $\lambda_c(4)=\frac{27}{16}$. For the infinite **square grid** no exact threshold is known.`,
      idea: String.raw`**Two checkerboards.** Colour the grid like a chessboard. Neighbours always have different colours, so a crowded board must choose: nearly all particles on blue, or nearly all on orange. To change over, the chain must open gaps and pass through mixed boards, which hold fewer particles and are therefore rare at large $\lambda$. This is the hill of 7.5 again.

**The tree** can be solved. Let $R$ be the odds that the top of a branch is occupied. If each vertex has $D-1$ children with odds $R$, then
$$R\;\mapsto\;\frac{\lambda}{(1+R)^{D-1}}.$$
More particles below mean fewer above, so forcing one generation to be full pushes the next down, the next up, and so on. Below $\lambda_c$ these swings die out. Above it they settle into a cycle of two, and the centre still knows whether the forced generation is an even or an odd number of steps away. Note the exponent: degree 4, but branching 3.

**The grid is not the tree.** Its loops matter. Proved so far: one infinite-volume state for $\lambda<2.538$, and more than one for $\lambda>5.3506$. Simulations put the change near 3.796. The tree value 1.6875 is only an early lower bound, by Weitz.`,
      caption: String.raw`**Particles on a torus:** the view opens at picture 61 of 100; press play to go on, or restart and play to see the run from its beginning. A sweep is one update per site on average. At $\lambda=2.5$ on side 8 the favoured colour changes several times. Raise $\lambda$ to 15 and the board keeps the colour it started with; start from full orange to see the other one. Lower $\lambda$ to 1: neither colour holds for long, and the board is thin. Ask for 100 sweeps per picture to wait longer. **Exact small tori:** the curves become steeper with size, yet none has a jump. On the right, the time to lose a full blue board climbs from 12 sweeps at $\lambda=1$ to more than a million at $\lambda=30$. **The tree:** move the forced generation out step by step. With $D=4$, try $\lambda=1$ and then $\lambda=3$: does the centre flicker for ever? Then change $D$.`,
      scope: String.raw`**Finite boards.** A finite torus has no threshold, only a steep slowdown. One run that keeps its colour does not show that there are two states; the mean order of a finite torus, with its sign, is exactly 0. Sides are even here, because on an odd torus the checkerboard does not close.

**The grid.** That there is one single critical value is itself unproved. The value 3.796 is a numerical estimate that we take from the papers.

**Exact values** were computed here. The $4\times4$ torus has 743 allowed boards; for sides 6 to 10 we counted boards by transfer matrices. The time on the right is the exact mean, on the $4\times4$ torus, until orange holds at least as many particles as blue, computed at 41 values of $\lambda$ and interpolated.

**All graphs at once.** For graphs with at most $D$ neighbours per vertex, $\lambda_c(D)$ is also a border of computation. Below it Weitz gave a deterministic method to approximate $Z$, and Chen, Liu and Vigoda proved that Glauber dynamics needs only $O(n\ln n)$ updates. Just above it, Sly proved that no efficient randomised approximation of $Z$ exists for all such graphs unless NP = RP; a later abstract by Chen, Chen, Yin and Zhang states this for every $\lambda$ above. These are statements about the worst graph. They do not say that the square grid is hard at $\lambda=2$.

**The tree picture** shows the first generations only. Its centre has $D$ branches, every other vertex $D-1$.`,
      viz: hardViz,
    },
    {
      num: '7.9', kind: 'Algorithm', name: 'Exact sampling of the Ising model by monotone CFTP',
      deps: ['stoch-5.12', 'stoch-7.4'], see: ['stoch-5.6'], tags: ['perfect sampling', 'coupling from the past', 'Ising model'], credit: 'Propp & Wilson, 1996',
      refs: ['LPW §25.2', 'Propp & Wilson 1996, Exact sampling with coupled Markov chains and applications to statistical mechanics'],
      links: { 'Propp and Wilson’s paper': PW, 'Markov Chains and Mixing Times': LPW },
      statement: String.raw`Take the Ising model with couplings that favour equal neighbours. Drive the heat bath by a random site $i$ and a uniform number $u$: the new spin at $i$ is $+1$ if $u<\frac12(1+\tanh\beta S)$. This rule is **monotone**. If $\sigma\le\tau$ at every site, and both use the same $(i,u)$, then $\sigma\le\tau$ afterwards.

**Algorithm.** Attach independent random numbers to the times $-1,-2,-3,\dots$ For $T=1,2,4,\dots$ run two chains from time $-T$ to time 0 with these numbers, one from all plus, one from all minus. **Keep the numbers** already used at each time. Stop when both chains are equal at time 0, and return that state.

**Theorem.** With ideal random numbers it stops with probability 1, and the state returned has *exactly* the law $\mu$.`,
      idea: String.raw`Every configuration lies between all minus and all plus, and stays there. If the two extreme chains are equal at time 0, then *every* start at time $-T$ leads to the same state. A chain that had been running for ever would pass through some state at time $-T$, so it would end there too; and such a chain has law $\mu$. Two chains do the work of $2^n$.

Going further back changes nothing, because the last numbers are the same. That is why they must be kept.

**Three tempting mistakes**, all on the path $\{1,2,3\}$ with a fair coin for up or down (held at the ends), where the right answer is ⅓ each:

- *Run forward and stop at the first meeting.* The chains can only meet at an end: (½, 0, ½).
- *Draw new numbers for every lookback* 1, 2, 4, …: (0.427, 0.146, 0.427).
- *Discard runs that take too long.* Keeping only lookbacks up to 4 gives (5/14, 4/14, 5/14). How long a run takes and what it returns are not independent.

No table of old numbers is needed. This page derives those of each sweep from a seed and the number of the sweep.`,
      caption: String.raw`**Start in the past:** each press goes back twice as far with the same recent numbers. Watch the grey sites vanish and the two curves on the right close like a funnel. Once they meet, go on: the state no longer changes. Then switch on new numbers for every lookback: the funnel breaks, and the returned state may change with every try. Lower $T$ below 2.27 on side 16: usually **no sample** appears. **Is it exact?** Samples from a $4\times4$ torus against all 65,536 configurations. Compare the four methods. Stopping at the first meeting is far off. The other two mistakes are small on this lattice. At $T=3$, 20,000 samples usually show the bias from discarding long runs; for new numbers take 160,000. **How far back?** Choose the patience and see which sides and temperatures finish.`,
      scope: String.raw`**No sample below the critical temperature, in practice.** For $T<T_c=2.269$ this single-site version still stops with probability 1 on a finite torus, but the time grows exponentially with the side. In our 300 runs on side 16 at $T=1.8$ none finished within 4,096 sweeps, and at $T=2$ two did. The page then returns nothing. Propp and Wilson used the random-cluster model instead, and show a critical sample with 4,200 × 4,200 sites.

**Cost.** The lookback needed is at least about $t_{\rm mix}$ and at most of order $t_{\rm mix}\ln(n+1)$ updates. Lookbacks here double, so “within 64 sweeps” is all a run tells.

**Exact, with two conditions.** The random numbers must be ideal, and each run must be allowed to finish. A browser uses pseudorandom numbers. If you must be able to interrupt, use another method, such as Fill’s.

**Monotone rules only.** For couplings that favour unlike neighbours this two-chain test is not valid as it stands.

**The histogram proves nothing**; the theorem does. In long runs of 100,000 samples at $T=3$ we found the mean energy per site off by −0.060 when stopping at the first meeting, by −0.009 with new numbers, by −0.014 when discarding runs beyond 16 sweeps, and by −0.0002 with the correct rule; the standard error was 0.0018.`,
      viz: exactViz,
    },
  ],
};
